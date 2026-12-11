// Races and genders for character creation. Balance rule: every race's bonuses sum to the same total.
import type { GenderDef, RaceDef } from "../character.js";

export const RACES: RaceDef[] = [
  { id: "human",  name: "人類", hint: "最常見的種族，沒有特別優缺點，適合初學者。", bonus: {} },
  { id: "hill",   name: "山民", hint: "世代在山區生活，力大身壯，但較少讀書。", bonus: { str: 2, con: 1, int: -2, wis: -1 } },
  { id: "sylvan", name: "林族", hint: "住在深林，身手敏捷、觸覺靈敏，體格較弱。", bonus: { dex: 2, spi: 1, con: -2, str: -1 } },
];

export const GENDERS: GenderDef[] = [
  { id: "male", name: "男性" },
  { id: "female", name: "女性" },
  { id: "unknown", name: "不明" },
];
