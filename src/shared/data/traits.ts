// Traits a description brings out, decided the first time a description is written (owner 2026-12-10/11: not a rigid
// keyword list; special wording may hide a trait, but never just one or two characters).
// How it reads (character.ts `readTraits`):
//  - every cue is a pattern with a weight; each place it matches adds its weight (a cue counts at most twice). A cue
//    right after a negation (不、沒、無、未、毫無、並非、不算、談不上…) does not count: 「不算高大」 is not 高大.
//  - a trait shows when its score reaches `need` (2 by default): one ordinary word is not enough, an idiom is.
//    At most TRAIT_MAX show, the strongest first (equal ones: the one written first); each adds `bonus` (+1).
//  - hidden traits are never named. They need cues from several `group`s (at least `groups` of them), a long enough
//    description (HIDDEN_MIN_CHARS) and their `need`; at most one, and it gives a `perk` (more from lessons, practice
//    and books in some skill families) instead of attribute points. People may notice it (reactions with `trait`).
import type { TraitDef } from "../character.js";

const NEED = 2;

export const TRAITS: TraitDef[] = [
  { id: "shenli", name: "天生神力", bonus: { str: 1 }, need: NEED, cues: [
    { re: "虎背熊腰|孔武有力|天生神力|力大無窮|膀大腰圓|力能扛鼎", w: 2 },
    { re: "魁梧|粗壯|壯碩|健碩|肌肉|大漢|高大|力氣大|力大", w: 1 },
    { re: "(手臂|胳膊|臂膀)[^，。]{0,3}(粗|壯)|拳頭[^，。]{0,3}大", w: 1 },
  ] },
  { id: "boxue", name: "博學多聞", bonus: { int: 1 }, need: NEED, cues: [
    { re: "博學多聞|飽讀詩書|學富五車|文質彬彬|滿腹經綸", w: 2 },
    { re: "書生|讀書|斯文|書卷氣|學問|文雅|儒雅|詩", w: 1 },
  ] },
  { id: "congming", name: "聰明伶俐", bonus: { wis: 1 }, need: NEED, cues: [
    { re: "聰明伶俐|古靈精怪|冰雪聰明|眼神[^，。]{0,2}(機靈|靈動|靈活)", w: 2 },
    { re: "機靈|聰明|伶俐|機智|聰慧|醒目|鬼主意|鬼點子", w: 1 },
    { re: "眼睛[^，。]{0,3}(靈動|靈活|骨碌碌|一閃)|心思[^，。]{0,2}(細|快|靈)", w: 1 },
  ] },
  { id: "qingying", name: "身輕如燕", bonus: { dex: 1 }, need: NEED, cues: [
    { re: "身輕如燕|身手[^，。]{0,2}(矯健|敏捷|輕盈|靈活)|健步如飛", w: 2 },
    { re: "輕盈|敏捷|靈活|輕巧|瘦削|苗條|矯健|靈巧", w: 1 },
    { re: "(腳步|步履)[^，。]{0,3}輕|手腳[^，。]{0,2}快", w: 1 },
  ] },
  { id: "tiegu", name: "銅皮鐵骨", bonus: { con: 1 }, need: NEED, cues: [
    { re: "銅皮鐵骨|一身傷疤|皮糙肉厚|滿身傷痕|久經風霜", w: 2 },
    { re: "刀疤|傷疤|疤痕|傷痕|疤|結實|強壯|黝黑|硬朗|耐打", w: 1 },
    { re: "曬得[^，。]{0,2}黑", w: 1 },
  ] },
  { id: "huigen", name: "天生慧根", bonus: { spi: 1 }, need: NEED, cues: [
    { re: "仙風道骨|超凡脫俗|帶點仙氣|不食人間煙火|一塵不染", w: 2 },
    { re: "慧根|靈氣|仙氣|出塵|清秀|脫俗|空靈|飄逸", w: 1 },
  ] },
  { id: "danse", name: "膽色過人", bonus: { cor: 1 }, need: NEED, cues: [
    { re: "天不怕地不怕|膽大包天|豪氣干雲|膽大豪氣|渾身是膽", w: 2 },
    { re: "膽大|豪氣|無畏|勇猛|豪爽|不怕|唔怕|大膽|膽色", w: 1 },
  ] },
  { id: "zhishui", name: "心如止水", bonus: { cps: 1 }, need: NEED, cues: [
    { re: "心如止水|處變不驚|沉默寡言|不苟言笑|性情沉穩|泰山崩於前", w: 2 },
    { re: "沉穩|冷靜|淡定|寡言|穩重|溫和|從容|安靜", w: 1 },
  ] },

  // ---------- hidden: never named; several kinds of wording must come together ----------
  { id: "yexing", name: "夜行者", hidden: true, bonus: {}, need: 4, groups: 2, perk: { skills: ["knack"], pct: 25 }, cues: [
    { re: "夜|月|黑暗|暗處|陰影|影子", w: 1, group: "night" },
    { re: "黑衣|一身黑|黑色|夜行衣|斗笠|面紗", w: 1, group: "dark" },
    { re: "無聲|悄然|悄悄|不出聲|來去無蹤|神出鬼沒|無影無蹤|腳步聲", w: 2, group: "quiet" },
  ] },
  { id: "jiangshou", name: "匠人之手", hidden: true, bonus: {}, need: 4, groups: 2, perk: { skills: ["craft"], pct: 25 }, cues: [
    { re: "老繭|厚繭|繭|粗糙|巧手|手巧|手指[^，。]{0,3}(靈巧|修長)", w: 2, group: "hands" },
    { re: "工具|錘|鎚|鑿|刨|爐火|鐵匠|木匠|手藝|木屑|鐵屑", w: 1, group: "tools" },
  ] },
  { id: "renxin", name: "仁心", hidden: true, bonus: {}, need: 4, groups: 2, perk: { skills: ["medicine"], pct: 25 }, cues: [
    { re: "仁慈|善良|心軟|悲天憫人|樂於助人|心地好|菩薩心腸|慈悲", w: 2, group: "kind" },
    { re: "藥香|草藥|藥箱|行醫|藥味|郎中|大夫|醫", w: 1, group: "herbs" },
  ] },
  { id: "guomu", name: "過目不忘", hidden: true, bonus: {}, need: 4, groups: 2, perk: { skills: ["literate"], pct: 25 }, cues: [
    { re: "過目不忘|記性[^，。]{0,2}好|記憶[^，。]{0,2}(好|驚人)|一目十行", w: 2, group: "memory" },
    { re: "書|字|詩|文章|經卷|卷軸", w: 1, group: "letters" },
  ] },
  { id: "wuchi", name: "武痴", hidden: true, bonus: {}, need: 4, groups: 2, perk: { martial: true, pct: 10 }, cues: [
    { re: "練武|習武|練功|武功|拳腳|刀法|劍法|武藝", w: 1, group: "martial" },
    { re: "日夜|整天|每天|廢寢忘食|沉迷|痴|著迷|風雨不改|從不間斷", w: 2, group: "devotion" },
  ] },
];
