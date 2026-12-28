// Martial skills: basic skills (no `basic` field) and special skills (enabled on the basics listed).
// All names and move texts are written for this game.
import type { SkillDef } from "../skills.js";

export const SKILLS: SkillDef[] = [
  {
    id: "unarmed", name: "基本拳腳", leaves: { id: "winded", ticks: 4, chance: 0.1 }, aliases: ["拳", "拳腳"],
    // no player enables a basic skill: these are for masters with no art of their own (npcPerform)
    performs: [
      { name: "連撲", minLevel: 40, neili: 0, hits: 2, hit: 10, text: "$N狂吼一聲，不顧一切地向$n連撲過來！" },
      { name: "猛撞", minLevel: 40, neili: 0, dmg: 45, text: "$N用盡全身力氣，一頭撞向$n！" },
      { name: "詐敗", minLevel: 40, neili: 0, hit: 15, stun: 1, text: "$N轉身就逃，忽然一個回身，$n已經來不及收腳！" },
    ],
    moves: [
      { text: "$N揮拳打向$n的$l。", way: "kuai", name: "直拳" },
      { text: "$N提起右腳，一腳踢向$n的$l。", way: "qiao", name: "踢" },
      { text: "$N雙拳齊出，搥向$n的$l。", way: "gang", name: "搥" },
    ],
    parry: ["$n雙手一格，擋開了這招。"],
  },
  {
    id: "sword", name: "基本劍法", leaves: { id: "opening", ticks: 4, chance: 0.1 }, aliases: ["劍", "劍法"], weapon: "sword",
    // no player enables a basic skill: these are for masters with no art of their own (npcPerform)
    performs: [
      { name: "連環三劍", minLevel: 40, neili: 0, hits: 2, hit: 10, text: "$N劍走連環，$w一劍快似一劍，罩向$n！" },
      { name: "長虹", minLevel: 40, neili: 0, dmg: 45, text: "$N人劍合一，$w化作一道長虹，直貫$n！" },
      { name: "迷眼", minLevel: 40, neili: 0, hit: 15, stun: 1, text: "$N把$w一偏，日光正射在$n眼上！" },
    ],
    moves: [{ text: "$N舉起$w，一劍劈向$n的$l。", way: "gang", name: "劈" }, { text: "$N$w一挺，直刺$n的$l。", way: "kuai", name: "刺" }, { text: "$N$w虛晃一下，反手抹向$n的$l。", way: "qiao", name: "反抹" }],
    parry: ["$n用$w一撥，架開了這招。"],
  },
  {
    id: "blade", name: "基本刀法", leaves: { id: "bleed", ticks: 5, chance: 0.1 }, aliases: ["刀", "刀法"], weapon: "blade",
    // no player enables a basic skill: these are for masters with no art of their own (npcPerform)
    performs: [
      { name: "亂披風", minLevel: 40, neili: 0, hits: 2, hit: 10, text: "$N$w舞成一團，像一件亂飛的披風，捲向$n！" },
      { name: "力劈", minLevel: 40, neili: 0, dmg: 45, text: "$N雙手舉$w，力劈而下，$n頭頂一涼！" },
      { name: "拖刀", minLevel: 40, neili: 0, hit: 15, stun: 1, text: "$N拖著$w敗走，$n剛追上兩步，刀光忽然從下面翻了上來！" },
    ],
    moves: [{ text: "$N揮動$w，斬向$n的$l。", way: "gang", name: "斬" }, { text: "$N$w一翻，橫削$n的$l。", way: "kuai", name: "削" }, { text: "$N把$w往下一沉，忽然翻腕撩向$n的$l。", way: "qiao", name: "撩" }],
    parry: ["$n用$w一擋，「噹」一聲格開了這招。"],
  },
  { id: "parry", name: "基本招架", aliases: ["招架"], parry: ["$n見招拆招，擋開了這一擊。"] },
  { id: "dodge", name: "基本輕功", aliases: ["輕功"], dodge: ["$n向旁邊一閃，避開了。", "$n身子一縮，這招落了空。"] },
  { id: "force", name: "基本內功", aliases: ["內功"] },
  // 技藝: skills outside fighting, in families like 武功 (a basic for anyone, advanced ones to learn, raised by use)
  // 巧技 (磨勒): ES2 sneak and steal
  { id: "knack", name: "基本巧技", aliases: ["巧技"], art: true },
  { id: "stealth", name: "潛蹤術", basic: ["knack"], aliases: ["潛行", "潛蹤"], art: true },
  { id: "pickpocket", name: "妙手", basic: ["knack"], aliases: ["偷竊", "妙手空空"], art: true },
  // 水性 (蔣平 翻江鼠): from 20 you can swim across water, each stroke costs 氣 and trains it
  { id: "shuixing", name: "水性", aliases: ["游水", "泅水", "游泳"], art: true, swim: 20 },
  // 釣魚 (漁翁): trained by fishing
  { id: "diaoyu", name: "釣魚", aliases: ["垂釣"], art: true, angling: true },
  // 兵學 (兵曹; 諸葛亮): leading troops (`command`), trained in battle
  { id: "bingfa", name: "基本兵法", aliases: ["兵法", "用兵"], art: true, command: true },
  { id: "sunzi", name: "孫子兵法", basic: ["bingfa"], aliases: ["孫子"], art: true, command: true },
  // 學問 (說書先生): reading, and writing
  { id: "literate", name: "讀書識字", aliases: ["讀書", "識字"], art: true },
  { id: "fuwen", name: "符紋", basic: ["literate"], aliases: ["畫符紋", "紋路"], art: true },
  { id: "shufa", name: "書法", basic: ["literate"], aliases: ["寫字", "練字"], art: true },
  // 醫 (胡大夫): healing; 針灸 draws poison; 藥理 makes medicine
  { id: "medicine", name: "基本醫術", aliases: ["醫術", "醫"], art: true },
  { id: "zhenjiu", name: "針灸", basic: ["medicine"], aliases: ["施針", "逼毒"], art: true },
  { id: "pharmacy", name: "藥理", basic: ["medicine"], aliases: ["配藥", "製藥", "藥"], art: true },
  // 工藝 (張鐵匠, 楊老闆, 韓彰): making and building; digging trains the basic
  { id: "craft", name: "基本工藝", aliases: ["工藝", "手藝"], art: true, dig: true },
  { id: "carpentry", name: "木工", basic: ["craft"], aliases: ["木匠", "木藝"], art: true },
  { id: "smithing", name: "鍛造", basic: ["craft"], aliases: ["打鐵", "鍛冶"], art: true },
  { id: "pige", name: "皮革", basic: ["craft"], aliases: ["硝皮", "皮匠"], art: true },
  { id: "masonry", name: "石工", basic: ["craft"], aliases: ["石匠", "燒窯"], art: true },
  { id: "jiguan", name: "機關", basic: ["craft"], aliases: ["機關術", "陷阱", "奇門"], art: true },
  // 修士 crafts (劍仙篇): only once a spiritual root is found, each built on a mortal root
  // (煉器 ← 鍛造, 陣法 ← 機關, 煉丹 ← 藥理, 符籙 ← 書法). No teachers yet.
  { id: "refining", name: "煉器", basic: ["craft"], aliases: ["煉寶", "法器"], art: true, cultivator: true, requires: { smithing: 30 } },
  { id: "formation", name: "陣法", basic: ["craft"], aliases: ["佈陣", "陣"], art: true, cultivator: true, requires: { jiguan: 30, masonry: 10 } },
  { id: "alchemy", name: "煉丹", basic: ["medicine"], aliases: ["丹道", "煉藥"], art: true, cultivator: true, requires: { pharmacy: 30 } },
  { id: "talisman", name: "符籙", basic: ["literate"], aliases: ["畫符", "符咒"], art: true, cultivator: true, requires: { shufa: 30 } },

  // 南俠展昭
  {
    id: "nanxiajian", name: "南俠劍法", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "御貓三撲", minLevel: 30, neili: 40, hits: 3, hit: 10, text: "$N身形連閃，使出絕招「御貓三撲」，$w化作三道寒光，連環撲向$n！" }],
    moves: [
      { text: "$N身形一晃，使出一招「穿簾燕」，$w斜斜刺向$n的$l。", hit: 10 },
      { text: "$N一招「夜雨敲窗」，$w點點寒光，籠罩住$n的$l。", hit: 5, dmg: 10 },
      { text: "$N猛然撲前，一招「靈貓撲鼠」，$w快如閃電，直取$n的$l！", hit: 15, dmg: 15 },
      { text: "$N使出「孤燈照壁」，$w一劍平平推出，指向$n的$l。", dmg: 20 },
    ],
    parry: ["$n$w一圈，使出「閉門推月」，將這招輕輕帶開。"],
  },
  {
    id: "yanzifei", name: "燕子飛", basic: ["dodge"],
    dodge: [
      "$n一個「燕子三抄水」，身形輕輕一折，避開了這招。",
      "$n腳尖一點，像燕子掠過水面，已經飄開了幾尺。",
      "$n身子一縱，在半空打個轉，輕輕落在一旁。",
    ],
  },
  // 北俠歐陽春
  {
    id: "qibaodao", name: "七寶刀法", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "七寶連環", minLevel: 30, neili: 50, hits: 2, dmg: 40, text: "$N刀柄七寶齊閃，使出絕招「七寶連環」，刀光一浪接一浪捲向$n！" }],
    moves: [
      { text: "$N大喝一聲，一招「七星落地」，$w化作七道刀光，斬向$n的$l。", dmg: 20 },
      { text: "$N刀鋒一轉，使出「寶光照夜」，$w挾著一陣風聲劈向$n的$l。", hit: 10, dmg: 10 },
      { text: "$N紫鬚飄動，一招「紫髯拂雪」，$w輕輕一拖，抹向$n的$l。", hit: 15 },
    ],
    parry: ["$n$w一豎，使出「金鎖橫江」，牢牢封住這招。"],
  },
  { id: "beixiaxinfa", name: "北俠心法", basic: ["force"] },
  // 虬髯客
  {
    id: "qiuranquan", name: "虬髯拳", basic: ["unarmed", "parry"],
    performs: [{ name: "醉打金樽", minLevel: 30, neili: 40, dmg: 20, stun: 2, text: "$N搖搖晃晃，忽然使出絕招「醉打金樽」，一拳正中$n心口，打到$n眼前發黑！" }],
    moves: [
      { text: "$N赤鬚一張，一招「虬龍出海」，右拳轟向$n的$l！", dmg: 20 },
      { text: "$N身子一側，使出「醉擲金樽」，左掌斜劈$n的$l。", hit: 10 },
      { text: "$N雙拳連環，一招「扶餘破浪」，一浪接一浪地打向$n的$l。", hit: 5, dmg: 15 },
    ],
    parry: ["$n大笑一聲，左臂一攔，硬生生擋住這招。"],
  },
  { id: "fuyuxinfa", name: "扶餘心法", basic: ["force"] },
  // 呂翁 (沈既濟《枕中記》; taught after 黃粱一夢)
  { id: "qingxinjue", name: "清心訣", basic: ["force"] },
  // 臥虎溝: 鐵面金剛 沙龍
  {
    id: "jingangzhang", hand: "palm", name: "金剛掌", basic: ["unarmed", "parry"],
    performs: [{ name: "鐵面金剛", minLevel: 30, neili: 50, dmg: 35, stun: 1, text: "$N臉色一沉，鐵青如面具，使出絕招「鐵面金剛」，雙掌如兩扇鐵門般拍向$n！" }],
    moves: [
      { text: "$N沉肩墜肘，一招「金剛開山」，右掌直推$n的$l。", dmg: 20 },
      { text: "$N大喝一聲，使出「伏虎掌」，掌風呼呼，壓向$n的$l。", hit: 5, dmg: 15 },
      { text: "$N左掌虛晃，右掌一招「臥虎翻身」，反手拍向$n的$l。", hit: 15 },
    ],
    parry: ["$n雙掌一封，使出「金剛守門」，穩穩接住這招。"],
  },
  // 臥虎溝: 黑妖狐 智化
  {
    id: "heihudao", name: "黑狐刀", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "妖狐回首", minLevel: 30, neili: 40, hits: 2, hit: 20, text: "$N假裝敗走，忽然使出絕招「妖狐回首」，$w一回一轉，連劈$n兩刀！" }],
    moves: [
      { text: "$N身形一矮，一招「狐行草偃」，$w貼地削向$n的$l。", hit: 10 },
      { text: "$N使出「月下拜斗」，$w由下而上挑向$n的$l。", dmg: 15 },
      { text: "$N刀光一閃，一招「黑狐穿林」，$w忽左忽右，突然砍向$n的$l。", hit: 15, dmg: 5 },
    ],
    parry: ["$n$w一斜，使出「狐尾掃塵」，把這招輕輕掃開。"],
  },
  {
    id: "huzongbu", name: "狐蹤步", basic: ["dodge"],
    dodge: ["$n腳步一錯，留下一個虛影，人已經到了旁邊。", "$n像狐狸一樣一閃，鑽到了$N身後。", "$n東一晃西一晃，叫人摸不清往哪邊走。"],
  },
  // 紅線 (taught after her story 紅線之問)
  {
    id: "longwenbi", name: "龍文匕法", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "金合探囊", minLevel: 30, neili: 40, hit: 30, stun: 2, text: "$N身形一閃已到$n身前，使出絕招「金合探囊」，$w輕輕一探，$n還沒看清就已經著了道兒！" }],
    moves: [
      { text: "$N胸前寒光一閃，一招「龍文出鞘」，$w直刺$n的$l。", hit: 10 },
      { text: "$N足下青絲輕履一點，使出「夜渡漳河」，$w斜斜劃向$n的$l。", hit: 15 },
      { text: "$N一招「七百里月」，$w如月光瀉地，籠住$n的$l。", dmg: 15 },
    ],
    parry: ["$n$w輕輕一撥，這招便像撞進了棉花裡。"],
  },
  // 《西遊記》 須菩提祖師 (taught after 求道): 筋斗雲 and 七十二變, 修士 arts
  { id: "jindouyun", name: "筋斗雲", aliases: ["筋斗", "雲"], art: true, cultivator: true, fly: 10 },
  { id: "qishierbian", name: "七十二變", aliases: ["變化", "七十二般變化"], art: true, cultivator: true, disguise: 10 },
  // 妖怪 sides: the 畫皮 ghost's art of a painted skin (修士), and 白骨夫人's claws
  { id: "huapishu", name: "畫皮術", aliases: ["畫皮"], art: true, cultivator: true, disguise: 15 },
  {
    id: "baiguzhua", hand: "grip", name: "白骨爪", basic: ["unarmed", "parry"],
    performs: [{ name: "解屍化影", minLevel: 40, neili: 60, hits: 3, hit: 15, text: "$N身形一散，化作三道白影，三隻白骨森森的手爪同時抓向$n！" }],
    moves: [
      { text: "$N五指箕張，指尖泛著慘白的光，抓向$n的$l。", hit: 20 },
      { text: "$N身子一晃，到了$n身後，一爪撕向$n的$l。", dmg: 20 },
      { text: "$N陰惻惻一笑，雙爪交錯，扣向$n的$l。", hit: 10, dmg: 15 },
    ],
  },
  // 豬八戒 (《西遊記》 第十九回: 「也會天罡數的三十六般變化」)
  { id: "sanshiliubian", name: "天罡三十六變", aliases: ["三十六變", "三十六般變化"], art: true, cultivator: true, disguise: 20 },
  {
    id: "dingpafa", name: "九齒釘鈀法", basic: ["spear", "parry"], weapon: "spear", cultivator: true,
    performs: [{ name: "築破雲山", minLevel: 40, neili: 70, hits: 1, dmg: 60, text: "$N雙手掄起$w，一招「築破雲山」，九個鈀齒帶著呼呼風聲，當頭築向$n！" }],
    moves: [
      { text: "$N掄起$w，摟頭蓋臉地往$n的$l築去。", dmg: 20 },
      { text: "$N把$w一橫，鈀齒一翻，向$n的$l耙去。", hit: 15 },
      { text: "$N嘴裡哼哼唧唧，$w卻又快又狠，直搗$n的$l。", hit: 10, dmg: 10 },
    ],
    parry: ["$n把$w一架，鈀齒鉤住了來勢。"],
  },
  // 左慈 《遁甲天書》 (修士 only)
  { id: "dunjiashu", name: "遁甲術", basic: ["dodge"], cultivator: true, aliases: ["遁甲"],
    dodge: ["$n身子一晃，化作一陣青煙，在三步外又現了出來。", "$n往地上一縮，竟從$N腳下鑽了過去。", "$n口中念念有詞，忽然變成一隻白鳩飛開了。"] },
  // 《封神演義》 闡教 (太乙真人) and 截教 (多寶道人): 修士 only
  { id: "yuqingjue", name: "玉清訣", basic: ["force"], cultivator: true, aliases: ["玉清"] },
  { id: "shangqingjue", name: "上清訣", basic: ["force"], cultivator: true, aliases: ["上清"] },
  // 申公豹's 旁門左道 (《封神演義》): the same root as 闡 and 截, walked the other way
  { id: "pangmenzuodao", name: "旁門左道", basic: ["force"], cultivator: true, aliases: ["左道", "旁門"] },
  {
    id: "feitoushu", name: "飛頭術", basic: ["dodge"], cultivator: true, aliases: ["飛頭"],
    dodge: ["$n把頭往空中一拋，身子一閃，頭顱在半空中打了個轉，又落回頸上。", "$n的頭忽然離了脖子，飛到一旁冷笑，$N這一招落了空。", "$n身形一晃，化作一道黑氣，在三尺外又凝成人形。"] },
  {
    id: "huojianqiang", name: "火尖槍法", basic: ["spear", "parry"], weapon: "spear", cultivator: true,
    performs: [{ name: "風火輪", minLevel: 40, neili: 100, hits: 2, dmg: 35, text: "$N腳下風火二輪呼呼作響，人隨輪轉，$w吐出三尺火焰，連刺$n兩槍！" }],
    moves: [
      { text: "$N$w一抖，槍尖噴出一團火光，刺向$n的$l。", dmg: 25, name: "噴火" },
      { text: "$N身形一閃，$w從意想不到的地方刺向$n的$l。", hit: 20, name: "閃刺" },
      { text: "$N$w在身前畫了個火圈，$n眼前一花，槍尖已到了$l。", hit: 10, dmg: 10, name: "火圈" },
    ],
    parry: ["$n的$w一攪，火光中把這招絞了開去。"],
  },
  {
    id: "shangqingjian", name: "上清劍訣", basic: ["sword", "parry"], weapon: "sword", cultivator: true,
    performs: [{ name: "誅仙劍氣", minLevel: 40, neili: 120, hits: 3, hit: 25, text: "$N掐訣一指，$w化作誅、戮、陷、絕四道劍氣，交織成陣，殺氣沖天，罩向$n！" }],
    moves: [
      { text: "$N$w一指，一道劍氣破空而出，直取$n的$l。", hit: 20, name: "破空" },
      { text: "$N劍走偏鋒，$w帶起一片碧光，斬向$n的$l。", dmg: 25, name: "碧光" },
      { text: "$N$w一分為二，$n擋住了前面的影子，後面那一劍已抹向$l。", hit: 10, dmg: 10, name: "分影" },
    ],
    parry: ["$n的$w碧光一閃，把這招化解於無形。"],
  },
  // 羅真人 (《水滸傳》 二仙山): 五雷天心正法, a 修士's 內功 that strikes with thunder
  { id: "wuleifa", name: "五雷天心正法", basic: ["force"], cultivator: true, aliases: ["五雷", "五雷法"],
    performs: [{ name: "五雷轟頂", minLevel: 40, neili: 150, dmg: 60, stun: 2, text: "$N捏訣唸咒，喝一聲「疾！」半空裡忽然一聲霹靂，五道雷光直劈$n頭頂！" }] },
  // 華佗 (《三國演義》): 五禽戲, a 內功 for anyone (taught after his errand)
  { id: "wuqinxi", name: "五禽戲", basic: ["force"] },
  // 諸葛亮 (《三國演義》 三顧茅廬): 八陣步
  { id: "bazhenbu", name: "八陣步", basic: ["dodge"],
    dodge: ["$n腳下按八門方位一轉，從生門走了出去，這招落了空。", "$n踏著休、生、傷、杜四步，忽左忽右，叫$N摸不著方向。"] },
  // 《三國演義》 關羽 (taught after 溫酒斬華雄) and 趙雲 (after 單騎救主)
  {
    // 楊志 (《水滸傳》 第十二回), after 楊志賣刀
    id: "yangjiadao", name: "楊家刀法", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "吹毛斷髮", minLevel: 40, neili: 60, hit: 30, dmg: 50, text: "$N把$w往空中一揮，刀風過處，連一根頭髮都斷成兩截，刀鋒已經到了$n的$l！" }],
    moves: [
      { text: "$N一招「金刀劈山」，$w自上而下砍向$n的$l。", dmg: 20 },
      { text: "$N身形一轉，$w一招「楊門三疊」，連劈$n的$l。", hit: 15, dmg: 10 },
      { text: "$N$w一翻，一招「砍銅剁鐵」，刀口直取$n的$l。", hit: 10, dmg: 15 },
    ],
    parry: ["$n的$w一橫，「噹」的一聲，把這招架開了。"],
  },
  {
    id: "chunqiudao", name: "春秋刀法", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "溫酒斬華雄", minLevel: 40, neili: 60, hit: 40, dmg: 40, text: "$N丹鳳眼一睜，臥蠶眉一豎，提$w飛身而出，刀光一閃——其酒尚溫，$n已經著了這一刀！" }],
    moves: [
      { text: "$N倒拖$w，一招「拖刀計」，猛地回身劈向$n的$l。", hit: 15, dmg: 15 },
      { text: "$N舞動$w，一招「青龍出水」，刀鋒直取$n的$l。", dmg: 20 },
      { text: "$N大喝一聲，$w一招「過關斬將」，橫掃$n的$l。", hit: 10, dmg: 10 },
      { text: "$N$w貼身一送，一招「單刀赴會」，搶在$n前頭，直取$l。", hit: 20 },
    ],
    parry: ["$n的$w一立，如同一面門板，把這招擋了回去。"],
  },
  {
    id: "longdanqiang", name: "龍膽槍法", basic: ["spear", "parry"], weapon: "spear",
    performs: [{ name: "七進七出", minLevel: 40, neili: 60, hits: 3, hit: 20, text: "$N懷抱幼主，挺$w左衝右突，如入無人之境，連挑$n三槍！" }],
    moves: [
      { text: "$N挺$w直刺，一招「長坂坡前」，槍尖如梨花亂舞，刺向$n的$l。", hit: 20 },
      { text: "$N回馬一槍，$w從脇下穿出，直取$n的$l。", dmg: 20 },
      { text: "$N$w一抖，一招「一身是膽」，連刺$n的$l。", hit: 10, dmg: 10 },
    ],
    parry: ["$n的$w一挑，把這招撥了開去。"],
  },
  // 《說岳全傳》: 岳飛, after 槍挑小梁王
  {
    id: "yuejiaqiang", name: "岳家槍法", basic: ["spear", "parry"], weapon: "spear",
    performs: [{ name: "槍挑小梁王", minLevel: 50, neili: 80, hits: 2, hit: 25, dmg: 30, text: "$N大喝一聲，$w一抖，一招「槍挑小梁王」，槍尖連挑$n兩處要害！" }],
    moves: [
      { text: "$N$w一擺，一招「瀝泉出水」，槍尖如毒龍出洞，刺向$n的$l。", hit: 20 },
      { text: "$N沉肩墜肘，$w一招「精忠報國」，堂堂正正地扎向$n的$l。", dmg: 25 },
      { text: "$N把$w舞成一團銀光，一招「八面威風」，罩住了$n的$l。", hit: 15, dmg: 10 },
    ],
    parry: ["$n的$w一攔一挑，把這招化解了。"],
  },
  // 《東遊記》: 呂洞賓 (修士 only)
  {
    id: "chunyangjian", name: "純陽劍法", basic: ["sword", "parry"], weapon: "sword", cultivator: true,
    performs: [{ name: "飛劍斬黃龍", minLevel: 50, neili: 90, hits: 2, hit: 25, dmg: 35, text: "$N背後$w鏗然出鞘，化作一道青光，一招「飛劍斬黃龍」，盤旋著斬向$n！" }],
    moves: [
      { text: "$N$w輕揮，劍氣如一縷清風，拂向$n的$l。", hit: 20 },
      { text: "$N朗吟道：「三醉岳陽人不識，朗吟飛過洞庭湖。」$w隨聲刺向$n的$l。", dmg: 20 },
      { text: "$N身形飄逸，$w一招「純陽正氣」，堂堂正正點向$n的$l。", hit: 15, dmg: 15 },
    ],
    parry: ["$n的$w一圈，劍光如水，把來勢化去了。"],
  },
  // 《聊齋志異·聶小倩》: 燕赤霞's sword, from the leather 劍囊
  {
    id: "yanshijian", name: "燕氏劍訣", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "劍囊白光", minLevel: 40, neili: 70, hits: 2, hit: 20, dmg: 20, text: "$N身邊的小皮囊裡忽地飛出一道白光，耀若匹練，繞著$n連閃兩下！" }],
    moves: [
      { text: "$N$w一指，劍光如一匹白練，直射$n的$l。", hit: 20 },
      { text: "$N劍走輕靈，$w一挑一刺，專找$n的$l下手。", dmg: 15 },
      { text: "$N低喝一聲：「何物老魅，直爾大膽！」$w照著$n的$l劈下。", hit: 10, dmg: 15 },
    ],
    parry: ["$n的$w一圈，把來招盡數絞開。"],
  },
  // 《三俠五義》 鄧車 神手大聖 (襄陽王府, a 邪派 line)
  {
    id: "dashengqinna", hand: "grip", name: "大聖擒拿手", basic: ["unarmed", "parry"],
    performs: [{ name: "神手摘星", minLevel: 40, neili: 60, hits: 2, hit: 25, stun: 2, text: "$N身形一晃，雙手如鉤，一招「神手摘星」，連拿$n兩處要穴！" }],
    moves: [
      { text: "$N五指如鉤，扣向$n的$l。", hit: 20 },
      { text: "$N反手一拿，扭住$n的$l往外一折。", dmg: 20 },
      { text: "$N左手虛晃，右手閃電般抓向$n的$l。", hit: 15, dmg: 10 },
    ],
  },
  // 《西遊記》 牛魔王 (for those who took his side)
  {
    id: "niumoquan", name: "大力牛魔拳", basic: ["unarmed", "parry"],
    performs: [{ name: "蠻牛衝陣", minLevel: 50, neili: 80, hits: 1, dmg: 70, text: "$N大吼一聲，低頭一衝，像一頭發狂的巨牛撞向$n！" }],
    moves: [
      { text: "$N掄起拳頭，像鐵錘一樣砸向$n的$l。", dmg: 25 },
      { text: "$N雙拳齊出，勢大力沉，轟向$n的$l。", hit: 10, dmg: 15 },
      { text: "$N猛一跺腳，一拳搗向$n的$l。", hit: 15 },
    ],
  },
  // 《說唐》: 程咬金's three axe strokes from a dream, and 秦瓊's 鐧
  {
    id: "sanbanfu", name: "三板斧", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "劈腦袋鬼剔牙掏耳朵", minLevel: 30, neili: 50, hits: 3, hit: 20, text: "$N大吼一聲，$w連劈三下：「劈腦袋！鬼剔牙！掏耳朵！」一斧快似一斧，砍向$n！" }],
    moves: [
      { text: "$N掄起$w，一招「劈腦袋」，當頭劈向$n的$l。", dmg: 30 },
      { text: "$N$w一翻，一招「鬼剔牙」，斜削$n的$l。", hit: 15 },
      { text: "$N$w一轉，一招「掏耳朵」，橫掃$n的$l。", hit: 10, dmg: 10 },
    ],
    parry: ["$n的$w胡亂一擋，竟把這招擋開了。"],
  },
  {
    id: "qinjiajian", name: "秦家鐧法", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "撒手鐧", minLevel: 50, neili: 80, hits: 1, hit: 30, dmg: 50, stun: 2, text: "$N趁$n一個破綻，手中$w脫手飛出，一招「撒手鐧」，正中$n！" }],
    moves: [
      { text: "$N雙$w一分，左鐧護身，右鐧砸向$n的$l。", dmg: 20 },
      { text: "$N雙$w交叉，一招「鎖喉」，壓向$n的$l。", hit: 20 },
      { text: "$N$w一揚，橫掃$n的$l，勢沉力猛。", hit: 10, dmg: 15 },
    ],
    parry: ["$n雙$w一架，把來勢牢牢鎖住。"],
  },
  // 《北遊記》 真武 at 武當 (修士 only)
  {
    id: "xuantianjian", name: "玄天劍法", basic: ["sword", "parry"], weapon: "sword", cultivator: true,
    performs: [{ name: "龜蛇二將", minLevel: 50, neili: 90, hits: 2, hit: 20, dmg: 30, stun: 1, text: "$N腳踏罡步，$w一分為二，一如靈龜鎮守，一如騰蛇纏繞，左右夾擊$n！" }],
    moves: [
      { text: "$N披髮仗$w，一招「披髮跣足」，劍尖直指$n的$l。", hit: 20 },
      { text: "$N$w緩緩畫圓，一招「磨杵成針」，看似極慢，卻已到了$n的$l。", dmg: 20 },
      { text: "$N$w一挑，一招「北方黑帝」，劍氣森寒，罩向$n的$l。", hit: 15, dmg: 15 },
    ],
    parry: ["$n的$w舉重若輕，輕輕一引，把來勢引到一旁。"],
  },
  // 梁山泊 (《水滸傳》)
  {
    id: "spear", name: "基本槍法", leaves: { id: "bleed", ticks: 4, chance: 0.1 }, aliases: ["槍", "槍法"], weapon: "spear",
    // no player enables a basic skill: these are for masters with no art of their own (npcPerform)
    performs: [
      { name: "梅花", minLevel: 40, neili: 0, hits: 2, hit: 10, text: "$N$w一抖，槍尖開出幾朵梅花，朵朵都向著$n！" },
      { name: "透心", minLevel: 40, neili: 0, dmg: 45, text: "$N挺$w疾衝，要把$n一槍透心！" },
      { name: "回馬", minLevel: 40, neili: 0, hit: 15, stun: 1, text: "$N撥馬便走，$w卻從背後倒刺出來，正對著$n！" },
    ],
    moves: [
      { text: "$N挺起$w，一槍直搠$n的$l。", way: "gang", name: "搠", hit: 5 },
      { text: "$N$w一伸一縮，連點$n的$l。", way: "kuai", name: "點", hit: 5 },
      { text: "$N把$w一抖，槍尖亂顫，刺向$n的$l。", way: "qiao", name: "抖", dmg: 5 },
    ],
    parry: ["$n把$w一橫，架住了這招。"],
  },
  {
    id: "linjiaqiang", name: "林家槍法", basic: ["spear", "parry"], weapon: "spear",
    performs: [{ name: "豹子頭", minLevel: 30, neili: 40, hit: 25, dmg: 25, text: "$N環眼圓睜，大喝一聲，$w如出洞毒蛇，正是一招「豹子頭」，直搠$n心窩！" }],
    moves: [
      { text: "$N使一招「風雪山神廟」，$w裹著一陣寒風，搠向$n的$l。", hit: 15 },
      { text: "$N槍桿一絞，使出「棒打洪教頭」，掃向$n的$l。", dmg: 15 },
      { text: "$N一招「夜奔」，人隨槍走，$w連刺$n的$l。", hit: 10, dmg: 10 },
    ],
    parry: ["$n的$w舞得水潑不進，把這招磕了開去。"],
  },
  {
    id: "fengsiquan", name: "鳳四拳", basic: ["unarmed", "parry"],
    performs: [{ name: "八磚齊碎", minLevel: 50, neili: 60, hit: 20, dmg: 60, text: "$N把袖子一捋，五指捏攏，輕輕一拍，正是當日碎八塊方磚的那一下，勁力透過衣衫直入$n的$l！" }],
    moves: [
      { text: "$N不閃不避，挺胸硬受半招，一拳搗向$n的$l。", dmg: 20 },
      { text: "$N長鬚一甩，左掌虛引，右拳沉沉落向$n的$l。", hit: 12, dmg: 12 },
      { text: "$N沉腰坐馬，抬腿一掃，勁風直逼$n的$l。", hit: 8, dmg: 16 },
    ],
    parry: ["$n不躲不讓，運氣一挺，這一招竟像打在石頭上。"],
  },
  // 徐寧 (《水滸傳》 第五十六、五十七回) and 解珍解寶's hunting fork (world generation 51)
  {
    id: "goulianqiang", name: "鉤鐮槍法", basic: ["spear", "parry"], weapon: "spear",
    performs: [{ name: "鉤鐮拽馬", minLevel: 40, neili: 55, hit: 25, dmg: 30, stun: 2, text: "$N伏低身子，$w貼地捲出，正是一招「鉤鐮拽馬」，槍鉤直奔$n的腳踝，往回一拽！" }],
    moves: [
      { text: "$N四撥三鉤，$w通七路，忽然點向$n的$l。", hit: 15, dmg: 5 },
      { text: "$N九變合神機，$w鉤、撥、搠連成一氣，罩住$n的$l。", hit: 10, dmg: 12 },
      { text: "$N走步上前，$w一挑一拽，劃向$n的$l。", dmg: 18 },
    ],
    parry: ["$n的$w一撥，把這一招鉤到了外門。"],
  },
  {
    id: "jiaojiaxiangpu", hand: "throw", name: "焦家相撲", basic: ["unarmed", "dodge"],
    performs: [{ name: "三代傳家跤", minLevel: 30, neili: 40, hit: 20, dmg: 25, stun: 2, text: "$N不知怎麼已經貼到$n懷裡，腳下一別，腰上一擰，$n眼前天地倒轉，$l重重摔在地上！" }],
    moves: [
      { text: "$N搭住$n的手腕順勢一帶，肩頭撞向$n的$l。", dmg: 16 },
      { text: "$N矮身鑽到$n脅下，抱腰一掀，把$n的$l掀得離了地。", hit: 10, dmg: 14 },
      { text: "$N腳尖一勾，$n一個踉蹌，$l早挨了一肘。", hit: 18 },
    ],
    dodge: ["$n臉上毫無表情，身子一側，$N撲了個空，回頭竟找不到人。"],
  },
  {
    id: "jieshichafa", name: "解氏叉法", basic: ["spear", "parry"], weapon: "spear",
    performs: [{ name: "兩頭蛇", minLevel: 30, neili: 40, hit: 20, dmg: 35, text: "$N大喝一聲，$w兩頭齊動，叉尖才晃過$n的面門，叉尾已經搗向$n的$l！" }],
    moves: [
      { text: "$N像伏虎一般蹲著不動，忽然竄起，$w直叉$n的$l。", dmg: 18 },
      { text: "$N把$w一抖，叉環嘩啦啦亂響，趁$n一愣，叉向$n的$l。", hit: 18 },
      { text: "$N一招「窩弓藏箭」，$w從脅下穿出，刺向$n的$l。", hit: 8, dmg: 12 },
    ],
    parry: ["$n把$w一橫，用叉股架住了這一招。"],
  },
  {
    id: "luohanquan", name: "羅漢拳", basic: ["unarmed", "parry"],
    performs: [{ name: "拳打鎮關西", minLevel: 30, neili: 40, hits: 3, dmg: 15, text: "$N喝一聲「著！」一拳正打在$n鼻子上，再一拳打在眼眶上，第三拳正中太陽穴——三拳打得$n眼前五顏六色！" }],
    moves: [
      { text: "$N大吼一聲，一拳搗向$n的$l。", dmg: 20 },
      { text: "$N使出「倒拔垂楊柳」，雙臂一抱，往$n的$l一扳。", hit: 10, dmg: 10 },
      { text: "$N提起醋缽兒大小的拳頭，打向$n的$l。", dmg: 15 },
    ],
    parry: ["$n袒著胸膛，硬生生受了這招，竟然紋絲不動。"],
  },
  {
    id: "yanqingpu", hand: "throw", name: "燕青撲", basic: ["unarmed", "dodge"],
    // 《水滸傳》第七十四回, 燕青智撲擎天柱
    performs: [{ name: "智撲擎天柱", minLevel: 30, neili: 40, hit: 25, dmg: 30, stun: 2, text: "$N忽地搶到$n懷裡，右手扭住$n，左手插入胯下，用肩胛頂住胸脯，直托起來，正是一招「智撲擎天柱」，把$n頭重腳輕地摜了下去！" }],
    moves: [
      { text: "$N一個側身，鑽到$n脇下，使出「鵓鴿旋」，把$n撲向一邊。", hit: 20 },
      { text: "$N右手扭住$n，左手插入$n的$l，借力一掀。", dmg: 15 },
    ],
    dodge: ["$n身子靈活，一鑽就從$N脇下鑽了過去。", "$n左一轉，右一轉，叫$N摸不著。"],
  },
  { id: "langlibaitiao", name: "浪裡白條", basic: ["shuixing"], aliases: ["浪裡"], art: true, swim: 15 },
  // 《水滸傳》 武松 (taught after 景陽岡): 玉環步, 鴛鴦腳 (醉打蔣門神)
  { id: "yuhuanbu", name: "玉環步", basic: ["dodge"],
    dodge: ["$n腳下踩著玉環步，身子一轉，輕輕巧巧避了開去。", "$n踉踉蹌蹌，似醉非醉，這招卻落了空。"] },
  {
    id: "yuanyangjiao", hand: "leg", name: "鴛鴦腳", basic: ["unarmed", "parry"],
    performs: [{ name: "醉打", minLevel: 30, neili: 40, hits: 2, dmg: 20, text: "$N假裝酒醉，身子一晃，忽然左腳一起、右腳跟上，正是一對「鴛鴦腳」，連踢$n兩腳！" }],
    moves: [
      { text: "$N先把拳頭在$n臉上虛影一影，忽地轉身，右腳飛起，踢向$n的$l。", hit: 15 },
      { text: "$N一個轉身，左腳踢出，緊跟著右腳又到，踢向$n的$l。", dmg: 20 },
      { text: "$N揪住$n，一拳往$n的$l打去。", dmg: 10 },
    ],
    parry: ["$n腳下一錯，用手一撥，把這招撥了開去。"],
  },
  // 劍仙篇: 峨眉's flying sword (修士 only; 醉道人)
  {
    id: "yujian", name: "御劍術", basic: ["sword", "parry"], weapon: "sword", cultivator: true, aliases: ["飛劍", "御劍"],
    // 御劍飛行 (owner 2026-12-15): from this level, with a sword in hand, fly like 筋斗雲
    fly: 30,
    performs: [{ name: "飛劍取首", minLevel: 40, neili: 120, hits: 2, hit: 40, dmg: 40, text: "$N掐了個劍訣，$w「嗆」的一聲脫手飛出，化作一道長虹，繞著$n上下翻飛，直取要害！" }],
    moves: [
      { text: "$N劍訣一引，$w離手三尺，嗡的一聲刺向$n的$l。", hit: 20 },
      { text: "$N身隨劍走，$w化作一道白光，從半空中斬向$n的$l。", dmg: 25 },
      { text: "$N運起真元，$w光芒大盛，一分為三，罩住$n的$l。", hit: 15, dmg: 15 },
    ],
    parry: ["$n的$w自己飛了起來，叮的一聲把這招擋開。"],
  },
  // 磨勒 崑崙奴 (taught after his story 三指之謎)
  {
    id: "feiteng", name: "崑崙飛騰", basic: ["dodge"],
    dodge: ["$n雙足一點，像揹著人越過十重高牆那樣，輕飄飄地落到一旁。", "$n赤腳一蹬，人已經在$N頭頂上了。", "$n往後一縱，無聲無息，好像一片落葉。"],
  },
  // 聶隱娘 (taught after her story 一擊不中, no 拜師)
  {
    id: "miemengshen", name: "蠛蠓身法", basic: ["dodge"],
    dodge: [
      "$n身子一縮，小得像一隻蠛蠓，這招從$n身邊擦了過去。",
      "$n一晃就不在原處，只留下一陣若有若無的風。",
      "$n貼著$N的招式滑開，輕得像一片影子。",
    ],
  },
  {
    id: "talangbu", name: "踏浪步", basic: ["dodge"],
    dodge: ["$n腳下像踩著浪頭，一起一伏，已經閃了開去。", "$n向後一仰，像海浪退潮，避開了這招。"],
  },
  // 茉花村 丁氏雙俠
  {
    id: "mohuajian", name: "茉花劍法", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "雙俠合璧", minLevel: 30, neili: 40, hits: 2, hit: 20, text: "$N劍分陰陽，使出絕招「雙俠合璧」，兩道劍光一左一右夾擊$n！" }],
    moves: [
      { text: "$N劍尖一抖，使出「茉莉初開」，$w化出幾朵劍花，點向$n的$l。", hit: 10 },
      { text: "$N身隨劍走，一招「松江夜月」，$w平平削向$n的$l。", dmg: 10 },
      { text: "$N雙腳一錯，使出「雙俠並肩」，$w左右齊出，攻向$n的$l！", hit: 5, dmg: 15 },
    ],
    parry: ["$n$w輕輕一搭，使出「柳絲纏腕」，將這招黏了開去。"],
  },
  {
    id: "luhuabu", name: "蘆花步", basic: ["dodge"],
    dodge: ["$n像風吹蘆花一樣一飄，已經閃了開去。", "$n腳步輕輕一點，身子斜斜蕩開，避過了這招。"],
  },
  // 陷空島 盧方
  {
    id: "zuantianshu", name: "鑽天術", basic: ["dodge"],
    dodge: ["$n一縱身，像猴子上竿一樣竄上半空，這招落了空。", "$n雙臂一振，整個人拔高幾尺，輕輕避開。"],
  },
  {
    id: "xiankongquan", name: "陷空拳", basic: ["unarmed", "parry"],
    performs: [{ name: "陷空迷蹤", minLevel: 30, neili: 40, stun: 3, hit: 15, text: "$N腳步亂中有序，使出絕招「陷空迷蹤」，繞著$n轉了幾圈，$n一時摸不清方向！" }],
    moves: [
      { text: "$N沉腰坐馬，一招「五鼠鬧東京」，連環五拳打向$n的$l！", hit: 5, dmg: 15 },
      { text: "$N腳下一絆，使出「陷空落井」，趁勢一拳搥向$n的$l。", hit: 15 },
      { text: "$N雙掌一合，「聚義歸堂」，推向$n的$l。", dmg: 20 },
    ],
    parry: ["$n雙臂一圈，使出「閉門謝客」，封死了這招。"],
  },
  // 陷空島 白玉堂
  {
    id: "jinmaojian", name: "錦毛劍法", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "白虹貫日", minLevel: 40, neili: 60, hit: 20, dmg: 80, text: "$N白衣一揚，使出絕招「白虹貫日」，$w化作一道白虹，直貫$n！" }],
    moves: [
      { text: "$N傲然一笑，使出「錦毛橫江」，$w一道白光掃向$n的$l！", dmg: 20 },
      { text: "$N身形一閃，「夜探開封」，$w無聲無息刺向$n的$l。", hit: 20 },
      { text: "$N長笑一聲，一招「玉堂春暖」，$w劍光點點，罩住$n的$l。", hit: 10, dmg: 10 },
      { text: "$N劍走偏鋒，「銅網難羈」，$w由下而上挑向$n的$l！", hit: 15, dmg: 15 },
    ],
    parry: ["$n$w一擺，使出「白衣勝雪」，輕描淡寫地化解了這招。"],
  },
  // ---------- more arts (owner 2026-12-22: 「yes 但好像太少」): staff, whip, hammer and marksmanship, and more of the rest ----------
  {
    id: "staff", name: "基本棍法", leaves: { id: "numb", ticks: 4, chance: 0.1 }, aliases: ["棍", "棍法", "杖"], weapon: "staff", blunt: true,
    // no player enables a basic skill: these are for masters with no art of their own (npcPerform)
    performs: [
      { name: "攪海", minLevel: 40, neili: 0, hits: 2, hit: 10, text: "$N$w攪得風聲大作，一下接一下打向$n！" },
      { name: "壓頂", minLevel: 40, neili: 0, dmg: 45, text: "$N高高躍起，$w如泰山壓頂，砸向$n！" },
      { name: "掃堂", minLevel: 40, neili: 0, hit: 15, stun: 1, text: "$N忽然蹲下，$w貼地一掃，$n雙腳離了地！" },
    ],
    moves: [
      { text: "$N掄起$w，朝$n的$l橫掃過去。", way: "kuai", name: "掃", hit: 5 },
      { text: "$N把$w往地上一點，忽然挑向$n的$l。", way: "qiao", name: "挑", hit: 5 },
      { text: "$N雙手握住$w，當頭劈向$n的$l。", way: "gang", name: "劈", dmg: 5 },
    ],
    parry: ["$n把$w一豎，架開了這招。"],
  },
  {
    id: "whip", name: "基本鞭法", leaves: { id: "tangled", ticks: 3, chance: 0.1 }, aliases: ["鞭", "鞭法"], weapon: "whip", blunt: true,
    // no player enables a basic skill: these are for masters with no art of their own (npcPerform)
    performs: [
      { name: "驟雨", minLevel: 40, neili: 0, hits: 2, hit: 10, text: "$N$w如驟雨一般，劈頭蓋臉落向$n！" },
      { name: "驚雷", minLevel: 40, neili: 0, dmg: 45, text: "$N$w在頭上一轉，如一聲驚雷，直劈$n！" },
      { name: "鎖喉", minLevel: 40, neili: 0, hit: 15, stun: 1, text: "$N$w像蛇一樣，悄悄繞到了$n的頸後！" },
    ],
    moves: [
      { text: "$N揚起$w，抽向$n的$l。", way: "kuai", name: "抽", hit: 5 },
      { text: "$N$w在半空拐了個彎，繞向$n的$l。", way: "qiao", name: "繞", hit: 5 },
      { text: "$N把$w斜斜一帶，打向$n的$l。", way: "gang", name: "打", dmg: 5 },
    ],
    parry: ["$n把$w一格，擋下了這招。"],
  },
  {
    id: "hammer", name: "基本錘法", leaves: { id: "cracked", ticks: 4, chance: 0.1 }, aliases: ["錘", "錘法"], weapon: "hammer", blunt: true,
    // no player enables a basic skill: these are for masters with no art of their own (npcPerform)
    performs: [
      { name: "擂鼓", minLevel: 40, neili: 0, hits: 2, hit: 10, text: "$N把$n當一面大鼓，$w擂個不停！" },
      { name: "開山", minLevel: 40, neili: 0, dmg: 45, text: "$N大喝「開！」$w像要劈開一座山，砸向$n！" },
      { name: "震地", minLevel: 40, neili: 0, hit: 15, stun: 1, text: "$N$w砸在地上，震得$n站立不穩！" },
    ],
    moves: [
      { text: "$N舉起$w，砸向$n的$l。", way: "gang", name: "砸", dmg: 8 },
      { text: "$N握短了$w，一下接一下搗向$n的$l。", way: "kuai", name: "搗", hit: 8 },
      { text: "$N拖著$w一轉身，順勢掄向$n的$l。", way: "qiao", name: "掄", hit: 3, dmg: 3 },
    ],
    parry: ["$n用$w一擋，「噹」的一聲，震得兩人都退了一步。"],
  },
  {
    id: "archery", name: "基本射藝", leaves: { id: "lamed", ticks: 4, chance: 0.1 }, aliases: ["射", "射藝", "暗器"], weapon: "archery",
    // no player enables a basic skill: these are for masters with no art of their own (npcPerform)
    performs: [
      { name: "連發", minLevel: 40, neili: 0, hits: 2, hit: 10, text: "$N手不停揮，一下接一下射向$n！" },
      { name: "穿楊", minLevel: 40, neili: 0, dmg: 45, text: "$N凝神屏息，$w對準$n，只發一下！" },
      { name: "聲東擊西", minLevel: 40, neili: 0, hit: 15, stun: 1, text: "$N往東邊虛發一下，$n扭頭去看，真的那下卻從西邊來了！" },
    ],
    moves: [
      { text: "$N舉起$w，瞄準$n的$l，手一鬆。", way: "kuai", name: "瞄", hit: 8 },
      { text: "$N用足了力，$w直奔$n的$l。", way: "gang", name: "射", dmg: 8 },
      { text: "$N退後半步，$w對著$n的$l就是一下。", way: "qiao", name: "退", hit: 3, dmg: 3 },
    ],
    parry: ["$n用$w一撥，把來招撥到一旁。"],
  },
  {
    id: "panlonggun", name: "盤龍棍法", basic: ["staff", "parry"], weapon: "staff",
    performs: [{ name: "玉麒麟", minLevel: 40, neili: 60, hit: 25, dmg: 40, text: "$N雙目一睜，$w起處如龍出海，一招「玉麒麟」，河北三絕之首，當胸直搗$n！" }],
    moves: [
      { text: "$N把$w舞成一圈，如烏龍繞柱，纏向$n的$l。", hit: 20 },
      { text: "$N一招「棒打洪濤」，$w帶著風聲壓向$n的$l。", dmg: 20 },
      { text: "$N腳下一進，$w一點，直取$n的$l。", hit: 12, dmg: 5 },
    ],
    parry: ["$n把$w一圈，棍影重重，潑水不入。"],
  },
  {
    id: "fengmozhang", name: "瘋魔杖法", basic: ["staff", "parry"], weapon: "staff",
    performs: [{ name: "聽潮而圓", minLevel: 40, neili: 60, hits: 2, dmg: 30, text: "$N側耳一聽，忽然哈哈大笑，$w如潮水一般湧來，一招「聽潮而圓」，一浪壓著一浪打向$n！" }],
    moves: [
      { text: "$N掄起$w，連人帶風捲向$n的$l。", dmg: 25 },
      { text: "$N一招「倒拔垂楊」，$w由下往上，挑向$n的$l。", hit: 10, dmg: 10 },
      { text: "$N醉步踉蹌，$w卻穩穩砸向$n的$l。", hit: 15 },
    ],
    parry: ["$n把$w往地上一拄，紋絲不動。"],
  },
  {
    id: "jinjunbang", name: "禁軍棒法", basic: ["staff", "parry"], weapon: "staff",
    performs: [{ name: "點撥九紋龍", minLevel: 30, neili: 40, hit: 25, dmg: 20, text: "$N把$w一拖，賣個破綻，待$n搶進來，手腕一翻，一招「點撥九紋龍」，$n已經仰面朝天！" }],
    moves: [
      { text: "$N使個旗鼓，$w朝$n的$l劈面打來。", dmg: 15 },
      { text: "$N把$w一掣，虛晃一下，點向$n的$l。", hit: 18 },
      { text: "$N按著教頭的規矩，一板一眼，$w掃向$n的$l。", hit: 8, dmg: 8 },
    ],
    parry: ["$n收棒回身，把這招磕開。"],
  },
  {
    id: "shuihuogun", name: "水火棍法", basic: ["staff", "parry"], weapon: "staff",
    performs: [{ name: "一百殺威棒", minLevel: 30, neili: 45, hits: 3, dmg: 10, text: "$N喝一聲「打！」$w此起彼落，一招「一百殺威棒」，專往$n皮厚的地方招呼！" }],
    moves: [
      { text: "$N把$w往$n腿彎裡一敲。", hit: 15 },
      { text: "$N舉起$w，不輕不重，打向$n的$l。", hit: 5, dmg: 12 },
      { text: "$N用$w叉住$n，順手一絆。", hit: 15 },
    ],
    parry: ["$n把$w橫在胸前，像站在公堂上一樣。"],
  },
  {
    id: "huabang", name: "花棒", basic: ["staff", "dodge"], weapon: "staff",
    performs: [{ name: "走江湖", minLevel: 30, neili: 35, hit: 30, stun: 1, text: "$N把$w舞得花團錦簇，四面叫好，$n正看得出神，頭上「咚」地捱了一下，正是「走江湖」！" }],
    moves: [
      { text: "$N把$w在背後一轉，忽然從脇下戳向$n的$l。", hit: 20 },
      { text: "$N拋起$w，接住，順手敲向$n的$l。", hit: 12, dmg: 3 },
      { text: "$N吆喝一聲「看官讓讓！」$w掃向$n的$l。", hit: 5, dmg: 8 },
    ],
    dodge: ["$n拄著$w翻了個筋斗，還沒忘記作個揖。"],
  },
  {
    id: "fumozhang", name: "伏魔禪杖", basic: ["staff", "parry"], weapon: "staff",
    performs: [{ name: "水漫金山", minLevel: 40, neili: 60, dmg: 60, stun: 1, text: "$N把$w往地上重重一頓，一聲「水漫金山」，腳下的地像波浪一樣湧向$n！" }],
    moves: [
      { text: "$N口宣佛號，$w當頭壓向$n的$l。", dmg: 20 },
      { text: "$N袈裟一拂，$w從底下穿出，搗向$n的$l。", hit: 15, dmg: 5 },
      { text: "$N寸步不讓，$w橫推$n的$l。", hit: 5, dmg: 12 },
    ],
    parry: ["$n把$w一橫，金環嘩啦啦一響，擋住了。"],
  },
  {
    id: "tieguaizhang", name: "鐵拐杖法", basic: ["staff", "parry"], weapon: "staff", cultivator: true,
    performs: [{ name: "借屍還魂", minLevel: 50, neili: 90, hits: 2, hit: 20, dmg: 35, text: "$N一跤跌倒，竟然不動了！$n剛一低頭，一股青氣從葫蘆裡衝出，$w已經到了背後，正是「借屍還魂」！" }],
    moves: [
      { text: "$N一瘸一拐，$w卻點得又準又快，直取$n的$l。", hit: 22 },
      { text: "$N單腳立定，$w掄了個滿圓，砸向$n的$l。", dmg: 22 },
      { text: "$N拔開葫蘆喝了一口，$w順勢搗向$n的$l。", hit: 10, dmg: 10 },
    ],
    parry: ["$n用$w撐著身子一盪，盪到了一邊。"],
  },
  {
    id: "houquangun", name: "通背棍", basic: ["staff", "parry"], weapon: "staff",
    performs: [{ name: "如意", minLevel: 30, neili: 45, hits: 2, hit: 15, dmg: 10, text: "$N抓耳撓腮，$w忽長忽短，一招「如意」，連戳$n兩下！" }],
    moves: [
      { text: "$N攀著$w一盪，雙腳踹向$n的$l。", hit: 10, dmg: 8 },
      { text: "$N把$w夾在脇下，猛地捅向$n的$l。", hit: 15 },
      { text: "$N跳起來，$w劈頭蓋臉打向$n的$l。", dmg: 15 },
    ],
    parry: ["$n翻身上了$w頂端，叫人打不著。"],
  },
  {
    id: "shuimobian", name: "水磨雙鞭", basic: ["whip", "parry"], weapon: "whip",
    performs: [{ name: "連環馬", minLevel: 40, neili: 60, hits: 2, dmg: 35, text: "$N踏地如千馬齊奔，$w一左一右，環環相扣，一招「連環馬」，碾向$n！" }],
    moves: [
      { text: "$N左手一壓，右手$w砸向$n的$l。", dmg: 22 },
      { text: "$N把$w一錯，像剪子一樣絞向$n的$l。", hit: 15, dmg: 5 },
      { text: "$N催步上前，$w連環打向$n的$l。", hit: 10, dmg: 8 },
    ],
    parry: ["$n$w交叉，牢牢鎖住了來招。"],
  },
  {
    id: "yuchibian", name: "尉遲鞭法", basic: ["whip", "parry"], weapon: "whip",
    performs: [{ name: "門神", minLevel: 30, neili: 45, dmg: 45, text: "$N臉一沉，彷彿年畫上走下來的將軍，一招「門神」，$w挾著虎虎風聲，劈向$n！" }],
    moves: [
      { text: "$N使出「單鞭奪槊」，$w搶進$n懷裡，打向$l。", hit: 18 },
      { text: "$N舉$w過頂，直砸$n的$l。", dmg: 18 },
      { text: "$N側身一讓，$w反手抽向$n的$l。", hit: 10, dmg: 6 },
    ],
    parry: ["$n把$w往門前一立，誰也進不來。"],
  },
  {
    id: "yugongbian", name: "雨工鞭法", basic: ["whip", "dodge"], weapon: "whip",
    performs: [{ name: "行雨", minLevel: 30, neili: 45, hits: 3, hit: 15, text: "$N鞭梢往天上一指，烏雲四合，一招「行雨」，鞭影如雨點一樣落在$n身上！" }],
    moves: [
      { text: "$N輕輕一抖，$w像趕羊一樣繞向$n的$l。", hit: 20 },
      { text: "$N鞭子一響，如半空一聲悶雷，抽向$n的$l。", dmg: 15 },
      { text: "$N回眸一笑，$w卻纏上了$n的$l。", hit: 15 },
    ],
    dodge: ["$n身子一轉，衣帶飄飄，像風裡的雨絲。"],
  },
  {
    id: "tieliangong", name: "狻猊鏈", basic: ["whip", "parry"], weapon: "whip",
    performs: [{ name: "火眼", minLevel: 30, neili: 45, hit: 15, stun: 2, text: "$N兩眼通紅，大吼一聲，一招「火眼」，$w當頭罩下，把$n捆了個結實！" }],
    moves: [
      { text: "$N把$w掄得嗚嗚響，甩向$n的$l。", dmg: 18 },
      { text: "$N手腕一收，$w倒捲回來，掃向$n的$l。", hit: 15 },
      { text: "$N踏住$n的影子，$w直抽$n的$l。", hit: 8, dmg: 8 },
    ],
    parry: ["$n把$w繃得筆直，格開了這招。"],
  },
  {
    id: "jinbianfa", name: "豁落靈官鞭", basic: ["whip", "parry"], weapon: "whip", cultivator: true,
    performs: [{ name: "三眼觀心", minLevel: 50, neili: 90, hit: 35, dmg: 40, stun: 1, text: "$N第三隻眼忽然睜開，$n心裡一虛，一招「三眼觀心」，$w已經落在頭上！" }],
    moves: [
      { text: "$N赤面含威，$w直打$n的$l。", dmg: 20 },
      { text: "$N一步踏出，$w如金蛇一閃，抽向$n的$l。", hit: 20 },
      { text: "$N不急不徐，等$n一動，$w才到了$l。", hit: 15, dmg: 8 },
    ],
    parry: ["$n金鞭一橫，正氣凜然，邪招近不得身。"],
  },
  {
    id: "cixiongbian", name: "雌雄蛟龍鞭", basic: ["whip", "parry"], weapon: "whip", cultivator: true,
    performs: [{ name: "蛟龍出海", minLevel: 50, neili: 100, hits: 2, dmg: 45, text: "$N騎上墨麒麟一般騰空而起，$w化作雌雄二蛟，一招「蛟龍出海」，絞向$n！" }],
    moves: [
      { text: "$N雙手一分，$w一上一下，打向$n的$l。", hit: 10, dmg: 12 },
      { text: "$N額上那隻眼一亮，$w正中$n的破綻，$l。", hit: 22 },
      { text: "$N一聲斷喝，$w挾風雷砸向$n的$l。", dmg: 22 },
    ],
    parry: ["$n雙鞭一合，如兩條蛟龍守住門戶。"],
  },
  {
    id: "datiechui", name: "打鐵錘法", basic: ["hammer", "parry"], weapon: "hammer",
    performs: [{ name: "千錘百鍊", minLevel: 30, neili: 45, hits: 3, dmg: 15, text: "$N把$n當成一塊燒紅的鐵，一招「千錘百鍊」，叮叮噹噹連敲三下！" }],
    moves: [
      { text: "$N掄圓了$w，砸向$n的$l。", dmg: 20 },
      { text: "$N左手一鉗，右手$w落向$n的$l。", hit: 15, dmg: 3 },
      { text: "$N看準了火候，$w輕輕一點$n的$l。", hit: 18 },
    ],
    parry: ["$n把$w當砧一墊，火星四濺。"],
  },
  {
    id: "pilibang", name: "霹靂狼牙棒", basic: ["hammer", "parry"], weapon: "hammer",
    performs: [{ name: "霹靂火", minLevel: 40, neili: 60, dmg: 75, text: "$N鬚髮倒豎，大吼如雷，一招「霹靂火」，$w從半天裡砸下來，直劈$n！" }],
    moves: [
      { text: "$N性子一急，$w沒頭沒腦砸向$n的$l。", dmg: 28 },
      { text: "$N虎吼一聲，$w橫掃$n的$l。", hit: 5, dmg: 12 },
      { text: "$N搶上一步，$w的狼牙刮向$n的$l。", hit: 15, dmg: 3 },
    ],
    parry: ["$n掄起$w一撞，把來招撞得歪了。"],
  },
  {
    id: "chuanshanchui", name: "穿山錘", basic: ["hammer", "parry"], weapon: "hammer",
    performs: [{ name: "鑿山", minLevel: 30, neili: 50, dmg: 40, stun: 1, text: "$N往手心吐了口唾沫，一招「鑿山」，$w一下就把$n和$n背後的牆，一起打了個窟窿！" }],
    moves: [
      { text: "$N低頭猛衝，$w直搗$n的$l。", dmg: 22 },
      { text: "$N「嘿」地一聲，$w從下往上兜向$n的$l。", hit: 12, dmg: 5 },
      { text: "$N憨憨一笑，$w照著$n的$l就是一下。", hit: 12, dmg: 3 },
    ],
    parry: ["$n用肩膀硬扛，嘿嘿一笑：「不疼！」"],
  },
  {
    id: "tieqiaofa", name: "九尾鐵鍬", basic: ["hammer", "dodge"], weapon: "hammer",
    performs: [{ name: "掘地三尺", minLevel: 30, neili: 40, hit: 20, dmg: 25, stun: 1, text: "$N蹲下身，$w在$n腳邊飛快一鏟，一招「掘地三尺」，$n半條腿陷進了坑裡！" }],
    moves: [
      { text: "$N鏟起一把土，揚向$n，$w跟著拍向$l。", hit: 20 },
      { text: "$N像築牆一樣，$w一下一下夯向$n的$l。", dmg: 18 },
      { text: "$N把$w一翻，用刃口鏟向$n的$l。", hit: 10, dmg: 6 },
    ],
    dodge: ["$n往剛挖好的坑裡一跳，這招從頭頂過去了。"],
  },
  {
    id: "shisuogong", name: "石鎖功", basic: ["hammer", "parry"], weapon: "hammer",
    performs: [{ name: "抬一下", minLevel: 30, neili: 45, dmg: 30, stun: 2, text: "$N大喊「幫我抬一下！」把$n連人帶$w舉過頭頂，正是一招「抬一下」，然後，手一鬆！" }],
    moves: [
      { text: "$N把$w往上一拋，算準了落向$n的$l。", hit: 12, dmg: 8 },
      { text: "$N單手拎著$w，一推，頂向$n的$l。", dmg: 18 },
      { text: "$N轉了個圈，$w甩向$n的$l。", hit: 10, dmg: 5 },
    ],
    parry: ["$n氣沉丹田，這招像推在一塊大石頭上。"],
  },
  {
    id: "feishi", name: "沒羽箭", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "打將十五員", minLevel: 40, neili: 60, hits: 3, hit: 20, text: "$N右手一縮，喝聲「著！」一招「打將十五員」，飛石如流星，連珠打向$n！" }],
    moves: [
      { text: "$N虛提韁繩，回身一石，正奔$n的$l。", hit: 22 },
      { text: "$N手指一彈，石子帶著尖嘯飛向$n的$l。", hit: 12, dmg: 8 },
      { text: "$N看也不看，一石打向$n的$l。", hit: 15 },
    ],
    parry: ["$n一石迎去，兩下在半空撞得粉碎。"],
  },
  {
    id: "feichashu", name: "飛叉", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "中箭虎", minLevel: 30, neili: 45, dmg: 45, text: "$N帶著傷也不退，一招「中箭虎」，一柄飛叉直釘$n！" }],
    moves: [
      { text: "$N抖手一叉，飛向$n的$l。", hit: 15, dmg: 3 },
      { text: "$N掄起手臂，一叉擲向$n的$l，叉環嗡嗡直響。", dmg: 18 },
      { text: "$N左右開弓，兩叉齊飛$n的$l。", hit: 10, dmg: 6 },
    ],
    parry: ["$n用叉股一夾，把來招夾住了。"],
  },
  {
    id: "feiqiangshu", name: "飛槍", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "花項虎", minLevel: 30, neili: 45, hit: 20, dmg: 25, text: "$N脖子上的刺青虎像活了一樣，一招「花項虎」，飛槍破空而去，直奔$n！" }],
    moves: [
      { text: "$N助跑兩步，一槍擲向$n的$l。", dmg: 18 },
      { text: "$N反手一送，飛槍貼地射向$n的$l。", hit: 18 },
      { text: "$N大喝一聲「看槍！」卻朝$n的$l打去。", hit: 12, dmg: 4 },
    ],
    parry: ["$n橫槍一撥，叮的一聲，撥開了。"],
  },
  {
    id: "feidaoshu", name: "八臂飛刀", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "二十四把", minLevel: 40, neili: 60, hits: 3, hit: 10, dmg: 10, text: "$N團牌一舉，彷彿生了八條手臂，一招「二十四把」，刀光如雪片飛向$n！" }],
    moves: [
      { text: "$N背後一摸，飛刀直取$n的$l。", hit: 18 },
      { text: "$N兩指夾刀，手腕一翻，射向$n的$l。", hit: 12, dmg: 6 },
      { text: "$N連發兩刀，一前一後，追向$n的$l。", hit: 5, dmg: 14 },
    ],
    parry: ["$n把團牌一轉，擋了個嚴嚴實實。"],
  },
  {
    id: "biaoqiangshu", name: "飛天標槍", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "飛天大聖", minLevel: 40, neili: 60, dmg: 65, text: "$N縱身躍起，人在半空，一招「飛天大聖」，標槍從天而降，直插$n！" }],
    moves: [
      { text: "$N從牌後探身，一槍標向$n的$l。", hit: 15, dmg: 3 },
      { text: "$N擰腰送臂，標槍呼嘯著奔向$n的$l。", dmg: 20 },
      { text: "$N一聲唿哨，標槍已到$n的$l。", hit: 15, dmg: 3 },
    ],
    parry: ["$n矮身縮在牌後，只聽「篤」的一聲。"],
  },
  {
    id: "shajiadangong", name: "沙家彈弓", basic: ["archery", "dodge"], weapon: "archery",
    performs: [{ name: "三十步外的核桃", minLevel: 30, neili: 45, hit: 40, stun: 1, text: "$N頭也不抬，一粒石子彈出去，正是「三十步外的核桃」，$n額頭上「啪」地起了個包！" }],
    moves: [
      { text: "$N放下針線，隨手一彈，飛向$n的$l。", hit: 22 },
      { text: "$N拉滿了弓，彈子帶著哨音射向$n的$l。", hit: 5, dmg: 12 },
      { text: "$N一粒彈在地上，跳起來打中$n的$l。", hit: 15 },
    ],
    dodge: ["$n輕輕一側頭，連髮簪都沒有動。"],
  },
  {
    id: "xiujian", name: "袖箭", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "一按機括", minLevel: 30, neili: 40, hit: 30, dmg: 20, text: "$N抬手整了整衣袖，「嗤」的一聲，一招「一按機括」，$n還在看$N的劍，箭已經到了！" }],
    moves: [
      { text: "$N劍指一引，袖底寒光一閃，射向$n的$l。", hit: 20 },
      { text: "$N轉身之際，一箭從肘後飛出，直奔$n的$l。", hit: 14, dmg: 5 },
      { text: "$N沉聲道：「得罪！」箭已到$n的$l。", hit: 8, dmg: 10 },
    ],
    parry: ["$n袖子一拂，把來招捲在袖中。"],
  },
  {
    id: "wenlushi", name: "墨玉飛蝗石", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "投石問路", minLevel: 30, neili: 45, hits: 2, hit: 25, text: "$N嘴角一挑，一粒石子落在$n左邊，$n剛一回頭，第二粒已經打中了右邊，正是「投石問路」！" }],
    moves: [
      { text: "$N兩指一捻，石子無聲飛向$n的$l。", hit: 22 },
      { text: "$N冷笑一聲，三粒石子成一線，打向$n的$l。", hit: 10, dmg: 10 },
      { text: "$N連眼皮也不抬，一石打滅了燈，又一石打向$n的$l。", hit: 15 },
    ],
    parry: ["$n一石飛出，把來招打偏了半寸，剛剛好。"],
  },
  {
    id: "lianzhujian", name: "連珠箭", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "不言", minLevel: 40, neili: 60, hits: 3, hit: 15, dmg: 5, text: "$N一句話也沒有說。一招「不言」，第一枝箭還沒有到，第三枝已經離了弦！" }],
    moves: [
      { text: "$N張弓如滿月，一箭射向$n的$l。", hit: 5, dmg: 15 },
      { text: "$N手指一勾，兩箭首尾相接，飛向$n的$l。", hit: 15, dmg: 3 },
      { text: "$N低頭搭箭，抬頭時箭已到$n的$l。", hit: 20 },
    ],
    parry: ["$n用弓背一磕，把這招磕落。"],
  },
  {
    id: "chuanyangjian", name: "小李廣神射", basic: ["archery", "parry"], weapon: "archery",
    performs: [{ name: "第三隻雁", minLevel: 40, neili: 60, hit: 40, dmg: 45, text: "$N望了望天，嘆了一口氣，一招「第三隻雁」，弓弦響處，$n應聲而倒！" }],
    moves: [
      { text: "$N拈弓搭箭，不慌不忙，射向$n的$l。", hit: 22 },
      { text: "$N馬上回身，一箭奔$n的$l。", hit: 14, dmg: 5 },
      { text: "$N一箭射斷了$n的帽纓，第二箭才到$l。", hit: 10, dmg: 10 },
    ],
    parry: ["$n箭尖一挑，把來招輕輕撥開。"],
  },
  {
    id: "qiankunquan", name: "乾坤圈", basic: ["archery", "parry"], weapon: "archery", cultivator: true,
    performs: [{ name: "鬧海", minLevel: 50, neili: 90, dmg: 55, stun: 2, text: "$N把混天綾往水裡一晃，天搖地動，一招「鬧海」，金圈脫手飛出，正打在$n頂門上！" }],
    moves: [
      { text: "$N笑嘻嘻地把圈子一拋，砸向$n的$l。", hit: 12, dmg: 10 },
      { text: "$N手一招，金圈轉了個彎，又打向$n的$l。", hit: 22 },
      { text: "$N踩著風火輪掠過，順手一圈敲向$n的$l。", hit: 5, dmg: 14 },
    ],
    parry: ["$n把金圈一舉，光華一圈，什麼也打不進來。"],
  },
  {
    id: "riyuedao", name: "日月雙刀", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "一丈青", minLevel: 40, neili: 60, hits: 2, hit: 20, dmg: 20, text: "$N銀鈴一響，日月交輝，一招「一丈青」，兩道刀光一左一右剪向$n！" }],
    moves: [
      { text: "$N左刀如月，輕輕削向$n的$l。", hit: 20 },
      { text: "$N右刀如日，直劈$n的$l。", dmg: 18 },
      { text: "$N雙刀一合，罩向$n的$l。", hit: 12, dmg: 6 },
    ],
    parry: ["$n雙刀一架，如日月相抱。"],
  },
  {
    id: "xuanfengfu", name: "旋風板斧", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "排頭砍去", minLevel: 40, neili: 60, hits: 3, dmg: 15, text: "$N脫得赤條條的，大吼一聲，一招「排頭砍去」，也不管是誰，只顧往$n砍！" }],
    moves: [
      { text: "$N雙手齊下，$w砍向$n的$l。", dmg: 30 },
      { text: "$N滾地而來，$w貼著地皮削向$n的$l。", hit: 12, dmg: 3 },
      { text: "$N「呀」地大叫，$w掄向$n的$l。", hit: 3, dmg: 10 },
    ],
    parry: ["$n兩把斧頭一磕，震得$N虎口發麻。"],
  },
  {
    id: "jixianfeng", name: "急先鋒斧", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "搶頭陣", minLevel: 40, neili: 60, hit: 15, dmg: 60, text: "鼓還沒響，$N已經衝了出去，一招「搶頭陣」，金斧帶起一道長虹，劈向$n！" }],
    moves: [
      { text: "$N不等$n站定，$w已劈向$l。", hit: 15, dmg: 5 },
      { text: "$N連人帶斧撞來，$w砍向$n的$l。", dmg: 22 },
      { text: "$N一斧落空，反手又是一斧，直奔$n的$l。", hit: 10, dmg: 8 },
    ],
    parry: ["$n急急回斧，剛好趕上。"],
  },
  {
    id: "dingjundao", name: "定軍刀法", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "老當益壯", minLevel: 50, neili: 70, hit: 20, dmg: 60, text: "鼓角齊鳴，$N白鬚倒捲，如天崩地塌，一招「老當益壯」，$w自山頂直劈$n！" }],
    moves: [
      { text: "$N以逸待勞，$w等著$n，忽然斬向$l。", hit: 20 },
      { text: "$N抖擻精神，$w一刀快似一刀，砍向$n的$l。", hit: 8, dmg: 12 },
      { text: "$N居高臨下，$w劈向$n的$l。", dmg: 22 },
    ],
    parry: ["$n把刀背一迎，笑道：「老夫還拉得開兩石弓！」"],
  },
  {
    id: "guitoudao", name: "鬼頭刀法", basic: ["blade", "parry"], weapon: "blade",
    performs: [{ name: "午時三刻", minLevel: 40, neili: 60, dmg: 80, text: "$N看了看日頭，喝了一口酒，噴在$w上，一招「午時三刻」，只有一刀！" }],
    moves: [
      { text: "$N面無表情，$w平平砍向$n的$l。", dmg: 22 },
      { text: "$N量了量，$w落在$n的$l上，不偏不倚。", hit: 20 },
      { text: "$N腳步一錯，$w拖向$n的$l。", hit: 10, dmg: 7 },
    ],
    parry: ["$n把刀一橫，刀背的鬼頭齜著牙。"],
  },
  {
    id: "yuehuajian", name: "月華劍法", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "比劍聯姻", minLevel: 40, neili: 55, hit: 35, dmg: 20, stun: 1, text: "$N劍尖一挑，削下$n半幅衣襟，自己的耳環也落了一隻，臉一紅，一招「比劍聯姻」，$n竟忘了還手！" }],
    moves: [
      { text: "$N$w一轉，如月光滿地，罩向$n的$l。", hit: 20 },
      { text: "$N輕叱一聲，$w疾刺$n的$l。", hit: 12, dmg: 7 },
      { text: "$N凌波微步而來，$w橫削$n的$l。", hit: 10, dmg: 8 },
    ],
    parry: ["$n劍鋒一貼，柔柔地把來招送走。"],
  },
  {
    id: "duanqiaojian", name: "斷橋雙劍", basic: ["sword", "dodge"], weapon: "sword",
    performs: [{ name: "借傘", minLevel: 40, neili: 60, hits: 2, hit: 30, text: "忽然下起了細雨。$N像撐著一把傘緩緩走來，一招「借傘」，傘下兩道白光飛向$n！" }],
    moves: [
      { text: "$N身子一折，柔若無骨，$w從意想不到的地方刺向$n的$l。", hit: 24 },
      { text: "$N幽幽一嘆，$w纏向$n的$l。", hit: 16 },
      { text: "$N眼中寒光一閃，$w直奔$n的$l。", dmg: 16 },
    ],
    dodge: ["$n身子一滑，像水一樣從劍底流了過去。"],
  },
  {
    id: "jiangxinjian", name: "江心劍", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "十二字", minLevel: 40, neili: 55, dmg: 50, hit: 20, text: "$N輕輕唸了十二個字。唸到最後一個，一招「十二字」，$w已經抵在$n喉頭！" }],
    moves: [
      { text: "$N忍了又忍，$w忽然刺向$n的$l。", hit: 20 },
      { text: "$N咬著牙，$w一下重過一下，砍向$n的$l。", dmg: 20 },
      { text: "$N低著頭像個傭工，$w卻從袖底遞向$n的$l。", hit: 15, dmg: 3 },
    ],
    parry: ["$n不退反進，用劍柄頂開了這招。"],
  },
  {
    id: "bajiaojian", name: "鐵扇雙劍", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "一扇八萬四千里", minLevel: 50, neili: 75, hit: 20, dmg: 25, stun: 2, text: "$N把劍一收，彷彿取出一把扇子，一招「一扇八萬四千里」，$n像一片落葉一樣，飄飄蕩蕩飛了出去！" }],
    moves: [
      { text: "$N柳眉倒豎，$w一上一下，刺向$n的$l。", hit: 15, dmg: 5 },
      { text: "$N恨恨地一跺腳，$w砍向$n的$l。", dmg: 20 },
      { text: "$N旋身如風，$w捲向$n的$l。", hit: 18 },
    ],
    parry: ["$n雙劍一搧，一陣風把來招吹歪了。"],
  },
  {
    id: "hunshijian", name: "混世劍", basic: ["sword", "parry"], weapon: "sword",
    performs: [{ name: "飛沙走石", minLevel: 40, neili: 65, hits: 2, hit: 20, stun: 1, text: "$N披髮仗劍，唸唸有詞，一招「飛沙走石」，天昏地暗，$n眼也睜不開！" }],
    moves: [
      { text: "$N$w一指，陰風陣陣，掠向$n的$l。", hit: 18 },
      { text: "$N踏罡步斗，$w斜刺$n的$l。", hit: 12, dmg: 6 },
      { text: "$N一聲怪嘯，$w劈向$n的$l。", dmg: 18 },
    ],
    parry: ["$n劍上黑氣一繞，把來招裹住了。"],
  },
  {
    id: "shuangqiang", name: "風流雙槍", basic: ["spear", "parry"], weapon: "spear",
    performs: [{ name: "萬戶侯", minLevel: 40, neili: 60, hits: 2, hit: 20, dmg: 20, text: "$N背後小旗一展，寫著「英雄雙槍將，風流萬戶侯」，一招「萬戶侯」，$w左右齊出，直取$n！" }],
    moves: [
      { text: "$N左槍虛點，右槍實刺$n的$l。", hit: 20 },
      { text: "$N雙槍如梨花亂舞，罩向$n的$l。", hit: 12, dmg: 5 },
      { text: "$N撥開來勢，$w直搠$n的$l。", dmg: 14 },
    ],
    parry: ["$n雙槍一絞，把來招絞開。"],
  },
  {
    id: "zhangbamao", name: "丈八蛇矛", basic: ["spear", "parry"], weapon: "spear",
    performs: [{ name: "喝斷當陽", minLevel: 50, neili: 75, dmg: 50, stun: 2, text: "$N環眼圓睜，厲聲大喝：「燕人在此！誰敢決一死戰？」一招「喝斷當陽」，$n肝膽俱裂！" }],
    moves: [
      { text: "$N挺$w直刺，矛尖如蛇信吞吐，奔$n的$l。", hit: 18, dmg: 3 },
      { text: "$N掄起$w，一矛掃向$n的$l。", dmg: 24 },
      { text: "$N粗中有細，$w忽然變招，挑向$n的$l。", hit: 16, dmg: 4 },
    ],
    parry: ["$n把矛一橫，如當陽橋頭，一夫當關。"],
  },
  {
    id: "wenhouji", name: "溫侯戟法", basic: ["spear", "parry"], weapon: "spear",
    performs: [{ name: "轅門射戟", minLevel: 30, neili: 45, hit: 30, dmg: 20, text: "$N把$w往地上一插，退後一百五十步，一招「轅門射戟」，$n不敢動，也不知該不該動！" }],
    moves: [
      { text: "$N$w的月牙一勾，鎖向$n的$l。", hit: 18 },
      { text: "$N紅纓一抖，$w刺向$n的$l。", hit: 10, dmg: 7 },
      { text: "$N掄戟如輪，砍向$n的$l。", dmg: 18 },
    ],
    parry: ["$n用戟枝一架，剛好架在月牙裡。"],
  },
  {
    id: "heshe", name: "鶴蛇十三勢", basic: ["unarmed", "parry"],
    performs: [{ name: "掃到你的影子", minLevel: 40, neili: 60, hit: 35, dmg: 20, stun: 2, text: "$N笑嘻嘻地說了聲「借過」，一招「掃到你的影子」，$n使多大的力，就跌出去多遠！" }],
    moves: [
      { text: "$N雙手畫了個圈，慢慢地，按向$n的$l。", hit: 22 },
      { text: "$N身子一鬆，如白鶴亮翅，拂向$n的$l。", hit: 18 },
      { text: "$N順著$n的勁一引，回手點向$l。", hit: 10, dmg: 8 },
    ],
    parry: ["$n輕輕一轉，這招像打在水上。"],
  },
  {
    id: "taiyuejiao", hand: "throw", name: "泰嶽爭跤", basic: ["unarmed", "parry"],
    performs: [{ name: "三年無對", minLevel: 30, neili: 45, dmg: 45, text: "$N挺起九尺長的身子，一招「三年無對」，像一座山一樣壓向$n！" }],
    moves: [
      { text: "$N張開兩隻蒲扇大手，抓向$n的$l。", hit: 15, dmg: 3 },
      { text: "$N一膀子撞向$n的$l。", dmg: 20 },
      { text: "$N飛起一腳，踢向$n的$l。", hit: 12, dmg: 3 },
    ],
    parry: ["$n挺著肚子，硬接了這招。"],
  },
  {
    id: "tongbeiquan", name: "通背拳", basic: ["unarmed", "parry"],
    performs: [{ name: "水中撈月", minLevel: 30, neili: 45, hits: 2, hit: 25, text: "$N手臂忽然長了一截，一招「水中撈月」，$n明明已經退開，還是捱了兩下！" }],
    moves: [
      { text: "$N左臂一縮，右臂暴長，拍向$n的$l。", hit: 20 },
      { text: "$N雙臂如鞭，甩向$n的$l。", hit: 5, dmg: 12 },
      { text: "$N一把抓向$n的$l，又撓了一下。", hit: 14 },
    ],
    parry: ["$n長臂一搭，把來招撥到了背後。"],
  },
  {
    id: "fengsengzhang", hand: "palm", name: "瘋僧掌", basic: ["unarmed", "dodge"],
    performs: [{ name: "伸腿瞪眼丸", minLevel: 50, neili: 75, hits: 2, hit: 25, stun: 2, text: "$N從身上搓下一粒黑泥丸，一招「伸腿瞪眼丸」，彈進$n嘴裡，$n兩腿一伸，兩眼一瞪！" }],
    moves: [
      { text: "$N破扇子一搧，拍向$n的$l。", hit: 20 },
      { text: "$N打了個酒嗝，一掌推向$n的$l。", dmg: 18 },
      { text: "$N腳上的破鞋飛了出去，正中$n的$l。", hit: 16, dmg: 3 },
    ],
    dodge: ["$n東倒西歪，偏偏每一招都差了一點。"],
  },
  {
    id: "bajiaozhang", hand: "palm", name: "芭蕉仙掌", basic: ["unarmed", "parry"], cultivator: true,
    performs: [{ name: "十試", minLevel: 50, neili: 90, hits: 3, hit: 15, dmg: 20, text: "$N袒著肚皮，搖著芭蕉扇，一招「十試」，$n眼前十種幻象，躲過這個，躲不過那個！" }],
    moves: [
      { text: "$N扇子一合，敲向$n的$l。", hit: 18, dmg: 3 },
      { text: "$N哈哈一笑，一掌按向$n的$l。", dmg: 22 },
      { text: "$N扇底生風，掃向$n的$l。", hit: 16, dmg: 5 },
    ],
    parry: ["$n扇面一擋，如雲遮月。"],
  },
  {
    id: "shenxingfa", name: "神行法", basic: ["dodge"],
    dodge: ["$n兩腿一動，人已在三丈之外。", "$n腳上的甲馬一亮，$N打中的只是一陣風。"],
  },
  {
    id: "bihugong", name: "壁虎遊牆", basic: ["dodge"],
    dodge: ["$n往牆上一貼，竟像畫在上面一樣。", "$n懶洋洋地翻了個身，這招從旁邊過去了。"],
  },
  {
    id: "gushangfei", name: "鼓上飛", basic: ["dodge"],
    dodge: ["$n在半空裡一折，輕得像一隻跳蚤。", "$n腳尖點過，連灰也沒有揚起來。"],
  },
  {
    id: "hexiangbu", name: "鶴翔步", basic: ["dodge"],
    dodge: ["$n單足一立，白袖一展，飄了開去。", "$n輕輕一啄，$N連忙縮手，$n已經不在那裡了。"],
  },
  {
    id: "chengfeng", name: "乘鳳步", basic: ["dodge"],
    dodge: ["簫聲一起，$n的腳就離了地。", "$n回身一笑，彷彿有一隻看不見的鳥馱著。"],
  },
  {
    id: "zhituibu", name: "知退步", basic: ["dodge"], cultivator: true,
    dodge: ["$n早就看出這一招，早就走了。", "$n往後退了一步，不多不少，剛好一步。"],
  },
  {
    id: "zongdijinguang", name: "縱地金光", basic: ["dodge"], cultivator: true,
    dodge: ["金光一閃，$n已經在另一邊了。", "$n化作一道金線，貼著地面掠了過去。"],
  },
  {
    id: "nanxiaxinfa", name: "南俠心法", basic: ["force"],
  },
  {
    id: "wohujin", name: "臥虎勁", basic: ["force"],
  },
  {
    id: "xiankongxinfa", name: "陷空心法", basic: ["force"],
  },
  {
    id: "zhanluqi", name: "湛盧養氣法", basic: ["force"],
  },
  {
    id: "baozijin", name: "豹子勁", basic: ["force"],
  },
  {
    id: "wutaichan", name: "五台禪功", basic: ["force"],
  },
  {
    id: "wudangtuna", name: "武當吐納法", basic: ["force"],
  },
  {
    id: "bajiuxuangong", name: "八九玄功", basic: ["force"], cultivator: true,
  },
  {
    id: "guixifa", name: "龜息法", basic: ["force"], cultivator: true,
  },
];
