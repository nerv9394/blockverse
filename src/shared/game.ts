// All game rules. Every change to the game goes through apply(), as a plain-data Action,
// so the same code can later run on a host and receive actions over the network.
import type { PerformDef } from "./skills.js";
import { FORMS, HABIT, SET_WAYS, WILY, SEEN_THROUGH, STALE, STALE_MAX, counterOf, habitOf, waysOf, type Form, type Grade } from "./forms.js";
import { asYou } from "./english.js";
import { C, DUG_TILE } from "./content.js";
import { inPocket } from "./places.js";
import { CURRENT_GEN, World, key } from "./world.js";
import { NAME_MAX, nameCut, checkDesc, checkName, readTraits, rollAttributes, traitBonus, traitNames, traitPerk, type Character } from "./character.js";
import { SCENE_TILES, DETAILS_MAX, checkSceneText, type Scene } from "./rooms.js";
import { grown } from "./quests.js";
import { awayRules } from "./rules/away.js";
import { lastRules } from "./rules/laststep.js";
import { noteOf, rankTick } from "./rules/longlife.js";
import { mainCount } from "./rules/mainline.js";
import { MEDITATE_MIN, baseMax, canRaise, earnExp, earnQuiet, effLevel, aloof, formatMoney, holdsDegree, karmaOf, meditateStep, sleepStep, SLEEP_TICKS, HOME_SLEEP_TICKS, growPools, neiliCap, newMartial, skillLevel, recover, type BusyKind, type Martial } from "./martial.js";
import { WEATHER_TICKS, clockAt, shichenNews, weatherAt } from "./time.js";
import { bedPrice, npcAnswer, npcMatches, npcTopics, teachesAfter, type NpcDef } from "./npcs.js";

import { WORTH } from "./data/worthit.js";
import { QUEST_MAX, waitOf, actives, addActive, dropActive, closerOf, goalText, type ActiveQuest, type QuestDef, type SecretAlt } from "./quests.js";
import { feeling, priceTo, spurned, REMEMBER_WORDS, atEase, catchBreath, comeBack, greetAgain, grownUp, kinRules, lastStand, moveWorth, practiseAll, remember, remembers, standBeat, standIn, takePlace, type Life, type Memory, type Stand } from "./rules/kin.js";
import { answerAbout, letFall } from "./rules/ties.js";
import { askWay, learnWay } from "./rules/ways.js";
import { forHim, marketOf, tradeRules } from "./rules/trade.js";
import { sigilFade, sigilRules, withSigil } from "./rules/sigil.js";
import type { Haggle } from "./data/trade.js";
import { inTalk, turnsOf, bodyOf, gist, mindRules, wonder, noteTurn, type Aside, type Learned, type Turn, type Wonder } from "./rules/minds.js";
import { QUEST_WORDS } from "./data/quests.js";
import type { ReactionDef, ReactionTrigger } from "./reactions.js";
import { bareName } from "./socials.js";
import { addGround, itemRules } from "./rules/items.js";
import { amountOf, dropped, forged, keepStory, plainAgain, takeAny, gearOf, gearRules, isWorn, plain, putOn, takeOff, wornIds } from "./rules/gear.js";
import { arenaRules, arenaTick } from "./rules/arena.js";
import { MELEE_MILD, meleeRules, meleeTick, type Ring } from "./rules/melee.js";
import { findPiece, galleryGives, galleryRules, nearMan, nearQuest, taleOver, type PictureAction } from "./rules/gallery.js";
import { dreamBeat, dreamRules, laidBack, type Dream } from "./rules/dream.js";
import { NIGHT_END, nightGives, nightRules } from "./rules/nightroad.js";
import { ORE, ORE_CHANCE, ORE_EXP } from "./data/gear.js";
import { talkRules } from "./rules/talk.js";
import { rogueRules } from "./rules/rogue.js";
import { societyRules } from "./rules/society.js";
import { tribulationTick, xianRules } from "./rules/xian.js";
import { armyRules, armyTick } from "./rules/army.js";
import { cricketRules } from "./rules/cricket.js";
import { diceRules } from "./rules/dice.js";
import { fishingRules } from "./rules/fishing.js";
import { denHome, densForget, densWake } from "./rules/dens.js";
import { hideLeft } from "./data/pin.js";
import { takeFor } from "./rules/craft.js";
import { folkAt } from "./rules/neighbours.js";
import { homeAt, homeBed, homeHas, homeRules, homesMoved, razeHome, soundHomes, workAt, type Home } from "./rules/home.js";
import { bedroll, campRules, fireAt, firesBurn, noCamp } from "./rules/camp.js";
import { beastRules, holdBack, mateLearns, rideGives } from "./rules/beasts.js";
import { journeyTick, noteStation, travelRules } from "./rules/travel.js";
import { allyRules, allyTick, part, ALLY_HEALS, allyFell } from "./rules/ally.js";
import { loseThrone, takeThrone, throneDay, throneRules } from "./rules/throne.js";
import { newRoad } from "./rules/roads.js";
import { guestRules } from "./rules/guests.js";
import { wayRules, wayStep } from "./rules/wayfarers.js";
import { disowned, enroll, graduate, isPupil, ofFamily, schoolRules, takesPupils } from "./rules/school.js";
import { gustBeat, gustPush } from "./rules/gust.js";
import { brokenAt, plankStep } from "./rules/planks.js";
import { driftBeat, driftStep } from "./rules/drift.js";
import { sellStuff, soundMarket, takesStuff } from "./rules/stuff.js";
import { forageRules, oilTick, restAt, stove } from "./rules/forage.js";
import { tread } from "./rules/atlas.js";
import { askLore } from "./rules/lore.js";
import { booksNow, sagaHeard, sagaAct, sagaGuest, sagaRules, sagaStep } from "./rules/saga.js";
import { recallRules } from "./rules/recall.js";
import { DARE_PAY, barred, dareClock, dareRules, dareStart, dareTick, dareWon, dareable, darePrize } from "./rules/dare.js";
import { gapWarn, levelAt, wants } from "./rules/level.js";
import { GUARD_CHANCE, exitsFrom, followersOf, gapOf, guardOf, partyRules } from "./rules/party.js";
import { foundOut, helpLevel, riddleHere, thinkRules, vain, WISE_PAY } from "./rules/riddle.js";
import { asEnded, choose, taleArrive, taleChoices, taleHint, taleSay, taleTick } from "./rules/tale.js";
import { answerOf, bodyRules, catchCondition, conditionTick, drinkFrom, easily, hurtPools, mealOf, mealTick, performsOf, stagger, startMeal, unleash } from "./rules/body.js";
import { PRACTICE_JING, PRACTICE_QI, REPEAT_MAX, artLevel, cannotLearn, digSkill, improve, useArt, isBasic, deeper, caughtUp, lessonPot, lessonCost, lessonGain, practiceGain, skillName } from "./skills.js";
import { hash2, seedFromText } from "./noise.js";
import { AP_FULL, attackBasic, costOf, gainPot, movesOf, paceOf, phrase, strike, type Fighter, type Told } from "./combat.js";
import type { Array_ } from "./array.js";
import { type Attributes } from "./character.js";

import { t as tr, localize, names, said } from "./i18n.js";
export type Dir = "n" | "s" | "e" | "w";

export type Action =
  | { type: "move"; player: string; dir: Dir }
  | { type: "dig"; player: string; x: number; y: number }
  | { type: "place"; player: string; x: number; y: number; item: string }
  | { type: "craft"; player: string; recipe: string }
  | { type: "create"; player: string; name: string; race: string; gender: string; roll: number; desc?: string; total?: boolean }
  | { type: "describe"; player: string; text: string }
  | { type: "scene"; player: string; field: "name" | "desc" | "detail" | "undetail"; text: string; key?: string }
  /** Give up the character: it and everything carried are gone; creation starts again. */
  | { type: "retire"; player: string; confirm: string }
  | { type: "last"; player: string; op: "say" | "yes" | "no" | "again" | "on"; text?: string; confirm?: string }
  /** Only a host issues this, after verifying a guest's journal (see journal.ts). */
  | { type: "admit"; player: string; name: string; character: Character; inventory: Record<string, number>; martial?: Martial }
  /** Host only (shared rooms): a member comes back with a newer copy of their own character from another branch of the
   *  room's world (played while apart); it replaces the one here. `last` is when they last acted in that copy. */
  | { type: "restore"; player: string; name: string; character: Character; inventory: Record<string, number>; martial?: Martial; x: number; y: number; last: number }
  /** The heartbeat: time moves on by n ticks. Sent by the single player or the host, never by guests. */
  | { type: "tick"; player: string; n?: number }
  /** 打坐 (氣 -> 內力) and 吐納 (精 -> 神). */
  | { type: "dazuo"; player: string; amount: number }
  | { type: "tuna"; player: string; amount: number }
  /** A sleep at an inn (NpcDef.lodge) or under one's master's roof. */
  | { type: "sleep"; player: string }
  /** Light a fire where one stands, or feed it (rules/camp.ts). */
  | { type: "campfire"; player: string }
  /** 立業 (rules/home.ts). `name`: what it is called (found, name), or said again to give it up (leave). */
  | { type: "home"; player: string; op: "found" | "name" | "raise" | "build" | "unbuild" | "sow" | "reap" | "put" | "get" | "shape" | "sell" | "buy" | "leave" | "welcome" | "talk" | "gift" | "pair"; id?: string; n?: number; name?: string; item?: string; count?: number; dir?: Dir }
  | { type: "guest"; player: string; n: number }
  /** One stops by the road, or in a town for somebody met there before, and answers him. */
  | { type: "wayside"; player: string; n: number }
  /** Stop 打坐 / 吐納 (and, later, fighting). */
  | { type: "halt"; player: string }
  /** Sent by the host when a guest's link breaks or comes back (never by guests). */
  | { type: "presence"; player: string; online: boolean }
  /** The room server only (rules/minds.ts): people may learn new answers, or not; and a line one of them has just thought of. */
  | { type: "minds"; player: string; on: boolean; day?: number; free?: boolean }
  /** People live by the players' rules (rules/kin.ts): try someone in an art, pass one on; and whether one stays among them when offline. */
  | { type: "exam" | "teach"; player: string; target: string; skill: string }
  | { type: "stand"; player: string; on: boolean }
  | { type: "utter"; player: string; npc: string; k: string; zh: string; en?: string; who: string; by?: Aside; mood?: number }
  /** ask <npc> about <topic>; an empty topic asks what one may ask about. */
  | { type: "ask"; player: string; target: string; topic: string }
  /** 拜師 */
  | { type: "apprentice"; player: string; target: string }
  | { type: "farewell"; player: string; target: string }
  /** learn <skill> from <npc>, up to `times` lessons in one go. */
  | { type: "learn"; player: string; target: string; skill: string; times?: number }
  /** practice the special skill enabled on a basic skill. */
  | { type: "practice"; player: string; skill: string; times?: number }
  /** enable <basic> <special>; special null clears it. */
  /** basic left out: the special on every basic it serves. */
  | { type: "enable"; player: string; basic?: string; special: string | null }
  /** kill: fight to the death. fight: a friendly bout, over when one side is worn down. */
  | { type: "kill"; player: string; target: string }
  | { type: "fight"; player: string; target: string }
  /** 加力: 內力 put into each blow. */
  | { type: "jiali"; player: string; amount: number }
  /** 運氣: spend 內力 to get 氣 back. */
  | { type: "exert"; player: string }
  /** Shops and the 錢莊. Money amounts are in 文; "all" is everything. */
  | { type: "buy"; player: string; item: string; count?: number }
  | { type: "sell"; player: string; item: string; count?: number }
  | { type: "deposit"; player: string; amount: number | "all" }
  | { type: "withdraw"; player: string; amount: number | "all" }
  /** Equipment and food. */
  | { type: "wield"; player: string; item: string }
  | { type: "wear"; player: string; item: string }
  | { type: "unwield"; player: string }
  | { type: "remove"; player: string; item?: string }
  | { type: "trial"; player: string }
  /** 混戰台: step up (for a stage of n), have the gong beaten now, or step down. */
  | { type: "melee"; player: string; op: "join" | "begin" | "leave"; n?: number }
  | { type: "night"; player: string; op: "start" | "take" | "back"; id?: string }
  | PictureAction
  | { type: "think"; player: string }
  | { type: "dream"; player: string; op: "start" | "next" | "wake"; /** Which arms (data/dream.ts `DREAM_KITS`), with the first `next`. */ id?: string }
  | { type: "gift"; player: string }
  | { type: "away"; player: string; n: number }
  | { type: "temper"; player: string; item: string }
  | { type: "eat"; player: string; item: string }
  /** Ask someone for an errand; report back to them; give up the errand in hand. */
  | { type: "quest"; player: string; target: string }
  | { type: "report"; player: string; target?: string }
  | { type: "giveup"; player: string; target?: string }
  /** How hard to make an errand in hand: 平 0, 險 1, 絕 2. */
  | { type: "dare"; player: string; id: string; n: number }
  /** Speech and gestures in the room (actions, so NPCs can react the same way on every copy). */
  | { type: "say"; player: string; text: string }
  | { type: "emote"; player: string; text: string }
  /** A social gesture (C.socials), maybe aimed at someone here. */
  | { type: "social"; player: string; social: string; target?: string }
  /** Things on the ground and in bags; "all" takes or drops everything. */
  | { type: "get"; player: string; item: string; count?: number; from?: string }
  | { type: "drop"; player: string; item: string; count?: number }
  | { type: "put"; player: string; item: string; count?: number; into: string }
  /** Give an item (or "money", in 文) to someone here. */
  /** 交易: hold out something for sale to a player here (no item: put it away), and take up what one holds out to you. */
  | { type: "offer"; player: string; target?: string; item?: string; count?: number; price?: number }
  | { type: "deal"; player: string; target: string; item: string; count: number; price: number }
  | { type: "give"; player: string; target: string; item: string; count?: number }
  /** Doors players built. */
  | { type: "door"; player: string; dir: Dir; op: "open" | "close" | "lock" | "unlock" }
  /** 絕招: by name (empty: the first one known), at the one fought or the one named. */
  | { type: "perform"; player: string; name: string; target?: string }
  | { type: "answer"; player: string; how: "block" | "dodge" | "rush" }
  /** 剛 快 巧: how to fight from now on; null: as it comes. */
  | { type: "stance"; player: string; form: Form | null }
  | { type: "sigil"; player: string; op: "see" | "draw"; path?: string }
  /** 講價 with a dealer, and loads bought from him or sold to him (rules/trade.ts). */
  | { type: "haggle"; player: string; target: string; op: "start" | Haggle }
  | { type: "trade"; player: string; target: string; item: string; count: number; op: "buy" | "sell" }
  /** Fill a flask: water from nearby water, or a drink from someone who sells it. */
  | { type: "fill"; player: string; item: string; liquid?: string }
  /** Follow another player (no target: stop); team up (both ask) or leave the team. */
  | { type: "follow"; player: string; target?: string }
  | { type: "team"; player: string; op: "with" | "leave"; target?: string }
  /** Stand guard over someone (no target: stop); charge into a fight; flee by yourself below some 氣. */
  | { type: "guard"; player: string; target?: string }
  | { type: "charge"; player: string; target: string }
  | { type: "wimpy"; player: string; percent: number }
  /** Talk beyond the room: shout to all, a channel (chat, rumor, team), a private word, a whisper here. */
  | { type: "shout"; player: string; text: string }
  | { type: "channel"; player: string; channel: string; text: string }
  | { type: "tell"; player: string; target: string; text: string }
  | { type: "whisper"; player: string; target: string; text: string }
  /** Skills outside plain fighting. */
  | { type: "backstab"; player: string; target: string }
  | { type: "berserk"; player: string }
  | { type: "sneak"; player: string; dir: Dir }
  | { type: "steal"; player: string; target: string; item: string }
  | { type: "search"; player: string }
  | { type: "study"; player: string; item: string; times?: number }
  | { type: "heal"; player: string; target?: string }
  /** Living among others: notice board, clans, nickname, keeping things, forgetting a skill, praise. */
  | { type: "post"; player: string; title: string; text: string; kind?: string }
  | { type: "recall"; player: string }
  | { type: "choose"; player: string; id: string; n: number }
  | { type: "saga"; player: string; op: "follow" | "drop" | "act" | "hear" | "lore" | "wall" | "life" | "past"; id: string; ch?: number; n?: number; target?: string }
  | { type: "clan"; player: string; op: "create" | "invite" | "join" | "leave" | "say"; name?: string }
  | { type: "nick"; player: string; nick: string }
  | { type: "breakthrough"; player: string }
  | { type: "use"; player: string; item: string }
  | { type: "ferry"; player: string; target: string }
  | { type: "fly"; player: string; room: string }
  | { type: "transform"; player: string }
  | { type: "recruit"; player: string; target: string; count?: number }
  | { type: "dismiss"; player: string }
  | { type: "siege"; player: string }
  /** 變陣, in a battle or before one. */
  | { type: "array"; player: string; form: Array_ }
  | { type: "retreat"; player: string }
  | { type: "cricket"; player: string; target: string; stake?: number }
  | { type: "fish"; player: string }
  /** 坐轎 / 騎馬 from a 車馬行 to another one stood at (rules/travel.ts). */
  | { type: "travel"; player: string; how: "jiao" | "ma"; to?: string }
  /** 同行: bring a companion NPC along (rules/ally.ts), or send it home. */
  | { type: "hire"; player: string; target: string }
  | { type: "unhire"; player: string }
  /** 御獸 (rules/beasts.ts): win one over; then call it, send it to rest, ride it, feed it, let it go. */
  | { type: "tame"; player: string; target: string }
  | { type: "beast"; player: string; op: "call" | "rest" | "ride" | "feed" | "free"; id: string }
  /** 同行: call him out of the fight, or let him fight again (rules/ally.ts). */
  | { type: "allyfight"; player: string; how: "back" | "on" }
  /** 帝位 (rules/throne.ts): buy the throne, set the tax rate, step down. */
  | { type: "buythrone"; player: string }
  | { type: "tax"; player: string; rate: number }
  | { type: "abdicate"; player: string }
  | { type: "gamble"; player: string; target: string; big?: boolean; stake?: number }
  | { type: "keep"; player: string; item: string; on: boolean }
  | { type: "abandon"; player: string; skill: string; confirm?: string }
  | { type: "praise"; player: string; target: string };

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
  /** Linked off (a guest whose link broke): stays in the world, marked 斷線, cannot be fought, beasts leave it be. */
  away?: boolean;
  /** Game time the link broke; after AWAY_FADE ticks the character fades from sight (`gone`) until it comes back. */
  awaySince?: number;
  gone?: boolean;
  /** Offline, living on as one of the people (rules/kin.ts); `noStand`: would rather not; `news`: what happened meanwhile, until told. */
  stand?: Stand;
  noStand?: boolean;
  news?: Memory[];
  /** 武者 stats; made with the character (and for older characters when loaded). */
  martial?: Martial;
  /** Dreaming (rules/dream.ts): what one is and has, laid aside until one wakes. */
  dream?: Dream;
  /** Game time of this player's own last action (not heartbeats): which copy of a character is newer after a fork. */
  last?: number;
  /** Player id this one walks after. */
  follow?: string;
  /** A nickname shown before the name (nick). */
  nick?: string;
  /** Items this player will not sell or drop with "all" (keep). */
  keep?: string[];
  /** Clan name, if in one. */
  clan?: string;
  /** How many have praised this player, and who praised (once each). */
  praise?: string[];
  /** Team id (its leader's player id), and a pending ask to team up with someone. */
  team?: string;
  teamAsk?: string;
  /** Held out for sale to another player here: `count` of an item for `price` 文 in all. */
  offer?: { to: string; item: string; count: number; price: number };
  /** What is in the flasks carried: flask item id -> drink and sips left. */
  liquids?: Record<string, { kind: string; sips: number }>;
  /** What is inside the bags carried: bag item id -> contents. */
  bags?: Record<string, Record<string, number>>;
}

/**
 * Something players see. `to`: only that player. `at`: everyone standing on that tile except `not`.
 * Neither: everyone in the world (except `not`).
 */
export interface GameEvent {
  text: string;
  /** Talk channel (shout, chat, rumor, team, tell), so each screen may tune it out. */
  channel?: string;
  /** Who spoke, so each screen may ignore them. */
  from?: string;
  to?: string;
  at?: [number, number];
  not?: string[];
  /** A blow seen by one of the fighters: "me" when it is that player's own blow, "foe" when it falls on them, so the
   *  screen can set the two apart (owner 2026-12-17: 「敵我的形容文字打時應該不同」). Never changes game state. */
  side?: "me" | "foe";
  /** This line opens a 絕招: which, how great, how many blows landed, and whether it came of itself. For the screen only. */
  art?: { name: string; form: Form; grade: Grade; hits: number; easy?: boolean };
  /** Who struck whom, by which art, what the other did against it and with what. For the screen only. */
  blow?: Told & { from: string; at: string };
  /** A 法寶 or 符 sent up in a fight, and at whom. For the screen only: such a line has no text. */
  cast?: { from: string; at?: string; item: string; how: "strike" | "bind" | "self" | "paper"; hurts: boolean };
  /** A chapter of a 話本 reached (`ch`, or -1 for the book's opening at the storyteller): the screen opens it to read. */
  saga?: { id: string; ch: number };
  /** One got past oneself in a dream: the page of him who may now be asked. */
  life?: { id: string; ch: number };
  /** A friendly bout by the road is over: what he says stays till it is put away. */
  way?: string;
  /** A bout of a tale is over (the errand), or one in a dream was lost (the book): as above. */
  told?: string;
  /** A wall read (`看牆`): the room whose writing the screen shows. */
  wall?: string;
  /** A scene of a story told to one player (a 迷題 come true, a chapter's small thing): it stays on the screen until tapped. */
  scene?: true;
  /** Words a person learnt from an AI (rules/minds.ts), no part of the written story: shown with a mark. */
  learnt?: true;
  /** Only small talk or a shrug (rules/minds.ts): what `Game.shrugged` stands for. */
  idle?: true;
  /** Only a greeting as one walks in: never told as the answer to a tap. */
  hi?: true;
  /** He is thinking it over (rules/minds.ts): stands on the screen till his answer comes. */
  pending?: true;
}

