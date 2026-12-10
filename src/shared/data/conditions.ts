// Conditions of the body (ES2: poison, drunk) and drinks. A condition hurts or troubles every tick until it
// runs out or is cured (an item's food.cure).
import type { ConditionDef, LiquidDef } from "../rules/body.js";

export const CONDITIONS: ConditionDef[] = [
  {
    id: "poison", name: "中毒", perTick: { qi: -4, shen: -1 },
    start: "$N臉色一青，似乎中咗毒！", tick: ["你只覺毒氣攻心，周身發冷。", "你嘅傷口又麻又痕，毒性慢慢散開。"],
    end: "你身上嘅毒終於清咗。",
  },
  {
    id: "drunk", name: "醉酒", perTick: { shen: -1 }, stagger: 0.25,
    start: "$N飲到面紅紅，開始有啲醉意。", tick: ["你醉醺醺咁打咗個酒呃。", "你覺得天旋地轉，個頭好重。"],
    end: "你酒醒咗，頭腦清醒返。",
  },
];

export const LIQUIDS: LiquidDef[] = [
  { id: "water", name: "清水", qi: 8, jing: 8 },
  { id: "wine", name: "米酒", qi: 5, condition: { id: "drunk", ticks: 8 } },
];
