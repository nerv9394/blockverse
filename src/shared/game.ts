// All game rules. Every change to the game goes through apply(), as a plain-data Action,
// so the same code can later run on a host and receive actions over the network.
import { DUG_TILE, ITEMS, RECIPES, TILES } from "./content.js";
import { World, key } from "./world.js";
import { checkDesc, checkName, rollAttributes, RACES, GENDERS, type Character } from "./character.js";
import { SCENE_TILES, DETAILS_MAX, checkSceneText, type Scene } from "./rooms.js";
import { MEDITATE_MIN, canRaise, effLevel, meditateStep, newMartial, recover, type Martial } from "./martial.js";
import { SHICHEN_NEWS, clockAt } from "./time.js";
import { NPCS, NPC_BY_ID, npcAnswer, npcMatches, npcTopics, type NpcDef } from "./npcs.js";
import { townSpot } from "./town.js";
import { PRACTICE_JING, PRACTICE_QI, REPEAT_MAX, SKILLS, improve, isBasic, lessonCost, lessonGain, practiceGain, skillName } from "./skills.js";
import { hash2 } from "./noise.js";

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
  | { type: "admit"; player: string; name: string; character: Character; inventory: Record<string, number>; martial?: Martial }
  /** The heartbeat: time moves on by n ticks. Sent by the single player or the host, never by guests. */
  | { type: "tick"; player: string; n?: number }
  /** 打坐 (氣 -> 內力) and 吐納 (精 -> 神). */
  | { type: "dazuo"; player: string; amount: number }
  | { type: "tuna"; player: string; amount: number }
  /** Stop 打坐 / 吐納 (and, later, fighting). */
  | { type: "halt"; player: string }
  /** ask <npc> about <topic>; an empty topic asks what one may ask about. */
  | { type: "ask"; player: string; target: string; topic: string }
  /** 拜師 */
  | { type: "apprentice"; player: string; target: string }
  /** learn <skill> from <npc>, up to `times` lessons in one go. */
  | { type: "learn"; player: string; target: string; skill: string; times?: number }
  /** practice the special skill enabled on a basic skill. */
  | { type: "practice"; player: string; skill: string; times?: number }
  /** enable <basic> <special>; special null clears it. */
  | { type: "enable"; player: string; basic: string; special: string | null };

/** One applied action and when it happened (ms, from the client clock). */
export interface JournalEntry { a: Action; t: number }

/** Most of any one item a character may bring into another world. */
export const IMPORT_CAP = 64;
/** Most money (文) a character may bring into another world; bank savings stay behind. */
export const IMPORT_MONEY_CAP = 10_000;
/** Most ticks one tick action may carry. */
export const TICK_MAX = 10_000;

export interface Player {
  id: string;
  name: string;
  x: number;
  y: number;
  inventory: Record<string, number>;
  /** Missing until the player finishes character creation. */
  character?: Character;
  /** 武者 stats; made with the character (and for older characters when loaded). */
  martial?: Martial;
}

/**
 * Something players see. `to`: only that player. `at`: everyone standing on that tile except `not`.
 * Neither: everyone in the world (except `not`).
 */
export interface GameEvent {
  text: string;
  to?: string;
  at?: [number, number];
  not?: string[];
}

export function seesEvent(e: GameEvent, p: Player): boolean {
  if (e.to) return e.to === p.id;
  if (e.not?.includes(p.id)) return false;
  return !e.at || (e.at[0] === p.x && e.at[1] === p.y);
}

/** A non-player character in this world. What it is comes from NPC_BY_ID[id]. */
export interface NpcState {
  id: string;
  x: number;
  y: number;
}

/** About one idle line per NPC every this many ticks, when someone is there to hear it. */
const NPC_CHAT_EVERY = 25;

export interface Result {
  ok: boolean;
  /** For the player who acted. */
  message?: string;
  /** For whoever can see them (see seesEvent); every copy of the game makes the same ones. */
  events?: GameEvent[];
}

/** Actions that may still be done while busy (打坐) or unconscious. */
const ALWAYS_OK = new Set<Action["type"]>(["tick", "halt", "describe", "retire", "admit", "create"]);

export const REACH = 2;
const DELTA: Record<Dir, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };

export const isWalkable = (tile: string) => TILES[tile]?.walkable ?? false;

export interface SaveData {
  version: 1 | 2 | 3 | 4;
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
  /** v4: ticks since the world began (game time). */
  time?: number;
  /** v4: NPC states (missing: every NPC at home). */
  npcs?: NpcState[];
}

export const SAVE_VERSION = 4;

export class Game {
  readonly world: World;
  readonly players = new Map<string, Player>();
  /** Player-built rooms, by tile key. */
  readonly scenes = new Map<string, Scene>();
  /** Hits so far on tiles being dug. */
  readonly damage = new Map<string, number>();
  readonly journal: JournalEntry[] = [];
  readonly imports = new Set<string>();
  /** Ticks since the world began. */
  time = 0;
  private events: GameEvent[] = [];
  readonly npcs = new Map<string, NpcState>();

  constructor(seedText: string, gen?: number) {
    this.world = new World(seedText, gen);
    for (const n of NPCS) {
      // gen-2 towns have no 武館 / 茶館 / 城隍廟: those people wait on the square instead
      const at = townSpot(n.home.tile, this.world.gen) ?? townSpot("square", this.world.gen);
      if (at) this.npcs.set(n.id, { id: n.id, x: at.x, y: at.y });
    }
  }

  /** NPCs standing on a tile, with their definitions. */
  npcsAt(x: number, y: number): { s: NpcState; def: NpcDef }[] {
    const out: { s: NpcState; def: NpcDef }[] = [];
    for (const s of this.npcs.values()) if (s.x === x && s.y === y) out.push({ s, def: NPC_BY_ID[s.id] });
    return out;
  }

  /** The NPC called `word` on p's tile. */
  findNpc(p: { x: number; y: number }, word: string): { s: NpcState; def: NpcDef } | undefined {
    return this.npcsAt(p.x, p.y).find((n) => npcMatches(n.def, word));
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
    this.events = [];
    const r = this.rules(a);
    if (r.ok) {
      const last = this.journal[this.journal.length - 1];
      // runs of heartbeats are kept as one entry, so idle time does not swell the journal
      if (a.type === "tick" && last?.a.type === "tick" && last.a.player === a.player) last.a.n = (last.a.n ?? 1) + (a.n ?? 1);
      else this.journal.push({ a: structuredClone(a), t });
      if (this.events.length) r.events = this.events;
    }
    this.events = [];
    return r;
  }

  private emit(e: GameEvent): void { this.events.push(e); }

  /** Tell everyone else on p's tile. */
  private room(p: Player, text: string): void { this.emit({ text, at: [p.x, p.y], not: [p.id] }); }