export function seesEvent(e: GameEvent, p: Player): boolean {
  if (e.to) return e.to === p.id;
  if (e.not?.includes(p.id)) return false;
  return !e.at || (e.at[0] === p.x && e.at[1] === p.y);
}

/** A non-player character in this world. What it is comes from C.npcs.get(id). */
export interface NpcState {
  id: string;
  x: number;
  y: number;
  /** Its fighting state (pools, skills); rebuilt from the record when it comes back. */
  m?: Martial;
  /** Ticks until it comes back, while dead. */
  dead?: number;
  /** Reaction id -> game time before which it will not be used again. */
  cool?: Record<string, number>;
  /** Reaction id -> players who already saw a once-only reaction. */
  once?: Record<string, string[]>;
  /** On a stage: who it is this time and what it holds (rules/arena.ts). */
  as?: string;
  arms?: NpcDef["weapon"];
  /** The player it walks and fights beside (rules/ally.ts). */
  ally?: string;
  /** Met on harder terms by this player (rules/dare.ts); `on` once blows have been struck, `void` if others joined in. */
  /** The stage this one keeps, or whose stage he stands on (rules/melee.ts). */
  ring?: Ring; seat?: string;
  dare?: { by: string; quest: string; n: 1 | 2; on?: boolean; void?: boolean };
  /** One of the 獸穴: its block and place in it (rules/dens.ts). */
  den?: string;
}

/** 貪名 at which the 御史 impeaches. */
export const TAINT_IMPEACH = 3;
/** Cells kept between the home of one that attacks and any other home outside the gates. */
const WILD_APART = 5;
/** Longest say / emote text. */
export const SAY_MAX = 200;

/** Ticks a beaten fighter lies unconscious. */
export const FAINT_TICKS = 6;
/** Default ticks before a killed NPC comes back. */
export const RESPAWN_TICKS = 90;
/** 內力 spent by one 運氣. */
export const EXERT_COST = 20;
/** Chance to get away when walking off in the middle of a fight. */
export const FLEE_CHANCE = 0.5;

/** About one idle line per NPC every this many ticks, when someone is there to hear it. */
const NPC_CHAT_EVERY = 25;
/** One voice at a time (owner 2026-12-26: 「人物多，資訊變多，同場太亂」): after somebody has spoken of himself the others there are silent this many heartbeats, longer after a long word. */
const HUSH = 8, HUSH_LETTERS = 9;

export interface Result {
  ok: boolean;
  /** For the player who acted. */
  message?: string;
  /** For whoever can see them (see seesEvent); every copy of the game makes the same ones. */
  events?: GameEvent[];
}

/** What gets a sleeper out of bed by itself (walked 2026-12-26: 帶路 pressed in bed did nothing). */
const WAKES = new Set<Action["type"]>(["move", "learn", "practice", "quest", "report", "travel", "fight", "kill"]);
/** Actions that may still be done while busy (打坐) or unconscious. */
const ALWAYS_OK = new Set<Action["type"]>(["tick", "stand", "presence", "halt", "describe", "retire", "admit", "create", "restore"]);

export const REACH = 2;
const DELTA: Record<Dir, [number, number]> = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };

/** What a player writes for others to read, made one plain line: control and invisible format characters (line breaks,
 *  bidi overrides, zero-width marks) go, so nobody can forge a system line or another speaker (owner 2026-12-17: 「mud 好像有
 *  bug 可以 hack channel」). */
export function oneLine(t: unknown, max: number): string {
  return String(t ?? "").replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu, " ").replace(/\s+/g, " ").trim().slice(0, max);
}
/** A key from an action looked up in a fixed table: only the table's own keys, never Object's (constructor, __proto__…). */
/** Is every part of an action of the kind it should be? A guest's hand-made one (found by tools/fuzz.mjs, 2026-12-22: a count of
 *  "x" left NaN things in the bag and NaN money) is refused here, before any rule reads it. */
const NUMBERS = ["amount", "count", "times", "stake", "percent", "rate", "price", "x", "y", "n", "roll", "ch"];
const WORDS = ["target", "item", "skill", "topic", "room", "to", "recipe", "liquid", "from", "into", "basic", "special", "how", "id", "social", "op", "channel", "key", "field",
  "race", "gender", "name", "nick", "text", "title", "desc", "kind", "confirm", "path"];
const FREE = new Set(["path", "name", "nick", "text", "title", "desc", "kind", "confirm"]); // what a player writes may be any words
function soundAction(a: Action): boolean {
  const f = a as unknown as Record<string, unknown>;
  for (const k of NUMBERS) {
    const v = f[k];
    if (v === undefined || (k === "amount" && v === "all")) continue;
    if (typeof v !== "number" || !Number.isFinite(v) || Math.abs(v) > 1e12 || (k !== "roll" && !Number.isInteger(v))) return false;
  }
  for (const k of WORDS) {
    const v = f[k];
    if (v === undefined || (v === null && k === "special")) continue;
    if (typeof v !== "string" || (!FREE.has(k) && v in Object.prototype)) return false;
  }
  return true;
}
/** Two tables of percents, added up. */
function joined(a: Record<string, number> | undefined, b: Record<string, number>): Record<string, number> | undefined {
  if (!Object.keys(b).length) return a;
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v;
  return out;
}
export function own<T>(table: Record<string, T>, key: unknown): T | undefined {
  return typeof key === "string" && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : undefined;
}

/** Ticks a player whose link broke stays in sight before fading away (150 ticks = 5 minutes). */
export const AWAY_FADE = 150;
/** 基本工藝 level from which digging takes one blow less. */
export const DIG_HANDY = 10;
/** Recipes needing at least this craft level give 1 experience each time. */
export const CRAFT_EXP_LEVEL = 5;
/** 立業: so many levels finer in one's own 工坊, and so much more from practice beside one's own post, in percent. */
export const SHOP_FINE = 12, YARD_MORE = 15;
/** Points from a lesson, practice or a book, with a 飽食加成 that helps learning (清茶 and the like) and a hidden
 *  trait's perk for that skill (character and skill given). */
export function mealGain(m: Martial, pts: number, c?: Character, skill?: string): number {
  const learn = (mealOf(m)?.learn ?? 0) + (skill ? traitPerk(c, skill, (id) => C.skills.get(id)?.basic?.[0], (id) => !!C.skills.get(id)?.art) : 0);
  return learn ? Math.max(pts + 1, Math.floor(pts * (100 + learn) / 100)) : pts;
}
const busyName = (k: BusyKind): string => (k === "dazuo" ? tr("打坐") : k === "tuna" ? tr("吐納") : tr("睡覺"));
/** Draw a 天命 at birth from the creation roll and the name (C.destinies, by weight). */
export function drawDestiny(roll: number, name: string): string | undefined {
  const all = C.destinies.list();
  const total = all.reduce((n, d) => n + d.weight, 0);
  let x = hash2(roll, seedFromText(name), 7, 77) * total;
  for (const d of all) { x -= d.weight; if (x < 0) return d.id; }
  return all[all.length - 1]?.id;
}
export const isWalkable = (tile: string) => C.tiles.get(tile)?.walkable ?? false;
/** Can p step onto this tile? Walkable ones, and water while wearing something that parts it. */
export const canStep = (p: { martial?: Martial }, tile: string) =>
  isWalkable(tile) || (!!C.tiles.get(tile)?.wade && (wades(p.martial) || !!swimSkill(p.martial)));
/** Wearing something that parts the water (開水犀). */
const wades = (m?: Martial) => wornIds(m).some((id) => !!C.items.get(id)?.wading);
/** The swimming art this character knows well enough to swim with, if any (and has the 氣 for a stroke). */
const swimSkill = (m?: Martial) => m ? C.skills.find((s) => !!s.swim && artLevel(m, s.id) >= s.swim! && m.qi.cur > SWIM_QI)?.id : undefined;
/** 氣 spent on each step through water when swimming. */
export const SWIM_QI = 3;

export interface SaveData {
  version: 1 | 2 | 3 | 4 | 5;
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
  /** v5: things on the ground, by tile key, and locked doors. */
  ground?: [string, Record<string, number>][];
  fires?: [string, number][];
  market?: [string, [number, number]][];
  dens?: [string, number][];
  locks?: string[];
  searched?: [string, number][];
  /** Dug natural tiles and the time they grow back. */
  regrow?: [string, number][];
  homes?: [string, Home][];
  stock?: [string, Record<string, number>][];
  board?: BoardNote[];
  /** The public world on the room server (owner 2026-12-18): its box under the banyan takes bug reports and ideas. */
  public?: boolean;
  minds?: boolean;
  mindDay?: number;
  mindFree?: boolean;
  learned?: Record<string, Learned[]>;
  talks?: Record<string, Turn[]>;
  /** Draws already used (rules/minds.ts `MOOD`): in the save too, so that loading again gives no second answer. */
  spent?: Record<string, number>;
  lives?: Record<string, Life>;
  /** Moved up from an older world generation (Game.upgrade): its journal starts from that moment, so it cannot be brought in. */
  upgraded?: boolean;
  clans?: Clan[];
}

export const SAVE_VERSION = 5;
/** A pawnshop pays this share of the price, and keeps at most STOCK_MAX of a thing to sell. */
export const PAWN_RATE = 0.6;
export const STOCK_MAX = 20;

/** `kind` (owner 2026-12-18, the public 意見箱): what the note is, one of NOTE_KINDS; none on older notes. */
export interface BoardNote { id: number; author: string; title: string; text: string; time: number; kind?: string }
/** Kinds of note in the box: 一般 (anything), bug (something broken), 許願 (a wish for the game). */
export const NOTE_KINDS = ["一般", "bug", "許願"] as const;
export interface Clan { name: string; leader: string; members: string[]; invited: string[] }

/** Another art or weapon in the hand: in a fight it costs the next blow (owner 2026-12-28), and a way it does not have is given up. */
function changed(g: Game, p: Player): void { const m = p.martial!, f = g.fighter(p.id); m.streak = 0; if (!m.fight) return; m.spent = true; if (f && m.stance && !waysOf(movesOf(f)).includes(m.stance)) delete m.stance; }

