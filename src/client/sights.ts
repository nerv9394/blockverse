// Which picture stands for a place and for a person. The pictures are painted beforehand (tools/ink, docs/painting.md) and lie in public/ink.
import { asWritten } from "../shared/i18n.js";
import type { NpcDef } from "../shared/npcs.js";
import { PLACES, PEOPLE } from "./ink.js";

export type Sky = "dawn" | "day" | "dusk" | "night";
type Trade = "forge" | "herbs" | "counter" | "books" | "bars" | "kitchen" | "bed";
export interface Scenery { main: Subject; snow?: boolean; pines?: boolean; bamboo?: boolean; willow?: boolean; pagoda?: boolean; blossom?: boolean; red?: boolean; trade?: Trade }
export type Subject = "peak" | "hills" | "sea" | "river" | "lake" | "gate" | "street" | "square" | "hall" | "palace" | "temple" | "forest" | "cave" | "room" | "tavern"
  | "camp" | "village" | "desert" | "bridge" | "garden" | "fire" | "graves" | "road" | "cloud" | "underwater" | "terrace" | "bare" | "tower" | "ferry" | "falls" | "heavengate" | "bottomless" | "fingers" | "ghostgate" | "peach" | "altar" | "angler" | "maple" | "radiance";

export type Picture = (typeof PLACES)[number] | `p-${Who}`;
export type Who = (typeof PEOPLE)[number];

/** Places with a picture of their own (owner 2026-12-24: 「之後不同的特別場地會有特有的畫」): the Chinese name of the room, or 「地方|房間」, and the picture. */
const OWN: Record<string, (typeof PLACES)[number]> = { 聚義廳: "juyi", "赤壁|長江": "chibi", "赤壁|曹營水寨": "chibi", "赤壁|江心": "chibi", "赤壁|南岸": "chibi", "赤壁|江邊碼頭": "chibi",
  斜月三星洞: "lingtai", "靈臺方寸山|洞府外": "lingtai", "靈臺方寸山|山崖": "lingtai",
  "東海之濱|蓬萊閣": "penglai", "五莊觀|人參果園": "renshen", "五丈原|中軍帳": "wuzhang", "隆中|草廬前": "caolu", "隆中|柴門": "caolu", "崑崙山|登天石階": "tianjie", "應天府|號舍": "haoshe", "朝歌|炮烙銅柱": "palace",
  "北海|冰湖": "beihai", "北海|北海邊": "beihai", "北海|雪野": "beihai", "北海|羊圈": "beihai", "北海|氈帳": "beihai", "莫賀延磧|沙河": "moheyan", "莫賀延磧|野馬泉": "moheyan", "莫賀延磧|泉水": "moheyan", "莫賀延磧|第四烽": "moheyan", "桃花溪|溪水盡頭": "tao", "桃花溪|桃花林": "tao", "桃花溪|桃花溪": "tao", "桃花溪|武陵溪口": "tao", "桃花溪|溪邊草地": "tao", "桃花源|良田": "taoyuan", "桃花源|田間小路": "taoyuan", "桃花源|池塘": "taoyuan", "桃花源|豁然開朗處": "taoyuan" };

