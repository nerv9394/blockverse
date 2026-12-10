// Character creation, modelled on ES2's login flow: race, gender (appearance only),
// display name, eight rolled attributes, and a free-text description.
import { hash2 } from "./noise.js";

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

export const RACES: RaceDef[] = [
  { id: "human",  name: "人類", hint: "最常見嘅種族，冇特別優缺點，啱初學者。", bonus: {} },
  { id: "hill",   name: "山民", hint: "世代喺山區生活，力大身壯，但較少讀書。", bonus: { str: 2, con: 1, int: -2, wis: -1 } },
  { id: "sylvan", name: "林族", hint: "住喺深林，身手敏捷、觸覺靈敏，體格較弱。", bonus: { dex: 2, spi: 1, con: -2, str: -1 } },
];

export const GENDERS = [
  { id: "male", name: "男性" },
  { id: "female", name: "女性" },
  { id: "unknown", name: "不明" },
] as const;
export type GenderId = (typeof GENDERS)[number]["id"];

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
  const bonus = RACES.find((r) => r.id === race)?.bonus ?? {};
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
  const race = RACES.find((r) => r.id === c.race)?.name ?? "人類";
  const gender = GENDERS.find((g) => g.id === c.gender)?.name ?? "不明";
  const body = c.attrs.con >= 17 ? "身形壯健" : c.attrs.dex >= 17 ? "身手輕盈" : c.attrs.int >= 17 ? "一臉書卷氣" : "樣貌平平";
  const self = c.desc ? c.desc.trim() + "\n" : "";
  return `${self}${c.name}係一位${race}${gender}，外表睇落${body}。`;
}
