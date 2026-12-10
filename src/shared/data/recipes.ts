// Crafting recipes.
import type { Recipe } from "../content.js";

export const RECIPES: Recipe[] = [
  { id: "planks", inputs: { wood: 1 },              output: { item: "planks", count: 4 } },
  { id: "floor",  inputs: { planks: 2 },            output: { item: "floor",  count: 2 } },
  { id: "brick",  inputs: { stone: 2 },             output: { item: "brick",  count: 1 } },
  { id: "glass",  inputs: { sand: 2, iron: 1 },     output: { item: "glass",  count: 2 } },
];
// the smithy's work, if you bring your own iron
RECIPES.push(
  { id: "tiejian", inputs: { iron: 3, planks: 1 }, output: { item: "tiejian", count: 1 } },
  { id: "gangdao", inputs: { iron: 3, planks: 1 }, output: { item: "gangdao", count: 1 } },
);
