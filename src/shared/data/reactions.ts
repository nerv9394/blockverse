// How NPCs react. Each record: who (one `npc`, or any NPC with one of the `tags`), on what, when, and what
// happens. The first record that fits wins for each NPC, so put the special ones before the general ones.
// $N the NPC, $P the player (你 for themself), $V the one who died. Add records freely; no code needed.
import type { ReactionDef } from "../reactions.js";

export const REACTIONS: ReactionDef[] = [
  // ---------- someone walks in ----------
  { id: "nie-first", npc: "nieyinniang", on: "enter", once: true,
    lines: ["一陣冷風吹過，你覺得背後有人……回頭一望，一個黑衣女子已經企喺你身後。佢淡淡咁話：「你行路太大聲。」"] },
  { id: "bai-vs-cat", npc: "baiyutang", on: "enter", disciple: "zhanzhao", cooldown: 60,
    lines: ["白玉堂一見你就冷笑：「原來係隻小貓嘅徒弟！嚟，等我睇吓展昭教咗你啲咩！」"], effect: "spar" },
  { id: "lu-fifth-disciple", npc: "lufang", on: "enter", disciple: "baiyutang", once: true,
    lines: ["盧方又驚又喜：「五弟肯收徒弟？難得難得！」佢塞咗一包碎銀俾$P。"], effect: "gift", gift: 200 },
  { id: "ding-zhan-disciple", npc: "dingzhaohui", on: "enter", disciple: "zhanzhao", once: true,
    lines: ["丁兆蕙眼前一亮：「你係展兄嘅徒弟？咁就係自己人喇！」佢拍拍你膊頭，笑得好神秘。"] },
  { id: "master-sees-disciple", tags: ["師父"], on: "enter", disciple: "self", cooldown: 120,
    lines: ["$N見到你，滿意咁點點頭：「好徒兒，練功唔好偷懶。」", "$N打量你一陣：「功夫有進步，不過仲未夠。」"] },
  { id: "wang-hurt", npc: "wangjiaotou", on: "enter", hurt: true, cooldown: 60,
    lines: ["王教頭一手扶住你：「傷成咁仲周圍走！坐低，我幫你推吓宮過吓血。」你覺得舒服咗好多。"], effect: "heal" },
  { id: "wang-proud", npc: "wangjiaotou", on: "enter", minExp: 1000, once: true,
    lines: ["王教頭上下打量你：「喲，幾日唔見，你已經係三流好手！冇枉我教過你。」"] },
  { id: "inn-night", npc: "xiaoer", on: "enter", night: true, cooldown: 60,
    lines: ["店小二揉揉眼：「客官咁夜仲出嚟？小心啲呀，聽講夜晚有黑影喺屋頂飛嚟飛去。」"] },
  { id: "hero-hurt", tags: ["俠客"], on: "enter", hurt: true, chance: 0.5, cooldown: 120,
    lines: ["$N見你一身傷，皺起眉頭：「江湖險惡，量力而為。」"] },
  { id: "qiuran-armed", npc: "qiuranke", on: "enter", armed: true, cooldown: 90,
    lines: ["虬髯客瞄咗你手上嘅兵器一眼，哈哈一笑：「收埋佢啦，喺我面前唔使擺款。」"] },
  { id: "folk-armed", tags: ["鎮民", "村民"], on: "enter", armed: true, chance: 0.4, cooldown: 60,
    lines: ["$N見到你手上嘅兵器，嚇到縮埋一邊。"] },
  { id: "bandit-rich", npc: "shanzei", on: "enter", minMoney: 1000,
    lines: ["山賊雙眼發光：「嘩，條水魚幾肥喎！留低錢就放你走！」"] },

  // ---------- someone says something ----------
  { id: "bai-cat-word", npc: "baiyutang", on: "say", words: ["貓", "御貓", "展昭"], cooldown: 20,
    lines: ["白玉堂「嗖」一聲拔劍：「邊個喺度提隻貓？！」"], effect: "spar" },
  { id: "rat-word", npc: "xuqing", on: "say", words: ["老鼠", "鼠輩"], cooldown: 20,
    lines: ["徐慶大怒：「你話邊個係老鼠？！嚟嚟嚟，打過先講！」"], effect: "spar" },
  { id: "zhan-rat-word", npc: "zhanzhao", on: "say", words: ["白玉堂", "五鼠", "老鼠"], cooldown: 30,
    lines: ["展昭聽到，輕輕嘆咗口氣：「白五弟呀白五弟……」"] },
  { id: "qiuran-tianxia", npc: "qiuranke", on: "say", words: ["李世民", "李公子", "天下", "皇帝"], cooldown: 30,
    lines: ["虬髯客手上碗酒一停，良久先講：「真命天子已出，你我何必再諗。」"] },
  { id: "xiaoer-hungry", npc: "xiaoer", on: "say", words: ["餓", "食飯", "食嘢"], cooldown: 20,
    lines: ["店小二即刻彈埋嚟：「客官肚餓？試吓我哋嘅饅頭同燒雞，打 list 睇價錢！」"] },
  { id: "story-request", npc: "shuoshu", on: "say", words: ["講古", "故事", "說書"], cooldown: 15,
    lines: [
      "說書先生醒木一拍：「好！話說崑崙奴磨勒，背住崔生飛過十幾重高牆……」",
      "說書先生搖搖摺扇：「今日講紅線盜盒！話說紅線一夜往返七百里……」",
      "說書先生清一清喉嚨：「話說錦毛鼠夜鬧開封府……」",
    ] },
  { id: "town-hello", tags: ["鎮民", "村民", "商人"], on: "say", words: ["你好", "早晨", "早", "hello", "hi", "唔該"], cooldown: 20,
    lines: ["$N笑住同你打招呼：「你好你好！」", "$N點點頭：「客官好！」"] },
  { id: "hero-hello", tags: ["俠客"], on: "say", words: ["你好", "早晨", "hello", "hi", "久仰"], cooldown: 20,
    lines: ["$N向你點一點頭。", "$N拱一拱手還禮。"] },
  { id: "beast-say", tags: ["野獸"], on: "say", chance: 0.6, cooldown: 10,
    lines: ["$N豎起耳仔望住你，然後低聲咆哮。", "$N對住你吠咗幾聲。"] },

  // ---------- someone does something ----------
  { id: "bow-back", tags: ["俠客", "武師"], on: "emote", words: ["拱手", "抱拳", "鞠躬", "行禮"], cooldown: 10,
    lines: ["$N拱手還禮。"] },
  { id: "kneel", tags: ["師父"], on: "emote", words: ["跪", "磕頭"], cooldown: 30,
    lines: ["$N連忙扶起$P：「唔使行咁大禮。想拜師就打 apprentice 啦。」"] },
  { id: "laugh-along", tags: ["鎮民", "村民"], on: "emote", words: ["笑", "哈哈"], chance: 0.5, cooldown: 20,
    lines: ["$N都跟住你笑起上嚟。"] },
  { id: "dance", npc: "xuqing", on: "emote", words: ["舞", "耍"], cooldown: 30,
    lines: ["徐慶睇到手癢，一手執起石鎖跟住你耍：「好！再嚟！」"] },

  // ---------- a fight breaks out nearby ----------
  { id: "inn-fight", npc: "xiaoer", on: "fight", lines: ["店小二大叫：「客官！打爛嘢要賠㗎！」"] },
  { id: "folk-fight", tags: ["鎮民", "村民"], on: "fight", chance: 0.7, lines: ["$N嚇到縮埋牆角：「打交呀！救命呀！」"] },
  { id: "rats-cheer", tags: ["五鼠"], on: "fight", chance: 0.6, lines: ["$N喺旁邊拍手：「好！打得好！」", "$N攬住手睇熱鬧。"] },
  { id: "hero-watch", tags: ["俠客"], on: "fight", chance: 0.5, lines: ["$N喺旁邊冷眼旁觀。"] },

  // ---------- someone is killed nearby ----------
  { id: "hero-avenges", tags: ["俠客"], on: "death", victimTags: ["鎮民", "村民", "商人"],
    lines: ["$N大怒：「光天化日之下竟敢殺人！今日我要替$V討個公道！」"], effect: "attack" },
  { id: "folk-scream", tags: ["鎮民", "村民"], on: "death", victimTags: ["鎮民", "村民", "商人", "武師"],
    lines: ["$N嚇到面都青晒：「殺人呀！殺人呀！」"] },
  { id: "bandit-down", tags: ["鎮民", "村民"], on: "death", victimTags: ["賊"],
    lines: ["$N拍手叫好：「好嘢！個賊終於有報應！」"] },

  // ---------- just the time passing (pairs, night) ----------
  { id: "story-qiuran", npc: "shuoshu", on: "idle", with: "qiuranke", chance: 0.03, cooldown: 200,
    lines: ["說書先生講到虬髯客將家財贈俾李靖嗰段，角落嗰個赤鬚大漢忽然哈哈大笑，一口飲晒成碗酒。茶客面面相覷。"] },
  { id: "ding-brothers", npc: "dingzhaohui", on: "idle", with: "dingzhaolan", chance: 0.03, cooldown: 200,
    lines: ["丁兆蕙偷偷同你講：「大哥又喺度諗點樣幫我妹妹揀婆家，我睇呀，佢心目中早就有人選。」丁兆蘭咳咗一聲。"] },
  { id: "xiaoer-zhan", npc: "xiaoer", on: "idle", with: "zhanzhao", chance: 0.03, cooldown: 200,
    lines: ["店小二捧咗壺好酒過去：「展爺，掌櫃話請你飲。」展昭含笑道謝，又倒咗一杯俾你。"] },
  { id: "xuqing-jiang", npc: "xuqing", on: "idle", chance: 0.02, cooldown: 200,
    lines: ["徐慶大叫：「四哥！出嚟練功啦！」遠處水寨傳嚟蔣平嘅聲：「唔得閒，捉緊魚！」"] },
  { id: "wang-night", npc: "wangjiaotou", on: "idle", night: true, chance: 0.03, cooldown: 200,
    lines: ["王教頭吹熄咗兩盞燈，叫啲徒弟早啲瞓：「聽朝雞啼就起身扎馬！」"] },
  { id: "bank-night", npc: "qianzhanggui", on: "idle", night: true, chance: 0.03, cooldown: 200,
    lines: ["錢掌櫃將錢箱鎖好，又再拉一拉把鎖，打咗個大呵欠。"] },
  { id: "bai-night", npc: "baiyutang", on: "idle", night: true, chance: 0.03, cooldown: 200,
    lines: ["白玉堂望住天邊嘅月光，低聲吟咗兩句詩，然後自己笑咗出嚟。"] },
];
