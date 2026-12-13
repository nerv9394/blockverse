// Crafting recipes. `skill` / `level`: the craft needed (basic ones are for anyone); making one trains that craft.
import type { Recipe } from "../content.js";

export const RECIPES: Recipe[] = [
  { id: "planks", inputs: { wood: 1 },              output: { item: "planks", count: 4 } },
  { id: "floor",  inputs: { planks: 2 },            output: { item: "floor",  count: 2 }, skill: "carpentry", level: 1 },
  { id: "brick",  inputs: { stone: 2 },             output: { item: "brick",  count: 1 }, skill: "masonry", level: 1 },
  { id: "glass",  inputs: { sand: 2, iron: 1 },     output: { item: "glass",  count: 2 }, skill: "masonry", level: 5 },
];
// the smithy's work, if you bring your own iron
RECIPES.push(
  { id: "tiejian", inputs: { iron: 3, planks: 1 }, output: { item: "tiejian", count: 1 }, skill: "smithing", level: 10 },
  { id: "gangdao", inputs: { iron: 3, planks: 1 }, output: { item: "gangdao", count: 1 }, skill: "smithing", level: 15 },
  { id: "mumen",   inputs: { planks: 4 },          output: { item: "mumen",   count: 1 }, skill: "carpentry", level: 5 },
  { id: "yaoshi",  inputs: { iron: 1 },            output: { item: "yaoshi",  count: 1 }, skill: "smithing", level: 5 },
  { id: "budai",   inputs: { goupi: 2 },           output: { item: "budai",   count: 1 }, skill: "craft", level: 3 },
);
// 藥理 (胡大夫) and 機關 (韓彰): the mortal roots of 煉丹 and 陣法
RECIPES.push(
  { id: "xingjiu", inputs: { caoyao: 1 },          output: { item: "xingjiu", count: 2 }, skill: "pharmacy", level: 1 },
  { id: "jinchuang", inputs: { caoyao: 3 },        output: { item: "jinchuang", count: 1 }, skill: "pharmacy", level: 3 },
  { id: "jiedu",   inputs: { caoyao: 4 },          output: { item: "jiedu",   count: 1 }, skill: "pharmacy", level: 8 },
  { id: "jiazi",   inputs: { iron: 1, planks: 1 }, output: { item: "jiazi",   count: 1 }, skill: "jiguan", level: 3 },
);
// 煉丹 (修士 only): the pills that open 築基 and 金丹
RECIPES.push(
  { id: "zhujidan", inputs: { lingzhi: 2, caoyao: 4 }, output: { item: "zhujidan", count: 1 }, skill: "alchemy", level: 10 },
  { id: "ningyuandan", inputs: { lingzhi: 5, zhuyu: 2 }, output: { item: "ningyuandan", count: 1 }, skill: "alchemy", level: 30 },
);