const PLAIN: Record<Subject, (typeof PLACES)[number][]> = {
  peak: ["shan"], hills: ["hills"], sea: ["sea"], river: ["jiang"], lake: ["lake"], gate: ["gate"], street: ["street"], square: ["square"], hall: ["hall"], palace: ["palace"], temple: ["temple"],
  forest: ["forest"], cave: ["cave"], room: ["room"], tavern: ["tavern"], tower: ["tower"], village: ["village"], terrace: ["terrace"], road: ["road"], bridge: ["bridge"], ferry: ["ferry"], desert: ["desert"],
  graves: ["graves"], camp: ["camp"], garden: ["garden"], fire: ["fire"], cloud: ["heaven"], falls: ["falls"], underwater: ["deep"], altar: ["altar"], heavengate: ["nantian"], fingers: ["fingers"], bottomless: ["abyss"],
  ghostgate: ["ghostgate"], angler: ["angler"], radiance: ["heaven"], maple: ["feng"], peach: ["tao"], bare: ["shan"],
};
const TRADES: Record<Trade, (typeof PLACES)[number]> = { forge: "forge", herbs: "herbs", counter: "counter", books: "books", bars: "bars", kitchen: "tavern", bed: "room" };
/** Out of doors, where snow, bamboo or blossom may take over the picture. */
const OPEN = new Set<Subject>(["peak", "hills", "forest", "road", "village", "garden", "river", "lake", "terrace"]), WRITTEN = new Set<string>(["gate", "square", "hall", "nantian", "ghostgate", "tavern", "herbs", "books", "counter", "juyi", "lingtai"]);

/** The picture of a place, and whether it hangs the other way round: two villages need not be the same village. */
export function pictureOf(name: string, desc: string, place: string, kind: string): { pic: Picture; turned: boolean } {
  const s = sceneryOf(name, desc, place, kind), own = OWN[`${place}|${name}`] ?? OWN[name]; let h = 7; for (const c of place + name) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  const q = (r: RegExp) => r.test(name), pic = own ?? (s.main === "room" && s.trade ? TRADES[s.trade] : s.main === "street" && s.trade ? TRADES[s.trade] : q(/塔/) ? "pagoda" : q(/梅/) && s.main !== "room" ? "mei"
    : OPEN.has(s.main) ? (/雪|冰/.test(name + place) || (s.snow && s.main === "peak") ? "yuan_snow" : q(/桃|杏|李花|花樹/) ? "tao" : q(/竹/) || (s.main === "forest" && s.bamboo) ? "zhulin" : q(/楓/) ? "feng" : s.main === "peak" && s.pagoda && h % 3 === 0 ? "pagoda" : PLAIN[s.main][h % PLAIN[s.main].length]) : PLAIN[s.main][h % PLAIN[s.main].length]);
  return { pic, turned: !WRITTEN.has(pic) && (h >>> 5) % 2 === 1 };
}

