// Martial skills (XKX style): basic skills, special skills enabled onto them, learning and practice.
// Special skills belong to the masters in npcs.ts; all names and move texts are written for this game.
import type { Attributes } from "./character.js";
import { canRaise, type Martial } from "./martial.js";

/** One move of a skill. $N attacker, $n defender, $l body part, $w weapon. */
export interface Move {
  text: string;
  /** Extra chance to hit, in percent. */
  hit?: number;
  /** Extra damage, in percent. */
  dmg?: number;
}

export interface SkillDef {
  id: string;
  name: string;
  /** For special skills: the basic skills it can be enabled on. Missing: it is a basic skill. */
  basic?: string[];
  /** Weapon kind needed to attack with it ("sword", "blade"); missing for fists and non-attack skills. */
  weapon?: string;
  moves?: Move[];
  /** Texts for a dodge ($n dodges) or a parry ($n parries, $w the defender's weapon). */
  dodge?: string[];
  parry?: string[];
}

export const BASIC_SKILLS = ["unarmed", "sword", "blade", "parry", "dodge", "force"] as const;
export type BasicSkill = (typeof BASIC_SKILLS)[number];
/** Basic skills that attack, and the weapon kind each needs (unarmed: none). */
export const ATTACK_SKILLS: Record<string, string | null> = { unarmed: null, sword: "sword", blade: "blade" };

export const SKILLS: Record<string, SkillDef> = {
  unarmed: {
    id: "unarmed", name: "基本拳腳",
    moves: [
      { text: "$N揮拳打向$n嘅$l。" },
      { text: "$N提起右腳，一腳踢向$n嘅$l。" },
      { text: "$N雙拳齊出，搥向$n嘅$l。" },
    ],
    parry: ["$n雙手一格，擋開咗呢招。"],
  },
  sword: {
    id: "sword", name: "基本劍法", weapon: "sword",
    moves: [{ text: "$N舉起$w，一劍劈向$n嘅$l。" }, { text: "$N$w一挺，直刺$n嘅$l。" }],
    parry: ["$n用$w一撥，架開咗呢招。"],
  },
  blade: {
    id: "blade", name: "基本刀法", weapon: "blade",
    moves: [{ text: "$N揮動$w，斬向$n嘅$l。" }, { text: "$N$w一翻，橫削$n嘅$l。" }],
    parry: ["$n用$w一擋，「噹」一聲格開咗呢招。"],
  },
  parry: { id: "parry", name: "基本招架", parry: ["$n見招拆招，擋開咗呢一擊。"] },
  dodge: { id: "dodge", name: "基本輕功", dodge: ["$n向旁邊一閃，避開咗。", "$n身子一縮，呢招落咗空。"] },
  force: { id: "force", name: "基本內功" },

  // 南俠展昭
  nanxiajian: {
    id: "nanxiajian", name: "南俠劍法", basic: ["sword", "parry"], weapon: "sword",
    moves: [
      { text: "$N身形一晃，使出一招「穿簾燕」，$w斜斜刺向$n嘅$l。", hit: 10 },
      { text: "$N一招「夜雨敲窗」，$w點點寒光，籠罩住$n嘅$l。", hit: 5, dmg: 10 },
      { text: "$N猛然撲前，一招「靈貓撲鼠」，$w快如閃電，直取$n嘅$l！", hit: 15, dmg: 15 },
      { text: "$N使出「孤燈照壁」，$w一劍平平推出，指住$n嘅$l。", dmg: 20 },
    ],
    parry: ["$n$w一圈，使出「閉門推月」，將呢招輕輕帶開。"],
  },
  yanzifei: {
    id: "yanzifei", name: "燕子飛", basic: ["dodge"],
    dodge: [
      "$n一個「燕子三抄水」，身形輕輕一折，避開咗呢招。",
      "$n腳尖一點，好似燕子掠過水面，已經飄開咗幾尺。",
      "$n身子一縱，喺半空打個轉，輕輕落喺一旁。",
    ],
  },
  // 北俠歐陽春
  qibaodao: {
    id: "qibaodao", name: "七寶刀法", basic: ["blade", "parry"], weapon: "blade",
    moves: [
      { text: "$N大喝一聲，一招「七星落地」，$w化作七道刀光，斬向$n嘅$l。", dmg: 20 },
      { text: "$N刀鋒一轉，使出「寶光照夜」，$w挾住一陣風聲劈向$n嘅$l。", hit: 10, dmg: 10 },
      { text: "$N紫鬚飄動，一招「紫髯拂雪」，$w輕輕一拖，抹向$n嘅$l。", hit: 15 },
    ],
    parry: ["$n$w一豎，使出「金鎖橫江」，牢牢封住呢招。"],
  },
  beixiaxinfa: { id: "beixiaxinfa", name: "北俠心法", basic: ["force"] },
  // 虬髯客
  qiuranquan: {
    id: "qiuranquan", name: "虬髯拳", basic: ["unarmed", "parry"],
    moves: [
      { text: "$N赤鬚一張，一招「虬龍出海」，右拳轟向$n嘅$l！", dmg: 20 },
      { text: "$N身子一側，使出「醉擲金樽」，左掌斜劈$n嘅$l。", hit: 10 },
      { text: "$N雙拳連環，一招「扶餘破浪」，一浪接一浪咁打向$n嘅$l。", hit: 5, dmg: 15 },
    ],
    parry: ["$n大笑一聲，左臂一攔，硬生生擋住呢招。"],
  },
  fuyuxinfa: { id: "fuyuxinfa", name: "扶餘心法", basic: ["force"] },
  talangbu: {
    id: "talangbu", name: "踏浪步", basic: ["dodge"],
    dodge: ["$n腳下好似踩住浪頭，一起一伏，已經閃咗開去。", "$n向後一仰，好似海浪退潮，避開咗呢招。"],
  },
};

export function skillName(id: string): string {
  return SKILLS[id]?.name ?? id;
}

const ALIASES: Record<string, string> = {
  拳: "unarmed", 拳腳: "unarmed", 劍: "sword", 劍法: "sword", 刀: "blade", 刀法: "blade",
  招架: "parry", 輕功: "dodge", 內功: "force",
};

/** Find a skill by id, Chinese name or a short word for a basic skill (劍, 輕功…). */
export function findSkill(word: string): string | null {
  const w = word.trim().toLowerCase();
  if (SKILLS[w]) return w;
  if (ALIASES[w]) return ALIASES[w];
  return Object.values(SKILLS).find((s) => s.name === word.trim())?.id ?? null;
}

export function isBasic(id: string): boolean {
  return !!SKILLS[id] && !SKILLS[id].basic;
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
