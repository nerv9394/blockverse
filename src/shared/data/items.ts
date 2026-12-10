// Items. price: value in 文 (shops sell at price, buy back at half); missing or 0: no shop deals in it.
import type { ItemDef } from "../content.js";

export const ITEMS: ItemDef[] = [
  // materials (from digging and crafting)
  { id: "wood",   name: "木頭",   places: null,     price: 6 },
  { id: "stone",  name: "石頭",   places: "stone",  price: 4 },
  { id: "sand",   name: "沙",     places: "sand",   price: 2 },
  { id: "iron",   name: "鐵",     places: null,     price: 40 },
  { id: "planks", name: "木板",   places: "planks", price: 2 },
  { id: "brick",  name: "石磚",   places: "brick",  price: 10 },
  { id: "floor",  name: "木地板", places: "floor",  price: 2 },
  { id: "glass",  name: "玻璃",   places: "glass",  price: 20 },
  // food and medicine
  { id: "mantou",  name: "饅頭",   places: null, price: 10,  food: { qi: 25 } },
  { id: "shaoji",  name: "燒雞",   places: null, price: 50,  food: { qi: 80, jing: 30 } },
  { id: "jinchuang", name: "金創藥", places: null, price: 200, food: { heal: 50, qi: 20 } },
  { id: "xianyu",  name: "鮮魚",   places: null, price: 15,  food: { qi: 35 } },
  { id: "qingcha", name: "清茶",   places: null, price: 5,   food: { jing: 25 } },
  // weapons and armour
  { id: "tiejian", name: "鐵劍",   places: null, price: 300, weapon: { kind: "sword", damage: 10 } },
  { id: "gangdao", name: "鋼刀",   places: null, price: 300, weapon: { kind: "blade", damage: 11 } },
  { id: "buyi",    name: "布衣",   places: null, price: 60,  armor: 1 },
  { id: "pijia",   name: "皮甲",   places: null, price: 600, armor: 5 },
];
