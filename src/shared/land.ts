// The lie of the land (world generation 54, owner 2026-12-25: 「整個世界的地圖」): one country for every world, with its two great rivers, its ranges, the desert west of the
// passes, snow in the north, wet rice country in the south and the sea in the east (records: data/land.ts). The seed only makes every bank, ridge and wood fall differently.
// Slow things (noise, distances to rivers) are worked out on a lattice of 4 cells, a block of 16 at a time, and kept.
import { LAND } from "./data/land.js";
import { fbm, hash2 } from "./noise.js";

export type RegionId = string;
export interface LandDef {
  /** A river: its course (points) and how wide it runs at its head and at its mouth (half widths, in cells). */
  rivers: { id: string; name: string; course: [number, number][]; from: number; to: number }[];
  lakes: { name: string; x: number; y: number; rx: number; ry: number }[];
  /** A range of hills: its spine, how far it spreads, and how unbroken it is (1 a wall with few passes). */
  ranges: { name: string; spine: [number, number][]; spread: number; high: number }[];
  hills: { x: number; y: number; r: number }[];
  /** Where each region lies: the first whose test holds (`x`, `y` below / above). */
  regions: { id: RegionId; name: string; west?: number; east?: number; north?: number; south?: number }[];
  /** West of it desert, north of it snow, south of it rice, east of it the sea. */
  desert: number; snow: number; south: number; sea: number;
}

const SIZE = 16, CELL = 4, NODES = SIZE / CELL + 1;
const TILES = ["grass", "sand", "water", "tree", "stone", "ore", "snow", "desert", "paddy", "field", "bamboo", "reed"] as const;
const T = Object.fromEntries(TILES.map((t, i) => [t, i])) as Record<(typeof TILES)[number], number>;
type Seg = { ax: number; ay: number; dx: number; dy: number; l2: number; u0: number; u1: number };
const segs = (pts: [number, number][]): Seg[] => {
  const len = pts.slice(1).map(([x, y], i) => Math.hypot(x - pts[i][0], y - pts[i][1])), all = len.reduce((a, b) => a + b, 0); let run = 0;
  return len.map((l, i) => { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], s = { ax, ay, dx: bx - ax, dy: by - ay, l2: l * l, u0: run / all, u1: (run + l) / all }; run += l; return s; });
};
/** Distance from a course, and how far along it (0..1). */
const along = (list: Seg[], x: number, y: number): [number, number] => {
  let d = Infinity, u = 0;
  for (const s of list) { const t = Math.max(0, Math.min(1, ((x - s.ax) * s.dx + (y - s.ay) * s.dy) / s.l2)), e = Math.hypot(x - s.ax - t * s.dx, y - s.ay - t * s.dy); if (e < d) { d = e; u = s.u0 + (s.u1 - s.u0) * t; } }
  return [d, u];
};
const RIVERS = LAND.rivers.map((r) => ({ ...r, segs: segs(r.course) })), RANGES = LAND.ranges.map((r) => ({ ...r, segs: segs(r.spine) }));

