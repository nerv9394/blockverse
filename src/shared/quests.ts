// Quests: what one is (C.quests records) and how a character's quest log is kept.
import type { Array_ } from "./array.js";
import type { Rec } from "./registry.js";

import type { TaleStage } from "./rules/tale.js";
import { t as tr } from "./i18n.js";
/** Another way through a 迷題: the same fields as a secret goal's conditions. */
export interface SecretAlt {
  room?: string; text?: string; night?: boolean; wear?: string; wield?: string; carry?: string; words?: string[];
  shichen?: number[]; weather?: string[]; moveTo?: string; minSkill?: { id: string; level: number }; noArmy?: boolean;
  guise?: boolean; clean?: boolean; condition?: string;
}

export interface QuestDef extends Rec {
  /** The bout of the dream, fought at last (rules/dream.ts). */
  dream?: boolean;
  name: string;
  /** Whom to go to first for what it takes, where the errand itself does not say (an art to be learnt, and to what level). Told straight (rules/whom.ts). */
  seek?: { npc: string; art: string; lv: number }[];
  /** NPC id of who gives it and takes the report. */
  giver: string;
  /** What the giver says when handing it out, and when it is done. */
  intro: string;
  done: string;
  goal: { kill: { npc: string; count: number } } | { bring: { item: string; count: number } } | { visit: { room: string; name: string } }
    | { skill: { id: string; level: number } }
    /** A 迷題: be in `room` (at night / wearing an item / wielding one / saying one of `words` there, where "A+B" needs both); `hint` is all the
     *  quest log says, `text` is what happens when it comes true. */
    | { secret: { room: string; hint: string; text: string; night?: boolean; wear?: string; wield?: string; carry?: string; words?: string[];
      /** Only in these 時辰 (0 = 子 … 11 = 亥), e.g. [0] for 三更. */
      shichen?: number[];
      /** Only in one of these weathers (C.weathers ids). */
      weather?: string[];
      /** Patience: stay this many heartbeats with every condition holding and without a word (saying anything starts
       *  it over; leaving does too). */
      waits?: number;
      /** Where it takes you when it comes true (through the waterfall into 水簾洞). */
      moveTo?: string;
      /** Only with this skill at least this level (舉石 needs strength in the fists). */
      minSkill?: { id: string; level: number };
      /** Only with no troops at your back (空城計). */
      noArmy?: boolean;
      /** Only in a borrowed shape (`transform`: 七十二變, 三十六變). */
      guise?: boolean;
      /** Only with clean hands: no 貪名 (`Martial.taint`) at all (「歸宜潔持，否則不驗」). */
      clean?: boolean;
      /** Only while under this condition (C.conditions id: drunk under the 古槐 for 南柯). */
      condition?: string;
      /** Other ways to the same end (one way is the story's; another may be a thing, a skill or a trick of your own): each
       *  holds its own conditions (no `waits`); `room` defaults to the main one, `text` and `moveTo` too. */
      alt?: SecretAlt[] } }
    /** 攻城: lead troops against `men` defenders (each counted `wall` times) from `room`; `moveTo` when it falls. */
    /** 守城 (`hold`): you defend `room` against `waves` waves of `men` each, and `wall` counts for your side instead. */
    | { siege: { room: string; name: string; men: number; wall?: number; hint: string; text: string; moveTo?: string; hold?: boolean; waves?: number } }
    /** Told in stages, with clues, a road, a clock and choices (rules/tale.ts). */
    | { tale: { stages: TaleStage[] } };
  /** A tale's endings, each with its own farewell and (else the errand's) reward. */
  endings?: Record<string, { done: string; reward?: QuestDef["reward"] }>;
  reward: { exp?: number; pot?: number; money?: number; item?: { id: string; count: number }; items?: { id: string; count: number }[]; cultivator?: boolean;
    /** The map of the whole 江湖 (rules/atlas.ts). */
    atlas?: boolean;
    /** 功名 granted (C.degrees id; never lowers what is held). */
    degree?: string;
    /** 革去功名: every degree of this track is taken away. */
    strip?: string;
    /** 正邪 moved (+ 正氣, − 邪氣). */
    virtue?: number;
    /** 貪名 gained (a bribe taken): at TAINT_IMPEACH the 御史 has your posts. */
    taint?: number;
    /** The throne (rules/throne.ts): `shan` 禪讓 (rightful) or `cuan` 謀反 (every day the realm sends armies against you). */
    throne?: "shan" | "cuan" };
  /** No harder terms for this one: its foe is no fighter (rules/dare.ts). */
  plain?: boolean;
  /** Given once, for doing it at 絕. */
  prize?: string;
  /** May be taken again after it is done. */
  repeat?: boolean;
  /** Another quest that must be done first. */
  needs?: string;
  /** Experience needed before it is offered. */
  minExp?: number;
  /** A step of the 引導劇情 (the newcomer's first steps), in this order; `guide` points to the next one. */
  guide?: number;
  /** Offered only to those holding this degree (or higher in its track). */
  degree?: string;
  /** Offered only to disciples of this line (the master's `master.family`, e.g. 闡教 or 截教). */
  family?: string;
  /** 正邪: offered only to those whose virtue is at least `min` / at most `max`. */
  virtue?: { min?: number; max?: number };
  /** 凡間事 (功名, posts, lawsuits, wars): a 修士 from an `aloof` realm (金丹) no longer takes it up. */
  mortal?: boolean;
  /** Offered only to 修士. */
  cultivator?: boolean;
  /** Offered from this 境界 on (its place in `C.realms`); whoever reaches it is told who would like to speak to him. */
  realm?: number;
  /** An item taken from you when you report (a child handed back, a found treasure). */
  takes?: string;
  /** Must be done within this many heartbeats of taking it (溫酒斬華雄: before the wine cools), or it fails. */
  within?: number;
  /** Text told when time runs out. */
  late?: string;
  /** Handed over when the quest is taken (a letter to deliver, a token); taken back on report or giveup. */
  gives?: { id: string; count: number };
  /** Offered only when the giver is asked about this topic (a word found out elsewhere), never by plain 任務. */
  askTopic?: string;
  /** 對立: quests on the other side. Doing this one fails any of them in hand and closes them for good (and the
   *  other way round). */
  against?: string[];
  /** Reported to someone else than the giver (NPC id): no walking back only to be sent on. */
  reportTo?: string;
  /** Offered only to those born to one of these peoples (C.races ids): 身世. */
  race?: string[];
  /** Offered only to characters born with one of these 天命. */
  destiny?: string[];
}

