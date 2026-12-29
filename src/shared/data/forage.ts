// 沿路拾野 (owner 2026-12-29: 「讓玩家行」, 「行唔中間可以搵野，因為合成材料現在也很初步，也沒有太大用途」): what grows and lies about in the open country, a common thing and a rare one in each region, three that
// show themselves only at dawn, by night or in the rain, and what is made of them. The rules are in rules/forage.ts. Things made here want what grows in other places, so that a road is worth walking.
import type { ItemDef, Recipe } from "../content.js";

/** region: [the common thing, the rare one]. */
export const REGION_FINDS: Record<string, [string, string]> = {
  zhongyuan: ["mudanpi", "guqian"], hebei: ["chaihu", "zheshi"], qilu: ["aicao", "songzhi"], guanzhong: ["huajiao", "yunmu"], jingchu: ["changpu", "shengxionghuang"],
  jiangnan: ["tongzi", "yecansi"], bashu: ["chuanbei", "shimi"], xiyu: ["shazao", "ruxiang"], beidi: ["shacong", "xuelian"], haibin: ["haiyan", "zhenzhubei"],
};
/** Seen only then. */
export const HOUR_FINDS: { when: "dawn" | "night" | "rain"; item: string }[] = [{ when: "dawn", item: "hualu" }, { when: "night", item: "yeguangtai" }, { when: "rain", item: "yugu" }];

