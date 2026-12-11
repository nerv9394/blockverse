// Traits a character's description may bring out (decided the first time a description is written).
// The earliest-mentioned traits count, at most TRAIT_MAX of them; each adds its `bonus` to the attributes.
import type { TraitDef } from "../character.js";

export const TRAITS: TraitDef[] = [
  { id: "shenli", name: "天生神力", bonus: { str: 1 }, words: ["神力", "力大", "大力", "魁梧", "虎背熊腰", "粗壯", "壯碩", "健碩", "肌肉", "孔武有力"] },
  { id: "boxue", name: "博學多聞", bonus: { int: 1 }, words: ["讀書", "書生", "博學", "斯文", "學問", "書卷", "飽讀", "文質彬彬"] },
  { id: "congming", name: "聰明伶俐", bonus: { wis: 1 }, words: ["聰明", "機靈", "伶俐", "精靈", "醒目", "機智", "聰慧", "古靈精怪"] },
  { id: "qingying", name: "身輕如燕", bonus: { dex: 1 }, words: ["輕盈", "敏捷", "靈活", "輕巧", "瘦削", "苗條", "身手", "矯健"] },
  { id: "tiegu", name: "銅皮鐵骨", bonus: { con: 1 }, words: ["結實", "強壯", "耐打", "疤", "傷痕", "黝黑", "硬朗", "粗皮"] },
  { id: "huigen", name: "天生慧根", bonus: { spi: 1 }, words: ["慧根", "靈氣", "出塵", "仙氣", "清秀", "脫俗", "空靈"] },
  { id: "danse", name: "膽色過人", bonus: { cor: 1 }, words: ["膽大", "豪氣", "無畏", "勇猛", "豪爽", "唔怕", "不怕", "不怕", "天不怕"] },
  { id: "zhishui", name: "心如止水", bonus: { cps: 1 }, words: ["沉穩", "冷靜", "淡定", "寡言", "穩重", "溫和", "從容"] },
];
