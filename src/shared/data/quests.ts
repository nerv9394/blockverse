// Quests (errands), XKX style: ask someone for work, do it, come back and report.
// goal: kill an NPC `count` times, bring items, or visit a room (by place room key). A quest whose NPC or room
// a world lacks is simply not offered there. `repeat`: may be done again after reporting.
import type { QuestDef } from "../quests.js";

/** Topics that mean "have you got work for me?" when asking someone. */
export const QUEST_WORDS = ["任務", "quest", "job", "工作", "幫手", "幫忙", "差事"];

export const QUESTS: QuestDef[] = [
  {
    id: "wang-dogs", name: "練膽", giver: "wangjiaotou",
    intro: "「學武先要練膽。南門外有幾隻野狗成日嚇親啲細路，你去打死三隻返嚟同我講。」",
    done: "王教頭拍拍你膊頭：「好！膽色有咗，以後練功就快啲。」",
    goal: { kill: { npc: "yegou", count: 3 } },
    reward: { exp: 30, pot: 30, money: 50 },
  },
  {
    id: "wang-xingxing", name: "北門怪獸", giver: "wangjiaotou", needs: "wang-dogs",
    intro: "「北門外有隻白耳狌狌，識企起身行路，偷咗好多農家嘅雞。你去收拾佢兩次。」",
    done: "「做得好！呢啲山海異獸唔好惹，你今次算係有啲本事。」",
    goal: { kill: { npc: "xingxing", count: 2 } },
    reward: { exp: 80, pot: 80, money: 100 },
  },
  {
    id: "xiaoer-wood", name: "收柴", giver: "xiaoer", repeat: true,
    intro: "「客官，廚房冇晒柴喇！你可唔可以幫我搵五件木頭返嚟？城外啲樹掘得到。」",
    done: "「多謝客官！呢啲係柴錢，你收好。」",
    goal: { bring: { item: "wood", count: 5 } },
    reward: { exp: 10, money: 120 },
  },
  {
    id: "yang-sand", name: "收沙", giver: "yanglaoban", repeat: true,
    intro: "「我要啲沙嚟整玻璃，河邊沙灘就有，幫我搵十份返嚟吖。」",
    done: "「好沙好沙！呢度係工錢。」",
    goal: { bring: { item: "sand", count: 10 } },
    reward: { exp: 10, money: 60 },
  },
  {
    id: "smith-iron", name: "送鐵", giver: "zhangtiejiang",
    intro: "「我啲鐵用晒喇。你喺山上掘到三件鐵礦攞嚟，我送你一把鐵劍。」",
    done: "張鐵匠接過鐵，叮叮噹噹打咗一輪：「拎去！呢把劍包你用得順手。」",
    goal: { bring: { item: "iron", count: 3 } },
    reward: { exp: 20, item: { id: "tiejian", count: 1 } },
  },
  {
    id: "zhan-bandit", name: "南門山賊", giver: "zhanzhao", minExp: 200,
    intro: "「南門外有個山賊攔路打劫，展某正要去，不過你想歷練吓，就交俾你啦。記住，量力而為。」",
    done: "展昭點點頭：「好身手！行俠仗義，就係咁開始。」",
    goal: { kill: { npc: "shanzei", count: 1 } },
    reward: { exp: 150, pot: 150, money: 300 },
  },
  {
    id: "storyteller-mohua", name: "雙俠故鄉", giver: "shuoshu",
    intro: "「我講咗咁多年雙俠，都未去過茉花村！你去一趟丁家莊大廳，返嚟講俾我聽係點樣嘅。」",
    done: "說書先生聽得眉飛色舞：「好！下次講雙俠，我就有新料喇！」",
    goal: { visit: { room: "mh_hall", name: "茉花村丁家莊大廳" } },
    reward: { exp: 50, pot: 50, money: 80 },
  },
  {
    id: "storyteller-cave", name: "通天窟", giver: "shuoshu", needs: "storyteller-mohua",
    intro: "「傳聞陷空島有個通天窟，困過南俠展昭。你敢唔敢去睇吓係咪真有其事？」",
    done: "「真係有個窟窿？哈哈，呢段故事有得講喇！」說書先生塞咗一包銀兩俾你。",
    goal: { visit: { room: "xk_cave", name: "陷空島通天窟" } },
    reward: { exp: 120, pot: 120, money: 300 },
  },
  {
    id: "lufang-huahuai", name: "除猾褢", giver: "lufang", minExp: 800,
    intro: "「西面山洞有隻猾褢出沒，佢一出現就有大徭役，百姓遭殃。你去除咗佢。」",
    done: "盧方抱拳：「好！五鼠欠你一個人情。」",
    goal: { kill: { npc: "huahuai", count: 1 } },
    reward: { exp: 300, pot: 300, money: 500 },
  },
];
