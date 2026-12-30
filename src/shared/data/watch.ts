// 觀戰 (owner 2026-12-30: 「甲可以」): the dreams were all made alike, 486 of them with three pages and two choices that change nothing. In a chapter that is a famous fight one now stands in the first row and watches it on the stage, and says what is coming, 剛, 快 or 巧, before it comes: read it off his hands, his feet and his eyes, and off
// how the little man on the line holds himself. One is still only somebody who was there; what happens is what happened. By book and title as written (`actKey`). The rules are in rules/saga.ts (op `watch`), the page in client/watch.ts. Through tr().
import type { Form } from "../forms.js";

export interface Fighter_ { id: string; name: string; /** For his picture at the side. */ pic: "jiang" | "bing" | "dao" | "xia"; weapon: { name: string; kind: string; damage: number }; head?: "trident" | "helmet" | "plume" | "band"; plate?: 0 | 1 | 2; horse?: boolean }
export interface WatchTurn {
  /** Those against him, the one who faces him first. */
  against: string[];
  /** What one sees, never named. */
  tell: string; way: Form;
  /** What it was, and how one could have known. */
  why: string;
  /** Who stops it by coming in at that moment, and what he shouts. */
  comes?: { id: string; line: string };
  /** The blow, on whom, and how it ends; it is his unless `from` says otherwise. */
  blows: { on: string; end: "hit" | "block" | "dodge"; from?: string }[];
  /** Who is out of it after that. */
  down?: string;
  /** How much each has left after it, of 1. */
  left?: Record<string, number>;
}
export interface Watch { foe: string; folk: Fighter_[]; turns: WatchTurn[]; /** What one has learnt of his ways. */ learnt: string; /** What comes after it, up to the chapter's own small deed. */ end: string }

/** How one tells the three apart, said before the first. */
export const WATCH_HOW = "看手，看腳，看眼睛。\n剛：先站穩，力氣從腳底上來，慢，重。\n快：腳先到，手上不留力，一下接一下。\n巧：眼睛看一處，手打另一處。";

const horse = true;
export const WATCHES: Record<string, Watch> = {
  "sanguo:三英戰呂布": {
    foe: "lvbu",
    folk: [
      { id: "lvbu", name: "呂布", pic: "jiang", weapon: { name: "方天畫戟", kind: "spear", damage: 60 }, head: "trident", plate: 2, horse },
      { id: "wuanguo", name: "武安國", pic: "bing", weapon: { name: "鐵錘", kind: "hammer", damage: 40 }, head: "helmet", plate: 1, horse },
      { id: "gongsunzan", name: "公孫瓚", pic: "bing", weapon: { name: "鐵槊", kind: "spear", damage: 30 }, head: "plume", plate: 1, horse },
      { id: "zhangfei", name: "張飛", pic: "jiang", weapon: { name: "丈八蛇矛", kind: "spear", damage: 55 }, head: "band", plate: 1, horse },
      { id: "guanyu", name: "關羽", pic: "jiang", weapon: { name: "青龍偃月刀", kind: "blade", damage: 60 }, head: "band", plate: 1, horse },
      { id: "liubei", name: "劉備", pic: "jiang", weapon: { name: "雙股劍", kind: "sword", damage: 30 }, head: "band", plate: 0, horse },
    ],
    turns: [
      { against: ["wuanguo"], way: "kuai",
        tell: "武安國掄起五十斤的鐵錘，錘還在頭頂上。呂布沒有退，也沒有舉戟。他兩腿一夾，紅馬已經貼到了武安國面前。",
        why: "馬先到，戟跟著到。鐵錘重，舉起來要時間，他等的就是這個時間。戟尖在武安國手腕上一抹，錘子掉在地上，砸出一個坑。",
        blows: [{ on: "wuanguo", end: "hit" }], down: "wuanguo", left: { wuanguo: 0.1 } },
      { against: ["gongsunzan"], way: "gang",
        tell: "你家將軍親自出馬，幾合就敗了，掉頭往回跑。呂布追上來，兩隻腳踩死了馬鐙，整個人站了起來，雙手把畫戟慢慢舉過頭頂。",
        why: "腳踩死了，力氣就從馬背上來。這一戟落下，連人帶馬都要劈開。你閉上眼睛，聽見「噹」的一聲。一枝蛇矛從旁邊伸過來，把畫戟架住了。",
        comes: { id: "zhangfei", line: "三姓家奴休走！燕人張飛在此！" },
        blows: [{ on: "zhangfei", end: "block" }], left: { gongsunzan: 0.4 } },
      { against: ["zhangfei"], way: "qiao",
        tell: "兩個人打了五十多合，馬蹄揚起的土把太陽都遮住了。呂布的戟尖一直點著張飛的左肩，三下，都沒有刺實。他的眼睛，看著張飛的馬腿。",
        why: "左肩是假的。戟上的月牙往下一勾，要勾的是馬腿。張飛罵了一聲，蛇矛往地上一插，剛好擋住。",
        blows: [{ on: "zhangfei", end: "block" }], left: { zhangfei: 0.8, lvbu: 0.9 } },
      { against: ["zhangfei", "guanyu"], way: "kuai",
        tell: "一個紅臉長鬚的也拍馬上去了，八十二斤的青龍刀，一前一後把呂布夾在中間。呂布鬆開韁繩，兩隻手握在戟桿正中間，戟頭和戟尾一起動了起來，你數不清有幾枝。",
        why: "握在中間，兩頭都能用。每一下都不重，可是一下接一下，一個人就頂得住兩個人。又打了三十合，還是壓不倒他。你看見他在笑，是很久沒有遇到對手的那種笑。",
        blows: [{ on: "guanyu", end: "dodge" }, { on: "zhangfei", end: "block" }], left: { zhangfei: 0.7, guanyu: 0.9, lvbu: 0.75 } },
      { against: ["zhangfei", "guanyu", "liubei"], way: "qiao",
        tell: "那兩個人的大哥也上去了，兩手兩把劍。三匹馬圍著一個人，像走馬燈一樣轉。呂布忽然挺起戟，直直往使雙劍的臉上刺過去。他的馬頭，卻朝著虎牢關。",
        why: "臉上那一戟是虛的。使雙劍的往旁邊一閃，走馬燈就破了一個缺口。呂布倒拖著畫戟，從缺口裡一溜煙回關去了。",
        blows: [{ on: "liubei", end: "dodge" }], left: { zhangfei: 0.65, guanyu: 0.8, liubei: 0.9, lvbu: 0.5 } },
    ],
    learnt: "呂布的路數：近身用快，追人用剛，要走的時候用巧。",
    end: "八路人馬都看呆了，忘了自己是來打仗的。過了一會兒，不知道是誰先喊了一聲，你們一起追到關下。關上旗子亂搖。你張開嘴，想起剛才那一句。",
  },
};
