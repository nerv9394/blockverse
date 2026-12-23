// Character creation, modelled on ES2's login flow: race, gender (appearance only),
// display name, eight rolled attributes, and a free-text description.
import { hash2 } from "./noise.js";
import { C } from "./content.js";

import { t as tr } from "./i18n.js";
export const ATTRS = [
  ["str", "膂力"], ["int", "學識"], ["wis", "悟性"], ["dex", "敏捷"],
  ["con", "體格"], ["spi", "靈性"], ["cor", "膽識"], ["cps", "定力"],
] as const;
export type AttrId = (typeof ATTRS)[number][0];
export type Attributes = Record<AttrId, number>;

export interface RaceDef {
  id: string;
  name: string;
  hint: string;
  /** Added to rolled attributes; every race's bonuses sum to the same total, to keep balance. */
  bonus: Partial<Attributes>;
  /** A turn for some skill families. (Not for all 武功: a perk is worth a point at least, a tenth of a lesson, however small.) */
  perk?: { skills: string[]; pct: number };
  look?: string;
}

export interface GenderDef { id: string; name: string }

/** A trait a description may bring out (C.traits): its words, and what it adds. */
export interface TraitCue {
  /** A pattern (regular expression source) to look for. */
  re: string;
  w: number;
  /** For hidden traits: what kind of wording this is; they need several kinds. */
  group?: string;
}
export interface TraitDef {
  id: string;
  name: string;
  /** Attribute points it adds (visible traits). */
  bonus: Partial<Attributes>;
  cues: TraitCue[];
  /** Score it needs. */
  need: number;
  /** Never named to the player; needs `groups` kinds of wording and gives a `perk`. */
  hidden?: boolean;
  groups?: number;
  /** More from lessons, practice and books: in these skill families (by basic or id), or in all 武功. */
  perk?: { skills?: string[]; martial?: boolean; pct: number };
}

/** Most traits one description may bring out (visible ones; a hidden one may come besides). */
export const TRAIT_MAX = 2;
/** A hidden trait needs at least this long a description. */
export const HIDDEN_MIN_CHARS = 16;
/** Words that, just before a cue, turn it around: 「不算高大」. */
const NEGATION = /(不|沒|没|無|未|毫無|並非|不算|不太|談不上|唔)$/;

/** How strongly a description shows a trait: score, first place, and the kinds of wording found. */
function score(desc: string, t: TraitDef): { score: number; at: number; groups: Set<string> } {
  let total = 0, at = Infinity;
  const groups = new Set<string>();
  for (const cue of t.cues) {
    let n = 0;
    for (const m of desc.matchAll(new RegExp(cue.re, "g"))) {
      const i = m.index ?? 0;
      if (NEGATION.test(desc.slice(Math.max(0, i - 3), i))) continue;
      total += cue.w; at = Math.min(at, i);
      if (cue.group) groups.add(cue.group);
      if (++n >= 2) break;
    }
  }
  return { score: total, at, groups };
}

/** What a description brings out: visible traits (the strongest first, at most TRAIT_MAX) and maybe one hidden. */
export function readTraits(desc: string): { traits: string[]; hidden?: string } {
  const text = desc.replace(/\s+/g, "");
  const shown = C.traits.filter((t) => !t.hidden)
    .map((t) => ({ t, ...score(text, t) }))
    .filter((x) => x.score >= x.t.need)
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .slice(0, TRAIT_MAX).map((x) => x.t.id);
  const hidden = text.length < HIDDEN_MIN_CHARS ? undefined : C.traits.filter((t) => !!t.hidden)
    .map((t) => ({ t, ...score(text, t) }))
    .filter((x) => x.score >= x.t.need && x.groups.size >= (x.t.groups ?? 2))
    .sort((a, b) => b.score - a.score || a.at - b.at)[0]?.t.id;
  return { traits: shown, ...(hidden ? { hidden } : {}) };
}

/** The visible traits a description brings out. */
export function findTraits(desc: string): string[] {
  return readTraits(desc).traits;
}

/** % more from lessons, practice and books in this skill, from a hidden trait and from one's race. */
export function traitPerk(c: Character | undefined, skill: string, basicOf: (id: string) => string | undefined, isArt: (id: string) => boolean): number {
  const fam = basicOf(skill) ?? skill, of = (perk?: { skills?: string[]; martial?: boolean; pct: number }): number => (!perk ? 0 : (perk.martial && !isArt(skill)) || perk.skills?.includes(fam) || perk.skills?.includes(skill) ? perk.pct : 0);
  return of(c?.hidden ? C.traits.get(c.hidden)?.perk : undefined) + of(c ? C.races.get(c.race)?.perk : undefined);
}

/** What some traits add, all together. */
export function traitBonus(ids: string[]): Partial<Attributes> {
  const out: Partial<Attributes> = {};
  for (const id of ids) for (const [k, v] of Object.entries(C.traits.get(id)?.bonus ?? {})) out[k as AttrId] = (out[k as AttrId] ?? 0) + (v ?? 0);
  return out;
}

