// The two who beat the gong at the 混戰台, father and son, and those who take the empty seats (rules/melee.ts).
import type { NpcDef } from "../npcs.js";
export const MELEE_FOLK: NpcDef[] = [
  { id: "luomeng", name: "敲鑼的老孟", ids: ["luomeng", "gong man"], gender: "male", tags: ["藝人"], desc: "一個乾瘦的老頭，抱著一面敲凹了的銅鑼，坐在一座木台邊上。台面的木板磨得發亮，有幾塊是新換的。", home: { room: "wuguan" },
    greet: "老孟抬抬眼皮：「上台？三個人起，來多少算多少。誰打誰，沒有規矩。」", chat: ["老孟把鑼翻過來，數了數上面的凹痕，又翻回去。"],
    ask: { "混戰|規矩|台": "老孟道：「少則三個，多則十來個，一齊上，各打各的，氣剩四分之一就算輸，自己下去。最後一個站著的贏。人不夠，過路的補。一天頭三場有彩頭。」他想了想，「別急著出頭。先出頭的，人人都打他。」",
      "兒子|小孟": "「在東京敲鑼，嫌我這面鑼不夠響。」老孟哼了一聲，「鑼響有什麼用。要響得是時候。」", "~凹痕": "老孟摸著鑼上的凹痕：「一道，是一個後來再也沒有來過的人。有的是老了，有的是不想打了。也有的，是明白了。」" },
    skills: { unarmed: 30, dodge: 40, parry: 30, force: 40 }, exp: 9_000, arena: "melee" },
  { id: "luomeng2", name: "敲鑼的小孟", ids: ["luomeng2", "young gong man"], gender: "male", tags: ["藝人"], desc: "一個大嗓門的年輕人，肩上搭著紅布，手裡一面新鑼，擦得照得見人。", home: { room: "dj_field" },
    greet: "小孟把鑼一舉：「來來來，三個不嫌少，十個不嫌多！」", chat: ["小孟試敲了一下鑼，又趕緊用手捂住。"],
    ask: { "混戰|規矩|台": "小孟道：「少則三個，多則十來個，一齊上，各打各的，氣剩四分之一就下台，最後一個站著的贏。人不夠我替你找。一天頭三場有彩頭！」", "父親|老孟|爹": "小孟壓低聲音：「我爹在青石鎮。他敲鑼，從來不看台上，看台下。我問他看什麼，他說，看誰在等人回家。」" },
    skills: { unarmed: 30, dodge: 40, parry: 30, force: 40 }, exp: 9_000, arena: "melee" },
  ...["luomeng", "luomeng2"].flatMap((h) => [1, 2, 3, 4, 5, 6, 7].map((n): NpcDef => ({ id: `${h}-ke${n}`, name: "過路的江湖客", ids: [`${h}-ke${n}`], gender: "male", tags: ["武師"], desc: "一個過路的江湖客，手癢，上台來玩玩。", home: { room: h === "luomeng" ? "wuguan" : "dj_field" }, greet: "他朝你點點頭。", exp: 9_000, skills: { unarmed: 10 }, attrs: { str: 18, con: 18, dex: 18 }, ask: {}, tale: true, unranked: true, seatOf: h }))),
];