  private rules(a: Action): Result {
    const p = this.players.get(a.player);
    if (!p) return { ok: false, message: "未知玩家" };
    if (a.type === "tick") {
      const n = Math.floor(a.n ?? 1);
      if (!(n >= 1 && n <= TICK_MAX)) return { ok: false };
      for (let i = 0; i < n; i++) this.heartbeat();
      return { ok: true };
    }
    if (!p.character && a.type !== "create" && a.type !== "admit") return { ok: false, message: "請先建立角色" };
    const m = p.martial;
    if (m && !ALWAYS_OK.has(a.type)) {
      if (m.faint) return { ok: false, message: "你昏迷不醒，乜都做唔到。" };
      if (m.busy) return { ok: false, message: `你正在${m.busy.kind === "dazuo" ? "打坐" : "吐納"}，打 halt 可以停止。` };
    }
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
        p.martial = a.martial ? structuredClone(a.martial) : newMartial(p.character.attrs);
        const mm = p.martial;
        delete mm.fight; delete mm.busy; delete mm.faint;
        mm.money = Math.min(IMPORT_MONEY_CAP, Math.max(0, Math.floor(mm.money)));
        mm.bank = 0;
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
        p.martial = newMartial(p.character.attrs);
        return { ok: true, message: `歡迎你，${p.character.name}。` };
      }
      case "retire": {
        if (a.confirm !== p.character!.name) return { ok: false, message: `要確認嘅話，請打 retire ${p.character!.name}` };
        const name = p.character!.name;
        delete p.character;
        delete p.martial;
        p.inventory = {};
        for (const sc of this.scenes.values()) if (sc.owner === p.id) sc.owner = "";
        return { ok: true, message: `${name}決定歸隱江湖，從此再冇人見過佢。` };
      }
      case "dazuo": case "tuna": {
        const mm = m!;
        const what = a.type === "dazuo" ? "打坐" : "吐納";
        if (mm.fight) return { ok: false, message: `打緊交點${what}呀！` };
        if (effLevel(mm, "force") < 1) return { ok: false, message: `你未學過內功，${what}都係白費。先去學基本內功。` };
        const amount = Math.floor(a.amount);
        if (!(amount >= MEDITATE_MIN)) return { ok: false, message: `最少要用 ${MEDITATE_MIN} 點，例如 ${a.type} 30。` };
        const pool = a.type === "dazuo" ? mm.qi : mm.jing;
        if (amount >= pool.cur) return { ok: false, message: `你嘅${a.type === "dazuo" ? "氣" : "精"}唔夠。` };
        pool.cur -= amount;
        mm.busy = { kind: a.type, left: amount };
        this.room(p, `${p.name}盤膝坐低，開始${what}。`);
        return {
          ok: true,
          message: a.type === "dazuo" ? "你坐低嚟，閉目運氣，將體內嘅氣慢慢化成內力……" : "你閉目調息，一呼一吸之間收攝精神……",
        };
      }
      case "halt": {
        const mm = m!;
        if (mm.busy) {
          const what = mm.busy.kind === "dazuo" ? "打坐" : "吐納";
          delete mm.busy;
          this.room(p, `${p.name}停止${what}，企返起身。`);
          return { ok: true, message: `你停止${what}，未化完嘅都散咗。` };
        }
        return { ok: false, message: "你而家冇做緊咩。" };
      }
      case "apprentice": {
        const mm = m!;
        const n = this.findNpc(p, a.target);
        if (!n) return { ok: false, message: "呢度冇呢個人。" };
        const ap = n.def.master;
        if (!ap) return { ok: false, message: `${n.def.name}唔收徒弟。` };
        if (mm.master === n.def.id) return { ok: false, message: `你已經係${n.def.name}嘅徒弟喇。` };
        if (mm.master) return { ok: false, message: `你已經拜咗${NPC_BY_ID[mm.master]?.name ?? "人"}為師，做人唔可以見異思遷。` };
        if (ap.needAttr && p.character!.attrs[ap.needAttr.attr] < ap.needAttr.min) return { ok: false, message: ap.needAttr.refuse };
        if (ap.needExp && mm.exp < ap.needExp.min) return { ok: false, message: ap.needExp.refuse };
        mm.master = n.def.id;
        this.room(p, `${p.name}向${n.def.name}恭恭敬敬咁磕咗四個響頭，拜咗佢為師。`);
        return { ok: true, message: `你恭恭敬敬咁向${n.def.name}磕咗四個響頭，叫一聲：「師父！」\n${ap.accept}` };
      }
      case "learn": {
        const mm = m!;
        const n = this.findNpc(p, a.target);
        if (!n) return { ok: false, message: "呢度冇呢個人。" };
        const sk = SKILLS[a.skill];
        if (!sk) return { ok: false, message: "冇呢門武功。" };
        const teacherLv = n.def.skills?.[a.skill] ?? 0;
        const disciple = mm.master === n.def.id;
        if (!teacherLv || !(disciple || (n.def.teachesAnyone && isBasic(a.skill)))) {
          return { ok: false, message: n.def.master && !disciple && teacherLv ? `${n.def.name}話：「你又唔係我徒弟，我點解要教你？」` : `${n.def.name}唔識教你${sk.name}。` };
        }
        if (mm.fight) return { ok: false, message: "打緊交仲學乜嘢！" };
        const times = Math.max(1, Math.min(REPEAT_MAX, Math.floor(a.times ?? 1)));
        const cost = lessonCost(p.character!.attrs);
        let done = 0, up = false;
        let why = "";
        for (let i = 0; i < times; i++) {
          const lv = mm.skills[a.skill]?.lv ?? 0;
          if (lv >= teacherLv) { why = `${sk.name}你已經學到同${n.def.name}一樣咁好，佢冇得再教你。`; break; }
          if (!canRaise(lv, mm.exp)) { why = "你嘅實戰經驗唔夠，再學都學唔入。"; break; }
          if (mm.pot < 1) { why = "你嘅潛能已經用晒，要去歷練吓先得。"; break; }
          if (mm.jing.cur < cost) { why = "你精神唔夠，學唔落去，休息吓先。"; break; }
          mm.pot -= 1;
          mm.jing.cur -= cost;
          const r = improve(mm, a.skill, lessonGain(p.character!.attrs));
          done += 1;
          if (r.levelled) up = true;
          if (r.capped) { why = "你嘅實戰經驗唔夠，再學都學唔入。"; break; }
        }
        if (!done) return { ok: false, message: why };
        this.room(p, `${p.name}向${n.def.name}請教${sk.name}。`);
        const lvNow = mm.skills[a.skill].lv;
        return {
          ok: true,
          message: `你向${n.def.name}請教咗 ${done} 次${sk.name}，似乎有啲心得。${up ? `\n你嘅${sk.name}進步咗！（而家 ${lvNow} 級）` : ""}${why ? `\n${why}` : ""}`,
        };
      }
      case "practice": {
        const mm = m!;
        const basic = a.skill;
        if (!isBasic(basic)) return { ok: false, message: "要練基本武功，例如 practice sword（練劍）。" };
        const sp = mm.enabled[basic];
        if (!sp) return { ok: false, message: `你未將任何特殊武功用喺${skillName(basic)}上，先用 enable。` };
        if (basic === "force") return { ok: false, message: "內功要靠打坐吐納，唔係咁樣練。" };
        if (mm.fight) return { ok: false, message: "打緊交仲練乜嘢！" };
        const times = Math.max(1, Math.min(REPEAT_MAX, Math.floor(a.times ?? 1)));
        let done = 0, up = false, why = "";
        for (let i = 0; i < times; i++) {
          const lv = mm.skills[sp]?.lv ?? 0;
          if (lv >= (mm.skills[basic]?.lv ?? 0)) { why = `你嘅${skillName(basic)}火候未夠，${skillName(sp)}練唔上去。`; break; }
          if (!canRaise(lv, mm.exp)) { why = "你嘅實戰經驗唔夠，再練都冇進展。"; break; }
          if (mm.qi.cur <= PRACTICE_QI || mm.jing.cur < PRACTICE_JING) { why = "你已經累到氣喘，休息吓先。"; break; }
          mm.qi.cur -= PRACTICE_QI;
          mm.jing.cur -= PRACTICE_JING;
          const r = improve(mm, sp, practiceGain(p.character!.attrs, mm.skills[basic]?.lv ?? 0));
          done += 1;
          if (r.levelled) up = true;
          if (r.capped) { why = "你嘅實戰經驗唔夠，再練都冇進展。"; break; }
        }
        if (!done) return { ok: false, message: why };
        this.room(p, `${p.name}喺度練習${skillName(sp)}。`);
        return {
          ok: true,
          message: `你練咗 ${done} 次${skillName(sp)}。${up ? `\n你嘅${skillName(sp)}進步咗！（而家 ${mm.skills[sp].lv} 級）` : ""}${why ? `\n${why}` : ""}`,
        };
      }
      case "enable": {
        const mm = m!;
        if (!isBasic(a.basic)) return { ok: false, message: "要講明係邊樣基本武功，例如 enable sword 南俠劍法。" };
        if (mm.fight) return { ok: false, message: "打緊交換唔到武功。" };
        if (a.special === null) {
          delete mm.enabled[a.basic];
          return { ok: true, message: `你唔再用特殊武功做${skillName(a.basic)}。` };
        }
        const sp = SKILLS[a.special];
        if (!sp?.basic?.includes(a.basic)) return { ok: false, message: `${sp?.name ?? "呢門武功"}唔可以當${skillName(a.basic)}用。` };
        if (!mm.skills[a.special]?.lv) return { ok: false, message: `你未學識${sp.name}。` };
        mm.enabled[a.basic] = a.special;
        return { ok: true, message: `你決定用${sp.name}做${skillName(a.basic)}。` };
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
        // in the wild people block each other; town rooms hold any number
        if (!this.world.isTown(nx, ny) && this.playerAt(nx, ny)) return { ok: false };
        p.x = nx; p.y = ny;
        for (const n of this.npcsAt(nx, ny)) if (n.def.greet) this.emit({ to: p.id, text: say(n.def, n.def.greet) });
        return { ok: true };
      }
      case "ask": {
        const n = this.findNpc(p, a.target);
        if (!n) return { ok: false, message: "呢度冇呢個人。" };
        const topic = a.topic.trim().slice(0, 20);
        if (!topic) return { ok: true, message: `${say(n.def, "「你想問啲咩？」")}\n（可以問：${npcTopics(n.def).join("、")}）` };
        const reply = say(n.def, npcAnswer(n.def, topic) ?? "「呢件事……我唔係好清楚。」");
        this.room(p, `${p.name}向${n.def.name}打聽「${topic}」。\n${reply}`);
        return { ok: true, message: `你向${n.def.name}打聽「${topic}」。\n${reply}` };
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

  /** One heartbeat: time, recovery, 打坐 / 吐納. Everything here must depend only on game state. */
  private heartbeat(): void {
    this.time += 1;
    const c = clockAt(this.time);
    if (c.shichen !== clockAt(this.time - 1).shichen && SHICHEN_NEWS[c.shichen]) this.emit({ text: SHICHEN_NEWS[c.shichen]! });
    let i = 0;
    for (const n of this.npcs.values()) {
      i += 1;
      const def = NPC_BY_ID[n.id];
      if (!def.chat?.length || hash2(this.world.seed, this.time, i, 31) * NPC_CHAT_EVERY >= 1) continue;
      if (![...this.players.values()].some((p) => p.character && p.x === n.x && p.y === n.y)) continue;
      this.emit({ at: [n.x, n.y], text: def.chat[Math.floor(hash2(this.world.seed, this.time, i, 32) * def.chat.length)] });
    }
    for (const p of this.players.values()) {
      const m = p.martial;
      if (!m || !p.character) continue;
      recover(m, p.character.attrs, this.time);
      if (m.busy) {
        const kind = m.busy.kind;
        const s = meditateStep(m, p.character.attrs, effLevel(m, "force"));
        if (s.grew === "neili") this.emit({ to: p.id, text: "你只覺丹田一熱，內力又深厚咗一分！" });
        if (s.grew === "shen") this.emit({ to: p.id, text: "你只覺靈台清明，神又充沛咗一分！" });
        if (s.capped) this.emit({ to: p.id, text: `你嘅${kind === "dazuo" ? "內力" : "神"}修為似乎到咗瓶頸，要再提升內功先得。` });
        if (s.done) {
          this.emit({ to: p.id, text: kind === "dazuo" ? "你行功完畢，吸一口氣，企返起身。" : "你吐納完畢，緩緩睜開眼。" });
          this.room(p, `${p.name}${kind === "dazuo" ? "打坐" : "吐納"}完畢，企返起身。`);
        }
      }
    }
  }

  save(): SaveData {
    return {
      version: SAVE_VERSION,
      seed: this.world.seedText,
      gen: this.world.gen,
      edits: [...this.world.edits.entries()],
      players: [...this.players.values()].map((p) => structuredClone(p)),
      scenes: [...this.scenes.entries()].map(([k, sc]) => [k, structuredClone(sc)]),
      journal: structuredClone(this.journal),
      damage: [...this.damage.entries()],
      imports: [...this.imports],
      time: this.time,
      npcs: [...this.npcs.values()].map((n) => structuredClone(n)),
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
    g.time = data.time ?? 0;
    for (const n of data.npcs ?? []) if (g.npcs.has(n.id)) g.npcs.set(n.id, structuredClone(n));
    // characters made before v0.5 get 武者 stats now
    for (const p of g.players.values()) if (p.character && !p.martial) p.martial = newMartial(p.character.attrs);
    return g;
  }
}

/** An NPC line: speech (starting with 「) gets "X話：", an action is shown as is. */
function say(n: NpcDef, line: string): string {
  return line.startsWith("「") ? `${n.name}話：${line}` : line;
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