const wantsLine = (q: QuestDef): string => "\n" + tr("（這件事做成了，你就換了一個身份，所以要有資格：經驗 {0}，約 {1} 級。）", q.minExp ?? 0, levelAt(q.minExp ?? 0));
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
  /** Counter for this apply's dice, so every copy rolls the same numbers. */
  private rolls = 0;
  readonly npcs = new Map<string, NpcState>();
  /** Things lying on the ground, by tile key. */
  readonly ground = new Map<string, Record<string, number>>();
  /** Fires in the open, by tile key: burning until then (rules/camp.ts). */
  /** 材料行情 (rules/stuff.ts): `region|item` -> [how much too much of it, when that was]. */
  readonly market = new Map<string, [number, number]>();
  readonly fires = new Map<string, number>();
  /** Places in the 獸穴 that stand empty till then (rules/dens.ts). */
  readonly dens = new Map<string, number>();
  /** Locked doors, by tile key. */
  readonly locks = new Set<string>();
  /** What pawnshops sell again: NPC id -> item -> count. */
  readonly stock = new Map<string, Record<string, number>>();
  /** The notice board (newest last). */
  readonly board: BoardNote[] = [];
  /** Public world (rules/minds.ts): may people think of new answers now, what each has learnt, and what the last action left them wondering at. */
  minds = false;
  mindDay = 0;
  /** No draw (`MOOD`): the thinking is done on the player's own computer. */
  mindFree = false;
  learned: Record<string, Learned[]> = {};
  wonders: Wonder[] = [];
  /** What this action asked that only got small talk or a shrug (never saved): a player's own AI may do better, on his screen. */
  shrugged: Wonder[] = [];
  talks: Record<string, Turn[]> = {};
  spent: Record<string, number> = {};
  /** What people have been through in this world: memories, likings, arts taught (rules/kin.ts). */
  lives: Record<string, Life> = {};
  /** The public world (owner 2026-12-18): the box under the banyan is the 意見箱; elsewhere it is a 留言箱. */
  public = false;
  /** See SaveData.upgraded. */
  upgraded = false;
  /** Clans players made, by name. */
  readonly clans = new Map<string, Clan>();
  /** Searched tiles: tile key -> game time before which nothing more is found there. */
  readonly searched = new Map<string, number>();
  /** Tile key -> game time a dug tree or ore vein grows back (TileDef.regrow). */
  readonly regrow = new Map<string, number>();
  /** 立業: the homes of this world, by their owners (rules/home.ts). */
  readonly homes = new Map<string, Home>();
  /** Where those outside the gates live, found once, in the order of the records. */
  private readonly wildHomes = new Map<string, { x: number; y: number } | null>();

  constructor(seedText: string, gen?: number) {
    this.world = new World(seedText, gen);
    for (const n of C.npcs.list()) {
      const at = n.den ? null : this.homeOf(n);
      if (at) this.npcs.set(n.id, { id: n.id, x: at.x, y: at.y, m: npcMartial(n) });
    }
  }

  /** Where an NPC lives in this world, or null (worlds without a town have none). */
  homeOf(n: NpcDef): { x: number; y: number } | null {
    // people of a place this world does not have are simply not in it
    const places = this.world.places;
    if ("room" in n.home) return places.findRoom(n.home.room);
    if ("tile" in n.home) {
      // a building this world's town lacks (gen-2 towns have no 武館 / 茶館 / 城隍廟): wait where people start
      return places.findTile(n.home.tile) ?? places.spawnSpot();
    }
    let cx: number, cy: number;
    if ("near" in n.home) [cx, cy] = n.home.near;
    else {
      const gate = places.gateSpot(n.home.gate);
      if (!gate) return null;
      const [dx, dy] = DELTA[n.home.gate];
      cx = gate.x + dx * n.home.dist; cy = gate.y + dy * n.home.dist;
    }
    const known = this.wildHomes.get(n.id);
    if (known !== undefined) return known;
    // not beside one that attacks, nor one that attacks beside others: in some worlds 九尾狐 lived on 鹿蜀's own cell, and whoever
    // hunted the weaker one was bitten to death by the other (2026-12-22)
    const near = [...this.wildHomes].flatMap(([id, h]) => (h ? [{ ...h, gap: n.aggressive || C.npcs.get(id)?.aggressive ? WILD_APART : n.beast && !n.countsAs ? 2 : 0 }] : []));
    const apart = (x: number, y: number) => near.every((h) => Math.max(Math.abs(h.x - x), Math.abs(h.y - y)) >= h.gap);
    // nearest open ground in the untouched world, so the spot never depends on what players did
    let at: { x: number; y: number } | null = null, any: { x: number; y: number } | null = null;
    search: for (let r = 0; r < 12; r++) {
      for (let ox = -r; ox <= r; ox++) for (let oy = -r; oy <= r; oy++) {
        if (Math.max(Math.abs(ox), Math.abs(oy)) !== r) continue;
        const x = cx + ox, y = cy + oy;
        if (this.world.isTown(x, y) || !isWalkable(this.world.base(x, y))) continue;
        // (not a clearing nobody can get into)
        if (Object.values(DELTA).filter(([a, b]) => isWalkable(this.world.base(x + a, y + b))).length < 2) continue;
        any ??= { x, y };
        if (apart(x, y)) { at = { x, y }; break search; }
      }
    }
    this.wildHomes.set(n.id, at ?? any);
    return at ?? any;
  }

  /** Where somebody has just spoken, and until when the others there keep still (not saved: it is over in half a minute). */
  private quietTill = new Map<string, number>();
  private hush(at: { x: number; y: number }, line: string): void { this.quietTill.set(`${at.x},${at.y}`, this.time + HUSH + Math.ceil(line.length / HUSH_LETTERS)); }
  private hushed(at: { x: number; y: number }): boolean { const k = `${at.x},${at.y}`, t = this.quietTill.get(k); if (t === undefined) return false; if (this.time < t) return true; this.quietTill.delete(k); return false; }

  /** Living NPCs standing on a tile, with their records. */
  npcsAt(x: number, y: number): { s: NpcState; def: NpcDef }[] {
    const out: { s: NpcState; def: NpcDef }[] = [];
    for (const s of this.npcs.values()) {
      const def = C.npcs.get(s.id);
      if (def && !s.dead && s.x === x && s.y === y && this.about(def, s)) out.push({ s, def });
    }
    return out;
  }

  /** Is this NPC about at this hour (night-only people sleep by day, unless caught in a fight)? */
  private about(def: NpcDef, s: NpcState): boolean {
    if (def.mateOf) return !!s.ally;
    if (def.tale) return !!s.m?.fight || !!s.seat || [...this.players.values()].some((p) => p.martial?.trial?.npc === s.id);
    if (def.comes && ![...this.players.values()].some((p) => p.martial?.quests?.done[def.comes!])) return false;
    return def.night === undefined || def.night === clockAt(this.time).night || !!s.m?.fight || !!s.m?.faint; // (one of the night, struck down after dawn, was gone before the last blow)
  }

  /** A player or a living NPC, as a fighter. */
  fighter(id: string): Fighter | undefined {
    const p = this.players.get(id);
    if (p) {
      if (!p.character || !p.martial) return undefined;
      const w = p.martial.wield && p.inventory[p.martial.wield] ? C.items.get(p.martial.wield) : undefined;
      const gear = gearOf(p), road = nightGives(p.martial), pic = galleryGives(p.martial), seat = rideGives(p.martial);
      return withSigil(this, {
        id, name: p.name, x: p.x, y: p.y, m: p.martial, attrs: p.character.attrs, armor: gear.armor + road.armor + pic.armor,
        gives: { attack: gear.gives.attack + road.attack + pic.attack + seat.attack, dodge: gear.gives.dodge + road.dodge + pic.dodge + seat.dodge, parry: gear.gives.parry + road.parry + pic.parry }, leaves: w?.leaves ?? pic.leaves, player: true,
        against: joined(gear.against, pic.against), drinks: (gear.drinks ?? 0) + pic.drinks, shuns: pic.shuns.length ? [...(gear.shuns ?? []), ...pic.shuns] : gear.shuns, ...(p.martial.cultivator ? { tags: ["修士"] } : {}), ...(p.martial.trial?.kind === "melee" ? { mild: MELEE_MILD } : {}),
        weapon: w?.weapon ? { name: w.name, kind: w.weapon.kind, damage: w.weapon.damage } : undefined,
      });
    }
    const s = this.npcs.get(id);
    const def = s && C.npcs.get(s.id);
    if (!s || !def || s.dead || !this.about(def, s)) return undefined;
    s.m ??= this.martialOf(def);
    return withSigil(this, { id, name: s.as ?? def.name, x: s.x, y: s.y, m: s.m, attrs: npcAttrs(def), armor: 0, weapon: s.as ? s.arms : def.weapon, moves: def.moves, defend: def.defend, player: false, tags: def.tags, ...(s.seat ? { mild: MELEE_MILD } : {}) });
  }

  /** An NPC's strength: his record, grown by what he learnt here. */
  martialOf(def: NpcDef): Martial { return grownUp(this, def, npcMartial(def)); }

  /** Someone to fight on p's tile: an NPC by name, or another player by name. */
  /** (also used by rules/*) */
  findTarget(p: Player, word: string): Fighter | undefined {
    const n = this.findNpc(p, word);
    if (n) return this.fighter(n.s.id);
    const w = word.trim();
    for (const o of this.players.values()) {
      if (o.id !== p.id && o.character && !o.gone && !o.dream && o.x === p.x && o.y === p.y && (o.character.name === w || o.id === w)) return this.fighter(o.id);
    }
    return undefined;
  }

  /** (also used by rules/*) */
  rand(): number {
    return hash2(this.world.seed, this.time, this.rolls++, 7001);
  }

  /** The NPC called `word` on p's tile. */
  findNpc(p: { x: number; y: number }, word: string): { s: NpcState; def: NpcDef } | undefined {
    const here = this.npcsAt(p.x, p.y);
    const exact = here.find((n) => npcMatches(n.def, word));
    if (exact) return exact;
    // part of a name is enough when only one person here fits ("展" -> 展昭, "小二" -> 店小二),
    // and so are names people call each other ("昭哥", "展爺", "白五爺")
    for (const w of [word.trim(), bareName(word)]) {
      const some = w ? here.filter((n) => n.def.name.includes(w) || !!n.def.title?.includes(w)) : [];
      if (some.length === 1) return some[0];
    }
    const chars = [...bareName(word)];
    const share = here.filter((n) => chars.some((c) => n.def.name.includes(c)));
    return share.length === 1 ? share[0] : undefined;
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

  /** `name` if nobody else here has it; in the public world, where strangers meet, else the first free one with a number
   *  after it (test → test2; owner 2026-12-18); undefined when taken in any other world. */
  freeName(name: string, me?: Player): string | undefined {
    const taken = (n: string) => [...this.players.values()].some((o) => o !== me && o.character?.name === n);
    if (!taken(name)) return name;
    if (!this.public) return undefined;
    for (let i = 2; i < 1000; i++) {
      const tail = String(i), base = nameCut(name, NAME_MAX * 2 - tail.length);
      if (!taken(base + tail)) return base + tail;
    }
    return undefined;
  }

  /** Apply an action; successful ones are added to the journal with time `t`. */
  apply(a: Action, t = 0): Result {
    this.events = [];
    this.wonders = []; this.shrugged = [];
    this.rolls = 0;
    a = localizeAction(a);
    const r = this.rules(a);
    if (r.ok && a.type !== "tick" && a.type !== "presence" && a.type !== "restore") {
      const who = this.players.get(a.player);
      if (who) who.last = this.time;
    }
    if (r.ok && this.events.length) r.events = this.events;
    if (r.ok && a.type !== "utter" && a.type !== "minds") {
      const last = this.journal[this.journal.length - 1];
      // runs of heartbeats are kept as one entry, so idle time does not swell the journal
      if (a.type === "tick" && last?.a.type === "tick" && last.a.player === a.player) last.a.n = (last.a.n ?? 1) + (a.n ?? 1);
      else this.journal.push({ a: structuredClone(a), t });
    }
    this.events = [];
    return r;
  }

  /** (also used by rules/*) */
  emit(e: GameEvent): void { this.events.push(e); }

  /** Tell everyone else on p's tile. */
  /** (also used by rules/*) */
  room(p: Player, text: string): void { this.emit({ text, at: [p.x, p.y], not: [p.id] }); }

  private rules(a: Action): Result {
    const p = this.players.get(a.player);
    if (!p) return { ok: false, message: tr("未知玩家") };
    if (!soundAction(a)) return { ok: false, message: tr("做不到。") };
    // a direction must be one of ours (a guest's hand-made action could name constructor, __proto__…)
    if ("dir" in a && a.dir !== undefined && !own(DELTA, a.dir)) return { ok: false, message: tr("沒有這個方向。") };
    if (a.type === "tick") {
      const n = Math.floor(a.n ?? 1);
      if (!(n >= 1 && n <= TICK_MAX)) return { ok: false };
      for (let i = 0; i < n; i++) this.heartbeat();
      return { ok: true };
    }
    const mind = mindRules(this, a);
    if (mind) return mind;
    if (!p.character && a.type !== "create" && a.type !== "admit") return { ok: false, message: tr("請先建立角色") };
    const m = p.martial;
    if (m && !ALWAYS_OK.has(a.type)) {
      if (m.faint) return { ok: false, message: tr("你昏迷不醒，什麼都做不了。") };
      // whoever sets about something else gets up first; meditating is broken off only by saying so
      if (m.busy?.kind === "sleep" && WAKES.has(a.type)) { delete m.busy; this.emit({ to: p.id, text: tr("你揉揉眼睛，起了床。") }); }
      if (m.busy) return { ok: false, message: tr("你正在{0}，打 halt 可以停止。", busyName(m.busy.kind)) };
      if (m.journey) return { ok: false, message: tr("你正在路上，打 halt 可以{0}。", m.journey.how === "jiao" ? tr("下轎") : tr("下馬")) };
    }
    const kin = kinRules(this, p, a);
    if (kin) return kin;
    const dream = dreamRules(this, p, a);
    if (dream) return dream;
    if (a.type === "think") return thinkRules(this, p);
    const paint = galleryRules(this, p, a);
    if (paint) return paint;
    const night = nightRules(this, p, a);
    if (night) return night;
    const arena = lastRules(this, p, a) ?? meleeRules(this, p, a) ?? arenaRules(this, p, a);
    if (arena) return arena;
    const dare = dareRules(this, p, a);
    if (dare) return dare;
    switch (a.type) {
      case "restore": {
        // the newer copy of a member's own character wins; nobody else's state is touched
        if (p.character && p.character.name !== a.character.name) return { ok: false, message: tr("角色不符") };
        if ((p.last ?? -1) >= a.last) return { ok: false };
        for (const other of this.players.values()) {
          if (other !== p && other.character?.name === a.character.name) return { ok: false, message: tr("這個名字已經有人用了") };
        }
        p.character = structuredClone(a.character);
        p.name = a.character.name;
        p.inventory = {};
        const brought = { ...a.inventory };
        plainAgain(brought);
        for (const [id, n] of Object.entries(brought)) if (C.items.get(id) && n > 0) p.inventory[id] = Math.floor(n);
        p.martial = a.martial ? structuredClone(a.martial) : newMartial(p.character.attrs); booksNow(p.martial);
        delete p.martial.fight; delete p.martial.busy; delete p.martial.battle;
        if (Number.isFinite(a.x) && Number.isFinite(a.y) && canStep(p, this.world.get(a.x, a.y))) { p.x = Math.floor(a.x); p.y = Math.floor(a.y); }
        p.last = a.last;
        return { ok: true, message: tr("{0}帶著另一段經歷回來了。", p.name) };
      }
      case "admit": {
        if (p.character) return { ok: false, message: tr("角色已經存在") };
        if (this.public) return { ok: false, message: tr("公開世界只能建立新角色。") };
        const err = checkName(a.character.name);
        if (err) return { ok: false, message: err };
        const given = this.freeName(a.character.name, p);
        if (!given) return { ok: false, message: tr("這個名字已經有人用了") };
        p.character = structuredClone(a.character);
        const renamed = given !== a.character.name ? tr("「{0}」已經有人用了，你在這裡叫「{1}」。", a.character.name, given) + "\n" : "";
        p.character.name = given;
        p.name = given;
        p.inventory = {};
        const brought = { ...a.inventory };
        plainAgain(brought);
        for (const [id, n] of Object.entries(brought)) {
          if (C.items.get(id) && n > 0) p.inventory[id] = Math.min(IMPORT_CAP, Math.floor(n));
        }
        p.martial = a.martial ? structuredClone(a.martial) : newMartial(p.character.attrs); booksNow(p.martial);
        const mm = p.martial;
        delete mm.fight; delete mm.busy; delete mm.faint;
        mm.money = Math.min(IMPORT_MONEY_CAP, Math.max(0, Math.floor(mm.money)));
        mm.bank = 0;
        return { ok: true, message: renamed + tr("{0}帶著行裝，踏入這個世界。", p.name) };
      }
      case "create": {
        if (p.character) return { ok: false, message: tr("角色已經建立了") };
        const err = checkName(a.name) ?? (a.desc ? checkDesc(a.desc) : null);
        if (err) return { ok: false, message: err };
        if (!C.races.has(a.race)) return { ok: false, message: tr("沒有這個種族") };
        const gender = C.genders.get(a.gender);
        if (!gender) return { ok: false, message: tr("沒有這個性別") };
        const named = this.freeName(a.name.trim(), p);
        if (!named) return { ok: false, message: tr("這個名字已經有人用了") };
        const renamed = named !== a.name.trim() ? tr("「{0}」已經有人用了，你在這裡叫「{1}」。", a.name.trim(), named) + "\n" : "";
        p.character = {
          name: named, race: a.race, gender: gender.id,
          attrs: rollAttributes(a.roll >>> 0, a.race, !!a.total), desc: a.desc?.trim() ?? "",
        };
        p.character.destiny = drawDestiny(a.roll >>> 0, p.character.name);
        p.name = p.character.name;
        const brought = p.character.desc ? this.giveTraits(p.character) : "";
        p.martial = newMartial(p.character.attrs);
        if (brought) return { ok: true, message: renamed + tr("歡迎你，{0}。\n{1}", p.character.name, brought) };
        return { ok: true, message: renamed + tr("歡迎你，{0}。", p.character.name) };
      }
      case "retire": {
        if (a.confirm !== p.character!.name) return { ok: false, message: tr("要確認的話，請打 retire {0}", p.character!.name) };
        const name = p.character!.name;
        this.erase(p);
        return { ok: true, message: tr("{0}決定歸隱江湖，從此再也沒有人見過他。", name) };
      }
      case "dazuo": case "tuna": {
        const mm = m!;
        const what = a.type === "dazuo" ? tr("打坐") : tr("吐納");
        if (mm.fight) return { ok: false, message: tr("正在打鬥，怎麼{0}！", what) };
        if (effLevel(mm, "force") < 1) return { ok: false, message: tr("你還沒學過內功，{0}都是白費。先去學基本內功。", what) };
        const amount = Math.floor(a.amount);
        if (!(amount >= MEDITATE_MIN)) return { ok: false, message: tr("最少要用 {0} 點，例如 {1} 30。", MEDITATE_MIN, a.type) };
        const pool = a.type === "dazuo" ? mm.qi : mm.jing;
        if (amount >= pool.cur) return { ok: false, message: tr("你的{0}不夠。", a.type === "dazuo" ? tr("氣") : tr("精")) };
        pool.cur -= amount;
        mm.busy = { kind: a.type, left: amount };
        this.room(p, tr("{0}盤膝坐低，開始{1}。", p.name, what));
        return {
          ok: true,
          message: a.type === "dazuo" ? tr("你坐了下來，閉目運氣，將體內的氣慢慢化成內力……") : tr("你閉目調息，一呼一吸之間收攝精神……"),
        };
      }
      case "sleep": {
        const mm = m!, here = this.npcsAt(p.x, p.y).filter((n) => !n.s.m?.faint);
        if (mm.fight) return { ok: false, message: tr("正在打鬥，怎麼睡！") };
        // a story may be waiting for just this (黃粱一夢: a pillow and an inn)
        const waiting = () => actives(mm.quests).filter((x) => x.progress).length, was = waiting();
        this.secretCheck(p, tr("睡"));
        if (waiting() > was) return { ok: true, message: tr("你躺了下來，閉上眼睛……") };
        const bed = taleChoices(this, p).find((x) => x.c.bed);
        if (bed) return choose(this, p, bed.quest, bed.n);
        const home = here.find((n) => isPupil(mm, n.def.id)), inn = home ? undefined : here.find((n) => bedPrice(n.def) !== undefined);
        const own = !home && !inn ? homeBed(this, p.x, p.y) : undefined, out = !home && !inn && !own, cold = out ? noCamp(this, p) : undefined;
        if (cold) return { ok: false, message: cold };
        if (mm.jing.cur >= mm.jing.eff && mm.qi.cur >= mm.qi.max && mm.shen.cur >= mm.shen.eff) return { ok: false, message: tr("你精神正好，躺下也睡不著。") };
        const price = inn ? bedPrice(inn.def)! : 0;
        if (mm.money < price) return { ok: false, message: tr("住一晚要 {0}，你身上的錢不夠。", formatMoney(price)) };
        mm.money -= price;
        mm.busy = { kind: "sleep", left: home || own && own.lv > 1 ? HOME_SLEEP_TICKS : out ? C.items.get(bedroll(p) ?? "")?.bedroll ?? SLEEP_TICKS : SLEEP_TICKS };
        if (own) { this.room(p, tr("{0}找了張床鋪躺下，不一會兒就睡著了。", p.name)); return { ok: true, message: own.owner === p.id ? tr("你關上自己的門，躺在自己的床上。外面有什麼聲音，都不要緊了。") : tr("你在「{0}」借宿一晚。{1}的床，睡起來很踏實。", own.name, own.who) }; }
        const roof = out ? restAt(this, p.x, p.y) : undefined;
        if (roof) { this.room(p, tr("{0}靠著牆坐下，不一會兒就睡著了。", p.name)); return { ok: true, message: tr("你在{0}裡找了個避風的角落，把包袱枕在頭底下，睡了。這裡不收錢，也沒有人催你。", roof) }; }
        if (out) { this.room(p, tr("{0}在火邊鋪開睡袋，鑽了進去。", p.name)); return { ok: true, message: tr("你在火邊鋪開睡袋，鑽了進去。柴火劈啪響著，四周的聲音越來越遠……") }; }
        this.room(p, tr("{0}找了張床鋪躺下，不一會兒就睡著了。", p.name));
        return { ok: true, message: home ? tr("你在{0}這裡找了個角落躺下，一閉眼就睡著了。", home.def.name) : tr("你付了 {0}，要了一間房，倒頭就睡。", formatMoney(price)) };
      }
      case "halt": {
        const mm = m!;
        if (mm.journey) {
          const how = mm.journey.how;
          delete mm.journey;
          return { ok: true, message: how === "jiao" ? tr("你叫轎夫停下，走了出來。轎錢是不退的。") : tr("你勒住馬跳了下來，牽回車馬行。租金是不退的。") };
        }
        if (mm.busy) {
          const what = busyName(mm.busy.kind);
          if (mm.busy.kind === "sleep") { delete mm.busy; return { ok: true, message: tr("你揉揉眼睛，起了床。") }; }
          delete mm.busy;
          this.room(p, tr("{0}停止{1}，站了起來。", p.name, what));
          return { ok: true, message: tr("你停止{0}，還沒化完的都散了。", what) };
        }
        if (mm.fight) {
          const foe = this.fighter(mm.fight.target);
          if (mm.fight.kill && foe?.m.fight?.target === p.id && foe.m.fight.kill) return { ok: false, message: tr("{0}要取你性命，哪會讓你說停就停！", foe.name) };
          delete mm.fight;
          if (foe?.m.fight?.target === p.id) delete foe.m.fight;
          this.room(p, tr("{0}向後一跳，跳出戰圈。", p.name));
          return { ok: true, message: tr("你向後一跳，跳出戰圈。") };
        }
        return { ok: false, message: tr("你現在沒有在做什麼。") };
      }
      case "apprentice": {
        const n = this.findNpc(p, a.target);
        if (!n) return { ok: false, message: tr("這裡沒有這個人。") };
        return enroll(this, p, n.def);
      }
      case "learn": {
        const mm = m!;
        const n = this.findNpc(p, a.target);
        if (!n) return { ok: false, message: tr("這裡沒有這個人。") };
        const sk = C.skills.get(a.skill);
        if (!sk) return { ok: false, message: tr("沒有這門功夫。") };
        const teacherLv = n.def.skills?.[a.skill] ?? 0;
        const disciple = isPupil(mm, n.def.id);
        if (!teacherLv || !(disciple || (n.def.teachesAnyone && isBasic(a.skill)) || n.def.teaches?.includes(a.skill) || teachesAfter(n.def, mm, a.skill))) {
          return { ok: false, message: takesPupils(n.def) && !disciple && teacherLv ? tr("{0}說：「你又不是我徒弟，我為什麼要教你？」", n.def.name) : tr("{0}不會教你{1}。", n.def.name, sk.name) };
        }
        if (mm.fight) return { ok: false, message: tr("正在打鬥，還學什麼！") };
        const blocked = cannotLearn(mm, a.skill);
        if (blocked) return { ok: false, message: blocked };
        const times = Math.max(1, Math.min(REPEAT_MAX, Math.floor(a.times ?? 1)));
        if (spurned(this, n.def.id, p.id)) return { ok: false, message: tr("{0}轉過身去：「你做過什麼，自己清楚。要我教你？先拿點誠意來賠不是。」（送他幾樣東西，或替他辦事）", n.def.name) };
        // a friend's teaching goes down easier
        const cost = Math.max(1, Math.ceil(lessonCost(p.character!.attrs, mm.exp) * (feeling(this, n.def.id, p.id) === "+" ? 0.8 : 1)));
        let done = 0, up = false;
        let why = "";
        for (let i = 0; i < times; i++) {
          const lv = mm.skills[a.skill]?.lv ?? 0;
          if (lv >= teacherLv) { why = tr("你的{0}已經學得和{1}一樣好，他沒辦法再教你了。", sk.name, n.def.name); break; }
          if (!canRaise(lv, mm.exp)) { why = tr("你的實戰經驗不夠，再學也學不進去。（跟人比試、打野獸或做任務可以累積經驗）"); break; }
          if (mm.pot < lessonPot(lv, mm.exp)) { why = tr("你的潛能已經用完，要先去歷練一番才行。"); break; }
          if (mm.jing.cur < cost) { why = tr("你精神不夠，學不下去了。吃隻燒雞，或者到客店睡一覺，精神回得快。"); break; }
          mm.pot -= lessonPot(lv, mm.exp);
          mm.jing.cur -= cost;
          const r = improve(mm, a.skill, caughtUp(mealGain(mm, deeper(lv, lessonGain(p.character!.attrs)), p.character, a.skill), lv, mm.exp));
          done += 1;
          if (r.levelled) up = true;
          if (r.capped) { why = tr("你的實戰經驗不夠，再學也學不進去。（跟人比試、打野獸或做任務可以累積經驗）"); break; }
        }
        if (!done) return { ok: false, message: why };
        this.room(p, tr("{0}向{1}請教{2}。", p.name, n.def.name, sk.name));
        const lvNow = mm.skills[a.skill].lv;
        return {
          ok: true,
          message: tr("你向{0}請教了 {1} 次{2}，似乎有些心得。{3}{4}", n.def.name, done, sk.name, up ? tr("\n你的{0}進步了！（現在 {1} 級）", sk.name, lvNow) : "", why ? `\n${why}` : "") + graduate(mm, n.def),
        };
      }
      case "practice": {
        const mm = m!;
        const basic = a.skill;
        if (!isBasic(basic)) return { ok: false, message: tr("要練基本武功，例如 practice sword（練劍）。") };
        const sp = mm.enabled[basic];
        if (!sp) return { ok: false, message: tr("你還沒把任何特殊武功用在{0}上，先用 enable。", skillName(basic)) };
        if (basic === "force") return { ok: false, message: tr("內功要靠打坐吐納，不是這樣練。") };
        const kind = C.skills.get(basic)?.weapon;
        if (kind && C.items.get(mm.wield ?? "")?.weapon?.kind !== kind) return { ok: false, message: tr("練{0}要手上有合適的兵器。", skillName(basic)) };
        if (mm.fight) return { ok: false, message: tr("正在打鬥，還練什麼！") };
        const times = Math.max(1, Math.min(REPEAT_MAX, Math.floor(a.times ?? 1)));
        let done = 0, up = false, why = ""; const yard = homeHas(this, p.x, p.y, "chang");
        for (let i = 0; i < times; i++) {
          const lv = mm.skills[sp]?.lv ?? 0;
          if (lv >= (mm.skills[basic]?.lv ?? 0)) { why = tr("你的{0}火候不夠，{1}練不上去。（先向師父多學{0}）", skillName(basic), skillName(sp)); break; }
          if (!canRaise(lv, mm.exp)) { why = tr("你的實戰經驗不夠，再練都沒有進展。（跟人比試、打野獸或做任務可以累積經驗）"); break; }
          if (mm.qi.cur <= PRACTICE_QI || mm.jing.cur < PRACTICE_JING) { why = tr("你已經累得氣喘吁吁，先休息一下吧。"); break; }
          mm.qi.cur -= PRACTICE_QI;
          mm.jing.cur -= PRACTICE_JING;
          const base = caughtUp(mealGain(mm, deeper(lv, practiceGain(p.character!.attrs, mm.skills[basic]?.lv ?? 0), 0.4), p.character, sp), lv, mm.exp), r = improve(mm, sp, yard ? Math.max(base + 1, Math.floor(base * (100 + YARD_MORE) / 100)) : base);
          done += 1;
          if (r.levelled) up = true;
          if (r.capped) { why = tr("你的實戰經驗不夠，再練都沒有進展。（跟人比試、打野獸或做任務可以累積經驗）"); break; }
        }
        if (!done) return { ok: false, message: why };
        this.room(p, tr("{0}在那裡練習{1}。", p.name, skillName(sp)));
        return {
          ok: true,
          message: tr("你練了 {0} 次{1}。{2}{3}", done, skillName(sp), up ? tr("\n你的{0}進步了！（現在 {1} 級）", skillName(sp), mm.skills[sp].lv) : "", why ? `\n${why}` : ""),
        };
      }
      case "enable": {
        const mm = m!;
        if (a.basic === undefined && a.special) {
          const sp = C.skills.get(a.special);
          if (!sp?.basic?.length || sp.art) return { ok: false, message: tr("要說明是哪一種基本武功，例如 enable sword 南俠劍法。") };
          if (!mm.skills[a.special]?.lv) return { ok: false, message: tr("你還沒學會{0}。", sp.name) };
          for (const b of sp.basic) mm.enabled[b] = a.special;
          changed(this, p);
          return { ok: true, message: tr("你決定用{0}做{1}。", sp.name, sp.basic.map((b) => skillName(b)).join("、")) };
        }
        if (!a.basic || !isBasic(a.basic)) return { ok: false, message: tr("要說明是哪一種基本武功，例如 enable sword 南俠劍法。") };
        if (a.special === null) {
          delete mm.enabled[a.basic]; changed(this, p);
          return { ok: true, message: tr("你不再用特殊武功作為{0}。", skillName(a.basic)) };
        }
        const sp = C.skills.get(a.special);
        if (sp?.art) return { ok: false, message: tr("技藝不用激發，用的時候自然用得上。") };
        if (!sp?.basic?.includes(a.basic)) return { ok: false, message: tr("{0}不能當{1}用。", sp?.name ?? tr("這門武功"), skillName(a.basic)) };
        if (!mm.skills[a.special]?.lv) return { ok: false, message: tr("你還沒學會{0}。", sp.name) };
        mm.enabled[a.basic] = a.special; changed(this, p);
        return { ok: true, message: tr("你決定用{0}做{1}。", sp.name, skillName(a.basic)) };
      }
      case "presence": {
        if (!p.away === a.online) return { ok: true };
        if (a.online) {
          const was = p.gone;
          delete p.away; delete p.awaySince; delete p.gone;
          // a bout with one who was not there ends when he is
          if (p.stand) for (const f of this.foesOf(p.id)) delete f.m.fight;
          comeBack(p);
          this.room(p, was ? tr("{0}的身影慢慢浮現，又回到了這裡。", p.name) : tr("{0}回過神來，連線恢復了。", p.name));
          return { ok: true };
        }
        p.away = true;
        p.awaySince = this.time;
        // a fight cannot go on with someone who is not there
        for (const f of this.foesOf(p.id)) delete f.m.fight;
        if (m) { delete m.fight; delete m.busy; }
        this.room(p, tr("{0}的身影一動也不動，似乎神遊太虛去了。（斷線）", p.name));
        return { ok: true };
      }
      case "kill": case "fight": {
        const mm = m!;
        const foe = this.findTarget(p, a.target);
        if (!foe) return { ok: false, message: tr("這裡沒有這個人。") };
        if (foe.player && this.players.get(foe.id)?.away && !this.players.get(foe.id)!.stand) return { ok: false, message: tr("{0}斷線了，神遊太虛，不能和他動手。", foe.name) };
        const def = foe.player ? undefined : C.npcs.get(foe.id);
        if (foe.m.faint && a.type === "fight") return { ok: false, message: tr("{0}已經暈了。", foe.name) };
        // beasts know no friendly bouts: fighting one is a fight to the death
        const kill = a.type === "kill" || !!def?.beast;
        mm.fight = { target: foe.id, kill };
        if (mm.busy) delete mm.busy;
        if (!foe.m.fight) foe.m.fight = { target: p.id, kill };
        else if (kill && foe.m.fight.target === p.id) foe.m.fight.kill = true;
        if (foe.m.busy) { delete foe.m.busy; this.emit({ to: foe.id, text: tr("你被打斷，唯有停止運功！") }); }
        const line = kill ? tr("$N大喝一聲：「納命來！」向$n撲過去！") : tr("$N向$n拱一拱手：「請指教！」");
        this.fightText(this.fighter(p.id)!, foe, line);
        this.react("fight", p, { skip: foe.id });
        return { ok: true };
      }
      case "jiali": {
        const mm = m!;
        const max = Math.floor(effLevel(mm, "force") / 2);
        const n = Math.floor(a.amount);
        if (!(n >= 0)) return { ok: false, message: tr("用法：jiali <數>，0 是不加力。") };
        if (n > max) return { ok: false, message: max ? tr("你的內功最多只能加力 {0}。", max) : tr("你的內功火候不夠，加不了力。") };
        mm.jiali = n;
        return { ok: true, message: n ? tr("你決定每招加 {0} 點內力。", n) : tr("你不再加力。") };
      }
      case "exert": {
        const mm = m!;
        if (effLevel(mm, "force") < 1) return { ok: false, message: tr("你未學過內功。") };
        if (mm.neili < EXERT_COST) return { ok: false, message: tr("你的內力不夠。") };
        if (mm.qi.cur >= mm.qi.eff) return { ok: false, message: tr("你現在不用運氣調息。") };
        mm.neili -= EXERT_COST;
        mm.qi.cur = Math.min(mm.qi.eff, mm.qi.cur + EXERT_COST + effLevel(mm, "force"));
        this.room(p, tr("{0}深深吸了一口氣，臉色好了些。", p.name));
        return { ok: true, message: tr("你運起內功，深深吸了一口氣，精神好了些。") };
      }
      case "buy": {
        const mm = m!;
        const item = C.items.get(a.item);
        if (!item) return { ok: false, message: tr("沒有這樣東西。") };
        const shop = this.npcsAt(p.x, p.y).find((n) => n.def.sells?.includes(item.id) || n.def.hiddenSells?.includes(item.id) || (this.stock.get(n.s.id)?.[item.id] ?? 0) > 0);
        if (!shop) return { ok: false, message: tr("這裡沒有人賣{0}。", item.name) };
        const fromStock = !shop.def.sells?.includes(item.id) && !shop.def.hiddenSells?.includes(item.id);
        if (shop.s.m?.fight) return { ok: false, message: tr("{0}正在打鬥，沒空理你。", shop.def.name) };
        const n = Math.max(1, Math.min(fromStock ? this.stock.get(shop.s.id)![item.id] : IMPORT_CAP, Math.floor(a.count ?? 1)));
        const cost = shop.def.currency && !fromStock ? (item.price ?? 0) * n : priceTo(this, shop.def.id, p.id, item.price ?? 0, item.id) * n;
        if (!(cost > 0)) return { ok: false, message: tr("這樣東西不賣。") };
        const cur = shop.def.currency ? C.items.get(shop.def.currency) : undefined;
        if (cur && !fromStock) {
          // a 坊市 counts in 靈石, not in 文
          const stones = Math.ceil(cost / (cur.price ?? 1));
          if ((p.inventory[cur.id] ?? 0) < stones) return { ok: false, message: tr("{0}說：「{1}要 {2} 塊{3}，你的{3}不夠。」", shop.def.name, item.name, stones, cur.name) };
          p.inventory[cur.id] -= stones;
          if (p.inventory[cur.id] <= 0) delete p.inventory[cur.id];
          p.inventory[item.id] = (p.inventory[item.id] ?? 0) + n;
          this.room(p, tr("{0}向{1}買了{2}。", p.name, shop.def.name, item.name));
          return { ok: true, message: tr("你用 {0} 塊{1}向{2}買了 {3} 件{4}。", stones, cur.name, shop.def.name, n, item.name) };
        }
        if (mm.money < cost) return { ok: false, message: tr("{0}說：「{1}要{2}，你的錢不夠喔。」", shop.def.name, item.name, formatMoney(cost)) };
        mm.money -= cost;
        p.inventory[item.id] = (p.inventory[item.id] ?? 0) + n;
        if (fromStock) {
          const st = this.stock.get(shop.s.id)!;
          st[item.id] -= n;
          if (st[item.id] <= 0) delete st[item.id];
        }
        this.room(p, tr("{0}向{1}買了{2}。", p.name, shop.def.name, item.name));
        return { ok: true, message: tr("你用{0}向{1}買了 {2} 件{3}。", formatMoney(cost), shop.def.name, n, item.name) };
      }
      case "sell": {
        const mm = m!;
        const item = C.items.get(a.item);
        if (!item) return { ok: false, message: tr("沒有這樣東西。") };
        const have = p.inventory[item.id] ?? 0;
        if (!have) return { ok: false, message: tr("你身上沒有{0}。", item.name) };
        if (item.wild) { const who = this.npcsAt(p.x, p.y).filter((x) => takesStuff(x.def, item.id)).sort((x, y) => +!!marketOf(y.def.id) - +!!marketOf(x.def.id))[0]; return who ? sellStuff(this, p, who.def, item.id, a.count ?? 1) : { ok: false, message: tr("這裡沒有人收{0}。藥鋪收藥材，客店收吃的，鐵匠鋪和當舖收別的，行商的人什麼都收。", item.name) }; }
        const shops = this.npcsAt(p.x, p.y).filter((x) => x.def.buys);
        const shop = shops.find((x) => x.def.pawn) ?? shops[0];
        if (!shop) return { ok: false, message: tr("這裡沒有人收貨。") };
        if (p.keep?.includes(item.id)) return { ok: false, message: tr("你決定保留{0}，不賣。（unkeep 取消）", item.name) };
        const each = forHim(this, mm, shop.def.id, (item.price ?? 0) * (shop.def.pawn ? PAWN_RATE : 0.5), false);
        if (!each) return { ok: false, message: tr("{0}說：「{1}？這種東西一文錢都不值。」", shop.def.name, item.name) };
        const n = Math.max(1, Math.min(have, Math.floor(a.count ?? 1)));
        take(p, item.id, n);
        mm.money += each * n;
        if (shop.def.pawn) {
          const st = this.stock.get(shop.s.id) ?? {};
          st[item.id] = Math.min(STOCK_MAX, (st[item.id] ?? 0) + n);
          this.stock.set(shop.s.id, st);
        }
        this.room(p, tr("{0}把一些{1}賣給了{2}。", p.name, item.name, shop.def.name));
        return { ok: true, message: tr("你把 {0} 件{1}賣給了{2}，得到{3}。", n, item.name, shop.def.name, formatMoney(each * n)) };
      }
      case "deposit": case "withdraw": {
        const mm = m!;
        const bank = this.npcsAt(p.x, p.y).find((x) => x.def.bank);
        if (!bank) return { ok: false, message: tr("要到錢莊才行。") };
        const from = a.type === "deposit" ? "money" : "bank";
        const to = a.type === "deposit" ? "bank" : "money";
        const amount = a.amount === "all" ? mm[from] : Math.floor(a.amount);
        if (!(amount > 0)) return { ok: false, message: a.type === "deposit" ? tr("你身上沒有錢可以存。") : tr("你在錢莊沒有存款。") };
        if (amount > mm[from]) return { ok: false, message: a.type === "deposit" ? tr("你身上沒有這麼多錢。") : tr("你在錢莊沒有這麼多存款。") };
        mm[from] -= amount;
        mm[to] += amount;
        return { ok: true, message: tr("{0}{1}{2}{3}。你現在存了{4}。", bank.def.name, a.type === "deposit" ? tr("收下") : tr("點了"), formatMoney(amount), a.type === "deposit" ? tr("，記在賬簿上") : tr("給你"), formatMoney(mm.bank)) };
      }
      case "wield": case "wear": {
        const mm = m!;
        const item = C.items.get(a.item);
        if (!item || !p.inventory[item.id]) return { ok: false, message: tr("你身上沒有這樣東西。") };
        if (a.type === "wield") {
          if (!item.weapon) return { ok: false, message: tr("{0}不是兵器。", item.name) };
          mm.wield = item.id; changed(this, p);
          this.room(p, tr("{0}拿出一把{1}握在手中。", p.name, item.name));
          return { ok: true, message: tr("你拿出{0}握在手中。", item.name) };
        }
        if (item.armor === undefined) return { ok: false, message: tr("{0}不能穿。", item.name) };
        putOn(mm, item);
        this.room(p, tr("{0}穿上{1}。", p.name, item.name));
        return { ok: true, message: tr("你穿上{0}。", item.name) };
      }
      case "unwield": case "remove": {
        const mm = m!;
        const on = wornIds(mm);
        const id = a.type === "unwield" ? mm.wield : a.item ? on.find((x) => x === a.item) : on[0];
        if (!id) return { ok: false, message: a.type === "unwield" ? tr("你手上沒有拿著兵器。") : tr("你沒有穿著護甲。") };
        if (a.type === "unwield") { delete mm.wield; changed(this, p); } else takeOff(mm, id);
        return { ok: true, message: tr("你{0}{1}。", a.type === "unwield" ? tr("收起") : tr("脫下"), C.items.get(id)?.name ?? id) };
      }
      case "eat": {
        const mm = m!;
        const item = C.items.get(a.item);
        if (!item || !p.inventory[item.id]) return { ok: false, message: tr("你身上沒有這樣東西。") };
        if (item.liquid) return drinkFrom(this, p, item.id);
        const f = item.food;
        if (!f) return { ok: false, message: tr("{0}不能吃。", item.name) };
        if (f.cure && mm.conditions?.[f.cure]) { delete mm.conditions[f.cure]; this.emit({ to: p.id, text: C.conditions.get(f.cure)?.end ?? "" }); }
        if (f.condition) catchCondition(mm, f.condition.id, (mm.conditions?.[f.condition.id] ?? 0) + f.condition.ticks);
        if (mm.fight && !f.heal && !f.cure) return { ok: false, message: tr("正在打鬥，還有心情吃東西？") };
        if (f.heal) for (const id of Object.keys(mm.conditions ?? {})) if (C.conditions.get(id)?.wound) { delete mm.conditions![id]; this.emit({ to: p.id, text: C.conditions.get(id)!.end }); }
        if (f.heal) mm.qi.eff = Math.min(mm.qi.max, mm.qi.eff + f.heal);
        if (f.qi) mm.qi.cur = Math.min(mm.qi.eff, mm.qi.cur + f.qi);
        if (f.jing) mm.jing.cur = Math.min(mm.jing.eff, mm.jing.cur + f.jing);
        take(p, item.id, 1);
        const meal = f.meal ? startMeal(mm, f.meal) : "";
        this.room(p, tr("{0}{1}{2}。", p.name, f.heal ? tr("敷了些") : tr("吃了些"), item.name));
        return { ok: true, message: (f.heal ? tr("你把{0}敷在傷口上，覺得好多了。", item.name) : tr("你吃了{0}，精神都回來了。", item.name)) + meal };
      }
      case "quest": {
        const n = this.findNpc(p, a.target);
        if (!n) return { ok: false, message: tr("這裡沒有這個人。") };
        return this.offerQuest(p, n.def);
      }
      case "report": {
        const log = m!.quests;
        const all = actives(log).filter((x) => C.quests.has(x.id));
        if (!log || !all.length) { if (log) { delete log.active; delete log.list; } return { ok: false, message: tr("你手上沒有任務。") }; }
        const here = this.npcsAt(p.x, p.y);
        const giverOf = (x: ActiveQuest) => { const q = C.quests.get(x.id)!; return here.find((n) => n.def.id === closerOf(q) && (!a.target || npcMatches(n.def, a.target) || n.def.name.includes(a.target))); };
        const mine = all.filter((x) => giverOf(x));
        if (!mine.length) return { ok: false, message: tr("要找{0}交差。", [...new Set(all.map((x) => C.npcs.get(closerOf(C.quests.get(x.id)!))?.name ?? tr("交任務的人")))].join(tr("或"))) };
        const act = mine.find((x) => this.questReady(p, x)) ?? mine[0];
        const q = asEnded(C.quests.get(act.id)!, act);
        const giver = giverOf(act)!;
        const g = q.goal;
        if ("kill" in g && act.progress < g.kill.count) return { ok: false, message: say(giver.def, tr("「還沒搞定喔：{0}。」", this.goalOf(q, act.progress, m))) };
        if ("skill" in g && (m!.skills[g.skill.id]?.lv ?? 0) < g.skill.level) return { ok: false, message: say(giver.def, tr("「還沒搞定喔：{0}。」", this.goalOf(q, 0, m))) };
        if (("secret" in g || "tale" in g) && act.progress < 1) return { ok: false, message: say(giver.def, tr("「事情還沒辦成。」")) };
        if ("siege" in g && act.progress < 1) return { ok: false, message: say(giver.def, tr("「{0}還沒攻下來！」", g.siege.name)) };
        if ("visit" in g && act.progress < 1) return { ok: false, message: say(giver.def, tr("「你還沒去過{0}！」", g.visit.name)) };
        if ("bring" in g) {
          if (amountOf(p.inventory, g.bring.item) < g.bring.count) return { ok: false, message: say(giver.def, tr("「我要{0}件{1}，你帶夠了沒？」", g.bring.count, C.items.get(g.bring.item)?.name ?? g.bring.item)) };
          takeAny(p, g.bring.item, g.bring.count);
        }
        const mm = m!;
        if (act.again) {
          const got = taleOver(this, p, q, act.ending ?? "", true);
          dropActive(log, q.id);
          for (const id of [q.takes, q.gives?.id]) if (id && p.inventory[id]) take(p, id, id === q.gives?.id ? Math.min(q.gives.count, p.inventory[id]) : p.inventory[id]);
          this.room(p, tr("{0}向{1}交了差。", p.name, giver.def.name));
          return { ok: true, message: tr("{0}\n舊事「{1}」又走了一遍，得到{2}。", say(giver.def, q.done), q.name, got.map((id) => C.items.get(id)!.name).join(tr("、"))) };
        }
        const r = { ...q.reward, ...(q.repeat ? {} : grown(q.reward, mm.exp)) }, hard = (act.dare ? DARE_PAY[act.dare] : 1) * (act.wise && !act.helped ? WISE_PAY : 1);
        if (r.exp) r.exp = Math.round(r.exp * hard);
        if (r.pot) r.pot = Math.round(r.pot * hard);
        const got: string[] = [];
        if (r.exp && ("kill" in g || "siege" in g)) got.push(tr("{0} 點經驗", earnExp(mm, r.exp)));
        else if (r.exp) {
          const { now, later } = earnQuiet(mm, r.exp);
          got.push(tr("{0} 點經驗", now));
          if (later) got.push(tr("{0} 點心得（日後打鬥時慢慢化成經驗）", later));
        }
        if (r.pot) {
          // all of it for a thing done once; for what can be done again, what there is room for, and that is what is told
          const more = Math.floor(q.repeat ? gainPot(mm, r.pot) : (mm.pot += r.pot, r.pot));
          got.push(tr("{0} 點潛能", more) + (more < r.pot ? tr("（潛能滿了，先拿去學武功）") : ""));
        }
        if (r.money) { mm.money += r.money; got.push(formatMoney(r.money)); }
        for (const it of r.items ?? []) if (C.items.has(it.id)) { p.inventory[it.id] = (p.inventory[it.id] ?? 0) + it.count; got.push(tr("{0} × {1}", C.items.get(it.id)!.name, it.count)); }
        if (r.item && C.items.has(r.item.id)) { p.inventory[r.item.id] = (p.inventory[r.item.id] ?? 0) + r.item.count; got.push(tr("{0}件{1}", r.item.count, C.items.get(r.item.id)!.name)); }
        if (r.degree) {
          const d = C.degrees.get(r.degree);
          if (d && !holdsDegree(mm, d.id)) { (mm.degrees ??= {})[d.track] = d.id; got.push(tr("功名：{0}", tr(d.name))); }
        }
        if (r.strip && mm.degrees?.[r.strip]) { delete mm.degrees[r.strip]; got.push(tr("革去{0}功名", tr(r.strip))); }
        if (r.virtue) { mm.virtue = (mm.virtue ?? 0) + r.virtue; got.push(r.virtue > 0 ? tr("{0} 點正氣", r.virtue) : tr("{0} 點邪氣", -r.virtue)); }
        if (r.taint) mm.taint = (mm.taint ?? 0) + r.taint;
        if (r.throne && !mm.throne) { takeThrone(mm, r.throne); got.push(tr("登基為帝")); }
        if ((mm.taint ?? 0) >= TAINT_IMPEACH && mm.degrees && Object.keys(mm.degrees).some((t) => C.degrees.list().some((d) => d.track === t && d.pay))) {
          // the 御史 has your posts (those that pay), and half of what you carry as a fine
          for (const t of Object.keys(mm.degrees)) if (C.degrees.list().some((d) => d.track === t && d.pay)) delete mm.degrees[t];
          mm.taint = 0;
          mm.money = Math.floor(mm.money / 2);
          got.push(tr("……不料御史參了你一本，說你貪贓枉法：革去官職，家產罰沒一半"));
        }
        if (r.atlas && !mm.atlas) { mm.atlas = true; got.push(tr("江湖全圖（按「地圖」→「江湖全圖」攤開來看）")); }
        if (r.cultivator && !mm.cultivator) { mm.cultivator = true; mm.realm = 0; got.push(tr("仙緣（從此踏上修道之路，境界：{0}）", tr(C.realms.list()[0]?.name ?? ""))); this.emit({ to: p.id, text: tr("（往後怎麼修，看「指引」裡的「修行」：下一個境界要什麼、去哪裡找，都寫在那裡。）") }); }
        got.push(...darePrize(this, p, q, act.dare));
        const ended = actives(log).find((x) => x.id === q.id)?.ending;
        if (ended) (log.ends ??= {})[q.id] = ended;
        if (r.item) keepStory(mm, r.item.id);
        const note = log.done[q.id] ? undefined : noteOf(q.id);
        if (note) this.emit({ to: p.id, text: tr("（《長生錄》{0}：{1}）", note.volume, note.line) });
        // what one had wanted to ask him, and his answer (data/worthit.ts): before he turns away, and once
        const asked = note && WORTH[q.id];
        log.done[q.id] = (log.done[q.id] ?? 0) + 1;
        if (note) { const n = mainCount(p, note.id); if (n) this.emit({ to: p.id, text: n }); }
        remember(this, q.giver, p, "errand", q.id);
        if ("tale" in g) taleOver(this, p, q, act.ending ?? "", false); else findPiece(this, p, q.repeat ? 0.08 : 0.4, { near: nearQuest(q) });
        dropActive(log, q.id);
        if (q.takes && p.inventory[q.takes]) take(p, q.takes, p.inventory[q.takes]);
        // what was handed over for the errand goes back (the letter delivered, the pillow returned)
        if (q.gives && p.inventory[q.gives.id]) take(p, q.gives.id, Math.min(q.gives.count, p.inventory[q.gives.id]));
        const lost = this.closeOpposed(p, q);
        this.room(p, tr("{0}向{1}交了差。", p.name, giver.def.name));
        return { ok: true, message: (asked ? tr("你問：「{0}」\n{1}：「{2}」", tr(asked.ask), giver.def.name, tr(asked.says)) + "\n\n" : "") + tr("{0}\n你完成了任務「{1}」，得到{2}。", say(giver.def, q.done), q.name, got.join("、") || tr("一聲多謝"))
          + (lost.length ? tr("\n（從此再也辦不成：{0}）", lost.join("、")) : "") };
      }
      case "choose": return choose(this, p, a.id, a.n);
      case "giveup": {
        const log = m!.quests;
        const all = actives(log);
        if (!log || !all.length) return { ok: false, message: tr("你手上沒有任務。") };
        const name = (a.target ?? "").trim();
        const pick = name ? all.filter((x) => (C.quests.get(x.id)?.name ?? x.id).includes(name)) : all;
        if (pick.length !== 1) return { ok: false, message: tr("要放棄哪一個？{0}", all.map((x) => `「${C.quests.get(x.id)?.name ?? x.id}」`).join("")) };
        const q = C.quests.get(pick[0].id);
        dropActive(log, pick[0].id);
        if (q?.gives && p.inventory[q.gives.id]) take(p, q.gives.id, Math.min(q.gives.count, p.inventory[q.gives.id]));
        return { ok: true, message: tr("你放棄了任務「{0}」。", q?.name ?? "？") };
      }
      case "say": case "emote": {
        const text = oneLine(a.text, SAY_MAX);
        if (!text) return { ok: false, message: a.type === "say" ? tr("你想說什麼？") : tr("你想做什麼動作？") };
        if (a.type === "say") {
          this.emit({ text: tr("{0}說：「{1}」", p.name, text), at: [p.x, p.y], not: [p.id], channel: "say", from: p.id });
          const did = this.react("say", p, { text });
          // said to someone by name, and no one had an answer ready
          const to = this.minds ? this.npcsAt(p.x, p.y).find((n) => !n.def.beast && calls(text, n.def)) : undefined;
          if (to && !did.size) wonder(this, p, to.s, to.def, `ask:${gist(calledOff(text, to.def))}`, text);
          this.secretCheck(p, text);
          taleSay(this, p, text);
        sagaAct(this, p, text);
          return { ok: true, message: tr("你說：「{0}」", text) };
        }
        this.room(p, `${p.name}${text}`);
        this.react("emote", p, { text });
        this.secretCheck(p, text);
        sagaAct(this, p, text);
        return { ok: true, message: tr("你{0}", text) };
      }
      case "social": {
        const so = C.socials.get(a.social);
        if (!so) return { ok: false, message: tr("沒有這個動作。") };
        let target: { id: string; name: string } | undefined;
        if (a.target) {
          const n = this.findNpc(p, a.target);
          const o = n ? undefined : [...this.players.values()].find((x) => x.id !== p.id && x.character && x.x === p.x && x.y === p.y
            && (x.character.name === a.target || x.character.name.includes(bareName(a.target!))));
          target = n ? { id: n.s.id, name: n.def.name } : o ? { id: o.id, name: o.name } : undefined;
          if (!target) return { ok: false, message: tr("這裡沒有「{0}」這個人。", a.target) };
        }
        const line = (who: string, them: string) => (target ? so.to : so.alone).replace(/\$P/g, who).replace(/\$T/g, them);
        if (target && this.players.has(target.id)) this.emit({ to: target.id, text: asYou(target ? so.to : so.alone, "$T").replace(/\$P/g, p.name) });
        this.emit({ at: [p.x, p.y], not: [p.id, ...(target ? [target.id] : [])], text: line(p.name, target?.name ?? "") });
        // reactions see the gesture's words, so 拱手 to anyone gets a bow back
        const did = this.react("emote", p, { text: `${so.words.join(" ")} ${target?.name ?? ""}` });
        const to = target && this.npcs.get(target.id), toDef = to && C.npcs.get(to.id);
        if (to && toDef && !did.has(to.id)) wonder(this, p, to, toDef, `social:${so.id}`, so.to.replace(/\$P/g, "玩家").replace(/\$T/g, toDef.name));
        return { ok: true, message: asYou(target ? so.to : so.alone, "$P").replace(/\$T/g, target?.name ?? "") };
      }
      case "describe": {
        const err = checkDesc(a.text);
        if (err) return { ok: false, message: err };
        p.character!.desc = a.text.trim();
        if (p.character!.traits === undefined && p.character!.desc) {
          const before = p.martial ? baseMax(p.character!.attrs) : null;
          const brought = this.giveTraits(p.character!);
          if (before && p.martial) {
            // the new attributes raise the pools they feed
            const after = baseMax(p.character!.attrs);
            for (const k of ["jing", "qi", "shen"] as const) {
              const d = after[k] - before[k];
              p.martial[k].max += d; p.martial[k].eff += d; p.martial[k].cur += d;
            }
          }
          return { ok: true, message: `Ok。\n${brought}` };
        }
        return { ok: true, message: "Ok。" };
      }
      case "scene": {
        const k = key(p.x, p.y);
        if (!SCENE_TILES.includes(this.world.get(p.x, p.y))) {
          return { ok: false, message: tr("要站在自己鋪的木地板上才能建立場景。") };
        }
        const scene = this.scenes.get(k) ?? { owner: p.id, name: "", desc: "", details: {} };
        if (scene.owner && scene.owner !== p.id) return { ok: false, message: tr("這裡不是你的地方。") };
        scene.owner = p.id;
        if (a.field === "undetail") {
          if (!a.key || !(a.key in scene.details)) return { ok: false, message: tr("沒有這個細節。") };
          delete scene.details[a.key];
        } else {
          const err = checkSceneText(a.field, a.text) ?? (a.field === "detail" && !a.key?.trim() ? tr("要說明是什麼細節。") : null);
          if (err) return { ok: false, message: err };
          if (a.field === "detail") {
            const dk = a.key!.trim();
            if (!(dk in scene.details) && Object.keys(scene.details).length >= DETAILS_MAX) {
              return { ok: false, message: tr("每個場景最多 {0} 樣細節。", DETAILS_MAX) };
            }
            scene.details[dk] = a.text.trim();
          } else scene[a.field] = a.text.trim();
        }
        this.scenes.set(k, scene);
        return { ok: true, message: "Ok。" };
      }
      case "move": {
        const dir = m ? stagger(this, m, a.dir) : a.dir;
        if (dir !== a.dir) this.emit({ to: p.id, text: tr("你醉醺醺地走錯了路……") });
        const [dx, dy] = DELTA[dir];
        const nx = p.x + dx, ny = p.y + dy;
        const into = this.world.get(nx, ny);
        if (!canStep(p, into)) return { ok: false };
        if (brokenAt(this, nx, ny)) return { ok: false, message: tr("這裡的板已經斷了，看得見底下的水。") };
        if (m && !isWalkable(into) && !wades(m)) {
          // swimming: costs 氣 and trains the art
          const sw = swimSkill(m)!;
          m.qi.cur -= SWIM_QI;
          for (const note of useArt(m, sw, 1, p.character)) this.emit({ to: p.id, text: note });
        }
        // in the wild people block each other; town rooms and somebody's home hold any number, and whoever has gone from the game is in nobody's way (three browsers in one world, 2026-12-31: a guest in the house kept its owner out)
        if (!this.world.isTown(nx, ny) && !homeAt(this, nx, ny) && [...this.players.values()].some((o) => o.x === nx && o.y === ny && !o.away && !o.gone)) return { ok: false };
        const foes = this.foesOf(p.id);
        if (foes.length) {
          if (this.rand() >= FLEE_CHANCE) return { ok: false, message: tr("你想走，但是被{0}攔住了！", foes[0].name) };
          for (const f of foes) delete f.m.fight;
          delete m!.fight;
          this.room(p, tr("{0}見勢不妙，轉身就走！", p.name));
        }
        const [ox, oy] = [p.x, p.y];
        p.x = nx; p.y = ny;
        densWake(this);
        // a door into another place (圖中圖): you come out on its first cell
        const door = this.world.placeAt(nx, ny)?.to;
        const through = door ? this.world.places.doorTarget(door) : null;
        if (through) { p.x = through.x; p.y = through.y; } else { gustPush(this, p, [dx, dy]); plankStep(this, p, ox, oy); driftStep(this, p, ox, oy); }
        this.visited(p, true);
        // those following walk along (and those following them)
        const walked = new Set([p.id]);
        const queue = [{ leader: p, x: ox, y: oy }];
        while (queue.length) {
          const { leader, x, y } = queue.shift()!;
          for (const f of followersOf(this, leader, x, y)) {
            if (walked.has(f.id)) continue;
            walked.add(f.id);
            f.x = leader.x; f.y = leader.y;
            this.emit({ to: f.id, text: tr("你跟著{0}走。", leader.name) });
            this.visited(f, true);
            queue.push({ leader: f, x, y });
          }
        }
        for (const n of this.npcsAt(p.x, p.y)) {
          // one of the old books' peoples is noticed the first time, and again after a good while
          const seen = this.firstSight(p, n.def), k = `race:${p.id}`;
          if (seen && this.after(n.s, k, 1800)) { this.emit({ to: p.id, text: say(n.def, seen), hi: true }); }
          else {
            const known = Object.entries(n.def.after ?? {}).filter(([q]) => p.martial?.quests?.done[q]).at(-1)?.[1] ?? n.def.greet;
            // the same words again only after a while (newcomer's walk 2026-12-23: 王教頭 said his line four times in a minute)
            if (known && this.after(n.s, `hi:${p.id}${known === n.def.greet ? "" : "+"}`, 90)) this.emit({ to: p.id, text: say(n.def, known), hi: true });
          }
        }
        this.oweStory(p);
        greetAgain(this, p, this.react("enter", p));
        return { ok: true };
      }
      case "ask": {
        const n = this.findNpc(p, a.target);
        const off = n ? undefined : standIn(this, p, a.target);
        if (off) {
          const topic = a.topic.trim().slice(0, 60) || tr("近來可好");
          remember(this, off.id, p, "talk");
          this.room(p, tr("{0}和{1}說話：「{2}」", p.name, off.name, topic));
          const body = bodyOf(this, `@${off.id}`)!;
          if (!wonder(this, p, body, body.def, `ask:${gist(topic)}`, topic)) this.emit({ at: [p.x, p.y], text: tr("{0}朝{1}點點頭，沒有多說。", off.name, p.name) });
          return { ok: true, message: tr("你和{0}說話：「{1}」", off.name, topic) };
        }
        if (!n) return { ok: false, message: tr("這裡沒有這個人。") };
        if (n.def.beast) return { ok: false, message: tr("{0}望著你，當然什麼都沒說。", n.def.name) };
        sagaHeard(p, n.def.id);
        const topic = a.topic.trim().slice(0, 60);
        if ((QUEST_WORDS.includes(topic.toLowerCase()) || QUEST_WORDS.includes(localize(topic)))) return this.offerQuest(p, n.def);
        const hidden = this.topicQuest(p, n.def, topic);
        if (hidden) return hidden;
        const way = askWay(this, p, n.def, topic); if (way) { const told = say(n.def, way); this.room(p, tr("{0}向{1}打聽別人的功夫。", p.name, n.def.name)); return { ok: true, message: told }; }
        if (names(topic, tr("這裡的傳說")) || names(topic, "傳說")) { const told = askLore(this, p, n.def); if (told) { this.emit({ to: p.id, text: told, scene: true }); return { ok: true }; } }
        if (!topic) return { ok: true, message: tr("{0}\n（可以問：{1}）", say(n.def, tr("「你想問些什麼？」")), npcTopics(n.def).join("、")) };
        // what would make him somebody else keeps its threshold (rules/level.ts, `wants`): say how much is wanted
        const beyond = this.least(C.quests.filter((x) => x.giver === n.def.id && !!x.askTopic && names(topic, x.askTopic) && !!wants(p, x) && this.questOpen(p, x)));
        // asked about someone he knows (rules/ties.ts); told once in a talk, after that it is a matter to talk on
        const about = npcAnswer(n.def, topic) === null ? answerAbout(n.def, topic, this.minds) : null;
        const known = npcAnswer(n.def, topic) ?? (this.asksOfRace(p, topic) ? this.firstSight(p, n.def) : undefined) ?? (about && turnsOf(this, n.s.id, p.id).some((x) => x.zh === about) ? null : about);
        if (known !== null) noteTurn(this, n.s.id, p.id, topic, known);
        const reply = say(n.def, known ?? tr("「這件事……我不是很清楚。」")) + (beyond ? wantsLine(beyond) : "");
        if (REMEMBER_WORDS.test(topic) && !beyond && known === null) {
          this.room(p, tr("{0}向{1}打聽「{2}」。", p.name, n.def.name, topic));
          if (!wonder(this, p, n.s, n.def, `own:${gist(topic)}`, topic)) this.emit({ at: [p.x, p.y], text: remembers(this, n.def, p) });
          return { ok: true, message: tr("你向{0}打聽「{1}」。", n.def.name, topic) };
        }
        if (this.minds && !beyond && known === null) {
          this.room(p, tr("{0}向{1}打聽「{2}」。", p.name, n.def.name, topic));
          if (wonder(this, p, n.s, n.def, `ask:${gist(topic)}`, topic)) return { ok: true, message: tr("你向{0}打聽「{1}」。", n.def.name, topic) };
        }
        this.room(p, tr("{0}向{1}打聽「{2}」。\n{3}", p.name, n.def.name, topic, reply));
        return { ok: true, message: tr("你向{0}打聽「{1}」。\n{2}", n.def.name, topic, reply) };
      }
      case "dig": {
        if (!inReach(p, a.x, a.y)) return { ok: false, message: tr("太遠") };
        { const own = homeAt(this, a.x, a.y); if (own && own.owner !== p.id) return { ok: false, message: tr("這是{0}的地方，不能亂動。", own.who) }; }
        const tile = C.tiles.get(this.world.get(a.x, a.y));
        // places are kept as they were made, except a vein left there to be mined (`TileDef.mine`)
        if (this.world.isTown(a.x, a.y) && !(tile?.mine && this.world.base(a.x, a.y) === tile.id)) return { ok: false, message: tr("鎮上不可以亂挖。") };
        if (!tile || !tile.drop) return { ok: false, message: tr("{0}挖不動", tile?.name ?? tr("這格")) };
        if (tile.cultivator && !m?.cultivator) return { ok: false, message: tr("你敲了半天，這不過是一塊普通的石頭。") };
        const k = key(a.x, a.y);
        const hits = (this.damage.get(k) ?? 0) + 1;
        const cb = digSkill();
        const handy = !!m && !!cb && (m.skills[cb]?.lv ?? 0) >= DIG_HANDY;
        const need = Math.max(1, tile.hardness - (p.character!.attrs.str >= 17 ? 1 : 0) - (handy ? 1 : 0));
        if (hits < need) {
          this.damage.set(k, hits);
          return { ok: true, message: tr("你用力挖{0}……（{1}/{2}）", tile.name, hits, need) };
        }
        this.damage.delete(k);
        // trees and ore veins the world made grow back in time (only where nothing else was put since)
        if (tile.regrow && (this.world.base(a.x, a.y) === tile.id || homeAt(this, a.x, a.y)?.grown.includes(`${k}|${tile.id}`))) this.regrow.set(k, this.time + tile.regrow);
        this.world.set(a.x, a.y, DUG_TILE);
        this.scenes.delete(k);
        p.inventory[tile.drop] = (p.inventory[tile.drop] ?? 0) + 1;
        const learnt = m && cb ? improve(m, cb, 1).levelled : false;
        return { ok: true, message: tr("+1 {0}{1}", C.items.get(tile.drop)?.name ?? tile.drop, learnt ? tr("\n你的{0}進步了！（現在 {1} 級）", skillName(cb!), m!.skills[cb!].lv) : "") };
      }
      case "place": {
        if (!inReach(p, a.x, a.y)) return { ok: false, message: tr("太遠") };
        if (this.world.isTown(a.x, a.y)) return { ok: false, message: tr("鎮上不可以亂蓋東西。") };
        { const own = homeAt(this, a.x, a.y); if (own && own.owner !== p.id) return { ok: false, message: tr("這是{0}的地方，不能亂動。", own.who) }; if (own && (workAt(own, a.x, a.y) || folkAt(own, a.x, a.y) || own.x === a.x && own.y === a.y)) return { ok: false, message: tr("這格有東西") }; }
        const item = C.items.get(a.item);
        if (!item?.places) return { ok: false, message: tr("這樣東西放不了") };
        if ((p.inventory[a.item] ?? 0) < 1) return { ok: false, message: tr("不夠材料") };
        const here = this.world.get(a.x, a.y);
        if (!isWalkable(here)) return { ok: false, message: tr("這格有東西") };
        if (this.playerAt(a.x, a.y)) return { ok: false, message: tr("有人站在那裡") };
        this.world.set(a.x, a.y, item.places);
        this.scenes.delete(key(a.x, a.y));
        take(p, a.item, 1);
        return { ok: true };
      }
      case "craft": {
        const asked = C.recipes.find((x) => x.id === a.recipe), r = asked && !takeFor(p.inventory, asked.inputs) ? C.recipes.find((x) => x.output.item === asked.output.item && !!takeFor(p.inventory, x.inputs)) ?? asked : asked; // (two ways to one thing: the one he has the makings of)
        if (!r) return { ok: false, message: tr("沒有這個配方") };
        const skill = r.skill ?? digSkill();
        const need = r.level ?? 0;
        if (skill && need > 0) {
          const have = m ? artLevel(m, skill) : 0;
          if (have < need) {
            const teacher = C.npcs.find((d) => !!d.skills?.[skill] && (!!d.teaches?.includes(skill) || (!!d.teachesAnyone && isBasic(skill))));
            return { ok: false, message: tr("做{0}要{1} {2} 級，你現在只有 {3} 級。{4}", C.items.get(r.output.item)?.name, skillName(skill), need, have, teacher ? tr("可以找{0}學（learn {1} {2}），學了再多做。", teacher.name, teacher.name, skillName(skill)) : "") };
          }
        }
        const with_ = takeFor(p.inventory, r.inputs); if (!with_) return { ok: false, message: tr("不夠材料") };
        if (m?.fight) return { ok: false, message: tr("正在打鬥，做不了東西。") };
        if (r.fire && !stove(this, p.x, p.y)) return { ok: false, message: tr("這個要有火才做得成。在野外生一堆營火，或者到路上的歇腳處去做。") };
        for (const [item, n] of Object.entries(with_.take)) take(p, item, n);
        const made = m && skill && r.output.count === 1 ? forged(r.output.item, artLevel(m, skill) - need + with_.fine * 8 + (homeHas(this, p.x, p.y, "fang") ? SHOP_FINE : 0), this.rand()) : r.output.item;
        p.inventory[made] = (p.inventory[made] ?? 0) + r.output.count;
        // making things trains the craft, as practice trains 武功 (useArt: the trade cannot pass its basic)
        const notes = m && skill ? useArt(m, skill, 2 + Math.floor(need / 3), p.character) : [];
        if (m && need >= CRAFT_EXP_LEVEL) m.exp += 1;
        return { ok: true, message: `+${r.output.count} ${C.items.get(made)?.name}${notes.length ? `\n${notes.join("\n")}` : ""}` };
      }
    }
    return awayRules(this, p, a) ?? forageRules(this, p, a) ?? guestRules(this, p, a) ?? wayRules(this, p, a) ?? schoolRules(this, p, a) ?? itemRules(this, p, a) ?? gearRules(this, p, a) ?? bodyRules(this, p, a) ?? partyRules(this, p, a) ?? tradeRules(this, p, a) ?? sigilRules(this, p, a) ?? talkRules(this, p, a) ?? rogueRules(this, p, a) ?? societyRules(this, p, a) ?? xianRules(this, p, a) ?? armyRules(this, p, a) ?? cricketRules(this, p, a) ?? diceRules(this, p, a) ?? fishingRules(this, p, a) ?? travelRules(this, p, a) ?? allyRules(this, p, a) ?? beastRules(this, p, a) ?? campRules(this, p, a) ?? homeRules(this, p, a) ?? throneRules(this, p, a) ?? sagaRules(this, p, a) ?? recallRules(this, p, a) ?? { ok: false, message: tr("做不到。") };
  }

  /** One heartbeat: time, recovery, 打坐 / 吐納. Everything here must depend only on game state. */
  private heartbeat(): void {
    this.time += 1;
    if (this.fires.size) firesBurn(this);
    if (this.time % 50 === 0) densForget(this);
    densWake(this);
    this.rolls = 0; // each heartbeat rolls the same dice whether ticks came one by one or merged
    const c = clockAt(this.time);
    const news = c.shichen !== clockAt(this.time - 1).shichen ? shichenNews(c.shichen) : undefined;
    if (news) this.emit({ text: news });
    if (this.time % WEATHER_TICKS === 0) {
      const w = weatherAt(this.world.seed, this.time);
      if (w && w.id !== weatherAt(this.world.seed, this.time - 1)?.id) this.emit({ text: w.news });
    }
    this.regrowTiles();
    gustBeat(this);
    driftBeat(this);
    standBeat(this);
    if (this.time % 50 === 0) practiseAll(this);
    this.fadeAway();
    for (const pl of this.players.values()) if (actives(pl.martial?.quests).length) { this.questClock(pl); this.secretCheck(pl, undefined, true); }
    for (const pl of this.players.values()) if (pl.martial?.tribulation) tribulationTick(this, pl);
    for (const pl of this.players.values()) if (pl.martial?.army) armyTick(this, pl);
    for (const pl of this.players.values()) if (pl.martial?.journey) journeyTick(this, pl);
    for (const pl of this.players.values()) if (pl.martial?.ally) allyTick(this, pl);
    if (clockAt(this.time).day !== clockAt(this.time - 1).day) this.payDay();
    this.npcLife();
    for (const id of [...this.players.keys(), ...this.npcs.keys()]) {
      const f = this.fighter(id);
      if (!f) continue;
      if (f.m.stun && --f.m.stun <= 0) delete f.m.stun;
      if (f.m.pfCool && --f.m.pfCool <= 0) delete f.m.pfCool;
      if (f.m.ward && --f.m.ward <= 0) { delete f.m.ward; if (f.player) this.emit({ to: f.id, text: tr("身上的護身符化成了灰。") }); }
      if (f.m.berserk && --f.m.berserk <= 0) { delete f.m.berserk; if (f.player) this.emit({ to: f.id, text: tr("你冷靜了下來。") }); }
      if (f.m.hidden && --f.m.hidden <= 0) delete f.m.hidden;
      if (f.m.guise && --f.m.guise <= 0) delete f.m.guise;
      conditionTick(this, f);
    }
    dareStart(this);
    this.combatRound();
    dareTick(this);
    for (const pl of this.players.values()) { if (pl.dream) dreamBeat(this, pl); else arenaTick(this, pl); sigilFade(this, pl); }
    meleeTick(this);
    for (const pl of this.players.values()) rankTick(this, pl);
    this.wimpyRun();
    for (const n of this.npcs.values()) {
      const def = C.npcs.get(n.id);
      if (!def || n.dead || !this.about(def, n) || n.m?.fight || n.m?.faint) continue;
      if (![...this.players.values()].some((p) => p.character && !p.dream && p.x === n.x && p.y === n.y)) continue; // (small talk is not for one who only dreams that he is there)
      if (this.hushed(n)) continue;
      if (this.reactOne(n, def, "idle", undefined, {})) { this.hush(n, ""); continue; }
    }
    for (const n of this.npcs.values()) {
      const i = seedFromText(n.id);
      const def = C.npcs.get(n.id);
      if (n.dead || !def?.chat?.length || !this.about(def, n) || n.m?.fight || n.m?.faint || hash2(this.world.seed, this.time, i, 31) * NPC_CHAT_EVERY >= 1) continue;
      if (![...this.players.values()].some((p) => p.character && !p.dream && p.x === n.x && p.y === n.y)) continue; // (small talk is not for one who only dreams that he is there)
      if (this.hushed(n)) continue;
      // one time in five it is of someone he knows
      const other = hash2(this.world.seed, this.time, i, 33) < 0.2 ? letFall(def, hash2(this.world.seed, this.time, i, 34), this.npcsAt(n.x, n.y).map((x) => x.s.id)) : null;
      const line = other ?? def.chat[Math.floor(hash2(this.world.seed, this.time, i, 32) * def.chat.length)];
      this.emit({ at: [n.x, n.y], text: line });
      this.hush(n, line);
    }
    for (const p of this.players.values()) {
      const m = p.martial;
      if (!m || !p.character) continue;
      growPools(m);
      if (this.time % 5 === 0) for (const id of Object.keys(p.inventory)) if (p.inventory[id] > 0) keepStory(m, id);
      recover(m, p.character.attrs, this.time, hurtPools(m));
      const full = mealTick(m), dry = oilTick(m);
      if (dry) this.emit({ to: p.id, text: dry });
      if (full) this.emit({ to: p.id, text: full });
      if (m.busy?.kind === "sleep") { if (sleepStep(m)) this.emit({ to: p.id, text: tr("你一覺睡醒，伸了個懶腰，渾身是勁。") }); }
      else if (m.busy) {
        const kind = m.busy.kind;
        // the vessel follows 內功: with no special 內功 enabled yet, the basic counts in full (a beginner's 打坐 still grows)
        const force = Math.max(effLevel(m, "force"), skillLevel(m, "force"));
        const s = meditateStep(m, p.character.attrs, force);
        if (s.grew === "neili") this.emit({ to: p.id, text: tr("你只覺丹田一熱，內力又深厚了一分！") });
        if (s.grew === "shen") this.emit({ to: p.id, text: tr("你只覺靈台清明，神又充沛了一分！") });
        if (s.capped) this.emit({ to: p.id, text: kind === "dazuo"
          ? tr("你的內力修為到了瓶頸：以你現在的內功，最大內力只能到 {0}。要先把內功練高（每高一級，上限多 10）。", neiliCap(force, m))
          : tr("你的神到了瓶頸，要先把內功練高才行。") });
        if (s.done) {
          this.emit({ to: p.id, text: kind === "dazuo" ? tr("你行功完畢，吸了一口氣，站了起來。") : tr("你吐納完畢，緩緩睜開眼。") });
          this.room(p, tr("{0}{1}完畢，站了起來。", p.name, kind === "dazuo" ? tr("打坐") : tr("吐納")));
        }
      }
    }
  }

  /** Fix a character's traits from its description, and add their bonus; returns what to tell the player. */
  private giveTraits(c: Character): string {
    const found = readTraits(c.desc);
    c.traits = found.traits;
    if (found.hidden) c.hidden = found.hidden;
    for (const [k, v] of Object.entries(traitBonus(c.traits))) c.attrs[k as keyof Character["attrs"]] += v ?? 0;
    const shown = c.traits.length ? tr("你的描述讓你帶有這些特質：{0}。", traitNames(c.traits)) : tr("你的描述沒有帶出什麼特別的特質。（特質只在第一次寫描述時決定）");
    return found.hidden ? `${shown}\n${tr("……你隱約覺得，自己身上還有些說不出的與眾不同。")}` : shown;
  }

  /** A quest's goal and progress, in words. */
  goalOf(q: QuestDef, progress: number, m?: Martial): string {
    if ("tale" in q.goal) return taleHint(q, actives(m?.quests).find((x) => x.id === q.id));
    return goalText(q, progress, (id) => C.items.get(id)?.name ?? id, (id) => C.npcs.get(id)?.name ?? id,
      (id) => ({ name: skillName(id), level: m?.skills[id]?.lv ?? 0 }));
  }

  /** True once in `ticks` for this key; old marks are swept out, so a busy world does not gather them. */
  private after(s: NpcState, key: string, ticks: number): boolean {
    const cool = (s.cool ??= {});
    if ((cool[key] ?? 0) > this.time) return false;
    if (Object.keys(cool).length > 60) for (const k of Object.keys(cool)) if (cool[k] <= this.time) delete cool[k];
    cool[key] = this.time + ticks;
    return true;
  }
  /** Stories done before their thing was put in (2026-12-23): the giver hands it over at the next visit, once. */
  private oweStory(p: Player): void {
    const m = p.martial, log = m?.quests;
    if (!m || !log) return;
    for (const n of this.npcsAt(p.x, p.y)) for (const q of C.quests.list()) {
      const it = q.giver === n.def.id && q.reward.item && log.done[q.id] ? C.items.get(q.reward.item.id) : undefined;
      if (!it?.story || m.keeps?.includes(it.id)) continue;
      keepStory(m, it.id);
      p.inventory[it.id] = (p.inventory[it.id] ?? 0) + 1;
      this.emit({ to: p.id, text: tr("{0}叫住你：「上回「{1}」那件事，還欠你一樣東西。」（得到{2}）", n.def.name, q.name, it.name), scene: true });
    }
  }
  /** What he has to say on seeing one of p's people (data/firstsight.ts). */
  firstSight(p: Player, def: NpcDef): string | undefined { return def.greets?.[p.character?.race ?? ""]; }
  private asksOfRace(p: Player, topic: string): boolean {
    const r = C.races.get(p.character?.race ?? "");
    return !!r && (said(topic, r.name) || /種族|身世|來歷|\brace\b|my people|your people/i.test(topic));
  }
  /** Can this world give this quest to p now? */
  /** What a player wrote, made safe to show. */
  ownWords(t: unknown, max: number): string { return oneLine(t, max); }
  /** A character is gone; `wholly`: nobody remembers there was one (rules/laststep.ts). */
  erase(p: Player, wholly = false): void {
    razeHome(this, p.id);
    delete p.character; delete p.martial; delete p.dream; p.inventory = {};
    for (const sc of this.scenes.values()) if (sc.owner === p.id) sc.owner = "";
    if (!wholly) return;
    for (const l of Object.values(this.lives)) { l.mem = l.mem.filter((x) => x.who !== p.id); delete l.likes[p.id]; }
    for (const n of this.npcs.values()) for (const k of Object.keys(n.once ?? {})) n.once![k] = n.once![k]!.filter((x) => x !== p.id);
  }
  questOpen(p: Player, q: QuestDef): boolean {
    const m = p.martial!;
    if (q.race && !q.race.includes(p.character?.race ?? "")) return false;
    if (q.destiny && !q.destiny.includes(p.character?.destiny ?? "")) return false;
    if (q.cultivator && !m.cultivator) return false;
    if (q.realm !== undefined && (!m.cultivator || (m.realm ?? 0) < q.realm)) return false;
    if (q.degree && !holdsDegree(m, q.degree)) return false;
    if (q.mortal && aloof(m)) return false;
    if (q.family && !ofFamily(m, q.family)) return false;
    if (q.virtue && ((q.virtue.min !== undefined && (m.virtue ?? 0) < q.virtue.min) || (q.virtue.max !== undefined && (m.virtue ?? 0) > q.virtue.max))) return false;
    const done = m.quests?.done ?? {};
    if (!q.repeat && done[q.id]) return false;
    // (the chapters of the main line may be lived in any order: owner 2026-12-31; 《後來的人》 is one man growing old, and he is not there before his time)
    if (q.needs && !done[q.needs]) { const ch = C.thread.get(q.id); if (!ch || ch.hou) return false; }
    if (m.quests?.failed?.includes(q.id)) return false;
    if (C.quests.list().some((x) => !!done[x.id] && (x.against?.includes(q.id) || !!q.against?.includes(x.id)))) return false;
    const g = q.goal;
    if ("kill" in g && !this.npcs.has(g.kill.npc)) return false;
    if ("visit" in g && !this.world.places.findRoom(g.visit.room)) return false;
    if ("secret" in g && !this.world.places.findRoom(g.secret.room)) return false;
    if ("siege" in g && !this.world.places.findRoom(g.siege.room)) return false;
    if ("tale" in g && !g.tale.stages.every((st) => [st.room, ...st.choices.map((c) => c.room)].every((x) => !x || !!this.world.places.findRoom(x)))) return false;
    return true;
  }

  /** p asks n for work. */
  /** (also used by rules/*) */
  offerQuest(p: Player, n: NpcDef): Result {
    const m = p.martial!;
    const log = (m.quests ??= { done: {} });
    const held = actives(log);
    const own = held.map((x) => C.quests.get(x.id)).find((q) => q?.giver === n.id);
    if (own) return { ok: true, message: tr("{0}\n（任務「{1}」：{2}）", say(n, own.intro), own.name, this.goalOf(own, held.find((x) => x.id === own.id)!.progress, m)) };
    if (held.length >= QUEST_MAX) return { ok: false, message: tr("你手上已經有 {0} 件任務了，先做完或放棄（giveup）幾件吧。", held.length) };
    const mine = C.quests.filter((q) => q.giver === n.id && !q.askTopic && this.questOpen(p, q));
    if (!mine.length && aloof(m) && C.quests.find((q) => q.giver === n.id && !!q.mortal && !m.quests?.done[q.id]))
      return { ok: false, message: tr("你已是修道之人，凡間的功名利祿、恩怨官司，不便再插手了。") };
    // what suits one first; else the least of what is beyond one: nobody is refused for his level, only warned (owner 2026-12-31: 「甚至一出生去挑戰最後都可以，但要提醒差距太大」)
    const q = mine.find((x) => m.exp >= (x.minExp ?? 0)) ?? this.least(mine.filter((x) => !wants(p, x)));
    if (!q) {
      if (mine.length) return { ok: false, message: say(n, tr("「你還不夠火候，再練一陣子再來找我。」")) + wantsLine(this.least(mine)!) };
      return { ok: false, message: n.beast ? tr("{0}當然沒有東西要你做。", n.name) : say(n, tr("「現在沒有東西要麻煩你。」")) };
    }
    this.takeQuest(p, q);
    this.visited(p);
    return { ok: true, message: tr("{0}\n（接了任務「{1}」：{2}）", say(n, q.intro), q.name, this.goalOf(q, 0, m)) + this.tooStrong(p, q) };
  }

  /** Said with an errand to kill, if it is far beyond one for now (measured 2026-12-23: past 1.5 it is won one time in ten). */
  private tooStrong(p: Player, q: QuestDef): string {
    const far = gapWarn(p, q); if (!("kill" in q.goal)) return far && "\n" + far;
    const id = q.goal.kill.npc, me = this.fighter(p.id), foe = this.fighter(id);
    if (!me || !foe) return "";
    const r = gapOf(me, foe), pick = dareable(q) ? tr("\n（這件事可以挑難的辦，難的報酬多：按「選難度…」看看。）") : "";
    return (r <= 1.5 ? pick : r > 4 ? tr("\n（{0}遠比你厲害，現在去是送死。先練好功夫，任務會一直留著。）", foe.name) : tr("\n（{0}比你高明，現在去勝算不大。任務會一直留著，不急。）", foe.name));
  }
  private least(l: QuestDef[]): QuestDef | undefined { return [...l].sort((a, b) => (a.minExp ?? 0) - (b.minExp ?? 0))[0]; }
  private takeQuest(p: Player, q: QuestDef): void {
    addActive(p.martial!.quests!, { id: q.id, progress: 0, ...(q.within || ("tale" in q.goal && q.goal.tale.stages[0].within) ? { since: this.time } : {}) });
    if (q.gives && C.items.has(q.gives.id)) p.inventory[q.gives.id] = (p.inventory[q.gives.id] ?? 0) + q.gives.count;
  }

  /** The errand that asking n about `topic` (none: for work) would put in p's hands now: the page tells what it is about before he takes it (owner 2026-12-27: 「有一種接不上的感覺…否則一頭霧水，不知是要做什麼」). */
  wouldTake(p: Player, n: NpcDef, topic?: string): QuestDef | undefined {
    const m = p.martial, held = actives(m?.quests); if (!m || held.length >= QUEST_MAX) return undefined;
    if (topic === undefined) return held.some((x) => C.quests.get(x.id)?.giver === n.id) ? undefined : ((l) => l.find((x) => m.exp >= (x.minExp ?? 0)) ?? this.least(l))(C.quests.filter((q) => q.giver === n.id && !q.askTopic && !wants(p, q) && this.questOpen(p, q)));
    const q = this.behind(p, n, topic); return q && !held.some((x) => x.id === q.id) ? q : undefined;
  }
  private behind(p: Player, n: NpcDef, topic: string): QuestDef | undefined {
    const m = p.martial!, held = actives(m.quests);
    // several quests may hide behind one word (both sides of a choice): the first not yet in hand, else the one in hand
    const all = C.quests.filter((x) => x.giver === n.id && !!x.askTopic && names(topic, x.askTopic) && !wants(p, x) && this.questOpen(p, x));
    // of the bounties one may take again and again, the one that suits the asker comes first: the strongest he may hope to beat
    // (2026-12-22: always from the top of the list, so the later ones were never reached before one's hands were full)
    const size = (x: QuestDef) => ("kill" in x.goal && x.repeat ? C.npcs.get(x.goal.kill.npc)?.exp ?? 0 : 0);
    const reach = Math.max(300, m.exp * 1.2);
    const order = (x: QuestDef) => { const e = size(x); return !e ? 0 : e <= reach ? 1 - e / (reach + 1) : e / reach; };
    const fit = all.filter((x) => m.exp >= (x.minExp ?? 0)).sort((a, b) => order(a) - order(b));
    return fit.find((x) => !held.some((h) => h.id === x.id)) ?? this.least(all.filter((x) => !fit.includes(x) && !held.some((h) => h.id === x.id))) ?? fit[0] ?? all[0];
  }
  /** p asked n about a topic that hides a quest: offer it (or undefined when there is none to give now). */
  topicQuest(p: Player, n: NpcDef, topic: string): Result | undefined {
    const m = p.martial!;
    const log = (m.quests ??= { done: {} });
    const held = actives(log);
    const q = this.behind(p, n, topic);
    if (!q) return undefined;
    const mine = held.find((x) => x.id === q.id);
    if (mine) return { ok: true, message: tr("{0}\n（任務「{1}」：{2}）", say(n, q.intro), q.name, this.goalOf(q, mine.progress, m)) };
    if (held.length >= QUEST_MAX) return { ok: true, message: tr("{0}\n（{1}似乎有事相託，可是你手上的任務太多了，先做完或放棄幾件吧。）", say(n, n.ask?.[Object.keys(n.ask ?? {}).find((k) => names(topic, k)) ?? ""] ?? ""), n.name).trim() };
    this.takeQuest(p, q);
    this.secretCheck(p);
    taleArrive(this, p, false);
    return { ok: true, message: tr("{0}\n（接了任務「{1}」：{2}）", say(n, q.intro), q.name, this.goalOf(q, 0, m)) + this.tooStrong(p, q) };
  }

  /** A new day: 俸祿 for everyone holding a post. */
  private payDay(): void {
    for (const pl of this.players.values()) if (pl.martial?.throne) throneDay(this, pl);
    for (const pl of this.players.values()) {
      const m = pl.martial;
      const pay = Object.values(m?.degrees ?? {}).reduce((s, id) => s + (C.degrees.get(id)?.pay ?? 0), 0);
      if (!m || !pay) continue;
      m.bank += pay;
      this.emit({ to: pl.id, text: tr("（新的一天，{0}的俸祿已經存進錢莊。）", formatMoney(pay)) });
    }
  }

  /** Is this quest in hand ready to report? */
  questReady(p: Player, act: ActiveQuest): boolean {
    const q = C.quests.get(act.id);
    if (!q) return false;
    const g = q.goal;
    if ("kill" in g) return act.progress >= g.kill.count;
    if ("skill" in g) return (p.martial?.skills[g.skill.id]?.lv ?? 0) >= g.skill.level;
    if ("bring" in g) return amountOf(p.inventory, g.bring.item) >= g.bring.count;
    return act.progress >= 1;
  }

  /** q was done: the quests against it fail and close for good. Returns their names. */
  private closeOpposed(p: Player, q: QuestDef): string[] {
    const log = p.martial!.quests!;
    const foes = C.quests.filter((x) => x.id !== q.id && (q.against?.includes(x.id) || !!x.against?.includes(q.id)));
    const lost: string[] = [];
    for (const f of foes) {
      if (log.done[f.id] || log.failed?.includes(f.id)) continue;
      if (actives(log).some((x) => x.id === f.id)) {
        dropActive(log, f.id);
        if (f.gives && p.inventory[f.gives.id]) take(p, f.gives.id, Math.min(f.gives.count, p.inventory[f.gives.id]));
      }
      (log.failed ??= []).push(f.id);
      lost.push(f.name);
    }
    return lost;
  }

  /** A quest with `within` fails when its time is up and its goal is not reached. */
  private questClock(p: Player): void {
    taleTick(this, p);
    dareClock(this, p);
    const log = p.martial?.quests;
    for (const act of actives(log)) {
      const q = C.quests.get(act.id);
      if (!q?.within || act.since === undefined) continue;
      const g = q.goal;
      const reached = "kill" in g ? act.progress >= g.kill.count : act.progress >= 1;
      if (reached || this.time - act.since < q.within) continue;
      dropActive(log!, act.id);
      if (q.gives && p.inventory[q.gives.id]) take(p, q.gives.id, Math.min(q.gives.count, p.inventory[q.gives.id]));
      this.emit({ to: p.id, text: tr("{0}\n（任務「{1}」失敗了：時間過了。）", q.late ?? "", q.name).trim() });
    }
  }

  /** Does p, where and how it is now (and saying `words`), make a 迷題 in hand come true? */
  secretCheck(p: Player, words?: string, beat = false): void {
    for (const act of actives(p.martial?.quests)) this.secretOne(p, act, words, beat);
  }

  private secretOne(p: Player, act: ActiveQuest, words: string | undefined, beat: boolean): void {
    const q = C.quests.get(act.id);
    if (!q || !("secret" in q.goal) || act.progress) return;
    const g = q.goal.secret;
    const m = p.martial!;
    if (g.waits && (words !== undefined || this.world.placeAt(p.x, p.y)?.room !== g.room)) delete act.waited; // spoke or left: start over
    const here = this.world.placeAt(p.x, p.y)?.room;
    const holds = (c: SecretAlt): boolean => {
      if (here !== (c.room ?? g.room)) return false;
      if (c.weather && !c.weather.includes(weatherAt(this.world.seed, this.time)?.id ?? "")) return false;
      if (c.night !== undefined && clockAt(this.time).night !== c.night) return false;
      if (c.shichen && !c.shichen.includes(clockAt(this.time).shichen)) return false;
      if (c.wear && !wornIds(m).some((x) => plain(x) === c.wear)) return false;
      if (c.wield && plain(m.wield) !== c.wield) return false;
      if (c.carry && !amountOf(p.inventory, c.carry)) return false;
      if (c.minSkill && (m.skills[c.minSkill.id]?.lv ?? 0) < c.minSkill.level) return false;
      if (c.noArmy && m.army?.men) return false;
      if (c.guise && !m.guise) return false;
      if (c.clean && m.taint) return false;
      if (c.condition && !m.conditions?.[c.condition]) return false;
      // a word "A+B" needs every part said (in one line)
      if (c.words && !(words && c.words.some((w) => said(words, w)))) return false;
      return true;
    };
    // another way through (a thing, a skill, a trick): done at once, no waiting
    const other = g.alt?.find(holds);
    if (other) {
      act.progress = 1;
      delete act.waited;
      const to = other.moveTo ?? g.moveTo;
      if (to) { const spot = this.world.places.findRoom(to); if (spot) { p.x = spot.x; p.y = spot.y; } }
      this.emit({ to: p.id, text: `${other.text ?? g.text}\n${tr("（任務「{0}」：辦成了，可以回去交差了）", q.name)}`, scene: true });
      return;
    }
    if (!holds(g)) {
      // said at the right place, and nothing came of it: how near it was, or what is still wanting (owner 2026-12-26: 「很難中」)
      if (words !== undefined && g.words && here === g.room) {
        const level = helpLevel(q, m.exp), hit = g.words.some((w) => said(words, w)), lacks = hit ? riddleHere(this, p)?.lacks ?? [] : [];
        if (!hit) act.tries = (act.tries ?? 0) + 1;
        this.emit({ to: p.id, text: !hit ? vain(g.words, words) : level < 3 && lacks.length ? tr("（話是對了，可是{0}。）", lacks.join(tr("、"))) : tr("（話是對了，還欠一點什麼。）") });
      }
      return;
    }
    if (g.waits) {
      if (!beat) return;
      act.waited = (act.waited ?? 0) + 1;
      if (act.waited < waitOf(g)) return;
      delete act.waited;
    }
    act.progress = 1;
    if (g.moveTo) { const to = this.world.places.findRoom(g.moveTo); if (to) { p.x = to.x; p.y = to.y; } }
    const own = g.words ? foundOut(act) : "";
    this.emit({ to: p.id, text: [g.text, tr("（任務「{0}」：辦成了，可以回去交差了）", q.name), own].filter(Boolean).join("\n"), scene: true });
  }

  /** p is standing somewhere: does it finish a visit errand (or a 迷題)? */
  /** (also used by rules/*) */
  visited(p: Player, step = false): void {
    this.secretCheck(p);
    taleArrive(this, p, step);
    noteStation(this, p);
    newRoad(this, p);
    if (step) wayStep(this, p);
    tread(this, p);
    sagaStep(this, p);
    for (const act of actives(p.martial?.quests)) {
      const q = C.quests.get(act.id);
      if (!q || !("visit" in q.goal) || act.progress) continue;
      if (this.world.placeAt(p.x, p.y)?.room === q.goal.visit.room) {
        act.progress = 1;
        this.emit({ to: p.id, text: tr("（任務「{0}」：你已經去到{1}，可以回去交差了）", q.name, q.goal.visit.name) });
      }
    }
  }

  /** Players whose link broke a while ago fade from sight (they come back when they rejoin). */
  private fadeAway(): void {
    for (const p of this.players.values()) {
      if (!p.away || p.gone || p.stand || p.awaySince === undefined || this.time - p.awaySince < AWAY_FADE || takePlace(this, p)) continue;
      p.gone = true;
      this.emit({ at: [p.x, p.y], not: [p.id], text: tr("{0}的身影漸漸淡去，消失不見了。", p.name) });
    }
  }

  /** Players set to flee below some 氣 try to get away (half the time they do). */
  private wimpyRun(): void {
    for (const p of this.players.values()) {
      const m = p.martial;
      if (!m?.fight || !m.wimpy || m.faint || m.qi.cur >= (m.qi.max * m.wimpy) / 100) continue;
      const exits = exitsFrom(this, p.x, p.y, (t) => isWalkable(t));
      if (!exits.length || this.rand() >= FLEE_CHANCE) { this.emit({ to: p.id, text: tr("你想逃，但是甩不掉！") }); continue; }
      const dir = exits[Math.floor(this.rand() * exits.length)];
      for (const f of this.foesOf(p.id)) delete f.m.fight;
      delete m.fight;
      this.room(p, tr("{0}見勢不妙，轉身就走！", p.name));
      p.x += DELTA[dir][0]; p.y += DELTA[dir][1];
      this.emit({ to: p.id, text: tr("你見勢不妙，轉身就走！") });
    }
  }

  /** Dug trees and ore veins come back when their time is up, if the spot is still bare dirt and nobody stands on it. */
  private regrowTiles(): void {
    for (const [k, t] of this.regrow) {
      if (t > this.time) continue;
      const [x, y] = k.split(",").map(Number);
      if (this.world.get(x, y) !== DUG_TILE) { this.regrow.delete(k); continue; } // built over: never mind
      if (this.playerAt(x, y) || [...this.npcs.values()].some((s) => s.x === x && s.y === y)) continue;
      this.regrow.delete(k);
      this.world.set(x, y, homeAt(this, x, y)?.grown.find((s) => s.startsWith(`${k}|`))?.split("|")[1] ?? this.world.base(x, y));
    }
  }

  /** A wandering NPC may take a step, staying near home (and inside places, if it must). */
  private wander(s: NpcState, def: NpcDef): void {
    const w = def.wander!;
    if (this.rand() >= w.chance) return;
    const home = s.den ? denHome(this, s) : this.homeOf(def);
    const dirs: Dir[] = ["n", "s", "e", "w"];
    const dir = dirs[Math.floor(this.rand() * 4)];
    const [dx, dy] = DELTA[dir];
    const nx = s.x + dx, ny = s.y + dy;
    if (!isWalkable(this.world.get(nx, ny))) return;
    if (w.inPlace && !this.world.isTown(nx, ny)) return;
    if (home && Math.max(Math.abs(nx - home.x), Math.abs(ny - home.y)) > w.radius) return;
    // a beast keeps out of another's fight, and off another beast's ground
    if (def.beast && (this.npcsAt(nx, ny).some((o) => o.def.beast) || [...this.players.values()].some((o) => o.x === nx && o.y === ny && !!o.martial?.fight))) return;
    const zh = { n: tr("北"), s: tr("南"), e: tr("東"), w: tr("西") }[dir];
    this.emit({ at: [s.x, s.y], text: tr("{0}往{1}邊走了過去。", def.name, zh) });
    s.x = nx; s.y = ny;
    this.emit({ at: [nx, ny], text: tr("{0}走了過來。", def.name) });
    const trap = C.tiles.get(this.world.get(nx, ny))?.trap;
    if (trap && s.m) {
      s.m.stun = Math.max(s.m.stun ?? 0, trap.stun);
      if (!trap.keep) this.world.set(nx, ny, DUG_TILE);
      this.emit({ at: [nx, ny], text: trap.text.replace(/\$N/g, def.name) });
    }
  }

  /** Reactions of the NPCs on p's tile to something p did or saw. */
  /** (also used by rules/*) */
  react(on: ReactionTrigger, p: Player, extra: { text?: string; skip?: string; victim?: NpcDef } = {}): Set<string> {
    const did = new Set<string>();
    for (const n of this.npcsAt(p.x, p.y)) {
      if (n.s.id === extra.skip || n.s.m?.faint || (n.s.m?.fight && on !== "death")) continue;
      // one of them greets who comes in; the others only if there is more to it than a word
      if (this.reactOne(n.s, n.def, on, p, on === "enter" && did.size ? { ...extra, plain: false } : extra)) did.add(n.s.id);
    }
    if (did.size && on === "enter") this.hush(p, "");
    return did;
  }

  /** The first reaction of this NPC that fits; true if one happened. */
  /** (also used by rules/*) */
  reactOne(s: NpcState, def: NpcDef, on: ReactionTrigger, p: Player | undefined, extra: { text?: string; victim?: NpcDef; plain?: false }): boolean {
    const m = p?.martial;
    const night = clockAt(this.time).night;
    for (const r of C.reactions.list()) {
      if (r.on !== on || (extra.plain === false && !r.item && !r.effect)) continue;
      if (r.npc ? r.npc !== def.id : !r.tags?.some((t) => def.tags?.includes(t))) continue;
      if (r.words && !r.words.some((w) => !!extra.text && said(extra.text, w))) continue;
      if (r.night !== undefined && r.night !== night) continue;
      if (r.weather && !r.weather.includes(weatherAt(this.world.seed, this.time)?.id ?? "")) continue;
      if (r.with && !this.npcsAt(s.x, s.y).some((o) => o.s.id === r.with)) continue;
      if (r.minExp !== undefined && (m?.exp ?? 0) < r.minExp) continue;
      if (r.hurt && !(m && m.qi.cur < m.qi.max / 2)) continue;
      if (r.armed && !(p && this.fighter(p.id)?.weapon)) continue;
      if (r.minMoney !== undefined && (m?.money ?? 0) < r.minMoney) continue;
      if (r.disciple && !isPupil(m, r.disciple === "self" ? def.id : r.disciple)) continue;
      if (r.victimTags && !r.victimTags.some((t) => extra.victim?.tags?.includes(t))) continue;
      if ((s.cool?.[r.id] ?? 0) > this.time) continue;
      if (r.destiny && p?.character?.destiny !== r.destiny) continue;
      if (r.degree && !holdsDegree(m, r.degree)) continue;
      if (r.virtueMin !== undefined && (m?.virtue ?? 0) < r.virtueMin) continue;
      if (r.virtueMax !== undefined && (m?.virtue ?? 0) > r.virtueMax) continue;
      if (r.trait && !(p?.character?.traits?.includes(r.trait) || p?.character?.hidden === r.trait)) continue;
      if (r.once && p && s.once?.[r.id]?.includes(p.id)) continue;
      if (on === "enter" && (r.effect === "spar" || r.effect === "attack") && p && sagaGuest(this, p)) continue; // (come for the story, like preyHere below)
      if (r.chance !== undefined && this.rand() >= r.chance) continue;
      this.doReaction(s, def, r, p, extra.victim);
      return true;
    }
    return false;
  }

  private doReaction(s: NpcState, def: NpcDef, r: ReactionDef, p: Player | undefined, victim?: NpcDef): void {
    if (r.cooldown) (s.cool ??= {})[r.id] = this.time + r.cooldown;
    if (r.once && p) ((s.once ??= {})[r.id] ??= []).push(p.id);
    const line = r.lines[Math.floor(this.rand() * r.lines.length)] ?? "";
    const fill = (who: string) => line.replace(/\$N/g, def.name).replace(/\$P/g, who).replace(/\$V/g, victim?.name ?? "");
    if (line) {
      if (p) {
        this.emit({ to: p.id, text: asYou(line, "$P").replace(/\$N/g, def.name).replace(/\$V/g, victim?.name ?? ""), ...(r.on === "enter" ? { hi: true as const } : {}) });
        this.emit({ at: [s.x, s.y], not: [p.id], text: fill(p.name) });
      } else this.emit({ at: [s.x, s.y], text: fill("") });
    }
    if (p && r.item && C.items.has(r.item.id)) p.inventory[r.item.id] = (p.inventory[r.item.id] ?? 0) + r.item.count;
    if (!p?.martial || !r.effect) return;
    const pm = p.martial;
    if (r.effect === "attack" || r.effect === "spar") {
      const kill = r.effect === "attack";
      const m = (s.m ??= this.martialOf(def));
      m.fight = { target: p.id, kill };
      if (pm.busy) delete pm.busy;
      if (!pm.fight || kill) pm.fight = { target: s.id, kill };
    } else if (r.effect === "heal") {
      pm.qi.eff = Math.min(pm.qi.max, pm.qi.eff + 20);
      pm.qi.cur = Math.min(pm.qi.eff, pm.qi.cur + 30);
    } else if (r.effect === "gift" && r.gift) pm.money += r.gift;
  }

  /** Everyone fighting p. */
  /** (also used by rules/*) */
  foesOf(id: string): Fighter[] {
    const out: Fighter[] = [];
    for (const x of [...this.players.keys(), ...this.npcs.keys()]) {
      const f = x !== id ? this.fighter(x) : undefined;
      if (f?.m.fight?.target === id) out.push(f);
    }
    return out;
  }

  /** Show a combat line ($N a, $n d) to both sides and to the room. */
  /** (also used by rules/*) */
  fightText(a: Fighter, d: Fighter, text: string, art?: GameEvent["art"], told?: Told): void {
    const blow = told && { ...told, from: a.id, at: d.id };
    if (a.player) this.emit({ to: a.id, text: phrase(text, a, d, a.id), side: "me", ...(art ? { art } : {}), ...(blow ? { blow } : {}) });
    if (d.player) this.emit({ to: d.id, text: phrase(text, a, d, d.id), side: "foe", ...(art ? { art } : {}), ...(blow ? { blow } : {}) });
    this.emit({ at: [d.x, d.y], not: [a.id, d.id], text: phrase(text, a, d), ...(blow ? { blow } : {}) });
  }

  /** NPCs: recover, come back after death, and the aggressive ones start fights. */
  private npcLife(): void {
    for (const s of this.npcs.values()) {
      const def = C.npcs.get(s.id);
      if (!def) continue;
      if (s.dead) {
        if (--s.dead > 0) continue;
        delete s.dead;
        const home = this.homeOf(def);
        if (home) { s.x = home.x; s.y = home.y; }
        s.m = this.martialOf(def);
        this.emit({ at: [s.x, s.y], text: tr("{0}{1}", def.name, def.beast ? tr("從草叢裡鑽了出來。") : tr("走了過來。")) });
        continue;
      }
      const m = (s.m ??= this.martialOf(def));
      atEase(m);
      recover(m, npcAttrs(def), this.time, hurtPools(m));
      const preyHere = () => [...this.players.values()].find((p) => p.character && p.martial && !p.martial.faint && !p.martial.hidden && !p.away && p.x === s.x && p.y === s.y && !sagaGuest(this, p) && !(def.beast && fireAt(this, p.x, p.y))); // (beasts fear a fire)
      // a beast with someone to bite stays put; otherwise it may roam
      if (def.wander && !s.ally && !m.fight && !m.faint && !m.stun && this.about(def, s) && !(def.aggressive && preyHere()) && !inTalk(this, s)) this.wander(s, def);
      if (!def.aggressive || m.fight || m.faint || m.stun) continue;
      const prey = preyHere();
      // fog and heavy rain hide you from beasts in the wild
      const hide = weatherAt(this.world.seed, this.time)?.hide;
      if (prey && hide !== undefined && !this.world.isTown(s.x, s.y) && this.rand() >= hide) continue;
      if (prey) {
        m.fight = { target: prey.id, kill: true };
        const pm = prey.martial!;
        if (pm.busy) delete pm.busy;
        pm.fight ??= { target: s.id, kill: true };
        this.fightText(this.fighter(s.id)!, this.fighter(prey.id)!, tr("$N雙眼一紅，向$n撲過來！"));
      }
    }
  }

  /** One heartbeat: everyone in a fight gathers 行動力, and strikes as often as it allows, in a fixed order (players, then NPCs). */
  private combatRound(): void {
    const ids = [...this.players.keys(), ...this.npcs.keys()];
    for (const id of ids) {
      const f = this.fighter(id);
      if (!f?.m.faint) continue;
      if (--f.m.faint <= 0) {
        delete f.m.faint;
        f.m.qi.cur = Math.max(f.m.qi.cur, 1);
        if (f.player) this.emit({ to: f.id, text: tr("你慢慢醒了過來，渾身骨頭痠痛。") });
        this.emit({ at: [f.x, f.y], not: [f.id], text: tr("{0}慢慢醒了過來。", f.name) });
      }
    }
    for (const id of ids) {
      const a = this.fighter(id);
      if (a?.m.windup && !a.m.fight) delete a.m.windup;
      if (a && !a.m.fight && (a.m.ap !== undefined || a.m.lean || a.m.lastForm || a.m.used || a.m.spent)) { delete a.m.ap; delete a.m.spent; delete a.m.lean; delete a.m.lastForm; delete a.m.streak; delete a.m.used; }
      if (!a?.m.fight || a.m.faint || a.m.stun) continue;
      // knocked out by one's own 內力 thrown back (反震), here or in a 絕招
      if (a.m.qi.cur <= 0) { this.knockOut(a); continue; }
      const d = this.fighter(a.m.fight.target);
      if (!d || d.x !== a.x || d.y !== a.y) { delete a.m.fight; continue; }
      const kill = a.m.fight.kill;
      if (!a.player && kill) { lastStand(this, a, d); catchBreath(this, a, d); }
      if (d.m.faint) {
        if (kill) this.die(d, a);
        else { delete a.m.fight; if (d.m.fight?.target === a.id) delete d.m.fight; }
        continue;
      }
      if (!d.m.fight) d.m.fight = { target: a.id, kill };
      // someone guarding the target may take the blow
      const gd = guardOf(this, d);
      let dd = d;
      if (gd && gd.id !== a.id && this.rand() < GUARD_CHANCE) {
        this.fightText(a, gd, tr("$n閃身擋在{0}前面！", d.name));
        gd.m.fight ??= { target: a.id, kill };
        dd = gd;
      }
      if (!a.player && dd.player) this.leanOn(a, dd);
      // what one does with this heartbeat's 行動力: nothing yet, one blow, or two quick ones
      a.m.ap = Math.min(AP_FULL * 2.4, (a.m.ap ?? 40) + paceOf(a));
      if (a.player && a.m.spent) { delete a.m.spent; a.m.ap -= AP_FULL; continue; }
      if (!a.player && this.npcPerform(a, dd)) continue;
      for (let n = 0; n < 3 && a.m.ap >= AP_FULL && a.m.fight?.target === d.id && !a.m.faint && d.m.qi.cur > 0 && !dd.m.faint; n++) {
        if (a.player) a.m.streak = a.m.stance ? (a.m.streak ?? 0) + 1 : 0;
        const own = a.player && !barred(this, this.players.get(a.id), "art") ? easily(this, a, dd) : undefined;
        if (own === undefined) {
          const blow = strike(a, dd, () => this.rand());
          a.m.ap -= costOf(a, a.m.lastForm ?? "qiao");
          this.fightText(a, dd, blow.text, undefined, blow.told);
          if (blow.rebound && a.m.qi.cur <= 0) { this.knockOut(a); continue; }
          if (blow.condition) this.fightText(a, d, C.conditions.get(blow.condition)?.start.replace(/\$N/g, "$n") ?? "");
          if (!blow.hit) continue;
        } else { a.m.ap -= AP_FULL; if (a.m.qi.cur <= 0) { this.knockOut(a); continue; } if (!own) continue; }
        if (!kill && d.m.qi.cur < d.m.qi.max * ([a, d].some((f) => ["night", "dream", "melee", "last", "past"].includes(f.m.trial?.kind ?? "") || !!this.npcs.get(f.id)?.seat) ? NIGHT_END : 0.5)) {
          delete a.m.fight;
          if (d.m.fight?.target === a.id) delete d.m.fight;
          this.fightText(a, d, tr("$n向後一跳，拱手說：「佩服佩服，是我輸了。」"));
          { const pa = this.players.get(a.id), pd = this.players.get(d.id); if (pa) remember(this, d.id, pa, "won"); if (pd) remember(this, a.id, pd, "lost"); }
        } else if (d.m.qi.eff <= 0) this.die(d, a);
        else if (d.m.qi.cur <= 0) {
          d.m.qi.cur = 0;
          d.m.faint = FAINT_TICKS;
          delete d.m.fight;
          this.fightText(a, d, tr("$n腳下一軟，倒在地上，暈了過去。"));
          holdBack(this, a, d);
        }
      }
    }
  }

  /** The way an NPC fights changes every few rounds, and one can see it change. One who thinks turns to what beats a player who keeps to one way. */
  private leanOn(a: Fighter, d: Fighter): void {
    const m = a.m;
    if (m.lean && --m.lean.left > 0) return;
    const def = C.npcs.get(a.id), was = m.lean?.f;
    const wits = Math.max(0, Math.min(0.75, (Math.log10(Math.max(100, m.exp)) - 2) * 0.19)) * (def?.beast ? 0.5 : 1);
    let f: Form;
    // what he can do is what his art holds; most of the time he does what he is used to
    const own = waysOf(movesOf(a)), ways = own.length > 1 ? own : FORMS, r = this.rand();
    if (was) learnWay(d.m, def?.id ?? a.id);
    if (d.m.stance && (d.m.streak ?? 0) >= SEEN_THROUGH && ways.includes(counterOf(d.m.stance)) && r < wits * WILY) f = counterOf(d.m.stance);
    else f = this.rand() < HABIT + wits * SET_WAYS ? habitOf(def?.id ?? a.id, own) : ways[Math.floor(this.rand() * ways.length)]!;
    m.lean = { f, left: 3 + Math.floor(this.rand() * 3) };
    if (f === was) return;
    const cue = def?.beast ? { gang: "◇ $N壓低身子，全身的力氣都撲了上來。", kuai: "◇ $N左一撲，右一撲，快得看不清。", qiao: "◇ $N繞著$n打轉，忽進忽退。" }
      : { gang: "◇ $N沉腰坐馬，出手又重又慢。", kuai: "◇ $N步子一緊，招式越打越快。", qiao: "◇ $N虛虛實實，招式飄忽起來。" };
    this.fightText(a, d, tr(cue[f]));
  }

  /** An NPC that knows a 絕招 gathers itself (two rounds, told in words that hint at what is coming), then lets go. A player who
   *  answers it rightly turns it into an opening of their own. True when this round is spent on it. */
  private npcPerform(a: Fighter, d: Fighter): boolean {
    const m = a.m, w = m.windup;
    const own = (sk: string, i: number) => C.skills.get(sk)?.performs?.[i];
    if (w) {
      if (--w.left > 0) return true;
      const p = own(w.skill, w.i);
      delete m.windup;
      m.pfCool = NPC_PERFORM_REST;
      const said = d.player ? d.m.answer : undefined;
      delete d.m.answer;
      if (!p) return false;
      if (said && said === answerOf(p) && !d.m.stun && !d.m.faint) {
        this.fightText(d, a, tr(said === "block" ? "$N早就封住了門戶，任$n一招接一招，全打在空處！$n招式用老，露出好大一個破綻！" : said === "dodge" ? "$N身子一矮，$n這一擊從頭頂呼嘯而過，收不住腳，露出好大一個破綻！" : "$N搶先一步，一下打斷了$n的把戲！$n手忙腳亂，露出好大一個破綻！"));
        catchCondition(m, "opening", 4);
        const back = strike(d, a, () => this.rand(), { hit: 60, dmg: 50 });
        this.fightText(d, a, back.text, undefined, back.told);
        gainPot(d.m, 3);
        if (m.qi.cur <= 0) this.knockOut(a);
        return true;
      }
      unleash(this, a, d, p);
      if (d.m.qi.cur <= 0 && !d.m.faint) this.knockOut(d);
      return true;
    }
    if (m.pfCool || (m.exp < NPC_PERFORM_EXP && this.npcs.get(a.id)?.dare?.n !== 2) || !d.player) return false;
    const basic = attackBasic(a);
    const all = performsOf(m).map((x) => ({ ...x, i: C.skills.get(x.skill)!.performs!.indexOf(x.p) }))
      .filter((x) => !!basic && (x.skill === basic.id || C.skills.get(x.skill)?.basic?.includes(basic.id)) && (m.skills[x.skill]?.lv ?? 0) >= x.p.minLevel);
    if (!all.length || this.rand() >= (m.ready ? NPC_PERFORM_CHANCE * 1.5 : NPC_PERFORM_CHANCE)) return false;
    // for his life he goes for the strongest he has, the ones already seen counting for less
    const worth = (x: { p: PerformDef }) => moveWorth(x.p) * (1 - Math.min(STALE_MAX, m.used?.[x.p.name] ?? 0) * STALE / 100);
    const x = m.ready ? all.reduce((x, y) => (worth(y) > worth(x) ? y : x)) : all[Math.floor(this.rand() * all.length)];
    m.windup = { skill: x.skill, i: x.i, left: 2 };
    const how = answerOf(x.p);
    this.fightText(a, d, tr(how === "block" ? "$N腳步細碎，手上越來越快，眼看就要連出幾招！" : how === "dodge" ? "$N深深吸一口氣，全身的力氣都聚到了一處！" : "$N眼神飄忽，肩膀微微一沉，像在等$n上當！")
      + tr("（招架、閃避、搶攻，快！）"));
    return true;
  }

  /** f falls senseless (反震 took its last 氣): out of the fight, the foe's bout with it ends. */
  knockOut(f: Fighter): void {
    f.m.qi.cur = 0;
    f.m.faint = FAINT_TICKS;
    const foe = f.m.fight ? this.fighter(f.m.fight.target) : undefined;
    delete f.m.fight;
    if (foe?.m.fight?.target === f.id && !foe.m.fight.kill) delete foe.m.fight;
    this.emit({ at: [f.x, f.y], text: tr("{0}腳下一軟，倒在地上，暈了過去。", f.name) });
  }

  /** A kill counts for the errands in hand that ask for it. */
  private creditKill(who: string, m: Martial, d: Fighter): void {
    for (const act of actives(m.quests)) {
      const q = C.quests.get(act.id);
      if (!q || !("kill" in q.goal) || act.progress >= q.goal.kill.count) continue;
      if (q.goal.kill.npc !== d.id && q.goal.kill.npc !== C.npcs.get(d.id)?.countsAs) continue;
      if (!dareWon(this, who, act, q, d.id)) continue;
      act.progress += 1;
      this.emit({ to: who, text: tr("（任務「{0}」：{1}{2}）", q.name, this.goalOf(q, act.progress), act.progress >= q.goal.kill.count ? tr("，可以回去交差了") : "") });
    }
  }

  /** d is killed by a. */
  /** (also used by rules/*) */
  die(d: Fighter, a: Fighter): void {
    { const pa = this.players.get(a.id); if (pa && !d.player) remember(this, d.id, pa, "killed"); }
    const mateOf = !d.player ? this.players.get(this.npcs.get(d.id)?.ally ?? "") : undefined;
    if (mateOf) this.fightText(a, d, tr("$n再也撐不住，一口血噴了出來，直挺挺地倒了下去。"));
    else if (!d.player || this.npcs.get(a.id)?.dare?.by !== d.id) this.fightText(a, d, tr("$n慘叫一聲，倒在地上，抽搐了幾下就沒了聲息。"));
    const killer = a.player ? this.players.get(a.id) : undefined;
    if (killer && !d.player) mateLearns(this, killer, d.m.exp);
    if (killer && !d.player) this.react("death", killer, { skip: d.id, victim: C.npcs.get(d.id) });
    for (const id of [...this.players.keys(), ...this.npcs.keys()]) {
      const f = this.fighter(id);
      if (f?.m.fight?.target === d.id) delete f.m.fight;
    }
    if (a.player && !d.player) {
      const def = C.npcs.get(d.id)!;
      const r = def.reward;
      if (r && a.m.exp <= d.m.exp * 5 + 100) {
        const all = earnExp(a.m, r.exp);
        gainPot(a.m, r.exp);
        this.emit({ to: a.id, text: tr("你得到 {0} 點經驗和潛能。", r.exp) + (all > r.exp ? tr("（另外領會了 {0} 點心得）", all - r.exp) : "") });
      }
      if (r?.money) { a.m.money += r.money; this.emit({ to: a.id, text: tr("你在{0}身上找到一些錢。", def.name) }); }
      if (r && a.m.exp <= d.m.exp * 5 + 100) findPiece(this, killer!, def.beast ? 0.12 : 0.1, def.beast ? { kind: "beast" } : { near: nearMan(def.id) });
      const k = karmaOf(def);
      if (k) a.m.virtue = (a.m.virtue ?? 0) + k;
      this.creditKill(a.id, a.m, d);
      // those of one's team who are here have their share (two players tried it, 2026-12-22: only the last blow counted)
      const lead = this.players.get(a.id)!;
      if (lead.team) for (const o of this.players.values()) {
        if (o.id === a.id || o.team !== lead.team || !o.martial || o.martial.faint || o.gone || o.x !== d.x || o.y !== d.y) continue;
        if (r && o.martial.exp <= d.m.exp * 5 + 100) {
          const share = Math.max(1, Math.floor(r.exp * TEAM_SHARE)), all = earnExp(o.martial, share);
          gainPot(o.martial, share);
          this.emit({ to: o.id, text: tr("你和{0}聯手打倒了{1}，得到 {2} 點經驗和潛能。", lead.name, d.name, all) });
        }
        this.creditKill(o.id, o.martial, d);
      }
      if (disowned(a.m, d.id)) { this.emit({ to: a.id, text: tr("你親手殺了自己的師父，從此被逐出師門！") }); }
    }
    // a companion's kill counts for its employer's errands and name, not for experience (rules/ally.ts)
    const boss = !a.player && !d.player ? this.players.get(this.npcs.get(a.id)?.ally ?? "") : undefined;
    if (boss?.martial) {
      const bm = boss.martial;
      const k = karmaOf(C.npcs.get(d.id)!);
      if (k) bm.virtue = (bm.virtue ?? 0) + k;
      this.creditKill(boss.id, bm, d); mateLearns(this, boss, d.m.exp);
    }
    // a companion who falls is gone from your side
    const fallen = !d.player ? this.npcs.get(d.id)?.ally : undefined;
    if (fallen) allyFell(this, d.id, fallen);
    if (!d.player) {
      for (const dr of fallen ? [] : C.npcs.get(d.id)?.drops ?? []) if (this.rand() < dr.chance) addGround(this, d.x, d.y, hideLeft(dropped(dr.item, this.rand()), C.items.get(dr.item)?.hide === undefined ? 0 : this.rand()), dr.count ?? 1);
      if (d.weapon && d.m.exp >= ORE_EXP && this.rand() < ORE_CHANCE) addGround(this, d.x, d.y, ORE, 1);
      const s = this.npcs.get(d.id)!;
      s.dead = (C.npcs.get(d.id)?.respawn ?? RESPAWN_TICKS) * (fallen ? ALLY_HEALS : 1);
      delete s.m; delete s.dare;
      return;
    }
    const p = this.players.get(d.id)!;
    const m = p.martial!;
    // beaten in a bout taken up on harder terms: he lets one go (rules/dare.ts)
    const met = !a.player ? this.npcs.get(a.id)?.dare : undefined, spared = met?.by === p.id && !met.void;
    if (m.ally) part(this, p, "{0}見你倒下，嘆了口氣，自己走了。");
    if (m.throne) { loseThrone(m); this.emit({ to: p.id, text: tr("你倒下的時候，龍椅上已經坐了別人。你的帝位，沒了。") }); }
    // a beginner keeps half his money (walked 2026-12-26: 730 文, all he had earned, went with one lost bout)
    const young = m.exp < 3000 && m.money > 1;
    if (!spared) { m.exp -= Math.floor(m.exp / 50); m.money = young ? Math.floor(m.money / 2) : 0; }
    delete m.fight; delete m.faint; delete m.busy;
    for (const pool of [m.jing, m.qi, m.shen]) { pool.eff = pool.max; pool.cur = Math.ceil(pool.max / 2); }
    const spot = this.world.places.respawnSpot() ?? this.world.findSpawn(isWalkable);
    p.x = spot.x; p.y = spot.y;
    this.emit({ to: p.id, text: spared ? tr("你眼前一黑，什麼都不知道了……\n不知過了多久，你醒了過來，發覺自己躺在一堆稻草上。身上的東西一樣沒少，只是渾身都疼。對方贏了，便沒有再動手。") : young ? tr("你眼前一黑，什麼都不知道了……\n不知過了多久，你醒了過來，發覺自己躺在一堆稻草上。身上的錢少了一半，功力也好像退步了一點。") : tr("你眼前一黑，什麼都不知道了……\n不知過了多久，你醒了過來，發覺自己躺在一堆稻草上。身上的錢全不見了，功力也好像退步了一點。")
      // the first defeats teach something (newcomer playtest 2026-12-22)
      + (m.exp < 1000 ? tr("\n（動手之前，先按對方→「估量」看看他有多強。氣快見底了就按「逃走」。錢存進錢莊就不會丟。先按「休養」把傷養好，再練幾級功夫去找他算帳。）") : ""), scene: true });
    this.emit({ at: [p.x, p.y], not: [p.id], text: tr("{0}迷迷糊糊地醒了過來。", p.name) });
  }

  /** `wire`: with what people have learnt to say too, for a copy sent to a player; a stored world never holds it (it has its own store). */
  save(wire = false): SaveData {
    return {
      version: SAVE_VERSION,
      seed: this.world.seedText,
      gen: this.world.gen,
      edits: [...this.world.edits.entries()],
      players: [...this.players.values()].map((p) => { const c = structuredClone(p); if (c.dream && !wire) laidBack(c); return c; }), // (what is put away is the waking self)
      scenes: [...this.scenes.entries()].map(([k, sc]) => [k, structuredClone(sc)]),
      journal: structuredClone(this.journal),
      damage: [...this.damage.entries()],
      imports: [...this.imports],
      time: this.time,
      ground: [...this.ground.entries()].map(([k, v]) => [k, { ...v }]),
      ...(this.dens.size ? { dens: [...this.dens.entries()] } : {}),
      ...(this.market.size ? { market: [...this.market.entries()] } : {}),
      ...(this.fires.size ? { fires: [...this.fires.entries()] } : {}),
      locks: [...this.locks],
      searched: [...this.searched.entries()],
      regrow: [...this.regrow.entries()],
      ...(this.homes.size ? { homes: structuredClone([...this.homes.entries()]) } : {}),
      stock: [...this.stock.entries()].map(([k, v]) => [k, { ...v }]),
      board: this.board.map((n) => ({ ...n })),
      ...(Object.keys(this.lives).length ? { lives: structuredClone(this.lives) } : {}),
      ...(this.public ? { public: true } : {}),
      ...(Object.keys(this.spent).length ? { spent: { ...this.spent } } : {}),
      ...(wire ? { minds: this.minds, mindDay: this.mindDay, ...(this.mindFree ? { mindFree: true } : {}), learned: structuredClone(this.learned), talks: structuredClone(this.talks) } : {}),
      ...(this.upgraded ? { upgraded: true } : {}),
      clans: [...this.clans.values()].map((c) => structuredClone(c)),
      npcs: [...this.npcs.values()].map((n) => structuredClone(n)),
    };
  }

  static load(data: SaveData): Game {
    const g = new Game(data.seed, data.gen ?? 1);
    for (const [k, t] of data.edits) if (C.tiles.get(t)) g.world.edits.set(k, t);
    for (const p of data.players) g.players.set(p.id, structuredClone(p));
    for (const p of g.players.values()) {
      plainAgain(p.inventory); booksNow(p.martial);
      if (p.martial?.wear && !C.items.has(p.martial.wear)) p.martial.wear = plain(p.martial.wear.split("~")[0]);
    }
    for (const [k, sc] of data.scenes ?? []) g.scenes.set(k, structuredClone(sc));
    for (const e of data.journal ?? []) g.journal.push(structuredClone(e));
    for (const [k, n] of data.damage ?? []) g.damage.set(k, n);
    for (const h of data.imports ?? []) g.imports.add(h);
    g.time = data.time ?? 0;
    for (const [k, pile] of data.ground ?? []) g.ground.set(k, Object.fromEntries(Object.entries(pile).filter(([id]) => C.items.has(id))));
    for (const [k, t] of data.fires ?? []) g.fires.set(k, t);
    for (const [k, t] of soundMarket(data.market)) g.market.set(k, t);
    for (const [k, t] of data.dens ?? []) g.dens.set(k, t);
    for (const k of data.locks ?? []) g.locks.add(k);
    for (const [k, t] of data.searched ?? []) g.searched.set(k, t);
    for (const [k, t] of data.regrow ?? []) g.regrow.set(k, t);
    for (const [id, h] of soundHomes(data.homes)) g.homes.set(id, h);
    for (const [k, v] of data.stock ?? []) g.stock.set(k, { ...v });
    for (const n of data.board ?? []) g.board.push({ ...n });
    g.public = !!data.public;
    g.minds = !!data.minds;
    g.mindDay = data.mindDay ?? 0;
    g.mindFree = data.mindFree === true;
    g.talks = structuredClone(data.talks ?? {});
    g.spent = { ...(data.spent ?? {}) };
    for (const [id, l] of Object.entries(data.learned ?? {})) if (C.npcs.has(id) || g.players.has(id.slice(1))) g.learned[id] = l.map((x) => ({ ...x }));
    g.upgraded = !!data.upgraded;
    for (const c of data.clans ?? []) g.clans.set(c.name, structuredClone(c));
    for (const [id, l] of Object.entries(data.lives ?? {})) if (C.npcs.has(id)) g.lives[id] = structuredClone(l);
    for (const n of data.npcs ?? []) {
      const def = C.npcs.get(n.id);
      if ((g.npcs.has(n.id) || (def?.den && n.den)) && def) g.npcs.set(n.id, { ...structuredClone(n), m: n.m ? structuredClone(n.m) : n.dead ? undefined : g.martialOf(def) });
    }
    // one that lives outside the gates and is farther from home than it ever roams, or stands in a doorway nobody can stop in:
    // its home has moved since the save
    for (const n of g.npcs.values()) {
      const def = C.npcs.get(n.id)!, home = ("gate" in def.home || "near" in def.home || !!g.world.placeAt(n.x, n.y)?.to) && !n.ally ? g.homeOf(def) : null;
      if (home && Math.max(Math.abs(n.x - home.x), Math.abs(n.y - home.y)) > (def.wander?.radius ?? 0)) { n.x = home.x; n.y = home.y; }
    }
    // characters made before v0.5 get 武者 stats now
    for (const p of g.players.values()) if (p.character && !p.martial) p.martial = newMartial(p.character.attrs);
    return g;
  }

  /** Load a save and move it up to the newest world generation (owner 2026-12-21: 「只要唔影響武功，可唔直接更新」): the new
   *  places come in, characters keep everything (skills, items, money, quests, stories read). What players changed on
   *  ground that a place or road now covers gives way (places are protected), anyone standing on what is no longer open
   *  ground is moved to the nearest open cell, and every NPC starts again at home (an ally goes home). The journal starts
   *  over, since the world it replayed is gone, so such a world is marked `upgraded` and cannot be brought in by replay. */
  static upgrade(data: SaveData): Game {
    if ((data.gen ?? 1) >= CURRENT_GEN) return Game.load(data);
    const g = Game.load({ ...data, players: data.players.map((p) => { const q = structuredClone(p); booksNow(q.martial, data.gen ?? 1); return q; }), gen: CURRENT_GEN, journal: [], npcs: [] });
    g.upgraded = true;
    const covered = (k: string) => { const [x, y] = k.split(",").map(Number); return !!g.world.placeAt(x, y); };
    // (from before generation 54 the whole country lies otherwise: holes dug in the old ground mean nothing in the new)
    const moved = (data.gen ?? 1) < 54, home = g.world.places.spawnSpot();
    for (const [k, t] of [...g.world.edits]) if (covered(k) || (moved && t === DUG_TILE)) g.world.edits.delete(k);
    if (moved) { g.damage.clear(); g.regrow.clear(); g.searched.clear(); }
    for (const m of [g.damage, g.regrow, g.scenes, g.ground] as Map<string, unknown>[]) for (const k of [...m.keys()]) if (covered(k)) m.delete(k);
    homesMoved(g);
    for (const k of [...g.locks]) if (covered(k)) g.locks.delete(k);
    for (const p of g.players.values()) {
      const m = p.martial;
      if (m) { delete m.ally; delete m.fight; if (moved) { delete m.trod; delete m.journey; } }
      // whoever was on the road or in a place that has moved wakes in the first town; those in it, or inside a house, stay
      if (moved && home && !inPocket(p.y) && Math.max(Math.abs(p.x - home.x), Math.abs(p.y - home.y)) > 7) { p.x = home.x; p.y = home.y; }
      if (isWalkable(g.world.get(p.x, p.y))) continue;
      let spot: { x: number; y: number } | null = null;
      for (let r = 1; r < 40 && !spot; r++) {
        for (let ox = -r; ox <= r && !spot; ox++) for (let oy = -r; oy <= r; oy++) {
          if (Math.max(Math.abs(ox), Math.abs(oy)) !== r) continue;
          if (isWalkable(g.world.get(p.x + ox, p.y + oy))) { spot = { x: p.x + ox, y: p.y + oy }; break; }
        }
      }
      spot ??= g.world.places.respawnSpot() ?? g.world.findSpawn(isWalkable);
      p.x = spot.x; p.y = spot.y;
    }
    return g;
  }
}

