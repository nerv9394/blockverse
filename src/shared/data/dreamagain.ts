// The opening dream's question, answered at last by one who has walked up by himself: 最後一步 (owner 2026-12-30: 「夢回，老者應該是主角最後一個試煉」). What follows it is in data/laststep.ts.
import type { NpcDef } from "../npcs.js";
import type { QuestDef } from "../quests.js";

export const DREAM_AGAIN: QuestDef[] = [
  {
    id: "meng-zai",
    dream: true,
    name: "最後一步",
    giver: "baiyi",
    minExp: 1500000,
    askTopic: "那一場|三十年|打完",
    intro: "白衣老人坐在丹房的門檻上，把一桿槍橫在膝蓋上，正在擦。他沒有抬頭。「上來了？」他說，「腳步比上回輕。上回你是帶著一身武功來的，重得很。」他把布摺好，站起來，膝蓋響了一聲。「外頭山道上，雪正好。走吧，我那句話，你還沒有答。」",
    done: "白衣老人把槍靠在門邊，看著下山的那條路。",
    goal: { tale: { stages: [
      { hint: "到丹房外面的雲臺峰山道，老人在等你的答案", room: "yt2_path", text: "雲在腳底下。風聲跟夢裡一樣。老人站在對面，槍尖上停著一片雪。你低頭看自己的手，上一回，這雙手什麼都會，這一回，什麼都是重新學的。「走上來了。」他說，「上一回，你是打上來的。」",
        choices: [
              { do: "看看槍尖上那片雪", text: "六個角，缺了一個。你記得它，上一回缺的也是這一個。你在這裡跟他打了三十年，今天才第一次把它看清楚。「它一直在這裡。」老人說。", clue: "那片雪，你打了三十年都沒有看見" },
              { do: "看看雪地上的腳印", text: "上山的腳印只有一行，是你的。上一回你也是一個人來的，不過那時候，你沒有回頭看。這一次你回頭，山路很長，每一個轉彎，你都記得在那裡遇見過誰。", clue: "每一個轉彎，都記得遇見過誰" },
              { do: "「我來答你那句話。」", text: "老人點點頭，把槍靠在肩上。「不急。」他說，「三十年都等了。你先把氣喘勻。」", to: 1 },
        ] },
      { hint: "在雲臺峰的山道上，老人問你：「你修了一生，到底悟了什麼？」", room: "yt2_path", text: "「你是天才。」老人說，「別人練十年的，你三個月就會。你一輩子沒有輸過，也一輩子沒有問過，對面那個人是誰。你就差一步，差了三十年。」風停了。「你修了一生，到底悟了什麼？悟空悟了，你卻沒有。現在呢？」",
        choices: [
          { do: "「我練了一輩子功夫，沒有好好看過一個人。這就是我缺的那一步。」", open: "老人看著你，眼睛慢慢亮了起來。「上一回，你連我長什麼樣子都說不出來。」", text: "", last: true, fight: "last-sha", to: "=" },
          { do: "「天下第一沒有用。有人在等我回去，才有用。」", open: "「這話，練武的人聽了要生氣的。」老人笑了，「我也氣過。氣了好多年。」", text: "", last: true, fight: "last-sha", to: "=" },
          { do: "「人都會死。所以答應過的事，今天就要做。」", open: "「你問過很多要走的人。」老人說，「他們都說，要是早一點就好了，是不是？」", text: "", last: true, fight: "last-sha", to: "=" },
          { do: "「我放不下的從來不是武功，是我自己。」", open: "老人很久沒有出聲。「悟空的那個空字，」他說，「就是這個意思。你倒是自己走到了。」", text: "", last: true, fight: "last-sha", to: "=" },
          { do: "「我還是沒有悟。不過這一回，我敢說出來了。」", open: "老人愣了一下，大笑起來，笑得槍尖上的雪都晃了。「三十年！」他說，「我等你這句話，等了三十年！」", text: "", last: true, fight: "last-sha", to: "=" },
          { do: "（用自己的話，說出你悟了什麼）", open: "老人一個字一個字地聽完，自己又輕輕唸了一遍，像要把它記住。", text: "", last: true, own: true, fight: "last-sha", to: "=" },
        ] },
    ] } },
    reward: { exp: 60_000, pot: 30_000, item: { id: "buhuaxue", count: 1 } },
  },
];

export const DREAM_AGAIN_FOLK: NpcDef[] = [
  {
    id: "baiyi",
    name: "白衣老人",
    ids: [
      "baiyi"
    ],
    gender: "male",
    tags: [
      "老人"
    ],
    desc: "一身白衣，鬍子也是白的，膝蓋上橫著一桿槍。雪落在他身上，不化。",
    home: {
      room: "yt2_dan"
    },
    greet: "老人看看你的腳：「還沒有走到呢。」他說，「不急。上一回你就是走得太快。慢慢走，看看人。」",
    chat: [
      "白衣老人把槍擦了一遍，看看天，又從頭擦起。",
      "白衣老人對著空空的山道說：「三十年了。」說完搖搖頭，又換了一個語氣說了一遍。"
    ],
    ask: {
      "那一場|三十年|打完": "「那句話，你什麼時候答都可以。」老人說，「有人走了一輩子才上來，有人剛睡醒就上來。早上來，不是錯，只是疼一點。」",
      "夢|雪|槍": "「做夢的人很多。」老人說，「醒來還記得的，也不少。走上來的——」他把手指彎下去，一根也沒有彎完。"
    },
    after: {
      "meng-zai": "「來了？」老人往旁邊挪了挪，門檻上空出一塊乾的地方，「坐。」他靠在門邊的那桿槍，頂上有九個環。"
    }
  },
  {
    id: "laoren-shan",
    name: "白衣老人",
    ids: [
      "laoren-shan"
    ],
    gender: "male",
    tags: [
      "夢裡的人"
    ],
    desc: "他站得很鬆，像在等一個老朋友。槍尖上停著一片雪。",
    home: {
      room: "yt2_path"
    },
    greet: "他沒有說話。",
    exp: 420000,
    skills: {
      spear: 118,
      longdanqiang: 118,
      parry: 114,
      dodge: 110,
      force: 112
    },
    attrs: {
      str: 24,
      con: 24,
      dex: 24
    },
    tale: true,
    ask: {},
    qi: 3900,
    enabled: {
      spear: "longdanqiang"
    },
    unranked: true,
    weapon: {
      name: "老槍",
      kind: "spear",
      damage: 32
    }
  }
];