/** Who is told by what: read off his Chinese name, tags and looks. The first that fits. No faces are painted; each has the thing he goes with. */
const WHO: [RegExp, Who][] = [
  [/^(老驛卒|牧羊的漢使|柳堤村的里正|堤上的老河工|丞相府老僕)$/, "lao"], [/^精衛$/, "qin"], [/^(夜裡的馬超|光裡的孔宣|單雄信|雉尾將軍|夜裡的老將軍|搜山的草頭神|柏鑑)$/, "jiang"], [/^(鐵塔|推車力士)$/, "ke"], [/^浪上的青青$/, "nv"], [/^山門前的法海$/, "seng"],
  [/^(夢裡的人|白衣老人)$/, "xian"], [/^抱孩子的婦人$/, "mu"], [/^剛進鎮的年輕人$/, "hl1"], [/^守橋的青年$/, "hl2"], [/^藥市裡的漢子$/, "hl3"], [/^黑頭髮的鏢師$/, "hl4"], [/^門檻外的老人$/, "hl5"], [/^種樹的老人$/, "hl6"], [/^石凳上的老人$/, "hl7"],
  [/^(展昭|白玉堂|歐陽春|丁兆蘭|丁兆蕙|丁月華|盧方|韓彰|徐慶|智化|艾虎|沈仲元|沙龍|虬髯客|紅線|聶隱娘|磨勒|燕赤霞|武松|燕青|秦瓊|荊軻|俠|劍客)|俠$/, "xia"],
  [/^(馬強|鄧車|龐昱|華雄|祝彪|周進|牛二|蔣門神|李鬼|西門慶|毛太公|柴桂|趙大|牛魔王|孟獲|方臘|襄陽王)|董超|薛霸|夜叉/, "dao"],
  [/^(林沖|李靖|岳飛|牛皋|王平|夏侯|程咬金|尤俊達|周瑜|魯肅|孫立|張清|晁蓋|姜維|劉備|黃蓋|嚴顏|宗澤|馬謖|周武王|聞仲|郝思文|宋江|盧俊義|關羽|張飛|趙雲|馬超|黃忠|呂布|秦明|呼延|張順|戴宗|蔣平|哪吒)|[將帥]$|元帥|都督$|統領|大王$/, "jiang"],
  [/^(法海|濟公|唐僧)|和尚|僧(人)?$|禪師|方丈|頭陀|長老|羅漢|沙彌|尼$|菩薩|如來|佛|智深/, "seng"], [/大夫|郎中|^(華佗|安道全|孫思邈|董奉|扁鵲)|數藥/, "yi"], [/船夫|艄|渡子|舟子|漁/, "zhou"],
  [/兵$|卒$|[^將]軍$|刀斧手|護衛|侍衛|守衛|禁軍|捕[快頭]|都頭|校尉|衙役|差役|護院|教頭|門衛|武師|鏢師|更夫|兵曹/, "bing"],
  [/^(呂洞賓|鐵拐李|漢鍾離|鍾離|張果老|太白金星|南極|王子喬|蕭史|弄玉|敖丙)|仙(人|翁|女|子)?$|大仙|星君|土地$|山神|龍王|天王|王母|玉帝|帝君|真君|城隍$|判官|河伯|花神/, "xian"],
  [/道士|道長|道人|真人|天師|法師|國師|散人|祖師|天尊|教主|^(姜子牙|申公豹|公孫勝|吳用|諸葛亮|左慈|趙公明|真武|華光)|聖母|娘娘/, "daoshi"], [/鬼$|鬼卒|魂|孟婆|屍/, "gui"],
  [/丫鬟|宮女|宮人|婢|村姑|婦人|鄰居/, "fu"], [/童子|書童|牧童|道童|小孩|孩子|孩兒|小兒|娃/, "tong"], [/車馬行/, "shang"], [/掌櫃|老闆|酒|小二|店|廚|茶寮|茶的|燒餅|包子/, "dian"], [/鐵匠|匠$|工頭/, "gong"],
  [/商|販|當舖|錢莊|貨郎|富翁|員外|屠戶|孫富|武大郎|賣油/, "shang"], [/知縣|縣令|府尹|丞相|太守|尚書|天子|師爺|官$|官員|御史|監$|^(包拯|曹操|比干|蘇護|高廉|督郵|龐吉|張邦昌|唐太宗|況鍾|皇甫端)|王$/, "guan"],
  [/琴|樂和|歌|笛|吹簫|琵琶|說書|說話人|俞伯牙|彈詞/, "yue"], [/丐|乞|叫花/, "gai"], [/書生|秀才|先生$|夫子|舉人|公子|相公|講學|書齋|^(公孫策|范進|王冕|寧采臣|王生|許宣|王子服|唐敖|唐寅|蕭讓|朱武|淳于棼|牛僧孺|杜牧|文若虛|成名|李甲|陳澄)/, "shusheng"],
  [/農|樵|莊稼|獵戶|挑夫|園丁|長工|牧|莊丁|賣梨/, "nong"], [/賊|盜|匪|惡|強人|嘍囉|刺客|殺手|無賴|小妖|精$|怪$|魔|夜行人|小鑽風/, "zei"],
];
export function whoOf(def: NpcDef): Who {
  const n = asWritten("npcs", def), name = n.name, look = n.desc.slice(0, 70), beast = beastOf(name, !!n.beast); if (beast) return beast;
  const by = WHO.find(([r]) => r.test(name))?.[1]; if (by) return by;
  if (/老人|老者|老漢|老|翁|叟|婆|公公/.test(name) || /白髮|白鬍|鬚髮皆白|[六七八九]十(多|來|幾|餘)?歲/.test(look)) return "lao";
  if (n.tags?.includes("官府")) return "guan"; if (n.tags?.includes("修士")) return "daoshi";
  const strong = (n.exp ?? 0) >= 3000 || !!n.master; let h = 7; for (const c of n.id) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  if (n.gender === "female") return strong ? (h % 3 ? "nv" : "xia") : h % 2 ? "fu" : "nv";
  if (strong) return n.tags?.includes("梁山") ? (["dao", "xia", "jiang"] as const)[h % 3] : "dao";
  return "ke";
}
function beastOf(name: string, beast: boolean): Who | "" {
  if (/蛇$|蟒|青蛇精/.test(name)) return "she"; if (/魚|鯉|龜$|老黿|蛟/.test(name)) return "yu"; if (/鶴$/.test(name)) return "xian"; if (/鷹$|鵰$|雕$|鳥$|雀$|鴉$|^大鵬/.test(name)) return "qin"; if (/大蟲|老虎|猛虎|狼|熊$|狐狸|老狐|九尾狐|猿猴|老猴|獼猴/.test(name)) return "shou";
  if (!beast) return ""; return "shou";
}

