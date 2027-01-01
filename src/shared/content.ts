// All game content, held the same way: one Registry (table of records) per kind, in `C`.
// The records start from the data files in ./data/; anything may add, replace or remove records at run time
// (`C.items.add({...})`, `C.npcs.remove("yegou")`), and `checkContent()` reports broken references.
// Game rules read records' fields and never name a record in code.
import { MELEE_FOLK } from "./data/melee.js";
import { Registry } from "./registry.js";
import { MEALS, type MealDef } from "./data/meals.js";
import { LOCALES } from "./data/locales.js";
import { DESTINIES, type DestinyDef } from "./data/destinies.js";
import { WEATHERS, type WeatherDef } from "./data/weathers.js";
import { REALMS, type RealmDef } from "./data/realms.js";
import { LOOKS, LOOKS_BY_NAME, makeOf, type Fx, type Make } from "./data/looks.js";
import { DEGREES, type DegreeDef } from "./data/degrees.js";
import { SAGAS, type SagaDef } from "./data/sagas.js";
import type { LocaleDef } from "./i18n.js";
import type { GenderDef, RaceDef } from "./character.js";
import type { SkillDef } from "./skills.js";
import type { NpcDef } from "./npcs.js";
import { checkPlaces, type PlaceDef } from "./places.js";
import type { WildText } from "./rooms.js";
import type { ShichenDef } from "./time.js";
import { PLACES } from "./data/places.js";
import { ROOM_TEXTS } from "./data/roomtext.js";
import { SHICHEN } from "./data/clock.js";
import { VERBS } from "./data/verbs.js";
import { QUESTS, QUESTS_MORE } from "./data/quests.js";
import type { QuestDef } from "./quests.js";
import type { ReactionDef } from "./reactions.js";
import { REACTIONS } from "./data/reactions.js";
import type { SocialDef } from "./socials.js";
import { SOCIALS } from "./data/socials.js";
import { TRAITS } from "./data/traits.js";
import { checkTale } from "./rules/tale.js";
import { CONDITIONS, LIQUIDS } from "./data/conditions.js";
import type { ConditionDef, LiquidDef } from "./rules/body.js";
import type { TraitDef } from "./character.js";
import type { VerbDef } from "./commands.js";
import { galleryItems } from "./data/gallery.js";
import { DREAM_FOLK } from "./data/dream.js";
import { LAST_FOLK } from "./data/laststep.js";
import { DREAM_AGAIN, DREAM_AGAIN_FOLK } from "./data/dreamagain.js";
import { TILES } from "./data/tiles.js";
import { OWN_SIGHTS, type OwnSight } from "./data/ownsights.js";
import { LONGLIFE, THREAD, type LongVolume } from "./data/longlife.js";
import { MAIN_PARTS, MAIN_STEPS, type MainPart, type MainStep } from "./data/mainline.js";
import { GEAR, SETS, withGrades } from "./data/gear.js";
import { STORY_ARMS, TOLD } from "./data/storyarms.js";
import { ASIDES } from "./data/asides.js";
import { BOOK_FOLK } from "./data/books.js";
import { EPISODE_FOLK } from "./data/episodes.js";
import { DEEDS, DEED_FOES } from "./data/deeds.js";
import { ROADS } from "./data/roads.js";
import { WILD_ITEMS, WILD_RECIPES, WILD_WARES } from "./data/forage.js";
import { BANKS, BANK_FOLK } from "./data/banks.js";
import { DAYS, DAY_FOES } from "./data/days.js";
import { DOORS, DOOR_FOES } from "./data/doors.js";
import { SLEEVES, SLEEVE_FOES } from "./data/sleeves.js";
import { LEFTOVER, LEFTOVER_FOES } from "./data/leftover.js";
import { CUPS, CUP_FOES } from "./data/cups.js";
import { BEAST_NOTES, BEAST_NOTE_BOOK, BEAST_NOTE_FOLK } from "./data/beastnotes.js";
import { FEATS, FEAT_FEATHER, FEAT_FOES } from "./data/feats.js";
import { WENDAO, WENDAO_FOLK } from "./data/wendao.js";
import { LATER, LATE_FOES } from "./data/late.js";
import { OLD_FOES, OLD_FOLK } from "./data/oldfoes.js";
import { OLD_SELF_FOLK } from "./data/oldself.js";
import { WAY_FOLK } from "./data/wayfarers.js";
import { ALSO_FOES, alsoBout } from "./data/alsobouts.js";
import { REWORKED_FOES, rework } from "./data/reworked.js";
import { MIDWAY, MIDWAY_FOLK } from "./data/midway.js";
import { FLOOD_FOLK, FLOOD_IRON, FLOOD_QUESTS } from "./data/flood.js";
import { LETTER_BAG, LETTER_FOLK, LETTER_QUESTS } from "./data/letters.js";
import { ITEMS } from "./data/items.js";
import { RECIPES } from "./data/recipes.js";
import { GENDERS, RACES } from "./data/races.js";
import { SKILLS } from "./data/skills.js";
import { COUNTRYFOLK } from "./data/countryfolk.js";
import { COMMON_TOPICS, NPCS, NPCS_MORE } from "./data/npcs.js";
import { HIDES, withHides } from "./data/pin.js";
import { goodItems } from "./data/trade.js";
import { denBodies } from "./data/dens.js";
import { MATE_FOLK, mateBodies } from "./data/mates.js";
import { KEEPER_FOLK } from "./data/keepers.js";
import { ASKED } from "./data/asked.js";
import { FIRST_SIGHT } from "./data/firstsight.js";

