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
];

export const LIQUIDS: LiquidDef[] = [
  { id: "water", name: "清水", qi: 8, jing: 8, meal: "cool" },
  { id: "wine", name: "米酒", qi: 5, condition: { id: "drunk", ticks: 8 }, meal: "courage" },
];