const wild = (id: string, name: string, price: number, desc: string): ItemDef => ({ id, name, places: null, price, desc, wild: true });
export const WILD_ITEMS: ItemDef[] = [
  wild("mudanpi", "牡丹皮", 12, "野牡丹的根皮，帶一點香。採藥的人說，花是給人看的，根是給人用的。"),
  wild("guqian", "古錢", 90, "土裡翻出來的舊錢，字磨得只剩一半。不知道是哪一朝的，也不知道是誰掉的。"),
  wild("chaihu", "柴胡", 12, "北邊山坡上的草根，一折就斷，斷口是黃的。"),
  wild("zheshi", "赭石", 90, "紅得發暗的石頭，在手上一抹就是一道。畫畫的要它，跑江湖的也要它。"),
  wild("aicao", "艾草", 12, "葉子背面是白的。端午掛在門上，平日拿來燻蚊子。"),
  wild("songzhi", "松脂", 90, "老松樹流下來的，黃黃的，裡頭黏著一隻螞蟻。"),
  wild("huajiao", "花椒", 12, "一小把就夠一鍋。採的時候要小心刺。"),
  wild("yunmu", "雲母片", 90, "一層一層揭得開的石頭，對著太陽看，裡面有光。"),
  wild("changpu", "菖蒲", 12, "長在水邊，葉子像劍。"),
  wild("shengxionghuang", "生雄黃", 90, "石頭縫裡的一塊，橙黃色，味道很沖。蛇聞見就繞路。"),
  wild("tongzi", "桐子", 12, "油桐的果子，沉甸甸的。榨了油，船不漏，傘不漏。"),
  wild("yecansi", "野蠶絲", 90, "掛在柞樹上的一團繭。抽出來的絲比家蠶的粗，也比家蠶的韌。"),
  wild("chuanbei", "川貝", 12, "小小一顆，白白的，像沒有睜開的眼睛。"),
  wild("shimi", "石蜜", 90, "崖縫裡的野蜂蜜。採的人先跟蜂說了好一會兒的話。"),
  wild("shazao", "沙棗", 12, "皮上一層銀粉，吃在嘴裡先澀後甜。"),
  wild("ruxiang", "乳香", 90, "樹的眼淚，乾了就成一粒一粒的。點起來，煙是直的。"),
  wild("shacong", "沙蔥", 12, "雪化的地方先冒出來。牛羊見了，走不動路。"),
  wild("xuelian", "雪蓮", 220, "雪線上頭才有。採它的時候，風忽然停了一下。"),
  wild("haiyan", "海鹽", 12, "礁石窪裡曬乾的一層，自己刮，不用交稅。"),
  wild("zhenzhubei", "珍珠貝", 120, "潮水留下的一枚貝，裡頭那一顆不很圓，光倒是很好。"),
  wild("hualu", "花露", 40, "天剛亮的時候，從花瓣上一滴一滴收的。太陽一高就沒有了。"),
  wild("yeguangtai", "夜光苔", 40, "白天是一片灰，夜裡自己會亮。"),
  wild("fenglengshi", "風稜石", 16, "給風沙磨了不知多少年，磨出三道稜。哪一道最利，風就是從哪一面來的。"),
  wild("liulipian", "琉璃片", 120, "薄薄的一小片，對著光看，裡頭還有一點油的顏色。"),
  wild("yugu", "雨菇", 30, "一下雨就冒出來的菌子，傘還沒有張開的最好。"),
];
/** What is made of them. `oil`: rubbed on a weapon (or round the fists), more harm to those of a kind for a while. */
export const WILD_WARES: ItemDef[] = [
  { id: "yugutang", name: "雨菇湯", places: null, price: 90, food: { qi: 90, jing: 30, meal: "full" }, desc: "在野外的火上煮的，鮮得眉毛都要掉下來。" },
  { id: "jiaoyanyu", name: "椒鹽烤魚", places: null, price: 160, food: { qi: 130, jing: 60, meal: "feast" }, desc: "關中的椒，海邊的鹽，河裡的魚。三樣東西走了幾千里，在一堆火上遇見。" },
  { id: "shazaogao", name: "沙棗糕", places: null, price: 60, food: { qi: 50, jing: 50, meal: "full" }, desc: "駱駝隊帶在路上吃的，放一個月也不壞。" },
  { id: "shimicha", name: "石蜜花露茶", places: null, price: 260, food: { jing: 80, meal: "jingxin" }, desc: "蜜是崖上的，水是花上的。喝了，心裡很靜，什麼都記得住。" },
  { id: "chuanbeigao", name: "川貝膏", places: null, price: 300, food: { heal: 120, qi: 80 }, desc: "一勺一勺熬出來的膏，潤得很，內外傷都壓得住。" },
  { id: "xueliandan", name: "雪蓮丹", places: null, price: 1500, food: { heal: 300, qi: 300, jing: 150, meal: "lingqi" }, desc: "揭開蓋子，屋子裡涼了一下。" },
  { id: "pizhangnang", name: "避瘴香囊", places: null, price: 260, armor: 1, slot: "charm", shuns: ["poison"], desc: "艾草、菖蒲縫在一起。戴著它走過瘴氣，像走過一間老藥鋪。" },
  { id: "xionghuangyou", name: "雄黃油", places: null, price: 160, oil: { against: { 妖怪: 25 }, ticks: 150 }, desc: "抹在刃上，黃澄澄的。山裡的東西聞見，先退一步。" },
  { id: "songzhiyou", name: "松脂火油", places: null, price: 160, oil: { against: { 野獸: 30 }, ticks: 150 }, desc: "揮起來帶一溜火星。野獸最怕這個。" },
  { id: "ruxiangyou", name: "乳香油", places: null, price: 200, oil: { against: { 鬼: 40 }, ticks: 150 }, desc: "廟裡的味道。活人聞了安心，不是活人的聞了，不安心。" },
  { id: "zheshifen", name: "赭石麻藥", places: null, price: 160, oil: { against: { 賊: 20, 惡霸: 20 }, ticks: 150 }, desc: "赭石磨粉，調上花椒，沾到就麻。只對付欺負人的人。" },
  { id: "yeguangpei", name: "夜光佩", places: null, price: 500, armor: 2, slot: "charm", glows: true, gives: { dodge: 4 }, desc: "一小瓶會亮的苔。走夜路的時候，先看見石頭的是你。" },
  { id: "yesijia", name: "野絲軟甲", places: null, price: 2200, armor: 9, gives: { dodge: 4 }, desc: "野蠶絲夾著雲母，一層壓一層。拿在手裡沒有重量，刀砍上去卻滑開了。" },
  { id: "fengshizhui", name: "風稜石墜", places: null, price: 480, armor: 2, slot: "charm", gives: { parry: 4 }, grounds: true, desc: "拿在手裡不重，掛在身上，腳就穩了。磨它的風，推不動它。" },
  { id: "shanhepei", name: "山河佩", places: null, price: 4000, armor: 2, slot: "charm", gives: { attack: 4, dodge: 4, parry: 4 }, desc: "中原的錢，關中的石，西域的香，東海的珠，穿在一條江南的絲上。沒有走過這些地方的人，做不出來。" },
];
export const WILD_RECIPES: Recipe[] = [
  { id: "yugutang", inputs: { yugu: 2 }, output: { item: "yugutang", count: 1 }, fire: true },
  { id: "shazaogao", inputs: { shazao: 3 }, output: { item: "shazaogao", count: 1 }, fire: true },
  { id: "jiaoyanyu", inputs: { liyu: 1, huajiao: 1, haiyan: 1 }, output: { item: "jiaoyanyu", count: 1 }, fire: true },
  { id: "shimicha", inputs: { shimi: 1, hualu: 1 }, output: { item: "shimicha", count: 1 }, fire: true },
  { id: "chaihu-jinchuang", inputs: { chaihu: 3, mudanpi: 2 }, output: { item: "jinchuang", count: 1 }, skill: "pharmacy", level: 3 },
  { id: "shacong-shouliang", inputs: { shacong: 3 }, output: { item: "shouliang", count: 1 } },
  { id: "chuanbeigao", inputs: { chuanbei: 3, shimi: 1 }, output: { item: "chuanbeigao", count: 1 }, skill: "pharmacy", level: 12, fire: true },
  { id: "pizhangnang", inputs: { aicao: 3, changpu: 3 }, output: { item: "pizhangnang", count: 1 }, skill: "pharmacy", level: 8 },
  { id: "xionghuangyou", inputs: { shengxionghuang: 1, tongzi: 2 }, output: { item: "xionghuangyou", count: 2 }, skill: "pharmacy", level: 10 },
  { id: "songzhiyou", inputs: { songzhi: 1, tongzi: 2 }, output: { item: "songzhiyou", count: 2 }, skill: "pharmacy", level: 5 },
  { id: "zheshifen", inputs: { zheshi: 1, huajiao: 2 }, output: { item: "zheshifen", count: 2 }, skill: "pharmacy", level: 10 },
  { id: "ruxiangyou", inputs: { ruxiang: 1, tongzi: 1, hualu: 1 }, output: { item: "ruxiangyou", count: 2 }, skill: "pharmacy", level: 18 },
  { id: "yeguangpei", inputs: { yeguangtai: 4, yunmu: 1 }, output: { item: "yeguangpei", count: 1 }, skill: "craft", level: 15 },
  { id: "xueliandan", inputs: { xuelian: 1, hualu: 3, lingzhi: 1 }, output: { item: "xueliandan", count: 1 }, skill: "pharmacy", level: 30 },
  { id: "yesijia", inputs: { yecansi: 8, yunmu: 4 }, output: { item: "yesijia", count: 1 }, skill: "craft", level: 25 },
  { id: "fengshizhui", inputs: { fenglengshi: 5, liulipian: 1 }, output: { item: "fengshizhui", count: 1 }, skill: "craft", level: 8 },
  { id: "shanhepei", inputs: { guqian: 3, yunmu: 2, ruxiang: 2, zhenzhubei: 3, yecansi: 1 }, output: { item: "shanhepei", count: 1 }, skill: "craft", level: 30 },
];
/** The small sights one can rest in (data/wilds.ts): what it is called, and which of its rooms has a roof and a stove. */
export const RESTS: Record<string, { room: string; name: string }> = {
  huangcun: { room: "w", name: "荒村" }, yedian: { room: "g", name: "路邊野店" }, shuiche: { room: "c", name: "水車棚" }, chating: { room: "t", name: "竹裡茶亭" }, shuzhai: { room: "n", name: "獵人樹屋" },
  bingdeng: { room: "i", name: "雪屋" }, fenghuo: { room: "f", name: "烽火臺" }, yanchang: { room: "w", name: "鹽民草棚" }, chuanhai: { room: "s", name: "擱淺的船" }, quanyan: { room: "g", name: "沙泉" },
};
