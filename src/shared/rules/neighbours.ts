// 鄰里 at work (data/neighbours.ts): who stands at the fence, who lives on the ground, and how far his story has come. All of it is kept in the home itself (`Home.folk`), so that every home of a shared world has neighbours of its own.
import { C } from "../content.js";
import { FOLK, TOGETHER, type Folk, type FolkStep } from "../data/neighbours.js";
import type { Game, Player, Result } from "../game.js";
import { gainPot } from "../combat.js";
import { t as tr } from "../i18n.js";
import { earnQuiet } from "../martial.js";
import { hash2 } from "../noise.js";
import { key } from "../world.js";
import { haveFor, takeFor } from "./craft.js";
import { DAY, houseOf, isHouse, workAt, type Home } from "./home.js";
import { roadWorth } from "./roads.js";

/** `step`: how many parts are told; `at`: when the last was; `ans`: how one answered; `gift`: when he last left something. */
export interface Living { id: string; x: number; y: number; step: number; at: number; ans: number[]; gift: number }
/** How many live there, by the house; days from one gift to the next; days till another stands at the fence, after one came, and after one was sent away. */
export const ROOM = [0, 2, 4], GIFT_DAYS = 2, NEXT_DAYS = 1, TURNED_DAYS = 2;
export const folkOf = (id: string): Folk | undefined => FOLK.find((f) => f.id === id);
export const folkAt = (h: Home, x: number, y: number): Living | undefined => h.folk?.find((f) => f.x === x && f.y === y);
export const roomFor = (h: Home): number => (ROOM[h.lv - 1] ?? 0) - (h.folk?.length ?? 0);
const cells = (h: Home): { x: number; y: number }[] => { const r = houseOf(h).reach, out: { x: number; y: number }[] = []; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) out.push({ x: h.x + i, y: h.y + j }); return out; };
/** Does the ground have what he looks for? */
export function finds(g: Game, h: Home, f: Folk): boolean {
  const s = f.seeks; return s.work ? h.works.some((w) => w.id === s.work) : cells(h).filter((c) => g.world.get(c.x, c.y) === s.tile).length >= (s.count ?? 1);
}
/** Those who have not come yet. */
export const strangers = (h: Home): Folk[] => FOLK.filter((f) => !h.folk?.some((x) => x.id === f.id) && !h.past?.some((x) => x.id === f.id));
/** Who stands at the fence now. */
export function callerOf(g: Game, h: Home): Folk | undefined {
  if (roomFor(h) <= 0 || (h.next ?? 0) > g.time) return undefined; const fit = strangers(h).filter((f) => finds(g, h, f)), fresh = fit.filter((f) => !h.turned?.includes(f.id)), from = fresh.length ? fresh : fit;
  return from[Math.floor(hash2(g.world.seed, h.x, h.y, 8800 + (h.past?.length ?? 0) * 9 + (h.folk?.length ?? 0) + (h.turned?.length ?? 0) * 81) * from.length)];
}
/** The next part of his story, when it is time for it. */
export function stepDue(g: Game, l: Living): FolkStep | undefined { const s = folkOf(l.id)?.steps[l.step]; return s && g.time >= l.at + s.days * DAY ? s : undefined; }
export const stepText = (l: Living, s: FolkStep): string => { const was = s.was?.[l.ans.at(-1) ?? 0]; return tr(s.text) + (was ? "\n" + tr(was) : ""); };
export const giftDue = (g: Game, l: Living): boolean => g.time >= l.gift + GIFT_DAYS * DAY;
/** Two of them seen together, once. */
export const pairOf = (h: Home): (typeof TOGETHER)[number] | undefined => TOGETHER.find((t) => !h.pairs?.includes(t.id) && t.who.every((w) => h.folk?.some((f) => f.id === w)));
/** Has somebody there something for the one whose home it is? */
export const homeNews = (g: Game, h: Home): boolean => !!callerOf(g, h) || !!pairOf(h) || !!h.folk?.some((l) => stepDue(g, l) || giftDue(g, l));
/** The lines kept of those whose story is told. */
export const folkLines = (h: Home): { name: string; line: string; here: boolean }[] => [...(h.past ?? []).map((x) => ({ id: x.id, here: false })), ...(h.folk ?? []).filter((x) => x.step >= (folkOf(x.id)?.steps.length ?? 9)).map((x) => ({ id: x.id, here: true }))].map((x) => ({ name: tr(folkOf(x.id)!.name), line: tr(folkOf(x.id)!.line), here: x.here }));

