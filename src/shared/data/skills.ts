// Martial skills: basic skills (no `basic` field) and special skills (enabled on the basics listed).
// All names and move texts are written for this game.
import type { SkillDef } from "../skills.js";

export const SKILLS: SkillDef[] = [
  {
    id: "unarmed", name: "基本拳腳", aliases: ["拳", "拳腳"],
    moves: [
      { text: "$N揮拳打向$n的$l。" },
      { text: "$N提起右腳，一腳踢向$n的$l。" },
      { text: "$N雙拳齊出，搥向$n的$l。" },
    ],
    parry: ["$n雙手一格，擋開了這招。"],
  },
  {
    id: "sword", name: "基本劍法", aliases: ["劍", "劍法"], weapon: "sword",
    moves: [{ text: "$N舉起$w，一劍劈向$n的$l。" }, { text: "$N$w一挺，直刺$n的$l。" }],
    parry: ["$n用$w一撥，架開了這招。"],
  },
  {
    id: "blade", name: "基本刀法", aliases: ["刀", "刀法"], weapon: "blade",
    moves: [{ text: "$N揮動$w，斬向$n的$l。" }, { text: "$N$w一翻，橫削$n的$l。" }],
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
    id: "jingangzhang", name: "金剛掌", basic: ["unarmed", "parry"],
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
    id: "baiguzhua", name: "白骨爪", basic: ["unarmed", "parry"],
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
      { text: "$N$w一抖，槍尖噴出一團火光，刺向$n的$l。", dmg: 25 },
      { text: "$N身形一閃，$w從意想不到的地方刺向$n的$l。", hit: 20 },
    ],
    parry: ["$n的$w一攪，火光中把這招絞了開去。"],
  },
  {
    id: "shangqingjian", name: "上清劍訣", basic: ["sword", "parry"], weapon: "sword", cultivator: true,
    performs: [{ name: "誅仙劍氣", minLevel: 40, neili: 120, hits: 3, hit: 25, text: "$N掐訣一指，$w化作誅、戮、陷、絕四道劍氣，交織成陣，殺氣沖天，罩向$n！" }],
    moves: [
      { text: "$N$w一指，一道劍氣破空而出，直取$n的$l。", hit: 20 },
      { text: "$N劍走偏鋒，$w帶起一片碧光，斬向$n的$l。", dmg: 25 },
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
    id: "dashengqinna", name: "大聖擒拿手", basic: ["unarmed", "parry"],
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
    id: "spear", name: "基本槍法", aliases: ["槍", "槍法"], weapon: "spear",
    moves: [
      { text: "$N挺起$w，一槍直搠$n的$l。", hit: 5 },
      { text: "$N把$w一抖，槍尖亂顫，刺向$n的$l。", dmg: 5 },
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
    id: "jiaojiaxiangpu", name: "焦家相撲", basic: ["unarmed", "dodge"],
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
    id: "yanqingpu", name: "燕青撲", basic: ["unarmed", "dodge"],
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
    id: "yuanyangjiao", name: "鴛鴦腳", basic: ["unarmed", "parry"],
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
];
