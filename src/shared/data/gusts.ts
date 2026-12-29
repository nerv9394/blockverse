// 特別場境 (owner 2026-12-29: 「呢d係特別場境再加」): places where the wind itself is in the way. The rules are in rules/gust.ts. Shown through `tr`.
// 黃風嶺 (《西遊記》 第二十回): the wind comes out of the cave and blows away from it on every side.
export interface GustDef {
  id: string;
  /** The room it comes out of, how far from there it is felt, and how far what it uncovers lies. */
  room: string; far: number; strew: number;
  /** Rooms it never enters. */
  still: string[];
  /** Heartbeats: quiet, then the sign of it, then the wind. */
  calm: number; sign: number; blow: number;
  /** What it uncovers: [the common thing, the rare one], how many a turn, and how often the rare one. */
  finds: [string, string]; count: number; rare: number;
  /** As the sky shows it, and what is told: it comes, it blows, it is over; a step against it; one let by. */
  name: string; sky: string; coming: string; blows: string; over: string; back: string; along: string;
}
export const GUSTS: GustDef[] = [
  { id: "huangfeng", room: "hfl_dong", far: 18, strew: 11, still: ["hfl_dong"], calm: 13, sign: 3, blow: 9, finds: ["fenglengshi", "liulipian"], count: 2, rare: 0.3,
    name: "黃風", sky: "黃風捲著沙子撲過來，伸手看不見五指。",
    coming: "遠處的沙子忽然都靜了，靜得不對勁。風要來了！（躲到石頭背風的一面；沒有石頭，就站住別動。）",
    blows: "黃風從山頂的洞裡捲出來，天一下子黃了，四周什麼也看不見。",
    over: "風停了。沙地給翻過一遍，不知道露出了什麼。",
    back: "你頂著風踏出一步，給風推了回來。", along: "風在背後一推，你多跑了一步。" },
];