/** What a place is made of, read off its own (Chinese) name and words and the ground it stands on. */
export function sceneryOf(name: string, desc: string, place: string, kind: string): Scenery {
  const all = name + desc, n = (r: RegExp) => r.test(name), a = (r: RegExp) => r.test(all), s: Scenery = { main: "hills" };
  if (a(/雪|冰/)) s.snow = true; if (a(/松|柏/)) s.pines = true; if (a(/竹/)) s.bamboo = true; if (a(/柳|堤/)) s.willow = true; if (a(/塔/)) s.pagoda = true; if (a(/桃花|梅花|杏花|梨花|花樹|海棠/)) s.blossom = true; if (a(/楓|紅葉/)) s.red = true;
  if (n(/鐵匠|兵器|鑄劍|冶|鍘/)) s.trade = "forge"; else if (n(/藥|丹房|丹舖|醫/)) s.trade = "herbs"; else if (n(/錢莊|當舖|當鋪|兌換|舖|鋪|商店/)) s.trade = "counter"; else if (n(/書|藏經|齋|號舍/)) s.trade = "books"; else if (n(/牢|獄/)) s.trade = "bars"; else if (n(/廚|膳/)) s.trade = "kitchen"; else if (n(/繡房|臥|閨|寢|廂|河房|值房/)) s.trade = "bed";
  const m = ((): Subject => {
    if (n(/南天門|一天門|二天門|三天門/)) return "heavengate"; if (n(/凌雲渡/)) return "bottomless"; if (n(/五行山/)) return "fingers"; if (n(/鬼門關|奈何/)) return "ghostgate"; if (n(/瀑布|水簾/)) return "falls"; if (n(/釣台|釣臺/)) return "angler"; if (n(/雷音寺/)) return "radiance"; if (n(/楓橋/)) return "maple";
    if (n(/蟠桃園|桃園|桃林|瑤池/)) return "peach"; if (n(/封神臺|鹿臺|七星壇|鳳臺|金臺|八卦臺/)) return "altar"; if (n(/草地|草坡/)) return "hills"; if (n(/藏經/)) return "room"; if (n(/牢/)) return "room";
    if (n(/龍宮|水府|水晶宮|海底|水底/)) return "underwater"; if (n(/火焰|火雲|熔|炎/)) return "fire"; if (n(/洞庭/)) return /村|莊|鎮/.test(name) ? "village" : "lake"; if (n(/月洞門/)) return "garden"; if (n(/台山|臺山/)) return "peak"; if (n(/洞|窟|穴|地宮|墓道|密室|地牢/) || kind === "cave") return "cave";
    if (n(/天宮|南天門|靈霄|雲|仙界|瑤池|天界/) && !n(/莊|鎮|村|棧|樓|寺|觀|山|峰/)) return "cloud";
    if (n(/酒|茶|客店|客棧|飯|食|肆|棧$/)) return "tavern"; if (n(/房|室|鋪|舖|店|油坊|繡坊|錢莊|書齋|齋|內院|後堂|廚|帳中|閨|廂|屋裡|牢|艙|窯/)) return "room";
    if (n(/墳|墓|塚|古陵|皇陵|義莊|亂葬/)) return "graves"; if (n(/寺|廟|觀|庵|祠|殿|禪|道場|神壇|壇|佛/)) return n(/殿/) && a(/皇|帝|王|朝|宮/) ? "palace" : "temple"; if (n(/宮|皇|朝堂|金鑾|御/)) return "palace";
    if (n(/橋/)) return "bridge"; if (n(/營|寨|帳|陣|校場|戰場|轅門/)) return "camp"; if (n(/城門|城牆|城樓|關|門$|東門|西門|南門|北門/) || kind === "gate") return "gate"; if (n(/渡口|碼頭|渡$|津$|跳板|棧橋|的船|船$/)) return "ferry";
    if (n(/街|市|巷|集|坊|瓦|石板路/)) return "street"; if (n(/廣場/)) return "square"; if (n(/花園|園|亭|池|圃|苑/)) return n(/亭/) ? "terrace" : "garden"; if (n(/臺|台|樓|閣|頂|崖/) && !n(/村|鎮/)) return n(/樓|閣/) ? "tower" : "terrace";
    if (n(/海|島|洋|礁/)) return "sea"; if (n(/湖|澤|泊|潭|蕩|塘/)) return "lake"; if (n(/河|江|溪|水|渡|灘|岸|津|浦|磯|港|碼頭|船|舟/)) return "river";
    if (n(/沙漠|大漠|戈壁|熱沙|沙丘/)) return "desert"; if (n(/竹|林|森/)) return "forest"; if (n(/峰|嶺|山|崗|岡|坡|谷|石壁|峽|岩|亂石/)) return "peak"; if (n(/堂|廳|府|衙|宅|莊院|正廳|大廳|武館|館/)) return "hall"; if (n(/村|莊|家|寨|田|場|戶|集|鎮/)) return "village"; if (n(/道|路|徑|驛/)) return "road"; if (n(/城外|城郊|郊|野|草/)) return "hills";
    const by: Record<string, Subject> = { mountain: "peak", water: "river", town: "street", hall: "hall", temple: "temple", shop: "room", forest: "forest", square: "square", street: "street", lane: "street", road: "road", outskirts: "road", pass: "peak", woodpath: "forest", riverroad: "river", bridge: "bridge", field: "hills" };
    if (/海/.test(desc)) return "sea"; if (/江|河/.test(desc) && kind === "field") return "river"; return by[kind] ?? "hills"; })();
  s.main = m; if (m === "peak" && /寺|塔/.test(all)) s.pagoda = true; if ((m === "street" || m === "square") && /京|州|安|府|城/.test(place)) s.pagoda = true; if (m === "river" && !s.pines) s.willow = true; if (m === "hall") s.red = /府|衙|王/.test(all); return s;
}
/** How far down each picture the thing lies that one should see: scene.ts brings it to the open part of the page (owner 2026-12-24: 「太低」). */
const FOCUS: Record<string, number> = { shan: 0.38, jiang: 0.5, mei: 0.42, hills: 0.56, sea: 0.62, lake: 0.6, bridge: 0.62, ferry: 0.68, gate: 0.5, street: 0.6, square: 0.58, hall: 0.6, palace: 0.55, temple: 0.57, tower: 0.56,
  pagoda: 0.52, village: 0.62, forest: 0.45, zhulin: 0.5, tao: 0.5, feng: 0.55, road: 0.58, terrace: 0.6, desert: 0.55, graves: 0.66, camp: 0.62, garden: 0.6, fire: 0.55, heaven: 0.5, nantian: 0.45, falls: 0.45, cave: 0.55,
  deep: 0.52, room: 0.44, tavern: 0.44, forge: 0.44, herbs: 0.44, books: 0.45, counter: 0.44, bars: 0.44, altar: 0.55, fingers: 0.48, ghostgate: 0.56, abyss: 0.66, angler: 0.55, yuan_snow: 0.64, juyi: 0.48, chibi: 0.66, lingtai: 0.6, beihai: 0.62, moheyan: 0.72, taoyuan: 0.62 };
