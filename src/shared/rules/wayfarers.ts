// 路上遇人 (data/wayfarers.ts). Steps over open country are counted; after a good many somebody is there by the road, for a few steps more, and is then behind one. Nothing stops, nothing is lost by walking on, and who was
// passed by may be met again when the others have been. Who was answered may be met once more, days later, in some town. All of it is the player's own (`Martial.wayside`).
import { C } from "../content.js";
import { WAYFARERS, type Wayfarer } from "../data/wayfarers.js";
import { gainPot } from "../combat.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";
import { earnQuiet, type Martial } from "../martial.js";
import { hash2 } from "../noise.js";
import { inPocket } from "../places.js";
import { arts, dress, unfit } from "./arena.js";
import { coordsOf } from "./atlas.js";
import { DAY } from "./home.js";
import { artLevel4, expAt } from "./level.js";
import { nextRoads, roadWorth } from "./roads.js";

/** `steps`: since the last one; `met`: id -> [how one answered, when, 1 once he was met again]; `by`: those walked past. */
export interface Wayside { steps: number; on?: { id: string; left: number; again?: true }; met: Record<string, [number, number, number]>; by?: string[] }
/** Steps of open country from one to the next: the first, so much more for each that one has met, and by chance. Measured against a whole life: some 20,000 steps for all of them. */
export const WAY_FIRST = 150, WAY_GAP = 250, WAY_MORE = 50, WAY_CHANCE = 200;
/** How many steps he can still be turned back to; days until he may be met again, and steps in a town until he is. */
export const WAY_STAY = 40, AGAIN_DAYS = 2, AGAIN_STEPS = 12;
const WAY_EXP = 0.75, WAY_QI = 1.7;
export const wayfarer = (id: string): Wayfarer | undefined => WAYFARERS.find((x) => x.id === id);
/** Who is by the road now. */
export function waysideHere(m: Martial): { x: Wayfarer; again: boolean } | undefined { const on = m.wayside?.on, x = on && wayfarer(on.id); return x ? { x, again: !!on.again } : undefined; }
const gap = (g: Game, p: Player, n: number): number => (n ? WAY_GAP + WAY_MORE * n : WAY_FIRST) + Math.floor(hash2(g.world.seed, n, p.id.length, 9100) * (n ? WAY_CHANCE : 60));
const busy = (m: Martial): boolean => !!(m.fight || m.trial || m.night || m.battle || m.journey || m.faint || m.tribulation);

/** One more step. */
export function wayStep(g: Game, p: Player): void {
  const m = p.martial; if (!m || inPocket(p.y)) return; const w = (m.wayside ??= { steps: 0, met: {} }), place = g.world.placeAt(p.x, p.y)?.place;
  if (w.on) { if (--w.on.left <= 0) delete w.on; return; }
  const met = Object.keys(w.met).filter(wayfarer), pick = <T>(l: T[], k: number): T => l[Math.floor(hash2(g.world.seed, p.x, p.y, k + met.length) * l.length)]!;
  w.steps++; if (busy(m)) return;
  if (place) {
    const due = met.filter((id) => !w.met[id]![2] && g.time >= w.met[id]![1] + AGAIN_DAYS * DAY); if (!due.length || w.steps < AGAIN_STEPS || hash2(g.world.seed, p.x, p.y, 9200 + met.length) > 0.25) return;
    const x = wayfarer(pick(due, 9300))!; w.on = { id: x.id, left: WAY_STAY, again: true };
    g.emit({ to: p.id, text: tr("街邊有人叫你：是{0}，你在路上見過的。", tr(x.name)) }); return;
  }
  if (w.steps < gap(g, p, met.length + (w.by?.length ?? 0))) return;
  let left = WAYFARERS.filter((x) => !w.met[x.id] && !w.by?.includes(x.id)); if (!left.length) { left = WAYFARERS.filter((x) => !w.met[x.id]); delete w.by; } if (!left.length) return;
  const x = pick(left, 9400), first = !met.length && !w.by; w.steps = 0; w.on = { id: x.id, left: WAY_STAY }; (w.by ??= []).push(x.id);
  g.emit({ to: p.id, text: tr(x.seen) + (first ? "\n" + tr("（路上有時會遇見人。想停下來，就按他的名字；不想停，照走就是。）") : "") });
}
/** Some 經驗 and 潛能, and what else there was. */
function thanks(g: Game, p: Player, x: Wayfarer, got: { item?: string; count?: number; money?: number; virtue?: number }, where = ""): string {
  const m = p.martial!, n = roadWorth(m.exp, 100), { now, later } = earnQuiet(m, n), pot = Math.floor(gainPot(m, Math.floor(n / 2))), notes = [tr("經驗 +{0}", now + later), tr("潛能 +{0}", pot)];
  if (got.item) { const c = got.count ?? 1; p.inventory[got.item] = (p.inventory[got.item] ?? 0) + c; notes.push(tr("{0} +{1}", C.items.get(got.item)!.name, c)); }
  if (got.money) m.money += got.money;
  if (got.virtue) { m.virtue = (m.virtue ?? 0) + got.virtue; notes.push(tr("正氣 +{0}", got.virtue)); }
  return `${where}\n${tr("（{0}）", notes.join(tr("，")))}`;
}
/** He has been answered: kept, and off the list of those walked past. */
function answered(g: Game, m: Martial, id: string, n: number): void { const w = m.wayside!; w.met[id] = [n, g.time, 0]; if (w.by) { w.by = w.by.filter((y) => y !== id); } delete w.on; }