/** Actions whose words name things in the world (people, items, skills, topics, places, a riddle's answer): any
 *  language's names in them are put into this copy's language before the rules read them (i18n `localize`), so players
 *  of different languages in one room match the same things. Talk on channels, names of players and written text
 *  (describe, post, scenes) are left as typed. */
const LOCAL_SKIP = new Set(["create", "admit", "restore", "channel", "tell", "shout", "whisper", "nick", "clan", "post", "describe", "scene", "home", "presence", "tick", "team"]);
const LOCAL_FIELDS = ["target", "item", "skill", "name", "to", "into", "from", "liquid", "words", "special"];
/** A value that already names a record by id (sell iron, learn smithing) is left alone: ids are never words. */
function isRecordId(v: string): boolean {
  if (!/^[a-z0-9_-]+$/.test(v)) return false;
  return C.items.has(v) || C.skills.has(v) || C.npcs.has(v) || C.liquids.has(v) || C.quests.has(v) || C.recipes.has(v);
}

export function localizeAction(a: Action): Action {
  if (LOCAL_SKIP.has(a.type)) return a;
  let out: Record<string, unknown> | null = null;
  for (const f of LOCAL_FIELDS) {
    const v = (a as unknown as Record<string, unknown>)[f];
    if (typeof v !== "string" || !v || isRecordId(v)) continue;
    const l = localize(v);
    if (l !== v) (out ??= { ...a })[f] = l;
  }
  return (out as unknown as Action) ?? a;
}

