// How NPCs react. Each record: who (one `npc`, or any NPC with one of the `tags`), on what, when, and what
// happens. The first record that fits wins for each NPC, so put the special ones before the general ones.
// $N the NPC, $P the player (你 for themself), $V the one who died. Add records freely; no code needed.
import type { ReactionDef } from "../reactions.js";

export const REACTIONS: ReactionDef[] = [
  // ---------- someone walks in ----------
  { id: "nie-first", npc: "nieyinniang", on: "enter", once: true,
    lines: ["一陣冷風吹過，你覺得背後有人……回頭一看，一個黑衣女子已經站在你身後。她淡淡地說：「你走路太大聲了。」"] },
  { id: "bai-vs-cat", npc: "baiyutang", on: "enter", disciple: "zhanzhao", cooldown: 60,
    lines: ["白玉堂一見你就冷笑：「原來是小貓的徒弟！來，讓我看看展昭教了你些什麼！」"], effect: "spar" },
  { id: "lu-fifth-disciple", npc: "lufang", on: "enter", disciple: "baiyutang", once: true,
    lines: ["盧方又驚又喜：「五弟肯收徒弟？難得難得！」他塞了一包碎銀給$P。"], effect: "gift", gift: 200 },
  { id: "ding-zhan-disciple", npc: "dingzhaohui", on: "enter", disciple: "zhanzhao", once: true,
    lines: ["丁兆蕙眼前一亮：「你是展兄的徒弟？那就是自己人了！」他拍拍你的肩膀，笑得很神秘。"] },
  { id: "master-sees-disciple", tags: ["師父"], on: "enter", disciple: "self", cooldown: 120,
    lines: ["$N見到你，滿意地點點頭：「好徒兒，練功不要偷懶。」", "$N打量了你一陣：「功夫有進步，不過還不夠。」"] },
  { id: "wang-hurt", npc: "wangjiaotou", on: "enter", hurt: true, cooldown: 60,
    lines: ["王教頭一手扶住你：「傷成這樣還到處走！坐下，我幫你推宮過血。」你覺得舒服了很多。"], effect: "heal" },
  { id: "wang-proud", npc: "wangjiaotou", on: "enter", minExp: 1000, once: true,
    lines: ["王教頭上下打量你：「喲，幾天不見，你已經是三流好手了！沒白教你。」"] },
  { id: "inn-night", npc: "xiaoer", on: "enter", night: true, cooldown: 60,
    lines: ["店小二揉揉眼睛：「客官這麼晚還出來？小心點呀，聽說晚上有黑影在屋頂飛來飛去。」"] },
  { id: "hero-hurt", tags: ["俠客"], on: "enter", hurt: true, chance: 0.5, cooldown: 120,
    lines: ["$N見你一身傷，皺起眉頭：「江湖險惡，量力而為。」"] },
  { id: "qiuran-armed", npc: "qiuranke", on: "enter", armed: true, cooldown: 90,
    lines: ["虬髯客瞄了你手上的兵器一眼，哈哈一笑：「收起來吧，在我面前不用擺架子。」"] },
  { id: "folk-armed", tags: ["鎮民", "村民"], on: "enter", armed: true, chance: 0.4, cooldown: 60,
    lines: ["$N看到你手上的兵器，嚇得縮到一邊。"] },
  { id: "bandit-rich", npc: "shanzei", on: "enter", minMoney: 1000,
    lines: ["山賊雙眼發光：「嘩，這頭肥羊可真肥啊！留下錢就放你走！」"] },

  // ---------- someone says something ----------
  { id: "bai-cat-word", npc: "baiyutang", on: "say", words: ["貓", "御貓", "展昭"], cooldown: 20,
    lines: ["白玉堂「嗖」一聲拔劍：「誰在那裡提那隻貓？！」"], effect: "spar" },
  { id: "rat-word", npc: "xuqing", on: "say", words: ["老鼠", "鼠輩"], cooldown: 20,
    lines: ["徐慶大怒：「你說誰是老鼠？！來來來，先打過再說！」"], effect: "spar" },
  { id: "zhan-rat-word", npc: "zhanzhao", on: "say", words: ["白玉堂", "五鼠", "老鼠"], cooldown: 30,
    lines: ["展昭聽到，輕輕嘆了口氣：「白五弟呀白五弟……」"] },
  { id: "qiuran-tianxia", npc: "qiuranke", on: "say", words: ["李世民", "李公子", "天下", "皇帝"], cooldown: 30,
    lines: ["虬髯客手上碗酒一停，良久才說：「真命天子已出，你我何必再想。」"] },
  { id: "xiaoer-hungry", npc: "xiaoer", on: "say", words: ["餓", "食飯", "食嘢", "吃飯", "吃東西"], cooldown: 20,
    lines: ["店小二立刻湊過來：「客官餓了？試試我們的饅頭和燒雞，打 list 看價錢！」"] },
  { id: "story-request", npc: "shuoshu", on: "say", words: ["講古", "故事", "說書"], cooldown: 15,
    lines: [
      "說書先生醒木一拍：「好！話說崑崙奴磨勒，背著崔生飛過十幾重高牆……」",
      "說書先生搖搖摺扇：「今天說紅線盜盒！話說紅線一夜往返七百里……」",
      "說書先生清一清喉嚨：「話說錦毛鼠夜鬧開封府……」",
    ] },
  { id: "town-hello", tags: ["鎮民", "村民", "商人"], on: "say", words: ["你好", "早晨", "早", "早安", "hello", "hi", "唔該", "麻煩"], cooldown: 20,
    lines: ["$N笑著跟你打招呼：「你好你好！」", "$N點點頭：「客官好！」"] },
  { id: "hero-hello", tags: ["俠客"], on: "say", words: ["你好", "早晨", "早安", "hello", "hi", "久仰"], cooldown: 20,
    lines: ["$N向你點一點頭。", "$N拱一拱手還禮。"] },
  { id: "beast-say", tags: ["野獸"], on: "say", chance: 0.6, cooldown: 10,
    lines: ["$N豎起耳朵望著你，然後低聲咆哮。", "$N對著你吠了幾聲。"] },

  // ---------- someone does something ----------
  { id: "bow-back", tags: ["俠客", "武師"], on: "emote", words: ["拱手", "抱拳", "鞠躬", "行禮"], cooldown: 10,
    lines: ["$N拱手還禮。"] },
  { id: "kneel", tags: ["師父"], on: "emote", words: ["跪", "磕頭"], cooldown: 30,
    lines: ["$N連忙扶起$P：「不用行這麼大的禮。想拜師就打 apprentice 吧。」"] },
  { id: "laugh-along", tags: ["鎮民", "村民"], on: "emote", words: ["笑", "哈哈"], chance: 0.5, cooldown: 20,
    lines: ["$N也跟著你笑了起來。"] },
  { id: "dance", npc: "xuqing", on: "emote", words: ["舞", "耍"], cooldown: 30,
    lines: ["徐慶看得手癢，一手抄起石鎖跟著你耍：「好！再來！」"] },

  // ---------- a fight breaks out nearby ----------
  { id: "inn-fight", npc: "xiaoer", on: "fight", lines: ["店小二大叫：「客官！打壞東西要賠的！」"] },
  { id: "folk-fight", tags: ["鎮民", "村民"], on: "fight", chance: 0.7, lines: ["$N嚇得縮到牆角：「打架啦！救命呀！」"] },
  { id: "rats-cheer", tags: ["五鼠"], on: "fight", chance: 0.6, lines: ["$N在旁邊拍手：「好！打得好！」", "$N抱著手臂看熱鬧。"] },
  { id: "hero-watch", tags: ["俠客"], on: "fight", chance: 0.5, lines: ["$N在旁邊冷眼旁觀。"] },

  // ---------- someone is killed nearby ----------
  { id: "hero-avenges", tags: ["俠客"], on: "death", victimTags: ["鎮民", "村民", "商人"],
    lines: ["$N大怒：「光天化日之下竟敢殺人！今日我要替$V討個公道！」"], effect: "attack" },
  { id: "folk-scream", tags: ["鎮民", "村民"], on: "death", victimTags: ["鎮民", "村民", "商人", "武師"],
    lines: ["$N嚇得臉色發青：「殺人呀！殺人呀！」"] },
  { id: "bandit-down", tags: ["鎮民", "村民"], on: "death", victimTags: ["賊"],
    lines: ["$N拍手叫好：「好東西！這賊終於有報應了！」"] },

  // ---------- just the time passing (pairs, night) ----------
  { id: "story-qiuran", npc: "shuoshu", on: "idle", with: "qiuranke", chance: 0.03, cooldown: 200,
    lines: ["說書先生說到虬髯客把家財贈給李靖那一段，角落那個赤鬚大漢忽然哈哈大笑，一口喝光了整碗酒。茶客面面相覷。"] },
  { id: "ding-brothers", npc: "dingzhaohui", on: "idle", with: "dingzhaolan", chance: 0.03, cooldown: 200,
    lines: ["丁兆蕙偷偷跟你說：「大哥又在盤算怎樣替我妹妹選婆家，我看呀，他心目中早就有人選了。」丁兆蘭咳了一聲。"] },
  { id: "xiaoer-zhan", npc: "xiaoer", on: "idle", with: "zhanzhao", chance: 0.03, cooldown: 200,
    lines: ["店小二捧了壺好酒過去：「展爺，掌櫃說請您喝。」展昭含笑道謝，又倒了一杯給你。"] },
  { id: "xuqing-jiang", npc: "xuqing", on: "idle", chance: 0.02, cooldown: 200,
    lines: ["徐慶大叫：「四哥！出來練功吧！」遠處水寨傳來蔣平的聲音：「沒空，正在捉魚！」"] },
  { id: "wang-night", npc: "wangjiaotou", on: "idle", night: true, chance: 0.03, cooldown: 200,
    lines: ["王教頭吹熄了兩盞燈，叫徒弟們早點睡：「明早雞一叫就起來紮馬步！」"] },
  { id: "bank-night", npc: "qianzhanggui", on: "idle", night: true, chance: 0.03, cooldown: 200,
    lines: ["錢掌櫃把錢箱鎖好，又拉了拉鎖頭，打了個大呵欠。"] },
  { id: "bai-night", npc: "baiyutang", on: "idle", night: true, chance: 0.03, cooldown: 200,
    lines: ["白玉堂望著天邊的月光，低聲吟了兩句詩，然後自己笑了出來。"] },
];
