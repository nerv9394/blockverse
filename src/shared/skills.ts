// Martial skills (XKX style): basic skills, special skills enabled onto them, learning and practice.
// Special skills belong to the masters in npcs.ts; all names and move texts are written for this game.
import type { Attributes } from "./character.js";
import { canRaise, type Martial } from "./martial.js";
import { C } from "./content.js";

/** One move of a skill. $N attacker, $n defender, $l body part, $w weapon. */
export interface Move {
  text: string;
  /** Leaves a condition (C.conditions) on whoever it hits, with this chance (default 1). */
  condition?: { id: string; ticks: number; chance?: number };
  /** Extra chance to hit, in percent. */
  hit?: number;
  /** Extra damage, in percent. */
  dmg?: number;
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
  moves?: Move[];
  /** 絕招 (perform): special moves for those who know this skill well enough. */
  performs?: PerformDef[];
  /** Texts for a dodge ($n dodges) or a parry ($n parries, $w the defender's weapon). */
  dodge?: string[];
  parry?: string[];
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
  return C.skills.find((s) => s.name === word.trim() || !!s.aliases?.includes(w))?.id ?? null;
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

/** 精 spent on one lesson, and points gained by it. */
export function lessonCost(attrs: Attributes): number {
  return Math.max(8, 30 - attrs.wis);
}
export function lessonGain(attrs: Attributes): number {
  return Math.floor((attrs.int + attrs.wis) / 3) + 1;
}

/** 氣 and 精 spent on one round of practice, and points gained by it. */
export const PRACTICE_QI = 15;
export const PRACTICE_JING = 5;
export function practiceGain(attrs: Attributes, basicLv: number): number {
  return 1 + Math.floor(basicLv / 3) + Math.floor(attrs.dex / 6);
}

/** Most lessons or practice rounds one command may ask for. */
export const REPEAT_MAX = 50;
