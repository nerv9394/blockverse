// Hand-made places (C.places) laid over the seed world: their tiles, room text, spawn and gates.
// Which places a world has depends only on its generation, so a world never changes under its players.
import { C } from "./content.js";
import type { Rec } from "./registry.js";

export interface RoomText { name: string; desc: string }
export type Side = "n" | "s" | "e" | "w";

export interface PlaceDef extends Rec {
  name: string;
  /** First and last world generation that has this place (no `until`: every later one). */
  since: number;
  until?: number;
  /** New characters start here (the first such place a world has). */
  start?: boolean;
  /** World position of the grid's centre cell. */
  origin: { x: number; y: number };
  /** Grid rows, all the same length and odd sized; one character per tile. */
  rows: string[];
  /** Character -> tile, and the room text key (default: the tile id). */
  legend: Record<string, { tile: string; room?: string }>;
  rooms: Record<string, RoomText>;
  /** Where people appear, relative to origin. */
  spawn: { x: number; y: number };
  /** Tile id of the room where the dead wake up (default: spawn). */
  respawn?: string;
  /** Exits to the wild, relative to origin; NPCs may live a distance beyond them. */
  gates?: Partial<Record<Side, { x: number; y: number }>>;
}

export interface PlaceCell { place: PlaceDef; tile: string; room: string }

let cache: { gen: number; version: number; list: PlaceDef[] } | null = null;

/** The places a world of this generation has (gen 1 worlds: none). */
export function placesFor(gen: number): PlaceDef[] {
  if (cache?.gen !== gen || cache.version !== C.places.version) {
    cache = { gen, version: C.places.version, list: C.places.filter((p) => gen >= p.since && (p.until === undefined || gen <= p.until)) };
  }
  return cache.list;
}

export function placeAt(x: number, y: number, gen: number): PlaceCell | null {
  for (const p of placesFor(gen)) {
    const hh = (p.rows.length - 1) / 2, hw = (p.rows[0].length - 1) / 2;
    const gx = x - p.origin.x + hw, gy = y - p.origin.y + hh;
    if (gy < 0 || gy >= p.rows.length || gx < 0 || gx >= p.rows[gy].length) continue;
    const cell = p.legend[p.rows[gy][gx]];
    if (!cell) continue;
    return { place: p, tile: cell.tile, room: cell.room ?? cell.tile };
  }
  return null;
}

export function placeTile(x: number, y: number, gen: number): string | null {
  return placeAt(x, y, gen)?.tile ?? null;
}

export function placeRoom(x: number, y: number, gen: number): RoomText | null {
  const c = placeAt(x, y, gen);
  return c ? c.place.rooms[c.room] ?? null : null;
}

/** World position of the first tile of this kind in any of the world's places. */
export function findTile(tile: string, gen: number): { x: number; y: number } | null {
  for (const p of placesFor(gen)) {
    const hh = (p.rows.length - 1) / 2, hw = (p.rows[0].length - 1) / 2;
    for (let gy = 0; gy < p.rows.length; gy++) {
      for (let gx = 0; gx < p.rows[gy].length; gx++) {
        if (p.legend[p.rows[gy][gx]]?.tile === tile) return { x: p.origin.x + gx - hw, y: p.origin.y + gy - hh };
      }
    }
  }
  return null;
}

/** World position of the first cell whose room key is `room` (only in places of this generation). */
export function findRoom(room: string, gen: number): { x: number; y: number } | null {
  for (const p of placesFor(gen)) {
    const hh = (p.rows.length - 1) / 2, hw = (p.rows[0].length - 1) / 2;
    for (let gy = 0; gy < p.rows.length; gy++) {
      for (let gx = 0; gx < p.rows[gy].length; gx++) {
        const c = p.legend[p.rows[gy][gx]];
        if (c && (c.room ?? c.tile) === room) return { x: p.origin.x + gx - hw, y: p.origin.y + gy - hh };
      }
    }
  }
  return null;
}

export function startPlace(gen: number): PlaceDef | undefined {
  return placesFor(gen).find((p) => p.start);
}

const abs = (p: PlaceDef, at: { x: number; y: number }) => ({ x: p.origin.x + at.x, y: p.origin.y + at.y });

/** Where new characters appear, or null if the world has no starting place. */
export function spawnSpot(gen: number): { x: number; y: number } | null {
  const p = startPlace(gen);
  return p ? abs(p, p.spawn) : null;
}

/** Where the dead wake up. */
export function respawnSpot(gen: number): { x: number; y: number } | null {
  const p = startPlace(gen);
  if (!p) return null;
  return (p.respawn ? findTile(p.respawn, gen) : null) ?? abs(p, p.spawn);
}

/** A gate of the starting place, in world coordinates. */
export function gateSpot(side: Side, gen: number): { x: number; y: number } | null {
  const p = startPlace(gen);
  const g = p?.gates?.[side];
  return p && g ? abs(p, g) : null;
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
  }
  return [...new Set(bad)];
}
