// All game rules. Every change to the game goes through apply(), as a plain-data Action,
// so the same code can later run on a host and receive actions over the network.
import { DUG_TILE, ITEMS, RECIPES, TILES } from "./content.js";
import { World, key } from "./world.js";

export type Dir = "n" | "s" | "e" | "w";

export type Action =
  | { type: "move"; player: string; dir: Dir }
  | { type: "dig"; player: string; x: number; y: number }
  | { type: "place"; player: string; x: number; y: number; item: string }
  | { type: "craft"; player: string; recipe: string };

export interface Player {
  id: string;
  name: string;
  x: number;
  y: number;
  inventory: Record<string, number>;
}

export interface Result {
  ok: boolean;
  message?: string;
}

export const REACH = 2;
const DELTA: Record<Dir, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };

export const isWalkable = (tile: string) => TILES[tile]?.walkable ?? false;

export interface SaveData {
  version: 1;
  seed: string;
  edits: [string, string][];
  players: Player[];
}

export class Game {
  readonly world: World;
  readonly players = new Map<string, Player>();
  /** Hits so far on tiles being dug; not saved. */
  private damage = new Map<string, number>();

  constructor(seedText: string) {
    this.world = new World(seedText);
  }

  addPlayer(id: string, name: string): Player {
    const existing = this.players.get(id);
    if (existing) return existing;
    const spawn = this.world.findSpawn(isWalkable);
    const p: Player = { id, name, x: spawn.x, y: spawn.y, inventory: {} };
    this.players.set(id, p);
    return p;
  }

  playerAt(x: number, y: number): Player | undefined {
    for (const p of this.players.values()) if (p.x === x && p.y === y) return p;
    return undefined;
  }

  apply(a: Action): Result {
    const p = this.players.get(a.player);
    if (!p) return { ok: false, message: "未知玩家" };
    switch (a.type) {
      case "move": {
        const [dx, dy] = DELTA[a.dir];
        const nx = p.x + dx, ny = p.y + dy;
        if (!isWalkable(this.world.get(nx, ny))) return { ok: false };
        if (this.playerAt(nx, ny)) return { ok: false };
        p.x = nx; p.y = ny;
        return { ok: true };
      }
      case "dig": {
        if (!inReach(p, a.x, a.y)) return { ok: false, message: "太遠" };
        const tile = TILES[this.world.get(a.x, a.y)];
        if (!tile || !tile.drop) return { ok: false, message: `${tile?.name ?? "呢格"}掘唔到` };
        const k = key(a.x, a.y);
        const hits = (this.damage.get(k) ?? 0) + 1;
        if (hits < tile.hardness) {
          this.damage.set(k, hits);
          return { ok: true, message: `${tile.name} ${hits}/${tile.hardness}` };
        }
        this.damage.delete(k);
        this.world.set(a.x, a.y, DUG_TILE);
        p.inventory[tile.drop] = (p.inventory[tile.drop] ?? 0) + 1;
        return { ok: true, message: `+1 ${ITEMS[tile.drop]?.name ?? tile.drop}` };
      }
      case "place": {
        if (!inReach(p, a.x, a.y)) return { ok: false, message: "太遠" };
        const item = ITEMS[a.item];
        if (!item?.places) return { ok: false, message: "呢樣放唔到" };
        if ((p.inventory[a.item] ?? 0) < 1) return { ok: false, message: "唔夠材料" };
        const here = this.world.get(a.x, a.y);
        if (!isWalkable(here)) return { ok: false, message: "呢格有嘢" };
        if (this.playerAt(a.x, a.y)) return { ok: false, message: "有人企喺度" };
        this.world.set(a.x, a.y, item.places);
        take(p, a.item, 1);
        return { ok: true };
      }
      case "craft": {
        const r = RECIPES.find((x) => x.id === a.recipe);
        if (!r) return { ok: false, message: "冇呢個配方" };
        for (const [item, n] of Object.entries(r.inputs)) {
          if ((p.inventory[item] ?? 0) < n) return { ok: false, message: "唔夠材料" };
        }
        for (const [item, n] of Object.entries(r.inputs)) take(p, item, n);
        p.inventory[r.output.item] = (p.inventory[r.output.item] ?? 0) + r.output.count;
        return { ok: true, message: `+${r.output.count} ${ITEMS[r.output.item]?.name}` };
      }
    }
  }

  save(): SaveData {
    return {
      version: 1,
      seed: this.world.seedText,
      edits: [...this.world.edits.entries()],
      players: [...this.players.values()].map((p) => ({ ...p, inventory: { ...p.inventory } })),
    };
  }

  static load(data: SaveData): Game {
    const g = new Game(data.seed);
    for (const [k, t] of data.edits) if (TILES[t]) g.world.edits.set(k, t);
    for (const p of data.players) g.players.set(p.id, { ...p, inventory: { ...p.inventory } });
    return g;
  }
}

function inReach(p: Player, x: number, y: number): boolean {
  const d = Math.max(Math.abs(p.x - x), Math.abs(p.y - y));
  return d >= 1 && d <= REACH;
}

function take(p: Player, item: string, n: number): void {
  const left = (p.inventory[item] ?? 0) - n;
  if (left > 0) p.inventory[item] = left;
  else delete p.inventory[item];
}
