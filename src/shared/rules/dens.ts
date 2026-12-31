// 獸穴 (owner 2026-12-27; data/dens.ts): the country is cut into blocks, and by the seed some of them are the ground of a kind of beast. Its beasts are there while somebody is near and leave the world when nobody is, so that
// a land of half a million cells costs no more than the few round its players. One struck down or tamed leaves its place empty for a while.
import { C } from "../content.js";
import { DENS } from "../data/dens.js";
import type { Game, NpcState } from "../game.js";
import { hash2 } from "../noise.js";
import { regionOf } from "../land.js";
import { isWalkable } from "../game.js";
import { homeAt } from "./home.js";

export const DEN_BLOCK = 8, DEN_SHARE = 0.55, DEN_REST = 240;
export interface Den { kind: string; spots: { x: number; y: number }[] }
const SOFT = new Set(["grass", "sand", "snow", "desert", "dirt", "reed", "field"]), kept = new WeakMap<object, Map<string, Den | null>>();
/** Whose ground this block is, if any's: always the same in the same world. */
export function denAt(g: Game, bx: number, by: number): Den | null {
  let all = kept.get(g.world); if (!all) kept.set(g.world, (all = new Map())); const k = `${bx},${by}`, was = all.get(k); if (was !== undefined) return was;
  const h = (n: number): number => hash2(g.world.seed, bx, by, 730 + n), cx = (bx + 0.5) * DEN_BLOCK, cy = (by + 0.5) * DEN_BLOCK, from = g.world.places.spawnSpot(); let den: Den | null = null;
  if (g.world.gen >= 54 && h(0) < DEN_SHARE && Math.abs(cx) < 640 && Math.abs(cy) < 400) {
    const far = from ? Math.max(Math.abs(cx - from.x), Math.abs(cy - from.y)) : 99, kinds = (DENS[regionOf(cx, cy).id] ?? []).filter((x) => (x.from ?? 0) <= far), sum = kinds.reduce((n, x) => n + x.w, 0); let at = h(1) * sum; const kind = kinds.find((x) => (at -= x.w) < 0);
    if (kind) {
      const spots: Den["spots"] = [], open = (x: number, y: number): boolean => !g.world.isTown(x, y) && isWalkable(g.world.base(x, y)) && SOFT.has(C.tiles.get(g.world.base(x, y))?.paint ?? "");
      for (let i = 0, n = 1 + Math.floor(h(2) * (kind.pack ?? 1)); i < 12 && spots.length < n; i++) { const x = bx * DEN_BLOCK + Math.floor(h(10 + i) * DEN_BLOCK), y = by * DEN_BLOCK + Math.floor(h(30 + i) * DEN_BLOCK); if (open(x, y) && [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([a, b]) => isWalkable(g.world.base(x + a, y + b))).length > 1 && !spots.some((s) => s.x === x && s.y === y)) spots.push({ x, y }); }
      if (spots.length) den = { kind: kind.id, spots };
    }
  }
  if (all.size > 4000) all.clear(); all.set(k, den); return den;
}
const block = (v: number): number => Math.floor(v / DEN_BLOCK);
/** Where this one belongs. */
export function denHome(g: Game, s: NpcState): { x: number; y: number } | null { const [bx, by, i] = (s.den ?? "").split(",").map(Number); return denAt(g, bx, by)?.spots[i] ?? null; }
/** Those near somebody come out, and those near nobody are gone. Called at every heartbeat and at every step. */
export function densWake(g: Game): void {
  const here = [...g.players.values()].filter((p) => p.character && !p.away && !p.gone).map((p) => [block(p.x), block(p.y)] as const);
  for (const s of [...g.npcs.values()]) if (s.den) {
    if (s.dead) { g.dens.set(s.den, g.time + DEN_REST); g.npcs.delete(s.id); continue; }
    const [bx, by] = s.den.split(",").map(Number); if (!s.m?.fight && !s.m?.faint && !here.some(([x, y]) => Math.abs(x - bx) <= 2 && Math.abs(y - by) <= 2)) g.npcs.delete(s.id);
  }
  const out = new Set([...g.npcs.values()].flatMap((s) => (s.den ? [s.den] : [])));
  for (const [x, y] of here) for (let bx = x - 1; bx <= x + 1; bx++) for (let by = y - 1; by <= y + 1; by++) {
    const den = denAt(g, bx, by); if (!den) continue;
    den.spots.forEach((at, i) => {
      const k = `${bx},${by},${i}`; if (out.has(k) || (g.dens.get(k) ?? 0) > g.time || !isWalkable(g.world.get(at.x, at.y)) || homeAt(g, at.x, at.y)) return;
      for (let n = 1; ; n++) { const id = `den-${den.kind}-${n}`, def = C.npcs.get(id); if (!def) return; if (g.npcs.has(id)) continue; g.npcs.set(id, { id, x: at.x, y: at.y, den: k, m: g.martialOf(def) }); out.add(k); return; }
    });
  }
}
/** Old empty places are forgotten. */
export function densForget(g: Game): void { for (const [k, t] of g.dens) if (t <= g.time) g.dens.delete(k); }
