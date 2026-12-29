// 經商 (owner 2026-12-28: 「加入經商，可以講價。凡人無武功越有行，越強越被壓價」): what is carried from town to town, who deals in it, and what is said over the counter. Rules: rules/trade.ts. Shown through tr().
import type { ItemDef } from "../content.js";

export interface Good { id: string; name: string; /** What one load of it is worth where it is neither made nor much wanted, in 文. */ price: number; /** 行當 at which a dealer will let you have it. */ level: number; from: string; desc: string }
export interface Market { npc: string; town: string; /** Goods this town pays more for than others. */ wants: string[] }
/** Dearer goods are for those who have been at it longer. `from`: the dealer in whose town it is made. */
export const GOODS: Good[] = [
  { id: "g-cubu", name: "粗布", price: 60, level: 0, from: "yanglaoban", desc: "青石鎮織的。不好看，經穿。" },
  { id: "g-luozhi", name: "洛紙", price: 110, level: 0, from: "keeper-lyn-shufang", desc: "洛陽的紙。從前有個人寫了一篇賦，它就貴了。" },
  { id: "g-longjing", name: "龍井", price: 150, level: 0, from: "zhushilao", desc: "臨安山上的茶，用布包了三層，一路上還是聞得到。" },
  { id: "g-tieqi", name: "鐵鍋", price: 190, level: 4, from: "keeper-xyn-tiepu", desc: "襄陽打的鍋，疊在一起，走一步響一聲。" },
  { id: "g-qiqi", name: "漆器", price: 240, level: 6, from: "wanglao", desc: "揚州的漆盒，照得見人影。怕磕。" },
  { id: "g-ciqi", name: "青花碗", price: 270, level: 8, from: "keeper-jzhn-yuhang", desc: "上游窯裡順水下來的碗，稻草裹著，十個裡總要碎一個，價錢早算進去了。" },
  { id: "g-pihuo", name: "皮貨", price: 320, level: 12, from: "keeper-jzn-kezhan", desc: "北邊來的皮子，捆得很緊，味道也很緊。" },
  { id: "g-beiyao", name: "山參", price: 380, level: 16, from: "keeper-dmn-yaoshi", desc: "大名府生藥行收的山參，一根一根用紅線綁在紙板上。" },
  { id: "g-sichou", name: "綢緞", price: 440, level: 20, from: "sz-xiuniang", desc: "蘇州的綢緞，拿在手裡像拿著水。" },
  { id: "g-hujiao", name: "胡椒", price: 620, level: 28, from: "keeper-can-yaopu", desc: "走了兩年才到長安的胡椒。有人拿它當錢存。" },
  { id: "g-haizhu", name: "海珠", price: 900, level: 36, from: "gudasao", desc: "登州海上撈的珠子，裝在小布袋裡，搖一搖，聲音很小。" },
  // the three far regions (2026-12-29)
  { id: "g-anju", name: "鞍具", price: 350, level: 14, from: "zhangshiping", desc: "北邊馬販子的鞍子和韁繩，用舊了的比新的貴，因為不磨馬。" },
  { id: "g-dansha", name: "丹砂", price: 480, level: 22, from: "baqing", desc: "巴郡山裡挖出來的紅。做藥，畫畫，也有人拿去煉長生。" },
  { id: "g-maotan", name: "胡毯", price: 560, level: 26, from: "kang-sabao", desc: "駱駝馱了三千里的毯子，拍一拍，拍得出沙。" },
];
export const MARKETS: Market[] = [
  { npc: "yanglaoban", town: "青石鎮", wants: ["g-luozhi", "g-ciqi", "g-tieqi"] },
  { npc: "keeper-bjn-xiangpu", town: "東京", wants: ["g-sichou", "g-longjing", "g-haizhu", "g-hujiao", "g-maotan"] },
  { npc: "keeper-lyn-shufang", town: "洛陽", wants: ["g-longjing", "g-qiqi", "g-sichou"] },
  { npc: "zhushilao", town: "臨安", wants: ["g-pihuo", "g-beiyao", "g-luozhi", "g-dansha"] },
  { npc: "sz-xiuniang", town: "蘇州", wants: ["g-beiyao", "g-hujiao", "g-tieqi"] },
  { npc: "wanglao", town: "揚州", wants: ["g-luozhi", "g-pihuo", "g-haizhu"] },
  { npc: "keeper-xyn-tiepu", town: "襄陽", wants: ["g-cubu", "g-longjing", "g-pihuo"] },
  { npc: "keeper-jzhn-yuhang", town: "江州", wants: ["g-cubu", "g-tieqi", "g-beiyao"] },
  { npc: "keeper-xzhn-mizhu", town: "徐州", wants: ["g-cubu", "g-ciqi", "g-qiqi", "g-hujiao"] },
  { npc: "keeper-dmn-yaoshi", town: "大名府", wants: ["g-cubu", "g-longjing", "g-ciqi", "g-sichou"] },
  { npc: "keeper-jzn-kezhan", town: "冀州", wants: ["g-longjing", "g-cubu", "g-tieqi", "g-hujiao"] },
  { npc: "keeper-can-yaopu", town: "長安", wants: ["g-sichou", "g-ciqi", "g-haizhu"] },
  { npc: "gudasao", town: "登州", wants: ["g-qiqi", "g-sichou", "g-luozhi", "g-anju"] },
  { npc: "zhangshiping", town: "樓桑村", wants: ["g-longjing", "g-cubu", "g-dansha"] },
  { npc: "baqing", town: "巴郡", wants: ["g-anju", "g-tieqi", "g-maotan"] },
  { npc: "kang-sabao", town: "寶象國", wants: ["g-sichou", "g-ciqi", "g-longjing"] },
];
/** 行當: from which level on one is called so. */
export const TRADERS: [level: number, name: string][] = [[0, "生手"], [5, "小販"], [12, "行商"], [22, "坐賈"], [35, "大賈"], [50, "富甲一方"]];
export type Haggle = "soft" | "hard" | "walk" | "show" | "take";
/** What passes between them: {0} is the dealer. */
export const HAGGLE_SAYS: Record<"start" | "strong" | "again" | `${Haggle}Yes` | `${Haggle}No` | "done", string[]> = {
  start: ["{0}把算盤推到一邊：「說吧，你想怎麼個算法？」", "{0}看看你，又看看門外：「今天生意淡。你說個數，我聽聽。」", "{0}給你倒了半碗茶。只有半碗，意思是還要談。"],
  strong: ["{0}看了一眼你的手，又看了一眼你的兵器，算盤撥得特別慢：「大俠出門，還計較這幾文？」", "{0}笑得很客氣：「您這樣的身手，錢來得快。我們小本生意，一文是一文。」"],
  again: ["{0}搖搖頭：「今天的價錢，今天談過了。明天請早。」"],
  softYes: ["你從天氣說起，說到路上的泥，說到腳上的泡。{0}嘆了口氣，把算盤上的一顆珠子撥了回來。", "你拿起貨，放下，又拿起來。{0}先受不了了：「好了好了，讓你一點。」", "「我下回還來。」你說。{0}想了想下回，讓了一點。"],
  softNo: ["你說了半天，{0}一邊聽一邊點頭，點完了說：「還是這個價。」", "{0}打了個呵欠。", "「這話上午有人說過了，」{0}道，「說得比你好。」"],
  hardYes: ["你報了一個連自己都不好意思的數。{0}瞪著你，忽然笑了：「行，算你敢開口！」", "你把手一攔：「就這個數。」{0}撥了三遍算盤，三遍都不高興，還是點了頭。"],
  hardNo: ["{0}的臉沉了下來：「你這是來買賣的，還是來尋開心的？」", "{0}把貨往回收了一寸：「你再說一遍？」"],
  walkYes: ["你轉身就走。走到第五步，後面喊：「回來回來！價錢好說！」", "你慢慢往門口走，走得很慢。{0}咳了一聲：「……客官留步。」"],
  walkNo: ["你轉身就走。走到街口也沒有人喊你。你只好又回來，{0}正在掃地，當作什麼也沒看見。"],
  showYes: ["你把兵器往櫃上一放，什麼也沒說。{0}也什麼都沒說，把算盤撥成了你要的樣子。他的手有點抖。"],
  showNo: ["你把兵器往櫃上一放。{0}看了看，把它往旁邊挪了半尺，拿抹布擦了擦底下：「小心，別刮花了漆。」"],
  takeYes: ["「就這樣。」你們在袖子裡握了握手。"],
  takeNo: ["「就這樣。」"],
  done: ["{0}把算盤一搖，珠子全歸了位：「不談了。今天就是老價錢。」"],
};
export const TRADE_TALK = "「做買賣有什麼難？這裡便宜的，搬到缺它的地方去，中間那一段路就是你的工錢。」他壓低聲音，「還有一樣：別帶著一身殺氣進門。人家一看你是練家子，就覺得你的錢來得容易。老老實實一個小販，價錢反而好談。」";
export const goodItems = (): ItemDef[] => GOODS.map((x) => ({ id: x.id, name: x.name, places: null, price: Math.floor(x.price * 0.6), desc: x.desc, good: true }));
