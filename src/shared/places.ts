// Hand-made places (C.places) laid over the seed world: towns, sect grounds and special scenes.
// - town and scene: fixed position (`origin`).
// - sect with `scatter`: the same layout everywhere, but where it stands comes from the world seed, so each seed
//   gives a different world; a road (官道, bridges over water) is laid from the starting town's nearest gate
//   to its `entrance`.
// Which places a world has depends on its generation (`since` / `until`); everything else on its seed.
import { C } from "./content.js";
import { t as tr } from "./i18n.js";
import { SITES } from "./data/sites.js";
import { hash2 } from "./noise.js";
import type { Rec } from "./registry.js";

export interface RoomText {
  name: string;
  desc: string;
  /** A notice board stands here (read board, post). */
  board?: boolean;
  /** Something hidden here: `search` in this room finds it, once for each character (a 迷題's clue or key). */
  finds?: { item: string; text: string };
}
export type Side = "n" | "s" | "e" | "w";
export type PlaceKind = "town" | "sect" | "scene";

export interface PlaceDef extends Rec {
  name: string;
  /** town: a fixed town; sect: a school's grounds (placed by the seed when it has `scatter`); scene: fixed special place. */
  kind: PlaceKind;
  /** First and last world generation that has this place (no `until`: every later one). */
  since: number;
  until?: number;
  /** New characters start here (the first such place a world has). */
  start?: boolean;
  /** World position of the grid's centre cell (for places with `scatter`, only a fallback). */
  origin: { x: number; y: number };
  /** Where the seed may put it: a distance (in steps) from the starting place's centre. */
  /** `angle` (degrees, 0 east, 90 south, 180 west, 270 north) keeps it within a sector, so a journey can run one way
   *  (owner 2026-12-21: 「唔怕大，可以慢慢去走」; 《西遊記》's road runs west, its stops further out one after another). */
  scatter?: { minDist: number; maxDist: number; angle?: [number, number] };
  /** The cell (relative to the centre) the road leads to, and which way it opens. */
  entrance?: { x: number; y: number; facing: Side };
  /** Grid rows, all the same length and odd sized; one character per tile. */
  rows: string[];
  /** Character -> tile, and the room text key (default: the tile id). `to`: a door into another place (圖中圖):
   *  stepping onto this cell puts you on the first cell of that room. */
  legend: Record<string, { tile: string; room?: string; to?: string }>;
  rooms: Record<string, RoomText>;
  /** Where people appear, relative to origin. */
  spawn: { x: number; y: number };
  /** Tile id of the room where the dead wake up (default: spawn). */
  respawn?: string;
  /** An interior (圖中圖, owner 2026-12-16): not on the world map but in a pocket of its own far away, reached only
   *  through cells whose legend has `to`. Its edges must be walls or doors. */
  inside?: boolean;
  /** No road leads there: one finds it by its 座標. */
  alone?: boolean;
  /** Lies in cloud on every map (rules/atlas.ts). */
  misty?: boolean;
  /** Not on the old map-maker's map before this errand is done; `hidden`: and nothing says that it is missing. */
  blank?: { quest: string; hidden?: boolean };
  /** Exits to the wild, relative to origin; NPCs may live a distance beyond them. */
  gates?: Partial<Record<Side, { x: number; y: number }>>;
}

/** How the roads laid to scattered places look (data/places.ts ROAD_STYLE). */
export interface RoadStyle { tile: string; room: RoomText; bridgeTile: string; bridgeRoom: RoomText; overTiles: string[] }

export interface PlaceCell { tile: string; room: string; text: RoomText | null; place?: string; to?: string }

interface Placed { def: PlaceDef; origin: { x: number; y: number }; hw: number; hh: number }

const SIDE: Record<Side, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
const key = (x: number, y: number) => `${x},${y}`;

/** Cells between any two places, and how far the seed may move one from its site. */
export const PLACE_GAP = 12;
export const SITE_STRAY = 4;
/** What a step of a new road costs by the ground (4 on open ground, 2 along a road that is there). */
const ROAD_COST: Record<string, number> = { tree: 5, bamboo: 5, water: 16, stone: 14, ore: 14, desert: 4, paddy: 5 };
/** Interiors lie in a pocket far south of everything (`y` from POCKET_Y), POCKET_STEP apart; anything there that is not
 *  an interior is VOID_TILE, a wall nobody passes. */