/** What a team-mate who is there gets of the 經驗 for a kill (the one who struck last has it whole). */
export const TEAM_SHARE = 0.6;
/** NPCs from this 經驗 on use the 絕招 they know: how often a round begins one, and how many rounds they rest after. */
export const NPC_PERFORM_EXP = 20_000;
export const NPC_PERFORM_CHANCE = 0.25;
export const NPC_PERFORM_REST = 6;
/** Experience from which an NPC fights its plain basic skills in full (see npcMartial). */
export const NPC_MASTERY = 50_000;

/** An NPC's attributes: 15 each unless its record says otherwise. */
export function npcAttrs(def: NpcDef): Attributes {
  return { str: 15, int: 15, wis: 15, dex: 15, con: 15, spi: 15, cor: 15, cps: 15, ...def.attrs };
}

/** A fresh fighting state for an NPC, from its record. */
export function npcMartial(def: NpcDef): Martial {
  const attrs = npcAttrs(def);
  const m = newMartial(attrs);
  m.exp = def.exp ?? 0;
  m.pot = 0;
  m.money = 0;
  for (const [id, lv] of Object.entries(def.skills ?? {})) m.skills[id] = { lv, pts: 0 };
  m.enabled = { ...def.enabled };
  // a seasoned fighter's plain skills are mastered (playtest 2026-12-17: records list only basics, so 龐昱's 劍 160 fought as
  // 80, a boss far below its experience): from NPC_MASTERY experience a basic with no art enabled counts as its own art,
  // as a player's special at the same level would; small beasts and bandits keep the half
  if (m.exp >= NPC_MASTERY) for (const id of Object.keys(m.skills)) if (C.skills.get(id) && !C.skills.get(id)!.basic && !C.skills.get(id)!.art && !m.enabled[id]) m.enabled[id] = id;
  // one with an art of his own for the weapon in hand fights with that art, no stronger than the plain skill it stands on
  // (2026-12-22: 呼延灼 knew 水磨雙鞭 and never used it); what he can teach stays as his record says
  const kind = def.weapon?.kind ?? null;
  const base = C.skills.find((s) => !s.basic && !!s.moves?.length && (s.weapon ?? null) === kind);
  if (base && m.enabled[base.id] === base.id) {
    const art = Object.keys(def.skills ?? {}).map((id) => C.skills.get(id)!).filter((s) => s?.basic?.includes(base.id) && !!s.moves?.length && (s.weapon ?? null) === kind)
      .sort((x, y) => def.skills![y.id] - def.skills![x.id])[0];
    if (art) { m.skills[art.id] = { lv: m.skills[base.id].lv, pts: 0 }; m.enabled[base.id] = art.id; }
  }
  const bonus = Math.floor(Math.sqrt(m.exp));
  const set = (p: Martial["qi"], max: number) => { p.max = p.eff = p.cur = max; };
  set(m.qi, def.qi ?? m.qi.max + bonus);
  set(m.jing, m.jing.max + Math.floor(bonus / 2));
  set(m.shen, m.shen.max + Math.floor(bonus / 2));
  m.maxNeili = m.neili = effLevel(m, "force") * 10;
  m.jiali = Math.floor(effLevel(m, "force") / 4);
  return m;
}

