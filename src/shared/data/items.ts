// Items. price: value in 文 (shops sell at price, buy back at half); missing or 0: no shop deals in it.
import type { ItemDef } from "../content.js";

export const ITEMS: ItemDef[] = [
  // materials (from digging and crafting)
  { id: "wood",   name: "木頭",   places: null,     price: 6 },
  { id: "stone",  name: "石頭",   places: "stone",  price: 4 },
  { id: "sand",   name: "沙",     places: "sand",   price: 2 },
  { id: "iron",   name: "鐵",     places: null,     price: 40 },
  { id: "planks", name: "木板",   places: "planks", price: 2 },
  { id: "brick",  name: "石磚",   places: "brick",  price: 10 },
  { id: "floor",  name: "木地板", places: "floor",  price: 2 },
  { id: "glass",  name: "玻璃",   places: "glass",  price: 20 },
  // food and medicine
  { id: "mantou",  name: "饅頭",   places: null, price: 10,  food: { qi: 25, meal: "full" } },
  { id: "shaoji",  name: "燒雞",   places: null, price: 50,  food: { qi: 80, jing: 30, meal: "feast" } },
  { id: "jinchuang", name: "金創藥", places: null, price: 200, food: { heal: 50, qi: 20 } },
  { id: "xianyu",  name: "鮮魚",   places: null, price: 15,  food: { qi: 35, meal: "full" }, catch: { weight: 6, level: 0 } },
  { id: "qingcha", name: "清茶",   places: null, price: 5,   food: { jing: 25, meal: "tea" } },
  { id: "shaojiu", name: "燒酒",   places: null, price: 20,  food: { qi: 15, condition: { id: "drunk", ticks: 15 }, meal: "courage" } },
  { id: "jiedu",   name: "解毒丹", places: null, price: 150, food: { cure: "poison" } },
  { id: "xingjiu", name: "醒酒湯", places: null, price: 15,  food: { jing: 10, cure: "drunk" } },
  { id: "shouliang", name: "獸糧", places: null, price: 80, desc: "肉乾、豆餅和一點鹽巴搓成的丸子，人聞了皺眉，獸聞了抬頭。" },
  { id: "caoyao",  name: "草藥",   places: null, price: 10,  food: { heal: 10, qi: 10 } },
  { id: "jiazi",   name: "捕獸夾", places: "trap", price: 30 },
  { id: "lingzhi", name: "靈芝",   places: null, price: 400, food: { heal: 60, qi: 60, jing: 30, meal: "lingqi" } },
  { id: "quanjing", name: "拳經",  places: null, price: 300, book: { skill: "unarmed", max: 30, literate: 10 } },
  { id: "jianpu",  name: "劍譜",   places: null, price: 300, book: { skill: "sword", max: 30, literate: 10 } },
  { id: "neijing", name: "內功心要", places: null, price: 400, book: { skill: "force", max: 25, literate: 20 } },
  { id: "yishu",   name: "醫書",   places: null, price: 250, book: { skill: "medicine", max: 40, literate: 15 } },
  { id: "jiudai",  name: "酒袋",   places: null, price: 40,  liquid: 5 },
  // weapons and armour
  { id: "tiejian", name: "鐵劍",   places: null, price: 300, weapon: { kind: "sword", damage: 10 } },
  { id: "qimeigun", name: "齊眉棍", places: null, price: 260, weapon: { kind: "staff", damage: 12 } },
  { id: "gangbian", name: "鋼鞭", places: null, price: 320, weapon: { kind: "whip", damage: 13 } },
  { id: "tiechui", name: "鐵錘", places: null, price: 330, weapon: { kind: "hammer", damage: 13 } },
  { id: "feishinang", name: "飛石囊", places: null, price: 280, weapon: { kind: "archery", damage: 11 } },
  { id: "huntiegun", name: "渾鐵棍", places: null, price: 1500, weapon: { kind: "staff", damage: 28 } },
  { id: "shuimobian-w", name: "水磨鋼鞭", places: null, price: 1500, weapon: { kind: "whip", damage: 29 } },
  { id: "tongguachui", name: "銅瓜錘", places: null, price: 1500, weapon: { kind: "hammer", damage: 30 } },
  { id: "quehuagong", name: "鵲畫弓", places: null, price: 1500, weapon: { kind: "archery", damage: 27 } },
  { id: "gangdao", name: "鋼刀",   places: null, price: 300, weapon: { kind: "blade", damage: 11 } },
  // for those past the first iron ones (2026-12-23): spear, staff, whip and hammer had a middle piece to buy, sword and blade had none
  { id: "zhuqiang", name: "竹槍", places: null, price: 150, weapon: { kind: "spear", damage: 12 } },
  { id: "yanlingdao", name: "雁翎刀", places: null, price: 1800, weapon: { kind: "blade", damage: 24 } },
  { id: "longquanjian", name: "龍泉劍", places: null, price: 1800, weapon: { kind: "sword", damage: 23 } },
  { id: "buyi",    name: "布衣",   places: null, price: 60,  armor: 1 },
  // bags, doors and keys
  { id: "budai",   name: "布袋",   places: null, price: 30,  container: 20 },
  { id: "yaoshi",  name: "鑰匙",   places: null, price: 50,  key: true },
  { id: "mumen",   name: "木門",   places: "door", price: 20 },
  // what beasts leave behind
  { id: "yinghuo", name: "營火",   places: null, price: 14, campfire: true, desc: "架好的柴，中間塞著乾草。到野外找塊空地，點起來就是一堆火。" },
  { id: "shuidai", name: "睡袋",   places: null, price: 60, bedroll: 8, desc: "兩張皮縫成的袋子，毛朝裡。在野外點起營火，睡在火邊，跟住客店一樣，還不用錢。" },
  { id: "houshuidai", name: "厚皮睡袋", places: null, price: 220, bedroll: 5, desc: "厚皮縫的，風進不去。睡得沉，醒得也早。" },
  { id: "lingshuidai", name: "靈皮睡袋", places: null, price: 1000, bedroll: 3, desc: "靈皮縫的，自己會暖。躺下去才翻一個身，天就像亮了。" },
  { id: "xingmao", name: "狌狌白毛", places: null, price: 60 },
  { id: "lushuwei", name: "鹿蜀紅尾", places: null, price: 160 },
  { id: "hualie",  name: "猾褢硬鬣", places: null, price: 260 },
  { id: "pijia",   name: "皮甲",   places: null, price: 600, armor: 5 },
  // stories
  { id: "yutianyu", name: "于闐玉", places: null, price: 800, armor: 1, slot: "charm" },
  { id: "yaopai",   name: "腰牌",   places: null, price: 10 },
  // 修士 (劍仙篇): pills for 突破, made with 煉丹
  { id: "zhujidan", name: "築基丹", places: null, price: 5000 },
  // 符籙: paper and cinnabar, and the charms 修士 draw with them (用 / use)
  { id: "huangzhi", name: "黃紙", places: null, price: 5 },
  { id: "zhusha",   name: "硃砂", places: null, price: 30 },
  { id: "dingshenfu", name: "定身符", places: null, price: 300, charm: { neili: 40, stun: 3 } },
  { id: "huoyanfu",   name: "火焰符", places: null, price: 300, charm: { neili: 50, dmg: 80 } },
  { id: "hushenfu",   name: "護身符", places: null, price: 300, charm: { neili: 30, ward: 15 } },
  // 陣法 and 煉器 (修士 only)
  { id: "zhenqi", name: "陣旗", places: "zhen", price: 400 },
  { id: "qingfeng", name: "青鋒飛劍", places: null, price: 4000, weapon: { kind: "sword", damage: 50 } },
  { id: "huxinjing", name: "護心鏡", places: null, price: 2500, armor: 8, slot: "charm" },
  { id: "dundifu",    name: "遁地符", places: null, price: 400, charm: { neili: 60, recall: true } },
  { id: "huichunfu",  name: "回春符", places: null, price: 200, charm: { neili: 30, heal: 120 } },
  { id: "ningyuandan", name: "凝元丹", places: null, price: 20000 },
  { id: "jiashu",   name: "家書",   places: null, price: 0 },
  { id: "qingcizhen", name: "青瓷枕", places: null, price: 0 },
  { id: "wupen",    name: "烏盆",   places: null, price: 0 },
  { id: "adou", name: "阿斗", places: null, price: 0 },
  { id: "lianhua", name: "蓮花", places: null, price: 0 },
  // rewards of the gen 47-50 errands: 五莊觀's fruit (one smell, three hundred and sixty years) and 黃忠's blade
  { id: "renshenguo", name: "人參果", places: null, price: 0, food: { heal: 400, qi: 400, jing: 200, meal: "lingqi" } },
  { id: "huangzhongdao", name: "黃忠的大刀", places: null, price: 0, weapon: { kind: "blade", damage: 42 }, gives: { attack: 5 } },
  // world generation 51: 登州, 徐寧, 芒碭山, 臨安
  { id: "gangcha", name: "鋼叉", places: null, price: 0, weapon: { kind: "spear", damage: 30 } },
  { id: "yanlingjia", name: "雁翎鎖子甲", places: null, price: 0, armor: 10, gives: { dodge: 5 } },
  { id: "maojiayin", name: "毛家的銀包", places: null, price: 0 },
  { id: "liuxingchui", name: "混世流星銅鎚", places: null, price: 0, charm: { neili: 100, dmg: 140, stun: 1, keep: true } },
  { id: "shentuiwan", name: "伸腿瞪眼丸", places: null, price: 0, food: { heal: 300, qi: 300, cure: "poison" } },
  { id: "nianyuguanyin", name: "碾玉觀音", places: null, price: 20_000 },
  { id: "tanghua", name: "唐寅的美人圖", places: null, price: 15_000 },
  { id: "guxiu", name: "沈瓊枝的顧繡汗巾", places: null, price: 0, armor: 3, slot: "charm" },
  { id: "yuchangjian", name: "魚腸劍", places: null, price: 0, weapon: { kind: "sword", damage: 40 }, gives: { attack: 6 }, leaves: { id: "bleed", chance: 0.15, ticks: 8 } },
  // the great books' episodes (owner 2026-12-22)
  { id: "tengjia", name: "藤甲", places: null, price: 0, armor: 11, gives: { parry: 5 } },
  { id: "jiugulou", name: "溫熱的骷髏", places: null, price: 0, charm: { neili: 60, ward: 12, keep: true }, rafts: true },
  { id: "huojianqiang", name: "火尖槍", places: null, price: 0, weapon: { kind: "spear", damage: 46 } },
  { id: "muniu", name: "木牛", places: null, price: 0 },
  { id: "maidan", name: "麥擔", places: null, price: 0 },
  { id: "gongwenxia", name: "公文匣", places: null, price: 0 },
  { id: "ximao", name: "舊席帽", places: null, price: 0 },
  { id: "yanbao", name: "鹽包", places: null, price: 0 },
  { id: "zhuanghe", name: "舊妝盒", places: null, price: 0 },
  { id: "hanjieyao", name: "韓彰的解藥", places: null, price: 0 },
  { id: "fangzhanlu", name: "仿湛盧劍", places: null, price: 0, weapon: { kind: "sword", damage: 42 }, gives: { attack: 4 } },
  // 《封神演義》, played (owner 2026-12-22)
  { id: "longjin", name: "龍筋", places: null, price: 0, charm: { neili: 60, stun: 3, keep: true } },
  { id: "longxupa", name: "八卦龍鬚帕", places: null, price: 0, charm: { neili: 90, stun: 4, keep: true } },
  { id: "hunyuansan", name: "混元傘", places: null, price: 0, charm: { neili: 90, ward: 20, keep: true } },
  { id: "jindou", name: "混元金斗", places: null, price: 0, charm: { neili: 140, stun: 5, dmg: 120, keep: true } },
  { id: "fulongsuo", name: "縛龍索", places: null, price: 0, charm: { neili: 110, stun: 5, keep: true } },
  { id: "cixiongbian", name: "雌雄雙鞭", places: null, price: 0, charm: { neili: 120, dmg: 200, keep: true } },
  { id: "kunxiansheng", name: "捆仙繩", places: null, price: 0, charm: { neili: 60, stun: 3, keep: true } },
  { id: "zhaoyaojing", name: "照妖鏡", places: null, price: 0, charm: { neili: 100, stun: 3, dmg: 80, keep: true } },
  { id: "zhentianjian", name: "刻字的箭", places: null, price: 0 },
  { id: "yugeng", name: "宋嫂魚羹", places: null, price: 80, food: { qi: 60, jing: 40 } },
  { id: "houerjiu", name: "猴兒酒", places: null, price: 50, food: { qi: 60, jing: 30, meal: "courage" } },
  { id: "ganzi", name: "柑子", places: null, price: 10, food: { qi: 10, jing: 5 } },
  { id: "dashenbian", name: "打神鞭", places: null, price: 0, charm: { neili: 120, dmg: 160, keep: true } },
  // 《封神演義》 法寶: used again and again with 真元 (修士 only)
  { id: "qiankunquan", name: "乾坤圈", places: null, price: 0, charm: { neili: 80, dmg: 120, keep: true } },
  { id: "hutianling", name: "混天綾", places: null, price: 0, charm: { neili: 60, stun: 2, keep: true } },
  { id: "dinghaizhu", name: "定海珠", places: null, price: 0, charm: { neili: 100, stun: 4, keep: true } },
  { id: "gongsunxin", name: "公孫勝的書信", places: null, price: 0 },
  // 《水滸傳》: 景陽岡 的 透瓶香 (出門倒), and the tiger's hide
  { id: "changqiang", name: "長槍", places: null, price: 350, weapon: { kind: "spear", damage: 22 } },
  { id: "toupingxiang", name: "透瓶香", places: null, price: 30, food: { qi: 30, condition: { id: "drunk", ticks: 30 }, meal: "courage" } },
  { id: "hupi",     name: "虎皮",   places: null, price: 800, armor: 6, raw: true },
  // 《柳毅傳》: 洞庭君's gift; worn, the water parts before you
  { id: "kaishuixi", name: "開水犀", places: null, price: 3000, armor: 2, slot: "charm", wading: true },
  { id: "zhangbu",  name: "黑賬簿", places: null, price: 0 },
  // 《山海經·南山經》 招搖之山: 祝餘 (eat it and you are not hungry) and 迷穀 (wear it and you never lose your way)
  { id: "hurou",    name: "九尾狐肉", places: null, price: 120, food: { qi: 30, cure: "poison" } },
  { id: "boyipi",   name: "猼訑皮", places: null, price: 400, armor: 4 },
  { id: "zhuyu",    name: "祝餘",   places: null, price: 80, food: { qi: 50, jing: 20 } },
  { id: "migu",     name: "迷穀",   places: null, price: 200, armor: 1, slot: "charm", steady: true },
  // 應天府 (world generation 17; 《儒林外史》)
  { id: "laomuji",  name: "老母雞", places: null, price: 200 },
  { id: "fupiao",   name: "浮票",   places: null, price: 0 },
  { id: "zhurou",   name: "豬肉",   places: null, price: 30, food: { qi: 25 } },
  { id: "zhuangyuanpao", name: "狀元袍", places: null, price: 3000, armor: 3 },
  { id: "sishu",    name: "四書集註", places: null, price: 250, book: { skill: "literate", max: 50, literate: 10 } },
  // 清平縣 / 祝家莊 (world generation 18)
  { id: "liangcao", name: "糧草", places: null, price: 60, grain: true },
  { id: "xingletu", name: "行樂圖", places: null, price: 0 },
  // 東京校場 / 西城 (world generation 19)
  { id: "gong", name: "長弓", places: null, price: 300 },
  { id: "qin", name: "瑤琴", places: null, price: 0 },
  { id: "yushan", name: "羽扇", places: null, price: 800, armor: 2, slot: "charm", steady: true },
  // 赤壁 (world generation 20)
  { id: "duduji", name: "都督佩劍", places: null, price: 3000, weapon: { kind: "sword", damage: 35 } },
  // 高老莊 / 火焰山 (world generation 21; 《西遊記》)
  { id: "xiuyi", name: "翠蘭的繡衣", places: null, price: 0, armor: 0 },
  { id: "dingpa", name: "九齒釘鈀", places: null, price: 2000, weapon: { kind: "spear", damage: 38 } },
  { id: "jiashan", name: "假芭蕉扇", places: null, price: 0 },
  { id: "bajiaoshan", name: "芭蕉扇", places: null, price: 0, charm: { neili: 100, stun: 4, dmg: 100, keep: true } },
  // 蘭若寺 / 王生宅 / 白虎嶺 (world generation 22)
  { id: "xiaoqiangu", name: "小倩的遺骨", places: null, price: 0 },
  { id: "luochagu", name: "羅剎鬼骨", places: null, price: 0 },
  { id: "taomujian", name: "桃木劍", places: null, price: 500, weapon: { kind: "sword", damage: 18 } },
  { id: "huapi", name: "人皮", places: null, price: 0 },
  // 東海 / 勞山 (world generation 23)
  { id: "hulu", name: "鐵拐李的葫蘆", places: null, price: 0, charm: { neili: 60, heal: 120, keep: true } },
  { id: "daopao", name: "道袍", places: null, price: 400, armor: 3 },
  // 女兒國 / 西湖 (world generation 24)
  { id: "zimuheshui", name: "子母河水", places: null, price: 0, food: { qi: 5, condition: { id: "huaitai", ticks: 600 } } },
  { id: "luotaiquan", name: "落胎泉水", places: null, price: 0, food: { qi: 20, cure: "huaitai" } },
  { id: "tongguanwendie", name: "通關文牒", places: null, price: 0 },
  { id: "yusan", name: "雨傘", places: null, price: 40 },
  { id: "boyu", name: "缽盂", places: null, price: 0 },
  // 襄陽王府 (world generation 25)
  { id: "mengshu", name: "盟書", places: null, price: 0 },
  // 誅仙陣 (world generation 26)
  { id: "zhuxianjian", name: "誅仙劍", places: null, price: 0, weapon: { kind: "sword", damage: 60 }, gives: { attack: 8 } },
  { id: "fantianyin", name: "番天印", places: null, price: 0, charm: { neili: 110, dmg: 150, stun: 2, keep: true } },
  // 長葉林 (world generation 27; 《說唐》)
  { id: "xuanhuafu", name: "宣花斧", places: null, price: 1500, weapon: { kind: "blade", damage: 32 } },
  { id: "shutongjian", name: "熟銅鐧", places: null, price: 1500, weapon: { kind: "blade", damage: 30 } },
  // 嬰寧 / 酆都 / 武當 (world generation 28)
  { id: "meihua", name: "梅花", places: null, price: 0 },
  { id: "jinzhuan", name: "金磚", places: null, price: 0, charm: { neili: 90, dmg: 130, keep: true } },
  { id: "panguanbi", name: "判官筆", places: null, price: 0, charm: { neili: 70, stun: 4, keep: true } },
  { id: "xiuhuazhen", name: "繡花針", places: null, price: 0 },
  // 華陰縣 (world generation 29): crickets for 鬥蟲
  { id: "tugouzi", name: "土狗子", places: null, price: 30, cricket: 15 },
  { id: "qingmatou", name: "青麻頭", places: null, price: 300, cricket: 40 },
  { id: "qingxiangjinchi", name: "青項金翅", places: null, price: 0, cricket: 75 },
  { id: "xiaocuzhi", name: "小促織", places: null, price: 0, cricket: 95 },
  // 《搜神記》 (world generation 31)
  { id: "ganjiangjian", name: "干將劍", places: null, price: 0, weapon: { kind: "sword", damage: 45 }, gives: { attack: 4 }, set: "ganjiang" },
  { id: "mojianjian", name: "莫邪劍", places: null, price: 0, weapon: { kind: "sword", damage: 42 }, gives: { dodge: 4 }, set: "ganjiang" },
  { id: "michao", name: "蜜麨", places: null, price: 20, food: { qi: 15 } },
  // 鏢局 (押鏢, an everyday job)
  { id: "biaohuo", name: "鏢貨", places: null, price: 0 },
  // 瓜洲渡口 (world generation 32)
  { id: "yemingzhu", name: "夜明珠", places: null, price: 20000 },
  // 釣魚 (an everyday pastime)
  { id: "yugan", name: "魚竿", places: null, price: 60, rod: true },
  { id: "liyu", name: "鯉魚", places: null, price: 40, food: { qi: 50, meal: "full" }, catch: { weight: 3, level: 10 } },
  { id: "guiyu", name: "鱖魚", places: null, price: 120, food: { qi: 70, jing: 20, meal: "full" }, catch: { weight: 2, level: 25 } },
  { id: "jinli", name: "金色鯉魚", places: null, price: 3000, catch: { weight: 0.3, level: 50 } },
  { id: "pojiaoxie", name: "破草鞋", places: null, price: 0, catch: { weight: 1, level: 0 } },
  // 滄州 (world generation 33)
  { id: "shishou", name: "石獸", places: null, price: 0 },
  // 皮革 work
  { id: "hupijia", name: "虎皮甲", places: null, price: 2500, armor: 9 },
  // 〈裴航〉 (world generation 35)
  { id: "yuchujiu", name: "玉杵臼", places: null, price: 20000 },
  // 臨安 (world generation 36)
  { id: "youdan", name: "油擔", places: null, price: 0 },
  { id: "xiaomi", name: "裹好的小米袋", places: null, price: 0 },
  { id: "shiliang", name: "十兩銀包", places: null, price: 0 },
  { id: "hanjin", name: "汗巾", places: null, price: 60, armor: 1, slot: "charm" },
  // 洞庭紅 / 鳳臺 (world generation 37)
  { id: "dongtinghong", name: "洞庭紅", places: null, price: 30, food: { qi: 15, jing: 5 } },
  { id: "tuolongke", name: "鼉龍殼", places: null, price: 0 },
  { id: "yuxiao", name: "玉簫", places: null, price: 0 },
  { id: "fengling", name: "鳳翎", places: null, price: 0, charm: { neili: 70, heal: 150, keep: true } },
  // 靈石 (world generation 39): money among 修士, and 真元 for whoever can draw it
  { id: "lingshi", name: "下品靈石", places: null, price: 1000, spirit: 40 },
  { id: "zhongpinlingshi", name: "中品靈石", places: null, price: 100000, spirit: 4000 },
  // world generation 40
  { id: "duanxian", name: "斷弦", places: null, price: 0 },
  { id: "huaguo", name: "園中鮮果", places: null, price: 30, food: { qi: 60, jing: 20, meal: "full" } },
  { id: "qushanduo", name: "驅山鐸", places: null, price: 0, charm: { neili: 90, stun: 3, keep: true } },
  // world generation 41
  { id: "baiheling", name: "白鶴翎", places: null, price: 0, charm: { neili: 60, heal: 120, keep: true } },
  { id: "xiangli", name: "香梨", places: null, price: 200, food: { qi: 40, jing: 20, meal: "full" } },
  // world generation 43
  { id: "jinwan", name: "金丸", places: null, price: 0 },
  // keepsakes of the 身世 stories (2026-12-23)
  { id: "jiuyu", name: "一根舊羽", places: null, price: 0, desc: "羽民國的老人留下的一根長羽，舊了，拿在手裡還是會往上飄。" },
  { id: "jiaozhu", name: "溫的珠子", places: null, price: 0, desc: "一顆小小的珠子，什麼時候摸都是溫的。你知道它是為誰落下來的。" },
  { id: "aolin", name: "鰲甲片", places: null, price: 0, desc: "巴掌大的一片鰲甲，背面有一圈一圈的紋，數了幾次都數不完。" },
  { id: "junzipei", name: "缺角的玉佩", places: null, price: 0, desc: "君子國人佩的玉，缺了一角。同鄉說，圓的給人看，缺的留給自己。" },
  { id: "honghao", name: "一撮紅毛", places: null, price: 0, desc: "火一樣紅的一撮毛，放在桌上，總是自己轉向南方。" },
  { id: "tongkuai", name: "發亮的銅塊", places: null, price: 0, desc: "一小塊古銅，被人握得發亮。握著它，心裡就靜。" },
  { id: "ganmu", name: "甘木葉", places: null, price: 0, desc: "不死樹上的一片葉子，乾了，還是綠的。吃了會怎樣，你不想知道。" },
  { id: "tiexie", name: "一撮鐵屑", places: null, price: 0, desc: "從一根鐵杵上磨下來的鐵屑，包在布裡。很輕，可是你知道它有多重。" },
  { id: "songzi", name: "剩下的松子", places: null, price: 0, desc: "樵夫給的松子，剩了一顆。你還沒想好要種在哪裡。" },
];