export const POCKET_Y = 100_000;
export const POCKET_STEP = 80;
export const VOID_TILE = "void";
export const inPocket = (y: number) => y >= POCKET_Y - POCKET_STEP;

/** A place's record as it stands now. The layout keeps the record it was laid from, and a language switch puts another in its
 *  place, so anything shown (names, room texts) is read through here; rows and legends never change with the language. */
const asShown = (d: PlaceDef): PlaceDef => C.places.get(d.id) ?? d;

/** The places of one world (by seed and generation), and the roads to them. */
export class PlaceLayout {
  readonly placed: Placed[] = [];
  /** Road cells: "road" or "bridge". */
  readonly roads = new Map<string, "road" | "bridge">();

  constructor(seed: number, gen: number, baseTile: (x: number, y: number) => string, private style?: RoadStyle) {
    const all = C.places.filter((p) => gen >= p.since && (p.until === undefined || gen <= p.until));
    const defs = all.filter((p) => !p.inside);
    for (const d of defs.filter((p) => !p.scatter)) this.placed.push(this.make(d, d.origin));
    const start = this.placed.find((p) => p.def.start);
    const centre = start ? start.origin : { x: 0, y: 0 };
    // every place where the country has it (data/sites.ts), a little to one side or the other by the seed; the large ones choose first
    const loose = defs.map((def, i) => ({ def, i })).filter(({ def }) => def.scatter), size = (d: PlaceDef) => d.rows.length * d.rows[0].length;
    const found = new Map<PlaceDef, { x: number; y: number }>(), taken = [...this.placed];
    for (const { def, i } of [...loose].sort((p, q) => size(q.def) - size(p.def) || p.i - q.i)) {
      const site = SITES[def.id], h = (n: number) => hash2(seed, i, n, 9101), s = def.scatter!;
      const angle = (s.angle ? s.angle[0] + h(1) * (s.angle[1] - s.angle[0]) : h(1) * 360) * Math.PI / 180, dist = s.minDist + h(2) * (s.maxDist - s.minDist);
      const stray = size(def) > 300 ? 1 : SITE_STRAY;
      const want = site ? { x: site[0] + Math.round((h(1) - 0.5) * 2 * stray), y: site[1] + Math.round((h(2) - 0.5) * 2 * stray) } : { x: Math.round(centre.x + Math.cos(angle) * dist), y: Math.round(centre.y + Math.sin(angle) * dist) };
      let at = want;
      search: for (let r = 0; r < 160; r++) for (let ox = -r; ox <= r; ox++) for (let oy = -r; oy <= r; oy += Math.abs(ox) === r || r === 0 ? 1 : 2 * r) {
        const c = { x: want.x + ox, y: want.y + oy };
        if (!taken.some((p) => this.overlaps(p, def, c, PLACE_GAP))) { at = c; break search; }
      }
      found.set(def, at); taken.push(this.make(def, at));
    }
    for (const { def } of loose) this.placed.push(this.make(def, found.get(def)!));
    if (start && style) this.layRoads(start, baseTile);
    // interiors last, in the pocket, one after another along x
    all.filter((p) => p.inside).forEach((d, i) => this.placed.push(this.make(d, { x: i * POCKET_STEP, y: POCKET_Y })));
  }

  /** Where a door's room is (its first cell). */
  doorTarget(to: string): { x: number; y: number } | null {
    return this.findRoom(to);
  }

  /** For a cell inside an interior, the cell of the outer world whose door leads (perhaps through other interiors) into
   *  it; otherwise the cell itself. Lets a long walk be measured on the world map. */
  outside(x: number, y: number): { x: number; y: number } {
    for (let hop = 0; hop < 8 && inPocket(y); hop++) {
      const here = this.placed.find((p) => p.def.inside && Math.abs(x - p.origin.x) <= p.hw && Math.abs(y - p.origin.y) <= p.hh);
      if (!here) break;
      const rooms = new Set(Object.values(here.def.legend).map((l) => l.room ?? l.tile));
      const door = this.first((c, p) => p !== here.def && !!c.to && rooms.has(c.to));
      if (!door) break;
      ({ x, y } = door);
    }
    return { x, y };
  }

  private make(def: PlaceDef, origin: { x: number; y: number }): Placed {
    return { def, origin, hw: (def.rows[0].length - 1) / 2, hh: (def.rows.length - 1) / 2 };
  }

