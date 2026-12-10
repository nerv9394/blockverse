// Crafting recipes.
import type { Recipe } from "../content.js";

export const RECIPES: Recipe[] = [
  { id: "planks", inputs: { wood: 1 },              output: { item: "planks", count: 4 } },
  { id: "floor",  inputs: { planks: 2 },            output: { item: "floor",  count: 2 } },
  { id: "brick",  inputs: { stone: 2 },             output: { item: "brick",  count: 1 } },
  { id: "glass",  inputs: { sand: 2, iron: 1 },     output: { item: "glass",  count: 2 } },
];
