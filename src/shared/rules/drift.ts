// 流沙河 (data/drifts.ts): patches of sand go by the clock alone, the same for everybody. Whoever stands on one goes with it; whoever stops too long, steps beside it or is carried against the rocks sinks, and is pulled out.
// `Game.searched` keeps when a patch gives way under one ("ds:id", a time) and that one has crossed this turn ("dc:id").
import { C } from "../content.js";
import { DRIFTS, type DriftRiver, type DriftRow } from "../data/drifts.js";
import type { Game, Player } from "../game.js";
import { hash2 } from "../noise.js";
import { inPocket } from "../places.js";
import { clockAt } from "../time.js";
import { earnQuiet } from "../martial.js";
import { gainPot } from "../combat.js";
import { FIND_TURN } from "./forage.js";
import { roadWorth } from "./roads.js";
import { t as tr } from "../i18n.js";

interface Spot { d: DriftRiver; part: number; row: DriftRow; n: number; col: number; w: number }
/** The square of the river here, if it is one. */
export function riverAt(g: Game, x: number, y: number): Spot | undefined {
  if (!inPocket(y)) return undefined;
  for (const { d, part, at } of stretches(g)) { const p = d.parts[part]!, col = x - at.x, n = y - at.y; if (col >= 0 && col < p.w && n >= 0 && n < p.rows.length) return { d, part, row: p.rows[n]!, n, col, w: p.w }; }
  return undefined;
}
/** Where the stretches lie in this world: asked for many times a second, looked for once. */
const known = new WeakMap<object, { d: DriftRiver; part: number; at: { x: number; y: number } }[]>();
function stretches(g: Game): { d: DriftRiver; part: number; at: { x: number; y: number } }[] {
  let l = known.get(g.world.places); if (!l) known.set(g.world.places, (l = DRIFTS.flatMap((d) => d.parts.flatMap((p, part) => { const at = g.world.places.findRoom(p.room); return at ? [{ d, part, at }] : []; })))); return l;
}
const phase = (g: Game, s: Spot): number => Math.floor(hash2(g.world.seed, s.part, s.n, 6100) * (s.row.len + s.row.gap));
/** Is there sand on column `col` of this row at that time? */
export function sandOn(g: Game, s: Spot, col = s.col, time = g.time): boolean { const L = s.row.len + s.row.gap, k = col - s.row.dir * Math.floor(time / s.row.every) + phase(g, s); return (((k % L) + L) % L) < s.row.len; }
export const sandAt = (g: Game, x: number, y: number): boolean => { const s = riverAt(g, x, y); return !!s && sandOn(g, s); };
/** By night the warm skull calls up the other eight. */
export const rafted = (g: Game, p: Player): boolean => clockAt(g.time).night && Object.keys(p.inventory).some((id) => (p.inventory[id] ?? 0) > 0 && C.items.get(id)?.rafts);
export function driftMarks(g: Game, p: Player): { dir: "n" | "s" | "e" | "w"; x: number; y: number; text: string; state: string }[] {
  if (!inPocket(p.y)) return []; const out: ReturnType<typeof driftMarks> = [], raft = rafted(g, p);
  if (raft && riverAt(g, p.x, p.y)) return out; // (they are under one's feet wherever one goes: the ways are named as anywhere)
  for (const [dir, dx, dy] of [["n", 0, -1], ["w", -1, 0], ["e", 1, 0], ["s", 0, 1]] as const) {
    const x = p.x + dx, y = p.y + dy, s = riverAt(g, x, y); if (!s) continue; const sand = sandOn(g, s);
    out.push({ dir, x, y, state: raft ? "raft" : sand ? (s.row.dir > 0 ? "east" : "west") : "water", text: raft ? tr("九個白白的骷髏，排在水面上。") : !sand ? tr("只有水。") : s.row.dir > 0 ? tr("一片沙，往東漂。") : tr("一片沙，往西漂。") });
  }
  return out;
}
export const SINK_HURT = 0.1;
const SOFT = (id: string): string => `ds:${id}`;
function sink(g: Game, p: Player, s: Spot, why: string): void {
  const a = g.world.places.findRoom(s.d.parts[s.part]!.out)!, m = p.martial; g.searched.delete(SOFT(p.id));
  let x = p.x; const room = s.d.parts[s.part]!.out; while (g.world.placeAt(x, a.y)?.room !== room) x += x < a.x ? 1 : -1; p.x = x; p.y = a.y;
  if (m) m.qi.cur = Math.max(1, m.qi.cur - Math.floor(m.qi.max * SINK_HURT));
  g.emit({ to: p.id, scene: true, text: why + (s.part ? tr("水沒過了頭頂，一點聲音也沒有。忽然一張網兜住你，把你拖回了東岸。") : tr("水沒過了頭頂，一點聲音也沒有。你亂抓，抓到了石梁，自己爬了上來。")) });
}
/** p has moved from (ox, oy) to where he stands. */
export function driftStep(g: Game, p: Player, ox: number, oy: number): void {
  if (!inPocket(p.y)) return; const s = riverAt(g, p.x, p.y), from = riverAt(g, ox, oy);
  if (s) {
    if (rafted(g, p)) { g.searched.delete(SOFT(p.id)); if (!from) g.emit({ to: p.id, text: tr("你把懷裡那個溫熱的骷髏放在水上。河底浮起八個白白的圓東西，跟它排成一排，托住了你的腳。") }); return; }
    if (!sandOn(g, s)) { sink(g, p, s, tr("你一腳踩在水上，像踩在空氣裡。")); return; }
    if (!from || from.part !== s.part || from.n !== s.n || !g.searched.has(SOFT(p.id))) g.searched.set(SOFT(p.id), g.time + s.d.sinks); // (shifting about on one patch gains nothing)
    return;
  }
  g.searched.delete(SOFT(p.id)); const m = p.martial, room = g.world.placeAt(p.x, p.y)?.room, key = `dc:${p.id}`; if (!from || !m || room !== from.d.far || (g.searched.get(key) ?? -Infinity) > g.time) return;
  g.searched.set(key, (Math.floor(g.time / FIND_TURN) + 1) * FIND_TURN); const n = roadWorth(m.exp, 240), { now, later } = earnQuiet(m, n), pot = Math.floor(gainPot(m, Math.floor(n / 2)));
  g.emit({ to: p.id, text: tr("腳底下的沙不動了。你走出好幾步，才相信自己已經過了河。（經驗 +{0}，潛能 +{1}）", now + later, pot) });
}
/** One heartbeat: the sand goes, with whoever stands on it. */
export function driftBeat(g: Game): void {
  for (const p of g.players.values()) {
    if (!p.character || p.gone || p.dream || !inPocket(p.y)) continue; const s = riverAt(g, p.x, p.y); if (!s) continue;
    if (rafted(g, p)) { g.searched.delete(SOFT(p.id)); continue; }
    if (Math.floor(g.time / s.row.every) !== Math.floor((g.time - 1) / s.row.every)) {
      if (s.col + s.row.dir < 0 || s.col + s.row.dir >= s.w) { sink(g, p, s, tr("沙漂到石壁底下去了，你給擋在外面。")); continue; }
      p.x += s.row.dir;
    }
    if (!sandAt(g, p.x, p.y)) { sink(g, p, s, tr("腳下的沙散了。")); continue; }
    const end = g.searched.get(SOFT(p.id)); if (end === undefined) { g.searched.set(SOFT(p.id), g.time + s.d.sinks); continue; }
    if (g.time >= end) sink(g, p, s, tr("沙沒過了你的胸口。"));
    else if (g.time === end - s.d.sinks + s.d.soft) g.emit({ to: p.id, text: tr("沙陷到你的膝蓋了，不能停！") });
  }
}