  private overlaps(p: Placed, d: PlaceDef, c: { x: number; y: number }, margin: number): boolean {
    const hw = (d.rows[0].length - 1) / 2, hh = (d.rows.length - 1) / 2;
    return Math.abs(p.origin.x - c.x) <= p.hw + hw + margin && Math.abs(p.origin.y - c.y) <= p.hh + hh + margin;
  }


  /** The roads, joined into one net: from the first town outward, each place to the nearest one that has a road already; then short cuts where two neighbours
   *  would else have to go a long way round. */
  private layRoads(start: Placed, baseTile: (x: number, y: number) => string): void {
    type End = { x: number; y: number };
    const ends: { at: End[]; ways: [number, number][] }[] = [], far = (a: End, b: End) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    ends.push({ at: (Object.entries(start.def.gates ?? {}) as [Side, End][]).map(([side, g]) => ({ x: start.origin.x + g.x + SIDE[side][0], y: start.origin.y + g.y + SIDE[side][1] })), ways: [] });
    const rest = this.placed.filter((p) => p.def.scatter && p.def.entrance && !p.def.alone).map((p) => { const e = p.def.entrance!, [fx, fy] = SIDE[e.facing]; return { x: p.origin.x + e.x + fx, y: p.origin.y + e.y + fy }; })
      .sort((a, b) => far(a, start.origin) - far(b, start.origin) || a.x - b.x || a.y - b.y);
    const join = (i: number, j: number) => {
      let best: [End, End] | null = null;
      for (const a of ends[i].at) for (const b of ends[j].at) if (!best || far(a, b) < far(...best)) best = [a, b];
      const way = this.route(best![0], best![1], baseTile);
      for (const c of way) { const k = key(c.x, c.y); if (!this.roads.has(k)) this.roads.set(k, this.style!.overTiles.includes(baseTile(c.x, c.y)) ? "bridge" : "road"); }
      ends[i].ways.push([j, way.length]); ends[j].ways.push([i, way.length]);
    };
    // (each time the unjoined place nearest to the net, so that a journey's stops follow one another)
    const left = new Map(rest.map((p, i) => [i, { p, near: 0, d: Math.min(...ends[0].at.map((a) => far(a, p))) }]));
    while (left.size) {
      let pick = -1; for (const [i, v] of left) if (pick < 0 || v.d < left.get(pick)!.d) pick = i;
      const { p, near } = left.get(pick)!; left.delete(pick);
      const n = ends.push({ at: [p], ways: [] }) - 1; join(near, n);
      for (const v of left.values()) { const d = far(p, v.p); if (d < v.d) { v.d = d; v.near = n; } }
    }
    for (let i = 1; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) {
      const d = far(ends[i].at[0], ends[j].at[0]);
      if (d > 75) continue;
      // how long the way round is now, looked for only as far as it matters
      const limit = d * 2.4, seen = new Map([[i, 0]]), open = [i];
      while (open.length) { const u = open.shift()!; for (const [v, l] of ends[u].ways) { const t = seen.get(u)! + l; if (t < limit && t < (seen.get(v) ?? Infinity)) { seen.set(v, t); open.push(v); } } }
      if (!seen.has(j)) join(i, j);
    }
  }

