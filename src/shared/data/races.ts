// Races and genders for character creation. Balance rule: every race's bonuses sum to the same total, and each has a turn for something (`perk`): a little more from
// lessons, practice and books in it (owner 2026-12-23: 「if we can add more race?」). They come from 《山海經》, 《列子》, 《博物志》 and 《鏡花緣》. `look`: what one sees of it.
import type { GenderDef, RaceDef } from "../character.js";

export const RACES: RaceDef[] = [
  { id: "human", name: "人類", hint: "最常見的種族，沒有特別優缺點，適合初學者。", bonus: {}, perk: { skills: ["parry", "literate"], pct: 8 } },
  { id: "hill", name: "山民", hint: "世代在山區生活，力大身壯，但較少讀書。", bonus: { str: 2, con: 1, int: -2, wis: -1 }, perk: { skills: ["hammer", "blade"], pct: 8 }, look: "一雙手掌又厚又硬，像兩塊山石。" },
  { id: "sylvan", name: "林族", hint: "住在深林，身手敏捷、觸覺靈敏，體格較弱。", bonus: { dex: 2, spi: 1, con: -2, str: -1 }, perk: { skills: ["archery", "knack"], pct: 8 }, look: "一雙耳朵聽到些動靜，就輕輕一動。" },
  { id: "yumin", name: "羽民", hint: "《山海經》海外的羽民國人，背上有羽，身子極輕，骨頭也脆。", bonus: { dex: 3, wis: 1, con: -3, str: -1 }, perk: { skills: ["dodge"], pct: 8 }, look: "背後收著一對短短的羽翼。" },
  { id: "jiaoren", name: "鮫人", hint: "南海來的水族，織得一手好綃，落淚成珠。水性天生，岸上手腳慢些。", bonus: { spi: 2, cps: 2, dex: -2, cor: -2 }, perk: { skills: ["shuixing", "sword"], pct: 8 }, look: "頸側有幾片細鱗，在光下一閃一閃。" },
  { id: "longbo", name: "龍伯族", hint: "古時釣起巨鰲的巨人後裔，如今只比常人高一個頭，力氣還在，心眼不多。", bonus: { str: 3, con: 1, dex: -2, wis: -2 }, perk: { skills: ["unarmed", "staff"], pct: 8 }, look: "站直了比旁人高出一個頭還多。" },
  { id: "junzi", name: "君子國人", hint: "《鏡花緣》裡好讓不爭的國度來的，讀書知禮，沉得住氣，就是不愛跟人動手。", bonus: { int: 2, cps: 2, cor: -2, str: -2 }, perk: { skills: ["literate", "medicine"], pct: 8 }, look: "衣冠整齊，說話前總先拱一拱手。" },
  { id: "qingqiu", name: "青丘狐裔", hint: "祖上有一位青丘的九尾狐。心思靈巧，能說會道，身子骨單薄。", bonus: { wis: 2, spi: 2, con: -2, str: -2 }, perk: { skills: ["knack", "whip"], pct: 8 }, look: "眼角微微上挑，笑起來有幾分像狐狸。" },
  { id: "jiuli", name: "九黎族", hint: "蚩尤的後人，傳說最早用銅鐵打兵器的就是他們。膽大氣粗，坐不住。", bonus: { cor: 3, str: 1, cps: -3, int: -1 }, perk: { skills: ["spear", "craft"], pct: 8 }, look: "額上紋著一道牛角似的青痕。" },
  { id: "busimin", name: "不死民裔", hint: "《山海經》說有不死民，黑膚長壽。血脈傳到今天，只剩下一口綿長的氣，和一副慢性子。", bonus: { con: 2, cps: 2, dex: -3, cor: -1 }, perk: { skills: ["force"], pct: 8 }, look: "膚色深沉，呼吸慢得幾乎聽不見。" },
];

export const GENDERS: GenderDef[] = [
  { id: "male", name: "男性" },
  { id: "female", name: "女性" },
  { id: "unknown", name: "不明" },
];