/** How the map paints a square (client/squares.ts); one with a sign of its own (客 藥 鐵…) needs none. */
export type TilePaint = "none" | "grass" | "sand" | "dirt" | "road" | "water" | "tree" | "rock" | "ore" | "wood" | "wall" | "house" | "fence" | "glass" | "trap" | "ring" | "snow" | "desert" | "paddy" | "field" | "bamboo" | "reed";
export interface TileDef {
  id: string;
  name: string;        // shown to players
  glyph: string;       // one character drawn on the tile
  color: string;       // glyph colour
  bg: string;          // tile background
  walkable: boolean;
  /** Water: walkable for someone wearing an item with `wading` (《柳毅傳》's 開水犀). */
  wade?: boolean;
  /** Item given when dug; null means it cannot be dug. */
  drop: string | null;
  /** May be dug even inside a place (a mine left there to be worked; it grows back). */
  mine?: boolean;
  /** Only a 修士 can dig it (a 靈石礦: to mortals it is plain rock). */
  cultivator?: boolean;
  /** Number of hits needed to dig it. */
  hardness: number;
  /** A natural tile that grows back this many ticks after it was dug out (trees, ore veins). */
  regrow?: number;
  paint?: TilePaint;
  /** A trap (捕獸夾): an NPC that walks onto it is held this many ticks, and the trap is spent (unless `keep`: a 陣).
   *  $N is the NPC. */
  trap?: { stun: number; text: string; keep?: boolean };
}