export function traitNames(ids: string[] | undefined): string {
  const attr = (k: string) => tr(ATTRS.find(([id]) => id === k)?.[1] ?? k);
  return (ids ?? []).map((id) => {
    const t = C.traits.get(id);
    return t ? `「${t.name}」（${Object.entries(t.bonus).map(([k, v]) => `${attr(k)}+${v}`).join("、")}）` : id;
  }).join("");
}
export type GenderId = string;

export interface Character {
  name: string;
  race: string;
  gender: GenderId;
  attrs: Attributes;
  /** What others see with `look <name>`. Up to 8 lines / 200 characters, as in ES2. */
  desc: string;
  /** Traits the first description brought out (missing until a description is first written). */
  traits?: string[];
  /** A hidden trait it brought out, never named to the player. */
  hidden?: string;
  /** 天命 drawn at birth (C.destinies); missing for characters made before there were any. */
  destiny?: string;
}

export const DESC_MAX_CHARS = 200;
export const DESC_MAX_LINES = 8;
export const NAME_MAX = 8;
/** How wide a name is: a character is two, a letter one, so eight characters or sixteen letters (the itch.io page brings players called Alexander, 2026-12-23). */
export const nameWidth = (n: string): number => [...n].reduce((w, c) => w + (c.codePointAt(0)! < 0x250 ? 1 : 2), 0);
/** As much of a name as `width` holds. */
export function nameCut(n: string, width: number): string {
  let out = "";
  for (const c of n) { if (nameWidth(out + c) > width) break; out += c; }
  return out;
}
const BANNED_NAMES = ["你", "妳", "我", "他", "她", "牠", "它"];

/** Roll 13–18 for each attribute, as ES2 humans do, from a roll number the caller picks. */
/** The eight attributes before the race's bonus add up to between these (owner 2026-12-17: 「應該要 within 一個 total max and
 *  min」): a reroll reshuffles where the points go, it no longer piles them all high. */
export const ATTR_TOTAL_MIN = 120;
export const ATTR_TOTAL_MAX = 128;

/** `total`: keep the sum inside ATTR_TOTAL_MIN..MAX (every character made since 2026-12-17; older `create` actions in a
 *  journal replay without it, as they were rolled). */
export function rollAttributes(roll: number, race: string, total = false): Attributes {
  const bonus = C.races.get(race)?.bonus ?? {};
  const raw = ATTRS.map(([, ], i) => 13 + Math.floor(hash2(roll, i, 7919) * 6));
  if (total) {
    // pull the sum into range one point at a time, the attribute chosen by the roll each time (13..18 kept)
    let sum = raw.reduce((a, b) => a + b, 0);
    for (let k = 0; sum > ATTR_TOTAL_MAX || sum < ATTR_TOTAL_MIN; k++) {
      const i = Math.floor(hash2(roll, k, 104729) * raw.length);
      if (sum > ATTR_TOTAL_MAX && raw[i] > 13) { raw[i]--; sum--; }
      else if (sum < ATTR_TOTAL_MIN && raw[i] < 18) { raw[i]++; sum++; }
    }
  }
  const out = {} as Attributes;
  ATTRS.forEach(([id], i) => { out[id] = raw[i] + (bonus[id] ?? 0); });
  return out;
}

export function checkName(name: string): string | null {
  const n = name.trim();
  if (!n) return tr("名字不能空白。");
  if (nameWidth(n) > NAME_MAX * 2) return tr("名最多 {0} 個字，或 {1} 個英文字母。", NAME_MAX, NAME_MAX * 2);
  // no brackets or quotes either: a name like 【閒聊】展昭 would pass for a channel line (owner 2026-12-17: hack channel)
  if (/[\s<>&"'`【】「」『』〔〕［］：:\p{Cc}\p{Cf}]/u.test(n)) return tr("名字不能有空格或符號。");
  if (BANNED_NAMES.some((b) => n === b)) return tr("這個名字不能用。");
  return null;
}

export function checkDesc(desc: string): string | null {
  if ([...desc].length > DESC_MAX_CHARS || desc.split("\n").length > DESC_MAX_LINES) {
    return tr("描述太長，請控制在 {0} 行、{1} 字以內。", DESC_MAX_LINES, DESC_MAX_CHARS);
  }
  return null;
}

/** One-line look at a character, in the style of ES2's look command. */
export function describeCharacter(c: Character): string {
  const race = C.races.get(c.race)?.name ?? c.race;
  const gender = C.genders.get(c.gender)?.name ?? "";
  const body = c.attrs.con >= 17 ? tr("身形壯健") : c.attrs.dex >= 17 ? tr("身手輕盈") : c.attrs.int >= 17 ? tr("一臉書卷氣") : tr("樣貌平平");
  const self = c.desc ? c.desc.trim() + "\n" : "";
  const look = C.races.get(c.race)?.look;
  return tr("{0}{1}是一位{2}{3}，外表看起來{4}。", self, c.name, race, gender, body) + (look ? tr(look) : "");
}
