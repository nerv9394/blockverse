// 材料行情 (owner 2026-12-29: 「是否與行商有關？相關店會收材料，一般都可接。但會影響物價，商人可以從中取利」): what grows in the country (data/forage.ts) is bought by the shops that work with it, and by every dealer.
// Each region has one market for each thing, shared by all players (`Game.market`): every piece sold brings its price down, every piece bought brings it up, and it comes back a fifth of the way each day.
// It is cheap where it grows and dearer the farther off; every few days each region runs short of two things. Dealers sell what grows about them and whatever they have been flooded with, so there is money in carrying it.
import { C } from "../content.js";
import { HOUR_FINDS, REGION_FINDS } from "../data/forage.js";
import { LAND } from "../data/land.js";
import { regionOf } from "../land.js";
import { hash2 } from "../noise.js";
import type { NpcDef } from "../npcs.js";
import type { Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";
import { formatMoney, type Martial } from "../martial.js";
import { growsWhere, isRare } from "./forage.js";
import { forHim, goodName, learnTrade, marketOf, tradeLevel, tradeOf } from "./trade.js";

export type StuffKind = "herb" | "food" | "craft";
const FOOD = new Set(["huajiao", "shimi", "shazao", "shacong", "haiyan", "yugu"]), CRAFT = new Set(["fenglengshi", "liulipian", "guqian", "zheshi", "songzhi", "yunmu", "tongzi", "yecansi", "zhenzhubei", "yeguangtai"]);
export const kindOfStuff = (id: string): StuffKind => (FOOD.has(id) ? "food" : CRAFT.has(id) ? "craft" : "herb");
/** What a shop works with, by what it sells. A dealer takes everything. */
export function kindsOf(n: NpcDef): StuffKind[] {
  if (n.currency || n.beast) return []; if (marketOf(n.id)) return ["herb", "food", "craft"];
  const its = (n.sells ?? []).map((x) => C.items.get(x)), out: StuffKind[] = [];
  if (its.some((i) => i?.food?.heal || i?.food?.cure === "poison" || i?.id === "caoyao")) out.push("herb");
  if (its.some((i) => i?.food && !i.food.heal && !i.food.cure)) out.push("food");
  if (n.pawn || its.some((i) => i?.weapon || i?.armor !== undefined || i?.places)) out.push("craft");
  return out;
}
export const takesStuff = (n: NpcDef, id: string): boolean => !!C.items.get(id)?.wild && kindsOf(n).includes(kindOfStuff(id));

const DAY = 288, SHORT_TURN = 5, HALF: Record<string, [number, number]> = { xiyu: [-300, 0], beidi: [0, -210], guanzhong: [-170, -20], bashu: [-180, 90], haibin: [290, 0], hebei: [0, -130], qilu: [170, -20], zhongyuan: [0, 0], jingchu: [0, 140], jiangnan: [180, 120] };
/** Sold away below (`ASK`) and paid for above (`BID`): turned over on the spot there is always a loss, however well one talks. */
export const ASK = 1.3, BID = 0.8, SHOP = 0.7, RARE_LEVEL = 5, MOST = 200;
/** The region whose market it is where this one keeps shop. */
export function regionAt(g: Game, npc: string): string { const s = g.npcs.get(npc), o = s ? g.world.places.outside(s.x, s.y) : { x: 0, y: 0 }; return regionOf(o.x, o.y).id; }
const deep = (id: string): number => (isRare(id) ? 30 : 100);
/** How much of it has been sold there, on balance, that is still about: above nothing there is too much of it, below too little. */
export function glut(g: Game, region: string, id: string): number { const x = g.market.get(`${region}|${id}`); return x ? x[0] * 0.8 ** ((g.time - x[1]) / DAY) : 0; }
/** The two things a region runs short of in these days, never what grows there. */
export function shortOf(g: Game, region: string): string[] {
  const all = [...Object.values(REGION_FINDS).flat(), ...HOUR_FINDS.map((x) => x.item)].filter((x) => !REGION_FINDS[region]?.includes(x)), r = LAND.regions.findIndex((x) => x.id === region), turn = Math.floor(g.time / DAY / SHORT_TURN), i = Math.floor(hash2(g.world.seed, r, turn, 4401) * all.length);
  return [all[i]!, all[(i + 1 + Math.floor(hash2(g.world.seed, r, turn, 4402) * (all.length - 1))) % all.length]!];
}
/** What it is worth in a region before anyone has bought or sold. */
function worth(g: Game, region: string, id: string): number {
  const home = growsWhere(id)?.region, a = HALF[region]!, b = home && HALF[home], base = C.items.get(id)!.price!;
  const by = home === region ? 0.5 : b ? 0.9 + 0.7 * Math.min(1, (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) / 420) : 1;
  return base * by * (shortOf(g, region).includes(id) ? 1.6 : 1);
}
/** The fair price of one there and now. */
export const stuffPrice = (g: Game, region: string, id: string): number => worth(g, region, id) * Math.exp(-glut(g, region, id) / deep(id));
/** What n pieces come to, each moving the price. */
export function stuffSum(g: Game, m: Martial, n: NpcDef, id: string, count: number, buying: boolean): number {
  const region = regionAt(g, n.id), w = worth(g, region, id), k = deep(id), s0 = glut(g, region, id); let sum = 0;
  for (let i = 0; i < count; i++) sum += w * Math.exp(-(s0 + (buying ? -i - 1 : i)) / k);
  return forHim(g, m, n.id, sum * (buying ? ASK : marketOf(n.id) ? BID : SHOP), buying);
}
/** What a dealer has to sell: what grows about him, and what too much of has been brought. */
export function stuffFor(g: Game, npc: string): string[] {
  if (!marketOf(npc)) return []; const r = regionAt(g, npc), own = REGION_FINDS[r]!, more = [...Object.values(REGION_FINDS).flat(), ...HOUR_FINDS.map((x) => x.item)].filter((x) => !own.includes(x) && glut(g, r, x) >= 5);
  return [...own, ...more];
}
const leftOf = (g: Game, npc: string, id: string): number => (REGION_FINDS[regionAt(g, npc)]!.includes(id) ? MOST : Math.floor(glut(g, regionAt(g, npc), id)));
function shift(g: Game, region: string, id: string, by: number): void {
  const now = glut(g, region, id) + by, k = `${region}|${id}`; if (Math.abs(now) < 0.5) g.market.delete(k); else g.market.set(k, [Math.round(Math.max(-400, Math.min(400, now)) * 100) / 100, g.time]);
}
export function sellStuff(g: Game, p: Player, n: NpcDef, id: string, count: number): Result {
  const it = C.items.get(id)!, m = p.martial!, own = p.inventory[id] ?? 0, k = Math.max(1, Math.min(own, MOST, Math.floor(count) || 1)); if (!own) return { ok: false, message: tr("你身上沒有{0}。", it.name) };
  if (p.keep?.includes(id)) return { ok: false, message: tr("你決定保留{0}，不賣。（unkeep 取消）", it.name) };
  const got = stuffSum(g, m, n, id, k, false), r = regionAt(g, n.id), t = tradeOf(m); if (got < 1) return { ok: false, message: tr("{0}搖搖手：「{1}？多得沒有地方放了，過幾天再來。」", n.name, it.name) };
  const made = got - Math.round((t.cost[id] ?? 0) * k), was = stuffPrice(g, r, id); if (own === k) { delete p.inventory[id]; delete t.cost[id]; } else p.inventory[id] = own - k;
  m.money += got; shift(g, r, id, k); const up = made > 0 ? learnTrade(m, made, made / 20) : 0, down = Math.round((1 - stuffPrice(g, r, id) / was) * 100);
  g.room(p, tr("{0}把一些{1}賣給了{2}。", p.name, it.name, n.name));
  return { ok: true, message: tr("你把 {0} 件{1}賣給了{2}，得到{3}。", k, it.name, n.name, formatMoney(got)) + (down >= 5 ? tr("（{0}一帶的價錢跌了 {1}%）", regionName(r), down) : "") + (up > 0 ? tr("\n你的行當升到 {0} 級。", tradeLevel(m)) : "") };
}
export function buyStuff(g: Game, p: Player, n: NpcDef, id: string, count: number): Result {
  const it = C.items.get(id)!, m = p.martial!, k = Math.floor(count); if (!(k >= 1 && k <= MOST)) return { ok: false, message: tr("要幾件？") };
  if (!stuffFor(g, n.id).includes(id) || k > leftOf(g, n.id, id)) return { ok: false, message: tr("{0}手上沒有這麼多{1}。", n.name, it.name) };
  if (isRare(id) && tradeLevel(m) < RARE_LEVEL) return { ok: false, message: tr("{0}打量你一眼：「{1}？等你在這一行站穩了再說。」（行當要 {2} 級）", n.name, it.name, RARE_LEVEL) };
  const cost = stuffSum(g, m, n, id, k, true); if (m.money < cost) return { ok: false, message: tr("要{0}，你身上不夠。", formatMoney(cost)) };
  const t = tradeOf(m), own = p.inventory[id] ?? 0, r = regionAt(g, n.id); t.cost[id] = Math.round((((t.cost[id] ?? 0) * own + cost) / (own + k)) * 100) / 100; m.money -= cost; p.inventory[id] = own + k; shift(g, r, id, -k);
  g.room(p, tr("{0}向{1}進了一批貨。", p.name, n.name)); return { ok: true, message: tr("你向{0}進了 {1} 件{2}，付了{3}。", n.name, k, it.name, formatMoney(cost)) };
}
export const regionName = (id: string): string => tr(LAND.regions.find((r) => r.id === id)!.name);
/** In a word or two, what a region wants and what it is full of. */
export function stuffNews(g: Game, region: string): string {
  const much = [...Object.values(REGION_FINDS).flat(), ...HOUR_FINDS.map((x) => x.item)].filter((x) => glut(g, region, x) >= deep(x) * 0.25);
  return tr("{0}近來缺{1}", regionName(region), shortOf(g, region).map(goodName).join(tr("、"))) + (much.length ? tr("；{0}太多了", much.map(goodName).join(tr("、"))) : "");
}
/** Too much of what a ware is made of makes it cheaper there, too little dearer: at most a tenth cheaper, a sixth dearer. `medicine` by herbs, meals by food, arms by the rest. */
export function wareRate(g: Game, npc: string, id: string): number {
  const it = C.items.get(id); if (!it || it.wild || !g.market.size) return 1; const kind: StuffKind | undefined = it.food ? (it.food.heal || it.food.cure ? "herb" : "food") : it.weapon || it.armor !== undefined ? "craft" : undefined; if (!kind) return 1;
  const r = regionAt(g, npc); let sum = 0; for (const x of [...Object.values(REGION_FINDS).flat(), ...HOUR_FINDS.map((h) => h.item)]) if (kindOfStuff(x) === kind) sum += glut(g, r, x) / deep(x);
  const x = Math.tanh(sum / 2); return 1 - (x > 0 ? x / 10 : x / 6);
}
/** The market of a saved world, kept sound. */
export function soundMarket(list: unknown): [string, [number, number]][] {
  return (Array.isArray(list) ? list : []).filter((x): x is [string, [number, number]] => Array.isArray(x) && typeof x[0] === "string" && !!REGION_FINDS[x[0].split("|")[0]!] && !!C.items.get(x[0].split("|")[1] ?? "")?.wild && Array.isArray(x[1]) && x[1].every((v) => typeof v === "number" && Number.isFinite(v)));
}
