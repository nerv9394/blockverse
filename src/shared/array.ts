// 陣形 (owner 2026-12-26: 「兩軍的話就要俯視，同有陣形」): how an army stands. After the old books of war (《孫臏兵法・十陣》: 錐行 to break, 雁行 to take from the sides, 方 to press, 圓 to hold). Of the first three each beats one and loses to one:
// 錐破方: a wedge splits a slow square. 雁破錐: the two wings close round a wedge. 方破雁: a square walks through a thin line. 圓 beats nothing and gives nothing away: fewer fall on both sides, and the men take heart again.
import { t as tr } from "./i18n.js";

export type Array_ = "fang" | "zhui" | "yan" | "yuan";
export const ARRAYS: Array_[] = ["zhui", "yan", "fang", "yuan"];
export const ARRAY_BEATS: Partial<Record<Array_, Array_>> = { zhui: "fang", yan: "zhui", fang: "yan" };
export const ARRAY_NAME: Record<Array_, string> = { fang: "方陣", zhui: "錐形", yan: "雁行", yuan: "圓陣" };
/** On its button, with what it beats. */
export const ARRAY_BUTTON: Record<Array_, string> = { fang: "方・破雁", zhui: "錐・破方", yan: "雁・破錐", yuan: "圓・固守" };
export const isArray_ = (x: unknown): x is Array_ => ARRAYS.includes(x as Array_);
/** 1: a has the better of b, -1: the worse, 0: neither. */
export const arrayClash = (a: Array_, b: Array_): number => (ARRAY_BEATS[a] === b ? 1 : ARRAY_BEATS[b] === a ? -1 : 0);
export const arrayAgainst = (b: Array_): Array_ => ARRAYS.find((x) => ARRAY_BEATS[x] === b) ?? "fang";
/** The better array: so much more falls of the other side. */
export const ARRAY_EDGE = 0.35;
/** In a 圓陣 so much of the killing is left, on both sides; and morale comes back by so much each heartbeat. */
export const ROUND_CALM = 0.55, ROUND_HEART = 3;
/** Forming up anew one is in disorder for a heartbeat, unless one has this much 兵法; with it one also sees what the other side is about to form. */
export const DRILLED = 30, DISORDER = 0.7;
/** What the other side's banners tell. */
export const arrayTold = (a: Array_): string => a === "zhui" ? tr("◇ 敵軍收成一個尖角，直指你的中軍：錐形陣。") : a === "yan" ? tr("◇ 敵軍兩翼往前張開，像一行大雁：雁行陣。") : a === "fang" ? tr("◇ 敵軍盾牌靠著盾牌，一步一步壓過來：方陣。") : tr("◇ 敵軍圍成一圈，矛頭朝外：圓陣。");
