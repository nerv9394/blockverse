// 沿路拾野 and 歇腳處 (owner 2026-12-29: 「沒關係，讓玩家行」, 「可考慮有中轉，或行唔中間可以搵野」). In the open country something lies here and there, by the seed and the day; one picks it up with `search`, from up to two steps off.
// What was taken is gone until the next turn (`Game.searched`, under "w:x,y"). The small sights with a roof are places to rest: one sleeps there without a bedroll, may cook, and always finds something.
import { C, type ItemDef } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { HOUR_FINDS, REGION_FINDS, RESTS } from "../data/forage.js";
import { hash2 } from "../noise.js";
import { regionOf } from "../land.js";
import { clockAt, weatherAt } from "../time.js";
import { inPocket } from "../places.js";
import { WILD_BLOCK } from "../world.js";
import { earnQuiet, type Martial } from "../martial.js";
import { gainPot } from "../combat.js";
import { roadWorth } from "./roads.js";
import { fireAt } from "./camp.js";
import { homeHas } from "./home.js";
import { bared, baredKind } from "./gust.js";
import { t as tr } from "../i18n.js";

/** Heartbeats until the country has other things to find (three days), how much of the ground has something, how much of that is rare, and how far one may reach for it. */
export const FIND_TURN = 864, FIND_SHARE = 0.016, FIND_RARE = 0.16, FIND_REACH = 2;
const HOUR_SHARE = 0.006, SOFT = new Set(["grass", "sand", "dirt", "snow", "desert", "field", "reed"]);

/** The place to rest on this cell, if it is one: its name. */
export function restAt(g: Game, x: number, y: number): string | undefined {
  const c = g.world.placeAt(x, y) ? null : g.world.wildAt(x, y); if (!c) return undefined;
  const [, id, room] = c.room.split("-"); const r = RESTS[id!]; return r && r.room === room ? tr(r.name) : undefined;
}
/** Which of the small sights it is (a key of RESTS), if one may rest on this cell. */
export const restKind = (g: Game, x: number, y: number): string | undefined => (restAt(g, x, y) ? g.world.wildAt(x, y)!.room.split("-")[1] : undefined);
/** What lies on this cell now. */
export function findOn(g: Game, x: number, y: number): string | undefined {
  if (inPocket(y) || (g.searched.get(`w:${x},${y}`) ?? -Infinity) > g.time) return undefined;
  const sand = bared(g, x, y); if (sand) return sand.item;
  const seed = g.world.seed, turn = Math.floor(g.time / FIND_TURN), h = hash2(seed, x, y, 9000 + turn), of = () => REGION_FINDS[regionOf(x, y).id]!;
  if (restAt(g, x, y)) return of()[h < 0.35 ? 1 : 0];
  if (h >= FIND_SHARE + HOUR_SHARE * HOUR_FINDS.length) return undefined;
  if (g.world.placeAt(x, y)) return undefined; const t = C.tiles.get(g.world.get(x, y)); if (!t?.walkable || t.trap || !SOFT.has(t.paint ?? "") || g.world.isTown(x, y)) return undefined;
  if (h < FIND_SHARE) return of()[h < FIND_SHARE * FIND_RARE ? 1 : 0];
  const hour = HOUR_FINDS[Math.floor((h - FIND_SHARE) / HOUR_SHARE)]!, c = clockAt(g.time);
  return (hour.when === "night" ? c.night : hour.when === "dawn" ? c.shichen === 3 || c.shichen === 4 : !!C.weathers.get(weatherAt(seed, g.time)?.id ?? "")?.wet) ? hour.item : undefined;
}
export interface Find { x: number; y: number; item: string }
/** What lies within `far` steps, the nearest first. */
export function findsNear(g: Game, x: number, y: number, far = FIND_REACH): Find[] {
  const out: Find[] = [];
  for (let dy = -far; dy <= far; dy++) for (let dx = -far; dx <= far; dx++) { const item = findOn(g, x + dx, y + dy); if (item) out.push({ x: x + dx, y: y + dy, item }); }
  const d = (f: Find) => Math.abs(f.x - x) + Math.abs(f.y - y); return out.sort((a, b) => d(a) - d(b));
}
/** Picks up what lies nearest; undefined: nothing does. */
export function pickUp(g: Game, p: Player): Result | undefined {
  if (g.world.placeAt(p.x, p.y)) return undefined;
  const f = findsNear(g, p.x, p.y)[0], it = f && C.items.get(f.item); if (!f || !it) return undefined;
  const m = p.martial!, rest = restAt(g, f.x, f.y), sand = bared(g, f.x, f.y), n = sand || isRare(f.item) ? 1 : g.rand() < 0.4 ? 3 : 2;
  g.searched.set(`w:${f.x},${f.y}`, sand ? sand.until : (Math.floor(g.time / FIND_TURN) + 1) * FIND_TURN);
  p.inventory[f.item] = (p.inventory[f.item] ?? 0) + n;
  return { ok: true, message: (rest ? tr("你在{0}找了找，有人留下了{1}。（+{2}）", rest, it.name, n) : tr("你蹲下來，採到了{0}。（+{1}）", it.name, n)) + firstOf(m, it) };
}
/** The first of its kind goes into the 山野圖誌, and teaches something. */
function firstOf(m: Martial, it: ItemDef): string {
  if (m.wild?.includes(it.id)) return ""; (m.wild ??= []).push(it.id);
  const n = roadWorth(m.exp, 100), { now, later } = earnQuiet(m, n), pot = Math.floor(gainPot(m, Math.floor(n / 2))), made = C.recipes.list().filter((r) => r.inputs[it.id] && knows(m, r)).map((r) => C.items.get(r.output.item)!.name);
  return "\n" + it.desc + "\n" + tr("（山野圖誌：第 {0} 種。經驗 +{1}，潛能 +{2}）", m.wild.length, now + later, pot) + (made.length ? "\n" + tr("你想起可以拿它來做：{0}。", made.join(tr("、"))) : "");
}
/** Is every wild thing it wants one that p has met with? Only then one thinks of making it. */
export const knows = (m: Martial | undefined, r: { inputs: Record<string, number> }): boolean => Object.keys(r.inputs).every((id) => !C.items.get(id)?.wild || !!m?.wild?.includes(id));
/** Rare in its region. */
export const isRare = (id: string): boolean => Object.values(REGION_FINDS).some((x) => x[1] === id) || baredKind(id) === "rare";
/** A fire or a stove here. */
export const stove = (g: Game, x: number, y: number): boolean => fireAt(g, x, y) > 0 || !!restAt(g, x, y) || homeHas(g, x, y, "zao");

