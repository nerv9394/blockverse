// Small sights of the open country (world generation 54): a ruined village, a ford, an old grave. One in some of the blocks of WILD_BLOCK cells, by the seed, among those of the region.
// A blank in a grid lets the country show; nobody lives here and nothing is kept from being built over.
import type { WildSight } from "../world.js";

const S = { tile: "stone", room: "s" };
export const WILDS: WildSight[] = [
  { id: "huangcun", in: ["zhongyuan", "hebei", "qilu", "guanzhong"], rows: ["h.h ", ".wbh", "h..."], legend: { h: { tile: "house", room: "h" }, ".": { tile: "lane", room: "g" }, w: { tile: "hut", room: "w" }, b: { tile: "square", room: "b" } },
    rooms: { h: { name: "空屋", desc: "沒有人住的屋子。" }, g: { name: "荒村", desc: "門都開著，灶是冷的。牆上用炭寫著一行字：「往南去了，桂花別等。」" }, w: { name: "塌了一半的屋子", desc: "屋裡有一張小床，床頭掛著一個布老虎。灰落得很勻，很久沒有人碰過。" }, b: { name: "荒村井邊", desc: "井裡還有水。繩子磨斷過，又有人接上了，接的結是新的。" } } },
  { id: "gumu", in: ["zhongyuan", "guanzhong", "hebei", "jingchu"], rows: [" t ", "sts", " g "], legend: { t: { tile: "tree", room: "t" }, s: S, g: { tile: "grass", room: "g" } },
    rooms: { t: { name: "老柏", desc: "墓前的柏樹。" }, s: { name: "殘碑", desc: "倒了的石碑。" }, g: { name: "無名古墓", desc: "碑上的字風吹平了，只剩最後一個「之」字。墓前有一束野花，今天早上的。" } } },
  { id: "yedian", in: ["zhongyuan", "hebei", "qilu", "xiyu", "guanzhong"], rows: ["ff ", "dgf"], legend: { f: { tile: "fence", room: "f" }, d: { tile: "hut", room: "d" }, g: { tile: "lane", room: "g" } },
    rooms: { f: { name: "籬笆", desc: "歪歪的籬笆。" }, d: { name: "路邊野店", desc: "店家不在，酒在桌上，旁邊放了一個碗收錢。碗裡的錢比酒錢多。" }, g: { name: "野店門口", desc: "酒旗曬成了白的，看不出原來寫什麼。拴馬的樁子上，刻著一排一排的道道。" } } },
  { id: "yedu", in: ["jingchu", "jiangnan", "bashu"], rows: ["~p~", "~p~", " r "], legend: { "~": { tile: "water", room: "w" }, p: { tile: "pier", room: "p" }, r: { tile: "reed", room: "r" } },
    rooms: { w: { name: "野水", desc: "水。" }, p: { name: "野渡", desc: "一條空船橫在水邊，沒有人，也沒有槳。它自己轉過頭來，又自己轉回去。" }, r: { name: "渡口蘆葦", desc: "蘆葦裡踩出一條小路，只夠一個人走。" } } },
  { id: "shuiche", in: ["jiangnan", "jingchu"], rows: ["qqq", "qcq", " r "], legend: { q: { tile: "paddy", room: "q" }, c: { tile: "hut", room: "c" }, r: { tile: "lane", room: "r" } },
    rooms: { q: { name: "秧田", desc: "秧苗排得比兵還齊。倒退著插的人說，退一步，田就多一步。" }, c: { name: "水車棚", desc: "水車吱呀吱呀地轉，看水車的老人睡著了。水車停了，他就醒。" }, r: { name: "田埂", desc: "窄窄的田埂。對面來了人，一個要先跳進田裡。" } } },
  { id: "chating", in: ["jiangnan", "bashu", "jingchu"], rows: ["bbb", "btb", " g "], legend: { b: { tile: "bamboo", room: "b" }, t: { tile: "hut", room: "t" }, g: { tile: "lane", room: "g" } },
    rooms: { b: { name: "竹", desc: "竹子。" }, t: { name: "竹裡茶亭", desc: "一把壺，三個杯，水是溫的。柱子上寫著：喝完請替下一位燒上。" }, g: { name: "竹徑", desc: "竹葉落了一層，走上去沒有聲音，走過的人都放輕了腳步。" } } },
  { id: "zhandao", in: ["bashu", "guanzhong"], rows: ["sss", "ppp", "ss "], legend: { s: S, p: { tile: "pier", room: "p" } },
    rooms: { s: { name: "崖壁", desc: "崖壁。" }, p: { name: "古棧道", desc: "木板釘在懸崖上，底下是雲。壁上一個一個的孔，是上一條棧道留下的；再上去，還有一排更舊的。" } } },
  { id: "shuzhai", in: ["bashu"], rows: ["t t", " n ", "t t"], legend: { t: { tile: "tree", room: "t" }, n: { tile: "hut", room: "n" } },
    rooms: { t: { name: "大樹", desc: "一棵大樹。" }, n: { name: "獵人樹屋", desc: "架在樹上的小屋，梯子收在上面。裡頭有人咳了一聲，又裝作沒有人。" } } },
  { id: "shaqiu", in: ["xiyu"], rows: ["d d", " c ", "d d"], legend: { d: { tile: "stone", room: "d" }, c: { tile: "desert", room: "c" } },
    rooms: { d: { name: "土墩", desc: "風吹成的土墩。" }, c: { name: "沙中殘城", desc: "只剩四個牆角。半埋著一塊木牌，寫的是沒有人認得的字，最後畫了一匹駱駝。" } } },
  { id: "tuoling", in: ["xiyu"], rows: ["k"], legend: { k: { tile: "desert", room: "k" } }, rooms: { k: { name: "駝骨", desc: "一副駱駝的骨頭，頭朝著東。脖子上的鈴還在，風大的時候會響一下。" } } },
  { id: "quanyan", in: ["xiyu"], rows: ["tgt", "g~g", "tgt"], legend: { t: { tile: "tree", room: "t" }, g: { tile: "grass", room: "g" }, "~": { tile: "water", room: "w" } },
    rooms: { t: { name: "胡楊", desc: "胡楊。" }, w: { name: "泉眼", desc: "泉水。" }, g: { name: "沙泉", desc: "一汪泉水，月牙的形狀。四面都是沙，沙從來不落進去。喝水的腳印有人的、駱駝的，還有一種認不出來的。" } } },
  { id: "bingdeng", in: ["beidi"], rows: [" s ", "sis"], legend: { s: { tile: "snow", room: "s" }, i: { tile: "hut", room: "i" } },
    rooms: { s: { name: "雪堆", desc: "雪堆得比人高，堆的時候特地留了一條路。" }, i: { name: "雪屋", desc: "雪砌的小屋，裡頭比外頭暖。地上一圈火灰，有人用樹枝在旁邊畫了一座有城牆的城。" } } },
  { id: "bingzhong", in: ["beidi"], rows: ["w"], legend: { w: { tile: "snow", room: "w" } }, rooms: { w: { name: "狼跡", desc: "一行狼的腳印，走著走著，旁邊多了一行人的。再走，只剩一行，很深。" } } },
  { id: "fenghuo", in: ["beidi", "guanzhong", "hebei", "xiyu"], rows: ["bbb", "bfb", " g "], legend: { b: { tile: "brick", room: "b" }, f: { tile: "floor", room: "f" }, g: { tile: "dirt", room: "g" } },
    rooms: { b: { name: "臺基", desc: "夯土的臺基。" }, f: { name: "烽火臺", desc: "柴是乾的，火石就放在手邊。牆上刻著守臺人的名字，一個接一個，最後一個後面空著。" }, g: { name: "臺下", desc: "抬頭看得見臺上，臺上看得見下一座臺。" } } },
  { id: "yanchang", in: ["haibin", "qilu"], rows: ["ggg", "gwg"], legend: { g: { tile: "sand", room: "g" }, w: { tile: "hut", room: "w" } },
    rooms: { g: { name: "鹽灘", desc: "曬了一半的鹽，像薄薄的雪。赤腳走過的人，腳底的裂口都知道。" }, w: { name: "鹽民草棚", desc: "一口鍋，煮的是海。鍋底那一層白的，要交出去九成。" } } },
  { id: "chuanhai", in: ["haibin"], rows: ["ss", "ps"], legend: { s: { tile: "sand", room: "s" }, p: { tile: "planks", room: "p" } },
    rooms: { p: { name: "破船", desc: "船板。" }, s: { name: "擱淺的船", desc: "半條船埋在沙裡，桅杆還指著海。船頭畫的眼睛，有人每年來補一次漆。" } } },
  { id: "tudi", in: ["zhongyuan", "jingchu", "jiangnan", "qilu", "bashu"], rows: ["t", "g"], legend: { t: { tile: "tree", room: "t" }, g: { tile: "grass", room: "g" } },
    rooms: { t: { name: "神樹", desc: "樹。" }, g: { name: "樹下土地", desc: "老樹底下一座膝蓋高的土地廟，兩個神像挨著坐。前面的供品是半塊餅，咬過的那一半朝外。" } } },
  { id: "daocao", in: ["zhongyuan", "hebei", "qilu", "jiangnan"], rows: ["fff", "fmf", "fff"], legend: { f: { tile: "field", room: "f" }, m: { tile: "field", room: "m" } },
    rooms: { f: { name: "麥地", desc: "麥子齊腰高，風一過，整塊地都翻了個身。" }, m: { name: "稻草人", desc: "稻草人戴著一頂不錯的帽子。麻雀停在它肩上，像在跟它說別的麻雀的壞話。" } } },
];

/** The seam near the first town (generation 55): the smith's first errand asks for iron, and in some worlds the nearest lay ninety steps off (newcomer's walk 2026-12-25). One in every world. */
export const LODE: WildSight = { id: "lode", in: [], rows: ["soos", "o..o"], legend: { s: S, o: { tile: "ore", room: "o" }, ".": { tile: "dirt", room: "g" } },
  rooms: { s: { name: "山壁", desc: "山壁。" }, o: { name: "鐵礦脈", desc: "石頭裡透著暗紅色。" }, g: { name: "舊礦坑口", desc: "地上散著敲碎的石頭，紅得像生了鏽。坑口插著一把斷了柄的鎬子，上面刻著「張」字。" } } };
