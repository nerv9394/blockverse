// 黃風 (data/gusts.ts, owner 2026-12-29: 「呢d係特別場境再加」): by the clock alone a wind comes, with a sign before it. Whoever walks on in the open is pushed back the way it blows; behind a rock (one's own will do), or
// standing still, one is safe. It never touches those who talk, fight or read. When it is over, things lie uncovered on the sand until the next. Nothing of it is saved: it is worked out from the seed and the time.
import { C } from "../content.js";
import { GUSTS, type GustDef } from "../data/gusts.js";
import type { Game, Player } from "../game.js";
import { canStep } from "../game.js";
import { wornIds } from "./gear.js";
import { hash2 } from "../noise.js";
import { inPocket } from "../places.js";
import { weatherSeen } from "../time.js";
import type { World } from "../world.js";
import { t as tr } from "../i18n.js";

type At = { x: number; y: number };
const springs = new WeakMap<World, Map<string, At | null>>();
/** The spot it comes from in this world. */
export function springOf(w: World, d: GustDef): At | null {
  let m = springs.get(w); if (!m) springs.set(w, (m = new Map()));
  if (!m.has(d.id)) m.set(d.id, w.places.findRoom(d.room)); return m.get(d.id)!;
}
const off = (a: At, b: At): number => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
/** The wind of this spot, blowing or not. */
export function windOf(g: Game, x: number, y: number): { d: GustDef; from: At } | undefined {
  if (inPocket(y)) return undefined;
  for (const d of GUSTS) { const from = springOf(g.world, d); if (from && off(from, { x, y }) <= d.far) return { d, from }; }
  return undefined;
}
export const turnOf = (d: GustDef): number => d.calm + d.sign + d.blow;
export function phaseOf(d: GustDef, time: number): "calm" | "sign" | "blow" { const n = time % turnOf(d); return n < d.calm ? "calm" : n < d.calm + d.sign ? "sign" : "blow"; }
/** Heartbeats until it is over; 0: it does not blow here. */
export function blowsHere(g: Game, x: number, y: number): number {
  const w = windOf(g, x, y); if (!w || phaseOf(w.d, g.time) !== "blow" || w.d.still.includes(g.world.placeAt(x, y)?.room ?? "")) return 0;
  return turnOf(w.d) - (g.time % turnOf(w.d));
}
/** Which way it blows at this spot: away from where it comes. */
export function downwind(from: At, x: number, y: number): [number, number] { const dx = x - from.x, dy = y - from.y; return Math.abs(dy) >= Math.abs(dx) ? [0, dy < 0 ? -1 : 1] : [dx < 0 ? -1 : 1, 0]; }
/** Is there a rock, a tree or a wall between it and this spot? */
export function sheltered(g: Game, x: number, y: number): boolean {
  const w = windOf(g, x, y); if (!w) return true; const [dx, dy] = downwind(w.from, x, y), t = C.tiles.get(g.world.get(x - dx, y - dy)); return !!t && !t.walkable && t.paint !== "water";
}
/** Something worn holds one to the ground. */
export const grounded = (p: Player): boolean => !!p.martial && wornIds(p.martial).some((id) => C.items.get(id)?.grounds);
/** How often a step holds against it. */
export const holdChance = (p: Player): number => (grounded(p) ? 1 : Math.min(0.7, 0.1 + (p.martial?.skills.force?.lv ?? 0) / 400));

/** After a step of p's own: the wind has its say. */
export function gustPush(g: Game, p: Player, delta: readonly [number, number]): void {
  const w = windOf(g, p.x, p.y); if (!w || !blowsHere(g, p.x, p.y) || sheltered(g, p.x, p.y)) return;
  const [dx, dy] = downwind(w.from, p.x, p.y), withIt = delta[0] === dx && delta[1] === dy; if (g.rand() < holdChance(p)) return;
  let n = 0; for (const most = withIt ? 1 : 2; n < most; n++) {
    const x = p.x + dx, y = p.y + dy, tile = g.world.get(x, y), at = g.world.placeAt(x, y);
    if (!C.tiles.get(tile)?.walkable || !canStep(p, tile) || at?.to || (!g.world.isTown(x, y) && [...g.players.values()].some((o) => o.id !== p.id && !o.gone && o.x === x && o.y === y))) break;
    p.x = x; p.y = y;
  }
  if (n) g.emit({ to: p.id, text: tr(withIt ? w.d.along : w.d.back) });
}
/** One heartbeat: those near are told when it comes, blows and is over. */
export function gustBeat(g: Game): void {
  for (const d of GUSTS) {
    const now = phaseOf(d, g.time); if (now === phaseOf(d, g.time - 1)) continue; const from = springOf(g.world, d); if (!from) continue;
    for (const p of g.players.values()) {
      if (!p.character || p.away || p.gone || p.dream || p.martial?.fight || inPocket(p.y) || off(from, p) > d.far || d.still.includes(g.world.placeAt(p.x, p.y)?.room ?? "")) continue;
      g.emit({ to: p.id, text: tr(now === "sign" ? d.coming : now === "blow" ? d.blows : d.over) });
    }
  }
}
/** What the last wind left uncovered on this cell, and until when. */
export function bared(g: Game, x: number, y: number): { item: string; until: number } | undefined {
  const w = windOf(g, x, y); if (!w || off(w.from, { x, y }) > w.d.strew || phaseOf(w.d, g.time) === "blow") return undefined;
  const { d, from } = w, k = Math.floor(g.time / turnOf(d)), span = d.strew * 2 + 1;
  for (let i = 0; i < d.count; i++) for (let j = 0; j < 9; j++) {
    const h = (n: number): number => hash2(g.world.seed, k, i * 16 + j, 7300 + n), X = from.x - d.strew + Math.floor(h(0) * span), Y = from.y - d.strew + Math.floor(h(1) * span), t = C.tiles.get(g.world.get(X, Y));
    if (!t?.walkable || t.trap || t.paint === "water" || g.world.placeAt(X, Y)) continue;
    if (X === x && Y === y) return { item: d.finds[h(2) < d.rare ? 1 : 0], until: (k + 1) * turnOf(d) };
    break;
  }
  return undefined;
}
export const baredKind = (id: string): "common" | "rare" | undefined => { for (const d of GUSTS) { if (d.finds[0] === id) return "common"; if (d.finds[1] === id) return "rare"; } return undefined; };

/** The sky at this spot, the wind of the place before the weather of the country. */
export function skySeen(g: Game, x: number, y: number): { name: string; as: string; sky: string } | undefined {
  const w = blowsHere(g, x, y) ? windOf(g, x, y) : undefined; return w ? { name: tr(w.d.name), as: "wind", sky: tr(w.d.sky) } : weatherSeen(g.world.seed, g.time, x, y);
}
