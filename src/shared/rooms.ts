// Every tile is a MUD "room". Wild rooms get text generated from the seed;
// rooms players build (on floor tiles) get the name, description and details they write.
import { C } from "./content.js";
import { hash2 } from "./noise.js";
import { townRoom } from "./town.js";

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

interface RoomText { names: string[]; descs: string[]; seen: string }

/** Original text for wild rooms. `seen` is how the tile reads from next door. */
const WILD: Record<string, RoomText> = {
  grass: {
    names: ["草地", "青草坡", "曠野", "野花地"],
    descs: [
      "一片開闊嘅草地，風吹過時草浪一層層咁推開。",
      "青草長到腳眼咁高，偶然有幾隻蚱蜢跳出嚟。",
      "四周好靜，只聽到風聲同遠處嘅雀仔叫。",
      "草叢中間開滿細細粒嘅野花，黃白相間。",
    ],
    seen: "草地",
  },
  dirt: {
    names: ["泥地", "翻開嘅泥地"],
    descs: ["地面俾人掘開過，泥土仲係鬆嘅。", "一塊光禿禿嘅泥地，上面有幾個腳印。"],
    seen: "泥地",
  },
  sand: {
    names: ["沙灘", "河岸"],
    descs: ["幼細嘅沙粒喺腳底沙沙作響，水邊有啲細貝殼。", "濕潤嘅沙地，水氣撲面。"],
    seen: "沙地",
  },
  floor: {
    names: ["木地板"],
    descs: ["一塊塊木板鋪得平平整整，睇得出係有人親手起嘅。"],
    seen: "木地板",
  },
};

export function seenAs(tile: string): string {
  return WILD[tile]?.seen ?? C.tiles.get(tile)?.name ?? tile;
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
  get(x: number, y: number): string;
  isTown(x: number, y: number): boolean;
}

export function describeRoom(world: RoomSource, x: number, y: number, scene: Scene | undefined): RoomView {
  const seed = world.seed;
  const getTile = (x: number, y: number) => world.get(x, y);
  const tile = getTile(x, y);
  const town = world.isTown(x, y) ? townRoom(x, y, world.gen) : null;
  const text = town ? { names: [town.name], descs: [town.desc], seen: town.name }
    : WILD[tile] ?? { names: [C.tiles.get(tile)?.name ?? tile], descs: [""], seen: tile };
  const pick = (list: string[], salt: number) => list[Math.floor(hash2(seed, x, y, salt) * list.length)];
  const exits: DirId[] = [];
  const sides: string[] = [];
  for (const [id, d] of Object.entries(DIRS) as [DirId, (typeof DIRS)[DirId]][]) {
    const t = getTile(x + d.dx, y + d.dy);
    if (C.tiles.get(t)?.walkable) exits.push(id);
    if (t !== tile) sides.push(`${d.zh}面係${seenAs(t)}`);
  }
  return {
    title: scene?.name || pick(text.names, 11),
    desc: scene?.desc || pick(text.descs, 12),
    exits,
    around: sides.length ? sides.join("，") + "。" : "",
    scene,
  };
}

export function checkSceneText(kind: "name" | "desc" | "detail", text: string): string | null {
  const max = kind === "name" ? SCENE_NAME_MAX : kind === "desc" ? SCENE_DESC_MAX : DETAIL_MAX;
  if (!text.trim()) return "內容唔可以留空。";
  if ([...text].length > max) return `太長喇，最多 ${max} 字。`;
  return null;
}
