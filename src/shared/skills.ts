// Martial skills (XKX style): basic skills, special skills enabled onto them, learning and practice.
// Special skills belong to the masters in npcs.ts; all names and move texts are written for this game.
import type { Form } from "./forms.js";
import { traitPerk, type Character } from "./character.js";
import type { Attributes } from "./character.js";
import { canRaise, type Martial } from "./martial.js";
import { C } from "./content.js";

import { t as tr } from "./i18n.js";
/** One move of a skill. $N attacker, $n defender, $l body part, $w weapon. */
export interface Move {
  text: string;
  /** Leaves a condition (C.conditions) on whoever it hits, with this chance (default 1). */
  condition?: { id: string; ticks: number; chance?: number };
  /** Extra chance to hit, in percent. */
  hit?: number;
  /** Extra damage, in percent. */
  dmg?: number;
  /** Which of 剛 快 巧 it is, where its numbers do not say (forms.ts), and what it is called when its text has no 「name」. */
  way?: Form;
  name?: string;
}

/** A 絕招: a set of blows with more to hit / damage, a stun, or a condition; costs 內力. */
export interface PerformDef {
  name: string;
  /** Level of the skill needed. */
  minLevel: number;
  neili: number;
  /** The opening line ($N, $n, $w). */
  text: string;
  /** How many blows (default 1), and extra hit / damage in percent for each. */
  hits?: number;
  hit?: number;
  dmg?: number;
  /** Ticks the target cannot strike back. */
  stun?: number;
  /** Leaves a condition on a hit. */
  condition?: { id: string; ticks: number; chance?: number };
}

export interface SkillDef {
  id: string;
  name: string;
  /** For special skills: the basic skills it can be enabled on. Missing: it is a basic skill. */
  basic?: string[];
  /** Short words that also name it in commands (劍, 輕功…). */
  aliases?: string[];
  /** Weapon kind needed to attack with it ("sword", "blade"); missing for fists and non-attack skills. */
  weapon?: string;
  /** Its weapon bruises and breaks, it does not cut (棍, 鞭, 錘): a hit is told as a blow. */
  blunt?: boolean;
  /** Basic attack skills: what a blow of this weapon now and then leaves (刀 bleeds, 棍 numbs the bones, 鞭 tangles…). */
  leaves?: { id: string; ticks: number; chance: number };
  moves?: Move[];
  /** 絕招 (perform): special moves for those who know this skill well enough. */
  performs?: PerformDef[];
  /** Texts for a dodge ($n dodges) or a parry ($n parries, $w the defender's weapon). */
  dodge?: string[];
  parry?: string[];
  /** Of the arts of the bare hand, which kind, where it is not the fist (for the lists only). */
  hand?: "palm" | "leg" | "grip" | "throw";
  /** A skill outside fighting (技藝): 工藝, 醫術, 讀書識字, 巧技 and the arts built on them. Every family works the same:
   *  a basic skill and advanced ones on it, learnt from teachers, raised by use; the level that counts is the
   *  advanced one plus half the basic (like 武功); never enabled. */
  art?: boolean;
  /** Digging trains it (基本工藝). */
  dig?: boolean;
  /** Skills (and levels) needed before it can be learnt (煉器 needs 鍛造…). */
  requires?: Record<string, number>;
  /** Only for 修士 (劍仙篇): learnt once a spiritual root is found (`Martial.cultivator`). */
  cultivator?: boolean;
  /** An art that lets you swim: with at least this level (artLevel) water tiles (`TileDef.wade`) can be crossed, each
   *  step costing `SWIM_QI` 氣 and training it. */
  swim?: number;
  /** 筋斗雲: from this artLevel, `fly` takes you to any named spot of a place for `FLY_NEILI` 真元. */
  fly?: number;
  /** 七十二變: from this artLevel, `transform` (變) hides you from beasts for a while (`TRANSFORM_TICKS`). */
  disguise?: number;
  /** 釣魚: its artLevel widens what a line brings up (rules/fishing.ts). */
  angling?: boolean;
  /** 兵法: its artLevel makes troops you lead stronger (rules/army.ts). */
  command?: boolean;
}