  /** Cheapest path inside a box round both ends, never through a place: along a road already there, else round hills and over water where it is narrow; a turn costs a little. */
  private route(from: { x: number; y: number }, to: { x: number; y: number }, baseTile: (x: number, y: number) => string): { x: number; y: number }[] {
    const pad = 24;
    const x0 = Math.min(from.x, to.x) - pad, x1 = Math.max(from.x, to.x) + pad;
    const y0 = Math.min(from.y, to.y) - pad, y1 = Math.max(from.y, to.y) + pad;
    const W = x1 - x0 + 1, H = y1 - y0 + 1;
    const idx = (x: number, y: number, d: number) => ((y - y0) * W + (x - x0)) * 4 + d;
    const dist = new Int32Array(W * H * 4).fill(0x7fffffff);
    const prev = new Int32Array(W * H * 4).fill(-1);
    const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
    // what a step onto a cell costs, 0 while not looked at, 255 where a place stands (margin 1)
    const cost = new Uint8Array(W * H);
    for (const p of this.placed) {
      const ax = Math.max(x0, Math.ceil(p.origin.x - p.hw - 1)), bx = Math.min(x1, Math.floor(p.origin.x + p.hw + 1));
      const ay = Math.max(y0, Math.ceil(p.origin.y - p.hh - 1)), by = Math.min(y1, Math.floor(p.origin.y + p.hh + 1));
      for (let yy = ay; yy <= by; yy++) for (let xx = ax; xx <= bx; xx++) cost[(yy - y0) * W + (xx - x0)] = 255;
    }
    cost[(to.y - y0) * W + to.x - x0] = cost[(from.y - y0) * W + from.x - x0] = 2;
    const step = (x: number, y: number): number => {
      const k = (y - y0) * W + (x - x0);
      if (!cost[k]) { const t = this.roads.get(key(x, y)); cost[k] = t ? 2 : ROAD_COST[baseTile(x, y)] ?? 4; }
      return cost[k];
    };
    const buckets: number[][] = [];
    const push = (c: number, s: number) => { (buckets[c] ??= []).push(s); };
    for (let d = 0; d < 4; d++) { dist[idx(from.x, from.y, d)] = 0; push(0, idx(from.x, from.y, d)); }
    let end = -1;
    for (let c = 0; c < buckets.length && end < 0; c++) {
      const list = buckets[c];
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        const s = list[i];
        if (dist[s] !== c) continue;
        const d = s % 4, cell = (s - d) / 4;
        const x = (cell % W) + x0, y = Math.floor(cell / W) + y0;
        if (x === to.x && y === to.y) { end = s; break; }
        for (let nd = 0; nd < 4; nd++) {
          const nx = x + dirs[nd][0], ny = y + dirs[nd][1];
          if (nx < x0 || nx > x1 || ny < y0 || ny > y1) continue;
          const by = step(nx, ny);
          if (by === 255) continue;
          const all = c + by + (nd !== d && !(x === from.x && y === from.y) ? 5 : 0);
          const ns = idx(nx, ny, nd);
          if (all < dist[ns]) { dist[ns] = all; prev[ns] = s; push(all, ns); }
        }
      }
    }
    const out: { x: number; y: number }[] = [];
    for (let s = end; s >= 0; s = prev[s]) {
      const cell = (s - (s % 4)) / 4;
      out.push({ x: (cell % W) + x0, y: Math.floor(cell / W) + y0 });
    }
    return out.reverse();
  }

  at(x: number, y: number): PlaceCell | null {
    for (const p of this.placed) {
      const gx = x - p.origin.x + p.hw, gy = y - p.origin.y + p.hh;
      if (gy < 0 || gy >= p.def.rows.length || gx < 0 || gx >= p.def.rows[gy].length) continue;
      const cell = p.def.legend[p.def.rows[gy][gx]]; // (a blank in the grid: the wild shows there, so a place need not be square)
      if (!cell) continue;
      const room = cell.room ?? cell.tile;
      const shown = asShown(p.def);
      return { tile: cell.tile, room, text: shown.rooms[room] ?? null, place: shown.name, ...(cell.to ? { to: cell.to } : {}) };
    }
    if (inPocket(y)) return { tile: VOID_TILE, room: VOID_TILE, text: null };
    const r = this.roads.get(key(x, y));
    if (r && this.style) {
      const said = (x: RoomText): RoomText => ({ ...x, name: tr(x.name), desc: tr(x.desc) }); // no record of its own, so no overlay reaches it
      return r === "bridge" ? { tile: this.style.bridgeTile, room: "bridge", text: said(this.style.bridgeRoom) }
        : { tile: this.style.tile, room: "road", text: said(this.style.room) };
    }
    return null;
  }

  /** Named spots worth walking to (shops, halls, a temple): rooms of a place that take up few cells, the first cell of
   *  each; streets and lanes, which fill many cells, are left out. Grouped by place, nearest place first. */
  landmarks(near: { x: number; y: number }): { place: string; room: string; name: string; x: number; y: number }[] {
    const out: { place: string; room: string; name: string; x: number; y: number; d: number }[] = [];
    for (const p of this.placed) {
      const shown = asShown(p.def);
      const cells = new Map<string, { x: number; y: number; n: number }>();
      for (let gy = 0; gy < p.def.rows.length; gy++) {
        for (let gx = 0; gx < p.def.rows[gy].length; gx++) {
          const c = p.def.legend[p.def.rows[gy][gx]];
          if (!c) continue;
          const room = c.room ?? c.tile;
          const had = cells.get(room);
          if (had) had.n++; else cells.set(room, { x: p.origin.x + gx - p.hw, y: p.origin.y + gy - p.hh, n: 1 });
        }
      }
      const d = Math.abs(p.origin.x - near.x) + Math.abs(p.origin.y - near.y);
      for (const [room, c] of cells) {
        const text = shown.rooms[room];
        if (text && c.n <= 4) out.push({ place: shown.name, room, name: text.name, x: c.x, y: c.y, d });
      }
    }
    return out.sort((a, b) => a.d - b.d).map(({ d: _d, ...r }) => r);
  }

  /** World position of the first cell matching. */
  private first(match: (c: { tile: string; room?: string; to?: string }, p: PlaceDef) => boolean): { x: number; y: number } | null {
    for (const p of this.placed) {
      for (let gy = 0; gy < p.def.rows.length; gy++) {
        for (let gx = 0; gx < p.def.rows[gy].length; gx++) {
          const c = p.def.legend[p.def.rows[gy][gx]];
          if (c && match(c, p.def)) return { x: p.origin.x + gx - p.hw, y: p.origin.y + gy - p.hh };
        }
      }
    }
    return null;
  }

  findTile(tile: string): { x: number; y: number } | null {
    return this.first((c) => c.tile === tile);
  }

  findRoom(room: string): { x: number; y: number } | null {
    return this.first((c) => (c.room ?? c.tile) === room);
  }

  /** The first cell of a room that `open` accepts (one a walker can stand on), else its first cell. */
  findOpenRoom(room: string, open: (x: number, y: number) => boolean): { x: number; y: number } | null {
    let found: { x: number; y: number } | null = null;
    for (const p of this.placed) {
      for (let gy = 0; gy < p.def.rows.length && !found; gy++) {
        for (let gx = 0; gx < p.def.rows[gy].length; gx++) {
          const c = p.def.legend[p.def.rows[gy][gx]];
          const x = p.origin.x + gx - p.hw, y = p.origin.y + gy - p.hh;
          if (c && (c.room ?? c.tile) === room && open(x, y)) { found = { x, y }; break; }
        }
      }
      if (found) return found;
    }
    return this.findRoom(room);
  }

  private start(): Placed | undefined {
    return this.placed.find((p) => p.def.start);
  }

  spawnSpot(): { x: number; y: number } | null {
    const p = this.start();
    return p ? { x: p.origin.x + p.def.spawn.x, y: p.origin.y + p.def.spawn.y } : null;
  }

  respawnSpot(): { x: number; y: number } | null {
    const p = this.start();
    if (!p) return null;
    return (p.def.respawn ? this.findTile(p.def.respawn) : null) ?? this.spawnSpot();
  }

  gateSpot(side: Side): { x: number; y: number } | null {
    const p = this.start();
    const g = p?.def.gates?.[side];
    return p && g ? { x: p.origin.x + g.x, y: p.origin.y + g.y } : null;
  }

  /** Where each place stands in this world. */
  where(): { id: string; name: string; kind: PlaceKind; x: number; y: number }[] {
    return this.placed.map((p) => ({ id: p.def.id, name: asShown(p.def).name, kind: p.def.kind, ...p.origin }));
  }
}

