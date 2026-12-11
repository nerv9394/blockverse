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
}



export interface GenderDef { id: string; name: string }

/** A trait a description may bring out (C.traits): its words, and what it adds. */
export interface TraitDef { id: string; name: string; words: string[]; bonus: Partial<Attributes> }

/** Most traits one description may bring out. */
export const TRAIT_MAX = 2;

/** The traits a description brings out: the earliest mentioned first, at most TRAIT_MAX. */
export function findTraits(desc: string): string[] {
  const hits: [number, string][] = [];
  for (const t of C.traits.list()) {
    const at = Math.min(...t.words.map((w) => { const i = desc.indexOf(w); return i < 0 ? Infinity : i; }));
    if (at !== Infinity) hits.push([at, t.id]);
  }
  return hits.sort((a, b) => a[0] - b[0]).slice(0, TRAIT_MAX).map(([, id]) => id);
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
  /** 天命 drawn at birth (C.destinies); missing for characters made before there were any. */
  destiny?: string;
}

export const DESC_MAX_CHARS = 200;
export const DESC_MAX_LINES = 8;
export const NAME_MAX = 8;
const BANNED_NAMES = ["你", "妳", "我", "他", "她", "牠", "它"];

/** Roll 13–18 for each attribute, as ES2 humans do, from a roll number the caller picks. */
export function rollAttributes(roll: number, race: string): Attributes {
  const bonus = C.races.get(race)?.bonus ?? {};
  const out = {} as Attributes;
  ATTRS.forEach(([id], i) => {
    out[id] = 13 + Math.floor(hash2(roll, i, 7919) * 6) + (bonus[id] ?? 0);
  });
  return out;
}

export function checkName(name: string): string | null {
  const n = name.trim();
  if (!n) return tr("名字不能空白。");
  if ([...n].length > NAME_MAX) return tr("名最多 {0} 個字。", NAME_MAX);
  if (/[\s<>&"'`]/.test(n)) return tr("名字不能有空格或符號。");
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
  return tr("{0}{1}是一位{2}{3}，外表看起來{4}。", self, c.name, race, gender, body);
}
