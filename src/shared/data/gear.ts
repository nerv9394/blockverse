// 裝備 (2026-12-22, 「you can do all」): grades of make, named weapons, armour for head and feet, things worn at the belt, sets.
import type { ItemDef, SetDef } from "../content.js";

/** How well a thing is made. `mul`: damage and armour of the plain one times this; `price` likewise.
 *  `temper`: raising a thing TO this grade (淬煉): 鑌鐵, 文 and the chance; `level`: 鍛造 needed to do it without a smith.
 *  `forge`: the chance of making one at the anvil, `at` the level a recipe asks for, `per` level above it, never over `max`;
 *  `drop`: the chance that a thing left by the fallen is this good. */
export interface GradeDef {
  prefix: string; mul: number; price: number;
  temper: { ore: number; money: number; chance: number; level: number };
  forge: { at: number; per: number; max: number };
  drop: number;
}
export const GRADES: GradeDef[] = [
  { prefix: "精良", mul: 1.15, price: 1.6, temper: { ore: 1, money: 500, chance: 1, level: 30 }, forge: { at: 0.1, per: 0.005, max: 0.5 }, drop: 0.2 },
  { prefix: "上品", mul: 1.3, price: 3, temper: { ore: 3, money: 3_000, chance: 0.7, level: 60 }, forge: { at: 0, per: 0.002, max: 0.25 }, drop: 0.06 },
  { prefix: "絕品", mul: 1.5, price: 6, temper: { ore: 8, money: 15_000, chance: 0.4, level: 100 }, forge: { at: -0.03, per: 0.0006, max: 0.06 }, drop: 0.01 },
];

/** What a strong armed foe may leave when it falls: the ore for 淬煉. */
export const ORE = "bintie";
export const ORE_EXP = 100_000;
export const ORE_CHANCE = 0.25;

export const GEAR: ItemDef[] = [
  { id: ORE, name: "鑌鐵", places: null, price: 400 },
  // head and feet, plain ones from the shops
  { id: "zhanli", name: "氈笠", places: null, price: 80, armor: 1, slot: "head" },
  { id: "maxie", name: "多耳麻鞋", places: null, price: 60, armor: 0, slot: "feet", gives: { dodge: 2 } },
  { id: "pixue", name: "皮靴", places: null, price: 500, armor: 1, slot: "feet", gives: { dodge: 3 } },
  { id: "tuloujiao", name: "土螻角", places: null, price: 300 },
  { id: "xipi", name: "犀皮", places: null, price: 400 },
  { id: "xipijia", name: "犀皮甲", places: null, price: 1_600, armor: 8, gives: { dodge: 2 } },
  // from hand to hand (《長生問》, data/longlife.ts)
  { id: "hongsheng", name: "舊紅繩", places: null, price: 0, armor: 1, slot: "charm", gives: { attack: 3, dodge: 3, parry: 3 } },
  // 鐵甲: a set any smith can make
  { id: "tiekui", name: "鐵盔", places: null, price: 700, armor: 3, slot: "head", set: "tiejia" },
  { id: "tiejia", name: "鐵甲", places: null, price: 1_800, armor: 7, set: "tiejia" },
  { id: "tiexue", name: "鐵網靴", places: null, price: 700, armor: 2, slot: "feet", set: "tiejia" },
  // 《水滸傳》 第三十一回: what the 頭陀 left at 十字坡, and 孫二娘 dressed 武松 in
  { id: "jiedao", name: "雪花鑌鐵戒刀", places: null, price: 0, weapon: { kind: "blade", damage: 38 }, leaves: { id: "bleed", chance: 0.12, ticks: 8 }, set: "xingzhe" },
  { id: "tiejiegu", name: "鐵界箍", places: null, price: 0, armor: 2, slot: "head", set: "xingzhe" },
  { id: "zaobuzhiduo", name: "皂布直裰", places: null, price: 0, armor: 5, gives: { dodge: 3 }, set: "xingzhe" },
  { id: "shuzhu", name: "人頂骨數珠", places: null, price: 0, armor: 1, slot: "charm", gives: { attack: 3 }, set: "xingzhe" },
  // 《西遊記》 第六十回: 牛魔王 dressed for the feast
  { id: "shutiekui", name: "水磨銀亮熟鐵盔", places: null, price: 0, armor: 5, slot: "head", gives: { parry: 3 }, set: "niuwang" },
  { id: "huangjinjia", name: "絨穿錦繡黃金甲", places: null, price: 0, armor: 11, set: "niuwang" },
  { id: "jipixue", name: "捲尖粉底麂皮靴", places: null, price: 0, armor: 2, slot: "feet", gives: { dodge: 5 }, set: "niuwang" },
  // the arms of the famous, left (seldom) by those who bore them
  { id: "guitoudao", name: "鬼頭刀", places: null, price: 1_800, weapon: { kind: "blade", damage: 34 } },
  { id: "yangjiadao", name: "楊家寶刀", places: null, price: 0, weapon: { kind: "blade", damage: 46 }, gives: { attack: 5 } },
  { id: "yanyuedao", name: "青龍偃月刀", places: null, price: 0, weapon: { kind: "blade", damage: 60 }, gives: { attack: 8 } },
  { id: "langyabang", name: "狼牙棒", places: null, price: 0, weapon: { kind: "hammer", damage: 46 }, leaves: { id: "bleed", chance: 0.12, ticks: 8 } },
  { id: "balengbian", name: "水磨八稜鋼鞭", places: null, price: 0, weapon: { kind: "whip", damage: 45 }, gives: { parry: 6 } },
  { id: "bintiegun", name: "鑌鐵棍", places: null, price: 0, weapon: { kind: "staff", damage: 50 }, gives: { parry: 5 } },
  { id: "shemao", name: "丈八蛇矛", places: null, price: 0, weapon: { kind: "spear", damage: 48 }, gives: { attack: 5 } },
  { id: "huaji", name: "方天畫戟", places: null, price: 0, weapon: { kind: "spear", damage: 42 } },
  { id: "yajiaoqiang", name: "涯角槍", places: null, price: 0, weapon: { kind: "spear", damage: 58 }, gives: { dodge: 6 } },
  { id: "taiejian", name: "太阿劍", places: null, price: 0, weapon: { kind: "sword", damage: 52 }, gives: { attack: 5 } },
  { id: "baodiaogong", name: "寶雕弓", places: null, price: 0, weapon: { kind: "archery", damage: 44 }, gives: { attack: 5 } },
];

