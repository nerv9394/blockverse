// Hand-made places (C.places) laid over the seed world: towns, sect grounds and special scenes.
// - town and scene: fixed position (`origin`).
// - sect with `scatter`: the same layout everywhere, but where it stands comes from the world seed, so each seed
//   gives a different world; a road (官道, bridges over water) is laid from the starting town's nearest gate
//   to its `entrance`.
// Which places a world has depends on its generation (`since` / `until`); everything else on its seed.
import { C } from "./content.js";
import { t as tr } from "./i18n.js";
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

/** From this world generation, scattered places keep at least PLACE_GAP cells between them. */
export const SPREAD_GEN = 38;
export const PLACE_GAP = 20;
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
    defs.filter((p) => p.scatter).forEach((d, i) => {
      const s = d.scatter!;
      let at: { x: number; y: number } | null = null;
      // from gen 38 (owner 2026-12-14: the map was too crowded) places keep PLACE_GAP apart, and a place that finds no
      // room moves further out instead of falling back on its fixed origin
      const spread = gen >= SPREAD_GEN;
      const gap = spread ? PLACE_GAP : 6;
      for (let tries = 0; tries < (spread ? 400 : 80) && !at; tries++) {
        const angle = s.angle ? (s.angle[0] + hash2(seed, i, tries, 9101) * (s.angle[1] - s.angle[0])) * Math.PI / 180
          : hash2(seed, i, tries, 9101) * Math.PI * 2;
        const dist = s.minDist + hash2(seed, i, tries, 9102) * (s.maxDist - s.minDist) + (spread ? tries * 2 : 0);
        const c = { x: Math.round(centre.x + Math.cos(angle) * dist), y: Math.round(centre.y + Math.sin(angle) * dist) };
        if (!this.placed.some((p) => this.overlaps(p, d, c, gap))) at = c;
      }
      this.placed.push(this.make(d, at ?? d.origin));
    });
    if (start && style) for (const p of this.placed) if (p.def.scatter && p.def.entrance) this.layRoad(start, p, baseTile);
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


  /** A road from the start place's nearest gate to p's entrance. */
  private layRoad(start: Placed, p: Placed, baseTile: (x: number, y: number) => string): void {
    const e = p.def.entrance!;
    const [fx, fy] = SIDE[e.facing];
    const target = { x: p.origin.x + e.x + fx, y: p.origin.y + e.y + fy };
    let best: { x: number; y: number } | null = null;
    const far = (a: { x: number; y: number }) => Math.abs(a.x - target.x) + Math.abs(a.y - target.y);
    for (const [side, g] of Object.entries(start.def.gates ?? {}) as [Side, { x: number; y: number }][]) {
      const [dx, dy] = SIDE[side];
      const out = { x: start.origin.x + g.x + dx, y: start.origin.y + g.y + dy };
      if (!best || far(out) < far(best)) best = out;
    }
    // a place far along a journey (scatter.angle) takes its road from the nearest place already reached, not from the
    // starting town: the stops join up into one road, and no road runs hundreds of cells (slow to lay)
    if (p.def.scatter?.angle) {
      for (const q of this.placed) {
        if (q === p) break;
        if (!q.def.scatter || !q.def.entrance) continue;
        const qe = q.def.entrance, [qx, qy] = SIDE[qe.facing];
        const out = { x: q.origin.x + qe.x + qx, y: q.origin.y + qe.y + qy };
        if (!best || far(out) < far(best)) best = out;
      }
    }
    if (!best) return;
    for (const c of this.route(best, target)) {
      const k = key(c.x, c.y);
      if (!this.roads.has(k)) this.roads.set(k, this.style!.overTiles.includes(baseTile(c.x, c.y)) ? "bridge" : "road");
    }
  }

  /** Cheapest path (1 a step, 3 more a turn) inside a box round both ends, never through a place. */
  private route(from: { x: number; y: number }, to: { x: number; y: number }): { x: number; y: number }[] {
    const pad = 16;
    const x0 = Math.min(from.x, to.x) - pad, x1 = Math.max(from.x, to.x) + pad;
    const y0 = Math.min(from.y, to.y) - pad, y1 = Math.max(from.y, to.y) + pad;
    const W = x1 - x0 + 1, H = y1 - y0 + 1;
    const idx = (x: number, y: number, d: number) => ((y - y0) * W + (x - x0)) * 4 + d;
    const dist = new Float64Array(W * H * 4).fill(Infinity);
    const prev = new Int32Array(W * H * 4).fill(-1);
    const dirs: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];
    // every place's box (margin 1) marked once, the same cells inBox(x, y, 1) would refuse (a lookup per cell was the
    // slow part once the map held a hundred places)
    const boxes = new Uint8Array(W * H);
    for (const p of this.placed) {
      const ax = Math.max(x0, Math.ceil(p.origin.x - p.hw - 1)), bx = Math.min(x1, Math.floor(p.origin.x + p.hw + 1));
      const ay = Math.max(y0, Math.ceil(p.origin.y - p.hh - 1)), by = Math.min(y1, Math.floor(p.origin.y + p.hh + 1));
      for (let yy = ay; yy <= by; yy++) for (let xx = ax; xx <= bx; xx++) boxes[(yy - y0) * W + (xx - x0)] = 1;
    }
    const blocked = (x: number, y: number) => !(x === to.x && y === to.y) && !(x === from.x && y === from.y) && boxes[(y - y0) * W + (x - x0)] === 1;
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
          if (nx < x0 || nx > x1 || ny < y0 || ny > y1 || blocked(nx, ny)) continue;
          const cost = c + 1 + (nd !== d && !(x === from.x && y === from.y) ? 3 : 0);
          const ns = idx(nx, ny, nd);
          if (cost < dist[ns]) { dist[ns] = cost; prev[ns] = s; push(cost, ns); }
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
      const cell = p.def.legend[p.def.rows[gy][gx]];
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
    for (const r of p.rows) for (const ch of r) if (!p.legend[ch]) bad.push(`place ${p.id}: no legend for "${ch}"`);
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