/** The region a wild thing grows in, or the hour it shows itself; undefined: not a wild thing. */
export function growsWhere(id: string): { region?: string; when?: "dawn" | "night" | "rain" | "gust" } | undefined {
  const r = Object.keys(REGION_FINDS).find((k) => REGION_FINDS[k]!.includes(id)); if (r) return { region: r };
  const h = HOUR_FINDS.find((x) => x.item === id); return h ? { when: h.when } : baredKind(id) ? { when: "gust" } : undefined;
}

export interface Rest { name: string; x: number; y: number }
/** Every place to rest whose block touches this square of the country. */
export function restsIn(g: Game, west: number, north: number, east: number, south: number): Rest[] {
  const out: Rest[] = []; const b = (v: number) => Math.floor(v / WILD_BLOCK);
  for (let by = b(north); by <= b(south); by++) for (let bx = b(west); bx <= b(east); bx++) {
    const s = g.world.sightIn(bx, by), rest = s && RESTS[s.def.id]; if (!s || !rest) continue;
    s.def.rows.forEach((row, j) => [...row].forEach((ch, i) => { if (s.def.legend[ch]?.room === rest.room && !out.some((o) => b(o.x) === bx && b(o.y) === by)) out.push({ name: tr(rest.name), x: s.x + i, y: s.y + j }); }));
  }
  return out;
}
/** On a long way: a place to rest that lies on it, as far on as a good stretch goes. */
export function restOnWay(g: Game, from: { x: number; y: number }, to: { x: number; y: number }): Rest | undefined {
  const d = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y), whole = d(from, to); if (whole < 120 || inPocket(from.y) || inPocket(to.y)) return undefined;
  const R = 130, side = (a: number, b: number): [number, number] => [Math.max(a - R, Math.min(a, b) - 12), Math.min(a + R, Math.max(a, b) + 12)], [w, e] = side(from.x, to.x), [n, s] = side(from.y, to.y);
  return restsIn(g, w, n, e, s).map((r) => ({ r, near: d(from, r), more: d(from, r) + d(r, to) - whole })).filter((x) => x.near >= 30 && x.near <= R && x.more <= 24).sort((a, b) => b.near - 3 * b.more - (a.near - 3 * a.more))[0]?.r;
}

export function forageRules(_g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "use") return undefined;
  const it = C.items.get(a.item), m = p.martial!; if (!it?.oil) return undefined;
  if (!p.inventory[it.id]) return { ok: false, message: tr("你身上沒有這樣東西。") };
  if (m.fight) return { ok: false, message: tr("正在打鬥，哪有工夫抹這個！要在動手以前抹好。") };
  if (--p.inventory[it.id]! <= 0) delete p.inventory[it.id];
  m.oil = { id: it.id, left: it.oil.ticks }; const arm = m.wield && C.items.get(m.wield)?.name;
  return { ok: true, message: (arm ? tr("你把{0}細細地抹在{1}上。", it.name, arm) : tr("你把{0}抹在纏手的布條上。", it.name)) + tr("（對{0}傷害 +{1}%，約 {2} 分鐘）", Object.keys(it.oil.against).map((t) => tr(t)).join(tr("、")), Math.max(...Object.values(it.oil.against)), Math.round(it.oil.ticks / 30)) };
}
/** A heartbeat of what is rubbed on the weapon; told when it is worn off. */
export function oilTick(m: Martial): string | undefined {
  if (!m.oil) return undefined; const it = C.items.get(m.oil.id); if (it?.oil && --m.oil.left > 0) return undefined;
  delete m.oil; return it ? tr("抹上的{0}用完了。", it.name) : undefined;
}
