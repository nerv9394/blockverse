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
  | { type: "scene"; player: string; field: "name" | "desc" | "detail" | "undetail"; text: string; key?: string }
  /** Give up the character: it and everything carried are gone; creation starts again. */
  | { type: "retire"; player: string; confirm: string }
  /** Only a host issues this, after verifying a guest's journal (see journal.ts). */
  | { type: "admit"; player: string; name: string; character: Character; inventory: Record<string, number> };

/** One applied action and when it happened (ms, from the client clock). */
export interface JournalEntry { a: Action; t: number }

/** Most of any one item a character may bring into another world. */
export const IMPORT_CAP = 64;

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
  version: 1 | 2 | 3;
  seed: string;
  /** World generation version; missing means 1 (no town). */
  gen?: number;
  edits: [string, string][];
  players: Player[];
  scenes?: [string, Scene][];
  /** v3: every successful action, in order, so a world can be replayed and checked. */
  journal?: JournalEntry[];
  /** v3: dig progress, so a reload does not change what replay sees. */
  damage?: [string, number][];
  /** v3: hashes of journals already admitted into this world, to stop double imports. */
  imports?: string[];
}

export class Game {
  readonly world: World;
  readonly players = new Map<string, Player>();
  /** Player-built rooms, by tile key. */
  readonly scenes = new Map<string, Scene>();
  /** Hits so far on tiles being dug. */
  readonly damage = new Map<string, number>();
  readonly journal: JournalEntry[] = [];
  readonly imports = new Set<string>();

  constructor(seedText: string, gen?: number) {
    this.world = new World(seedText, gen);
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

  /** Apply an action; successful ones are added to the journal with time `t`. */
  apply(a: Action, t = 0): Result {
    const r = this.rules(a);
    if (r.ok) this.journal.push({ a: structuredClone(a), t });
    return r;
  }

  private rules(a: Action): Result {
    const p = this.players.get(a.player);
    if (!p) return { ok: false, message: "未知玩家" };
    if (!p.character && a.type !== "create" && a.type !== "admit") return { ok: false, message: "請先建立角色" };
    switch (a.type) {
      case "admit": {
        if (p.character) return { ok: false, message: "角色已經存在" };
        const err = checkName(a.character.name);
        if (err) return { ok: false, message: err };
        for (const other of this.players.values()) {
          if (other.character?.name === a.character.name) return { ok: false, message: "呢個名已經有人用" };
        }
        p.character = structuredClone(a.character);
        p.name = a.character.name;
        p.inventory = {};
        for (const [id, n] of Object.entries(a.inventory)) {
          if (ITEMS[id] && n > 0) p.inventory[id] = Math.min(IMPORT_CAP, Math.floor(n));
        }
        return { ok: true, message: `${p.name}帶住行裝，踏入呢個世界。` };
      }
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
      case "retire": {
        if (a.confirm !== p.character!.name) return { ok: false, message: `要確認嘅話，請打 retire ${p.character!.name}` };
        const name = p.character!.name;
        delete p.character;
        p.inventory = {};
        for (const sc of this.scenes.values()) if (sc.owner === p.id) sc.owner = "";
        return { ok: true, message: `${name}決定歸隱江湖，從此再冇人見過佢。` };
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
        if (scene.owner && scene.owner !== p.id) return { ok: false, message: "呢度唔係你嘅地方。" };
        scene.owner = p.id;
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
        if (this.world.isTown(a.x, a.y)) return { ok: false, message: "鎮上唔可以亂掘。" };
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
        if (this.world.isTown(a.x, a.y)) return { ok: false, message: "鎮上唔可以亂起嘢。" };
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
      version: 3,
      seed: this.world.seedText,
      gen: this.world.gen,
      edits: [...this.world.edits.entries()],
      players: [...this.players.values()].map((p) => structuredClone(p)),
      scenes: [...this.scenes.entries()].map(([k, sc]) => [k, structuredClone(sc)]),
      journal: structuredClone(this.journal),
      damage: [...this.damage.entries()],
      imports: [...this.imports],
    };
  }

  static load(data: SaveData): Game {
    const g = new Game(data.seed, data.gen ?? 1);
    for (const [k, t] of data.edits) if (TILES[t]) g.world.edits.set(k, t);
    for (const p of data.players) g.players.set(p.id, structuredClone(p));
    for (const [k, sc] of data.scenes ?? []) g.scenes.set(k, structuredClone(sc));
    for (const e of data.journal ?? []) g.journal.push(structuredClone(e));
    for (const [k, n] of data.damage ?? []) g.damage.set(k, n);
    for (const h of data.imports ?? []) g.imports.add(h);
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
