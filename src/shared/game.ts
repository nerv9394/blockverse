// All game rules. Every change to the game goes through apply(), as a plain-data Action,
// so the same code can later run on a host and receive actions over the network.
import { DUG_TILE, ITEMS, RECIPES, TILES } from "./content.js";
import { World, key } from "./world.js";
import { checkDesc, checkName, rollAttributes, RACES, GENDERS, type Character } from "./character.js";
import { SCENE_TILES, DETAILS_MAX, checkSceneText, type Scene } from "./rooms.js";

export type Dir = "n" | "s" | "e" | "w";

export type Action =
  | { type: "move"; player: string; dir: Dir }
  | { type: "dig"; player: string; x: number; y: number }
  | { type: "place"; player: string; x: number; y: number; item: string }
  | { type: "craft"; player: string; recipe: string }
  | { type: "create"; player: string; name: string; race: string; gender: string; roll: number; desc?: string }
  | { type: "describe"; player: string; text: string }
  | { type: "scene"; player: string; field: "name" | "desc" | "detail" | "undetail"; text: string; key?: string };

export interface Player {
  id: string;
  name: string;
  x: number;
  y: number;
  inventory: Record<string, number>;
  /** Missing until the player finishes character creation. */
  character?: Character;
}

export interface Result {
  ok: boolean;
  message?: string;
}

export const REACH = 2;
const DELTA: Record<Dir, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };

export const isWalkable = (tile: string) => TILES[tile]?.walkable ?? false;

export interface SaveData {
  version: 1 | 2;
  seed: string;
  edits: [string, string][];
  players: Player[];
  scenes?: [string, Scene][];
}

export class Game {
  readonly world: World;
  readonly players = new Map<string, Player>();
  /** Player-built rooms, by tile key. */
  readonly scenes = new Map<string, Scene>();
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
    if (!p.character && a.type !== "create") return { ok: false, message: "請先建立角色" };
    switch (a.type) {
      case "create": {
        if (p.character) return { ok: false, message: "角色已經建立咗" };
        const err = checkName(a.name) ?? (a.desc ? checkDesc(a.desc) : null);
        if (err) return { ok: false, message: err };
        if (!RACES.some((r) => r.id === a.race)) return { ok: false, message: "冇呢個種族" };
        const gender = GENDERS.find((g) => g.id === a.gender);
        if (!gender) return { ok: false, message: "冇呢個性別" };
        for (const other of this.players.values()) {
          if (other.character?.name === a.name.trim()) return { ok: false, message: "呢個名已經有人用" };
        }
        p.character = {
          name: a.name.trim(), race: a.race, gender: gender.id,
          attrs: rollAttributes(a.roll >>> 0, a.race), desc: a.desc?.trim() ?? "",
        };
        p.name = p.character.name;
        return { ok: true, message: `歡迎你，${p.character.name}。` };
      }
      case "describe": {
        const err = checkDesc(a.text);
        if (err) return { ok: false, message: err };
        p.character!.desc = a.text.trim();
        return { ok: true, message: "Ok。" };
      }
      case "scene": {
        const k = key(p.x, p.y);
        if (!SCENE_TILES.includes(this.world.get(p.x, p.y))) {
          return { ok: false, message: "要企喺自己鋪嘅木地板上面先可以起場景。" };
        }
        const scene = this.scenes.get(k) ?? { owner: p.id, name: "", desc: "", details: {} };
        if (scene.owner !== p.id) return { ok: false, message: "呢度唔係你嘅地方。" };
        if (a.field === "undetail") {
          if (!a.key || !(a.key in scene.details)) return { ok: false, message: "冇呢樣細節。" };
          delete scene.details[a.key];
        } else {
          const err = checkSceneText(a.field, a.text) ?? (a.field === "detail" && !a.key?.trim() ? "要講明係咩細節。" : null);
          if (err) return { ok: false, message: err };
          if (a.field === "detail") {
            const dk = a.key!.trim();
            if (!(dk in scene.details) && Object.keys(scene.details).length >= DETAILS_MAX) {
              return { ok: false, message: `每個場景最多 ${DETAILS_MAX} 樣細節。` };
            }
            scene.details[dk] = a.text.trim();
          } else scene[a.field] = a.text.trim();
        }
        this.scenes.set(k, scene);
        return { ok: true, message: "Ok。" };
      }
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
        const need = Math.max(1, tile.hardness - (p.character!.attrs.str >= 17 ? 1 : 0));
        if (hits < need) {
          this.damage.set(k, hits);
          return { ok: true, message: `你用力掘${tile.name}……（${hits}/${need}）` };
        }
        this.damage.delete(k);
        this.world.set(a.x, a.y, DUG_TILE);
        this.scenes.delete(k);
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
        this.scenes.delete(key(a.x, a.y));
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
      version: 2,
      seed: this.world.seedText,
      edits: [...this.world.edits.entries()],
      players: [...this.players.values()].map((p) => structuredClone(p)),
      scenes: [...this.scenes.entries()].map(([k, sc]) => [k, structuredClone(sc)]),
    };
  }

  static load(data: SaveData): Game {
    const g = new Game(data.seed);
    for (const [k, t] of data.edits) if (TILES[t]) g.world.edits.set(k, t);
    for (const p of data.players) g.players.set(p.id, structuredClone(p));
    for (const [k, sc] of data.scenes ?? []) g.scenes.set(k, structuredClone(sc));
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
