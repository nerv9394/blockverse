// Crafting recipes. `skill` / `level`: the craft needed (basic ones are for anyone); making one trains that craft.
import type { Recipe } from "../content.js";

export const RECIPES: Recipe[] = [
  { id: "planks", inputs: { wood: 1 },              output: { item: "planks", count: 4 } },
  { id: "floor",  inputs: { planks: 2 },            output: { item: "floor",  count: 2 }, skill: "carpentry", level: 1 },
  { id: "brick",  inputs: { stone: 2 },             output: { item: "brick",  count: 1 }, skill: "masonry", level: 1 },
  { id: "glass",  inputs: { sand: 2, iron: 1 },     output: { item: "glass",  count: 2 }, skill: "masonry", level: 5 },
  // (owner 2026-12-27: a bed for the open country; anyone can sew it)
  { id: "yinghuo", inputs: { wood: 2 },              output: { item: "yinghuo", count: 1 } },
  { id: "shuidai", inputs: { goupi: 2 },            output: { item: "shuidai", count: 1 } },
  { id: "houshuidai", inputs: { houpi: 2 },         output: { item: "houshuidai", count: 1 }, skill: "pige", level: 5 },
  { id: "lingshuidai", inputs: { lingpi: 2 },       output: { item: "lingshuidai", count: 1 }, skill: "pige", level: 25 },
];
// the smithy's work, if you bring your own iron
RECIPES.push(
  { id: "tiejian", inputs: { iron: 3, planks: 1 }, output: { item: "tiejian", count: 1 }, skill: "smithing", level: 10 },
  { id: "gangdao", inputs: { iron: 3, planks: 1 }, output: { item: "gangdao", count: 1 }, skill: "smithing", level: 15 },
  { id: "zhuqiang", inputs: { planks: 3 }, output: { item: "zhuqiang", count: 1 }, skill: "carpentry", level: 10 },
  { id: "yanlingdao", inputs: { iron: 8, planks: 1 }, output: { item: "yanlingdao", count: 1 }, skill: "smithing", level: 45 },
  { id: "longquanjian", inputs: { iron: 8, planks: 1 }, output: { item: "longquanjian", count: 1 }, skill: "smithing", level: 45 },
  { id: "qimeigun", inputs: { planks: 3 },         output: { item: "qimeigun", count: 1 }, skill: "carpentry", level: 8 },
  { id: "gangbian", inputs: { iron: 4 },           output: { item: "gangbian", count: 1 }, skill: "smithing", level: 15 },
  { id: "tiechui", inputs: { iron: 4, planks: 1 }, output: { item: "tiechui", count: 1 }, skill: "smithing", level: 12 },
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
// 符籙 (修士 only): charms drawn with cinnabar on yellow paper
RECIPES.push(
  { id: "huichunfu", inputs: { huangzhi: 1, zhusha: 1 }, output: { item: "huichunfu", count: 1 }, skill: "talisman", level: 1 },
  { id: "hushenfu", inputs: { huangzhi: 1, zhusha: 1 }, output: { item: "hushenfu", count: 1 }, skill: "talisman", level: 5 },
  { id: "dingshenfu", inputs: { huangzhi: 1, zhusha: 2 }, output: { item: "dingshenfu", count: 1 }, skill: "talisman", level: 10 },
  { id: "huoyanfu", inputs: { huangzhi: 1, zhusha: 2 }, output: { item: "huoyanfu", count: 1 }, skill: "talisman", level: 15 },
  { id: "dundifu", inputs: { huangzhi: 2, zhusha: 2 }, output: { item: "dundifu", count: 1 }, skill: "talisman", level: 20 },
);
// 陣法 and 煉器 (修士 only)
RECIPES.push(
  { id: "zhenqi", inputs: { stone: 4, planks: 2, zhusha: 1 }, output: { item: "zhenqi", count: 1 }, skill: "formation", level: 10 },
  { id: "huxinjing", inputs: { iron: 4, glass: 2 }, output: { item: "huxinjing", count: 1 }, skill: "refining", level: 5 },
  { id: "qingfeng", inputs: { iron: 6, zhusha: 2 }, output: { item: "qingfeng", count: 1 }, skill: "refining", level: 15 },
);
// 煉丹 (修士 only): the pills that open 築基 and 金丹
RECIPES.push(
  { id: "zhujidan", inputs: { lingzhi: 2, caoyao: 4 }, output: { item: "zhujidan", count: 1 }, skill: "alchemy", level: 10 },
  { id: "ningyuandan", inputs: { lingzhi: 5, zhuyu: 2 }, output: { item: "ningyuandan", count: 1 }, skill: "alchemy", level: 30 },
);
// 皮革 (景陽岡's 獵戶 teaches it): hides from the hunt into armour
RECIPES.push(
  { id: "pijia-goupi", inputs: { goupi: 4 }, output: { item: "pijia", count: 1 }, skill: "pige", level: 5 },
  { id: "hupijia", inputs: { hupi: 1, goupi: 2 }, output: { item: "hupijia", count: 1 }, skill: "pige", level: 30 },
);

// 靈石 change hands in two sizes: a hundred 下品 make one 中品, and one 中品 breaks back into a hundred
RECIPES.push(
  { id: "lingshi-he", inputs: { lingshi: 100 }, output: { item: "zhongpinlingshi", count: 1 } },
  { id: "lingshi-fen", inputs: { zhongpinlingshi: 1 }, output: { item: "lingshi", count: 100 } },
);

// 鐵甲 and the ore for 淬煉 (data/gear.ts)
RECIPES.push(
  { id: "tiekui", inputs: { iron: 4, goupi: 1 }, output: { item: "tiekui", count: 1 }, skill: "smithing", level: 20 },
  { id: "tiejia", inputs: { iron: 10, goupi: 2 }, output: { item: "tiejia", count: 1 }, skill: "smithing", level: 35 },
  { id: "tiexue", inputs: { iron: 4, goupi: 2 }, output: { item: "tiexue", count: 1 }, skill: "smithing", level: 25 },
  { id: "pixue", inputs: { goupi: 3 }, output: { item: "pixue", count: 1 }, skill: "pige", level: 8 },
  { id: "xipijia", inputs: { xipi: 3 }, output: { item: "xipijia", count: 1 }, skill: "pige", level: 20 },
  { id: "bintie", inputs: { iron: 10 }, output: { item: "bintie", count: 1 }, skill: "smithing", level: 40 },
);
