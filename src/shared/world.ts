import { fbm, hash2, seedFromText } from "./noise.js";
import { placeTile, spawnSpot } from "./places.js";

/** World generation version. 1: wild only. 2: adds the starting town 青石鎮 at the centre.
 *  3: the town gains 武館, 茶館 and 城隍廟 (v0.5). 4: the road east to 茉花村 and 陷空島 (places, since 4). */
export const CURRENT_GEN = 4;

/** Terrain from the seed alone. Same seed + same (x, y) => same tile, everywhere. */
export function generateTile(seed: number, x: number, y: number): string {
  const height = fbm(seed, x, y, 24, 4, 1);
  const moisture = fbm(seed, x, y, 40, 3, 2);
  if (height < 0.36) return "water";
  if (height < 0.40) return "sand";
  if (height > 0.66) {
    return hash2(seed, x, y, 7) < 0.06 ? "ore" : "stone";
  }
  const treeChance = moisture > 0.55 ? 0.28 : 0.05;
  if (hash2(seed, x, y, 3) < treeChance) return "tree";
  return "grass";
}

export const key = (x: number, y: number) => `${x},${y}`;

/** A world = seed + the tiles players have changed. Only changes are ever saved. */
export class World {
  readonly seedText: string;
  readonly seed: number;
  readonly edits = new Map<string, string>();
  readonly gen: number;

  constructor(seedText: string, gen = CURRENT_GEN) {
    this.seedText = seedText;
    this.seed = seedFromText(seedText);
    this.gen = gen;
  }

  /** The tile before any player changes. */
  base(x: number, y: number): string {
    return placeTile(x, y, this.gen) ?? generateTile(this.seed, x, y);
  }

  /** Inside a protected hand-made place (a town)? */
  isTown(x: number, y: number): boolean {
    return placeTile(x, y, this.gen) !== null;
  }

  get(x: number, y: number): string {
    return this.edits.get(key(x, y)) ?? this.base(x, y);
  }

  set(x: number, y: number, tile: string): void {
    if (this.base(x, y) === tile) this.edits.delete(key(x, y));
    else this.edits.set(key(x, y), tile);
  }

  /** Find a walkable tile near the origin to start on. */
  findSpawn(walkable: (tile: string) => boolean): { x: number; y: number } {
    const start = spawnSpot(this.gen);
    if (start) return start;
    for (let r = 0; r < 200; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (const dy of [-r, r]) {
          if (walkable(this.get(dx, dy))) return { x: dx, y: dy };
          if (walkable(this.get(dy, dx))) return { x: dy, y: dx };
        }
      }
    }
    return { x: 0, y: 0 };
  }
}