export interface ItemDef {
  id: string;
  name: string;
  /** Tile this item becomes when placed; null means it cannot be placed. */
  places: string | null;
  /** What there is to say of it. */
  desc?: string;
  /** Grows or lies about in the open country (data/forage.ts). */
  wild?: boolean;
  /** Carried by night, it bears one over the 流沙河 (rules/drift.ts). */
  rafts?: boolean;
  /** Worn, it gives light enough to see by (rules/planks.ts). */
  glows?: boolean;
  /** Worn, it holds one to the ground in a wind (rules/gust.ts). */
  grounds?: boolean;
  /** Rubbed on a weapon before a fight: more harm, in percent, to those with these tags, for so many heartbeats. */
  oil?: { against: Record<string, number>; ticks: number };
  /** A load to be carried from town to town (data/trade.ts). */
  good?: boolean;
  /** A hide, and its 品階 (data/pin.ts). */
  hide?: number;
  /** One can sleep out in it, beside a fire (rules/camp.ts). */
  bedroll?: number;
  /** Wood laid ready for a fire (rules/camp.ts). */
  campfire?: boolean;
  /** A weapon: which basic skill it is used with ("sword", "blade") and how much damage it adds. */
  weapon?: { kind: string; damage: number };
  /** Armour: damage taken is reduced by this much. */
  armor?: number;
  /** Where armour is worn (missing: the body). */
  slot?: "head" | "feet" | "charm";
  /** In hand or worn: better blows, dodging or parrying, in percent. */
  gives?: Gives;
  /** A weapon of its own kind of harm: a blow may leave this condition (instead of what its kind leaves). */
  leaves?: { id: string; chance: number; ticks: number };
  /** More harm, in percent, to those with this tag (妖怪, 野獸, 鬼, 賊, 惡霸, 修士). */
  against?: Record<string, number>;
  /** This much of the harm done comes back as 氣, in percent. */
  drinks?: number;
  /** Conditions that never take hold of whoever wears it. */
  shuns?: string[];
  /** Comes from a story, not from a shop (data/storyarms.ts): kept in 兵器譜. */
  story?: boolean;
  /** A thing as it comes off the beast: never better or worse made, so it has no grades. */
  raw?: boolean;
  /** A piece of the 群英圖 (data/gallery.ts), a likeness or the mark of a beast: its grade, 1 the rarest. */
  piece?: number;
  /** The set it belongs to (C.sets). */
  set?: string;
  /** What is seen of it besides its shape (data/looks.ts); for the picture only. */
  fx?: Fx;
  /** For the picture only: a weapon's form within its kind (data/looks.ts). */
  make?: Make;
  /** A better-made one (data/gear.ts `withGrades`): the plain thing's id and the grade, 1 to 3. */
  base?: string;
  grade?: number;
  /** Worn, it keeps you from losing your way (no staggering when drunk): 《山海經》's 迷穀, 「佩之不迷」. */
  steady?: boolean;
  /** A 符 (修士 only, `use`): spends `neili` 真元; `stun` ticks on the one you fight, `dmg` 氣 off them, `heal` 氣 back to
   *  you, `ward` ticks of halved blows, `recall`: sink into the ground and come up at the 城隍廟 (out of any fight).
   *  Used up when used, unless `keep`: a 法寶, used again and again (真元 each time). */
  /** 靈石: a 修士 draws this much 真元 from it with `use` (吸收), pressed into 最大真元 like 打坐. */
  spirit?: number;
  charm?: { neili: number; stun?: number; dmg?: number; heal?: number; ward?: number; recall?: boolean; keep?: boolean };
  /** Worn, it parts the water before you: tiles with `wade` become walkable. */
  wading?: boolean;
  /** A fishing rod (釣魚, rules/fishing.ts). */
  rod?: boolean;
  /** What a line may bring up: drawn by `weight` once the 釣魚 art reaches `level`. */
  catch?: { weight: number; level: number };
  /** A cricket's strength (鬥蟲, rules/cricket.ts). */
  cricket?: number;
  /** 糧草: troops in battle eat it (rules/army.ts). */
  grain?: boolean;
  /** Value in 文: shops sell it for this and buy it back for half. */
  price?: number;
  /** A bag: holds this many things. */
  container?: number;
  /** Opens (and locks) doors. */
  key?: boolean;
  /** Eaten: restores 氣 / 精, and `heal` mends injuries (effective 氣); may bring or `cure` a condition. */
  food?: { qi?: number; jing?: number; heal?: number; condition?: { id: string; ticks: number }; cure?: string; meal?: string };
  /** A book: study it to raise `skill` up to `max`, if you can read well enough (讀書識字 ≥ `literate`). */
  book?: { skill: string; max: number; literate: number };
  /** A flask: holds this many sips of a drink (fill, drink). */
  liquid?: number;
}

export interface Gives { attack?: number; dodge?: number; parry?: number }
/** 套裝: `steps` in order, the last one reached counts. */
export interface SetDef { id: string; name: string; carry?: boolean; steps: { n: number; gives: Gives }[] }

export interface Recipe {
  id: string;
  inputs: Record<string, number>;
  output: { item: string; count: number };
  /** The craft skill it needs and trains (missing: anyone, trains the basic craft), and the level needed. */
  skill?: string;
  level?: number;
  /** It wants a fire: one's own, or the stove of a place to rest (rules/forage.ts). */
  fire?: boolean;
}

/** A topic every NPC answers, from data/npcs.ts (COMMON_TOPICS). */
export interface TopicDef { id: string; answer: string }

/** The tile left behind after digging something out. */
export const DUG_TILE = "dirt";

