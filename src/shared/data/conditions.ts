// Conditions of the body (ES2: poison, drunk) and drinks. A condition hurts or troubles every tick until it
// runs out or is cured (an item's food.cure).
import type { ConditionDef, LiquidDef } from "../rules/body.js";

export const CONDITIONS: ConditionDef[] = [
  {
    id: "poison", name: "中毒", perTick: { qi: -4, shen: -1 },
    start: "$N臉色一青，似乎中了毒！", tick: ["你只覺毒氣攻心，周身發冷。", "你的傷口又麻又癢，毒性慢慢擴散。"],
    end: "你身上的毒終於清了。",
  },
  {
    id: "drunk", name: "醉酒", perTick: { shen: -1 }, stagger: 0.25,
    start: "$N喝得滿臉通紅，開始有些醉意。", tick: ["你醉醺醺地打了個酒嗝。", "你覺得天旋地轉，頭重腳輕。"],
    end: "你酒醒了，頭腦清醒過來。",
  },
  // 《西遊記》 第五十三回: whoever drinks of the 子母河 feels a child stir (and only the 落胎泉 undoes it)
  {
    id: "huaitai", name: "懷胎", perTick: { qi: -2, jing: -1 },
    start: "$N喝了水，不多時肚子就疼起來，一摸，竟然鼓起了一塊！", tick: ["你肚子裡一陣絞痛，像有個血團肉塊在左右亂動。", "你捧著越來越大的肚子，直哼哼。"],
    end: "你肚子裡的東西總算化了，輕鬆了許多。",
  },
  // what weapons leave (2026-12-22, 「think about improve」: 127 arts and every one felt the same)
  {
    id: "bleed", name: "流血", perTick: {}, pct: { qi: -2 }, wound: true,
    start: "$N身上的傷口裂開，鮮血止不住地往下流！", tick: ["你的傷口還在流血，要敷藥才止得住。"],
    end: "你的傷口總算不流血了。",
  },
  // left by a 符紋 (data/sigils.ts)
  {
    id: "burning", name: "著火", perTick: {}, pct: { qi: -1 },
    start: "$N身上竄起了火苗！", tick: ["你身上還在冒煙，燙得直跳腳。"],
    end: "你把身上的火撲滅了。",
  },
  {
    id: "frozen", name: "凍僵", perTick: {}, attack: -15, guard: -15,
    start: "$N手腳結了一層白霜，動作慢了下來！", tick: ["你凍得牙關打顫，手指都不聽使喚。"],
    end: "你搓了搓手，暖回來了。",
  },
  {
    id: "numb", name: "筋骨痠麻", perTick: {}, attack: -20,
    start: "$N半邊身子都震麻了，使不上力！", tick: ["你的骨頭還在隱隱作痛，出手慢了一截。"],
    end: "你活動了一下筋骨，力氣又回來了。",
  },
  {
    id: "tangled", name: "兵器被纏", perTick: {}, attack: -30,
    start: "$N的手被牢牢纏住，一時掙不開！", tick: ["你還在用力掙脫。"],
    end: "你一使勁，總算掙脫了。",
  },
  {
    id: "cracked", name: "護身破了", perTick: {}, harm: 25,
    start: "$N胸前的護身架子被砸得散了！", tick: ["你的架子散了，每一下都結結實實打在身上。"],
    end: "你重新擺好了架子。",
  },
  {
    id: "lamed", name: "傷了腿腳", perTick: {}, guard: -25,
    start: "$N腿上中了一下，走路一瘸一拐！", tick: ["你的腿不聽使喚，躲得慢了。"],
    end: "你跺了跺腳，不疼了。",
  },
  {
    id: "opening", name: "露出破綻", perTick: {}, guard: -30,
    start: "$N腳步一亂，露出了破綻！", tick: ["你的步法亂了，處處都是破綻。"],
    end: "你穩住了腳步。",
  },
  {
    id: "winded", name: "岔了氣", perTick: {}, attack: -10, guard: -10, pct: { shen: -3 },
    start: "$N胸口一悶，岔了氣！", tick: ["你一口氣提不上來。"],
    end: "你長長吐出一口氣，順過來了。",
  },
];

export const LIQUIDS: LiquidDef[] = [
  { id: "water", name: "清水", qi: 8, jing: 8, meal: "cool" },
  { id: "wine", name: "米酒", qi: 5, condition: { id: "drunk", ticks: 8 }, meal: "courage" },
];
