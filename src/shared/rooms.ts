// Every tile is a MUD "room". Wild rooms get text generated from the seed;
// rooms players build (on floor tiles) get the name, description and details they write.
import { C } from "./content.js";
import { regionOf } from "./land.js";
import { hash2 } from "./noise.js";
import type { PlaceCell } from "./places.js";

import { t as tr } from "./i18n.js";
export interface Scene {
  owner: string;            // player id
  name: string;
  desc: string;
  details: Record<string, string>;
}

export const SCENE_NAME_MAX = 12;
export const SCENE_DESC_MAX = 400;
export const DETAIL_MAX = 200;
export const DETAILS_MAX = 12;
/** Tiles a player may turn into a named scene. */
export const SCENE_TILES = ["floor"];

export const DIRS = {
  n: { dx: 0, dy: -1, en: "north", zh: "北" },
  s: { dx: 0, dy: 1, en: "south", zh: "南" },
  e: { dx: 1, dy: 0, en: "east", zh: "東" },
  w: { dx: -1, dy: 0, en: "west", zh: "西" },
} as const;
export type DirId = keyof typeof DIRS;

/** Text for wild rooms of one tile kind (C.roomtexts, id = tile id). `seen`: how it reads from next door. */
export interface WildText { id: string; names: string[]; descs: string[]; seen: string }


export function seenAs(tile: string): string {
  return C.roomtexts.get(tile)?.seen ?? C.tiles.get(tile)?.name ?? tile;
}

export interface RoomView {
  title: string;
  desc: string;
  exits: DirId[];
  around: string;           // what is next door, in words
  scene?: Scene;
}

/** What room text needs from a world. */
export interface RoomSource {
  seed: number;
  gen: number;
  placeAt(x: number, y: number): PlaceCell | null;
  wildAt(x: number, y: number): PlaceCell | null;
  get(x: number, y: number): string;
  isTown(x: number, y: number): boolean;
}

/** What only one of this people sees here (C.sights), or nothing. */
export function ownSight(world: RoomSource, x: number, y: number, race: string | undefined): string | undefined {
  return C.sights.get(world.placeAt(x, y)?.room ?? "")?.by[race ?? ""];
}

export function describeRoom(world: RoomSource, x: number, y: number, scene: Scene | undefined): RoomView {
  const seed = world.seed;
  const getTile = (x: number, y: number) => world.get(x, y);
  const tile = getTile(x, y);
  // (a sight of the country is there only as long as its ground is as it was)
  const wild = world.wildAt(x, y), town = world.placeAt(x, y)?.text ?? (wild?.tile === tile ? wild.text : null) ?? null;
  const text = town ? { names: [town.name], descs: [town.desc] }
    : C.roomtexts.get(`${tile}@${regionOf(x, y).id}`) ?? C.roomtexts.get(tile) ?? { names: [C.tiles.get(tile)?.name ?? tile], descs: [""] };
  const pick = (list: string[], salt: number) => list[Math.floor(hash2(seed, x, y, salt) * list.length)];
  const exits: DirId[] = [];
  const sides: string[] = [];
  for (const [id, d] of Object.entries(DIRS) as [DirId, (typeof DIRS)[DirId]][]) {
    const t = getTile(x + d.dx, y + d.dy);
    if (C.tiles.get(t)?.walkable) exits.push(id);
    if (t !== tile) sides.push(tr("{0}邊是{1}", tr(d.zh), seenAs(t)));
  }
  return {
    title: scene?.name || pick(text.names, 11),
    desc: scene?.desc || pick(text.descs, 12),
    exits,
    around: sides.length ? sides.join(tr("，")) + tr("。") : "",
    scene,
  };
}

export function checkSceneText(kind: "name" | "desc" | "detail", text: string): string | null {
  const max = kind === "name" ? SCENE_NAME_MAX : kind === "desc" ? SCENE_DESC_MAX : DETAIL_MAX;
  if (!text.trim()) return tr("內容不可以空白。");
  if ([...text].length > max) return tr("太長了，最多 {0} 字。", max);
  return null;
}