/** How far a river, a coast or a ridge may stray from where it is drawn. */
const STRAY = 9;
class Land {
  private blocks = new Map<number, Uint8Array>();
  constructor(private seed: number) {}
  tile(x: number, y: number): string {
    const bx = Math.floor(x / SIZE), by = Math.floor(y / SIZE), k = bx * 1_000_003 + by;
    let b = this.blocks.get(k);
    if (!b) { if (this.blocks.size > 6000) this.blocks.clear(); this.blocks.set(k, b = this.block(bx * SIZE, by * SIZE)); }
    return TILES[b[(y - by * SIZE) * SIZE + x - bx * SIZE]];
  }
  private block(x0: number, y0: number): Uint8Array {
    const s = this.seed, n = NODES * NODES, F = { wx: new Float32Array(n), wy: new Float32Array(n), river: new Float32Array(n), range: new Float32Array(n), h: new Float32Array(n), m: new Float32Array(n) };
    for (let j = 0; j < NODES; j++) for (let i = 0; i < NODES; i++) {
      const x = x0 + i * CELL, y = y0 + j * CELL, k = j * NODES + i, dx = (fbm(s, x, y, 38, 3, 41) - 0.5) * 2, dy = (fbm(s, x, y, 38, 3, 42) - 0.5) * 2, wx = x + dx * STRAY, wy = y + dy * STRAY;
      F.wx[k] = x + dx * STRAY * 2.6; F.wy[k] = y + dy * STRAY * 2.6;
      let river = 60; for (const r of RIVERS) { const [d, u] = along(r.segs, wx, wy); river = Math.min(river, d - (r.from + (r.to - r.from) * u)); }
      for (const l of LAND.lakes) river = Math.min(river, (Math.hypot((wx - l.x) / l.rx, (wy - l.y) / l.ry) - 1) * Math.min(l.rx, l.ry));
      F.river[k] = river;
      let range = -1; for (const r of RANGES) range = Math.max(range, r.high * (1 - along(r.segs, wx, wy)[0] / r.spread));
      for (const h of LAND.hills) range = Math.max(range, 0.9 * (1 - Math.hypot(wx - h.x, wy - h.y) / h.r));
      F.range[k] = range; F.h[k] = fbm(s, x, y, 22, 3, 1); F.m[k] = fbm(s, x, y, 34, 3, 2);
    }
    const out = new Uint8Array(SIZE * SIZE);
    for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
      const gx = Math.floor(i / CELL), gy = Math.floor(j / CELL), u = i / CELL - gx, v = j / CELL - gy, k = gy * NODES + gx;
      const at = (f: Float32Array) => (f[k] * (1 - u) + f[k + 1] * u) * (1 - v) + (f[k + NODES] * (1 - u) + f[k + NODES + 1] * u) * v;
      out[j * SIZE + i] = this.lay(x0 + i, y0 + j, at(F.wx), at(F.wy), at(F.river), at(F.range), at(F.h), at(F.m));
    }
    return out;
  }
  private lay(x: number, y: number, wx: number, wy: number, river: number, range: number, h: number, m: number): number {
    const r = hash2(this.seed, x, y, 3), coast = LAND.sea - wx, desert = wx < LAND.desert, snow = wy < LAND.snow, south = wy > LAND.south;
    if (coast < 0) return T.water;
    // ponds of the plain: small, and none in the desert but for an oasis
    const pond = h < (desert ? 0.262 : snow ? 0.25 : south ? 0.325 : 0.3);
    if (river < 0) return T.water;
    // rock: the ranges, with passes where the noise is low, and a lone crag here and there
    if (range + (h - 0.5) * 1.5 > 0.46 || h > (south ? 0.74 : 0.71)) return hash2(this.seed, x, y, 7) < 0.06 ? T.ore : T.stone;
    if (pond) return T.water;
    if (coast < 4 || river < 1.2) return south && r < 0.3 ? T.reed : T.sand;
    if (river < 3.5 && r < 0.16) return T.reed;
    if (desert) return h < 0.3 ? (r < 0.3 ? T.tree : T.grass) : T.desert;
    if (snow) return r < (m > 0.55 ? 0.24 : 0.05) ? T.tree : T.snow;
    if (h < (south ? 0.345 : 0.322)) return T.sand;
    const hilly = range > 0.02;
    if (south) return m > 0.56 ? (r < 0.3 ? T.bamboo : r < 0.36 ? T.tree : T.grass) : m < 0.46 && !hilly ? (r < 0.93 ? T.paddy : T.grass) : r < 0.09 ? T.tree : T.grass;
    if (m > 0.55 || hilly) return r < 0.26 ? T.tree : T.grass;
    if (m < 0.43) return r < 0.95 ? T.field : T.tree;
    return r < 0.05 ? T.tree : T.grass;
  }
}
let last: { seed: number; land: Land } | undefined;
const seeds = new Map<number, Land>();
const landOf = (seed: number): Land => {
  if (last?.seed === seed) return last.land;
  let l = seeds.get(seed);
  if (!l) { if (seeds.size > 4) seeds.clear(); seeds.set(seed, l = new Land(seed)); }
  last = { seed, land: l };
  return l;
};
export const landTile = (seed: number, x: number, y: number): string => landOf(seed).tile(x, y);
/** The region a spot lies in (its texts, data/roomtext.ts). */
export const regionOf = (x: number, y: number): { id: RegionId; name: string } => LAND.regions.find((r) => (r.west === undefined || x < r.west) && (r.east === undefined || x >= r.east) && (r.north === undefined || y < r.north) && (r.south === undefined || y >= r.south))!;