export const focusOf = (p: Picture): number => FOCUS[p] ?? (p.startsWith("p-") ? 0.66 : 0.55);
/** The part of a person's picture that must be seen when one speaks with him or fights him: from the top of his head to the ground he stands on. */
const SPAN: Record<string, [number, number]> = { "p-mu": [0.42, 0.88], "p-hl1": [0.45, 0.87], "p-hl2": [0.3, 0.76], "p-hl5": [0.53, 0.94], "p-hl7": [0.5, 0.9], "p-qin": [0.24, 0.56], "p-she": [0.24, 0.8], "p-fu": [0.13, 0.7], "p-yu": [0.42, 0.9], "p-zei": [0.32, 0.72], "p-shou": [0.5, 0.94], "p-lao": [0.55, 0.88], "p-yue": [0.55, 0.88], "p-gai": [0.55, 0.88], "p-zhou": [0.52, 0.9], "p-gong": [0.34, 0.9], "p-tong": [0.5, 0.9] };
/** How far across he stands, where that is not the middle. */
const ACROSS_AT: Record<string, number> = { "p-daoshi": 0.54, "p-dian": 0.45, "p-gai": 0.45, "p-gong": 0.61, "p-guan": 0.46, "p-gui": 0.42, "p-hl1": 0.45, "p-hl3": 0.45, "p-hl4": 0.54, "p-hl6": 0.61, "p-hl7": 0.35, "p-nv": 0.56, "p-she": 0.55, "p-shusheng": 0.43, "p-xia": 0.55, "p-xian": 0.55, "p-zei": 0.54, "p-zhou": 0.45 };
export const acrossOf = (p: Picture): number => ACROSS_AT[p] ?? 0.5;
export const spanOf = (p: Picture): [number, number] => SPAN[p] ?? [0.41, 0.89];