const WITHOUT_MATES: NpcDef[] = [...NPCS, ...LAST_FOLK, ...NPCS_MORE, ...COUNTRYFOLK, ...LETTER_FOLK, ...FLOOD_FOLK, ...EPISODE_FOLK, ...KEEPER_FOLK, ...BOOK_FOLK, ...FEAT_FOES, ...WENDAO_FOLK, ...LATE_FOES, ...OLD_FOLK, ...OLD_SELF_FOLK, ...WAY_FOLK, ...ALSO_FOES, ...REWORKED_FOES, ...MIDWAY_FOLK, ...DEED_FOES, ...BANK_FOLK, ...DAY_FOES, ...DOOR_FOES, ...CUP_FOES, ...LEFTOVER_FOES, ...SLEEVE_FOES, ...BEAST_NOTE_FOLK, ...DREAM_FOLK, ...DREAM_AGAIN_FOLK, ...MELEE_FOLK, ...MATE_FOLK].map((n) => (ASKED[n.id] ? { ...n, ask: { ...n.ask, ...ASKED[n.id] } } : n));
const BOOK: NpcDef[] = withHides(WITHOUT_MATES), ALL_FOLK: NpcDef[] = [...BOOK, ...mateBodies(BOOK), ...denBodies(BOOK)];

/** With what is seen of it (weapons and what is worn). */
const looked = (i: ItemDef): ItemDef => { const fx = !i.weapon && i.armor === undefined ? undefined : LOOKS[i.id] ?? (i.weapon ? LOOKS_BY_NAME.find(([re]) => re.test(i.name))?.[1] : undefined); const make = i.weapon ? makeOf(i.name) : undefined; return fx || make ? { ...i, ...(fx ? { fx } : {}), ...(make ? { make } : {}) } : i; };

export const C = {
  tiles: new Registry<TileDef>("tiles", TILES),
  items: new Registry<ItemDef>("items", withGrades([...ITEMS, ...goodItems(), ...HIDES, ...WILD_ITEMS, ...WILD_WARES, ...GEAR, ...STORY_ARMS, LETTER_BAG, FLOOD_IRON, FEAT_FEATHER, BEAST_NOTE_BOOK, ...galleryItems((id) => ALL_FOLK.find((n) => n.id === id)?.name)].map((i) => (TOLD[i.id] ? { ...i, desc: TOLD[i.id], story: true } : i)).map(looked))),
  sets: new Registry<SetDef>("sets", SETS),
  longlife: new Registry<LongVolume>("longlife", LONGLIFE),
  thread: new Registry<{ id: string; sign: string; hou?: true }>("thread", THREAD),
  main: new Registry<MainStep>("main", MAIN_STEPS),
  parts: new Registry<MainPart>("parts", MAIN_PARTS),
  recipes: new Registry<Recipe>("recipes", [...RECIPES, ...WILD_RECIPES]),
  races: new Registry<RaceDef>("races", RACES),
  genders: new Registry<GenderDef>("genders", GENDERS),
  skills: new Registry<SkillDef>("skills", SKILLS),
  npcs: new Registry<NpcDef>("npcs", ALL_FOLK.map((n) => {
    const own = Object.entries(FIRST_SIGHT).filter(([, l]) => l[n.id]).map(([race, l]) => [race, l[n.id]!]);
    return own.length ? { ...n, greets: Object.fromEntries(own) } : n;
  })),
  topics: new Registry<TopicDef>("topics", Object.entries(COMMON_TOPICS).map(([id, answer]) => ({ id, answer }))),
  /** Hand-made places over the seed world (towns). */
  places: new Registry<PlaceDef>("places", PLACES),
  /** Wild room text, by tile id. */
  roomtexts: new Registry<WildText>("roomtexts", ROOM_TEXTS),
  sights: new Registry<OwnSight>("sights", OWN_SIGHTS),
  /** The twelve 時辰, in order. */
  shichen: new Registry<ShichenDef>("shichen", SHICHEN),
  /** Command words: each record is a command and every way of saying it. */
  verbs: new Registry<VerbDef>("verbs", VERBS),
  /** Errands people give. */
  quests: new Registry<QuestDef>("quests", [...QUESTS, ...QUESTS_MORE, ...LETTER_QUESTS, ...FLOOD_QUESTS, ...ASIDES, ...FEATS, ...WENDAO, ...LATER, ...OLD_FOES, ...MIDWAY, ...DEEDS, ...ROADS, ...BANKS, ...DAYS, ...DOORS, ...CUPS, ...LEFTOVER, ...SLEEVES, ...DREAM_AGAIN, ...BEAST_NOTES].map(rework).map(alsoBout)),
  /** How NPCs react to what happens around them (by NPC or by tag). */
  reactions: new Registry<ReactionDef>("reactions", REACTIONS),
  /** Social gestures with a target (笑, 拱手, 拍膊頭…). */
  socials: new Registry<SocialDef>("socials", SOCIALS),
  /** Traits a character's description may bring out. */
  traits: new Registry<TraitDef>("traits", TRAITS),
  /** Body conditions: 中毒, 醉酒… */
  conditions: new Registry<ConditionDef>("conditions", CONDITIONS),
  /** Drinks a flask can hold. */
  liquids: new Registry<LiquidDef>("liquids", LIQUIDS),
  /** 飽食加成: what a good meal or drink leaves for a while. */
  meals: new Registry<MealDef>("meals", MEALS),
  /** Languages (i18n.ts): string catalogs and record overlays. */
  locales: new Registry<LocaleDef>("locales", LOCALES),
  /** 天命 drawn at birth. */
  destinies: new Registry<DestinyDef>("destinies", DESTINIES),
  weathers: new Registry<WeatherDef>("weathers", WEATHERS),
  realms: new Registry<RealmDef>("realms", REALMS),
  /** 功名 (科舉 degrees), by track. */
  degrees: new Registry<DegreeDef>("degrees", DEGREES),
  /** 話本: the main books as chapters read where they happened. */
  sagas: new Registry<SagaDef>("sagas", SAGAS),
};