/** One quest in hand, with its progress. */
export interface ActiveQuest { id: string; progress: number; waited?: number; since?: number;
  /** Harder terms (rules/dare.ts): 險 1, 絕 2; the time it must be done by, and the time a lost bout may be tried again. */
  dare?: 1 | 2; by?: number; rest?: number;
  /** 攻城: defenders left, and heartbeats since the troops last ate. */
  foe?: number; fed?: number; wave?: number;
  /** The other side's 陣形, for how many heartbeats more, and what comes next. */
  arr?: { f: Array_; left: number; next: Array_ };
  /** A tale: the stage, the clues found in it (choice numbers), steps on the road, whether its scene was told, and how it ended. */
  stage?: number; clues?: number[]; walked?: number; told?: boolean; ending?: string;
  /** 重走舊事 (rules/gallery.ts): done before, for the people in it alone. */
  again?: boolean;
  /** Words said in vain where one was wanted (rules/riddle.ts): help comes the sooner. */
  tries?: number;
  /** The ways to try were looked at; and: what was wanted was said out of one's own head, which pays better (rules/riddle.ts). */
  helped?: boolean; wise?: boolean }

/** A character's quests: those in hand (several at once, up to QUEST_MAX), and how many times each was done. */
export interface QuestLog {
  /** Older saves: the single quest in hand (read by `actives`, moved into `list` on the next change). */
  active?: ActiveQuest;
  list?: ActiveQuest[];
  done: Record<string, number>;
  /** How each tale ended, for the ones after it (`TaleChoice.ended`). */
  ends?: Record<string, string>;
  /** The hardest terms each errand was done on (rules/dare.ts). */
  feats?: Record<string, 1 | 2>;
  /** Quests closed for good: an opposed one (`against`) was done first. */
  failed?: string[];
}

/** How many quests a character may carry at once. */
export const QUEST_MAX = 5;
/** Heartbeats one has to wait in silence for an errand that asks it: as many as its story says, but never more than twenty seconds (owner 2026-12-31: 「等 20 秒，快轉就 ok」). */
export const WAIT_MAX = 10;
export const waitOf = (s: { waits?: number }): number => Math.min(s.waits ?? 0, WAIT_MAX);

/** The quests in hand. */
export function actives(log?: QuestLog): ActiveQuest[] {
  return log?.list ?? (log?.active ? [log.active] : []);
}

/** Take one up. */
export function addActive(log: QuestLog, a: ActiveQuest): void {
  log.list = [...actives(log), a];
  delete log.active;
}

/** Put one down (done, failed or given up). */
export function dropActive(log: QuestLog, id: string): void {
  const rest = actives(log).filter((a) => a.id !== id);
  delete log.active;
  if (rest.length) log.list = rest; else delete log.list;
}

/** How far a quest is, in words. */
/** Who takes the report. */
export const closerOf = (q: QuestDef): string => q.reportTo ?? q.giver;
export function goalText(q: QuestDef, progress: number, itemName: (id: string) => string, npcName: (id: string) => string, skillOf?: (id: string) => { name: string; level: number }): string {
  const g = q.goal;
  if ("skill" in g) { const s = skillOf?.(g.skill.id); return tr("把{0}練到 {1} 級（現在 {2} 級）", s?.name ?? g.skill.id, g.skill.level, s?.level ?? 0); }
  if ("kill" in g) return tr("殺{0}（{1}/{2}）", npcName(g.kill.npc), Math.min(progress, g.kill.count), g.kill.count);
  if ("bring" in g) return tr("帶{0}件{1}回來", g.bring.count, itemName(g.bring.item));
  if ("secret" in g) return progress ? tr("{0}（辦成了）", g.secret.hint) : g.secret.hint;
  if ("siege" in g) return progress ? tr("{0}（攻下來了）", g.siege.hint) : g.siege.hint;
  if ("tale" in g) return g.tale.stages[0].hint;
  return tr("去{0}{1}", g.visit.name, progress ? tr("（去過了）") : "");
}

/** Share of one's own 經驗 (and of it again, for 潛能) that a story is worth at the least, and the most that can come to. Survey of
 *  2026-12-23 (owner: 「先改善任務」): 305 of 425 errands are open from the start and paid a master what they pay a beginner. */
export const STORY_SHARE = 0.015, STORY_MOST = 9_000; // (owner 2026-12-24: late on, stories and roads before training)
/** What a story pays someone of this much 經驗: never less than its record says. (Jobs that repeat pay what they pay.) */
export function grown(r: { exp?: number; pot?: number }, exp: number): { exp?: number; pot?: number } {
  const least = Math.min(STORY_MOST, Math.floor(exp * STORY_SHARE));
  return { ...(r.exp && r.exp < least ? { exp: least } : {}), ...(r.pot && r.pot < least / 2 ? { pot: Math.floor(least / 2) } : {}) };
}