/** Where he puts up his hut: open ground, as far from the house as the land goes, and by nobody's feet. */
function plot(g: Game, h: Home): { x: number; y: number } | undefined {
  const far = (c: { x: number; y: number }) => Math.max(Math.abs(c.x - h.x), Math.abs(c.y - h.y));
  return cells(h).filter((c) => { const t = C.tiles.get(g.world.get(c.x, c.y)); return !!t?.walkable && !t.wade && !t.trap && (t.hardness ?? 0) <= 1 && !isHouse(h, c.x, c.y) && !workAt(h, c.x, c.y) && !folkAt(h, c.x, c.y) && !g.playerAt(c.x, c.y) && !g.ground.get(key(c.x, c.y)); })
    .sort((a, b) => far(b) - far(a) || hash2(g.world.seed, a.x, a.y, 8850) - hash2(g.world.seed, b.x, b.y, 8850))[0];
}
/** Some 經驗 and 潛能, as for one met on the road. */
function learnt(g: Game, p: Player): string {
  const m = p.martial!, n = roadWorth(m.exp, 100), { now, later } = earnQuiet(m, n), pot = Math.floor(gainPot(m, Math.floor(n / 2))); return tr("（經驗 +{0}，潛能 +{1}）", now + later, pot);
}
/** welcome (`n` 0: yes, 1: no), talk (`id`, `n`), gift (`id`), pair (`id`): one stands on his own ground, and at the door of the one he talks to. */
export function folkRules(g: Game, p: Player, h: Home, a: { op: string; id?: string; n?: number }): Result | undefined {
  const no = (message: string): Result => ({ ok: false, message }), yes = (message: string): Result => ({ ok: true, message });
  if (a.op === "welcome") {
    const f = callerOf(g, h); if (!f || f.id !== a.id || (a.n !== 0 && a.n !== 1)) return no(tr("籬笆外沒有人。"));
    if (a.n === 1) { (h.turned ??= []).push(f.id); h.next = g.time + TURNED_DAYS * DAY; return yes(tr("{0}點點頭，又往前走了。走了幾步，回頭看了一眼。", tr(f.name))); }
    const at = plot(g, h); if (!at) return no(tr("地上沒有空的地方給人蓋屋子了。整平一塊再說。"));
    (h.folk ??= []).push({ id: f.id, ...at, step: 0, at: g.time, ans: [], gift: g.time }); h.next = g.time + NEXT_DAYS * DAY; g.world.set(at.x, at.y, "w-lin"); g.scenes.delete(key(at.x, at.y));
    return yes(tr("{0}在你的地上住了下來。{1}", tr(f.name), tr(f.home)));
  }
  if (a.op === "pair") { const t = pairOf(h); if (!t || t.id !== a.id) return no(tr("沒有什麼事。")); (h.pairs ??= []).push(t.id); return yes(learnt(g, p)); }
  if (a.op !== "talk" && a.op !== "gift") return undefined;
  const l = folkAt(h, p.x, p.y), f = l && folkOf(l.id); if (!l || !f || l.id !== a.id) return no(tr("要到他門口去。"));
  if (a.op === "gift") {
    if (!giftDue(g, l)) return no(tr("門口沒有東西。")); l.gift = g.time; p.inventory[f.gift.item] = (p.inventory[f.gift.item] ?? 0) + f.gift.count; return yes(tr(f.gift.says) + tr("（{0} +{1}）", C.items.get(f.gift.item)!.name, f.gift.count));
  }
  const s = stepDue(g, l), w = s && (a.n === 0 || a.n === 1) ? s.ways[a.n] : undefined; if (!s || !w) return no(tr("{0}正忙著，朝你笑了一笑。", tr(f.name)));
  if (s.wants) { const t = takeFor(p.inventory, { [s.wants.item]: s.wants.count }); if (!t) return no(tr("還差{0}（{1}/{2}）。", C.items.get(s.wants.item)!.name, haveFor(p.inventory, s.wants.item), s.wants.count)); for (const [id, n] of Object.entries(t.take)) if ((p.inventory[id]! -= n) <= 0) delete p.inventory[id]; }
  l.step++; l.at = g.time; l.ans.push(a.n!); const m = p.martial!; if (w.virtue) m.virtue = (m.virtue ?? 0) + w.virtue; const last = l.step >= f.steps.length;
  if (w.goes) { h.folk = h.folk!.filter((x) => x !== l); (h.past ??= []).push({ id: l.id, ans: l.ans }); h.next = Math.max(h.next ?? 0, g.time + NEXT_DAYS * DAY); g.world.set(l.x, l.y, "grass"); }
  return yes(`${tr(w.text)}\n${learnt(g, p)}${w.virtue ? tr("（正氣 +{0}）", w.virtue) : ""}${last ? "\n" + tr("（鄰里錄：{0}。{1}）", tr(f.name), tr(f.line)) : ""}`);
}
/** Those of a saved home, kept sound. */
export function soundFolk(h: Home): Pick<Home, "folk" | "past" | "pairs" | "turned" | "next"> {
  const num = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v), ans = (v: unknown): number[] => (Array.isArray(v) ? v.filter((n) => n === 0 || n === 1).slice(0, 4) : []), known = (v: unknown): v is string => typeof v === "string" && !!folkOf(v), list = <T>(v: T[] | undefined): T[] => (Array.isArray(v) ? v.filter((x) => !!x) : []);
  const folk = list(h.folk).filter((l) => known(l.id) && num(l.x) && num(l.y)).map((l) => ({ id: l.id, x: l.x, y: l.y, step: Math.max(0, Math.min(4, Number(l.step) || 0)), at: Number(l.at) || 0, ans: ans(l.ans), gift: Number(l.gift) || 0 })), past = list(h.past).filter((x) => known(x.id)).map((x) => ({ id: x.id, ans: ans(x.ans) })), pairs = list(h.pairs).filter((x) => TOGETHER.some((t) => t.id === x)), turned = list(h.turned).filter(known);
  return { ...(folk.length ? { folk } : {}), ...(past.length ? { past } : {}), ...(pairs.length ? { pairs } : {}), ...(turned.length ? { turned } : {}), ...(num(h.next) ? { next: h.next } : {}) };
}
