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