export function wayRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "wayside") return undefined; const m = p.martial, no = (message: string): Result => ({ ok: false, message }); if (!m) return no(tr("做不到。"));
  const here = waysideHere(m); if (!here) return no(tr("他已經走遠了。")); if (busy(m)) return no(tr("現在沒有空。")); const { x, again } = here, w = m.wayside!;
  if (again) { const met = w.met[x.id]!; met[2] = 1; delete w.on; w.steps = 0; return { ok: true, message: againText(m, x) + thanks(g, p, x, x.gift ?? {}) }; }
  const y = x.ways[a.n]; if (!y) return no(tr("做不到。"));
  if (y.money && m.money < y.money) return no(tr("你身上的錢不夠。")); if (y.item && !p.inventory[y.item]) return no(tr("你沒有{0}。", C.items.get(y.item)!.name));
  if (y.spar) {
    const bad = unfit(m); if (bad) return no(bad); if (m.busy) return no(tr("你正忙著。"));
    const s = [...g.npcs.values()].find((n) => n.id.startsWith("lushang-") && !n.m?.fight && ![...g.players.values()].some((o) => o.martial?.trial?.npc === n.id)); if (!s) return no(tr("他擺擺手：「等一會。」"));
    const all = arts(); dress(s, C.npcs.get(s.id)!, Math.max(200, Math.floor(Math.min(m.exp * WAY_EXP, expAt(artLevel4(m))))), all[Math.floor(hash2(g.world.seed, x.id.length, Object.keys(w.met).length, 9500) * all.length)]!, tr(x.name));
    { const q = s.m!.qi; q.max = q.eff = q.cur = Math.floor(q.max * WAY_QI); }
    s.x = p.x; s.y = p.y; delete s.dead; w.on!.left = WAY_STAY; m.trial = { kind: "way", npc: s.id, n: a.n, quest: x.id }; m.fight = { target: s.id, kill: false }; s.m!.fight = { target: p.id, kill: false };
    return { ok: true, message: tr("{0}抱拳：「點到為止。」", tr(x.name)) };
  }
  if (y.money) m.money -= y.money; if (y.item) { p.inventory[y.item]!--; if (!p.inventory[y.item]) delete p.inventory[y.item]; }
  const r = y.tells ? nextRoads(g, p, 1)[0] : undefined; answered(g, m, x.id, a.n);
  return { ok: true, message: tr(y.text) + thanks(g, p, x, y.gives ?? {}, r ? "\n" + tr("（說起一個你沒去過的地方：{0}，座標 {1}。）", tr(r.place), coordsOf(g, r.x, r.y)) : "") };
}
/** What he says when one meets him again. */
export function againText(m: Martial, x: Wayfarer): string { return tr(x.again.text) + "\n" + tr(x.again.was[m.wayside?.met[x.id]?.[0] ?? 0] ?? ""); }
/** A friendly bout by the road is over (rules/arena.ts sees it). */
export function wayBout(g: Game, p: Player, id: string, n: number, won: boolean): void {
  const m = p.martial!, x = wayfarer(id), s = x?.ways[n]?.spar; if (!x || !s || !m.wayside) return; answered(g, m, id, n);
  g.emit({ to: p.id, text: tr(won ? s.won : s.lost) + thanks(g, p, x, {}), way: id });
}