/** Those who have a great picture of their own (tools/ink/greats.py), by the name in Chinese. */
const GREAT: Record<string, string> = { 呂布: "lvbu", 關羽: "guanyu", 張飛: "zhangfei", 趙雲: "zhaoyun", 哪吒: "nezha", 孫悟空: "xingzhe", 萬丈高的悟空: "xingzhe", 秦瓊: "qinqiong", 尉遲恭: "yuchi",
  典韋: "dianwei", 馬超: "machao", 岳飛: "yuefei", 武松: "wusong", 林沖: "linchong", 二郎神: "erlang", 楊戩: "erlang",
  黃忠: "huangzhong", 孫策: "sunce", 太史慈: "taishici", 牛魔王: "niumowang", 白玉堂: "baiyutang",
  張遼: "zhangliao", 楊再興: "yangzaixing", 楊志: "yangzhi", 燕青: "yanqing", 張清: "zhangqing", 紅孩兒: "honghaier",
  白娘子: "baisuzhen", 白素貞: "baisuzhen", 小青: "xiaoqing", 法海: "fahai", 觀音: "guanyin", 黃飛虎: "huangfeihu", 魯智深: "luzhishen",
  呂洞賓: "lvdongbin", 鐵拐李: "tieguaili", 孔宣: "kongxuan", 豬八戒: "bajie", 李逵: "likui", 宋江: "songjiang",
  孫夫人: "sunfuren", 孫尚香: "sunfuren", 趙公明: "zhaogongming", 獨角兕大王: "sidawang", 通天教主: "tongtian", 太上老君: "laojun", 虎力大仙: "huli" };
export const greatOf = (name: string): `h-${string}-m` | undefined => (GREAT[name] ? `h-${GREAT[name]}-m` : undefined);