/** Broken references inside places (for checkContent). */
export function checkPlaces(hasTile: (id: string) => boolean): string[] {
  const bad: string[] = [];
  for (const p of C.places.list()) {
    const w = p.rows[0]?.length ?? 0;
    if (!w || w % 2 === 0 || p.rows.length % 2 === 0 || p.rows.some((r) => r.length !== w)) bad.push(`place ${p.id}: rows must be one odd size`);
    for (const r of p.rows) for (const ch of r) if (ch !== " " && !p.legend[ch]) bad.push(`place ${p.id}: no legend for "${ch}"`);
    for (const [ch, c] of Object.entries(p.legend)) {
      if (!hasTile(c.tile)) bad.push(`place ${p.id}: "${ch}" tile ${c.tile}`);
      if (!p.rooms[c.room ?? c.tile]) bad.push(`place ${p.id}: "${ch}" room ${c.room ?? c.tile}`);
    }
    if (p.scatter && !p.entrance) bad.push(`place ${p.id}: a scattered place needs an entrance`);
    if (p.entrance) {
      const hw = (w - 1) / 2, hh = (p.rows.length - 1) / 2;
      const ch = p.rows[p.entrance.y + hh]?.[p.entrance.x + hw];
      if (!ch || !p.legend[ch]) bad.push(`place ${p.id}: entrance outside the grid`);
    }
  }
  return [...new Set(bad)];
}
