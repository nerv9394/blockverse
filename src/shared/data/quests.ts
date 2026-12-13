// Quests (errands), XKX style: ask someone for work, do it, come back and report.
// goal: kill an NPC `count` times, bring items, or visit a room (by place room key). A quest whose NPC or room
// a world lacks is simply not offered there. `repeat`: may be done again after reporting.
import type { QuestDef } from "../quests.js";

/** Topics that mean "have you got work for me?" when asking someone. */
export const QUEST_WORDS = ["任務", "quest", "job", "工作", "幫手", "幫忙", "差事"];

export const QUESTS: QuestDef[] = [
  // ---------- 引導劇情: the first steps for a newcomer, enough to get by (`guide` shows the next one) ----------
  {
    id: "guide-arrive", name: "初到青石鎮", giver: "xiaoer", guide: 1,
    intro: "「客官新來的吧？江湖險惡，先學點防身的本事。武館的王教頭人很好，不用拜師也肯教，你去武館找他吧！」",
    done: "「找到王教頭了？那就好。這兩個饅頭送你，肚子餓了就吃（eat 饅頭），吃飽了力氣恢復得快。」",
    goal: { visit: { room: "wuguan", name: "武館" } },
    reward: { exp: 5, money: 50, item: { id: "mantou", count: 2 } },
  },
  {
    id: "guide-basics", name: "打好根基", giver: "wangjiaotou", guide: 2,
    intro: "「想在江湖立足，先打好根基。跟我學基本拳腳（學王教頭基本拳腳五次），練到三級再來找我。」",
    done: "「有點樣子了！記住：學武功要花精和潛能，累了就休息，精神回來再學。」",
    goal: { skill: { id: "unarmed", level: 3 } },
    reward: { exp: 10, pot: 20 },
  },
  {
    id: "guide-wood", name: "出城挖材料", giver: "yanglaoban", guide: 3,
    intro: "「出了城門就是荒野，樹、石頭、沙子都挖得到（挖東、dig e）。幫我挖三塊木頭回來，教你認識一下城外。」",
    done: "「好木頭！這瓶金創藥送你，受了傷就敷上（eat 金創藥）。在野外小心野獸。」",
    goal: { bring: { item: "wood", count: 3 } },
    reward: { exp: 10, money: 30, item: { id: "jinchuang", count: 1 } },
  },
  {
    id: "guide-temple", name: "城隍廟", giver: "qianzhanggui", guide: 5,
    intro: "「客官，在江湖上行走，難免有失手的時候。要是被人打昏、打死，醒來就在城隍廟，身上的錢也會丟。你先去城隍廟認認路吧。」",
    done: "「認得路就好。記住：錢放身上會丟，存在錢莊就不會（deposit 存錢）。這點小錢給你當本錢。」",
    goal: { visit: { room: "temple", name: "城隍廟" } },
    reward: { exp: 5, money: 100 },
  },
  {
    id: "wang-dogs", name: "練膽", giver: "wangjiaotou", guide: 4,
    intro: "「學武先要練膽。南門外有幾隻野狗常常嚇壞小孩，你去打死三隻回來告訴我。」",
    done: "王教頭拍拍你的肩膀：「好！膽色有了，以後練功就快些。」",
    goal: { kill: { npc: "yegou", count: 3 } },
    reward: { exp: 30, pot: 30, money: 50 },
  },
  {
    id: "wang-xingxing", name: "北門怪獸", giver: "wangjiaotou", needs: "wang-dogs",
    intro: "「北門外有隻白耳狌狌，會站起來走路，偷了很多農家的雞。你去收拾牠兩次。」",
    done: "「做得好！這些山海異獸可不好惹，這回你算是有些本事了。」",
    goal: { kill: { npc: "xingxing", count: 2 } },
    reward: { exp: 80, pot: 80, money: 100 },
  },
  {
    id: "xiaoer-wood", name: "收柴", giver: "xiaoer", repeat: true,
    intro: "「客官，廚房的柴用光了！你能不能幫我找五塊木頭回來？城外的樹就挖得到。」",
    done: "「多謝客官！這些是柴錢，你收好。」",
    goal: { bring: { item: "wood", count: 5 } },
    reward: { exp: 10, money: 120 },
  },
  {
    id: "yang-sand", name: "收沙", giver: "yanglaoban", repeat: true,
    intro: "「我要些沙來做玻璃，河邊沙灘就有，幫我找十份回來吧。」",
    done: "「好沙好沙！這裡是工錢。」",
    goal: { bring: { item: "sand", count: 10 } },
    reward: { exp: 10, money: 60 },
  },
  {
    id: "smith-iron", name: "送鐵", giver: "zhangtiejiang",
    intro: "「我的鐵用完了。你到山上挖三塊鐵礦拿來，我送你一把鐵劍。」",
    done: "張鐵匠接過鐵，叮叮噹噹打了一陣：「拿去！這把劍包你用得順手。」",
    goal: { bring: { item: "iron", count: 3 } },
    reward: { exp: 20, item: { id: "tiejian", count: 1 } },
  },
  {
    id: "zhan-bandit", name: "南門山賊", giver: "zhanzhao", minExp: 200,
    intro: "「南門外有個山賊攔路打劫，展某正要前去，不過你想歷練一番，就交給你吧。記住，量力而為。」",
    done: "展昭點點頭：「好身手！行俠仗義，就是這樣開始的。」",
    goal: { kill: { npc: "shanzei", count: 1 } },
    reward: { exp: 150, pot: 150, money: 300 },
  },
  {
    id: "storyteller-mohua", name: "雙俠故鄉", giver: "shuoshu",
    intro: "「我說了這麼多年雙俠，卻從沒去過茉花村！你去一趟丁家莊大廳，回來說給我聽是什麼樣子。」",
    done: "說書先生聽得眉飛色舞：「好！下次說雙俠，我就有新材料了！」",
    goal: { visit: { room: "mh_hall", name: "茉花村丁家莊大廳" } },
    reward: { exp: 50, pot: 50, money: 80 },
  },
  {
    id: "storyteller-cave", name: "通天窟", giver: "shuoshu", needs: "storyteller-mohua",
    intro: "「傳聞陷空島有個通天窟，困過南俠展昭。你敢不敢去看看是不是真有其事？」",
    done: "「真的有個窟窿？哈哈，這段故事有得說了！」說書先生塞了一包銀兩給你。",
    goal: { visit: { room: "xk_cave", name: "陷空島通天窟" } },
    reward: { exp: 120, pot: 120, money: 300 },
  },
  {
    id: "lufang-huahuai", name: "除猾褢", giver: "lufang", minExp: 800,
    intro: "「西邊山洞有隻猾褢出沒，牠一出現就有大徭役，百姓遭殃。你去除掉牠。」",
    done: "盧方抱拳：「好！五鼠欠你一個人情。」",
    goal: { kill: { npc: "huahuai", count: 1 } },
    reward: { exp: 300, pot: 300, money: 500 },
  },
  // ---------- 天命: offered only to those born with it ----------
  {
    // ---------- 人物劇情 and 迷題: found by asking around, never offered by plain 任務 ----------
    id: "nie-kongkong", name: "一擊不中", giver: "nieyinniang", askTopic: "于闐玉|于闐|玉", minExp: 100,
    intro: "聶隱娘盯了你一眼：「你也知道于闐玉？……空空兒又回來了，夜裡專找學武的人試手。他出手只有一擊，一擊不中，便羞於再出手。你若有膽，夜裡到城隍廟，把于闐玉戴在頸上等他。」",
    done: "聶隱娘難得笑了一下：「好膽色。空空兒這一走，又不知要多少年。走夜路的本事，我教你一點，別說是我教的。」",
    goal: { secret: { room: "temple", night: true, wear: "yutianyu", hint: "夜裡在城隍廟，頸上戴著于闐玉等空空兒",
      text: "夜深人靜，城隍廟裡的油燈忽然一暗。你只覺得頸上「鏗」的一聲，于闐玉上多了一道深深的刀痕，火星四濺。\n黑暗中有人輕輕「咦」了一聲，跟著一陣風聲，遠遠去了。空空兒一擊不中，已經走了。" } },
    reward: { exp: 300, pot: 150 },
  },
  {
    id: "zhan-sanbao", name: "巧取三寶", giver: "zhanzhao", askTopic: "三寶|古今盆|遊仙枕", minExp: 150,
    intro: "展昭抱拳：「你肯替展某走一趟陷空島？三寶藏在通天窟，硬闖是闖不進去的。去問問丁家二爺，他有辦法。」",
    done: "展昭打開包袱，見三寶完好無缺，大喜：「白五弟知道了，只怕又要氣上半天！這份情，展某記下了。燕子飛的身法，我教你幾手。」",
    goal: { secret: { room: "xk_cave", carry: "yaopai", words: ["費七"], hint: "從陷空島通天窟取回開封府三寶",
      text: "醉李瞇眼看了看你腰間的腰牌，又聽你自稱費七，奉五員外之命而來，嘟囔著：「好兄弟，五員外的事，快辦了罷！」\n他推開石門，從洞裡捧出一個沉甸甸的包袱交給你：開封府三寶就在裡面。" } },
    reward: { exp: 400, pot: 200, money: 500 },
  },
  {
    id: "hong-taiyi", name: "紅線之問", giver: "hongxian", askTopic: "金合|北斗|生辰", minExp: 100,
    intro: "紅線把金合放回袖中：「想好了，就在我面前說出來。說對了，我教你一點夜裡走路用得著的東西。」",
    done: "紅線點點頭：「龍文匕首的用法，本來不該外傳。你記住，這把匕首是用來嚇人的，不是用來殺人的。」",
    goal: { secret: { room: "teahouse", night: true, words: ["太乙"], hint: "夜裡在茶館，說出紅線那夜額上寫的字",
      text: "紅線手上的阮咸「錚」的一聲停了，她看著你，微微一笑：「太乙神名。你倒是用心聽過我的事。」" } },
    reward: { exp: 250, pot: 150 },
  },
  {
    id: "shalong-paoxiao", name: "山洞怪聲", giver: "shalong", askTopic: "山洞|腳印|獵物", minExp: 1000,
    intro: "沙龍把鐵鞭往桌上一放：「你肯替我去看看？那東西只在夜裡出來，就在溝西的山洞。小心，聽人說那是吃人的東西。」",
    done: "沙龍看著狍鴞的屍首，倒吸一口涼氣：「原來是《山海經》裡的狍鴞！好本事！今晚我請你喝酒！」",
    goal: { kill: { npc: "paoxiao", count: 1 } },
    reward: { exp: 500, pot: 300, money: 600 },
  },
  {
    id: "aihu-wine", name: "艾虎的酒", giver: "aihu", repeat: true,
    intro: "艾虎湊過來小聲說：「好朋友，幫我帶兩壺燒酒來，別給我師父知道！」",
    done: "艾虎接過酒，笑得眼睛都瞇了：「夠朋友！我教你一招——算了，我師父會罵的，給你這個吧。」",
    goal: { bring: { item: "shaojiu", count: 2 } },
    reward: { exp: 40, pot: 40, money: 60 },
  },
  {
    id: "qiuran-mei", name: "風塵三俠", giver: "qiuranke", askTopic: "姓張|姓氏|大哥|相認", minExp: 50,
    intro: "虬髯客把小刀插在桌上：「說對了，我請你喝酒；說錯了，你請我。」",
    done: "虬髯客大笑：「好！你這人有心。我那套在海上練的步法，教你兩步，到了船上也站得穩。」",
    goal: { secret: { room: "teahouse", words: ["亦姓張", "也姓張", "合是妹"], hint: "在茶館說出紅拂認虬髯客做大哥時說的話",
      text: "虬髯客一拍桌子，酒碗都跳了起來：「哈哈！就是這句！一妹當年就是這樣說的！」他給你斟了滿滿一碗酒。" } },
    reward: { exp: 150, pot: 120 },
  },
  {
    id: "aihu-ledger", name: "黑賬簿", giver: "aihu", askTopic: "賬簿|罪證|書房", minExp: 500,
    intro: "艾虎握緊拳頭：「你肯幫我？那本黑賬簿在霸王莊書房的床底下。莊裡惡奴多，最好別讓他們發現你……」",
    done: "艾虎翻著賬簿，氣得臉都紅了：「就是這個！快，拿給歐陽大俠看！」",
    goal: { bring: { item: "zhangbu", count: 1 } },
    reward: { exp: 300, pot: 200 },
  },
  {
    id: "ouyang-maqiang", name: "北俠除霸", giver: "ouyangchun", needs: "aihu-ledger", askTopic: "霸王莊|馬強|除霸", minExp: 1500,
    intro: "歐陽春接過你轉述的賬簿內容，緩緩站起：「真憑實據在此，馬強不能再留。你先去霸王莊，把他拿下。我隨後就到。」",
    done: "歐陽春點點頭：「好！地方上的百姓可以過幾天安樂日子了。我這套北俠心法，你拿去練，內力深了，什麼都好說。」",
    goal: { kill: { npc: "maqiang", count: 1 } },
    reward: { exp: 800, pot: 400, money: 1000 },
  },
  {
    id: "mole-sanzhi", name: "三指之謎", giver: "mole", askTopic: "啞謎|三指|手語|暗號|鏡子", minExp: 50,
    intro: "磨勒抱著手臂：「猜中了，老奴教你兩手翻牆的本事；猜不中，就回去再想想。」",
    done: "磨勒哈哈一笑：「好心思！崔郎要是有你一半機靈，也不用老奴費事了。來，老奴教你怎樣揹著人翻牆。」",
    goal: { secret: { room: "street_s", night: true, words: ["十五+三院", "十五+第三"], hint: "夜裡在南大街，對磨勒說出紅綃啞謎的答案（什麼時候、在哪裡）",
      text: "磨勒眼睛一亮：「對了！一品府裡有十院歌姬，立三指是說第三院；反掌三次，十五根指頭，是十五日；胸前的小鏡子，是十五夜月圓如鏡。崔郎就是那夜三更去的！」" } },
    reward: { exp: 200, pot: 150 },
  },
  {
    id: "destiny-smith", name: "鐵匠的傳人", giver: "zhangtiejiang", destiny: ["jiangxin"], needs: "smith-iron",
    intro: "「你這雙手，是打鐵的料！我年紀大了，想找個傳人。給我帶五塊鐵來，我把壓箱底的手藝教給你。」",
    done: "張鐵匠一邊打鐵一邊講解火候，你看得如痴如醉。「好好練，青石鎮的爐火就靠你了。」",
    goal: { bring: { item: "iron", count: 5 } },
    reward: { exp: 50, pot: 50, item: { id: "gangdao", count: 1 } },
  },
  {
    id: "destiny-herbs", name: "採藥", giver: "hudafu", destiny: ["yizhe"],
    intro: "「你和醫藥有緣，我看得出來。城外草叢裡有草藥，你去找三份回來（search 搜索），我教你認藥。」",
    done: "「這是當歸，這是川芎……你記性真好。這顆解毒丹拿著，行走江湖用得著。」",
    goal: { bring: { item: "caoyao", count: 3 } },
    reward: { exp: 30, pot: 40, item: { id: "jiedu", count: 1 } },
  },
  {
    id: "destiny-hero", name: "路見不平", giver: "zhanzhao", destiny: ["xiagu"],
    intro: "「我看你一身俠骨，將來必有作為。南門外的山賊又出來害人了，你敢不敢去教訓他？」",
    done: "展昭點點頭：「好！行俠仗義，不在武功高低，在於肯不肯出手。」",
    goal: { kill: { npc: "shanzei", count: 1 } },
    reward: { exp: 80, pot: 60, money: 200 },
  },
];