/**
 * Using a 技藝 trains it, as practice trains 武功: the advanced one gains `pts` (but cannot pass its basic), the
 * basic gains 1. Returns the lines to show for any level gained.
 */
export function useArt(m: Martial, id: string, pts: number, c?: Character): string[] {
  const perk = traitPerk(c, id, (x) => C.skills.get(x)?.basic?.[0], (x) => !!C.skills.get(x)?.art);
  if (perk) pts = Math.max(pts + 1, Math.floor(pts * (100 + perk) / 100));
  const notes: string[] = [];
  const sk = C.skills.get(id);
  const base = sk?.basic?.[0];
  const up = (sid: string, n: number) => { if (improve(m, sid, n).levelled) notes.push(tr("你的{0}進步了！（現在 {1} 級）", skillName(sid), m.skills[sid].lv)); };
  if (base && (m.skills[id]?.lv ?? 0) >= (m.skills[base]?.lv ?? 0)) notes.push(tr("你的{0}火候不夠，{1}練不上去。", skillName(base), sk!.name));
  else up(id, pts);
  if (base) up(base, 1);
  return notes;
}

/** Why this skill cannot be learnt yet, or null. */
export function cannotLearn(m: Martial, id: string): string | null {
  const s = C.skills.get(id);
  if (!s) return tr("沒有這門功夫。");
  if (s.cultivator && !m.cultivator) return tr("{0}是修士的本事，凡人學不來。要先有仙緣。", s.name);
  for (const [need, lv] of Object.entries(s.requires ?? {})) {
    if ((m.skills[need]?.lv ?? 0) < lv) return tr("要先把{0}練到 {1} 級，才學得了{2}。", skillName(need), lv, s.name);
  }
  return null;
}

/** The skill digging trains (基本工藝). */
export function digSkill(): string | undefined {
  return C.skills.find((s) => !!s.dig)?.id;
}

/** Level that counts for a 技藝: an advanced one is its own level plus half its basic (like 武功). */
export function artLevel(m: Martial, id: string): number {
  const s = C.skills.get(id);
  const lv = m.skills[id]?.lv ?? 0;
  if (!s?.basic) return lv;
  return lv + Math.floor((m.skills[s.basic[0]]?.lv ?? 0) / 2);
}

/** Ids of the basic skills (records without `basic`), in data order. */
export function basicSkills(): string[] {
  return C.skills.filter((s) => !s.basic).map((s) => s.id);
}


export function skillName(id: string): string {
  return C.skills.get(id)?.name ?? id;
}

/** Find a skill by id, Chinese name or a short word for a basic skill (劍, 輕功…). */
export function findSkill(word: string): string | null {
  const w = word.trim().toLowerCase();
  if (C.skills.has(w)) return w;
  const exact = C.skills.find((s) => s.name === word.trim() || !!s.aliases?.includes(w));
  if (exact) return exact.id;
  // a name said short, its characters in order (燕飛 → 燕子飛), when only one skill fits
  const t = word.trim();
  if ([...t].length < 2 || /[a-z]/i.test(t)) return null;
  const inOrder = (name: string) => { let i = 0; for (const ch of name) if (ch === t[i]) i++; return i >= t.length; };
  const fits = C.skills.filter((s) => inOrder(s.name));
  return fits.length === 1 ? fits[0].id : null;
}

export function isBasic(id: string): boolean {
  const s = C.skills.get(id);
  return !!s && !s.basic;
}

/** Points needed to go from level lv to lv + 1 (XKX: (lv + 1)²). */
export const pointsFor = (lv: number) => (lv + 1) * (lv + 1);

export interface Improved { levelled: boolean; capped: boolean }

