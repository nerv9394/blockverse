// 夢 (owner 2026-12-26: 「新建人物會不會有個夢回兩個宗師大戰，然後再開始」, 「可以 demo 後期玩法」): before one's own life begins one dreams of a bout between two masters, and is one of
// them; then three sights of what there is to come. The rules are in rules/dream.ts. Shown through tr().
import type { NpcDef } from "../npcs.js";
export const DREAM_ROOM = "yt2_path";
export const DREAM_OPENS = "你練了一輩子武。\n人家說你是天才，也有人說你是武痴。別人練十年的，你三個月就會。天下已經沒有對手，只差最後一步，怎麼也踏不出去。\n雲在腳底下。攔在前面的，是一個穿白衣的老人，槍尖上停著一片雪。「三十年了。」他說，「今天把它打完。」\n（輸贏都不要緊。挑一樣兵器，按下去就開打；按「醒來」可以跳過。）";
/** It is not the old man who ends it (owner 2026-12-28: 「夢回跌下來，是因為大聖突然入來搞局，把兩人都打傷」): 《西遊記》's 齊天大聖 comes by, by the beat from when he bursts in; {0} is the old man. */
export const DREAM_SAGE = "齊天大聖", SAGE_STAFF = "如意金箍棒";
export const SAGE_SAYS: Record<number, string> = {
  0: "雲裡忽然翻進來一個人：頭上兩根長長的翎子，一身黃金甲，披著紅披風，扛著一根兩頭金箍的棒子。\n「三十年還沒打完？」他撓撓腮，「俺老孫在旁邊看得手都癢了！」",
  1: "他把棍子迎風一晃，碗口粗細，也不看誰是誰，橫著就掃了過來。白衣老人的槍彎成了一張弓，人飛了出去！",
};
export const SAGE_BLOWS: [him: string, me: string] = ["$N一棍橫掃，$n飛了出去！", "$N嘴裡說著「還有一個」，$w已經到了$n胸口。這一下很隨便，也很重！"];
export const DREAM_ENDS = "你們兩個一起飛在半空。「咦，」那人搔搔頭，「打重了。」一個筋斗，不見了。\n白衣老人捂著胸口，看著你往下掉，隔著風朝你喊：「你修了一生，到底悟了什麼？悟空悟了，你卻沒有！想明白了，再自己走上來！」\n你想答他，才發現一個字也答不出來。腳下的雲給那根棍子捅了個大洞。你往下掉。";
export const DREAM_WAKES = "「客官，客官？」有人在搖你的肩膀。\n天亮了。你躺在青石鎮的老榕樹底下，手裡什麼也沒有。那雙練了一輩子的手，又變回了年輕的手，一個繭也沒有。胸口還有一點疼。\n一身的功夫，一招也想不起來了，只記得老人最後那句話：你修了一生，到底悟了什麼？";
/** What one falls through on the way back: a place, what one sees there, and in small print what it takes. */
export const DREAM_SIGHTS: { room: string; text: string; how: string }[] = [
  { room: "cb_dock", text: "雲散了一層。底下是一條大江，江上連著船，船上連著火。鼓聲從兩岸壓過來，有人在你耳邊喊：「將軍，往哪裡打？」", how: "（帶得動兵的人，可以攻城、守關、火燒連營。）" },
  { room: "tg_nantian", text: "你沒有往下掉，反而往上。雲裡開著一座門，門前站著四個很高很高的人。最左邊那個低頭看看你：「又一個走上來的。」", how: "（修道的人，上得了天宮，也下得了酆都。）" },
  { room: "jl_hall", text: "最後是一間很大、很靜的殿。一把椅子放在最高的地方，空著。你走上去，手剛碰到扶手，聽見雞叫。", how: "（功名考到頂，連這把椅子都有人坐過。也有人坐了，又站起來走了。）" },
];
/** What lies in one's hand in the dream, and what one wears (owner 2026-12-28: 「夢回一戰要最好裝備，不同裝備有不同特效」): the first is there of itself, for the others one looks down again. */
export interface DreamKit { id: string; take: string; looks: string; weapon: string; wear: string; worn: Record<string, string>; arts: string[]; short: string[] }
export const DREAM_KITS: DreamKit[] = [
  { id: "sword", take: "出劍", looks: "", weapon: "zhuxianjian", wear: "huangjinjia", worn: { head: "sanchaguan", feet: "mangxie", charm: "huxinjing" }, arts: ["shangqingjian", "xuantianjian"], short: ["劍氣", "龜蛇", "天雷"] },
  { id: "blade", take: "出刀", looks: "你再低頭看，手裡是一把青龍偃月刀，刀背上的龍睜著眼睛。好像從來就是這一把。", weapon: "yanyuedao", wear: "yanlingjia", worn: { head: "shutiekui", feet: "jipixue", charm: "huxinjing" }, arts: ["chunqiudao", "yangjiadao"], short: ["溫酒", "吹毛", "天雷"] },
  { id: "spear", take: "出槍", looks: "你再低頭看，手裡是一桿火尖槍，槍尖上的火照亮了腳下的雪。好像從來就是這一桿。", weapon: "huojianqiang", wear: "changbanpao", worn: { head: "sijiaokui", feet: "yexingxue", charm: "buhuaxue" }, arts: ["huojianqiang", "yuejiaqiang"], short: ["風火", "挑", "天雷"] },
];
/** Said while one fights, by the heartbeat. */
export const DREAM_COACH: Record<number, string> = {
  1: "（這是夢，輸贏都不要緊。下面三個是你的絕招，按一個試試。想跳過，按「醒來」。）",
  8: "（像猜拳：左上角的圓環，箭頭指著誰就剋誰。看他身上的記號，挑一招剋他。手上這套沒有的，用絕招補。）",
  11: "（同一招使第二次，他就有了防備。換一招。）",
  17: "（按左邊的黃紙「符」，用手指照著小圖一筆畫出火、水或風，兵器就帶上它。畫兩筆，還會變成別的。）",
};
export const DREAM_WINDUP: Record<"block" | "dodge" | "rush", string> = {
  block: "（他要出絕招了！腳步細碎，是要連出幾招：按「招架」。）",
  dodge: "（他又在蓄勢！深深吸一口氣，是用盡全力的一擊：按「閃避」。）",
  rush: "（他眼神飄忽，像在等你上當，是有詐：不要等，按「搶攻」。）",
};
export const DREAM_AS = "白衣老人";
export const DREAM_FOLK: NpcDef[] = [1, 2, 3, 4].map((n): NpcDef => ({
  id: `mengren-${n}`, name: "夢裡的人", ids: [`mengren-${n}`], gender: "male", tags: ["夢裡的人"], desc: "一身白衣，鬍子也是白的。雪落在他身上，不化。", home: { room: DREAM_ROOM },
  greet: "「三十年了。」他說。", exp: 3_000_000, skills: { unarmed: 10 }, attrs: { str: 25, con: 25, dex: 25 }, ask: {}, tale: true, unranked: true,
})).concat([1, 2, 3, 4].map((n): NpcDef => ({
  id: `mengsheng-${n}`, name: "夢裡的猴子", ids: [`mengsheng-${n}`], gender: "male", tags: ["修士", "夢裡的猴子"], desc: "頭戴鳳翅紫金冠，身穿鎖子黃金甲，足登步雲履，扛著一根棍子。他也在看你。", home: { room: DREAM_ROOM },
  greet: "「俺老孫只是路過。」", exp: 9_000_000, skills: { unarmed: 10 }, attrs: { str: 40, con: 40, dex: 40 }, ask: {}, tale: true, unranked: true,
})));
