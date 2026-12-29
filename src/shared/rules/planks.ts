// 棧道 (data/planks.ts): which planks hold is worked out from the seed and the turn of three days, always with a way through. A bad one breaks once and leaves a gap; one trodden keeps the footprints, for everybody,
// until the turn is over (`Game.searched`: "kb:x,y" broken, "kt:x,y" trodden, "kc:id" crossed).
import { C } from "../content.js";
import { BREAKS, HOLDS, PLANK_ROADS, type PlankRoad } from "../data/planks.js";
import type { Game, Player } from "../game.js";
import { hash2 } from "../noise.js";
import { inPocket } from "../places.js";
import { clockAt } from "../time.js";
import { earnQuiet } from "../martial.js";
import { gainPot } from "../combat.js";
import { FIND_TURN } from "./forage.js";
import { wornIds } from "./gear.js";
import { roadWorth } from "./roads.js";
import { t as tr } from "../i18n.js";

const turnOf = (g: Game): number => Math.floor(g.time / FIND_TURN), ends = (g: Game): number => (turnOf(g) + 1) * FIND_TURN;
const on = (g: Game, k: string): boolean => (g.searched.get(k) ?? -Infinity) > g.time;
function mark(g: Game, k: string): void { for (const [o, t] of [...g.searched]) if (o[0] === "k" && t <= g.time) g.searched.delete(o); g.searched.set(k, ends(g)); }

interface Spot { road: PlankRoad; part: number; col: number; row: number; x0: number }
/** The plank at this spot, if there is one. */
export function plankAt(g: Game, x: number, y: number): Spot | undefined {
  if (!inPocket(y)) return undefined; const room = g.world.placeAt(x, y)?.room; if (!room) return undefined;
  for (const road of PLANK_ROADS) { const part = road.parts.findIndex((p) => p.room === room); if (part < 0) continue; const a = g.world.places.findRoom(room)!; return { road, part, col: x - a.x, row: y - a.y, x0: a.x }; }
  return undefined;
}
/** The planks of a stretch that hold this turn: a way from the lowest row to the highest, and a few that lead nowhere. */
export function holding(seed: number, turn: number, part: number, w: number, h: number): Set<string> {
  const out = new Set<string>(), r = (a: number, b: number): number => hash2(seed, turn * 16 + part, a, 7700 + b); let c = Math.floor(r(0, 0) * w);
  for (let row = h - 1; row >= 0; row--) { let to = Math.max(0, Math.min(w - 1, c + Math.floor(r(row, 1) * 5) - 2)); if (row === h - 1 || row === 0) to = c; for (;;) { out.add(`${c},${row}`); if (c === to) break; c += Math.sign(to - c); } }
  for (let row = 0; row < h; row++) for (let col = 0; col < w; col++) if (r(row * w + col, 2) < 0.16) out.add(`${col},${row}`);
  return out;
}
const holds = (g: Game, s: Spot): boolean => { const p = s.road.parts[s.part]!; return holding(g.world.seed, turnOf(g), s.part, p.w, p.h).has(`${s.col},${s.row}`); };
export const brokenAt = (g: Game, x: number, y: number): boolean => on(g, `kb:${x},${y}`);
export const troddenAt = (g: Game, x: number, y: number): boolean => on(g, `kt:${x},${y}`);
/** By night one sees no marks, but for a light about one. */
export const seesPlanks = (g: Game, p: Player): boolean => !clockAt(g.time).night || wornIds(p.martial).some((id) => C.items.get(id)?.glows);
/** What one reads on the planks one could step on next. */
export function plankMarks(g: Game, p: Player): { dir: "n" | "s" | "e" | "w"; x: number; y: number; text: string; state: "gap" | "trod" | "dark" | "sign" }[] {
  if (!inPocket(p.y)) return []; const out: ReturnType<typeof plankMarks> = [];
  for (const [dir, dx, dy] of [["n", 0, -1], ["w", -1, 0], ["e", 1, 0], ["s", 0, 1]] as const) {
    const x = p.x + dx, y = p.y + dy, s = plankAt(g, x, y); if (!s) continue; const list = holds(g, s) ? HOLDS : BREAKS;
    const state = brokenAt(g, x, y) ? "gap" : troddenAt(g, x, y) ? "trod" : seesPlanks(g, p) ? "sign" : "dark";
    out.push({ dir, x, y, state, text: state === "gap" ? tr("斷了，看得見底下的水。") : state === "trod" ? tr("有剛踩過的腳印。") : state === "dark" ? tr("天太黑，看不清板上有什麼。") : tr(list[Math.floor(hash2(g.world.seed, x, y, 7900 + turnOf(g)) * list.length)]!) });
  }
  return out;
}
/** How often one leaps back in time, by 輕功. */
export const leapChance = (p: Player): number => Math.min(0.6, (p.martial?.skills.dodge?.lv ?? 0) / 400);
export const FALL_HURT = 0.12;
/** p has stepped from (ox, oy) onto where he stands now. */
export function plankStep(g: Game, p: Player, ox: number, oy: number): void {
  if (!inPocket(p.y)) return; const m = p.martial, s = plankAt(g, p.x, p.y);
  if (s) {
    if (holds(g, s)) { if (!troddenAt(g, p.x, p.y)) mark(g, `kt:${p.x},${p.y}`); return; }
    mark(g, `kb:${p.x},${p.y}`);
    if (g.rand() < leapChance(p)) { p.x = ox; p.y = oy; g.emit({ to: p.id, text: tr("腳下一輕，板斷了！你提一口氣往後一縱，退回原來的地方。木板在底下響了一聲，很久才響。") }); return; }
    p.x = s.x0 - s.road.drop;
    if (m) m.qi.cur = Math.max(1, m.qi.cur - Math.floor(m.qi.max * FALL_HURT));
    g.emit({ to: p.id, scene: true, text: tr("「喀」的一聲，板斷了。你掉進水裡，喝了好幾口，爬上了沙灘。\n棧道在頭頂上，只剩一條線。沿著水邊往南走，有一條小路可以爬回去。") });
    return;
  }
  const from = plankAt(g, ox, oy), room = g.world.placeAt(p.x, p.y)?.room; if (!from || !m || room !== from.road.far || on(g, `kc:${p.id}`)) return;
  mark(g, `kc:${p.id}`); const n = roadWorth(m.exp, 200), { now, later } = earnQuiet(m, n), pot = Math.floor(gainPot(m, Math.floor(n / 2)));
  g.emit({ to: p.id, text: tr("你走過來了。回頭看，自己的腳印一塊一塊，留在板上，後面的人看得見。（經驗 +{0}，潛能 +{1}）", now + later, pot) });
}