/** Add points to a skill; levels up when enough, unless experience caps it. */
export function improve(m: Martial, id: string, pts: number): Improved {
  const s = (m.skills[id] ??= { lv: 0, pts: 0 });
  let levelled = false;
  s.pts += pts;
  while (s.pts >= pointsFor(s.lv)) {
    if (!canRaise(s.lv, m.exp)) { s.pts = pointsFor(s.lv) - 1; return { levelled, capped: true }; }
    s.pts -= pointsFor(s.lv);
    s.lv += 1;
    levelled = true;
  }
  return { levelled, capped: false };
}

/** 精 spent on one lesson, and points gained by it. A beginner tires less over it (owner 2026-12-25, "ok": at 1,049 經驗 1,084 潛能 lay unspent, since eight lessons took all of one's 精):
 *  three tenths up to 1,000 經驗, the whole from 8,000. */
export const LESSON_EASY = 0.3, EASY_TILL = 1000, FULL_FROM = 8000;
export function lessonCost(attrs: Attributes, exp: number): number {
  const share = LESSON_EASY + (1 - LESSON_EASY) * Math.max(0, Math.min(1, (exp - EASY_TILL) / (FULL_FROM - EASY_TILL)));
  return Math.max(2, Math.ceil(Math.max(8, 30 - attrs.wis) * share));
}
export function lessonGain(attrs: Attributes): number {
  return Math.floor((attrs.int + attrs.wis) / 3) + 1;
}

/** About how many lessons a level takes, high up: a lesson then gives more, since a level asks for the square of itself (lived through 2026-12-23: from
 *  the 100th to the 101st took 900 lessons and 55 nights' sleep, and four fifths of one's days went by in bed). */
export const lessonsFor = (lv: number): number => 16 + Math.floor(lv / 2);
/** What an average head gets out of a lesson at first (`lessonGain` at 15 and 15). */
const PLAIN_GAIN = 11;
/** Points of one lesson (or, with `share`, of a round of practice worth that part of one) at this level. */
export const deeper = (lv: number, base: number, share = 1): number => Math.max(base, Math.ceil((pointsFor(lv) / lessonsFor(lv)) * share * (share === 1 ? base / PLAIN_GAIN : 1)));
/** 厚積薄發 (measured 2026-12-31 by tools/life.mjs: whoever followed the main line stood on 雲臺峰 at level 249 with arts of 95, for stories teach 經驗 much faster than anybody can take lessons, and thousands of 潛能 lay unspent):
 *  the further an art lags behind what one's 經驗 allows, the more a lesson or a round of practice gives; as much as eight times below half of it, nothing extra from nine tenths on. Never more than a level at once. */
export const CATCH_MOST = 8, CATCH_FROM = 0.5, CATCH_TILL = 0.9, CATCH_CAP = 20;
export function catchUp(lv: number, exp: number): number {
  const cap = Math.cbrt(exp * 10); if (cap < CATCH_CAP) return 1; const r = lv / cap;
  return r >= CATCH_TILL ? 1 : r <= CATCH_FROM ? CATCH_MOST : 1 + (CATCH_MOST - 1) * (CATCH_TILL - r) / (CATCH_TILL - CATCH_FROM);
}
/** Points with that taken in. */
export const caughtUp = (pts: number, lv: number, exp: number): number => { const k = catchUp(lv, exp); return k === 1 ? pts : Math.max(pts, Math.min(pointsFor(lv), Math.round(pts * k))); };
/** 潛能 a lesson takes: more, the higher one stands. */
export const lessonPot = (lv: number, exp = 0): number => Math.round((1 + Math.floor(lv / 25)) * (exp ? (1 + catchUp(lv, exp)) / 2 : 1));

/** 氣 and 精 spent on one round of practice, and points gained by it. */
export const PRACTICE_QI = 15;
export const PRACTICE_JING = 5;
export function practiceGain(attrs: Attributes, basicLv: number): number {
  return 1 + Math.floor(basicLv / 3) + Math.floor(attrs.dex / 6);
}

/** Most lessons or practice rounds one command may ask for. */
export const REPEAT_MAX = 50;
