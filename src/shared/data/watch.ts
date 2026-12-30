// 觀戰 (owner 2026-12-30: 「甲可以」, then 「他們自己打就行，不必玩家控制」): the dreams were all made alike, 486 of them with three pages and two choices. In a chapter that is a famous fight one now stands in the first row and it is fought out on the stage before one, with its story running under it; there is nothing to press.
// One is still only somebody who was there; what happens is what happened. By book and title as written (`actKey`). The page is client/watch.ts. Through tr().
import type { Form } from "../forms.js";

export interface Fighter_ { id: string; name: string; /** For his picture at the side. */ pic: "jiang" | "bing" | "dao" | "xia" | "shou" | "qin" | "yu" | "she"; /** None: his bare hands. */ weapon?: { name: string; kind: string; damage: number }; head?: "trident" | "helmet" | "plume" | "band" | "crown"; plate?: 0 | 1 | 2; horse?: boolean;
  /** A beast, and what one sees of it; 大聖 in all his finery. */ beast?: boolean; wings?: boolean; tail?: boolean; sage?: boolean }
export interface WatchTurn {
  /** Those against him, the one who faces him first. */
  against: string[];
  /** Who stands on the right from here on, if it is another than before. */
  foe?: string;
  /** The hour has changed. */
  hour?: number;
  /** Told while they circle and he gathers himself; `way`: how he stands, and strikes. */
  tell: string; way: Form;
  /** Told as the blow falls. */
  why: string;
  /** Who stops it by coming in at that moment, and what he shouts. */
  comes?: { id: string; line: string };
  /** The blow, on whom, and how it ends; it is his unless `from` says otherwise. */
  blows: { on: string; end: "hit" | "block" | "dodge"; from?: string; /** From afar. */ far?: "arrow" }[];
  /** Who is out of it after that. */
  down?: string;
  /** How much each has left after it, of 1. */
  left?: Record<string, number>;
}
export interface Watch { /** Seen only as shadows upon the cloth of a tent. */ shade?: boolean; /** The minute of the day it is there; none: broad day. */ hour?: number; foe: string; folk: Fighter_[]; turns: WatchTurn[]; /** What comes after it, up to the chapter's own small deed. */ end: string }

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
    end: "八路人馬都看呆了，忘了自己是來打仗的。過了一會兒，不知道是誰先喊了一聲，你們一起追到關下。關上旗子亂搖。你張開嘴，想起剛才那一句。",
  },
  "sanguo:溫酒斬華雄": {
    shade: true, hour: 1020, foe: "huaxiong",
    folk: [
      { id: "huaxiong", name: "華雄", pic: "jiang", weapon: { name: "大刀", kind: "blade", damage: 50 }, head: "helmet", plate: 2, horse: true },
      { id: "yushe", name: "俞涉", pic: "bing", weapon: { name: "長槍", kind: "spear", damage: 25 }, head: "helmet", plate: 1, horse: true },
      { id: "panfeng", name: "潘鳳", pic: "bing", weapon: { name: "大斧", kind: "hammer", damage: 40 }, head: "helmet", plate: 2, horse: true },
      { id: "guanyu", name: "關羽", pic: "jiang", weapon: { name: "青龍偃月刀", kind: "blade", damage: 60 }, head: "band", plate: 1, horse: true },
    ],
    turns: [
      { against: ["yushe"], way: "kuai",
        tell: "天快黑了，營火把外頭的人影，一個一個映在帳幕上。袁術的驍將俞涉第一個出去。你看著他的影子跑過去，槍舉得很高。",
        why: "一合，兩合。第三合，帳幕上只剩下一個影子。探馬進來跪下，話還沒有說，大家都知道了。",
        blows: [{ on: "yushe", end: "hit" }], down: "yushe", left: { yushe: 0 } },
      { against: ["panfeng"], way: "gang",
        tell: "韓馥拍著胸口說：「我有上將潘鳳，可斬華雄。」潘鳳提著一柄大斧上馬。他的影子，比剛才那個大一倍。",
        why: "斧頭的影子舉起來，沒有落下去。帳裡的人都低頭看自己的靴子。袁紹嘆氣：「可惜我的顏良、文醜沒有來！」",
        blows: [{ on: "panfeng", end: "hit" }], down: "panfeng", left: { panfeng: 0 } },
      { against: ["guanyu"], way: "gang",
        tell: "階下有個紅臉長鬚的馬弓手說，他去。你把熱酒斟上，他看了一眼：「酒且斟下，某去便來。」帳門掀開，又落下。",
        why: "關外的鼓聲好像天要塌下來。帳幕上兩個影子撞在一起，分不出誰是誰。火光晃了一下，什麼都看不見了。",
        blows: [{ on: "guanyu", end: "block" }, { on: "huaxiong", end: "block", from: "guanyu" }] },
    ],
    end: "鼓聲停了。沒有人說話，也沒有人敢出去看。你低下頭，那杯酒就在你面前。",
  },
  "sanguo:斬顏良誅文醜": {
    foe: "yanliang",
    folk: [
      { id: "yanliang", name: "顏良", pic: "jiang", weapon: { name: "大刀", kind: "blade", damage: 50 }, head: "plume", plate: 2, horse: true },
      { id: "songxian", name: "宋憲", pic: "bing", weapon: { name: "長槍", kind: "spear", damage: 25 }, head: "helmet", plate: 1, horse: true },
      { id: "xuhuang", name: "徐晃", pic: "jiang", weapon: { name: "大斧", kind: "hammer", damage: 45 }, head: "helmet", plate: 2, horse: true },
      { id: "guanyu", name: "關羽", pic: "jiang", weapon: { name: "青龍偃月刀", kind: "blade", damage: 60 }, head: "band", plate: 1, horse: true },
      { id: "wenchou", name: "文醜", pic: "jiang", weapon: { name: "鐵槍", kind: "spear", damage: 45 }, head: "plume", plate: 2, horse: true },
    ],
    turns: [
      { against: ["songxian"], way: "gang",
        tell: "顏良十萬人馬排在城下。宋憲挺槍出去，馬跑得很快，喊得也很大聲。顏良坐在麾蓋底下，等他跑近了，才把刀提起來。",
        why: "不到三合，一刀。跟著出去的魏續，也是一刀。城上沒有人再擂鼓了。",
        blows: [{ on: "songxian", end: "hit" }], down: "songxian", left: { songxian: 0 } },
      { against: ["xuhuang"], way: "qiao",
        tell: "徐晃掄著大斧出馬了，他是曹公手下數一數二的。兩個人打了二十合。",
        why: "徐晃撥馬回來，臉是白的，斧柄上多了一道刀痕。曹公在土山上，很久沒有說話，後來叫人去請一個人。",
        blows: [{ on: "xuhuang", end: "block" }, { on: "xuhuang", end: "hit" }], left: { xuhuang: 0.4, yanliang: 0.9 } },
      { against: ["guanyu"], way: "kuai",
        tell: "那個紅臉的人看了一眼：「插標賣首罷了。」他倒提著刀，一匹紅馬從土山上直衝下來。十萬人像水波一樣，自己往兩邊分開。",
        why: "你還沒有數到二十。顏良剛要開口問他是誰，刀已經到了。他下馬，上馬，出陣，像走在沒有人的地方。",
        blows: [{ on: "yanliang", end: "hit", from: "guanyu" }], down: "yanliang", left: { yanliang: 0 } },
      { against: ["guanyu"], way: "kuai",
        tell: "過了幾天，在延津渡口，文醜來替顏良報仇。他一個人戰張遼、徐晃兩個，還佔上風。然後他看見了那匹紅馬。",
        why: "戰不到三合，文醜心裡怯了，撥馬繞著河走。那匹紅馬太快。你後來常想，如果騎別的馬，他也許跑得掉。",
        blows: [{ on: "wenchou", end: "hit", from: "guanyu" }], foe: "wenchou", down: "wenchou", left: { wenchou: 0 } },
    ],
    end: "後來他知道哥哥在哪裡了，去辭行，曹公躲著不見。他就把送他的金銀一樣一樣封好，只帶了舊人、舊行李，出北門去了。你被派去看那間空屋子，桌上放著漢壽亭侯的印。",
  },
  "sanguo:過五關斬六將": {
    foe: "guanyu",
    folk: [
      { id: "guanyu", name: "關羽", pic: "jiang", weapon: { name: "青龍偃月刀", kind: "blade", damage: 60 }, head: "band", plate: 1, horse: true },
      { id: "kongxiu", name: "孔秀", pic: "bing", weapon: { name: "長槍", kind: "spear", damage: 25 }, head: "helmet", plate: 1, horse: true },
      { id: "hanfu", name: "韓福", pic: "bing", weapon: { name: "鐵胎弓", kind: "archery", damage: 25 }, head: "helmet", plate: 1, horse: true },
      { id: "bianxi", name: "卞喜", pic: "dao", weapon: { name: "流星錘", kind: "whip", damage: 30 }, head: "band", plate: 1 },
      { id: "wangzhi", name: "王植", pic: "bing", weapon: { name: "長槍", kind: "spear", damage: 25 }, head: "helmet", plate: 1, horse: true },
      { id: "qinqi", name: "秦琪", pic: "bing", weapon: { name: "大刀", kind: "blade", damage: 28 }, head: "helmet", plate: 1, horse: true },
    ],
    turns: [
      { against: ["kongxiu"], way: "gang",
        tell: "第一關，東嶺關。守將孔秀伸手攔住：「沒有文憑，要過去，就留下家小做抵押。」二將軍回頭看了看車上的兩位嫂嫂。",
        why: "只一合。二將軍對關上的兵說：「你們不要跑，這不關你們的事。」你把車趕了過去，手一直在抖。",
        blows: [{ on: "kongxiu", end: "hit" }], down: "kongxiu", left: { kongxiu: 0 } },
      { against: ["hanfu"], way: "kuai",
        tell: "第二關，洛陽。太守韓福躲在關門後面，拉滿了弓。二將軍正在看前頭，沒有看見。",
        why: "一箭射中左臂。他用嘴把箭拔出來，血流不住，還是衝了過去。夫人在車上喊你：「不要停！讓二叔看見車在走！」",
        blows: [{ on: "guanyu", end: "hit", from: "hanfu", far: "arrow" }, { on: "hanfu", end: "hit" }], down: "hanfu", left: { hanfu: 0, guanyu: 0.8 } },
      { against: ["bianxi"], way: "qiao",
        tell: "第三關，汜水關。卞喜在鎮國寺請他喝茶，帷幕後面站著兩百個刀斧手。一個老和尚摸了摸自己的戒刀，朝二將軍看了一眼。",
        why: "卞喜的流星錘從袖子裡飛出來。二將軍用刀隔開，趕上去，一刀。那個和尚收拾了衣缽，說這裡住不下去了。",
        blows: [{ on: "guanyu", end: "block", from: "bianxi" }, { on: "bianxi", end: "hit" }], down: "bianxi", left: { bianxi: 0 } },
      { hour: 1300, against: ["wangzhi"], way: "kuai",
        tell: "第四關，滎陽。太守王植請你們住館驛，半夜要放火。有個叫胡班的小吏把什麼都說了，替你們開了城門。後面火把追上來了。",
        why: "二將軍勒馬回身：「我和你沒有仇，為什麼要燒我？」王植不說話，挺槍就刺。只一合，火把都掉在地上。",
        blows: [{ on: "guanyu", end: "dodge", from: "wangzhi" }, { on: "wangzhi", end: "hit" }], down: "wangzhi", left: { wangzhi: 0, guanyu: 0.7 } },
      { hour: 385, against: ["qinqi"], way: "gang",
        tell: "第五關，黃河渡口。守將秦琪橫著刀：「你敢過去嗎？」二將軍說：「你知道顏良、文醜嗎？」他很累了，你聽得出來。",
        why: "還是一刀。過了河，他在馬上嘆氣：「我不是想沿路殺人，實在是不得已。曹公知道了，一定說我是負恩的人。」",
        blows: [{ on: "qinqi", end: "hit" }], down: "qinqi", left: { qinqi: 0 } },
    ],
    end: "後來有三個使者先後追來，都拿著曹公的公文：沿路關隘，不許攔阻。只是遲了一點。今天你又趕著空車，經過第一座關。",
  },
  "sanguo:葭萌關夜戰馬超": {
    foe: "machao",
    folk: [
      { id: "machao", name: "馬超", pic: "jiang", weapon: { name: "長槍", kind: "spear", damage: 55 }, head: "plume", plate: 2, horse: true },
      { id: "zhangfei", name: "張飛", pic: "jiang", weapon: { name: "丈八蛇矛", kind: "spear", damage: 55 }, head: "band", plate: 1, horse: true },
    ],
    turns: [
      { against: ["zhangfei"], way: "gang",
        tell: "「認得燕人張翼德嗎！」「我家世代公侯，誰認得你這村夫！」兩匹馬一齊衝出去，兩枝槍攪在一起。你在關上擂鼓。",
        why: "一百多回合，不分勝負。主公的手抓著牆磚。張飛快的時候，他緊張；馬超快的時候，他也緊張。",
        blows: [{ on: "zhangfei", end: "block" }, { on: "machao", end: "block", from: "zhangfei" }], left: { zhangfei: 0.9, machao: 0.9 } },
      { hour: 1020, against: ["zhangfei"], way: "kuai",
        tell: "鑼響了，兩個人回來喝了口水。張飛連頭盔也不戴了，只包一塊頭巾，又衝出去。又是一百回合。",
        why: "天黑了，主公說明天再打。張飛大叫：「多點火把，安排夜戰！不勝馬超，誓不上關！」馬超也換了馬：「我不勝你，誓不回寨！」",
        blows: [{ on: "zhangfei", end: "dodge" }, { on: "machao", end: "dodge", from: "zhangfei" }], left: { zhangfei: 0.75, machao: 0.75 } },
      { hour: 1300, against: ["zhangfei"], way: "qiao",
        tell: "千百枝火把，照得像白天一樣。他們的影子有城牆那麼高。馬超忽然撥馬就走，好像輸了。張飛追了上去。",
        why: "馬超一扭身，一柄銅鎚飛過來。張飛早就防著，一閃，銅鎚從耳朵邊過去了。這回輪到張飛走，馬超追。",
        blows: [{ on: "zhangfei", end: "dodge", far: "arrow" }] },
      { against: ["zhangfei"], way: "kuai",
        tell: "張飛跑著跑著，把蛇矛掛在馬鞍上，手摸到了弓。",
        why: "他回身就是一箭。馬超也閃過了。兩個人都勒住馬，隔著火光看對方。你忽然覺得，他們誰也不想贏得太快。",
        blows: [{ on: "machao", end: "dodge", from: "zhangfei", far: "arrow" }], left: { zhangfei: 0.6, machao: 0.6 } },
    ],
    end: "誰也沒有贏誰。主公在陣前喊：「馬孟起，你收兵歇息，我不趕你。」後來馬超投了主公。那兩個人做了一輩子的同事，聽說再也沒有打過。火把一枝一枝熄了，你手裡還剩一枝，沒有點過。",
  },
  "shuihu:景陽岡打虎": {
    hour: 1100, foe: "hu",
    folk: [
      { id: "hu", name: "吊睛白額大蟲", pic: "shou", beast: true },
      { id: "wusong", name: "武松", pic: "xia", weapon: { name: "哨棒", kind: "staff", damage: 20 }, head: "band", plate: 0 },
      { id: "wusong2", name: "武松", pic: "xia", head: "band", plate: 0 },
    ],
    turns: [
      { against: ["wusong"], way: "gang",
        tell: "一陣狂風過去，樹背後跳出一隻吊睛白額大蟲。那人叫聲「啊呀」，從青石上翻下來，酒都變成冷汗出了。老虎把爪子往地上一按。",
        why: "牠從半空裡撲下來。那人一閃，閃到老虎背後去了。",
        blows: [{ on: "wusong", end: "dodge" }] },
      { against: ["wusong"], way: "gang",
        tell: "老虎最難看背後。牠前爪搭在地上，把腰一掀。",
        why: "他又閃過了。老虎大吼一聲，像半天打了一個雷，整座山岡都在抖。你在草裡抱著鋼叉，也在抖。",
        blows: [{ on: "wusong", end: "dodge" }] },
      { against: ["wusong"], way: "kuai",
        tell: "牠把尾巴豎起來，像一根鐵棒，倒豎著一剪。",
        why: "還是落了空。你當了半輩子獵戶，知道老虎就是這三樣：一撲，一掀，一剪。三樣都落空，牠自己先洩了一半的氣。",
        blows: [{ on: "wusong", end: "dodge" }], left: { hu: 0.75 } },
      { against: ["wusong"], way: "gang",
        tell: "那人雙手舉起哨棒，用盡一生的力氣，從半空劈了下去。",
        why: "一聲響，連枝帶葉掉了一地。沒有打到老虎，打在枯樹上。哨棒斷成兩截，手裡只剩一半。",
        blows: [{ on: "hu", end: "dodge", from: "wusong" }] },
      { against: ["wusong2"], way: "gang",
        tell: "他把半截棒子丟了。老虎又撲過來，他往後一跳，兩隻手揪住老虎頂上的花皮，用力按了下去。",
        why: "他騰出右手，提起鐵鎚一樣的拳頭，打了五七十下。老虎在底下刨出兩個坑來，慢慢地，不刨了。",
        blows: [{ on: "hu", end: "hit", from: "wusong2" }, { on: "hu", end: "hit", from: "wusong2" }, { on: "hu", end: "hit", from: "wusong2" }], down: "hu", left: { hu: 0, wusong2: 0.3 } },
    ],
    end: "他自己也沒有力氣了，坐在青石上想：要是再跳出一隻來，怎麼打得過？這時候，你們兩個披著虎皮的，從草裡站了起來。「啊呀！我這回完了！」他說。那天是你們扶他下岡的。那塊青石頭，太陽曬了一天，還是暖的。",
  },
  "shuihu:醉打蔣門神": {
    foe: "jiang",
    folk: [
      { id: "jiang", name: "蔣門神", pic: "dao", head: "band", plate: 0 },
      { id: "wusong", name: "武松", pic: "xia", head: "band", plate: 0 },
    ],
    turns: [
      { against: ["wusong"], way: "qiao",
        tell: "武二爺喝了三十幾碗，其實只有五七分醉，卻裝成十分，東倒西歪地走進店裡鬧事。蔣門神丟下蠅拂子，大步趕了過來。",
        why: "蔣門神見他醉了，沒有把他放在心上。武二爺兩個拳頭在他臉前晃了兩晃，一下也沒有打。",
        blows: [{ on: "jiang", end: "dodge", from: "wusong" }] },
      { against: ["wusong"], way: "gang",
        tell: "他忽然轉過身，走了。像是怕了，又像是忘了要做什麼。蔣門神大怒，搶上來就要抓。",
        why: "武二爺一飛腳，左腳正踢在小腹上。蔣門神雙手按著肚子，蹲了下去。",
        blows: [{ on: "jiang", end: "hit", from: "wusong" }], left: { jiang: 0.55 } },
      { against: ["wusong"], way: "kuai",
        tell: "左腳還沒有落地，他整個人已經旋了過來。你躲在槐樹後面，忘了喘氣。",
        why: "右腳早到了，踢在額角上。蔣門神往後便倒。這一招有名字，叫玉環步，鴛鴦腳。他一步也沒有踉蹌。",
        blows: [{ on: "jiang", end: "hit", from: "wusong" }], down: "jiang", left: { jiang: 0 } },
    ],
    end: "蔣門神躺在地上，答應了三件事：把店還給人，賠不是，連夜離開。從那天起，快活林的酒客都喜歡學武二爺走路。你站在門口看，誰是裝的，誰是真的醉了，一眼就看得出來。",
  },
  "xiyou:大戰二郎神": {
    foe: "erlang",
    folk: [
      { id: "erlang", name: "二郎神", pic: "jiang", weapon: { name: "三尖兩刃刀", kind: "blade", damage: 70 }, head: "crown", plate: 2 },
      { id: "dasheng", name: "齊天大聖", pic: "xia", weapon: { name: "如意金箍棒", kind: "staff", damage: 80 }, sage: true },
      { id: "que", name: "麻雀", pic: "qin", beast: true, wings: true },
      { id: "yao", name: "鷂鷹", pic: "qin", beast: true, wings: true },
      { id: "yu", name: "魚", pic: "yu", beast: true, tail: true },
      { id: "yuying", name: "魚鷹", pic: "qin", beast: true, wings: true },
      { id: "she", name: "水蛇", pic: "she", beast: true, tail: true },
      { id: "he", name: "灰鶴", pic: "qin", beast: true, wings: true },
      { id: "bao", name: "花鴇", pic: "qin", beast: true, wings: true },
      { id: "erlang2", name: "二郎神", pic: "jiang", weapon: { name: "彈弓", kind: "archery", damage: 50 }, head: "crown", plate: 2 },
    ],
    turns: [
      { against: ["dasheng"], way: "gang",
        tell: "半天裡兩個人打成一團，一根棒子，一柄三尖兩刃刀。你在土地廟門口抬頭看，已經三百多回合了。",
        why: "猴子那邊的兵先散了。使棒子的回頭看了一眼，心裡一慌，把棒子變成一根針，塞進耳朵裡，不見了。",
        blows: [{ on: "erlang", end: "block", from: "dasheng" }, { on: "dasheng", end: "block" }], left: { dasheng: 0.7, erlang: 0.85 } },
      { against: ["que"], way: "kuai",
        tell: "一隻麻雀從天上掉下來，停在樹梢，一動也不動。追的人把刀一放，抖抖翅膀，成了一隻鷂鷹。",
        why: "鷂鷹撲下來，麻雀早一步飛走了。你眼睛都花了，他們已經到了溪邊。",
        blows: [{ on: "que", end: "dodge" }], foe: "yao" },
      { against: ["yu"], way: "kuai",
        tell: "撲通一聲，水裡多了一條魚。岸上多了一隻魚鷹，盯著水面：「這條魚的尾巴不紅，看見我就轉身，一定是他。」",
        why: "啄了一口，只濺起一朵水花。",
        blows: [{ on: "yu", end: "dodge" }], foe: "yuying" },
      { against: ["she"], way: "qiao",
        tell: "水裡竄出一條水蛇，往草叢裡鑽。魚鷹脖子一伸，成了一隻灰鶴，長嘴像一把鐵鉗。",
        why: "差一點就夾住了。水蛇一跳，成了一隻花鴇，呆呆地站在蓼花叢裡。",
        blows: [{ on: "she", end: "dodge" }], foe: "he", left: { dasheng: 0.6 } },
      { against: ["bao"], way: "gang",
        tell: "追的人現了原身，是個很俊的年輕人，額頭上有一隻豎著的眼睛。他取出彈弓，嘴角帶著笑，像很久沒有這樣玩過了。",
        why: "一顆彈子，花鴇滾下了山崖。你跑過去看，崖底下沒有鳥，多了一座土地廟，跟你這座一模一樣。",
        blows: [{ on: "bao", end: "hit", far: "arrow" }], foe: "erlang2", down: "bao", left: { bao: 0 } },
    ],
    end: "窗子對，門對，神像也對。就是後面豎著一根旗竿。二郎神看見就笑了：「我只見過廟宇，沒見過旗竿豎在後面的。等我先搗窗子，後踢門！」那廟「呼」的一聲就不見了。你後來一直想不通，換了是你，那根尾巴該放在哪裡才好？",
  },
  "shuoyue:槍挑小梁王": {
    foe: "chaigui",
    folk: [
      { id: "chaigui", name: "小梁王柴桂", pic: "jiang", weapon: { name: "金背大砍刀", kind: "blade", damage: 50 }, head: "crown", plate: 2, horse: true },
      { id: "yuefei", name: "岳飛", pic: "jiang", weapon: { name: "瀝泉槍", kind: "spear", damage: 50 }, head: "band", plate: 0, horse: true },
    ],
    turns: [
      { against: ["yuefei"], way: "gang",
        tell: "生死文書按了手印，兩匹馬進了校場。小梁王低聲說：「你詐敗讓我，我有重賞。不然，你的命就難保了。」說完，舉刀就砍。",
        why: "岳飛舉槍架住，沒有還手。「千歲，今天天下的舉子都在這裡，您何必跟窮人家爭這個？」",
        blows: [{ on: "yuefei", end: "block" }] },
      { against: ["yuefei"], way: "gang",
        tell: "小梁王以為他怕了，第二刀，第三刀，一刀比一刀重。臺上的張大人笑著喝茶。宗大人的手按在桌子上。",
        why: "都架住了。岳飛的臉色變了：「千歲，我讓了你三刀了。你要是還不停手，我就不客氣了。」",
        blows: [{ on: "yuefei", end: "block" }, { on: "yuefei", end: "block" }], left: { yuefei: 0.85 } },
      { against: ["yuefei"], way: "kuai",
        tell: "小梁王罵了一聲，第四刀，朝頭頂劈下來。",
        why: "你只看見槍尖動了一下。刀還舉在半空，馬上已經沒有人了。整個校場，一點聲音也沒有。你手裡的筆掉在地上。",
        blows: [{ on: "chaigui", end: "hit", from: "yuefei" }], down: "chaigui", left: { chaigui: 0 } },
    ],
    end: "張邦昌喊拿下，喊斬。滿場的武舉都叫了起來。宗大人一拍桌子：「放他走！」五匹馬一陣風似的出了城門。沒有人中狀元。你收拾桌子，那盒印泥還開著，紅紅的。",
  },
};
