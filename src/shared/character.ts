// Character creation, modelled on ES2's login flow: race, gender (appearance only),
// display name, eight rolled attributes, and a free-text description.
import { hash2 } from "./noise.js";
import { C } from "./content.js";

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
export type GenderId = string;

export interface Character {
  name: string;
  race: string;
  gender: GenderId;
  attrs: Attributes;
  /** What others see with `look <name>`. Up to 8 lines / 200 characters, as in ES2. */
  desc: string;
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
  if (!n) return "名唔可以留空。";
  if ([...n].length > NAME_MAX) return `名最多 ${NAME_MAX} 個字。`;
  if (/[\s<>&"'`]/.test(n)) return "名唔可以有空格或者符號。";
  if (BANNED_NAMES.some((b) => n === b)) return "呢個名唔可以用。";
  return null;
}

export function checkDesc(desc: string): string | null {
  if ([...desc].length > DESC_MAX_CHARS || desc.split("\n").length > DESC_MAX_LINES) {
    return `描述太長，請控制喺 ${DESC_MAX_LINES} 行、${DESC_MAX_CHARS} 字以內。`;
  }
  return null;
}

/** One-line look at a character, in the style of ES2's look command. */
export function describeCharacter(c: Character): string {
  const race = C.races.get(c.race)?.name ?? c.race;
  const gender = C.genders.get(c.gender)?.name ?? "";
  const body = c.attrs.con >= 17 ? "身形壯健" : c.attrs.dex >= 17 ? "身手輕盈" : c.attrs.int >= 17 ? "一臉書卷氣" : "樣貌平平";
  const self = c.desc ? c.desc.trim() + "\n" : "";
  return `${self}${c.name}係一位${race}${gender}，外表睇落${body}。`;
}