/** Every reference between records that points at nothing (empty when the content is sound). */
export function checkContent(): string[] {
  const bad: string[] = [];
  const need = (ok: boolean, what: string) => { if (!ok) bad.push(what); };
  need(C.tiles.has(DUG_TILE), `DUG_TILE ${DUG_TILE}`);
  for (const reg of Object.values(C) as Registry<{ id: string }>[]) for (const d of reg.dupes ?? []) bad.push(`${reg.kind}: id ${d} given twice`);
  for (const t of C.tiles.list()) if (t.drop) need(C.items.has(t.drop), `tile ${t.id}: drop ${t.drop}`);
  for (const i of C.items.list()) if (i.places) need(C.tiles.has(i.places), `item ${i.id}: places ${i.places}`);
  for (const i of C.items.list()) {
    if (i.set) need(C.sets.has(i.set), `item ${i.id}: set ${i.set}`);
    for (const x of i.shuns ?? []) need(C.conditions.has(x), `item ${i.id}: shuns ${x}`);
    for (const x of Object.keys(i.against ?? {})) need(x === "修士" || C.npcs.list().some((n) => n.tags?.includes(x)), `item ${i.id}: against ${x}`);
    if (i.leaves) need(C.conditions.has(i.leaves.id), `item ${i.id}: leaves ${i.leaves.id}`);
  }
  for (const s of C.sets.list()) need(C.items.filter((i) => i.set === s.id && !i.base).length >= Math.max(...s.steps.map((x) => x.n)), `set ${s.id}: too few pieces`);
  for (const x of C.thread.list()) need(C.quests.has(x.id), `thread: ${x.id}`);
  for (const s of C.main.list()) { const w = s.want; if (s.until) need(C.quests.has(s.until), `main ${s.id}: until ${s.until}`); need(C.parts.has(s.part), `main ${s.id}: part ${s.part}`); if ("quest" in w) need(C.quests.has(w.quest), `main ${s.id}: ${w.quest}`); if ("volume" in w) need((C.longlife.get(w.volume)?.notes.length ?? 0) >= w.count, `main ${s.id}: ${w.volume}`); }
  for (const n of C.npcs.list()) for (const q of Object.keys(n.after ?? {})) need(C.quests.has(q), `npc ${n.id}: after ${q}`);
  for (const v of C.longlife.list()) for (const n of v.notes) need(C.quests.has(n.quest), `longlife ${v.id}: ${n.quest}`);
  for (const r of C.recipes.list()) for (const id of Object.keys(r.inputs)) need(!C.items.has(`${id}~1`), `recipe ${r.id}: ${id} must be raw`);
  const allRooms = new Set(C.places.list().flatMap((p) => Object.keys(p.rooms ?? {})));
  for (const s of C.sagas.list()) for (const c of s.chapters) {
    need(allRooms.has(c.room), `saga ${s.id}: room ${c.room}`);
    for (const q of c.quests ?? []) need(C.quests.has(q), `saga ${s.id}: quest ${q}`);
    for (const n of c.people ?? []) need(C.npcs.has(n), `saga ${s.id}: npc ${n}`);
  }
  for (const s of C.sights.list()) {
    need(allRooms.has(s.id), `sight ${s.id}: no such room`);
    for (const r of Object.keys(s.by)) need(C.races.has(r), `sight ${s.id}: race ${r}`);
  }
  need(C.npcs.list().some((n) => n.sagas), "sagas: nobody tells them");
  for (const n of C.npcs.list()) if (n.ally?.way === "power") need(!!n.ally.degree && C.degrees.has(n.ally.degree), `npc ${n.id}: ally degree ${n.ally.degree}`);
  for (const i of C.items.list()) if (i.weapon) need(!!C.skills.find((s) => !s.basic && s.weapon === i.weapon!.kind), `item ${i.id}: no skill for weapon ${i.weapon.kind}`);
  for (const t of C.roomtexts.list()) need(C.tiles.has(t.id.split("@")[0]) && t.names.length > 0 && t.descs.length > 0, `roomtext ${t.id}`);
  need(C.shichen.size === 12, "shichen: need exactly 12");
  const cond = (id: string | undefined, what: string) => { if (id) need(C.conditions.has(id), `${what}: condition ${id}`); };
  for (const i of C.items.list()) { cond(i.food?.condition?.id, `item ${i.id}`); cond(i.food?.cure, `item ${i.id}`); }
  for (const l of C.liquids.list()) cond(l.condition?.id, `liquid ${l.id}`);
  for (const i of C.items.list()) if (i.food?.meal) need(C.meals.has(i.food.meal), `item ${i.id}: meal ${i.food.meal}`);
  for (const l of C.liquids.list()) if (l.meal) need(C.meals.has(l.meal), `liquid ${l.id}: meal ${l.meal}`);
  for (const sk of C.skills.list()) for (const mv of sk.moves ?? []) cond(mv.condition?.id, `skill ${sk.id}`);
  for (const n of C.npcs.list()) {
    for (const mv of n.moves ?? []) cond(mv.condition?.id, `npc ${n.id}`);
    if (n.fills) need(C.liquids.has(n.fills.liquid), `npc ${n.id}: fills ${n.fills.liquid}`);
    for (const d of n.drops ?? []) need(C.items.has(d.item), `npc ${n.id}: drops ${d.item}`);
  }
  for (const r of C.recipes.list()) {
    if (r.skill) need(!!C.skills.get(r.skill)?.art, `recipe ${r.id}: 技藝 ${r.skill}`);
  }
  for (const n of C.npcs.list()) for (const id of [...(n.teaches ?? []), ...Object.keys(n.skills ?? {})]) need(C.skills.has(id), `npc ${n.id}: skill ${id}`);
  for (const q of C.quests.list()) if (q.realm !== undefined) need(q.realm >= 0 && q.realm < C.realms.size, `quest ${q.id}: realm ${q.realm}`);
  for (const r of C.realms.list()) if (r.pill) need(C.items.has(r.pill), `realm ${r.id}: pill ${r.pill}`);
  for (const n of C.npcs.list()) if (n.ferry) need(C.places.list().some((p) => !!p.rooms[n.ferry!.to]), `npc ${n.id}: ferry to ${n.ferry.to}`);
  for (const n of C.npcs.list()) if (n.master?.needQuest) need(C.quests.has(n.master.needQuest.id), `npc ${n.id}: needQuest ${n.master.needQuest.id}`);
  for (const n of C.npcs.list()) if (n.teachAfter) {
    need(C.quests.has(n.teachAfter.quest), `npc ${n.id}: teachAfter quest ${n.teachAfter.quest}`);
    for (const id of n.teachAfter.skills) need(!!n.skills?.[id], `npc ${n.id}: teachAfter ${id} not known`);
  }
  for (const sk of C.skills.list()) {
    for (const id of [...(sk.basic ?? []), ...Object.keys(sk.requires ?? {})]) need(C.skills.has(id), `skill ${sk.id}: needs ${id}`);
    if (sk.art && sk.basic) need(!!C.skills.get(sk.basic[0])?.art && !C.skills.get(sk.basic[0])?.basic, `skill ${sk.id}: a 技藝 on a basic 技藝`);
  }
  need(C.skills.filter((s) => !!s.dig).length <= 1, "only one skill trained by digging");
  for (const t of C.traits.list()) {
    need(t.cues.length > 0 && (t.hidden ? !!t.perk : Object.keys(t.bonus).length > 0), `trait ${t.id}`);
    for (const c of t.cues) { try { new RegExp(c.re); } catch { need(false, `trait ${t.id}: bad pattern ${c.re}`); } }
    for (const s of t.perk?.skills ?? []) need(C.skills.has(s), `trait ${t.id}: perk skill ${s}`);
  }
  bad.push(...checkPlaces((id) => C.tiles.has(id)));
  for (const q of C.quests.list()) {
    need(C.npcs.has(q.giver), `quest ${q.id}: giver ${q.giver}`);
    if (q.reportTo) need(C.npcs.has(q.reportTo), `quest ${q.id}: reportTo ${q.reportTo}`);
    if (q.needs) need(C.quests.has(q.needs), `quest ${q.id}: needs ${q.needs}`);
    for (const p of C.places.list()) if (p.blank && q === C.quests.list()[0]) need(C.quests.has(p.blank.quest), `place ${p.id}: blank ${p.blank.quest}`);
    if (q.prize) need(C.items.has(q.prize) && "kill" in q.goal, `quest ${q.id}: prize ${q.prize}`);
    const g = q.goal;
    if ("kill" in g) need(C.npcs.has(g.kill.npc), `quest ${q.id}: kill ${g.kill.npc}`);
    if ("bring" in g) need(C.items.has(g.bring.item), `quest ${q.id}: bring ${g.bring.item}`);
    if ("visit" in g) need(C.places.list().some((p) => !!p.rooms[g.visit.room]), `quest ${q.id}: visit ${g.visit.room}`);
    if ("skill" in g) need(C.skills.has(g.skill.id), `quest ${q.id}: skill ${g.skill.id}`);
    if ("secret" in g) {
      need(C.places.list().some((p) => !!p.rooms[g.secret.room]) || C.tiles.has(g.secret.room), `quest ${q.id}: secret room ${g.secret.room}`);
      if (g.secret.moveTo) need(C.places.list().some((p) => !!p.rooms[g.secret.moveTo!]), `quest ${q.id}: moveTo ${g.secret.moveTo}`);
      for (const w of g.secret.weather ?? []) need(C.weathers.has(w), `quest ${q.id}: weather ${w}`);
      for (const a of g.secret.alt ?? []) {
        const room = (r: string) => C.places.list().some((p) => !!p.rooms[r]);
        if (a.room) need(room(a.room), `quest ${q.id}: alt room ${a.room}`);
        if (a.moveTo) need(room(a.moveTo), `quest ${q.id}: alt moveTo ${a.moveTo}`);
        for (const it of [a.wear, a.wield, a.carry]) if (it) need(C.items.has(it), `quest ${q.id}: alt item ${it}`);
        if (a.minSkill) need(C.skills.has(a.minSkill.id), `quest ${q.id}: alt skill ${a.minSkill.id}`);
      }
      for (const it of [g.secret.wear, g.secret.wield, g.secret.carry]) if (it) need(C.items.has(it), `quest ${q.id}: secret item ${it}`);
      if (g.secret.minSkill) need(C.skills.has(g.secret.minSkill.id), `quest ${q.id}: secret skill ${g.secret.minSkill.id}`);
      if (g.secret.condition) need(C.conditions.has(g.secret.condition), `quest ${q.id}: secret condition ${g.secret.condition}`);
    }
    bad.push(...checkTale(q, (r) => C.places.list().some((p) => !!p.rooms[r])));
    if ("siege" in g) {
      need(C.places.list().some((p) => !!p.rooms[g.siege.room]), `quest ${q.id}: siege room ${g.siege.room}`);
      if (g.siege.moveTo) need(C.places.list().some((p) => !!p.rooms[g.siege.moveTo!]), `quest ${q.id}: siege moveTo ${g.siege.moveTo}`);
    }
    if (q.takes) need(C.items.has(q.takes), `quest ${q.id}: takes ${q.takes}`);
    if (q.gives) need(C.items.has(q.gives.id), `quest ${q.id}: gives ${q.gives.id}`);
    if (q.askTopic) need(Object.keys(C.npcs.get(q.giver)?.ask ?? {}).some((k) => k.replace(/^~/, "").split("|").some((w) => q.askTopic!.split("|").includes(w))), `quest ${q.id}: giver has no topic ${q.askTopic}`);
    for (const d of q.destiny ?? []) need(C.destinies.has(d), `quest ${q.id}: destiny ${d}`);
    for (const it of q.reward.items ?? []) need(C.items.has(it.id), `quest ${q.id}: reward ${it.id}`);
    if (q.reward.item) need(C.items.has(q.reward.item.id), `quest ${q.id}: reward ${q.reward.item.id}`);
    if (q.reward.degree) need(C.degrees.has(q.reward.degree), `quest ${q.id}: degree ${q.reward.degree}`);
    if (q.reward.strip) need(C.degrees.list().some((d) => d.track === q.reward.strip), `quest ${q.id}: strip track ${q.reward.strip}`);
    for (const x of q.against ?? []) need(C.quests.has(x), `quest ${q.id}: against ${x}`);
    if (q.degree) need(C.degrees.has(q.degree), `quest ${q.id}: needs degree ${q.degree}`);
  }
  const tags = new Set(C.npcs.list().flatMap((n) => n.tags ?? []));
  for (const r of C.reactions.list()) {
    if (r.npc) need(C.npcs.has(r.npc), `reaction ${r.id}: npc ${r.npc}`);
    else need(!!r.tags?.length && r.tags.some((t) => tags.has(t)), `reaction ${r.id}: no NPC has its tags`);
    if (r.with) need(C.npcs.has(r.with), `reaction ${r.id}: with ${r.with}`);
    if (r.item) need(C.items.has(r.item.id), `reaction ${r.id}: item ${r.item.id}`);
    if (r.degree) need(C.degrees.has(r.degree), `reaction ${r.id}: degree ${r.degree}`);
    for (const w of r.weather ?? []) need(C.weathers.has(w), `reaction ${r.id}: weather ${w}`);
    if (r.disciple && r.disciple !== "self") need(C.npcs.has(r.disciple), `reaction ${r.id}: disciple of ${r.disciple}`);
    need(r.lines.length > 0 || !!r.effect, `reaction ${r.id}: does nothing`);
  }
  for (const r of C.recipes.list()) {
    for (const id of Object.keys(r.inputs)) need(C.items.has(id), `recipe ${r.id}: input ${id}`);
    need(C.items.has(r.output.item), `recipe ${r.id}: output ${r.output.item}`);
  }
  for (const s of C.skills.list()) for (const b of s.basic ?? []) need(C.skills.get(b)?.basic === undefined && C.skills.has(b), `skill ${s.id}: basic ${b}`);
  for (const n of C.npcs.list()) {
    for (const id of Object.keys(n.skills ?? {})) need(C.skills.has(id), `npc ${n.id}: skill ${id}`);
    for (const [b, sp] of Object.entries(n.enabled ?? {})) need(!!C.skills.get(sp)?.basic?.includes(b), `npc ${n.id}: enable ${b} ${sp}`);
    if ("tile" in n.home) need(C.tiles.has(n.home.tile), `npc ${n.id}: home ${n.home.tile}`);
    if ("room" in n.home) { const r = n.home.room; need(C.places.list().some((p) => !!p.rooms[r]), `npc ${n.id}: home room ${r}`); }
    if (n.currency) need(!!C.items.get(n.currency)?.price, `npc ${n.id}: currency ${n.currency} (needs a price)`);
    for (const id of n.hiddenSells ?? []) need(!!C.items.get(id)?.price, `npc ${n.id}: hiddenSells ${id} (needs a price)`);
    for (const id of n.sells ?? []) need(!!C.items.get(id)?.price, `npc ${n.id}: sells ${id} (needs a price)`);
  }
  // 圖中圖: a door leads to a room some place of the same generations has; an interior is closed but for doors
  for (const p of C.places.list()) {
    for (const l of Object.values(p.legend)) if (l.to) {
      const to = l.to;
      need(C.places.list().some((q) => q.since <= (p.until ?? Infinity) && (q.until ?? Infinity) >= p.since
        && Object.values(q.legend).some((m) => (m.room ?? m.tile) === to)), `place ${p.id}: door to ${to}`);
    }
    if (p.inside) {
      const edge = p.rows.flatMap((r, y) => [...r].filter((_, x) => y === 0 || y === p.rows.length - 1 || x === 0 || x === r.length - 1));
      for (const ch of edge) { const l = p.legend[ch]; need(!!l && (!!l.to || !C.tiles.get(l.tile)?.walkable), `place ${p.id}: open edge ${ch}`); }
    }
  }
  return bad;
}