/** An NPC line: speech (starting with 「) gets "X話：", an action is shown as is. */
/** Is this person spoken to by name (or a part of it) in the line? */
const calls = (text: string, n: NpcDef): boolean => text.includes(n.name) || ([...n.name].length > 2 && text.includes([...n.name].slice(-2).join("")));
const calledOff = (text: string, n: NpcDef): string => text.replace(n.name, "").replace([...n.name].slice(-2).join(""), "");
function say(n: NpcDef, line: string): string {
  // (in English a quotation starts with "; a line that goes on to say who speaks needs no name before it)
  const after = /^(?:「[^」]*」|"[^"]*")(.{0,40})/s.exec(line)?.[1] ?? "", own = line.startsWith('"') ? n.name.split(" ").at(-1)! : n.name.slice(-2);
  return /^[「"]/.test(line) && !after.includes(own) ? tr("{0}說：{1}", n.name, line) : line;
}

function inReach(p: Player, x: number, y: number): boolean {
  const d = Math.max(Math.abs(p.x - x), Math.abs(p.y - y));
  return d >= 1 && d <= REACH;
}

export function take(p: Player, item: string, n: number): void {
  const left = (p.inventory[item] ?? 0) - n;
  if (left > 0) { p.inventory[item] = left; return; }
  delete p.inventory[item];
  // the last one is gone: it cannot stay in hand or on the body
  if (p.martial?.wield === item) delete p.martial.wield;
  if (isWorn(p.martial, item)) takeOff(p.martial!, item);
}