/** Things that go together. A piece counts worn or in hand; with `carry`, merely having it on you is enough. */
export const SETS: SetDef[] = [
  { id: "tiejia", name: "鐵甲軍", steps: [{ n: 2, gives: { parry: 4 } }, { n: 3, gives: { parry: 10 } }] },
  { id: "xingzhe", name: "行者裝束", steps: [{ n: 2, gives: { attack: 4 } }, { n: 4, gives: { attack: 12, dodge: 8 } }] },
  { id: "niuwang", name: "大力王披掛", steps: [{ n: 2, gives: { parry: 5 } }, { n: 3, gives: { parry: 10, attack: 10 } }] },
  { id: "ganjiang", name: "干將莫邪", carry: true, steps: [{ n: 2, gives: { attack: 12 } }] },
];

/** The plain records and, for every weapon and every armour worth it, its better-made ones: `gangdao~1` 精良鋼刀 … `gangdao~3`. */
export function withGrades(items: ItemDef[]): ItemDef[] {
  const out: ItemDef[] = [...items];
  for (const it of items) {
    if (!gradable(it)) continue;
    GRADES.forEach((g, i) => out.push({
      ...it, id: `${it.id}~${i + 1}`, name: g.prefix + it.name, base: it.id, grade: i + 1,
      ...(it.price ? { price: Math.round(it.price * g.price) } : {}),
      ...(it.weapon ? { weapon: { ...it.weapon, damage: Math.round(it.weapon.damage * g.mul) } } : {}),
      ...(it.armor ? { armor: Math.max(it.armor + i + 1, Math.round(it.armor * g.mul)) } : {}),
    }));
  }
  return out;
}
/** Whether a thing comes in grades: arms, and armour that a smith or a tanner could better. */
export const gradable = (it: ItemDef): boolean => !it.raw && (!!it.weapon || (it.armor ?? 0) >= 2 && it.slot !== "charm");
