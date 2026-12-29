// Hand-made places laid over the seed world (towns now; sect grounds and other sites later).
// A place shows in worlds whose generation is between `since` and `until`: changing what a world of some
// generation contains needs a new generation (CURRENT_GEN in world.ts), so old worlds stay the same.
import { BOOK_PLACES } from "./books.js";
import { PLANK_PLACES } from "./planks.js";
import { DRIFT_PLACES } from "./drifts.js";
import { EPISODE_PLACES } from "./episodes.js";
import { FLOOD_PLACES } from "./flood.js";
import { LETTER_PLACES } from "./letters.js";
import { growTowns } from "./towns.js";
import type { PlaceDef, RoadStyle, RoomText } from "../places.js";

const QINGSHI_ROOMS: Record<string, RoomText> = {
  square: {
    name: "青石鎮廣場",
    desc: "鎮中心的廣場鋪滿青石板，中間有棵老榕樹，樹上掛著一個木箱。四條大街由這裡通向東南西北四個城門，來往的行人、挑擔的小販絡繹不絕。",
  },
  inn: {
    name: "悅來客店",
    desc: "客店裡擺著幾張八仙桌，櫃檯後面的掌櫃正撥著算盤。樓梯通往二樓的客房，出門在外的人多半在這裡歇腳。",
  },
  bank: {
    name: "通寶錢莊",
    desc: "錢莊門面不大，但櫃檯用厚厚的鐵木造成，後面的夥計一邊點銀兩一邊打量著你。",
  },
  store: {
    name: "雜貨鋪",
    desc: "鋪頭貨架上擺滿日用雜物：繩索、火摺子、乾糧、竹籃，總之樣樣都有一點。",
  },
  smithy: {
    name: "鐵匠鋪",
    desc: "爐火燒得正旺，鐵匠赤著膊揮動鐵鎚，火星四濺，叮噹聲響個不停。牆上掛著幾把新打的鋤頭和斧頭。",
  },
  wuguan: {
    name: "青石武館",
    desc: "武館前院是一片黃泥練武場，木人樁、石鎖、兵器架排得整整齊齊，幾個年輕人赤著膊在那裡紮馬步，喊聲震天。",
  },
  teahouse: {
    name: "清風茶館",
    desc: "茶館裡擺滿方桌，茶客喝著茶、嗑著瓜子。正中有張高桌，是說書先生說書的地方；角落那幾張桌子多半坐著帶刀的江湖人。",
  },
  temple: {
    name: "城隍廟",
    desc: "廟裡香火不算旺，城隍爺的泥像漆色都剝落了。供桌前擺著幾個蒲團，牆角堆著些稻草，似乎有人在這裡借宿。",
  },
  lane: { name: "小巷", desc: "兩邊都是民居的外牆，小巷窄窄的，晾衣竹竿在頭頂伸來伸去。" },
  citywall: { name: "城牆", desc: "高大的青磚城牆。" },
  house: { name: "民居", desc: "一間普通民居。" },
  gate_n: { name: "青石鎮北門", desc: "厚重的木門敞開著，守門的兵丁懶洋洋地靠在牆上。出了北門就是荒野，要小心。" },
  gate_s: { name: "青石鎮南門", desc: "厚重的木門敞開著，守門的兵丁懶洋洋地靠在牆上。出了南門就是荒野，要小心。" },
  gate_w: { name: "青石鎮西門", desc: "厚重的木門敞開著，守門的兵丁懶洋洋地靠在牆上。出了西門就是荒野，要小心。" },
  gate_e: { name: "青石鎮東門", desc: "厚重的木門敞開著，守門的兵丁懶洋洋地靠在牆上。出了東門就是荒野，要小心。" },
  street_n: { name: "北大街", desc: "一條青石板大街，兩旁開滿店舖，人來人往。向南北兩頭望，一邊是廣場，一邊是城門。" },
  street_s: { name: "南大街", desc: "一條青石板大街，兩旁開滿店舖，人來人往。向南北兩頭望，一邊是廣場，一邊是城門。" },
  street_w: { name: "西大街", desc: "一條青石板大街，兩旁開滿店舖，人來人往。向東西兩頭望，一邊是廣場，一邊是城門。" },
  street_e: { name: "東大街", desc: "一條青石板大街，兩旁開滿店舖，人來人往。向東西兩頭望，一邊是廣場，一邊是城門。" },
  roadside: { name: "廣場邊", desc: "廣場邊緣擺了幾攤小吃，香氣撲鼻。" },
};

const QINGSHI_LEGEND: PlaceDef["legend"] = {
  "#": { tile: "citywall" }, h: { tile: "house" }, ".": { tile: "lane" }, S: { tile: "square" },
  I: { tile: "inn" }, K: { tile: "bank" }, G: { tile: "store" }, B: { tile: "smithy" },
  W: { tile: "wuguan" }, T: { tile: "teahouse" }, M: { tile: "temple" },
  "^": { tile: "gate", room: "gate_n" }, v: { tile: "gate", room: "gate_s" },
  "<": { tile: "gate", room: "gate_w" }, ">": { tile: "gate", room: "gate_e" },
  "1": { tile: "road", room: "street_n" }, "2": { tile: "road", room: "street_s" },
  "3": { tile: "road", room: "street_w" }, "4": { tile: "road", room: "street_e" },
  r: { tile: "road", room: "roadside" },
};

const QINGSHI_ROOMS_6: Record<string, RoomText> = {
  ...QINGSHI_ROOMS,
  square: { name: QINGSHI_ROOMS.square.name, desc: QINGSHI_ROOMS.square.desc, board: true },
  herbshop: { name: "回春堂藥舖", desc: "藥舖裡飄著陣陣藥香，整面牆都是一小格一小格的藥櫃，櫃面擺著秤和搗藥的銅臼。" },
  pawnshop: { name: "通濟當舖", desc: "高高的櫃檯後面坐著朝奉，檯面上有個小窗口。身後的架子上擺滿別人當下的衣褲兵器、古玩雜物。" },
};

const QINGSHI_GATES: PlaceDef["gates"] = { n: { x: 0, y: -5 }, s: { x: 0, y: 5 }, w: { x: -7, y: 0 }, e: { x: 7, y: 0 } };

export const PLACES: PlaceDef[] = [
  // 青石鎮 from world generation 3 (v0.5): 武館 (W), 茶館 (T) and 城隍廟 (M) off the side lanes.
  {
    id: "qingshi", name: "青石鎮", kind: "town", since: 3, until: 5, start: true,
    origin: { x: 0, y: 0 }, spawn: { x: 0, y: 0 }, respawn: "temple",
    rows: [
      "#######^#######",
      "#hhhhh.1.hhhhh#",
      "#hhhhI.1.Khhhh#",
      "#hhhhh.1.hhhTh#",
      "#.....rrr.....#",
      "<33333rSr44444>",
      "#.....rrr.....#",
      "#hWhhh.2.hhhMh#",
      "#hhhhG.2.Bhhhh#",
      "#hhhhh.2.hhhhh#",
      "#######v#######",
    ],
    legend: QINGSHI_LEGEND, rooms: QINGSHI_ROOMS, gates: QINGSHI_GATES,
  },
];

// 青石鎮 from world generation 6: adds 回春堂藥舖 (Y) and 通濟當舖 (P), and the 告示板 on the square.
PLACES.push({
  ...PLACES.find((p) => p.id === "qingshi")!, id: "qingshi-6", since: 6, until: undefined,
  rows: [
    "#######^#######",
    "#hhhhh.1.hhhhh#",
    "#hhhhI.1.Khhhh#",
    "#hYhPh.1.hhhTh#",
    "#.....rrr.....#",
    "<33333rSr44444>",
    "#.....rrr.....#",
    "#hWhhh.2.hhhMh#",
    "#hhhhG.2.Bhhhh#",
    "#hhhhh.2.hhhhh#",
    "#######v#######",
  ],
  legend: { ...QINGSHI_LEGEND, Y: { tile: "herbshop" }, P: { tile: "pawnshop" } },
  rooms: QINGSHI_ROOMS_6,
});

// ---------- world generation 4: the road east, 茉花村 and 陷空島 (《三俠五義》) ----------

PLACES.push(
  // 茉花村: home of the 雙俠 丁兆蘭 and 丁兆蕙, by the water; the 渡口 at its north leads over the reeds
  {
    id: "mohuacun", name: "茉花村", kind: "sect", since: 4, until: 4,
    origin: { x: 36, y: 0 }, spawn: { x: -5, y: 0 },
    rows: [
      "~~~~~j~~~~~",
      "#hhhh:hhhh#",
      "#hhFh:hGhh#",
      "#hh.....hh#",
      "<...:::...#",
      "#hh.....hh#",
      "#hhhh:hhhh#",
      "#hhhhDhhhh#",
      "###########",
    ],
    legend: {
      "~": { tile: "water", room: "lake" }, j: { tile: "pier", room: "mh_ferry" }, "#": { tile: "fence" },
      h: { tile: "house" }, ".": { tile: "lane", room: "mh_lane" }, ":": { tile: "road", room: "mh_square" },
      "<": { tile: "gate", room: "mh_gate" }, F: { tile: "hut", room: "mh_fisher" }, G: { tile: "hut", room: "mh_tea" },
      D: { tile: "hall", room: "mh_hall" },
    },
    rooms: {
      lake: { name: "湖水", desc: "茫茫湖水。" },
      fence: { name: "籬笆", desc: "竹枝紮成的籬笆。" },
      house: { name: "村屋", desc: "一間村屋。" },
      mh_gate: { name: "茉花村口", desc: "村口有棵大柳樹，樹下立著一塊石碑，刻著「茉花村」三個字。村裡傳來雞啼狗吠，還有陣陣魚腥味。" },
      mh_lane: { name: "村中小路", desc: "泥路兩旁種滿茉莉花，花香混著湖邊吹來的水氣。" },
      mh_square: { name: "曬網場", desc: "一片空地上晾滿魚網，幾個村童在網下鑽來鑽去。北邊通往渡口，南邊就是丁家莊。" },
      mh_fisher: { name: "漁家", desc: "屋簷下掛著一串串曬乾的魚，門口幾個竹簍裡還有鮮魚在跳。" },
      mh_tea: { name: "茶寮", desc: "幾張竹桌竹凳，一個大銅壺在爐上燒著水，過路的人都在這裡歇腳喝杯茶。" },
      mh_hall: { name: "丁家莊大廳", desc: "大廳寬敞明亮，正中掛著一幅水墨蘆花圖，兩邊兵器架上插滿刀劍。丁家世代住在松江茉花村，兩位莊主人稱雙俠。" },
      mh_ferry: { name: "渡口", desc: "一條木棧橋伸出湖面，向北穿過一大片蘆葦蕩。聽說橋的盡頭就是陷空島，五鼠的地方。" },
    },
  },
  // 陷空島 盧家莊: the 五鼠 (盧方, 韓彰, 徐慶, 蔣平, 白玉堂)
  {
    id: "xiankongdao", name: "陷空島", kind: "sect", since: 4, until: 4,
    origin: { x: 36, y: -20 }, spawn: { x: 0, y: 4 },
    rows: [
      "~~~~~~~~~~~",
      "~hhhhLhhhh~",
      "~hBh.:.hTh~",
      "~h...:...h~",
      "~hJ..S..Kh~",
      "~h...:...h~",
      "~hhhh:hhhh~",
      "~~~~~:~~~~~",
      "~~~~~p~~~~~",
    ],
    legend: {
      "~": { tile: "water", room: "lake" }, h: { tile: "house" }, ".": { tile: "lane", room: "xk_garden" },
      ":": { tile: "road", room: "xk_path" }, p: { tile: "pier", room: "xk_pier" }, S: { tile: "road", room: "xk_yard" },
      L: { tile: "hall", room: "xk_hall" }, B: { tile: "hut", room: "xk_bai" }, T: { tile: "cave", room: "xk_cave" },
      J: { tile: "hut", room: "xk_jetty" }, K: { tile: "cave", room: "xk_tunnel" },
    },
    rooms: {
      lake: { name: "湖水", desc: "茫茫湖水。" },
      house: { name: "莊院", desc: "盧家莊的高牆。" },
      xk_pier: { name: "陷空島碼頭", desc: "木橋在這裡上岸。岸邊泊著幾艘小船，一條石板路向北通進盧家莊。" },
      xk_path: { name: "石板路", desc: "石板路兩旁種滿竹子，竹林後面隱約可見高高的莊牆。" },
      xk_garden: { name: "莊園", desc: "園裡的假山水池佈置得很精巧，不過要小心：聽說盧家莊四周佈滿機關。" },
      xk_yard: { name: "練武場", desc: "一片沙地練武場，四周擺著石鎖、梅花樁，地上有幾個很深的腳印。" },
      xk_hall: { name: "盧家莊正廳", desc: "正廳上高懸一塊匾，寫著「聚義」兩個大字。五張交椅一字排開，是陷空島五位義士議事的地方。" },
      xk_bai: { name: "錦毛小築", desc: "一間雅緻的小屋，窗前掛著一把古劍，桌上擺著文房四寶。主人似乎文武雙全，又極為講究。" },
      xk_cave: { name: "通天窟", desc: "一個陰森森的石洞，洞口窄、裡面寬，抬頭只見一線天光。聽說南俠展昭也曾被困在這裡。" },
      xk_jetty: { name: "水寨", desc: "一間臨水的竹屋，牆上掛滿魚叉和水靠，地板下就是湖水，水聲咚咚。" },
      xk_tunnel: { name: "地道口", desc: "一個斜斜向下的地洞，洞壁有新鮮的鋤痕，不知道通往哪裡。" },
    },
  },
);

// ---------- world generation 5: sect grounds stand where the seed puts them ----------
// Towns stay fixed; each sect keeps its layout but moves with the seed, and a 官道 (with bridges over water)
// is laid from 青石鎮's nearest gate to its entrance.

export const ROAD_STYLE: RoadStyle = {
  tile: "road",
  room: { name: "官道", desc: "一條黃泥官道，兩旁是田野和疏林，車轍深深，一頭通往青石鎮，另一頭通往遠方。" },
  bridgeTile: "pier",
  bridgeRoom: { name: "木橋", desc: "一條窄窄的木橋橫跨水面，橋板在腳下吱吱作響。" },
  overTiles: ["water"],
};

const MOHUA4 = PLACES.find((p) => p.id === "mohuacun")!;
const XIANKONG4 = PLACES.find((p) => p.id === "xiankongdao")!;

PLACES.push(
  {
    ...MOHUA4, id: "mohuacun-5", since: 5, until: undefined,
    scatter: { minDist: 22, maxDist: 42 }, entrance: { x: -5, y: 0, facing: "w" },
    rooms: {
      ...MOHUA4.rooms,
      mh_ferry: { name: "渡口", desc: "一條木棧橋伸出湖面，泊著幾艘小艇。船家說陷空島在很遠的另一邊，要先走官道才到得了。" },
    },
  },
  {
    // 陷空島 with its plank walk over the 蘆葦蕩 (rows below the island), moved as one
    ...XIANKONG4, id: "xiankongdao-5", since: 5, until: undefined,
    scatter: { minDist: 30, maxDist: 55 }, entrance: { x: 0, y: 7, facing: "s" },
    rows: [...XIANKONG4.rows, "~~~~~q~~~~~", "~~~~~q~~~~~", "~~~~~q~~~~~", "~~~~~q~~~~~", "~~~~~q~~~~~", "~~~~~q~~~~~"],
    legend: { ...XIANKONG4.legend, q: { tile: "pier", room: "plank" } },
    rooms: {
      ...XIANKONG4.rooms,
      plank: { name: "蘆葦蕩", desc: "窄窄的木板橋在一人多高的蘆葦中間穿過，四周只聽到風吹蘆葦的沙沙聲，很容易迷路。北邊就是陷空島。" },
    },
  },
);

// ---------- world generation 7: 臥虎溝 (《三俠五義》: 鐵面金剛 沙龍's valley, where 智化 and 艾虎 gather) ----------
PLACES.push({
  id: "wohugou", name: "臥虎溝", kind: "sect", since: 7,
  origin: { x: -40, y: 20 }, spawn: { x: 0, y: 4 },
  scatter: { minDist: 26, maxDist: 50 }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "sssssssssss",
    "stthhLhhtts",
    "st.......ts",
    "st.Z...Y.ts",
    "sC...:...ts",
    "sttt.:.ttts",
    "sssst:tssss",
    "sssst:tssss",
    "sssss<sssss",
  ],
  legend: {
    s: { tile: "stone", room: "wh_cliff" }, t: { tile: "tree", room: "wh_wood" }, h: { tile: "house", room: "wh_house" },
    ".": { tile: "lane", room: "wh_yard" }, ":": { tile: "road", room: "wh_road" }, "<": { tile: "gate", room: "wh_gate" },
    L: { tile: "hall", room: "wh_hall" }, Z: { tile: "hut", room: "wh_zhi" }, Y: { tile: "hut", room: "wh_tower" },
    C: { tile: "cave", room: "wh_cave" },
  },
  rooms: {
    wh_cliff: { name: "山壁", desc: "陡峭的山壁。" },
    wh_wood: { name: "樹林", desc: "密密的松林。" },
    wh_house: { name: "莊院", desc: "沙家莊的院牆。" },
    wh_gate: { name: "臥虎溝口", desc: "兩邊山壁夾著一條窄窄的溝口，好像一頭臥著的老虎張開了口。石壁上刻著「臥虎溝」三個大字，筆力雄渾。" },
    wh_road: { name: "溝中大路", desc: "一條石子路沿著山溝往裡走，兩旁松樹高聳，山風吹過，松濤陣陣。" },
    wh_yard: { name: "山溝空地", desc: "山溝裡一片平坦的空地，地上散落著獵叉、弓箭和曬乾的獸皮，遠處傳來幾聲犬吠。" },
    wh_hall: { name: "沙家大廳", desc: "大廳全用松木搭成，粗獷結實。正中一張虎皮交椅，牆上掛著一對鐵鞭。臥虎溝的主人沙龍，人稱鐵面金剛。" },
    wh_zhi: { name: "竹舍", desc: "一間小小的竹舍，桌上攤著幾張畫得密密麻麻的圖，牆角堆著各式各樣的衣帽，好像隨時要扮成別人似的。" },
    wh_tower: { name: "繡樓", desc: "一座小樓，窗台上擺著幾盆山花，牆上卻掛著兩把彈弓和一袋石子。沙家兩位小姐都練得一手好彈弓。" },
    wh_cave: { name: "山洞", desc: "山壁上一個幽深的洞穴，洞口有新鮮的腳印，裡面黑漆漆的，隱約有水滴聲。" },
  },
});

// ---------- world generation 8: 霸王莊 (《三俠五義》: the bully 馬強's manor, brought down by 北俠, 智化 and 艾虎) ----------
PLACES.push({
  id: "bawangzhuang", name: "霸王莊", kind: "scene", since: 8,
  origin: { x: 40, y: 30 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 24, maxDist: 48 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#########",
    "#hhSKhhh#",
    "#h..:..h#",
    "#hD.:.Gh#",
    "#h..:..h#",
    "#hh.:.hh#",
    "####<####",
  ],
  legend: {
    "#": { tile: "citywall", room: "bw_wall" }, h: { tile: "house", room: "bw_house" }, ".": { tile: "lane", room: "bw_yard" },
    ":": { tile: "road", room: "bw_path" }, "<": { tile: "gate", room: "bw_gate" }, S: { tile: "hut", room: "bw_study" },
    K: { tile: "hall", room: "bw_hall" }, D: { tile: "hut", room: "bw_guard" }, G: { tile: "hut", room: "bw_kitchen" },
  },
  rooms: {
    bw_wall: { name: "高牆", desc: "又高又厚的磚牆，牆頭插滿碎瓷片。" },
    bw_house: { name: "莊院", desc: "霸王莊的房舍。" },
    bw_gate: { name: "霸王莊門口", desc: "兩扇朱漆大門，門口蹲著一對石獅子，門楣上掛著「霸王莊」的金字匾。幾個家丁抱著手站在那裡，眼睛直往路人身上打量。附近的百姓遠遠就繞路走。" },
    bw_path: { name: "甬道", desc: "青磚甬道直通正廳，兩旁種著名貴的花木，一看就知道花了不少錢。" },
    bw_yard: { name: "院子", desc: "院子很大，牆角拴著幾條惡犬，一見生人就狂吠。" },
    bw_hall: { name: "霸王莊正廳", desc: "廳裡金碧輝煌，擺設俗不可耐。正中一張太師椅上鋪著錦緞，霸王莊的莊主馬強就坐在這裡發號施令。" },
    bw_study: { name: "書房", desc: "說是書房，架上的書卻一本也沒翻過，灰塵積得厚厚的。書案的抽屜都上了鎖，床底下好像塞著什麼東西。",
      finds: { item: "zhangbu", text: "你趴在地上，從床底下拖出一個小木匣，打開一看：是一本黑賬簿，上面密密麻麻記著馬強強搶民田、私設公堂的勾當！" } },
    bw_guard: { name: "家丁房", desc: "一間又髒又亂的屋子，地上滿是酒罈和骰子。" },
    bw_kitchen: { name: "廚房", desc: "灶上燉著一大鍋肉，香氣四溢。廚子說莊主天天大魚大肉，佃戶卻餓得吃樹皮。" },
  },
});

// ---------- world generation 9: 洞庭湖畔 (李朝威《柳毅傳》: the 社橘 on the lake shore, the dragon's daughter herding 雨工) ----------
PLACES.push({
  id: "dongting", blank: { quest: "dt-6", hidden: true }, name: "洞庭湖畔", kind: "scene", since: 9,
  origin: { x: 30, y: -40 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 30, maxDist: 56 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~~~~~~~",
    "~~~~~~~~~",
    "~~~~~~~~~",
    "ggggOgggg",
    "gg..:.Fgg",
    "gggg:gggg",
    "gggg:gggg",
  ],
  legend: {
    "~": { tile: "water", room: "dt_lake" }, g: { tile: "grass", room: "dt_shore" }, ".": { tile: "lane", room: "dt_path" },
    ":": { tile: "road", room: "dt_road" }, O: { tile: "grass", room: "dt_orange" }, F: { tile: "grass", room: "dt_field" },
  },
  rooms: {
    dt_lake: { name: "洞庭湖", desc: "湖水浩浩蕩蕩，一眼望不到邊。湖面上霧氣迷濛，偶爾有魚躍出水面。傳說湖底住著龍君。" },
    dt_shore: { name: "湖邊草地", desc: "湖邊長滿了青草，水鳥在淺灘上踱步，風裡帶著水氣。" },
    dt_path: { name: "湖邊小徑", desc: "一條沿著湖岸彎彎曲曲的小路，路邊的蘆花在風裡搖。" },
    dt_road: { name: "往洞庭的路", desc: "一條土路通到湖邊，路上很少有人走。" },
    dt_orange: { name: "社橘", desc: "湖的南岸有一棵老大的橘樹，樹幹要幾個人才合抱得過來，枝葉濃密，鄉人叫它「社橘」，逢年過節都來這裡祭拜。樹下的泥土踩得很結實，好像常有人在這裡站著。" },
    dt_field: { name: "路旁草坡", desc: "路旁一片青青的草坡，幾隻羊在吃草。那些羊樣子很奇怪，昂首闊步，吃草喝水都和尋常的羊不同。" },
  },
});

// ---------- world generation 10: 景陽岡 (《水滸傳》 第二十三回: 武松打虎) ----------
PLACES.push({
  id: "jingyanggang", name: "景陽岡", kind: "scene", since: 10,
  origin: { x: -30, y: -40 }, spawn: { x: 0, y: 4 },
  scatter: { minDist: 22, maxDist: 44 }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "ttttttttt",
    "tt..R..tt",
    "tt.....tt",
    "ttt.:.ttt",
    "ttt.:.ttt",
    "gggN:Wggg",
    "gggg:gggg",
    "gggg:gggg",
    "gggg:gggg",
  ],
  legend: {
    t: { tile: "tree", room: "jy_wood" }, ".": { tile: "lane", room: "jy_slope" }, R: { tile: "grass", room: "jy_ridge" },
    ":": { tile: "road", room: "jy_road" }, N: { tile: "lane", room: "jy_notice" }, W: { tile: "hut", room: "jy_inn" }, g: { tile: "grass", room: "jy_field" },
  },
  rooms: {
    jy_wood: { name: "亂樹林", desc: "密密的雜樹林。" },
    jy_field: { name: "岡下田野", desc: "岡下一片田野，遠處有幾戶人家。" },
    jy_road: { name: "上岡的路", desc: "一條土路彎彎曲曲地往岡上去，路邊的樹越來越密。" },
    jy_slope: { name: "亂樹林中", desc: "樹林裡亂石嶙峋，枯葉積得厚厚的，四周靜得出奇，偶爾一陣風過，吹得枝葉嘩嘩作響。" },
    jy_ridge: { name: "景陽岡上", desc: "岡頂一塊光撻撻的大青石，四周都是亂樹。石頭旁邊的草被壓倒了一大片，地上散著些骨頭，叫人心裡發毛。" },
    jy_notice: { name: "山神廟前", desc: "路邊一座破敗的山神廟，廟門上貼著一張官府的印信榜文：「景陽岡上新有一隻大蟲，傷害人命。過往客商，可於巳、午、未三個時辰結夥成隊過岡，其餘時分，不許過岡。」" },
    jy_inn: { name: "三碗不過岡", desc: "岡下一家小酒店，門前挑著一面招旗，上頭寫著五個字：「三碗不過岡」。店裡的酒叫「透瓶香」，又叫「出門倒」，入口綿甜，後勁卻大。" },
  },
});

// ---------- world generation 10: 靈臺方寸山 斜月三星洞 (《西遊記》 第一、二回: 美猴王求道) ----------
PLACES.push({
  id: "fangcunshan", misty: true, name: "靈臺方寸山", kind: "scene", since: 10,
  origin: { x: 50, y: -50 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 40, maxDist: 70 }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "sssssssss",
    "ss..K..ss",
    "ss.sLs.ss",
    "ss.sDs.ss",
    "ss.....ss",
    "ssss:ssss",
    "tttt:tttt",
    "tttgWgttt",
    "tttt:tttt",
  ],
  legend: {
    s: { tile: "stone", room: "fc_cliff" }, ".": { tile: "lane", room: "fc_path" }, K: { tile: "hut", room: "fc_back" },
    L: { tile: "hall", room: "fc_hall" }, D: { tile: "gate", room: "fc_door" }, ":": { tile: "road", room: "fc_trail" },
    t: { tile: "tree", room: "fc_wood" }, g: { tile: "grass", room: "fc_glade" }, W: { tile: "grass", room: "fc_woodcut" },
  },
  rooms: {
    fc_cliff: { name: "山崖", desc: "高聳的山崖。" },
    fc_wood: { name: "深林", desc: "古木參天的深林。" },
    fc_glade: { name: "林間空地", desc: "林中一小塊空地，鋪著厚厚的落葉。" },
    fc_woodcut: { name: "砍柴處", desc: "林子深處，有人在這裡砍柴，地上堆著劈好的柴薪，遠遠傳來伐木的丁丁聲。" },
    fc_trail: { name: "上山小徑", desc: "一條小徑穿過深林往山上去，林間時有仙鶴飛過，空氣清得發甜。" },
    fc_path: { name: "洞府外", desc: "洞府四周繞著一條小路，崖壁上長著奇花異草，有白鹿在石邊吃草。" },
    fc_door: { name: "斜月三星洞", desc: "崖頭立著一座石碑，約有三丈餘高，上面十個大字：「靈臺方寸山，斜月三星洞」。洞門緊閉，靜悄悄的杳無人跡。" },
    fc_hall: { name: "講堂", desc: "洞裡一座瑤臺，臺上坐著一位老祖，兩邊侍立著三十多個小仙。四下香煙裊裊，靜得只聽見祖師講經的聲音。" },
    fc_back: { name: "後門", desc: "洞府的後門，平時虛掩著，夜裡只有一盞小燈。門裡就是祖師的寢榻。" },
  },
});

// ---------- world generation 11: 梁山泊 (《水滸傳》: 八百里水泊, 朱貴's tavern on the shore, 金沙灘, 聚義廳) ----------
PLACES.push({
  id: "liangshan", name: "梁山泊", kind: "sect", since: 11,
  origin: { x: -60, y: 40 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 34, maxDist: 60 }, entrance: { x: 0, y: 6, facing: "s" },
  rows: [
    "~~~~~~~~~~~~~",
    "~~~hhhHhhh~~~",
    "~~~h.....h~~~",
    "~~~L.....Y~~~",
    "~~~T..:..G~~~",
    "~~~hhD:Ehh~~~",
    "~~~~~~P~~~~~~",
    "~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~",
    "ggggggKgggggg",
    "gggggg:gggggg",
    "gggggg:gggggg",
    "gggggg:gggggg",
  ],
  legend: {
    "~": { tile: "water", room: "ls_lake" }, h: { tile: "house", room: "ls_house" }, ".": { tile: "lane", room: "ls_yard" },
    ":": { tile: "road", room: "ls_path" }, H: { tile: "hall", room: "ls_hall" }, L: { tile: "hut", room: "ls_jiaochang" },
    Y: { tile: "hut", room: "ls_caiyuan" }, T: { tile: "hut", room: "ls_loft" }, G: { tile: "hut", room: "ls_daoyuan" },
    D: { tile: "hut", room: "ls_yizhan" }, E: { tile: "hut", room: "ls_yanqing" }, P: { tile: "pier", room: "ls_beach" },
    K: { tile: "hut", room: "ls_tavern" }, g: { tile: "grass", room: "ls_shore" },
  },
  rooms: {
    ls_lake: { name: "八百里水泊", desc: "茫茫一片水泊，蘆葦叢生，港汊縱橫，不知道路的人進去了就出不來。" },
    ls_house: { name: "寨牆", desc: "梁山泊的寨柵。" },
    ls_shore: { name: "水泊岸邊", desc: "水泊岸邊一片蘆葦，遠遠望見水中一座大山，山上隱隱有旌旗飄動。" },
    ls_path: { name: "上山大路", desc: "一條大路從金沙灘直通山上，兩旁排著三關的寨柵，有嘍囉把守。" },
    ls_yard: { name: "山寨", desc: "山寨裡人來人往，有的磨刀，有的操練，有的扛著糧食，熱鬧得很。" },
    ls_tavern: { name: "朱貴酒店", desc: "水泊岸邊一家酒店，看著尋常，其實是梁山泊的眼目。店後的水亭裡掛著一張弓，箭壺裡插著幾支響箭。" },
    ls_beach: { name: "金沙灘", desc: "山腳下一片金黃的沙灘，泊著幾隻小船，對面就是茫茫的水泊。" },
    ls_hall: { name: "聚義廳", desc: "一座大廳，正中掛著一面杏黃旗，上書「替天行道」四個大字。兩邊交椅排得整整齊齊，坐的都是江湖上有名的好漢。" },
    ls_jiaochang: { name: "教場", desc: "一片寬闊的教場，刀槍劍戟排滿了兵器架，林教頭天天在這裡教嘍囉們使槍棒。" },
    ls_caiyuan: { name: "菜園", desc: "一塊菜園子，角落裡有一棵連根拔起的柳樹倒在地上，樹根上還沾著泥。旁邊放著一條六十二斤的水磨禪杖。" },
    ls_loft: { name: "柴房", desc: "一間柴房，房梁上掛著一隻燒雞，也不知道是誰的。屋頂上的瓦片有幾塊鬆動了。" },
    ls_daoyuan: { name: "道院", desc: "一座小小的道院，香爐裡燒著清香，牆上掛著一把松紋古定劍，桌上攤著幾卷天書。" },
    ls_yizhan: { name: "驛舍", desc: "一間驛舍，牆上掛著好幾副甲馬，畫著奇奇怪怪的符。" },
    ls_yanqing: { name: "燕青房", desc: "一間收拾得乾乾淨淨的屋子，桌上放著一支洞簫，牆上掛著一張川弩。" },
  },
});

// ---------- world generation 12: 二仙山 紫虛觀 (《水滸傳》 第五十三回: 羅真人) ----------
PLACES.push({
  id: "erxianshan", misty: true, name: "二仙山", kind: "scene", since: 12,
  origin: { x: 60, y: 30 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 36, maxDist: 64 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "sssssss",
    "ssLsAss",
    "ss...ss",
    "sss:sss",
    "ttt:ttt",
    "tttMttt",
    "ttt:ttt",
  ],
  legend: {
    s: { tile: "stone", room: "ex_cliff" }, L: { tile: "hall", room: "ex_guan" }, A: { tile: "hut", room: "ex_ge" },
    ".": { tile: "lane", room: "ex_yard" }, ":": { tile: "road", room: "ex_path" }, t: { tile: "tree", room: "ex_pine" },
    M: { tile: "grass", room: "ex_gate" },
  },
  rooms: {
    ex_cliff: { name: "山崖", desc: "峭壁千仞。" },
    ex_pine: { name: "松林", desc: "古松蒼翠的林子。" },
    ex_gate: { name: "二仙山下", desc: "一座大山，山上兩峰對峙，好像兩位仙人相對而坐，所以叫二仙山。山腳一條石徑，蜿蜒向上。" },
    ex_path: { name: "石徑", desc: "石徑兩旁古松參天，偶爾聽見鶴唳之聲，山風吹來，帶著一股松香。" },
    ex_yard: { name: "觀前", desc: "一座道觀前的空地，掃得乾乾淨淨，香爐裡青煙裊裊。觀門上一塊匾，寫著「紫虛觀」三字。" },
    ex_guan: { name: "紫虛觀", desc: "觀內供著三清聖像，一位老真人正端坐在雲床上，閉目養神，兩邊侍立著道童。" },
    ex_ge: { name: "松鶴軒", desc: "觀旁一座小軒，窗外古松上棲著兩隻白鶴，案上放著幾卷道書和一個葫蘆。" },
  },
});

// ---------- world generation 12: 隆中 臥龍崗 (《三國演義》 第三十七、三十八回: 三顧茅廬) ----------
PLACES.push({
  id: "longzhong", name: "隆中", kind: "scene", since: 12,
  origin: { x: -50, y: -60 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 30, maxDist: 58 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "ttttttt",
    "tbbCbbt",
    "tb.R.bt",
    "tgg:ggt",
    "tgg:ggt",
    "ggF:ggg",
    "ggg:ggg",
  ],
  legend: {
    t: { tile: "tree", room: "lz_wood" }, b: { tile: "tree", room: "lz_bamboo" }, C: { tile: "hut", room: "lz_hut" },
    R: { tile: "lane", room: "lz_chaimen" }, ".": { tile: "lane", room: "lz_yard" }, g: { tile: "grass", room: "lz_field" },
    ":": { tile: "road", room: "lz_path" }, F: { tile: "grass", room: "lz_farm" },
  },
  rooms: {
    lz_wood: { name: "山林", desc: "松篁交翠的山林。" },
    lz_bamboo: { name: "竹林", desc: "修竹茂林，風過處沙沙作響。" },
    lz_field: { name: "臥龍崗", desc: "山不高而秀雅，水不深而澄清，地不廣而平坦，林不大而茂盛。猿鶴相親，松篁交翠。" },
    lz_farm: { name: "田間", desc: "田間有幾個農夫，荷鋤耕作，口中唱著歌：「蒼天如圓蓋，陸地似棋局……」" },
    lz_path: { name: "崗前小路", desc: "一條小路通向崗上，路邊溪水潺潺。" },
    lz_yard: { name: "草廬前", desc: "竹籬茅舍，院中幾株古松，籬笆門虛掩著。" },
    lz_chaimen: { name: "柴門", desc: "一扇柴門，門前站著一個童子。" },
    lz_hut: { name: "草廬", desc: "一間草堂，堂上掛著一副對聯：「淡泊以明志，寧靜而致遠。」屋裡靜悄悄的，只有一張草榻。" },
  },
});

// ---------- world generation 13: 汜水關 (《三國演義》 第五回: 溫酒斬華雄) ----------
PLACES.push({
  id: "sishuiguan", name: "汜水關", kind: "scene", since: 13,
  origin: { x: 20, y: 60 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 28, maxDist: 56 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#..H..#",
    "###G###",
    "ggg:ggg",
    "gTg:gYg",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: {
    "#": { tile: "citywall", room: "sg_wall" }, ".": { tile: "lane", room: "sg_inside" }, H: { tile: "hall", room: "sg_huaxiong" },
    G: { tile: "gate", room: "sg_gate" }, g: { tile: "grass", room: "sg_camp" }, ":": { tile: "road", room: "sg_road" },
    T: { tile: "hut", room: "sg_jiu" }, Y: { tile: "hut", room: "sg_tent" },
  },
  rooms: {
    sg_wall: { name: "關牆", desc: "高大的關牆。" },
    sg_inside: { name: "關內", desc: "關內排滿了西涼兵的營帳，刀槍林立。" },
    sg_huaxiong: { name: "關樓", desc: "關樓上旌旗獵獵，一面大旗上寫著一個「華」字。" },
    sg_gate: { name: "汜水關下", desc: "一座雄關橫在兩山之間，關門緊閉，關上的守兵居高臨下，弓箭都對著關外。" },
    sg_camp: { name: "聯軍大營", desc: "十八路諸侯的營寨連綿數十里，各家旗號在風中翻捲。" },
    sg_road: { name: "營中大道", desc: "營中一條大道直通關下，馬蹄聲、號角聲此起彼落。" },
    sg_jiu: { name: "中軍帳", desc: "中軍帳裡擺著幾張案几，案上溫著一壺酒，熱氣還在裊裊上升。" },
    sg_tent: { name: "關公帳", desc: "一頂樸素的營帳，帳中擺著一部《春秋》，帳門邊倚著一口青龍偃月刀，刀光冷冷的。" },
  },
});

// ---------- world generation 13: 長坂坡 (《三國演義》 第四十一、四十二回: 趙子龍單騎救主, 張翼德大鬧長坂橋) ----------
PLACES.push({
  id: "changbanpo", name: "長坂坡", kind: "scene", since: 13,
  origin: { x: -20, y: 70 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 30, maxDist: 60 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~~B~~~~",
    "ggggrgggg",
    "gtt.r.ttg",
    "gtW.r..tg",
    "gtt.r.ttg",
    "ggggZgggg",
    "ggggrgggg",
  ],
  legend: {
    "~": { tile: "water", room: "cb_river" }, B: { tile: "pier", room: "cb_bridge" }, g: { tile: "grass", room: "cb_slope" },
    r: { tile: "road", room: "cb_road" }, t: { tile: "tree", room: "cb_wood" }, ".": { tile: "lane", room: "cb_village" },
    W: { tile: "lane", room: "cb_well" }, Z: { tile: "grass", room: "cb_zhao" },
  },
  rooms: {
    cb_river: { name: "河水", desc: "一條河水滔滔流過。" },
    cb_wood: { name: "樹林", desc: "密林。" },
    cb_slope: { name: "長坂坡", desc: "坡上一片狼藉，到處是丟棄的車仗、包袱，百姓哭喊著四散奔逃，遠處曹兵的喊殺聲越來越近。" },
    cb_road: { name: "大路", desc: "一條大路通向北邊的長坂橋，路上滿是逃難的百姓，扶老攜幼，哭聲震天。" },
    cb_village: { name: "燒毀的莊院", desc: "幾處莊院被燒得只剩斷壁殘垣，煙還沒散盡。" },
    cb_well: { name: "枯井邊", desc: "一堵燒壞的土牆後面，有一口枯井。井邊的地上落著一支婦人的金釵，井裡隱隱傳來嬰兒的啼哭聲。",
      finds: { item: "adou", text: "你探身往枯井裡一看，井底有個小小的襁褓，裡面裹著一個嬰兒，正哇哇大哭。你小心翼翼地把他抱了上來：這就是劉皇叔的公子阿斗！" } },
    cb_zhao: { name: "坡下", desc: "坡下的路口，地上插著一桿長槍，槍纓已經被血染紅了。" },
    cb_bridge: { name: "長坂橋", desc: "一座木橋橫跨河上，橋東樹林裡塵土飛揚，好像埋伏著千軍萬馬。橋上立著一員黑臉大將，橫矛立馬，圓睜環眼。" },
  },
});

// ---------- world generation 14: 崑崙山 玉虛宮 (《封神演義》 闡教, 元始天尊) ----------
PLACES.push({
  id: "kunlun", misty: true, name: "崑崙山", kind: "sect", since: 14,
  origin: { x: 80, y: -20 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 50, maxDist: 80 }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "sssssssss",
    "sssYXYsss",
    "ss.....ss",
    "ssT.:.Nss",
    "ssss:ssss",
    "ssss:ssss",
    "sssscssss",
    "ssss:ssss",
    "ssss:ssss",
  ],
  legend: {
    s: { tile: "stone", room: "kl_peak" }, X: { tile: "hall", room: "kl_yuxu" }, Y: { tile: "hut", room: "kl_side" },
    ".": { tile: "lane", room: "kl_court" }, T: { tile: "hut", room: "kl_taiyi" }, N: { tile: "hut", room: "kl_nanji" },
    ":": { tile: "road", room: "kl_steps" }, c: { tile: "grass", room: "kl_qilin" },
  },
  rooms: {
    kl_peak: { name: "雪峰", desc: "崑崙雪峰，終年積雪。" },
    kl_steps: { name: "登天石階", desc: "一級級白玉石階，直上雲霄。兩旁仙鶴飛舞，祥雲繚繞。" },
    kl_qilin: { name: "麒麟崖", desc: "一塊突出的崖石，雲霧在腳下翻湧。崖邊立著一塊石碑，上書「崑崙」二字。" },
    kl_court: { name: "玉虛宮前", desc: "宮前一片白玉廣場，金光萬道，瑞氣千條。闡教門人往來其間，個個仙風道骨。" },
    kl_yuxu: { name: "玉虛宮", desc: "宮中金碧輝煌，正中九龍沉香輦上，坐著闡教教主元始天尊，周身清光繚繞，叫人不敢仰視。" },
    kl_side: { name: "偏殿", desc: "玉虛宮的偏殿，供奉著三清聖像，香煙繚繞。" },
    kl_taiyi: { name: "金光洞府", desc: "太乙真人在崑崙的居所，洞中一池蓮花開得正盛，牆上掛著一個金圈、一條紅綾。" },
    kl_nanji: { name: "南極殿", desc: "南極仙翁的居所，壽桃滿樹，一隻白鶴立在殿前，童子們正在煎茶。" },
  },
});

// ---------- world generation 14: 金鰲島 碧遊宮 (《封神演義》 截教, 通天教主) ----------
PLACES.push({
  id: "jinao", misty: true, name: "金鰲島", kind: "sect", since: 14,
  origin: { x: 90, y: 40 }, spawn: { x: 0, y: 4 },
  scatter: { minDist: 50, maxDist: 84 }, entrance: { x: 0, y: 5, facing: "s" },
  rows: [
    "~~~~~~~~~~~",
    "~~~hhBhh~~~",
    "~~~D...Z~~~",
    "~~~~.:.~~~~",
    "~~~~~P~~~~~",
    "~~~~~~~~~~~",
    "ggggg~ggggg",
    "gggggSggggg",
    "ggggg:ggggg",
    "ggggg:ggggg",
    "ggggg:ggggg",
  ],
  legend: {
    "~": { tile: "water", room: "ja_sea" }, h: { tile: "house", room: "ja_wall" }, B: { tile: "hall", room: "ja_biyou" },
    D: { tile: "hut", room: "ja_duobao" }, Z: { tile: "hut", room: "ja_zhao" }, ".": { tile: "lane", room: "ja_court" },
    ":": { tile: "road", room: "ja_path" }, P: { tile: "pier", room: "ja_beach" }, g: { tile: "grass", room: "ja_shore" },
    S: { tile: "pier", room: "ja_cliff" },
  },
  rooms: {
    ja_sea: { name: "東海", desc: "茫茫東海，波濤洶湧。" },
    ja_wall: { name: "宮牆", desc: "碧遊宮的宮牆。" },
    ja_shore: { name: "海邊", desc: "海邊礁石嶙峋，遠遠望去，海中有一座島，島上隱隱有宮闕。" },
    ja_cliff: { name: "望鰲崖", desc: "海邊一處高崖，崖下有一塊大石，常有截教門人在此等候，駕雲往來島上。" },
    ja_beach: { name: "金鰲島岸", desc: "島岸的沙灘金燦燦的，一隻巨大的金鰲化成的礁石伏在岸邊。" },
    ja_path: { name: "島上大道", desc: "大道兩旁奇花異草，各種奇禽異獸往來其間，都是截教門下修成人形的精靈。" },
    ja_court: { name: "碧遊宮前", desc: "宮前廣場上，三教九流、披毛戴角之輩齊聚一堂。截教有教無類，萬仙來朝。" },
    ja_biyou: { name: "碧遊宮", desc: "宮中碧光盈盈，正中雲床上坐著截教教主通天教主。宮中掛著四口寶劍，殺氣隱隱。" },
    ja_duobao: { name: "多寶洞府", desc: "多寶道人的洞府，滿屋都是奇珍異寶，一件件都閃著寶光。" },
    ja_zhao: { name: "羅浮洞", desc: "趙公明在島上的居所，洞口臥著一隻黑虎，睜著銅鈴大的眼睛。" },
  },
});

// ---------- world generation 15: 渭水 磻溪 (《封神演義》 第二十三、二十四回: 姜子牙直鉤釣魚, 文王訪賢) ----------
PLACES.push({
  id: "weishui", name: "渭水", kind: "scene", since: 15,
  origin: { x: 40, y: -70 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 30, maxDist: 60 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~~~~~~~",
    "gggFggg",
    "gtt:ttg",
    "gtt:ttg",
  ],
  legend: {
    "~": { tile: "water", room: "ws_river" }, g: { tile: "grass", room: "ws_bank" }, F: { tile: "grass", room: "ws_fish" },
    t: { tile: "tree", room: "ws_wood" }, ":": { tile: "road", room: "ws_path" },
  },
  rooms: {
    ws_river: { name: "渭水", desc: "渭水滔滔東去，水色清碧。" },
    ws_wood: { name: "柳林", desc: "河岸柳林。" },
    ws_bank: { name: "渭水岸邊", desc: "渭水岸邊綠柳成蔭，水波粼粼，偶爾有打柴的樵夫挑著擔子經過。" },
    ws_path: { name: "磻溪小路", desc: "一條小路通往磻溪，路邊的溪水叮咚作響。" },
    ws_fish: { name: "磻溪釣台", desc: "溪邊一塊大青石，石上坐著一位白髮老翁，手持釣竿，釣線上的鉤子竟是直的，離水面還有三尺高，鉤上也沒有魚餌。" },
  },
});

// ---------- world generation 15: 陳塘關 (《封神演義》 第十二至十四回: 哪吒) ----------
PLACES.push({
  id: "chentangguan", name: "陳塘關", kind: "scene", since: 15,
  origin: { x: 70, y: 60 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 36, maxDist: 70 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~~~~~",
    "~~~R~~~",
    "gggWggg",
    "gLg:gHg",
    "ggg:ggg",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: {
    "~": { tile: "water", room: "ct_sea" }, R: { tile: "pier", room: "ct_river" }, W: { tile: "grass", room: "ct_bank" },
    L: { tile: "hall", room: "ct_fu" }, H: { tile: "lane", room: "ct_pond" }, g: { tile: "grass", room: "ct_field" },
    ":": { tile: "road", room: "ct_road" },
  },
  rooms: {
    ct_sea: { name: "東海", desc: "東海波濤滾滾，海水碧藍，據說海底就是東海龍宮。" },
    ct_river: { name: "九灣河口", desc: "九灣河流入東海的地方，水清見底。據說那年有個孩子在這裡洗澡，用一條紅綾在水裡一攪，攪得龍宮都搖動了。" },
    ct_bank: { name: "九灣河岸", desc: "河岸邊綠柳垂陰，一個七歲上下的孩子正光著腳丫在水邊玩耍。" },
    ct_field: { name: "陳塘關外", desc: "關外一片平野，遠遠望見東海。" },
    ct_road: { name: "關前大道", desc: "大道通往陳塘關，關上旌旗招展。" },
    ct_fu: { name: "總兵府", desc: "陳塘關總兵李靖的府第，堂上掛著一張大弓，弓旁一枝箭，叫做震天箭。" },
    ct_pond: { name: "荷塘", desc: "府後一片荷塘，蓮葉田田，荷花開得正盛，塘底的蓮藕又白又嫩。",
      finds: { item: "lianhua", text: "你脫了鞋走進荷塘，採了幾枝最好的蓮花，又從塘泥裡挖出幾節雪白的蓮藕。" } },
  },
});

// ---------- world generation 15: 許都 魏王宮 (《三國演義》 第六十八回: 左慈擲杯戲曹操) ----------
PLACES.push({
  id: "xudu", name: "許都", kind: "scene", since: 15,
  origin: { x: -70, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 30, maxDist: 60 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#hhPhh#",
    "#..:..#",
    "###G###",
    "ggg:ggg",
    "gMg:ggg",
    "ggg:ggg",
  ],
  legend: {
    "#": { tile: "citywall", room: "xd_wall" }, h: { tile: "house", room: "xd_house" }, P: { tile: "hall", room: "xd_palace" },
    ".": { tile: "lane", room: "xd_street" }, ":": { tile: "road", room: "xd_road" }, G: { tile: "gate", room: "xd_gate" },
    g: { tile: "grass", room: "xd_field" }, M: { tile: "grass", room: "xd_market" },
  },
  rooms: {
    xd_wall: { name: "城牆", desc: "許都的城牆。" },
    xd_house: { name: "宮牆", desc: "魏王宮的宮牆。" },
    xd_street: { name: "許都城內", desc: "許都城內人煙稠密，車馬往來。" },
    xd_road: { name: "御道", desc: "一條寬闊的御道直通魏王宮。" },
    xd_gate: { name: "許都城門", desc: "城門高大，守兵盤查往來行人。" },
    xd_field: { name: "城外", desc: "許都城外一片田野。" },
    xd_market: { name: "城外集市", desc: "城外的集市上，有個挑夫歇著擔子，擔子裡是從南方運來的大柑子，金黃金黃的。" },
    xd_palace: { name: "魏王宮", desc: "魏王宮中正在大宴群臣，魏王曹操坐在上首，左右文武分列兩旁，觥籌交錯，十分熱鬧。" },
  },
});

// ---------- world generation 16: 花果山 水簾洞 (《西遊記》 第一回: 石猴跳入水簾, 拜為美猴王) ----------
PLACES.push({
  id: "huaguoshan", name: "花果山", kind: "scene", since: 16,
  origin: { x: 100, y: 0 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 40, maxDist: 76 }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "sssssssss",
    "sssCCCsss",
    "sss~W~sss",
    "sttt.ttts",
    "stt...tts",
    "sttt:ttts",
    "ssss:ssss",
    "ttt.:.ttt",
    "tttt:tttt",
  ],
  legend: {
    s: { tile: "stone", room: "hg_cliff" }, C: { tile: "cave", room: "hg_cave" }, "~": { tile: "water", room: "hg_fall" },
    W: { tile: "grass", room: "hg_pool" }, t: { tile: "tree", room: "hg_trees" }, ".": { tile: "lane", room: "hg_glade" },
    ":": { tile: "road", room: "hg_path" },
  },
  rooms: {
    hg_cliff: { name: "山崖", desc: "花果山的峭壁，猿聲不絕。" },
    hg_trees: { name: "果林", desc: "滿山的桃樹、李樹、梅樹，奇花瑤草，四時不謝。" },
    hg_glade: { name: "林間空地", desc: "一群猴子在林間嬉戲，有的跳樹攀枝，有的採花覓果，有的拋彈子耍子。" },
    hg_path: { name: "上山小路", desc: "一條小路蜿蜒上山，路邊的猴子吱吱亂叫，搶著摘果子。" },
    hg_pool: { name: "澗水源頭", desc: "順澗爬山，直到源流之處，只見一股瀑布飛泉，從山崖上直瀉下來，像一道白虹，好似一幅水簾。猴子們都圍在這裡，嘰嘰喳喳地說：「哪一個有本事的，鑽進去尋個源頭出來不傷身體者，我等即拜他為王！」" },
    hg_fall: { name: "瀑布", desc: "飛流直下，水聲轟鳴。" },
    hg_cave: { name: "水簾洞", desc: "瀑布後面原來是一座鐵板橋，橋那邊是一座天造地設的石洞，石鍋石灶、石碗石盆、石床石凳，一應俱全。正當中一塊石碣，上有一行楷書大字：「花果山福地，水簾洞洞天。」" },
  },
});


// ---------- world generation 17: 應天府 貢院 (《儒林外史》: 周進撞號板, 范進中舉, 嚴監生兩莖燈草, 王冕畫荷) ----------
PLACES.push({
  id: "yingtianfu", name: "應天府", kind: "scene", since: 17,
  origin: { x: -100, y: 40 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 30, maxDist: 64 }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "#########",
    "#cccAccc#",
    "#cccyccc#",
    "####L####",
    "#F..:..T#",
    "#M..:.QY#",
    "####G####",
    "~Wgg:ggg~",
    "gggg:gggg",
  ],
  legend: {
    "#": { tile: "citywall", room: "yt_wall" }, c: { tile: "floor", room: "yt_cell" }, A: { tile: "hall", room: "yt_hall" },
    L: { tile: "gate", room: "yt_longmen" }, F: { tile: "floor", room: "yt_fan" }, T: { tile: "teahouse", room: "yt_tea" },
    M: { tile: "lane", room: "yt_market" }, Q: { tile: "hall", room: "yt_wumen" }, Y: { tile: "floor", room: "yt_yan" },
    G: { tile: "gate", room: "yt_gate" }, W: { tile: "grass", room: "yt_lake" }, "~": { tile: "water", room: "yt_water" },
    g: { tile: "grass", room: "yt_field" }, y: { tile: "lane", room: "yt_yong" },
    ".": { tile: "lane", room: "yt_street" }, ":": { tile: "road", room: "yt_road" },
  },
  rooms: {
    yt_wall: { name: "城牆", desc: "應天府的城牆，高大厚實。" },
    yt_cell: { name: "號舍", desc: "一排排低矮的號舍，每間只容一人，裡面兩塊號板，白天當桌，夜裡當床。號板上滿是前人的墨跡和指甲刻痕。" },
    yt_hall: { name: "至公堂", desc: "貢院正中的至公堂，堂上懸著「至公堂」三個大字的匾額，主考在這裡收卷閱文。" },
    yt_yong: { name: "貢院甬道", desc: "號舍之間一條窄窄的甬道，巡綽的號軍來回走著。" },
    yt_longmen: { name: "龍門", desc: "貢院的大門，人稱龍門。讀書人一輩子的盼頭，就是從這裡進去，跳過龍門。" },
    yt_street: { name: "秦淮街", desc: "秦淮河邊的大街，酒樓茶肆一家挨著一家，河裡畫舫往來，笙歌不絕。" },
    yt_road: { name: "府前大街", desc: "一條寬闊的石板大街，北通貢院，南出聚寶門。報錄的人騎著馬，敲著鑼，在街上飛跑。" },
    yt_fan: { name: "范家茅舍", desc: "一間破舊的茅草棚，門外是個小院子，屋裡連張像樣的桌子也沒有。" },
    yt_market: { name: "菜市", desc: "熱鬧的菜市，賣菜的、殺豬的、賣雞鴨的，吵吵嚷嚷。" },
    yt_tea: { name: "秦淮茶樓", desc: "臨河的一座茶樓，衙門裡的書辦、說合官司的掮客，常在這裡喝茶談事。" },
    yt_wumen: { name: "午門", desc: "宮城的午門，五更天不到，應殿試的新科進士就在這裡排班候著。" },
    yt_yan: { name: "嚴家", desc: "一戶殷實人家的臥房，床上躺著一個病得奄奄一息的人，桌上點著一盞燈，燈盞裡點著兩莖燈草。" },
    yt_gate: { name: "聚寶門", desc: "應天府南面的城門聚寶門，進城出城的人絡繹不絕。" },
    yt_field: { name: "城外", desc: "聚寶門外的田野，遠遠可以看見城牆。" },
    yt_lake: { name: "湖邊", desc: "城外一片湖，湖裡十來枝荷花，苞子上清水滴滴，荷葉上水珠滾來滾去。湖邊柳樹下坐著一個少年，正在畫荷花。" },
    yt_water: { name: "湖水", desc: "一片清亮的湖水。" },
  },
});

// ---------- world generation 18: 清平縣衙 (a post to hold: 斷案, troops) and 祝家莊 (《水滸傳》 三打祝家莊, 盤陀路) ----------
PLACES.push({
  id: "qingping", name: "清平縣", kind: "scene", since: 18,
  origin: { x: 60, y: -60 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 26, maxDist: 56 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#bAAAk#",
    "#..:..#",
    "###D###",
    "gLL:SSg",
    "gLL:SSg",
    "ggg:ggg",
  ],
  legend: {
    "#": { tile: "citywall", room: "qp_wall" }, b: { tile: "floor", room: "qp_back" }, A: { tile: "hall", room: "qp_court" },
    k: { tile: "floor", room: "qp_jail" }, ".": { tile: "lane", room: "qp_yard" }, ":": { tile: "road", room: "qp_road" },
    D: { tile: "gate", room: "qp_gate" }, L: { tile: "grass", room: "qp_camp" }, S: { tile: "floor", room: "qp_granary" },
    g: { tile: "grass", room: "qp_field" },
  },
  rooms: {
    qp_wall: { name: "縣衙圍牆", desc: "縣衙的青磚圍牆。" },
    qp_back: { name: "後衙", desc: "知縣辦公起居的後衙，書案上堆著公文，一位師爺正在燈下撥算盤。" },
    qp_court: { name: "公堂", desc: "公堂正中一張公案，上懸「明鏡高懸」的匾額，兩旁衙役手執水火棍，站班喝堂威。" },
    qp_jail: { name: "監牢", desc: "陰暗潮濕的監牢，柵欄後面關著幾個犯人。" },
    qp_yard: { name: "縣衙院子", desc: "縣衙的院子，打官司的人在廊下等著傳喚。" },
    qp_road: { name: "衙前街", desc: "縣衙前的大街，小販吆喝，百姓來往。" },
    qp_gate: { name: "縣衙大門", desc: "縣衙大門口，左邊架著一面鳴冤鼓，有冤情的人擊鼓喊冤。" },
    qp_camp: { name: "校場", desc: "縣城的校場，兵曹在這裡招募兵丁、操練人馬。" },
    qp_granary: { name: "糧倉", desc: "官府的糧倉，一袋袋糧草堆得像小山一樣，倉官在門口記賬。" },
    qp_field: { name: "城郊", desc: "清平縣城外的田地。" },
  },
});

PLACES.push({
  id: "zhujiazhuang", name: "祝家莊", kind: "scene", since: 18,
  origin: { x: -60, y: -60 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 34, maxDist: 70 }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "ttttttttt",
    "tWWWWWWWt",
    "tWhhHhhWt",
    "tWhhhhhWt",
    "tWWWGWWWt",
    "ttt.F.ttt",
    "ttttttttt",
    "tttPPPttt",
    "tttt:tttt",
  ],
  legend: {
    t: { tile: "tree", room: "zj_woods" }, W: { tile: "citywall", room: "zj_wall" }, h: { tile: "lane", room: "zj_yard" },
    H: { tile: "hall", room: "zj_hall" }, G: { tile: "citywall", room: "zj_gate" }, ".": { tile: "grass", room: "zj_front" },
    F: { tile: "grass", room: "zj_front" }, P: { tile: "lane", room: "zj_maze" }, ":": { tile: "road", room: "zj_road" },
  },
  rooms: {
    zj_woods: { name: "樹林", desc: "密密的樹林，白楊和雜木混在一起，看不見路。" },
    zj_wall: { name: "莊牆", desc: "祝家莊的莊牆，又高又厚，牆頭上插滿了刀槍旗號。" },
    zj_yard: { name: "祝家莊內", desc: "祝家莊裡面的院落，房屋一層套一層。" },
    zj_hall: { name: "祝家大廳", desc: "祝家莊的大廳，正中掛著「祝氏三傑」的旗號。" },
    zj_gate: { name: "莊門", desc: "祝家莊的莊門，吊橋高高拉起，門樓上弓弩手密密排著。" },
    zj_front: { name: "獨龍岡下", desc: "獨龍岡下，祝家莊就在眼前，莊門緊閉，門樓上旌旗招展。這裡可以紮營攻莊。" },
    zj_maze: { name: "盤陀路", desc: "進莊的路曲曲折折，左一條右一條，看著都像活路，地上卻到處埋著竹籤、鐵蒺藜。走錯一步，就再也轉不出來。路旁有一位老人在挑柴。" },
    zj_road: { name: "村口", desc: "通往祝家莊的村口，路邊立著一塊石碑：「填平水泊擒晁蓋，踏破梁山捉宋江。」" },
  },
});

// ---------- world generation 19: 東京校場 (《說岳全傳》 第十一、十二回: 槍挑小梁王) and 西城 (《三國演義》 第九十五回: 空城計) ----------
PLACES.push({
  id: "dongjing", name: "東京校場", kind: "scene", since: 19,
  origin: { x: 80, y: 60 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 30, maxDist: 64 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#aaTaa#",
    "#FFFFF#",
    "#FFFFF#",
    "#R:::C#",
    "###G###",
    "ggg:ggg",
  ],
  legend: {
    "#": { tile: "citywall", room: "dj_wall" }, a: { tile: "house", room: "dj_house" }, T: { tile: "hall", room: "dj_stand" },
    F: { tile: "grass", room: "dj_field" }, R: { tile: "lane", room: "dj_range" }, C: { tile: "floor", room: "dj_camp" },
    ":": { tile: "road", room: "dj_road" }, G: { tile: "gate", room: "dj_gate" }, g: { tile: "grass", room: "dj_out" },
  },
  rooms: {
    dj_wall: { name: "校場圍牆", desc: "校場四周的圍牆。" },
    dj_house: { name: "看臺", desc: "校場北面的看臺，坐滿了來看武舉的人。" },
    dj_stand: { name: "演武廳", desc: "演武廳上並排擺著幾張公案，主考官坐在上面，看校場上的舉子比試弓馬刀石。" },
    dj_field: { name: "校場", desc: "好大一片校場，四面插著五色旗號，各路應武舉的舉子都在這裡比試。場邊放著一排大小不等的石墩。" },
    dj_range: { name: "箭道", desc: "一條長長的箭道，盡頭立著幾個箭垛，紅心小得像一枚銅錢。" },
    dj_camp: { name: "營房", desc: "校場邊上的營房，一個黑臉大漢正在裡面大口吃肉。" },
    dj_road: { name: "校場甬道", desc: "從校場大門通進來的甬道。" },
    dj_gate: { name: "校場大門", desc: "東京校場的大門，門口兵丁盤查應試的舉子。" },
    dj_out: { name: "校場外", desc: "校場外面的空地，看熱鬧的人擠來擠去。" },
  },
});

PLACES.push({
  id: "xicheng", name: "西城", kind: "scene", since: 19,
  origin: { x: -80, y: 60 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 30, maxDist: 64 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#hhhhh#",
    "#..:..#",
    "##ZGZ##",
    "ggg:ggg",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: {
    "#": { tile: "citywall", room: "xc_wall" }, h: { tile: "house", room: "xc_house" }, ".": { tile: "lane", room: "xc_street" },
    ":": { tile: "road", room: "xc_road" }, Z: { tile: "floor", room: "xc_tower" }, G: { tile: "gate", room: "xc_gate" },
    g: { tile: "grass", room: "xc_out" },
  },
  rooms: {
    xc_wall: { name: "城牆", desc: "西城低矮的土城牆。" },
    xc_house: { name: "民居", desc: "城裡的民居，百姓聽說魏兵要來，都關門閉戶。" },
    xc_street: { name: "西城城內", desc: "一座小小的西城，城中只有些老弱殘兵，人人臉上都帶著驚慌。" },
    xc_road: { name: "城中大道", desc: "城中的大道直通城門。" },
    xc_tower: { name: "城樓", desc: "城門上的敵樓，憑欄望去，城外大道一覽無遺。樓上擺著一張几案、一座香爐。" },
    xc_gate: { name: "西城城門", desc: "西城的城門，兩扇大門厚重陳舊。" },
    xc_out: { name: "西城城外", desc: "城外塵土飛揚，遠遠傳來戰鼓的聲音。" },
  },
});

// ---------- world generation 20: 赤壁 (《三國演義》 第四十六至五十回: 草船借箭, 借東風, 火燒連環船) ----------
PLACES.push({
  id: "chibi", name: "赤壁", kind: "scene", since: 20,
  origin: { x: 0, y: 90 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 36, maxDist: 72 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~SSS~~~",
    "~~~~R~~~~",
    "~~~~~~~~~",
    "bbbbJbbbb",
    "gggTgYggg",
    "ggggggggg",
    "gggg:gggg",
  ],
  legend: {
    "~": { tile: "water", room: "cb_jiang" }, S: { tile: "water", room: "cb_caoying" }, R: { tile: "pier", room: "cb_river" },
    b: { tile: "grass", room: "cb_shore" }, J: { tile: "pier", room: "cb_dock" }, T: { tile: "floor", room: "cb_altar" },
    Y: { tile: "hall", room: "cb_tent" }, g: { tile: "grass", room: "cb_camp" }, ":": { tile: "road", room: "cb_road" },
  },
  rooms: {
    cb_jiang: { name: "長江", desc: "大江東去，浪濤滾滾。" },
    cb_caoying: { name: "曹營水寨", desc: "北岸曹操的水寨，戰船用鐵環連在一起，首尾相接，上鋪闊板，人馬在上面走如平地。" },
    cb_river: { name: "江心", desc: "大江中心，一條小船隨著浪頭起伏。北岸曹營的水寨就在眼前，燈火連綿數十里。" },
    cb_shore: { name: "南岸", desc: "長江南岸，東吳的戰船一字排開。" },
    cb_dock: { name: "江邊碼頭", desc: "南岸的碼頭，停著幾十條小船，船上紮著草人，蒙著青布。" },
    cb_altar: { name: "七星壇", desc: "南屏山上築起的七星壇，高九尺，分三層，插著二十八宿的旗號，壇上香煙繚繞。" },
    cb_tent: { name: "都督帳", desc: "東吳大都督周瑜的中軍帳，帳中掛著一幅長江地圖。" },
    cb_camp: { name: "吳軍營寨", desc: "東吳的營寨，兵丁們正在操練水戰。" },
    cb_road: { name: "江岸大道", desc: "沿江的大道，遠遠望見對岸赤色的山崖。" },
  },
});

// ---------- world generation 21: 高老莊 and 福陵山 雲棧洞 (《西遊記》 第十八、十九回); 火焰山 (第五十九至六十一回) ----------
PLACES.push({
  id: "gaolaozhuang", name: "高老莊", kind: "scene", since: 21,
  origin: { x: 90, y: -20 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 32, maxDist: 70 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "^^^C^^^",
    "^^^:^^^",
    "hhh:hhh",
    "hRH:...",
    "hhh:...",
    "...:...",
    "...:...",
  ],
  legend: {
    "^": { tile: "stone", room: "gl_hill" }, C: { tile: "cave", room: "gl_cave" }, h: { tile: "house", room: "gl_house" },
    R: { tile: "floor", room: "gl_room" }, H: { tile: "hall", room: "gl_hall" }, ":": { tile: "road", room: "gl_road" },
    ".": { tile: "grass", room: "gl_field" },
  },
  rooms: {
    gl_hill: { name: "福陵山", desc: "一座險峻的大山，山石嶙峋。" },
    gl_cave: { name: "雲棧洞", desc: "福陵山的雲棧洞，洞口兩扇石門，門上寫著「雲棧洞」三個大字。洞裡一股豬騷氣。" },
    gl_road: { name: "上山小路", desc: "從高老莊通往福陵山的小路，路上隱約有些大腳印。" },
    gl_house: { name: "高家院牆", desc: "高太公家的院牆。" },
    gl_room: { name: "翠蘭繡房", desc: "高家小姐翠蘭的繡房，被那妖怪關在後宅已有半年。窗戶上的紙都破了，一到夜裡，就有怪風颳進來。" },
    gl_hall: { name: "高家廳堂", desc: "高太公家的廳堂，老太公愁眉苦臉地坐著，桌上供著求來的符咒，都已經撕破了。" },
    gl_field: { name: "高老莊", desc: "烏斯藏國的高老莊，田地平整，村人都說莊上高太公家招了個妖怪女婿。" },
  },
});

PLACES.push({
  id: "huoyanshan", name: "火焰山", kind: "scene", since: 21,
  origin: { x: -90, y: -20 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 40, maxDist: 76 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "FFFFFFF",
    "FFFfFFF",
    "ssTfsBs",
    "sss:sMs",
    "sss:sss",
    "sss:sss",
    "sss:sss",
  ],
  legend: {
    F: { tile: "stone", room: "hy_fire" }, f: { tile: "sand", room: "hy_foot" }, T: { tile: "hut", room: "hy_tudi" },
    B: { tile: "cave", room: "hy_bajiao" }, M: { tile: "cave", room: "hy_moyun" }, ":": { tile: "road", room: "hy_road" },
    s: { tile: "sand", room: "hy_sand" },
  },
  rooms: {
    hy_fire: { name: "火焰山", desc: "八百里火焰，四周寸草不生。若過得山，就是銅腦蓋、鐵身軀，也要化成汁哩。" },
    hy_foot: { name: "火焰山下", desc: "火焰山腳下，熱氣蒸人，地上的沙子燙得冒煙，再往前一步，眉毛都要燒焦了。" },
    hy_tudi: { name: "土地廟", desc: "火焰山下一座小小的土地廟，香火冷落。" },
    hy_bajiao: { name: "芭蕉洞", desc: "翠雲山的芭蕉洞，洞門緊閉，洞外松篁交翠。這是鐵扇仙羅剎女的洞府。" },
    hy_moyun: { name: "摩雲洞", desc: "積雷山的摩雲洞，洞裡金碧輝煌，香氣撲鼻。牛魔王招了玉面公主做妾，就住在這裡。" },
    hy_road: { name: "西去大路", desc: "往西去的大路，越走越熱，路邊的人家都在門口潑水。" },
    hy_sand: { name: "熱沙", desc: "滾燙的沙地，熱風一陣陣撲面而來。" },
  },
});

// ---------- world generation 22: 蘭若寺 (《聊齋志異·聶小倩》), 太原 王生宅 (《聊齋志異·畫皮》), 白虎嶺 (《西遊記》 第二十七回) ----------
PLACES.push({
  id: "lanruosi", name: "蘭若寺", kind: "scene", since: 22,
  origin: { x: 40, y: -100 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 28, maxDist: 66 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "tBtt^",
    "tEMWt",
    "tt:tt",
    "tt:tt",
    "tt:tt",
  ],
  legend: {
    t: { tile: "tree", room: "lr_woods" }, B: { tile: "grass", room: "lr_back" }, E: { tile: "floor", room: "lr_east" },
    M: { tile: "hall", room: "lr_hall" }, W: { tile: "floor", room: "lr_west" }, ":": { tile: "road", room: "lr_path" },
    "^": { tile: "stone", room: "lr_woods" },
  },
  rooms: {
    lr_woods: { name: "荒林", desc: "寺外一片荒林，蓬蒿沒人，陰風陣陣。" },
    lr_back: { name: "寺後荒地", desc: "寺後一片荒地，一棵大白楊樹上有個烏鴉窩，樹下的土堆隱隱可見，荒草裡似乎埋著什麼。",
      finds: { item: "xiaoqiangu", text: "你在白楊樹下扒開荒草，挖出一具小小的骸骨，用破席子裹著——這就是小倩說的地方。" } },
    lr_east: { name: "東廂", desc: "蘭若寺的東廂，門窗都朽壞了，一個書生在這裡借住讀書。" },
    lr_hall: { name: "蘭若寺", desc: "一座荒廢的古寺，殿塔壯麗，可是蓬蒿沒人，似絕行蹤。月光從破屋頂漏下來，照著滿地落葉。" },
    lr_west: { name: "西廂", desc: "寺的西廂，窗下放著一隻小小的皮箱，一個黑臉的劍客常坐在這裡。" },
    lr_path: { name: "寺前小路", desc: "通往蘭若寺的小路，荒草掩沒了石階。" },
  },
});

PLACES.push({
  id: "taiyuan", name: "太原王生宅", kind: "scene", since: 22,
  origin: { x: -40, y: -100 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 28, maxDist: 66 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhhhh",
    "hSwM.",
    "..:..",
    "..:..",
    "..:..",
  ],
  legend: {
    h: { tile: "house", room: "ty_house" }, S: { tile: "floor", room: "ty_study" }, w: { tile: "lane", room: "ty_window" },
    M: { tile: "lane", room: "ty_market" }, ".": { tile: "grass", room: "ty_field" }, ":": { tile: "road", room: "ty_road" },
  },
  rooms: {
    ty_house: { name: "王家院牆", desc: "王生家的院牆。" },
    ty_study: { name: "書齋", desc: "王生的書齋，門戶緊閉。屋裡似乎還藏著一個人。" },
    ty_window: { name: "書齋窗外", desc: "書齋窗下，窗紙上映出屋裡昏黃的燈光。湊近了，從窗縫可以往裡看。" },
    ty_market: { name: "太原市集", desc: "太原城裡的市集，一個道士在人群裡東張西望。" },
    ty_field: { name: "城郊", desc: "太原城外的田野。" },
    ty_road: { name: "大路", desc: "通往太原城的大路。" },
  },
});

PLACES.push({
  id: "baihuling", name: "白虎嶺", kind: "scene", since: 22,
  origin: { x: 0, y: -110 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 36, maxDist: 76 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^",
    "^RLT^",
    "^^:^^",
    "^^:^^",
    "^^:^^",
  ],
  legend: {
    "^": { tile: "stone", room: "bh_rock" }, R: { tile: "grass", room: "bh_ridge" }, L: { tile: "grass", room: "bh_ling" },
    T: { tile: "hut", room: "bh_tudi" }, ":": { tile: "road", room: "bh_path" },
  },
  rooms: {
    bh_rock: { name: "山石", desc: "嶙峋的山石。" },
    bh_ridge: { name: "白虎嶺頭", desc: "嶺頭上陰風颯颯，草叢裡散著幾根白骨。" },
    bh_ling: { name: "白虎嶺", desc: "一座峻嶺，峰巖重疊，澗壑灣環。虎狼成陣走，麂鹿作群行。山中人煙稀少，卻常有人提著飯罐走過。" },
    bh_tudi: { name: "土地廟", desc: "嶺下一座小土地廟。" },
    bh_path: { name: "上嶺山道", desc: "上白虎嶺的山道，曲曲折折。" },
  },
});

// ---------- world generation 23: 東海 蓬萊 (《東遊記》 八仙過海) and 勞山 (《聊齋志異·勞山道士》) ----------
PLACES.push({
  id: "donghai", name: "東海之濱", kind: "scene", since: 23,
  origin: { x: 110, y: 40 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 40, maxDist: 80 }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [ // (sea on its landward side too, or one could walk to the island)
    "~~~~~~~~~",
    "~~~~~~~~~",
    "~~~PPP~~~",
    "~~~~~~~~~",
    "~~~~~~~~~",
    "~~~~~~~~~",
    "bbbbGbbbb",
    "gggg:gggg",
    "gggg:gggg",
  ],
  legend: {
    "~": { tile: "water", room: "dh_sea" }, P: { tile: "grass", room: "dh_penglai" }, b: { tile: "sand", room: "dh_beach" },
    G: { tile: "hall", room: "dh_ge" }, g: { tile: "grass", room: "dh_shore" }, ":": { tile: "road", room: "dh_road" },
  },
  rooms: {
    dh_sea: { name: "東海", desc: "茫茫東海，白浪滔天，一眼望不到邊。遠遠的海上，隱隱有一座仙山，雲霧繚繞。" },
    dh_penglai: { name: "蓬萊仙島", desc: "海上的蓬萊仙島，瑤草琪花，白鶴成群。島上的仙人都說：凡人渡不過這片海，渡得過的，就不是凡人了。" },
    dh_beach: { name: "海灘", desc: "東海邊的沙灘，浪頭一陣陣打上來。" },
    dh_ge: { name: "蓬萊閣", desc: "海邊一座高閣，閣上幾位仙人正在飲酒。憑欄東望，海天一色。" },
    dh_shore: { name: "海岸", desc: "東海之濱的海岸，海風帶著鹹味。" },
    dh_road: { name: "海邊大路", desc: "往東海去的大路。" },
  },
});

PLACES.push({
  id: "laoshan", name: "勞山", kind: "scene", since: 23,
  origin: { x: -110, y: 40 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 32, maxDist: 70 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "^^^^^^^",
    "^#Y##t^",
    "^##K.t^",
    "^^^:^^^",
    "tt.:.tt",
    "tt.:.tt",
    "ttt:ttt",
  ],
  legend: {
    "^": { tile: "stone", room: "ls2_rock" }, "#": { tile: "house", room: "ls2_wall" }, Y: { tile: "floor", room: "ls2_back" },
    K: { tile: "hall", room: "ls2_guan" }, ".": { tile: "grass", room: "ls2_yard" }, t: { tile: "tree", room: "ls2_forest" },
    ":": { tile: "road", room: "ls2_path" },
  },
  rooms: {
    ls2_rock: { name: "勞山", desc: "勞山的峭壁，雲霧在石間流動。" },
    ls2_wall: { name: "觀牆", desc: "道觀的院牆，青磚厚實。" },
    ls2_back: { name: "後院", desc: "道觀的後院，四面圍牆，一株老松，石桌上放著一隻酒壺。" },
    ls2_guan: { name: "道觀", desc: "勞山上的一座道觀，觀中一位老道士，素髮垂領，而神觀爽邁，坐在蒲團上。" },
    ls2_yard: { name: "觀前", desc: "道觀前的空地，堆著一捆捆砍好的柴。" },
    ls2_forest: { name: "山林", desc: "勞山的松林。" },
    ls2_path: { name: "上山石徑", desc: "上勞山的石徑，越走越陡。" },
  },
});

// ---------- world generation 24: 西梁女國 (《西遊記》 第五十三、五十四回) and 西湖 (《警世通言·白娘子永鎮雷峰塔》) ----------
PLACES.push({
  id: "nverguo", name: "西梁女國", kind: "scene", since: 24,
  origin: { x: 120, y: -60 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 40, maxDist: 80 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "^^J^hhh",
    "^^:^hQh",
    ".:::::.",
    "~~F:~~~",
    "..Y:...",
    "...:...",
    "...:...",
  ],
  legend: {
    "^": { tile: "stone", room: "nv_hill" }, J: { tile: "hut", room: "nv_an" }, h: { tile: "house", room: "nv_palacewall" },
    Q: { tile: "hall", room: "nv_palace" }, ".": { tile: "grass", room: "nv_field" }, ":": { tile: "road", room: "nv_road" },
    "~": { tile: "water", room: "nv_water" }, F: { tile: "pier", room: "nv_river" }, Y: { tile: "hut", room: "nv_yi" },
  },
  rooms: {
    nv_hill: { name: "解陽山", desc: "解陽山的山石。" },
    nv_an: { name: "聚仙庵", desc: "解陽山破兒洞前的聚仙庵，庵後有一眼落胎泉。一個道人把著庵門，凡要取水的，都得送他花紅表禮。" },
    nv_palacewall: { name: "宮牆", desc: "女王宮城的紅牆。" },
    nv_palace: { name: "女王宮", desc: "西梁女國的王宮，金殿上坐著一位女王，兩旁站滿了女官，滿朝上下，沒有一個男子。" },
    nv_field: { name: "女國城郊", desc: "西梁女國的郊外，耕田的、趕集的，全是女子，見了男人都拍手笑道：「人種來了！人種來了！」" },
    nv_road: { name: "女國大街", desc: "女國的大街，兩旁店舖林立，賣東西的都是女子。" },
    nv_water: { name: "子母河", desc: "一條清亮亮的河，看著就叫人口渴。" },
    nv_river: { name: "子母河渡口", desc: "子母河的渡口，一個老艄婆撐著船。河水清澈見底。這國中女子年滿二十，就來喝這河裡的水，喝了便有身孕。" },
    nv_yi: { name: "迎陽驛", desc: "女國的驛館，驛丞是一位老婆婆，專門接待往來的客人。" },
  },
});

PLACES.push({
  id: "xihu", name: "西湖", kind: "scene", since: 24,
  origin: { x: -120, y: -60 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 32, maxDist: 72 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~~~~~",
    "~~~D~~~",
    "~~~D~~~",
    "hP.:.Jh",
    "...:...",
    "...:...",
    "...:...",
  ],
  legend: {
    "~": { tile: "water", room: "xh_lake" }, D: { tile: "pier", room: "xh_bridge" }, h: { tile: "house", room: "xh_wall" },
    P: { tile: "hut", room: "xh_shop" }, J: { tile: "hall", room: "xh_temple" }, ".": { tile: "lane", room: "xh_street" },
    ":": { tile: "road", room: "xh_road" },
  },
  rooms: {
    xh_lake: { name: "西湖", desc: "水光瀲灩的西湖，遠處雷峰塔的影子映在水裡。" },
    xh_bridge: { name: "斷橋", desc: "西湖上的斷橋，橋下湖水清清。一下雨，湖上煙雨濛濛，遊人都躲到橋頭去。" },
    xh_wall: { name: "院牆", desc: "臨湖人家的院牆。" },
    xh_shop: { name: "保安堂", desc: "一間生藥舖，櫃檯後面掛著許多藥斗子。舖裡一個年輕的主管，一位白衣娘子和一個青衣丫鬟。" },
    xh_temple: { name: "淨慈寺", desc: "湖邊一座古寺，香煙繚繞。一個老和尚手持禪杖，站在寺門前，望著保安堂的方向。" },
    xh_street: { name: "湖濱街", desc: "臨湖的街道，遊人如織。" },
    xh_road: { name: "蘇堤大路", desc: "通往西湖的大路，兩旁楊柳依依。" },
  },
});

// ---------- world generation 25: 襄陽王府 沖霄樓 (《三俠五義》 第九十九回起: 銅網陣, 盟書) ----------
PLACES.push({
  id: "xiangyang", name: "襄陽王府", kind: "scene", since: 25,
  origin: { x: 60, y: 120 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 34, maxDist: 74 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#T##WD#",
    "##N:..#",
    "###G###",
    "gg.:.gg",
    "gg.:.gg",
    "ggg:ggg",
  ],
  legend: {
    "#": { tile: "citywall", room: "xy_wall" }, T: { tile: "hall", room: "xy_tower" }, W: { tile: "hall", room: "xy_hall" },
    D: { tile: "hut", room: "xy_deng" }, N: { tile: "lane", room: "xy_net" }, ".": { tile: "lane", room: "xy_yard" },
    ":": { tile: "road", room: "xy_path" }, G: { tile: "gate", room: "xy_gate" }, g: { tile: "grass", room: "xy_out" },
  },
  rooms: {
    xy_wall: { name: "王府高牆", desc: "襄陽王府的高牆，牆頭上暗藏著弩機。" },
    xy_tower: { name: "沖霄樓", desc: "一座八角三層的高樓，樓頂懸著一個錦匣，據說裡面藏著襄陽王謀反的盟書。樓裡一片死寂。",
      finds: { item: "mengshu", text: "你踩著樑木，摸到樓頂那個錦匣，打開一看：一卷盟書，上面密密麻麻寫著與襄陽王同謀的人名！" } },
    xy_hall: { name: "銀安殿", desc: "襄陽王府的銀安殿，雕樑畫棟，比皇宮還要氣派。襄陽王趙爵坐在殿上，一臉陰沉。" },
    xy_deng: { name: "偏院", desc: "王府的偏院，一個瘦長的漢子在這裡練彈弓，彈子打得石壁砰砰響。" },
    xy_net: { name: "銅網陣", desc: "沖霄樓前的院子，看似平常，地底下卻佈滿了消息機關：一步踏錯，頭頂就落下一張銅網，網上全是倒鉤利刃。據說錦毛鼠白玉堂就喪身在這裡。" },
    xy_yard: { name: "王府內院", desc: "王府的內院，巡夜的家將來回走動。" },
    xy_path: { name: "王府甬道", desc: "王府的青石甬道。" },
    xy_gate: { name: "王府大門", desc: "襄陽王府的大門，門口站著一排披甲的家將。" },
    xy_out: { name: "襄陽城外", desc: "襄陽城外，遠遠望得見王府裡那座高聳的沖霄樓。" },
  },
});

// ---------- world generation 26: 界牌關 誅仙陣 (《封神演義》 第七十七、七十八回): 闡教 and 截教 face each other ----------
PLACES.push({
  id: "zhuxianzhen", misty: true, name: "誅仙陣", kind: "scene", since: 26,
  origin: { x: -60, y: 130 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 44, maxDist: 84 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "^^^^^^^",
    "^AzZzB^",
    "^z:::z^",
    "^^^:^^^",
    "gg.:.gg",
    "gg.:.gg",
    "ggg:ggg",
  ],
  legend: {
    "^": { tile: "stone", room: "zx_rock" }, A: { tile: "hut", room: "zx_chan" }, B: { tile: "hut", room: "zx_jie" },
    z: { tile: "grass", room: "zx_fog" }, Z: { tile: "floor", room: "zx_tai" }, ":": { tile: "road", room: "zx_path" },
    ".": { tile: "grass", room: "zx_camp" }, g: { tile: "grass", room: "zx_out" },
  },
  rooms: {
    zx_rock: { name: "山石", desc: "界牌關外的山石。" },
    zx_chan: { name: "蘆篷", desc: "闡教門人搭起的蘆篷，篷前慶雲繚繞，幾位仙人正在商議破陣。" },
    zx_jie: { name: "截教營", desc: "截教門人的營帳，旌旗上畫著奇形怪狀的符籙，萬仙來朝的聲勢。" },
    zx_fog: { name: "陣中殺氣", desc: "陣裡殺氣騰騰，陰風颯颯，冷霧飄飄，看不清前後左右。" },
    zx_tai: { name: "八卦臺", desc: "誅仙陣的中央，一座八卦臺，四面懸著四口寶劍：誅仙、戮仙、陷仙、絕仙。劍光一動，便是天仙也難逃。" },
    zx_path: { name: "陣門", desc: "誅仙陣的陣門，門上掛著一口寶劍，寒光逼人。" },
    zx_camp: { name: "關前", desc: "界牌關前，兩教的門人各守一邊，誰也不讓誰。" },
    zx_out: { name: "界牌關外", desc: "界牌關外的荒野。" },
  },
});

// ---------- world generation 27: 長葉林 (《說唐》: 程咬金劫皇槓, 秦瓊) ----------
PLACES.push({
  id: "changyelin", name: "長葉林", kind: "scene", since: 27,
  origin: { x: 130, y: 100 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 30, maxDist: 70 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "ttttttt",
    "tY.:.Qt",
    "ttL:Ltt",
    "ttL:Ltt",
    "ttt:ttt",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: {
    t: { tile: "tree", room: "cy_forest" }, Y: { tile: "hut", room: "cy_you" }, Q: { tile: "hut", room: "cy_qin" },
    ".": { tile: "lane", room: "cy_village" }, L: { tile: "lane", room: "cy_lin" }, ":": { tile: "road", room: "cy_road" },
    g: { tile: "grass", room: "cy_out" },
  },
  rooms: {
    cy_forest: { name: "密林", desc: "長葉林的密林，枝葉遮天，白天也陰森森的。" },
    cy_you: { name: "尤家莊", desc: "武南莊尤員外家，外面看是個財主莊院，後院卻藏著刀槍。一個黑臉大漢正在院裡掄斧頭。" },
    cy_qin: { name: "驛館", desc: "官道旁的驛館，一個黃臉漢子在這裡歇腳，身邊靠著一對熟銅鐧，門外拴著一匹黃驃馬。" },
    cy_village: { name: "村口", desc: "林邊的小村口。" },
    cy_lin: { name: "長葉林官道", desc: "官道穿過長葉林，兩旁樹木參天，正是剪徑的好去處。據說每年各州的皇槓銀兩，都要從這裡經過。" },
    cy_road: { name: "官道", desc: "通往長葉林的官道。" },
    cy_out: { name: "林外", desc: "長葉林外的田野。" },
  },
});

// ---------- world generation 28: 西南山村 (《聊齋志異·嬰寧》), 酆都 (《南遊記》 華光三下酆都), 武當山 (《北遊記》 真武) ----------
PLACES.push({
  id: "yingning", name: "西南山村", kind: "scene", since: 28,
  origin: { x: 140, y: -120 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 30, maxDist: 70 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "tthtt",
    "tYW.t",
    "tt:tt",
    "tt:tt",
    "tt:tt",
  ],
  legend: {
    t: { tile: "tree", room: "yn_woods" }, h: { tile: "house", room: "yn_wall" }, Y: { tile: "grass", room: "yn_yard" },
    W: { tile: "hut", room: "yn_house" }, ".": { tile: "grass", room: "yn_garden" }, ":": { tile: "road", room: "yn_path" },
  },
  rooms: {
    yn_woods: { name: "亂山", desc: "亂山合沓，空翠爽肌，寂無人行，只有鳥道。" },
    yn_wall: { name: "短牆", desc: "一道矮矮的土牆。" },
    yn_yard: { name: "嬰寧小院", desc: "門前都是絲柳，牆內桃杏尤繁，間以修竹，野鳥格磔其中。院子裡一架木香，一個少女在花下咯咯地笑。" },
    yn_house: { name: "茅屋", desc: "一間潔淨的茅屋，裀藉几榻，罔不潔澤。一位老婦人坐在榻上。" },
    yn_garden: { name: "後園", desc: "屋後一片小園，細草鋪氈，楊花糝徑。" },
    yn_path: { name: "山中小徑", desc: "一條蜿蜒的小徑，遙望谷底，叢花亂樹中，隱隱有個小里落。" },
  },
});

PLACES.push({
  id: "fengdu", misty: true, name: "酆都", kind: "scene", since: 28,
  origin: { x: -140, y: -120 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 40, maxDist: 80 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#####",
    "#PJD#",
    "##:##",
    "^^:^^",
    "^^:^^",
  ],
  legend: {
    "#": { tile: "citywall", room: "fd_wall" }, P: { tile: "hall", room: "fd_judge" }, J: { tile: "floor", room: "fd_prison" },
    D: { tile: "floor", room: "fd_gate" }, ":": { tile: "road", room: "fd_road" }, "^": { tile: "stone", room: "fd_rock" },
  },
  rooms: {
    fd_wall: { name: "陰牆", desc: "酆都城黑沉沉的城牆，牆上爬著鬼火。" },
    fd_judge: { name: "判官殿", desc: "判官殿上陰風慘慘，一位判官手執生死簿，案前跪滿了鬼魂。" },
    fd_prison: { name: "陰司地牢", desc: "酆都的地牢，鐵鍊叮噹，一個面目猙獰的婦人被鎖在柱子上，不停地喊餓。" },
    fd_gate: { name: "鬼門關", desc: "酆都的鬼門關，關前一個三隻眼的神將按著金磚，怒視著關內。" },
    fd_road: { name: "黃泉路", desc: "一條昏暗的路，兩旁開著血紅的彼岸花。" },
    fd_rock: { name: "陰山", desc: "陰森森的山石。" },
  },
});

PLACES.push({
  id: "wudang", name: "武當山", kind: "scene", since: 28,
  origin: { x: 0, y: 140 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 34, maxDist: 74 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^Z^^",
    "^M:^^",
    "^^:^^",
    "tt:tt",
    "tt:tt",
  ],
  legend: {
    "^": { tile: "stone", room: "wd_rock" }, Z: { tile: "hall", room: "wd_zixiao" }, M: { tile: "grass", room: "wd_well" },
    ":": { tile: "road", room: "wd_path" }, t: { tile: "tree", room: "wd_forest" },
  },
  rooms: {
    wd_rock: { name: "武當山", desc: "武當山七十二峰，峰峰朝向天柱。" },
    wd_zixiao: { name: "紫霄宮", desc: "武當山的紫霄宮，殿上供著一位披髮跣足、腳踏龜蛇的神將。" },
    wd_well: { name: "磨針井", desc: "山腰一口古井，井邊一塊大石，一個白髮老婆婆坐在石上，拿著一根鐵杵，一下一下地磨。" },
    wd_path: { name: "神道", desc: "上武當山的神道，石階一級一級往雲裡去。" },
    wd_forest: { name: "松林", desc: "山下的松林。" },
  },
});

// ---------- world generation 29: 華陰縣 (《聊齋志異·促織》): 鬥蟲 every day ----------
PLACES.push({
  id: "huayin", name: "華陰縣", kind: "scene", since: 29,
  origin: { x: 150, y: 20 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 28, maxDist: 66 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "hhhhhhh",
    "hYh.hCh",
    "h..:..h",
    "hBT:..h",
    "...:.G.",
    "...:...",
    "...:...",
  ],
  legend: {
    h: { tile: "house", room: "hy2_wall" }, Y: { tile: "hall", room: "hy2_yamen" }, C: { tile: "hut", room: "hy2_cheng" },
    ".": { tile: "lane", room: "hy2_street" }, ":": { tile: "road", room: "hy2_road" }, B: { tile: "hut", room: "hy2_wu" },
    T: { tile: "teahouse", room: "hy2_arena" }, G: { tile: "grass", room: "hy2_tomb" },
  },
  rooms: {
    hy2_wall: { name: "民居", desc: "華陰縣的民居。" },
    hy2_yamen: { name: "華陰縣衙", desc: "縣衙大堂，縣令為了討好上官，限期要百姓交上好蟋蟀，交不上的，就是一頓板子。" },
    hy2_cheng: { name: "成家", desc: "成名家徒四壁，連鍋都揭不開了。牆角放著幾個空蟲罐。" },
    hy2_street: { name: "華陰街上", desc: "華陰縣的街上，市中遊俠兒個個養著蟋蟀，籠子裡吱吱地叫。" },
    hy2_road: { name: "縣前大路", desc: "通往華陰縣的大路。" },
    hy2_wu: { name: "駝背巫家", desc: "村東一個駝背的女巫家裡，香案前垂著簾子，問卜的人在外面焚香拜祝。" },
    hy2_arena: { name: "鬥蟲場", desc: "一間茶館，中間擺著幾隻瓦盆，好事的少年圍著盆子吆喝下注，蟋蟀鳴聲此起彼落。" },
    hy2_tomb: { name: "古陵", desc: "村東大佛閣後的一座古陵，蒿萊叢生，亂石間蹲著一隻癩蛤蟆。草叢裡似乎有蟲鳴。",
      finds: { item: "qingxiangjinchi", text: "你循著蟲鳴撥開荊棘，只見一隻蟲伏在石下，巨身修尾，青項金翅——好一隻上等的促織！你屏住氣，用手一撲，把牠罩住了。" } },
  },
});

// ---------- world generation 30: 海外諸國 (《鏡花緣》 第十一至十四回: 君子國, 大人國) ----------
PLACES.push({
  id: "haiwai", misty: true, name: "海外諸國", kind: "scene", since: 30,
  origin: { x: -150, y: 20 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 40, maxDist: 80 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~~~~~",
    "JJ~P~DD",
    "JJ:::DD",
    "~~~:~~~",
    "bbb:bbb",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: {
    "~": { tile: "water", room: "hw_sea" }, J: { tile: "lane", room: "hw_junzi" }, P: { tile: "pier", room: "hw_ship" },
    D: { tile: "grass", room: "hw_daren" }, ":": { tile: "pier", room: "hw_plank" }, b: { tile: "sand", room: "hw_beach" },
    g: { tile: "grass", room: "hw_shore" },
  },
  rooms: {
    hw_sea: { name: "海上", desc: "茫茫大海，海外諸國像珠子一樣散在海上。" },
    hw_junzi: { name: "君子國", desc: "君子國的市集，人人衣冠整齊，好讓不爭。賣東西的說自己的貨不好、價錢太高，買東西的反說人家貨好價賤，硬要多給錢。" },
    hw_ship: { name: "林之洋的船", desc: "一艘販貨的海船，船頭一個商人在清點貨物，一位老舵工在看海圖。" },
    hw_daren: { name: "大人國", desc: "大人國的人，腳下都踏著一朵雲，雲的顏色隨心而生：光明正大的生彩雲，心術不正的生黑雲，想藏也藏不住。" },
    hw_plank: { name: "棧橋", desc: "連接各國的木棧橋。" },
    hw_beach: { name: "海灘", desc: "海邊的沙灘。" },
    hw_shore: { name: "海岸", desc: "通往海外諸國的海岸。" },
  },
});

// ---------- world generation 31: 《搜神記》 干將舊宅 (〈三王墓〉) and 庸嶺 (〈李寄〉) ----------
PLACES.push({
  id: "ganjiang", name: "干將舊宅", kind: "scene", since: 31,
  origin: { x: 160, y: 60 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 28, maxDist: 66 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^S^^",
    "hTFh^",
    "..:..",
    "..:..",
    "..:..",
  ],
  legend: {
    "^": { tile: "stone", room: "gj_hill" }, S: { tile: "grass", room: "gj_pine" }, h: { tile: "house", room: "gj_wall" },
    T: { tile: "hut", room: "gj_hall" }, F: { tile: "hut", room: "gj_forge" }, ".": { tile: "grass", room: "gj_field" },
    ":": { tile: "road", room: "gj_road" },
  },
  rooms: {
    gj_hill: { name: "南山", desc: "舊宅南面的山。" },
    gj_pine: { name: "堂後石上", desc: "屋後一塊大石，石上長著一棵老松，松根盤在石頭上。",
      finds: { item: "ganjiangjian", text: "你想起那句話：「出戶望南山，松生石上，劍在其背。」你繞到松樹背後，用斧子劈開松根——裡面藏著一口劍，寒光照人，正是干將的雄劍！" } },
    gj_wall: { name: "院牆", desc: "舊宅的院牆。" },
    gj_hall: { name: "舊宅堂屋", desc: "一間破舊的堂屋，堂前一根老柱，柱下墊著一塊石頭。一個婦人坐在堂中，望著南山發呆。" },
    gj_forge: { name: "劍爐", desc: "早已熄滅的劍爐，爐邊堆著冷了的鐵渣。這是干將當年為楚王鑄劍的地方，三年乃成。" },
    gj_field: { name: "楚地田野", desc: "楚國的田野。" },
    gj_road: { name: "鄉路", desc: "通往干將舊宅的小路。" },
  },
});

PLACES.push({
  id: "yongling", name: "庸嶺", kind: "scene", since: 31,
  origin: { x: -160, y: 60 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 32, maxDist: 70 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^C^^",
    "^h:L^",
    "..:..",
    "..:..",
    "..:..",
  ],
  legend: {
    "^": { tile: "stone", room: "yl_rock" }, C: { tile: "cave", room: "yl_cave" }, h: { tile: "house", room: "yl_house" },
    L: { tile: "hut", room: "yl_li" }, ".": { tile: "grass", room: "yl_field" }, ":": { tile: "road", room: "yl_path" },
  },
  rooms: {
    yl_rock: { name: "庸嶺", desc: "東越閩中的庸嶺，高數十里。" },
    yl_cave: { name: "蛇穴", desc: "嶺西北隰中的一個大穴，洞口腥風陣陣，地上散著白骨。據說洞裡的大蛇長七八丈，大十餘圍。" },
    yl_house: { name: "村舍", desc: "嶺下的村舍。" },
    yl_li: { name: "李家", desc: "將樂縣李誕的家。家裡有六個女兒，最小的叫李寄。" },
    yl_field: { name: "嶺下", desc: "庸嶺下的田野，村人說起那條大蛇，個個色變。" },
    yl_path: { name: "上嶺小路", desc: "通往蛇穴的小路，路邊有一座祭蛇的小廟。" },
  },
});

// ---------- world generation 32: 瓜洲渡口 (《警世通言·杜十娘怒沉百寶箱》) ----------
PLACES.push({
  id: "guazhou", name: "瓜洲渡口", kind: "scene", since: 32,
  origin: { x: 160, y: -20 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 30, maxDist: 70 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~~~~~",
    "~LP~PS~",
    "~~:::~~",
    "bbb:bbT",
    "ggg:ggg",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: {
    "~": { tile: "water", room: "gz_river" }, L: { tile: "pier", room: "gz_liboat" }, S: { tile: "pier", room: "gz_sunboat" },
    P: { tile: "pier", room: "gz_plank" }, ":": { tile: "pier", room: "gz_dock" }, b: { tile: "sand", room: "gz_bank" },
    T: { tile: "teahouse", room: "gz_inn" }, g: { tile: "grass", room: "gz_shore" },
  },
  rooms: {
    gz_river: { name: "大江", desc: "瓜洲渡口外的大江，月色下波光粼粼。" },
    gz_liboat: { name: "李甲的船", desc: "一條雇來的客船，艙裡一個描金文具箱擺在角落，鎖得嚴嚴實實。一位美麗的女子倚著船窗，望著江上的月亮。" },
    gz_sunboat: { name: "孫富的船", desc: "一條華麗的大船，艙中擺著酒席，一個穿綢裹緞的鹽商正自斟自飲，眼睛不時瞟向鄰船。" },
    gz_plank: { name: "跳板", desc: "船與船之間搭著的跳板。" },
    gz_dock: { name: "瓜洲渡口", desc: "瓜洲渡口，大小船隻泊在岸邊，等著過江。" },
    gz_bank: { name: "江岸", desc: "江邊的沙岸。" },
    gz_inn: { name: "江邊酒樓", desc: "渡口邊的一座酒樓，過往客商在這裡吃酒歇腳。" },
    gz_shore: { name: "瓜洲鎮外", desc: "瓜洲鎮外的田野。" },
  },
});

// ---------- world generation 33: 滄州 (《閱微草堂筆記》: 河中石獸, 曹竹虛之縊鬼) ----------
PLACES.push({
  id: "cangzhou", name: "滄州", kind: "scene", since: 33,
  origin: { x: -160, y: -20 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 30, maxDist: 70 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "U~~~~~~",
    "uKr~~~d",
    "uu:~~dD",
    "hS:...h",
    "hH:...h",
    "...:...",
    "...:...",
  ],
  legend: {
    "~": { tile: "water", room: "cz_river" }, U: { tile: "sand", room: "cz_up" }, u: { tile: "sand", room: "cz_upbank" },
    K: { tile: "hall", room: "cz_temple" }, r: { tile: "sand", room: "cz_bank" }, d: { tile: "sand", room: "cz_downbank" },
    D: { tile: "sand", room: "cz_down" }, ":": { tile: "road", room: "cz_road" }, ".": { tile: "grass", room: "cz_field" },
    h: { tile: "house", room: "cz_wall" }, S: { tile: "hut", room: "cz_study" }, H: { tile: "hut", room: "cz_school" },
  },
  rooms: {
    cz_river: { name: "河", desc: "滄州南的一條大河，河水渾黃，水底是鬆軟的流沙。" },
    cz_up: { name: "上游河灘", desc: "河的上游，沙灘上的流沙被水沖出一個個坑窪，石頭都半埋在沙裡。",
      finds: { item: "shishou", text: "你沿著上游的河灘一路找去，在一處水深的沙窩裡，竟摸到了一塊石頭——是那對石獸中的一隻！牠在河底，居然逆著水往上游滾了好幾里。" } },
    cz_upbank: { name: "上游河岸", desc: "往上游去的河岸。" },
    cz_temple: { name: "河干寺", desc: "河邊一座古寺，山門已經坍了一角。據說十多年前山門倒塌，兩隻石獸一起掉進了河裡。" },
    cz_bank: { name: "寺前河岸", desc: "寺前的河岸，石獸就是從這裡掉下去的。" },
    cz_downbank: { name: "下游河岸", desc: "往下游去的河岸。" },
    cz_down: { name: "下游河灘", desc: "河的下游，寺裡的僧人曾划著小船、拖著鐵鈀，在這裡找了十幾里，什麼也沒找到。" },
    cz_road: { name: "滄州大路", desc: "滄州城外的大路。" },
    cz_field: { name: "滄州郊外", desc: "滄州郊外的田地。" },
    cz_wall: { name: "院牆", desc: "宅子的院牆。" },
    cz_study: { name: "書齋", desc: "一間空了很久的書齋，據說夜裡不乾淨，主人家誰也不敢住。" },
    cz_school: { name: "設帳處", desc: "一位講學先生在這裡設帳教書，滿口道理。" },
  },
});

// ---------- world generation 34: 南陽 宛市 (《列異傳》 / 《搜神記》 宋定伯捉鬼) ----------
PLACES.push({
  id: "wanshi", name: "宛市", kind: "scene", since: 34,
  origin: { x: 0, y: -150 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 28, maxDist: 66 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhMhh",
    "~~R~~",
    "..:..",
    "..N..",
    "..:..",
  ],
  legend: {
    h: { tile: "house", room: "ws_house" }, M: { tile: "lane", room: "ws_market" }, "~": { tile: "water", room: "ws_river" },
    R: { tile: "pier", room: "ws_ford" }, ".": { tile: "grass", room: "ws_field" }, ":": { tile: "road", room: "ws_road" },
    N: { tile: "road", room: "ws_night" },
  },
  rooms: {
    ws_house: { name: "宛城民居", desc: "宛城的民居。" },
    ws_market: { name: "宛市", desc: "南陽宛城的市集，天還沒亮，賣菜的、賣羊的已經擺開了攤子。" },
    ws_river: { name: "河水", desc: "一條不深不淺的河。" },
    ws_ford: { name: "渡水處", desc: "河上一處淺灘，可以涉水過去。" },
    ws_field: { name: "南陽郊外", desc: "南陽郊外的田野。" },
    ws_road: { name: "往宛市的路", desc: "通往宛市的大路。" },
    ws_night: { name: "夜路", desc: "一段荒僻的夜路，月黑風高，四下無人。" },
  },
});

// ---------- world generation 35: 華山雲臺峰 (李復言〈杜子春〉) and 藍橋驛 (裴鉶〈裴航〉) ----------
PLACES.push({
  id: "yuntaifeng", name: "華山雲臺峰", kind: "scene", since: 35,
  origin: { x: 170, y: -100 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 34, maxDist: 74 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^D^^",
    "^^:^^",
    "^^:^^",
    "tt:tt",
    "tt:tt",
  ],
  legend: {
    "^": { tile: "stone", room: "yt2_rock" }, D: { tile: "hall", room: "yt2_dan" }, ":": { tile: "road", room: "yt2_path" },
    t: { tile: "tree", room: "yt2_pine" },
  },
  rooms: {
    yt2_rock: { name: "華山", desc: "華山的絕壁，雲氣在腳下翻湧。" },
    yt2_dan: { name: "丹房", desc: "雲臺峰頂四十里處，一座屋室嚴潔非常人居。堂中一座藥爐，高九尺餘，紫焰光發，灼煥窗戶。爐前鋪著一張虎皮，正對西壁。" },
    yt2_path: { name: "雲臺峰山道", desc: "上雲臺峰的山道，彩雲遙覆，驚鶴飛翔。" },
    yt2_pine: { name: "松林", desc: "峰下的古松林。" },
  },
});

PLACES.push({
  id: "lanqiao", name: "藍橋驛", kind: "scene", since: 35,
  origin: { x: -170, y: -100 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 30, maxDist: 70 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~B~~",
    "hY:Mh",
    "..:..",
    "..:..",
    "..:..",
  ],
  legend: {
    "~": { tile: "water", room: "lq_river" }, B: { tile: "pier", room: "lq_bridge" }, h: { tile: "house", room: "lq_wall" },
    Y: { tile: "hut", room: "lq_hut" }, M: { tile: "hut", room: "lq_jade" }, ".": { tile: "grass", room: "lq_field" },
    ":": { tile: "road", room: "lq_road" },
  },
  rooms: {
    lq_river: { name: "藍溪", desc: "藍橋下的溪水。" },
    lq_bridge: { name: "藍橋", desc: "藍溪上一座小橋，橋邊是驛站。" },
    lq_wall: { name: "茅舍短牆", desc: "茅舍的短牆。" },
    lq_hut: { name: "茅舍", desc: "路旁三四間低矮的茅屋，一個老婦人在門口緝麻苧。簾子後面，露出一雙玉樣的手。" },
    lq_jade: { name: "玉器舖", desc: "一間小小的玉器舖，老掌櫃守著一櫃子玉器，最裡面的錦盒從不打開。" },
    lq_field: { name: "藍橋郊外", desc: "藍橋附近的田野。" },
    lq_road: { name: "驛路", desc: "通往藍橋驛的大路。" },
  },
});

// ---------- world generation 36: 臨安 (《醒世恆言·賣油郎獨佔花魁》; 歐陽修〈賣油翁〉) ----------
PLACES.push({
  id: "linan", name: "臨安", kind: "scene", since: 36,
  origin: { x: 150, y: 150 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 30, maxDist: 72 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~B~~",
    "SQ:WS",
    "hO:Th",
    "..:..",
    "..:..",
  ],
  legend: {
    "~": { tile: "water", room: "la_lake" }, B: { tile: "pier", room: "la_boat" }, S: { tile: "grass", room: "la_shore" },
    Q: { tile: "hall", room: "la_temple" }, ":": { tile: "road", room: "la_street" }, W: { tile: "house", room: "la_wang" },
    h: { tile: "house", room: "la_house" }, O: { tile: "hut", room: "la_oil" }, T: { tile: "house", room: "la_meiniang" },
    ".": { tile: "grass", room: "la_field" },
  },
  rooms: {
    la_lake: { name: "西湖", desc: "臨安城外的西湖，湖光山色。" },
    la_boat: { name: "湖船", desc: "西湖上一艘華麗的遊船，船頭掛著「吳」字燈籠，艙裡猜拳行令，鬧哄哄的。" },
    la_shore: { name: "湖岸", desc: "西湖邊的湖岸，楊柳成行。" },
    la_temple: { name: "昭慶寺", desc: "西湖邊的昭慶寺，香火鼎盛，寺裡的和尚常要買油點燈。" },
    la_street: { name: "臨安大街", desc: "臨安城的大街，車馬往來，叫賣聲不絕。" },
    la_wang: { name: "王九媽家", desc: "湧金門內一座臨湖的大宅，門前車馬不斷。院裡隱隱傳來琴聲。" },
    la_house: { name: "臨安民居", desc: "臨安城的民居。" },
    la_oil: { name: "朱十老油坊", desc: "一間小小的油坊，牆邊排著幾隻油桶，門口歇著一副油擔。一個老人在櫃後算帳。" },
    la_meiniang: { name: "花魁繡房", desc: "王九媽家樓上的一間繡房，香氣襲人，床邊一張琴桌，桌上擺著一隻茶壺。" },
    la_field: { name: "臨安郊外", desc: "臨安城外的田野。" },
  },
});

// ---------- world generation 37: 洞庭紅 (《初刻拍案驚奇·轉運漢遇巧洞庭紅》) and 鳳臺 (《列仙傳·蕭史》) ----------
PLACES.push({
  id: "dongtinghong", name: "蘇州閶門", kind: "scene", since: 37,
  origin: { x: -150, y: 150 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 32, maxDist: 74 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~~~~~",
    "~JJI~~~",
    "~~~~~~~",
    "~~~~~~~",
    "sMsDsBs",
    "...:...",
    "...:...",
  ],
  legend: {
    "~": { tile: "water", room: "dt_sea" }, J: { tile: "lane", room: "dt_jiling" }, I: { tile: "sand", room: "dt_island" },
    s: { tile: "sand", room: "dt_shore" }, M: { tile: "lane", room: "dt_market" }, D: { tile: "pier", room: "dt_dock" },
    B: { tile: "hut", room: "dt_persian" }, ".": { tile: "grass", room: "dt_field" }, ":": { tile: "road", room: "dt_road" },
  },
  rooms: {
    dt_sea: { name: "大海", desc: "茫茫大海，望不見邊。" },
    dt_jiling: { name: "吉零國市", desc: "海外吉零國的市集，人人穿著短衣，說著聽不懂的話。他們從沒見過紅橘子，圍著看稀奇。" },
    dt_island: { name: "荒島", desc: "海中一座無人的荒島，沙灘上長著些野草。草叢裡隱隱約約，像是伏著一張床那麼大的什麼東西。",
      finds: { item: "tuolongke", text: "你撥開野草，竟是一隻大龜殼，大得像一張床。你想：「拿回去做張床，倒也是件稀罕的東西。」費了好大力氣，才把它拖了出來。" } },
    dt_shore: { name: "閶門海邊", desc: "蘇州閶門外的江海口，海風帶著鹹味。" },
    dt_market: { name: "閶門市", desc: "閶門外的市集，筐筐都是太湖洞庭山出的紅橘子，色澤如火，叫做洞庭紅。" },
    dt_dock: { name: "海船碼頭", desc: "一艘大海船正要出洋，一夥客商正往船上搬貨。" },
    dt_persian: { name: "波斯胡商店", desc: "一間掛著異國織毯的店，坐著一個高鼻深目的胡商，滿屋的珠寶香料。" },
    dt_field: { name: "蘇州郊外", desc: "蘇州城外的田野。" },
    dt_road: { name: "往閶門的路", desc: "通往閶門的大路。" },
  },
});

PLACES.push({
  id: "fengtai", name: "秦宮鳳臺", kind: "scene", since: 37,
  origin: { x: 0, y: 160 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 32, maxDist: 74 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhFhh",
    "hG:Hh",
    "..:..",
    "..:..",
    "..:..",
  ],
  legend: {
    h: { tile: "house", room: "ft_wall" }, F: { tile: "stone", room: "ft_tai" }, G: { tile: "hall", room: "ft_gong" },
    H: { tile: "hut", room: "ft_lou" }, ":": { tile: "road", room: "ft_road" }, ".": { tile: "grass", room: "ft_field" },
  },
  rooms: {
    ft_wall: { name: "宮牆", desc: "秦宮高高的宮牆。" },
    ft_tai: { name: "鳳臺", desc: "秦穆公為女兒築的高臺，臺上空空蕩蕩，四面無遮，夜裡月光照得一片雪白。" },
    ft_gong: { name: "秦宮", desc: "秦穆公的宮殿，殿上陳列著鐘鼎，氣象莊嚴。" },
    ft_lou: { name: "弄玉樓", desc: "公主弄玉的小樓，窗前掛著一支玉簫。" },
    ft_road: { name: "宮前大道", desc: "通往秦宮的大道。" },
    ft_field: { name: "雍城郊外", desc: "雍城外的原野。" },
  },
});

// ---------- world generation 39: 靈石礦脈 and its 坊市 (修士 trade in 靈石) ----------
PLACES.push({
  id: "lingkuangmai", misty: true, name: "靈石礦脈", kind: "scene", since: 39,
  origin: { x: 120, y: -170 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 36, maxDist: 80 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "KKKKK",
    "K...K",
    "hF:Xh",
    "..:..",
    "..:..",
  ],
  legend: {
    K: { tile: "lingkuang", room: "lk_vein" }, ".": { tile: "road", room: "lk_cave" }, h: { tile: "house", room: "lk_wall" },
    F: { tile: "hut", room: "lk_shop" }, ":": { tile: "road", room: "lk_street" }, X: { tile: "hut", room: "lk_bank" },
  },
  rooms: {
    lk_vein: { name: "靈石礦脈", desc: "山腹裡的岩壁上嵌著一塊塊半透明的石頭，隱隱透出淡青色的光，摸上去冰涼，帶著一股說不出的清氣。" },
    lk_cave: { name: "礦洞", desc: "開在山腹裡的礦洞，四壁鑿痕累累。洞裡的空氣格外清新，叫人精神一振。" },
    lk_wall: { name: "坊市石牆", desc: "坊市的石牆。" },
    lk_shop: { name: "坊市丹舖", desc: "一間小小的丹舖，架上擺滿貼著紅籤的玉瓶。這裡的東西只收靈石，不收銀子。" },
    lk_street: { name: "坊市", desc: "礦洞外自然形成的一條小市集，來往的多是修道之人，討價還價說的都是靈石。" },
    lk_bank: { name: "兌換舖", desc: "一間兌換舖，櫃上擺著一桿秤和一盤靈石，凡人修士都來這裡兌換。" },
  },
});

// ---------- world generation 40: 漢陽江口 (《警世通言·俞伯牙摔琴謝知音》) ----------
PLACES.push({
  id: "hanyangjiang", name: "漢陽江口", kind: "scene", since: 40,
  origin: { x: -150, y: 60 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 30, maxDist: 76 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~",
    "~~B~~",
    "ss:sG",
    "..:.V",
    "..:..",
  ],
  legend: {
    "~": { tile: "water", room: "hy_river" }, B: { tile: "pier", room: "hy_boat" }, s: { tile: "sand", room: "hy_shore" },
    ":": { tile: "road", room: "hy_path" }, G: { tile: "stone", room: "hy_grave" }, V: { tile: "hut", room: "hy_village" },
    ".": { tile: "grass", room: "hy_hill" },
  },
  rooms: {
    hy_river: { name: "漢陽江", desc: "江水浩浩蕩蕩，往東流去。" },
    hy_boat: { name: "官船", desc: "一條晉國的大官船，泊在山崖之下。船頭擺著一張几案，案上一具瑤琴，琴尾有焦痕。" },
    hy_shore: { name: "江邊", desc: "江邊的沙灘，崖下一片蘆葦，夜裡江風吹得颯颯作響。" },
    hy_path: { name: "江口小路", desc: "從江口通往馬安山的一條小路，常有樵夫挑柴走過。" },
    hy_grave: { name: "江邊新墳", desc: "江邊一座新墳，墳前立著一塊小石碑，對著江面。" },
    hy_village: { name: "集賢村", desc: "馬安山下的一個小村子，十來戶人家，多半靠打柴過活。村口一間茅屋，住著一位老人。" },
    hy_hill: { name: "馬安山", desc: "江邊的一座小山，山上樹木蔥蘢，樵徑縱橫。" },
  },
});

// ---------- world generation 40: 灌園 (《醒世恆言·灌園叟晚逢仙女》) ----------
PLACES.push({
  id: "guanyuansou", name: "長樂村花園", kind: "scene", since: 40,
  origin: { x: 60, y: 150 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 30, maxDist: 76 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "FFFhZ",
    "FFHh:",
    "FF:::",
    "..:..",
    "..:..",
  ],
  legend: {
    F: { tile: "grass", room: "gy_garden" }, H: { tile: "hut", room: "gy_hut" }, h: { tile: "house", room: "gy_wall" },
    Z: { tile: "hall", room: "gy_zhang" }, ":": { tile: "road", room: "gy_road" }, ".": { tile: "grass", room: "gy_field" },
  },
  rooms: {
    gy_garden: { name: "秋家花園", desc: "一座不大的花園，四時花卉開得錦簇一般：牡丹、芍藥、海棠、木香，一層一層，香氣撲鼻。籬邊插著竹竿，掛著一面小鑼，是用來嚇鳥的。" },
    gy_hut: { name: "茅屋", desc: "秋老兒的三間茅屋，屋裡除了鋤頭水桶，便是一張舊竹床。" },
    gy_wall: { name: "院牆", desc: "張家莊的院牆，又高又厚。" },
    gy_zhang: { name: "張家莊", desc: "城裡宦家子弟張委的莊院，門前拴著幾匹馬，院裡傳出喝酒划拳的聲音。" },
    gy_road: { name: "村路", desc: "長樂村的村路，一邊是秋家的花園，一邊是張家莊的院牆。" },
    gy_field: { name: "長樂村", desc: "平江府東門外的長樂村，田畝之間，桑麻遍野。" },
  },
});

// ---------- world generation 40: 萬鏡樓 (董說《西遊補》: 青青世界, 鯖魚之夢) ----------
PLACES.push({
  id: "wanjinglou", misty: true, name: "青青世界", kind: "scene", since: 40,
  origin: { x: -60, y: -160 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 36, maxDist: 80 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "GGG..",
    "GMGW.",
    "GGG:X",
    "..::.",
    "..:..",
  ],
  legend: {
    G: { tile: "glass", room: "wj_glass" }, M: { tile: "floor", room: "wj_mirror" }, W: { tile: "hall", room: "wj_tower" },
    X: { tile: "temple", room: "wj_xukong" }, ":": { tile: "road", room: "wj_road" }, ".": { tile: "grass", room: "wj_field" },
  },
  rooms: {
    wj_glass: { name: "鏡壁", desc: "一面接一面的鏡子，照得四下裡都是你自己。" },
    wj_mirror: { name: "鏡中", desc: "你站在一面鏡子裡頭。四面八方又都是鏡子，每面鏡子裡各是一個世界：有的照見古人，有的照見未來，有的照見你自己小時候。看得久了，竟分不清哪一個是真的你。" },
    wj_tower: { name: "萬鏡樓", desc: "一座高樓，四壁團團嵌著百萬面鏡子，大的有一丈，小的只有銅錢大，每一面都在發光。" },
    wj_xukong: { name: "虛空殿", desc: "一間空空的小殿，殿中什麼也沒有，只有一個人坐在蒲團上，似睡非睡。" },
    wj_road: { name: "青青世界", desc: "一座牌樓上寫著「青青世界」四個大字。牌樓後的路兩邊，花是青的，樹是青的，連天也是青的。" },
    wj_field: { name: "青青原野", desc: "一片青色的原野，靜得聽不到一點聲音，像在夢裡一樣。" },
  },
});

// ---------- world generation 41: 緱氏山 (《列仙傳·王子喬》) ----------
PLACES.push({
  id: "goushishan", name: "緱氏山", kind: "scene", since: 41,
  origin: { x: 150, y: 120 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 32, maxDist: 78 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "..S..",
    "..:..",
    "K.:..",
    "..:.V",
    "..:..",
  ],
  legend: {
    S: { tile: "stone", room: "gs_song" }, ":": { tile: "road", room: "gs_path" }, K: { tile: "stone", room: "gs_peak" },
    V: { tile: "hut", room: "gs_village" }, ".": { tile: "grass", room: "gs_slope" },
  },
  rooms: {
    gs_song: { name: "嵩高山", desc: "嵩高山上，雲氣繚繞，松風陣陣。夜深時，隱隱約約有笙聲從雲裡傳來，像鳳凰在叫。" },
    gs_path: { name: "伊洛山道", desc: "伊水、洛水之間的一條山道，彎彎曲曲通上嵩高山。" },
    gs_peak: { name: "緱氏山巔", desc: "緱氏山的山頭，四面望去，一片空曠，只有一塊大石，像是等人坐的。" },
    gs_village: { name: "緱氏村", desc: "緱氏山下的小村，村口一間草堂，堂上供著一位王子的牌位，香火不斷。" },
    gs_slope: { name: "山坡", desc: "長滿野草的山坡。" },
  },
});

// ---------- world generation 41: 新野 and 博望坡 (《三國演義》 第三十九回 博望坡軍師初用兵) ----------
PLACES.push({
  id: "bowangpo", name: "博望坡", kind: "scene", since: 41,
  origin: { x: -130, y: -110 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 34, maxDist: 80 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "hhYhhh.",
    "hh:hhC.",
    "hhGhh:.",
    "..::::.",
    "...:VVV",
    "...:VVV",
    "...:...",
  ],
  legend: {
    h: { tile: "citywall", room: "xn_wall" }, Y: { tile: "hall", room: "xn_yamen" }, G: { tile: "gate", room: "xn_gate" },
    C: { tile: "hall", room: "bw_camp" }, ":": { tile: "road", room: "bw_road" }, V: { tile: "grass", room: "bw_valley" },
    ".": { tile: "grass", room: "bw_field" },
  },
  rooms: {
    xn_wall: { name: "新野城牆", desc: "新野是個小縣，城牆不高，牆上的垛口有好幾處已經塌了。" },
    xn_yamen: { name: "新野縣衙", desc: "劉皇叔暫駐的縣衙，堂上掛著一幅地圖，一位頭戴綸巾的年輕人正對著地圖出神。" },
    xn_gate: { name: "新野城門", desc: "新野的城門，守門的兵卒不多，城門口的吊橋吱吱呀呀地響。" },
    bw_camp: { name: "夏侯惇營", desc: "曹軍的大營，旌旗如林，一面大旗上寫著斗大一個「夏」字。" },
    bw_road: { name: "官道", desc: "通往新野的官道，路邊豎著一塊石碑：博望坡。" },
    bw_valley: { name: "博望坡", desc: "博望坡下，兩山夾著一條窄窄的山路。左邊是豫山，右邊是安林，路旁蘆葦乾枯，一點就著。" },
    bw_field: { name: "博望郊野", desc: "博望一帶的郊野，四下裡一片枯黃。" },
  },
});

// ---------- world generation 41: 鄉市 (《聊齋志異·種梨》) ----------
PLACES.push({
  id: "zhongli", name: "鄉市", kind: "scene", since: 41,
  origin: { x: 40, y: -150 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 28, maxDist: 74 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhhhh",
    "hM:Th",
    "..:..",
    "..:..",
    "..:..",
  ],
  legend: {
    h: { tile: "house", room: "zl_house" }, M: { tile: "store", room: "zl_stall" }, ":": { tile: "road", room: "zl_market" },
    T: { tile: "teahouse", room: "zl_tea" }, ".": { tile: "grass", room: "zl_field" },
  },
  rooms: {
    zl_house: { name: "市房", desc: "市集兩邊的鋪面。" },
    zl_stall: { name: "梨車", desc: "一個鄉下人推著一車梨來市上賣，梨又甜又香，他把價錢喊得老高。" },
    zl_market: { name: "鄉市", desc: "鄉間的市集，趕集的人摩肩接踵，吆喝聲此起彼落。" },
    zl_tea: { name: "市口茶棚", desc: "市口的茶棚，趕集的人在這裡歇腳喝茶，看熱鬧。" },
    zl_field: { name: "鄉野", desc: "市集外的田野。" },
  },
});

// ---------- world generation 42: 淳于棼宅 (李公佐〈南柯太守傳〉) ----------
PLACES.push({
  id: "nanke", misty: true, name: "淳于棼宅", kind: "scene", since: 42,
  origin: { x: 170, y: 40 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 30, maxDist: 78 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhHhh",
    "hP:Kh",
    "..:..",
    "..:..",
    "..:..",
  ],
  legend: {
    h: { tile: "house", room: "nk_wall" }, H: { tile: "hall", room: "nk_hall" }, P: { tile: "floor", room: "nk_porch" },
    K: { tile: "grass", room: "nk_huai" }, ":": { tile: "lane", room: "nk_yard" }, ".": { tile: "grass", room: "nk_field" },
  },
  rooms: {
    nk_wall: { name: "院牆", desc: "淳于家的院牆，牆頭爬滿了青苔。" },
    nk_hall: { name: "正堂", desc: "淳于棼家的正堂，酒罈子東倒西歪，桌上還擺著昨夜的殘杯。" },
    nk_porch: { name: "東廡", desc: "堂東的廊廡，廊下放著一張竹榻，涼風習習，正好睡覺。" },
    nk_huai: { name: "古槐", desc: "宅南一株大古槐，枝幹修長，濃陰數畝。樹根底下有一個小穴，螞蟻進進出出，排得整整齊齊，像一隊隊兵馬。" },
    nk_yard: { name: "院子", desc: "淳于家的院子，從這裡望得見宅南那株古槐。" },
    nk_field: { name: "廣陵郊外", desc: "廣陵郡東十里的郊野。" },
  },
});

// ---------- world generation 42: 幫源洞 (《水滸傳》 征方臘) ----------
PLACES.push({
  id: "banyuandong", name: "幫源洞", kind: "scene", since: 42,
  origin: { x: -170, y: 20 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 36, maxDist: 80 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhFhh",
    "hhDhh",
    "..:..",
    "T.:.S",
    "..:..",
  ],
  legend: {
    h: { tile: "citywall", room: "fl_cliff" }, F: { tile: "hall", room: "fl_hall" }, D: { tile: "cave", room: "fl_gate" },
    ":": { tile: "road", room: "fl_road" }, T: { tile: "temple", room: "fl_temple" }, S: { tile: "hut", room: "fl_camp" },
    ".": { tile: "grass", room: "fl_field" },
  },
  rooms: {
    fl_cliff: { name: "清溪山崖", desc: "幫源洞外的山崖，壁立千仞，只有一條路通進洞去。" },
    fl_hall: { name: "幫源洞金殿", desc: "方臘在洞中修的宮殿，金碧輝煌，殿上一張龍椅，兩旁站著他封的文武百官。" },
    fl_gate: { name: "幫源洞口", desc: "睦州清溪縣的幫源洞口，洞口窄狹，一夫當關，萬夫莫開。洞前堆著鹿角拒馬。" },
    fl_road: { name: "清溪道", desc: "通往幫源洞的山道，路邊盡是燒焦的旗號和斷槍。" },
    fl_temple: { name: "六和寺", desc: "錢塘江邊的六和寺，寺前江面空闊。到了八月十五，潮水從海上湧來，聲如雷震。" },
    fl_camp: { name: "宋軍大營", desc: "宋江征方臘的大營，營中掛著一面「替天行道」的舊旗，旗角已經破了。" },
    fl_field: { name: "清溪郊野", desc: "睦州清溪一帶的山野。" },
  },
});

// ---------- world generation 43: 開封府 and 陳州 (《三俠五義》: 包公, 陳州放糧, 狸貓換太子) ----------
PLACES.push({
  id: "kaifengfu", name: "開封府", kind: "scene", since: 43,
  origin: { x: 30, y: 170 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 40, maxDist: 84 }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "hhhhhhh",
    "hWhHhGh",
    "h.:::.h",
    "hh:::hh",
    "...:...",
    "...:...",
    "...:...",
  ],
  legend: {
    h: { tile: "citywall", room: "kf_wall" }, H: { tile: "hall", room: "kf_hall" }, W: { tile: "house", room: "kf_study" },
    G: { tile: "house", room: "kf_zha" }, ":": { tile: "road", room: "kf_yard" }, ".": { tile: "grass", room: "kf_out" },
  },
  rooms: {
    kf_wall: { name: "府牆", desc: "開封府的高牆，牆頭插著一面「肅靜」、一面「迴避」的牌子。" },
    kf_hall: { name: "開封府大堂", desc: "大堂正中高懸一塊匾額，上書「正大光明」。案後端坐著一位黑面長鬚的大人，額上一彎月牙。兩旁衙役手執水火棍，齊聲喊著「威——武——」。" },
    kf_study: { name: "公孫先生書房", desc: "滿架的卷宗和醫書，一個清瘦的先生正在燈下翻看舊案。" },
    kf_zha: { name: "鍘房", desc: "屋裡並排放著三口鍘刀：龍頭鍘、虎頭鍘、狗頭鍘，刀口上蓋著黃布。龍頭鍘鍘皇親國戚，虎頭鍘鍘貪官污吏，狗頭鍘鍘土豪惡霸。" },
    kf_yard: { name: "府衙院子", desc: "開封府的院子，告狀的百姓在廊下排著隊，一面鳴冤鼓立在門邊。" },
    kf_out: { name: "府前大街", desc: "開封府前的大街，人來人往，小販吆喝，說起包青天，人人豎起大拇指。" },
  },
});
PLACES.push({
  id: "chenzhou", name: "陳州", kind: "scene", since: 43,
  origin: { x: -40, y: 175 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 44, maxDist: 88 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhRhh",
    "hY:Lh",
    "..:.K",
    "..:..",
    "..:..",
  ],
  legend: {
    h: { tile: "house", room: "cz2_wall" }, R: { tile: "hall", room: "cz2_ruanhong" }, Y: { tile: "road", room: "cz2_yard" },
    ":": { tile: "road", room: "cz2_street" }, L: { tile: "house", room: "cz2_granary" }, K: { tile: "hut", room: "cz2_yao" },
    ".": { tile: "grass", room: "cz2_field" },
  },
  rooms: {
    cz2_wall: { name: "陳州民居", desc: "陳州的民房，家家戶戶門窗緊閉，聽說是遭了荒年，又遇上了惡官。" },
    cz2_ruanhong: { name: "軟紅堂", desc: "安樂侯龐昱在陳州修的花園，雕樑畫棟，絲竹之聲不絕。據說是拿賑災的錢修的。" },
    cz2_yard: { name: "侯府前院", desc: "軟紅堂前的院子，家丁一個個挺胸凸肚，凶神惡煞。" },
    cz2_street: { name: "陳州大街", desc: "陳州的大街，饑民扶老攜幼，沿街乞討，餓得有氣無力。" },
    cz2_granary: { name: "賑糧倉", desc: "朝廷撥來賑災的糧倉，倉門卻上了大鎖，門口貼著安樂侯的封條。" },
    cz2_yao: { name: "天齊廟破窯", desc: "城外天齊廟後的一座破窯，又黑又潮。窯裡住著一個雙目失明的老婦人，靠一個窮小子討飯養活。",
      finds: { item: "jinwan", text: "你在窯角的草堆底下摸到一個小布包，裡面是一顆金丸，丸上刻著一行細字：玉宸宮李妃。" } },
    cz2_field: { name: "陳州郊外", desc: "陳州城外，田地龜裂，顆粒無收。" },
  },
});

// ---------- world generation 44: 皇城 (the throne: 禪讓, 謀反, 收買) ----------
PLACES.push({
  id: "huangcheng", name: "皇城", kind: "scene", since: 44,
  origin: { x: 100, y: -170 }, spawn: { x: 0, y: 1 },
  scatter: { minDist: 60, maxDist: 100 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhThh",
    "hP:Bh",
    "..G..",
    "..:..",
    "..:..",
  ],
  legend: {
    h: { tile: "citywall", room: "jl_wall" }, T: { tile: "hall", room: "jl_hall" }, P: { tile: "house", room: "jl_pang" },
    B: { tile: "house", room: "jl_camp" }, G: { tile: "gate", room: "jl_gate" }, ":": { tile: "road", room: "jl_road" },
    ".": { tile: "grass", room: "jl_out" },
  },
  rooms: {
    jl_wall: { name: "宮牆", desc: "朱紅的宮牆，高得望不見頂，牆頭的琉璃瓦在日頭下閃著金光。" },
    jl_hall: { name: "金鑾殿", desc: "金鑾殿上，正中一張蟠龍寶座，兩旁站著文武百官。殿外的丹墀下，跪滿了等候宣召的人。" },
    jl_pang: { name: "太師府", desc: "龐太師在宮城邊上的府第，門前車馬不斷，來的都是巴結的人。" },
    jl_camp: { name: "禁軍大營", desc: "守衛京城的禁軍大營，刀槍林立，旌旗蔽日。" },
    jl_gate: { name: "宣德門", desc: "皇城正門宣德門，五個門洞，禁軍持戟把守，閒人不得靠近。" },
    jl_road: { name: "御道", desc: "宣德門內的御道，青石鋪地，直通金鑾殿。" },
    jl_out: { name: "京城大街", desc: "京城的大街，車水馬龍，熱鬧非凡。遠遠望去，皇城的宮殿金碧輝煌。" },
  },
});

// ---------- world generation 45: 東京 (汴梁), one great city in place of 東京校場, 開封府 and 皇城 (owner 2026-12-16: places too
// small; the capital first as the model). Old room keys stay so every NPC and quest finds its room; the three old records end at 44.
for (const id of ["dongjing", "kaifengfu", "huangcheng"]) PLACES.find((p) => p.id === id)!.until = 44;
PLACES.push({
  id: "bianjing", name: "東京", kind: "scene", since: 45,
  origin: { x: 60, y: 120 }, spawn: { x: 0, y: 9 },
  scatter: { minDist: 50, maxDist: 100 }, entrance: { x: 0, y: 10, facing: "s" },
  rows: [
    "###N#################",
    "#BB.h.ppppppppp.xxxx#",
    "#BB.h.p:::T:::p.xAAA#",
    "#PP.h.p:::::::p.xFFF#",
    "#PP...p:::::::p.xFFF#",
    "#hh...ppppGpppp.xRRC#",
    "#hh...====|=====xDxx#",
    "W=========|======o==E",
    "#kkykkOhh.|.LLh.VVh.#",
    "#kYKZkOhh.|.LLh.VVh.#",
    "#kkkkkOhh.|.hhh.hhh.#",
    "#.........|.........#",
    "#~~~q~~~~~Q~~~~~~~~~#",
    "#.........|.........#",
    "#hMMMh.hh.|.hXXXXh.h#",
    "U=========|=========I",
    "#hMMMh.hh.|.hXXXXh.h#",
    "#hhhhh.VV.|.hhhhhh.h#",
    "#.........|.........#",
    "#hhhh.hhhh|hhhh.hhhh#",
    "##########S##########",
  ],
  legend: {
    "#": { tile: "citywall", room: "bj_wall" }, h: { tile: "house", room: "bj_house" }, ".": { tile: "lane", room: "bj_lane" },
    "=": { tile: "road", room: "bj_street" }, "|": { tile: "road", room: "bj_yujie" },
    N: { tile: "gate", room: "bj_gate_n" }, S: { tile: "gate", room: "bj_gate_s" }, W: { tile: "gate", room: "bj_gate_w" },
    E: { tile: "gate", room: "bj_gate_e" }, U: { tile: "gate", room: "bj_gate_w2" }, I: { tile: "gate", room: "bj_gate_e2" },
    p: { tile: "citywall", room: "jl_wall" }, ":": { tile: "road", room: "jl_road" }, T: { tile: "hall", room: "jl_hall" },
    G: { tile: "gate", room: "jl_gate" }, P: { tile: "hall", room: "jl_pang" }, B: { tile: "floor", room: "jl_camp" },
    x: { tile: "citywall", room: "dj_wall" }, A: { tile: "hall", room: "dj_stand" }, F: { tile: "grass", room: "dj_field" },
    R: { tile: "lane", room: "dj_range" }, C: { tile: "floor", room: "dj_camp" }, D: { tile: "gate", room: "dj_gate" },
    o: { tile: "road", room: "dj_out" },
    k: { tile: "citywall", room: "kf_wall" }, y: { tile: "road", room: "kf_yard" }, K: { tile: "hall", room: "kf_hall" },
    Y: { tile: "hut", room: "kf_study" }, Z: { tile: "hut", room: "kf_zha" }, O: { tile: "road", room: "kf_out" },
    L: { tile: "inn", room: "bj_fanlou" }, V: { tile: "teahouse", room: "bj_wazi" }, M: { tile: "square", room: "bj_market" },
    X: { tile: "temple", room: "bj_xiangguo" }, "~": { tile: "water", room: "bj_bian" }, Q: { tile: "pier", room: "bj_zhouqiao" },
    q: { tile: "pier", room: "bj_qiao" },
  },
  rooms: {
    bj_wall: { name: "東京城牆", desc: "東京外城的城牆，又高又厚，城頭上每隔幾步就是一座敵樓，禁軍來回巡邏。" },
    bj_house: { name: "民居", desc: "京城的民宅，一家挨著一家，屋簷連著屋簷。" },
    bj_lane: { name: "小巷", desc: "京城的小巷，窄窄長長，兩邊門戶相對。巷口有人支著攤子賣湯餅，巷尾有幾個孩子在踢毽子。" },
    bj_street: { name: "東京大街", desc: "東京的大街，寬得能並行四輛大車。兩旁店鋪的招牌一個挨一個，綢緞、香藥、金銀鋪子應有盡有，叫賣聲從早到晚不歇。" },
    bj_yujie: { name: "御街", desc: "從宣德門一直通到南薰門的御街，正中鋪著御道，兩旁挖了御溝，溝邊種著桃李。御道只許皇上走，百姓都走兩旁的廊下。" },
    bj_gate_n: { name: "封丘門", desc: "東京外城的北門封丘門，出城往北，是一片平野。" },
    bj_gate_s: { name: "南薰門", desc: "東京外城的正南門南薰門，門洞高大，正對著御街。進出京城的客商在這裡排隊納稅。" },
    bj_gate_w: { name: "新鄭門", desc: "東京外城的西門新鄭門，往西是去洛陽的大路。" },
    bj_gate_e: { name: "新宋門", desc: "東京外城的東門新宋門，往東是去應天府的大路。" },
    bj_gate_w2: { name: "萬勝門", desc: "外城西邊另一座城門萬勝門，守門的兵丁正在盤查一隊駱駝。" },
    bj_gate_e2: { name: "新曹門", desc: "外城東邊另一座城門新曹門，城門外就是汴河的碼頭。" },
    bj_fanlou: { name: "樊樓", desc: "京城第一酒樓樊樓，三層高樓，五座樓之間有飛橋欄檻相連。樓上燈燭輝煌，酒客滿座，跑堂的端著盤子在桌間穿來穿去。" },
    bj_wazi: { name: "瓦子", desc: "京城的瓦子，勾欄一座連著一座，說書的、唱曲的、耍傀儡的、相撲的，各有各的看客，喝彩聲此起彼落。" },
    bj_market: { name: "馬行街", desc: "馬行街上的集市，白天賣牲口雜貨，入夜還有夜市，燈火通明，賣吃食的攤子一直擺到三更。" },
    bj_xiangguo: { name: "大相國寺", desc: "大相國寺的殿宇重重疊疊，香火極盛。每月開寺的日子，院子裡擺滿了攤子，從飛禽貓犬到書籍古玩，什麼都有人賣。後面有一片菜園。" },
    bj_bian: { name: "汴河", desc: "汴河從城中穿過，河上漕船一艘接著一艘，把江南的糧米運進京城。" },
    bj_zhouqiao: { name: "州橋", desc: "汴河上的州橋，又叫天漢橋，橋面平坦，橋下能過大船。橋頭有人插著草標在賣東西，也有潑皮在那裡閒晃。" },
    bj_qiao: { name: "相國寺橋", desc: "汴河上一座石橋，橋欄上雕著獅子。" },
    jl_wall: { name: "宮牆", desc: "朱紅的宮牆，高得望不見頂，牆頭的琉璃瓦在日頭下閃著金光。" },
    jl_hall: { name: "金鑾殿", desc: "金鑾殿上，正中一張蟠龍寶座，兩旁站著文武百官。殿外的丹墀下，跪滿了等候宣召的人。" },
    jl_road: { name: "大內御道", desc: "宮城裡的御道，青石鋪地，兩旁宮殿樓閣一重接著一重，太監宮女低著頭來來去去。" },
    jl_gate: { name: "宣德門", desc: "皇城正門宣德門，五個門洞，禁軍持戟把守，閒人不得靠近。門前就是御街的起頭。" },
    jl_pang: { name: "太師府", desc: "龐太師在宮城邊上的府第，門前車馬不斷，來的都是巴結的人。" },
    jl_camp: { name: "禁軍大營", desc: "守衛京城的禁軍大營，刀槍林立，旌旗蔽日。" },
    dj_wall: { name: "校場圍牆", desc: "校場四周的圍牆。" },
    dj_stand: { name: "演武廳", desc: "演武廳上並排擺著幾張公案，主考官坐在上面，看校場上的舉子比試弓馬刀石。北面的看臺坐滿了來看武舉的人。" },
    dj_field: { name: "校場", desc: "好大一片校場，四面插著五色旗號，各路應武舉的舉子都在這裡比試。場邊放著一排大小不等的石墩。" },
    dj_range: { name: "箭道", desc: "一條長長的箭道，盡頭立著幾個箭垛，紅心小得像一枚銅錢。" },
    dj_camp: { name: "營房", desc: "校場邊上的營房，一個黑臉大漢正在裡面大口吃肉。" },
    dj_gate: { name: "校場大門", desc: "東京校場的大門，門口兵丁盤查應試的舉子。" },
    dj_out: { name: "校場外", desc: "校場大門外的大街，看熱鬧的人擠來擠去，邊上有一家車馬行。" },
    kf_wall: { name: "府牆", desc: "開封府的高牆，牆頭插著一面「肅靜」、一面「迴避」的牌子。" },
    kf_hall: { name: "開封府大堂", desc: "大堂正中高懸一塊匾額，上書「正大光明」。案後端坐著一位黑面長鬚的大人，額上一彎月牙。兩旁衙役手執水火棍，齊聲喊著「威——武——」。" },
    kf_study: { name: "公孫先生書房", desc: "滿架的卷宗和醫書，一個清瘦的先生正在燈下翻看舊案。" },
    kf_zha: { name: "鍘房", desc: "屋裡並排放著三口鍘刀：龍頭鍘、虎頭鍘、狗頭鍘，刀口上蓋著黃布。龍頭鍘鍘皇親國戚，虎頭鍘鍘貪官污吏，狗頭鍘鍘土豪惡霸。" },
    kf_yard: { name: "府衙院子", desc: "開封府的院子，告狀的百姓在廊下排著隊，一面鳴冤鼓立在門邊。" },
    kf_out: { name: "府前大街", desc: "開封府前的大街，人來人往，小販吆喝，說起包青天，人人豎起大拇指。" },
  },
});

// ---------- world generation 45 also mends rooms nobody could step into (people and quest spots on stone or house tiles) ----------
// and gives its own key to a room another place also used (the first place found took the people and boats sent there:
// 赤壁's 艄公 stood in 長坂坡's river).
function mend(id: string, tiles: Record<string, string>, rename: Record<string, string> = {}): void {
  const old = PLACES.find((p) => p.id === id)!;
  old.until = 44;
  const legend: PlaceDef["legend"] = {};
  for (const [ch, l] of Object.entries(old.legend)) {
    const room = l.room && rename[l.room] ? rename[l.room] : l.room;
    legend[ch] = { ...l, room, tile: (l.room && tiles[l.room]) || l.tile };
  }
  const rooms: PlaceDef["rooms"] = {};
  for (const [k, r] of Object.entries(old.rooms)) rooms[rename[k] ?? k] = r;
  PLACES.push({ ...old, id: `${id}-45`, since: 45, until: undefined, legend, rooms });
}
// world generation 51: the greater 臨安 (owner 2026-12-16: places too small; after 《夢粱錄》 and 《武林舊事》): walls between 西湖 and the
// river, the 御街 from 和寧門, 北瓦, 清河坊, 豐樂樓, 貢院; the old rooms live on inside it. It takes the small record's place in the list.
{
  const small = PLACES.find((p) => p.id === "linan")!, old = small.rooms;
  small.until = 50;
  PLACES.push({
    ...small, id: "linan-45", since: 51, until: undefined, spawn: { x: 0, y: 9 }, entrance: { x: 0, y: 10, facing: "s" }, scatter: { minDist: 60, maxDist: 110 },
    rows: [
      "~~~~######N##########",
      "~~~~#hh...|...hhhhh.#",
      "~~~S#hh.WW|.h.hhhhh.#",
      "~~QSt=====|=========e",
      "~~~S#hh.OO|.YY.hh.hh#",
      "~~~S#hh.hh|.YY.hh.hh#",
      "~BSS#.....|.........#",
      "~~~Sy=====|=========E",
      "~~~S#MKK.F|.JJJ.RRh.#",
      "~~~S#hKK.F|.JJJ.RRh.#",
      "~~US#.....|.........#",
      "~~~S#-----Z---------#",
      "~~~S#.....|.........#",
      "~~~S#hAAAh|.CCCC.hh.#",
      "~~~S#.AAA.|.CCCC.hh.#",
      "~~~Sc=====|=========H",
      "~~DS#hh.LL|..PnPP...#",
      "~~TS#hh.LL|..PPPP.h.#",
      "ffff#.....|..PPPP.h.#",
      "ffff#hhhhh|h.....hhh#",
      "ffff######X##########",
    ],
    legend: { "~": { tile: "water", room: "la_lake" }, "B": { tile: "pier", room: "la_boat" }, "S": { tile: "grass", room: "la_shore" }, "Q": { tile: "hall", room: "la_temple" }, "=": { tile: "road", room: "la_street" }, "|": { tile: "road", room: "la_yujie" }, "#": { tile: "citywall", room: "la_wall" }, "h": { tile: "house", room: "la_house" }, ".": { tile: "lane", room: "la_lane" }, "N": { tile: "gate", room: "la_gate_n" }, "X": { tile: "gate", room: "la_gate_s" }, "t": { tile: "gate", room: "la_gate_qt" }, "y": { tile: "gate", room: "la_gate_yj" }, "c": { tile: "gate", room: "la_gate_qb" }, "e": { tile: "gate", room: "la_gate_gs" }, "E": { tile: "gate", room: "la_gate_e" }, "H": { tile: "gate", room: "la_gate_hc" }, "-": { tile: "water", room: "la_canal" }, "Z": { tile: "pier", room: "la_qiao" }, "W": { tile: "teahouse", room: "la_wazi" }, "O": { tile: "hut", room: "la_oil" }, "Y": { tile: "hut", room: "la_yu" }, "K": { tile: "hut", room: "la_wang" }, "M": { tile: "hut", room: "la_meiniang" }, "F": { tile: "inn", room: "la_fengle" }, "J": { tile: "hall", room: "la_junwang" }, "R": { tile: "hut", room: "la_yao" }, "U": { tile: "hut", room: "la_yugeng" }, "A": { tile: "square", room: "la_qinghe" }, "C": { tile: "hall", room: "la_gongyuan" }, "L": { tile: "inn", room: "la_jiu" }, "P": { tile: "citywall", room: "la_gong" }, "n": { tile: "gate", room: "la_hening" }, "T": { tile: "temple", room: "la_chan" }, "D": { tile: "floor", room: "la_well" }, "f": { tile: "grass", room: "la_field" } },
    rooms: {
      la_lake: old.la_lake, la_boat: old.la_boat, la_shore: old.la_shore, la_temple: old.la_temple, la_street: old.la_street, la_wang: old.la_wang, la_house: old.la_house, la_oil: old.la_oil, la_meiniang: old.la_meiniang, la_field: old.la_field,
      la_wall: { name: "臨安城牆", desc: "臨安的城牆，沿著西湖和錢塘江曲曲折折，人說像一條腰鼓。" },
      la_yujie: { name: "御街", desc: "從和寧門直通北邊的御街，鋪著一塊塊大石板。兩旁金銀鋪、綵帛鋪、香藥鋪一間緊挨一間，早市剛散，夜市又起。" },
      la_lane: { name: "臨安小巷", desc: "窄窄的小巷，粉牆黛瓦，牆頭探出一枝杏花。賣花的聲音從巷子那頭傳過來。" },
      la_gate_n: { name: "餘杭門", desc: "臨安的北門，水陸兩路的糧船貨車都從這裡進城。" },
      la_gate_s: { name: "嘉會門", desc: "臨安的南門，出門就是錢塘江。八月十八，全城的人都從這裡出去觀潮。" },
      la_gate_qt: { name: "錢塘門", desc: "城西的錢塘門，門外就是昭慶寺和湖邊，進香的人絡繹不絕。" },
      la_gate_yj: { name: "湧金門", desc: "正對西湖的湧金門，遊湖的船都在門外靠岸。" },
      la_gate_qb: { name: "清波門", desc: "城西南的清波門，出門沿湖走，就是南屏山。" },
      la_gate_gs: { name: "艮山門", desc: "城東北的艮山門，門外機杼聲聲，家家織綢。" },
      la_gate_e: { name: "崇新門", desc: "城東的崇新門，挑菜的農夫天不亮就在門外等著。" },
      la_gate_hc: { name: "候潮門", desc: "近江的候潮門，聽得見遠處的潮聲。" },
      la_canal: { name: "鹽橋河", desc: "穿城而過的運河，米船、鹽船首尾相接。" },
      la_qiao: { name: "眾安橋", desc: "御街上的一座大橋，橋上擠滿了人，橋下的船夫仰著脖子吆喝。" },
      la_wazi: { name: "北瓦", desc: "臨安最大的瓦子，十三座勾欄日夜不歇，說話、雜劇、傀儡、影戲，看客擠得水洩不通。" },
      la_yu: { name: "崔家碾玉鋪", desc: "一間小小的碾玉鋪，砂輪輕輕轉著，架上擺著玉珮和玉獅子。裡屋的簾子總是垂著。" },
      la_fengle: { name: "豐樂樓", desc: "臨湖的豐樂樓，高聳入雲，憑欄一望，整個西湖都在眼底。樓下笙歌不絕。" },
      la_junwang: { name: "咸安郡王府", desc: "咸安郡王的府第，廳上掛著兩口寶刀。後花園的角落裡，有一塊土像是新翻過的。" },
      la_yao: { name: "炭橋藥市", desc: "炭橋一帶的藥市，還沒走近就聞到藥香。" },
      la_yugeng: { name: "宋五嫂魚羹", desc: "湖邊搭著一個棚子，一口大鍋熱氣騰騰，排隊的人一直站到柳樹下。" },
      la_qinghe: { name: "清河坊", desc: "臨安最熱鬧的坊市，扇子、剪刀、胭脂、絲線，招牌上都寫著「祖傳」二字。" },
      la_gongyuan: { name: "貢院", desc: "禮部貢院，一排排號舍望不到頭，牆頭插滿了荊棘。" },
      la_jiu: { name: "西子酒肆", desc: "一間小酒店，牆上題滿了醉漢的詩。角落的桌子底下，躺著一雙破草鞋。" },
      la_gong: { name: "臨安宮牆", desc: "鳳凰山下的宮牆，牆裡樹木森森，偶爾傳來幾聲鶴唳。" },
      la_hening: { name: "和寧門", desc: "大內的北門和寧門，朱漆金釘，屋頂是銅瓦，鏤著龍鳳飛騰的花樣。門外天不亮就擺滿了賣早點的攤子。" },
      la_chan: { name: "南屏禪院", desc: "南屏山下的一座禪院，大殿燒得只剩幾根焦黑的柱子，只有鐘樓還好好的，傍晚一響，滿湖都聽得見。" },
      la_well: { name: "香積廚古井", desc: "香積廚後頭的一口古井，井欄磨得光滑，探頭一望，深不見底。" },
    },
  });
}
mend("fengtai", { ft_tai: "floor" });
mend("hanyangjiang", { hy_grave: "grass" });
mend("goushishan", { gs_song: "grass", gs_peak: "sand" });
mend("changbanpo", {}, { cb_river: "cbp_river", cb_road: "cbp_road" });
mend("wanshi", {}, { ws_river: "wsh_river" });
mend("dongtinghong", {}, { dt_shore: "sz_shore", dt_field: "sz_field", dt_road: "sz_road" });

// ---------- world generation 46: 圖中圖 (owner 2026-12-16). 東京's palace and 開封府 become interiors behind their doors:
// 宣德門 opens into 大內 and the 府門 into the 開封府 衙門, each far bigger than the block it stands for on the map. ----------
{
  const old = PLACES.find((p) => p.id === "bianjing")!;
  old.until = 45;
  const legend: PlaceDef["legend"] = {};
  for (const [ch, l] of Object.entries(old.legend)) if (!/^(jl_(road|hall|gate)|kf_)/.test(l.room ?? "")) legend[ch] = l;
  Object.assign(legend, {
    G: { tile: "gate", room: "bj_xuande", to: "dn_in" }, g: { tile: "road", room: "jl_gate" },
    k: { tile: "citywall", room: "kf_wall" }, d: { tile: "gate", room: "kf_door", to: "kf_in" }, f: { tile: "road", room: "kf_front" },
    O: { tile: "road", room: "kf_out" },
  });
  const rooms: PlaceDef["rooms"] = {};
  for (const [k, r] of Object.entries(old.rooms)) if (!/^(jl_(road|hall)|kf_)/.test(k)) rooms[k] = r;
  Object.assign(rooms, {
    jl_wall: { name: "宮牆", desc: "朱紅的宮牆圍著大內，高得望不見頂，牆頭的琉璃瓦在日頭下閃著金光。" },
    bj_xuande: { name: "宣德門", desc: "皇城正門宣德門。" },
    jl_gate: { name: "宣德門前", desc: "宣德門前的御街起頭，五個門洞朱漆金釘，禁軍持戟把守。門裡就是大內。" },
    kf_wall: { name: "府牆", desc: "開封府的高牆，牆頭插著一面「肅靜」、一面「迴避」的牌子。" },
    kf_door: { name: "開封府府門", desc: "開封府的府門。" },
    kf_front: { name: "開封府門前", desc: "開封府的大門，兩個石獅子蹲在門口，門邊立著一面鳴冤鼓。告狀的百姓在門外等著。" },
    kf_out: { name: "府前大街", desc: "開封府旁邊的大街，人來人往，小販吆喝，說起包青天，人人豎起大拇指。" },
  });
  PLACES.push({ ...old, id: "bianjing-46", since: 46, until: undefined, rows: [
    "###N#################",
    "#BB.h.ppppppppp.xxxx#",
    "#BB.h.ppppppppp.xAAA#",
    "#PP.h.ppppppppp.xFFF#",
    "#PP...ppppppppp.xFFF#",
    "#hh...ppppGpppp.xRRC#",
    "#hh...====g=====xDxx#",
    "W==f======|======o==E",
    "#kkdkkOhh.|.LLh.VVh.#",
    "#kkkkkOhh.|.LLh.VVh.#",
    "#kkkkkOhh.|.hhh.hhh.#",
    "#.........|.........#",
    "#~~~q~~~~~Q~~~~~~~~~#",
    "#.........|.........#",
    "#hMMMh.hh.|.hXXXXh.h#",
    "U=========|=========I",
    "#hMMMh.hh.|.hXXXXh.h#",
    "#hhhhh.VV.|.hhhhhh.h#",
    "#.........|.........#",
    "#hhhh.hhhh|hhhh.hhhh#",
    "##########S##########",
  ], legend, rooms });
}
PLACES.push({
  id: "danei", name: "大內", kind: "scene", since: 46, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 5 },
  rows: [
    "ppppppppppppppppp",
    "pgg~~g.pHp.gg~ggp",
    "pgt~gg..:..gt~ggp",
    "pggggg.WWW.gggggp",
    "pppppp.:::.pppppp",
    "pYY.:::::::::.ZZp",
    "pYY.:::TTT:::.ZZp",
    "pdd.:::TTT:::.ffp",
    "pdd.:::::::::.jjp",
    "ppp.:::::::::.ppp",
    "phhh....:....hhhp",
    "phhh....I....hhhp",
    "ppppppppDpppppppp",
  ],
  legend: {
    p: { tile: "citywall", room: "dn_wall" }, D: { tile: "gate", room: "dn_gate", to: "jl_gate" }, I: { tile: "road", room: "dn_in" },
    ".": { tile: "lane", room: "dn_lane" }, ":": { tile: "road", room: "jl_road" }, T: { tile: "hall", room: "jl_hall" },
    W: { tile: "hall", room: "dn_wende" }, H: { tile: "hall", room: "dn_hougong" }, g: { tile: "grass", room: "dn_garden" },
    "~": { tile: "water", room: "dn_pond" }, t: { tile: "floor", room: "dn_ting" }, Y: { tile: "hut", room: "dn_zhengshi" },
    Z: { tile: "hut", room: "dn_shumi" }, d: { tile: "floor", room: "dn_guard" }, f: { tile: "hut", room: "dn_kitchen" },
    j: { tile: "hut", room: "dn_eunuch" }, h: { tile: "house", room: "dn_house" },
  },
  rooms: {
    dn_wall: { name: "宮牆", desc: "大內的宮牆。" },
    dn_gate: { name: "宣德門", desc: "出宣德門，就是御街。" },
    dn_in: { name: "宣德門內", desc: "進了宣德門，眼前一條御道筆直通向金鑾殿，兩旁宮牆夾道，靜得只聽見自己的腳步聲。" },
    dn_lane: { name: "宮巷", desc: "宮牆夾著的長巷，青磚鋪地，宮女提著食盒低頭走過，誰也不敢多看你一眼。" },
    jl_road: { name: "大內御道", desc: "宮城裡的御道，青石鋪地，兩旁的漢白玉欄杆一直排到丹墀下。" },
    jl_hall: { name: "金鑾殿", desc: "金鑾殿上，正中一張蟠龍寶座，兩旁站著文武百官。殿外的丹墀下，跪滿了等候宣召的人。" },
    dn_wende: { name: "文德殿", desc: "天子平日召見大臣的偏殿，案上堆滿了奏章，一盞宮燈徹夜不熄。" },
    dn_hougong: { name: "後宮", desc: "後宮的門緊緊閉著，門前兩個老太監守著，外臣到此止步。" },
    dn_garden: { name: "御花園", desc: "御花園裡奇花異石，曲徑通幽，假山後頭隱約傳來宮女的笑聲。" },
    dn_pond: { name: "太液池", desc: "御花園裡的一池碧水，水面上浮著幾葉小舟。" },
    dn_ting: { name: "御亭", desc: "池邊的一座八角亭，石桌上擺著一副沒下完的棋。" },
    dn_zhengshi: { name: "政事堂", desc: "宰相們議事的地方，滿屋子的公文，幾個小吏抱著卷宗跑進跑出。" },
    dn_shumi: { name: "樞密院", desc: "掌管天下兵馬的樞密院，牆上掛著一幅大地圖，邊關的軍報一封接一封地送進來。" },
    dn_guard: { name: "殿前司", desc: "殿前司的值房，宿衛大內的禁軍將校在這裡輪班，兵器架上刀槍雪亮。一根橫梁上，掛著一個紅羊皮匣子。",
      finds: { item: "yanlingjia", text: "你趁值房裡沒人，攀上橫梁，解下那個紅羊皮匣子。打開一看，一副雁翎砌就的圈金甲，又輕又穩，刀劍箭矢急切不能透——這就是徐寧祖傳的寶貝！" } },
    dn_kitchen: { name: "御膳房", desc: "御膳房裡十幾口灶一齊生火，御廚們忙得團團轉，香味飄滿了半座宮城。" },
    dn_eunuch: { name: "太監值房", desc: "太監們歇腳的值房，桌上擺著茶碗和一副骨牌。" },
    dn_house: { name: "宮人住處", desc: "宮人們住的一排排矮房。" },
  },
});
PLACES.push({
  id: "kaifeng-nei", name: "開封府衙", kind: "scene", since: 46, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 4 },
  rows: [
    "kkkkkkkkkkkkk",
    "kgggggggggggk",
    "kggggg.gggggk",
    "kkkkk...kkkkk",
    "kSS.EEEEE.JJk",
    "kSS.......JJk",
    "kZZ.HHHHH.MMk",
    "kZZ.HHHHH.MMk",
    "kkk.......kkk",
    "kkk:::I:::kkk",
    "kkkkkkDkkkkkk",
  ],
  legend: {
    k: { tile: "citywall", room: "kfn_wall" }, D: { tile: "gate", room: "kfn_gate", to: "kf_front" }, I: { tile: "road", room: "kf_in" },
    ":": { tile: "road", room: "kf_yard" }, ".": { tile: "lane", room: "kf_lane" }, H: { tile: "hall", room: "kf_hall" },
    E: { tile: "hall", room: "kf_erdang" }, S: { tile: "hut", room: "kf_study" }, Z: { tile: "hut", room: "kf_zha" },
    J: { tile: "hut", room: "kf_jail" }, M: { tile: "hut", room: "kf_ban" }, g: { tile: "grass", room: "kf_garden" },
  },
  rooms: {
    kfn_wall: { name: "府牆", desc: "開封府的高牆。" },
    kfn_gate: { name: "府門", desc: "出了府門就是東京大街。" },
    kf_in: { name: "府門內", desc: "進了府門，迎面一座照壁，上頭畫著一隻張口的貔貅，意思是為官不可貪。" },
    kf_yard: { name: "府衙院子", desc: "開封府的院子，告狀的百姓在廊下排著隊，衙役拿著水火棍在一旁看著。" },
    kf_lane: { name: "廊下", desc: "大堂兩旁的長廊，牆上貼著歷年的告示，幾個書吏在廊下抄寫公文。" },
    kf_hall: { name: "開封府大堂", desc: "大堂正中高懸一塊匾額，上書「正大光明」。案後端坐著一位黑面長鬚的大人，額上一彎月牙。兩旁衙役手執水火棍，齊聲喊著「威——武——」。" },
    kf_erdang: { name: "二堂", desc: "大堂後頭的二堂，包大人在這裡私下問案、與幕僚商議，比前頭安靜得多。" },
    kf_study: { name: "公孫先生書房", desc: "滿架的卷宗和醫書，一個清瘦的先生正在燈下翻看舊案。" },
    kf_zha: { name: "鍘房", desc: "屋裡並排放著三口鍘刀：龍頭鍘、虎頭鍘、狗頭鍘，刀口上蓋著黃布。龍頭鍘鍘皇親國戚，虎頭鍘鍘貪官污吏，狗頭鍘鍘土豪惡霸。" },
    kf_jail: { name: "府牢", desc: "陰暗潮濕的牢房，鐵柵欄後頭關著等候發落的犯人，牢頭拎著一大串鑰匙走來走去。" },
    kf_ban: { name: "校尉班房", desc: "開封府四位校尉當值的班房，牆上掛著腰刀和鐵尺。" },
    kf_garden: { name: "府衙後花園", desc: "府衙後頭的小花園，種著幾棵老槐，包大人有時在這裡散步想案子。" },
  },
});

// ---------- world generation 46: 梁山泊 as 圖中圖 (owner 2026-12-16: places bigger, the 108 heroes). On the map the island is a
// mountain with 金沙灘 and the 第一關 door; behind it the 山寨 interior, three passes up to the 聚義廳. ----------
{
  const old = PLACES.find((p) => p.id === "liangshan")!;
  old.until = 45;
  PLACES.push({
    ...old, id: "liangshan-46", since: 46, until: undefined,
    rows: [
    "~~~~~~~~~~~~~",
    "~~~^^^^^^^~~~",
    "~~~^^^^^^^~~~",
    "~~~^^^^^^^~~~",
    "~~~^^^^^^^~~~",
    "~~~^^^Q^^^~~~",
    "~~~~~~P~~~~~~",
    "~~~~~~~~~~~~~",
    "~~~~~~~~~~~~~",
    "ggggggKgggggg",
    "gggggg:gggggg",
    "gggggg:gggggg",
    "gggggg:gggggg",
    ],
    legend: {
      "~": { tile: "water", room: "ls_lake" }, "^": { tile: "stone", room: "ls_hill" }, Q: { tile: "gate", room: "ls_guan", to: "lsn_in" },
      ":": { tile: "road", room: "ls_path" }, P: { tile: "pier", room: "ls_beach" }, K: { tile: "hut", room: "ls_tavern" },
      g: { tile: "grass", room: "ls_shore" },
    },
    rooms: {
      ls_lake: old.rooms.ls_lake, ls_shore: old.rooms.ls_shore, ls_path: old.rooms.ls_path, ls_tavern: old.rooms.ls_tavern,
      ls_hill: { name: "梁山", desc: "水泊中央一座大山，山勢險峻，四面都是懸崖，只有金沙灘一條路上得去。" },
      ls_guan: { name: "第一關", desc: "上山的第一道關口。" },
      ls_beach: { name: "金沙灘", desc: "山腳下一片金黃的沙灘，泊著幾隻小船。往北就是上山的第一關，關上旌旗招展，嘍囉把守。" },
    },
  });
}
PLACES.push({
  id: "liangshan-zhai", name: "梁山山寨", kind: "sect", since: 46, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 6 },
  rows: [
    "^^^^^^^^^^^^^^^^^^^",
    "^bbbb^^.HHH.^^bbbb^",
    "^bbbb.W.HHH.A.bbbb^",
    "^^^^.....:.....^^^^",
    "^L...T...:...G...Y^",
    "^LE......:......DY^",
    "^^^^^^^^^Z^^^^^^^^^",
    "^kk....:::::....~~^",
    "^mm.rn.:::::.q..w~^",
    "^^^^^^^^^X^^^^^^^^^",
    "^^^^^^^^:::^^^^^^^^",
    "^^^^^^^^:::^^^^^^^^",
    "^^^^^^^^:::^^^^^^^^",
    "^^^^^^^^^I^^^^^^^^^",
    "^^^^^^^^^O^^^^^^^^^",
  ],
  legend: {
    "^": { tile: "stone", room: "lsn_cliff" }, O: { tile: "gate", room: "lsn_gate", to: "ls_beach" }, I: { tile: "road", room: "lsn_in" },
    ":": { tile: "road", room: "lsn_road" }, X: { tile: "gate", room: "lsn_guan2" }, Z: { tile: "gate", room: "lsn_guan3" },
    ".": { tile: "lane", room: "ls_yard" }, H: { tile: "hall", room: "ls_hall" }, b: { tile: "grass", room: "lsn_back" },
    W: { tile: "hut", room: "lsn_wuyong" }, A: { tile: "hut", room: "lsn_jianlou" }, L: { tile: "hut", room: "ls_jiaochang" },
    T: { tile: "hut", room: "ls_loft" }, G: { tile: "hut", room: "ls_daoyuan" }, Y: { tile: "hut", room: "ls_caiyuan" },
    E: { tile: "hut", room: "ls_yanqing" }, D: { tile: "hut", room: "ls_yizhan" }, k: { tile: "hut", room: "lsn_wenshu" },
    m: { tile: "hut", room: "lsn_yaofang" }, r: { tile: "hut", room: "lsn_tielu" }, n: { tile: "floor", room: "lsn_duanjin" },
    q: { tile: "hut", room: "lsn_likui" }, w: { tile: "pier", room: "lsn_shuizhai" }, "~": { tile: "water", room: "lsn_water" },
  },
  rooms: {
    lsn_cliff: { name: "山崖", desc: "梁山的懸崖峭壁。" },
    lsn_gate: { name: "第一關", desc: "出了關就是金沙灘。" },
    lsn_in: { name: "第一關內", desc: "第一道關口裡頭，嘍囉們持槍站著，認得是自家兄弟才放過去。一條山路彎彎曲曲往上去。" },
    lsn_road: { name: "上山路", desc: "山路兩旁都是峭壁，只容幾個人並肩走，一夫當關，萬夫莫開。" },
    lsn_guan2: { name: "第二關", desc: "第二道關口，關上擺著擂木炮石，守關的嘍囉吹著號角。" },
    lsn_guan3: { name: "第三關", desc: "第三道關口，過了這裡就是山寨了。關門上掛著「替天行道」的杏黃旗。" },
    ls_yard: { name: "山寨", desc: "山寨裡人來人往，有的磨刀，有的操練，有的扛著糧食，熱鬧得很。" },
    ls_hall: { name: "聚義廳", desc: "一座大廳，正中掛著一面杏黃旗，上書「替天行道」四個大字。兩邊交椅排得整整齊齊，坐的都是江湖上有名的好漢。" },
    lsn_back: { name: "後山", desc: "山寨後頭的山坡，松林茂密，望下去整片水泊盡收眼底。" },
    lsn_wuyong: { name: "軍師房", desc: "一間雅靜的屋子，桌上攤著一張水泊的地圖，旁邊壓著一把銅鏈。" },
    lsn_jianlou: { name: "箭樓", desc: "山寨邊的箭樓，從這裡望得見水泊上的每一條港汊。樓上掛著一張描金鵲畫弓。" },
    ls_jiaochang: { name: "教場", desc: "一片寬闊的教場，刀槍劍戟排滿了兵器架，林教頭天天在這裡教嘍囉們使槍棒。" },
    ls_caiyuan: { name: "菜園", desc: "一塊菜園子，角落裡有一棵連根拔起的柳樹倒在地上，樹根上還沾著泥。旁邊放著一條六十二斤的水磨禪杖。" },
    ls_loft: { name: "柴房", desc: "一間柴房，房梁上掛著一隻燒雞，也不知道是誰的。屋頂上的瓦片有幾塊鬆動了。" },
    ls_daoyuan: { name: "道院", desc: "一座小小的道院，香爐裡燒著清香，牆上掛著一把松紋古定劍，桌上攤著幾卷天書。" },
    ls_yizhan: { name: "驛舍", desc: "一間驛舍，牆上掛著好幾副甲馬，畫著奇奇怪怪的符。" },
    ls_yanqing: { name: "燕青房", desc: "一間收拾得乾乾淨淨的屋子，桌上放著一支洞簫，牆上掛著一張川弩。" },
    lsn_wenshu: { name: "文書房", desc: "山寨的文書房，筆墨紙硯堆了一桌，牆上掛著幾幅字，旁邊還擺著刻了一半的印章。" },
    lsn_yaofang: { name: "藥房", desc: "滿屋子的藥香，一排排藥櫃，爐上燉著一罐黑乎乎的湯藥。" },
    lsn_tielu: { name: "鐵爐", desc: "打造兵器的鐵爐，爐火通紅，鐵砧上擺著幾片鉤鐮槍的槍頭。" },
    lsn_duanjin: { name: "斷金亭", desc: "山寨裡的一座亭子。當年林沖就在這裡火併了心胸狹窄的王倫，眾人才推晁蓋坐了第一把交椅。" },
    lsn_likui: { name: "李逵住處", desc: "亂七八糟的一間屋子，地上滾著酒罈子，牆角靠著兩把明晃晃的板斧。" },
    lsn_shuizhai: { name: "水寨", desc: "山寨的水寨，泊著一排排戰船，阮家兄弟的船就停在最前頭。" },
    lsn_water: { name: "水寨港灣", desc: "水寨裡的港灣，水深浪靜。" },
  },
});

// ---------- world generation 47: 《西遊記》 places, west of 青石鎮 along the road to the Holy Mountain ----------
PLACES.push({
  id: "tiangong", misty: true, name: "天宮", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 160, maxDist: 200, angle: [250, 290] }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "~~~~~~~",
    "~BHHHY~",
    "~F...P~",
    "~M...P~",
    "~~...~~",
    "~~~G~~~",
    "^^^:^^^",
  ],
  legend: { "~": { tile: "water", room: "tg_cloud" }, "B": { tile: "temple", room: "tg_doushuai" }, "H": { tile: "hall", room: "tg_lingxiao" }, "Y": { tile: "grass", room: "tg_yaochi" }, "F": { tile: "hall", room: "tg_dasheng" }, ".": { tile: "floor", room: "tg_street" }, "P": { tile: "grass", room: "tg_pantao" }, "M": { tile: "hut", room: "tg_yuma" }, "G": { tile: "gate", room: "tg_nantian" }, "^": { tile: "stone", room: "tg_peak" }, ":": { tile: "road", room: "tg_road" } },
  rooms: {
    tg_cloud: { name: "雲海", desc: "腳下是無邊無際的雲海，一眼望不到底。" },
    tg_doushuai: { name: "兜率宮", desc: "太上老君的宮殿，殿中一座八卦爐，爐火終年不熄，葫蘆裡盛著煉好的金丹。" },
    tg_lingxiao: { name: "凌霄寶殿", desc: "金釘攢玉戶，彩鳳舞朱門。玉皇大帝在殿上坐朝，仙卿列在兩旁。" },
    tg_yaochi: { name: "瑤池", desc: "王母娘娘開蟠桃會的地方，池邊擺著瓊漿玉液、龍肝鳳髓。" },
    tg_dasheng: { name: "齊天大聖府", desc: "門上掛著『齊天大聖府』的匾，府裡分安靜、寧神兩司，只是常常空著，主人不知又到哪裡閒逛去了。" },
    tg_street: { name: "天街", desc: "白玉鋪成的天街，兩旁瓊樓玉宇，仙童仙女來來往往。" },
    tg_pantao: { name: "蟠桃園", desc: "園中三千六百株蟠桃樹，前面的三千年一熟，中間的六千年一熟，後面的九千年一熟，枝頭掛滿了桃子。" },
    tg_yuma: { name: "御馬監", desc: "天河邊養天馬的地方，馬廄裡千匹天馬膘肥體壯。" },
    tg_nantian: { name: "南天門", desc: "碧沉沉琉璃造就，明幌幌寶玉妝成。門前站著持刀執戟的天將。" },
    tg_peak: { name: "雲端山巔", desc: "雲端裡的山巔，仙氣繚繞。" },
    tg_road: { name: "登天雲路", desc: "一條雲霧中的路，一級一級通向南天門。" },
  },
});
PLACES.push({
  id: "wuxingshan", name: "五行山", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 130, maxDist: 150, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^",
    "^^X^^",
    "^ggg^",
    "^^:^^",
    "^^:^^",
  ],
  legend: { "^": { tile: "stone", room: "wx_rock" }, "X": { tile: "cave", room: "wx_box" }, "g": { tile: "grass", room: "wx_foot" }, ":": { tile: "road", room: "wx_path" } },
  rooms: {
    wx_rock: { name: "五行山", desc: "五座山峰連在一起，像一隻翻過來的手掌，也叫兩界山。" },
    wx_box: { name: "山腳石匣", desc: "山腳下一個石匣，只容得下一隻猴子露出頭來，山頂上貼著一張金字壓帖。" },
    wx_foot: { name: "兩界山下", desc: "大唐和韃靼的交界處，荒草連天，少有人煙。" },
    wx_path: { name: "兩界山道", desc: "向西的山路，過了這裡就不是大唐的地界了。" },
  },
});
PLACES.push({
  id: "changan", name: "長安", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 90, maxDist: 110, angle: [165, 195] }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#HHHTT#",
    "#.....#",
    "#hh.WW#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "ca_wall" }, "H": { tile: "hall", room: "ca_hall" }, "T": { tile: "temple", room: "ca_temple" }, ".": { tile: "road", room: "ca_street" }, "h": { tile: "house", room: "ca_house" }, "W": { tile: "hall", room: "ca_wei" }, "G": { tile: "gate", room: "ca_gate" }, "g": { tile: "grass", room: "ca_out" }, ":": { tile: "road", room: "ca_road" } },
  rooms: {
    ca_wall: { name: "長安城牆", desc: "高大的城牆。" },
    ca_hall: { name: "金鑾殿", desc: "大唐天子唐太宗坐朝的地方，文武百官分列兩班。" },
    ca_temple: { name: "化生寺", desc: "長安城裡的大寺，水陸大會就在這裡舉行，香煙繚繞，經聲不絕。" },
    ca_street: { name: "長安大街", desc: "大唐的京城，街道整齊，坊市繁華，胡商、僧人、士子擠滿了街頭。" },
    ca_house: { name: "民居", desc: "坊牆後面的民居。" },
    ca_wei: { name: "丞相府", desc: "丞相魏徵的府第，聽說他曾在夢裡斬了涇河龍王。" },
    ca_gate: { name: "明德門", desc: "長安城的正南門，取經人就是從這裡出城西去的。" },
    ca_out: { name: "長安城外", desc: "城外的大路兩旁，送行的人折柳相贈。" },
    ca_road: { name: "長安大道", desc: "通往長安的大道。" },
  },
});
PLACES.push({
  id: "jinshansi", name: "金山寺", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 90, maxDist: 120, angle: [-20, 20] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~",
    "~sss~",
    "gTTTg",
    "gg:gg",
    "gg:gg",
  ],
  legend: { "~": { tile: "water", room: "js_river" }, "s": { tile: "sand", room: "js_bank" }, "T": { tile: "temple", room: "js_temple" }, "g": { tile: "grass", room: "js_hill" }, ":": { tile: "road", room: "js_path" } },
  rooms: {
    js_river: { name: "大江", desc: "滔滔江水向東流去。" },
    js_bank: { name: "江邊", desc: "寺後的江邊，當年一塊木板順水漂來，板上綁著一個嬰兒。" },
    js_temple: { name: "金山寺", desc: "江邊山上的古寺，殿宇依山而建，鐘聲隨江風飄得很遠。" },
    js_hill: { name: "金山", desc: "江邊的一座小山。" },
    js_path: { name: "上山石階", desc: "通往寺門的石階。" },
  },
});
PLACES.push({
  id: "yingchoujian", name: "鷹愁澗", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 160, maxDist: 180, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^~^^",
    "^g~g^",
    "^g~g^",
    "^ggg^",
    "^^:^^",
  ],
  legend: { "^": { tile: "stone", room: "yc_rock" }, "~": { tile: "water", room: "yc_stream" }, "g": { tile: "grass", room: "yc_bank" }, ":": { tile: "road", room: "yc_path" } },
  rooms: {
    yc_rock: { name: "蛇盤山", desc: "山勢蜿蜒，像一條盤著的長蛇。" },
    yc_stream: { name: "鷹愁澗", desc: "澗水清澈見底，連鷹飛過都看見自己的影子，愁得不敢下來，所以叫鷹愁澗。" },
    yc_bank: { name: "澗邊", desc: "澗邊的草地，水聲潺潺。" },
    yc_path: { name: "西去山路", desc: "穿過蛇盤山的山路。" },
  },
});
PLACES.push({
  id: "heifengshan", name: "黑風山", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 190, maxDist: 210, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^CgTTH^",
    "^^ggg^^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "hf_rock" }, "C": { tile: "cave", room: "hf_cave" }, "g": { tile: "grass", room: "hf_slope" }, "T": { tile: "temple", room: "hf_temple" }, "H": { tile: "hall", room: "hf_abbot" }, ":": { tile: "road", room: "hf_path" } },
  rooms: {
    hf_rock: { name: "黑風山", desc: "山勢陡峭，林木陰森。" },
    hf_cave: { name: "黑風洞", desc: "山中一座石洞，洞裡住著一個黑熊精，據說偷了一件錦襴袈裟。" },
    hf_slope: { name: "山坡", desc: "山坡上長滿了松柏。" },
    hf_temple: { name: "觀音禪院", desc: "一座香火很盛的禪院，後院還留著一片燒過的焦黑痕跡。" },
    hf_abbot: { name: "方丈", desc: "老院主金池長老的禪房，滿屋子都是他收藏的袈裟。" },
    hf_path: { name: "上山小路", desc: "上黑風山的小路。" },
  },
});
PLACES.push({
  id: "liushahe", name: "流沙河", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 230, maxDist: 250, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~~~~~~~",
    "sssssss",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "~": { tile: "water", room: "lsh2_river" }, "s": { tile: "sand", room: "lsh2_bank" }, "D": { tile: "gate", room: "lsh2_dukou", to: "lsx_in" }, "^": { tile: "stone", room: "lsh2_rock" }, ":": { tile: "road", room: "lsh2_path" } },
  rooms: {
    lsh2_river: { name: "流沙河", desc: "八百流沙界，三千弱水深。鵝毛飄不起，蘆花定底沉。" },
    lsh2_bank: { name: "流沙河岸", desc: "岸邊立著一塊石碑，上刻『流沙河』三個篆字，背面還有四行小字。" },
    lsh2_dukou: { name: "下水處", desc: "沙岸斜斜地伸進河裡，沒有船。" },
    lsh2_rock: { name: "荒山", desc: "河邊光禿禿的荒山。" },
    lsh2_path: { name: "河邊小路", desc: "通往流沙河的小路。" },
  },
});
PLACES.push({
  id: "wuzhuangguan", name: "五莊觀", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 270, maxDist: 290, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^PPHPP^",
    "^.....^",
    "^^^G^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "wz_rock" }, "P": { tile: "grass", room: "wz_orchard" }, "H": { tile: "hall", room: "wz_hall" }, ".": { tile: "floor", room: "wz_yard" }, "G": { tile: "gate", room: "wz_gate" }, ":": { tile: "road", room: "wz_path" } },
  rooms: {
    wz_rock: { name: "萬壽山", desc: "山上松柏長青，雲霧繚繞。" },
    wz_orchard: { name: "人參果園", desc: "園中一棵大樹，青枝馥郁，綠葉陰森，枝頭結著幾個像嬰兒一樣的果子。" },
    wz_hall: { name: "五莊觀大殿", desc: "殿上只供著『天地』二字，觀主鎮元子說三清是他朋友，四帝是他故人。" },
    wz_yard: { name: "觀中庭院", desc: "庭院裡打掃得乾乾淨淨，兩個道童在廊下候著。" },
    wz_gate: { name: "五莊觀山門", desc: "山門上寫著『萬壽山福地，五莊觀洞天』。" },
    wz_path: { name: "上山石徑", desc: "上萬壽山的石徑。" },
  },
});
PLACES.push({
  id: "pingdingshan", name: "平頂山", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 310, maxDist: 330, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^^^C^^^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "pd_rock" }, "C": { tile: "cave", room: "pd_cave" }, "g": { tile: "grass", room: "pd_slope" }, ":": { tile: "road", room: "pd_path" } },
  rooms: {
    pd_rock: { name: "平頂山", desc: "山頂平平的，山勢卻險峻。" },
    pd_cave: { name: "蓮花洞", desc: "金角、銀角兩位大王的洞府，洞裡藏著葫蘆、淨瓶、芭蕉扇、七星劍、幌金繩五件寶貝。" },
    pd_slope: { name: "山坡", desc: "山坡上常有小妖巡山。" },
    pd_path: { name: "山道", desc: "穿過平頂山的山道。" },
  },
});
PLACES.push({
  id: "wujiguo", name: "烏雞國", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 330, maxDist: 350, angle: [165, 195] }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#HH.WP#",
    "#.....#",
    "#hh.hh#",
    "###G###",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "wjg_wall" }, "H": { tile: "hall", room: "wjg_hall" }, ".": { tile: "road", room: "wjg_street" }, "W": { tile: "grass", room: "wjg_well" }, "P": { tile: "grass", room: "wjg_garden" }, "h": { tile: "house", room: "wjg_house" }, "G": { tile: "gate", room: "wjg_gate" }, "g": { tile: "grass", room: "wjg_out" }, ":": { tile: "road", room: "wjg_road" } },
  rooms: {
    wjg_wall: { name: "城牆", desc: "烏雞國的城牆。" },
    wjg_hall: { name: "烏雞國金殿", desc: "國王坐朝的地方。三年來，坐在龍椅上的人總讓老臣覺得哪裡不對。" },
    wjg_street: { name: "烏雞國街市", desc: "國中街市冷冷清清，三年前一場大旱，一位全真道士求來了雨。" },
    wjg_well: { name: "八角琉璃井", desc: "御花園深處一口八角形的琉璃井，井口長滿了青苔，井水冰涼。" },
    wjg_garden: { name: "御花園", desc: "荒廢了的御花園，芭蕉樹下壓著井口。" },
    wjg_house: { name: "民居", desc: "城裡的民居。" },
    wjg_gate: { name: "烏雞國城門", desc: "城門口的守軍無精打采。" },
    wjg_out: { name: "城外", desc: "城外的田野，西去的大路從這裡經過。" },
    wjg_road: { name: "西去大路", desc: "通往烏雞國的大路。" },
  },
});
PLACES.push({
  id: "huoyundong", name: "火雲洞", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 350, maxDist: 370, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^^^C^^^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "hyd_rock" }, "C": { tile: "cave", room: "hyd_cave" }, "g": { tile: "sand", room: "hyd_jian" }, ":": { tile: "road", room: "hyd_path" } },
  rooms: {
    hyd_rock: { name: "號山", desc: "山上寸草不生，石頭都是焦紅色的。" },
    hyd_cave: { name: "火雲洞", desc: "紅孩兒的洞府，洞口熱氣逼人，裡面據說擺著五輛小車，按金木水火土排列。" },
    hyd_jian: { name: "枯松澗", desc: "澗邊幾棵枯松，樹下常有個小孩被吊著喊救命。" },
    hyd_path: { name: "號山山道", desc: "穿過號山的山道。" },
  },
});
PLACES.push({
  id: "chechiguo", name: "車遲國", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 370, maxDist: 390, angle: [165, 195] }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#SS.HH#",
    "#.....#",
    "#hh.hh#",
    "###G###",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "ccg_wall" }, "S": { tile: "temple", room: "ccg_sanqing" }, "H": { tile: "hall", room: "ccg_hall" }, ".": { tile: "road", room: "ccg_street" }, "h": { tile: "house", room: "ccg_house" }, "G": { tile: "gate", room: "ccg_gate" }, "g": { tile: "dirt", room: "ccg_out" }, ":": { tile: "road", room: "ccg_road" } },
  rooms: {
    ccg_wall: { name: "城牆", desc: "車遲國的城牆。" },
    ccg_sanqing: { name: "三清觀", desc: "國師虎力、鹿力、羊力三位大仙住的道觀，殿上供著三清的聖像。" },
    ccg_hall: { name: "車遲國金殿", desc: "國王在這裡看三位國師和取經人鬥法。" },
    ccg_street: { name: "車遲國街市", desc: "街上看不見一個和尚，聽說都被罰去城外拉車了。" },
    ccg_house: { name: "民居", desc: "城裡的民居。" },
    ccg_gate: { name: "車遲國城門", desc: "城門外一片沙灘，五百個和尚在那裡拉車運磚。" },
    ccg_out: { name: "沙灘", desc: "城外的沙灘，車輪印深深淺淺。" },
    ccg_road: { name: "城外大路", desc: "通往車遲國的大路。" },
  },
});
PLACES.push({
  id: "tongtianhe", blank: { quest: "dt-2" }, name: "通天河", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 390, maxDist: 410, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~~~~~~~",
    "sssssss",
    "gHgggTg",
    "ggg:ggg",
  ],
  legend: { "~": { tile: "water", room: "tt_river" }, "s": { tile: "sand", room: "tt_bank" }, "g": { tile: "grass", room: "tt_village" }, "H": { tile: "hut", room: "tt_chen" }, "T": { tile: "temple", room: "tt_miao" }, ":": { tile: "road", room: "tt_path" } },
  rooms: {
    tt_river: { name: "通天河", desc: "河面寬八百里，水勢浩蕩，冬天結了冰，人們踩著冰面過河。" },
    tt_bank: { name: "通天河岸", desc: "岸邊一塊石碑，上寫『徑過八百里，亙古少人行』。" },
    tt_village: { name: "陳家莊", desc: "河邊的村莊，村民每年要送一對童男童女到廟裡祭河神。" },
    tt_chen: { name: "陳家莊院", desc: "陳澄、陳清兩兄弟的莊院，今年輪到他家送孩子去祭靈感大王。" },
    tt_miao: { name: "靈感大王廟", desc: "河神的廟，供桌上擺著豬羊，每年祭的童男童女也送到這裡。" },
    tt_path: { name: "河邊大路", desc: "通往通天河的大路。" },
  },
});
PLACES.push({
  id: "jindoushan", name: "金兜山", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 420, maxDist: 440, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^",
    "^^C^^",
    "^ggg^",
    "^^:^^",
    "^^:^^",
  ],
  legend: { "^": { tile: "stone", room: "jd_rock" }, "C": { tile: "cave", room: "jd_cave" }, "g": { tile: "grass", room: "jd_slope" }, ":": { tile: "road", room: "jd_path" } },
  rooms: {
    jd_rock: { name: "金兜山", desc: "冬天的山上積著雪。" },
    jd_cave: { name: "金兜洞", desc: "獨角兕大王的洞府，洞裡藏著一個白森森的圈子，什麼兵器都能套去。" },
    jd_slope: { name: "山坡", desc: "山坡上一座亭台樓閣，看起來像有人家，其實是妖精變的。" },
    jd_path: { name: "山道", desc: "穿過金兜山的山道。" },
  },
});
PLACES.push({
  id: "pansidong", name: "盤絲洞", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 470, maxDist: 490, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TCgggWT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "ps_wood" }, "C": { tile: "cave", room: "ps_cave" }, "g": { tile: "grass", room: "ps_glade" }, "W": { tile: "grass", room: "ps_spring" }, ":": { tile: "road", room: "ps_path" } },
  rooms: {
    ps_wood: { name: "盤絲嶺", desc: "樹林裡到處掛著白絲，像雪一樣。" },
    ps_cave: { name: "盤絲洞", desc: "洞口結滿了蛛絲，七個女子住在裡面，每天到濯垢泉去洗澡。" },
    ps_glade: { name: "林間空地", desc: "林中一片空地，幾間茅屋，靜悄悄的。" },
    ps_spring: { name: "濯垢泉", desc: "一眼熱泉，原是七仙姑洗浴的地方，後來被蜘蛛精佔了。" },
    ps_path: { name: "林中小路", desc: "穿過樹林的小路，路邊的樹枝上掛著絲。" },
  },
});
PLACES.push({
  id: "shituoling", name: "獅駝嶺", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 490, maxDist: 510, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^CgggH^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "st_rock" }, "C": { tile: "cave", room: "st_cave" }, "H": { tile: "hall", room: "st_city" }, "g": { tile: "grass", room: "st_ridge" }, ":": { tile: "road", room: "st_path" } },
  rooms: {
    st_rock: { name: "獅駝嶺", desc: "嶺上陰風慘慘，白骨成堆。" },
    st_cave: { name: "獅駝洞", desc: "青獅、白象兩個魔王的洞府，洞前小妖成群。" },
    st_city: { name: "獅駝城", desc: "大鵬魔王佔據的城池，城裡已經沒有一個活人。" },
    st_ridge: { name: "嶺上", desc: "四萬七八千小妖在這裡巡山。" },
    st_path: { name: "上嶺山道", desc: "通往獅駝嶺的山道。" },
  },
});
PLACES.push({
  id: "sishengzhuang", name: "林間莊院", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 250, maxDist: 270, angle: [165, 195] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTT",
    "THHHT",
    "TgggT",
    "TT:TT",
    "TT:TT",
  ],
  legend: { "T": { tile: "tree", room: "ssz_wood" }, "H": { tile: "hall", room: "ssz_hall" }, "g": { tile: "grass", room: "ssz_yard" }, ":": { tile: "road", room: "ssz_path" } },
  rooms: {
    ssz_wood: { name: "松林", desc: "茂密的松林。" },
    ssz_hall: { name: "莊院正廳", desc: "雕樑畫棟，陳設講究，屏風上畫著四季花鳥。有人說這座莊院一夜之間就不見了。" },
    ssz_yard: { name: "莊院前", desc: "門前的空地，旁邊是一片菜地。" },
    ssz_path: { name: "林中路", desc: "穿過松林的路。" },
  },
});
PLACES.push({
  id: "lingshan", blank: { quest: "dt-5" }, name: "靈山", kind: "scene", since: 47,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 550, maxDist: 580, angle: [170, 190] }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "^^^^^^^",
    "^^TTT^^",
    "^^...^^",
    "~~~B~~~",
    "gYg:ggg",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: { "^": { tile: "stone", room: "lsh_rock" }, "T": { tile: "temple", room: "lsh_temple" }, ".": { tile: "grass", room: "lsh_peak" }, "~": { tile: "water", room: "lsh_river" }, "B": { tile: "pier", room: "lsh_ferry" }, "g": { tile: "grass", room: "lsh_foot" }, "Y": { tile: "temple", room: "lsh_yuzhen" }, ":": { tile: "road", room: "lsh_path" } },
  rooms: {
    lsh_rock: { name: "靈山", desc: "祥光瑞氣，萬丈霞光。" },
    lsh_temple: { name: "大雷音寺", desc: "如來佛祖講經的地方，三千諸佛、五百羅漢、八大金剛、無邊菩薩都在這裡。" },
    lsh_peak: { name: "靈鷲峰", desc: "靈山的主峰，寺前青松翠柏，仙鶴飛舞。" },
    lsh_river: { name: "凌雲渡", desc: "一道大河，波濤洶湧，河上只有一根獨木橋。" },
    lsh_ferry: { name: "凌雲渡口", desc: "渡口邊有一隻無底的船，接引佛祖撐船渡人。" },
    lsh_foot: { name: "靈山腳下", desc: "山腳下鳥語花香，沒有一點凡塵氣。" },
    lsh_yuzhen: { name: "玉真觀", desc: "金頂大仙在這裡迎接取經人，替他們洗去一路風塵。" },
    lsh_path: { name: "靈山大路", desc: "通往靈山的大路，走過十萬八千里，終於到了。" },
  },
});

// ---------- world generation 48: 《封神演義》 places: 朝歌 to the east, 西岐 and 岐山 to the west ----------
PLACES.push({
  id: "zhaoge", name: "朝歌", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 4 },
  scatter: { minDist: 160, maxDist: 190, angle: [330, 350] }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "#########",
    "#HHH.SSS#",
    "#HHH.SSS#",
    "#...+...#",
    "#LL.:.ZZ#",
    "#BB.:.MM#",
    "#PP.:.hh#",
    "####G####",
    "Xggg:gggg",
  ],
  legend: { "#": { tile: "citywall", room: "cg_wall" }, "H": { tile: "hall", room: "cg_hall" }, "S": { tile: "hall", room: "cg_shouxian" }, ".": { tile: "road", room: "cg_street" }, "+": { tile: "square", room: "cg_wumen" }, "L": { tile: "hall", room: "cg_lutai" }, "Z": { tile: "hall", room: "cg_zhaixing" }, "B": { tile: "hall", room: "cg_bigan" }, "M": { tile: "store", room: "cg_market" }, "P": { tile: "square", room: "cg_paolao" }, "h": { tile: "house", room: "cg_house" }, "G": { tile: "gate", room: "cg_gate" }, ":": { tile: "road", room: "cg_yujie" }, "g": { tile: "grass", room: "cg_out" }, "X": { tile: "cave", room: "cg_xuanyuan" } },
  rooms: {
    cg_wall: { name: "朝歌城牆", desc: "殷商都城的城牆，高大厚實。" },
    cg_hall: { name: "九間殿", desc: "紂王坐朝的大殿，九開間的殿宇金碧輝煌，殿前跪過多少諫臣。" },
    cg_shouxian: { name: "壽仙宮", desc: "妲己住的宮殿，笙歌不斷，酒池肉林就在宮後。" },
    cg_street: { name: "朝歌大街", desc: "商朝的都城，街上車馬往來，只是說話的人都壓低了聲音。" },
    cg_wumen: { name: "午門", desc: "宮城的正門，門上還留著冀州侯蘇護題的反詩痕跡。" },
    cg_lutai: { name: "鹿臺", desc: "高四丈九尺的高臺，瓊樓玉宇，耗盡了天下的民力，妲己說神仙會在臺上降臨。" },
    cg_zhaixing: { name: "摘星樓", desc: "宮中最高的樓，站在樓上好像伸手就能摘到星辰。" },
    cg_bigan: { name: "比干府", desc: "亞相比干的府第，門庭冷清，主人一片忠心，屢次直言進諫。" },
    cg_market: { name: "朝歌市集", desc: "城中的市集，賣麵的、算命的、賣牛羊的擠在一起。" },
    cg_paolao: { name: "炮烙銅柱", desc: "殿前空地上立著一根空心銅柱，柱下炭火還沒有完全熄滅，地上焦黑一片。" },
    cg_house: { name: "民居", desc: "城裡的民居。" },
    cg_gate: { name: "朝歌城門", desc: "朝歌城的南門，守城的兵丁盤查得很嚴。" },
    cg_yujie: { name: "御道", desc: "從城門直通午門的大道。" },
    cg_out: { name: "朝歌城外", desc: "城外的田野。" },
    cg_xuanyuan: { name: "軒轅墳", desc: "荒草中的一座古墳，墳下的石洞裡住過一窩狐狸，洞口還有燒過的痕跡。" },
  },
});
PLACES.push({
  id: "nvwagong", misty: true, name: "女媧宮", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 200, maxDist: 220, angle: [320, 340] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTT",
    "TNNNT",
    "TgggT",
    "TT:TT",
    "TT:TT",
  ],
  legend: { "T": { tile: "tree", room: "nw_wood" }, "N": { tile: "temple", room: "nw_gong" }, "g": { tile: "grass", room: "nw_yard" }, ":": { tile: "road", room: "nw_path" } },
  rooms: {
    nw_wood: { name: "古柏", desc: "宮外一圈古柏。" },
    nw_gong: { name: "女媧宮", desc: "供奉女媧娘娘的宮殿，帳幔後是娘娘端麗的聖像。旁邊的粉壁上題著一首詩，給人洗過，墨跡淡了，還認得出來。" },
    nw_yard: { name: "宮前", desc: "宮前的香爐裡香火不斷。" },
    nw_path: { name: "進香路", desc: "進香的人走的路。" },
  },
});
PLACES.push({
  id: "youli", name: "羑里", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 210, maxDist: 230, angle: [345, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "hhhhh",
    "hJJJh",
    "ggggg",
    "gg:gg",
    "gg:gg",
  ],
  legend: { "h": { tile: "house", room: "ylc_house" }, "J": { tile: "hall", room: "ylc_prison" }, "g": { tile: "grass", room: "ylc_town" }, ":": { tile: "road", room: "ylc_path" } },
  rooms: {
    ylc_house: { name: "民居", desc: "小城裡的民居。" },
    ylc_prison: { name: "羑里監", desc: "囚禁西伯侯姬昌的地方，牆上刻滿了卦象，據說他在這裡把八卦演成了六十四卦。" },
    ylc_town: { name: "羑里城", desc: "一座小城，百姓說起西伯侯，都說他是個好人。" },
    ylc_path: { name: "城外小路", desc: "通往羑里的小路。" },
  },
});
PLACES.push({
  id: "jizhou", name: "冀州", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 220, maxDist: 250, angle: [300, 320] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#####",
    "#HHH#",
    "#...#",
    "##G##",
    "gg:gg",
  ],
  legend: { "#": { tile: "citywall", room: "jz_wall" }, "H": { tile: "hall", room: "jz_fu" }, ".": { tile: "road", room: "jz_street" }, "G": { tile: "gate", room: "jz_gate" }, "g": { tile: "grass", room: "jz_out" }, ":": { tile: "road", room: "jz_road" } },
  rooms: {
    jz_wall: { name: "冀州城牆", desc: "冀州的城牆。" },
    jz_fu: { name: "冀州侯府", desc: "冀州侯蘇護的府第，廳上掛著他當年起兵時穿的盔甲。" },
    jz_street: { name: "冀州街上", desc: "城裡的人說起蘇家的小姐，都嘆一口氣。" },
    jz_gate: { name: "冀州城門", desc: "冀州城門。" },
    jz_out: { name: "城外", desc: "城外的田野。" },
    jz_road: { name: "冀州大路", desc: "通往冀州的大路。" },
  },
});
PLACES.push({
  id: "mengjin", name: "孟津", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 130, maxDist: 150, angle: [0, 20] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~~~B~~~",
    "sssssss",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: { "~": { tile: "water", room: "mj_river" }, "B": { tile: "pier", room: "mj_ferry" }, "s": { tile: "sand", room: "mj_bank" }, "g": { tile: "grass", room: "mj_camp" }, ":": { tile: "road", room: "mj_road" } },
  rooms: {
    mj_river: { name: "黃河", desc: "濁浪滾滾的黃河。" },
    mj_ferry: { name: "孟津渡", desc: "黃河上的大渡口，武王東征時在這裡渡河，一條白魚跳進了船裡。" },
    mj_bank: { name: "河岸", desc: "渡口邊的河灘。" },
    mj_camp: { name: "諸侯營", desc: "八百諸侯在這裡會師，營帳連綿數十里。" },
    mj_road: { name: "渡口大路", desc: "通往孟津的大路。" },
  },
});
PLACES.push({
  id: "muye", name: "牧野", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 160, maxDist: 180, angle: [10, 30] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "ggggggg",
    "gHgggHg",
    "ggggggg",
    "ggg:ggg",
    "ggg:ggg",
  ],
  legend: { "g": { tile: "grass", room: "my_field" }, "H": { tile: "hut", room: "my_camp" }, ":": { tile: "road", room: "my_road" } },
  rooms: {
    my_field: { name: "牧野", desc: "一望無際的原野，草叢裡還能找到折斷的戈矛。" },
    my_camp: { name: "周營", desc: "周兵紮下的營帳。" },
    my_road: { name: "往牧野的路", desc: "通往牧野的路。" },
  },
});
PLACES.push({
  id: "juelongling", name: "絕龍嶺", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 150, maxDist: 180, angle: [250, 270] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^",
    "^^R^^",
    "^ggg^",
    "^^:^^",
    "^^:^^",
  ],
  legend: { "^": { tile: "stone", room: "jlg_rock" }, "R": { tile: "grass", room: "jlg_top" }, "g": { tile: "grass", room: "jlg_slope" }, ":": { tile: "road", room: "jlg_path" } },
  rooms: {
    jlg_rock: { name: "絕龍嶺", desc: "嶺勢險惡，寸草不生。" },
    jlg_top: { name: "嶺上", desc: "嶺上焦黑一片，地上還留著八個柱子的燒痕，聞太師就死在這裡。" },
    jlg_slope: { name: "嶺下", desc: "嶺下的山坡。" },
    jlg_path: { name: "山道", desc: "通往絕龍嶺的山道。" },
  },
});
PLACES.push({
  id: "xiqi", name: "西岐", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 120, maxDist: 160, angle: [200, 220] }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "#######",
    "#XX.JJ#",
    "#.....#",
    "#WW.hh#",
    "###G###",
    "YYY:ZZZ",
    "YYY:ZZZ",
  ],
  legend: { "#": { tile: "citywall", room: "xq_wall" }, "X": { tile: "hall", room: "xq_xiang" }, "J": { tile: "square", room: "xq_jintai" }, ".": { tile: "road", room: "xq_street" }, "W": { tile: "hall", room: "xq_palace" }, "h": { tile: "house", room: "xq_house" }, "G": { tile: "gate", room: "xq_gate" }, "Y": { tile: "grass", room: "xq_field" }, "Z": { tile: "grass", room: "xq_zhen" }, ":": { tile: "road", room: "xq_road" } },
  rooms: {
    xq_wall: { name: "西岐城牆", desc: "西岐的城牆，牆上還有當年魔家四將攻城留下的刀痕。" },
    xq_xiang: { name: "丞相府", desc: "姜子牙的相府，廳上擺著打神鞭和杏黃旗。" },
    xq_jintai: { name: "金臺", desc: "武王拜姜子牙為大元帥的金臺，高三丈，四面插著旌旗。" },
    xq_street: { name: "西岐大街", desc: "周人的都城，路上行人互相讓路，耕田的人互相讓畔，人人說這是文王的德政。" },
    xq_palace: { name: "周王宮", desc: "周王的宮殿，樸素而不奢華。" },
    xq_house: { name: "民居", desc: "城裡的民居。" },
    xq_gate: { name: "西岐城門", desc: "西岐的城門，商朝的大軍一次又一次打到這裡。" },
    xq_field: { name: "西岐城外", desc: "城外的原野，兩軍在這裡交戰過不知多少次。" },
    xq_zhen: { name: "陣地", desc: "城外一片空地，十絕陣、黃河陣都擺在這裡，地上還留著陣法的痕跡。" },
    xq_road: { name: "西岐大路", desc: "通往西岐的大路。" },
  },
});
PLACES.push({
  id: "qishan", name: "岐山", kind: "scene", since: 48,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 170, maxDist: 200, angle: [205, 225] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^",
    "^^F^^",
    "^ggg^",
    "^^:^^",
    "^^:^^",
  ],
  legend: { "^": { tile: "stone", room: "qs_rock" }, "F": { tile: "hall", room: "qs_tai" }, "g": { tile: "grass", room: "qs_slope" }, ":": { tile: "road", room: "qs_path" } },
  rooms: {
    qs_rock: { name: "岐山", desc: "周人的發祥地。" },
    qs_tai: { name: "封神臺", desc: "山上一座高臺，姜子牙在這裡依著封神榜，封了三百六十五位正神。臺上的榜文還在，風吹得獵獵作響。" },
    qs_slope: { name: "岐山坡", desc: "山坡上的草，盛夏也曾結過冰。" },
    qs_path: { name: "上山的路", desc: "上岐山的路。" },
  },
});

// ---------- world generation 49: 《水滸傳》 and 《三俠五義》 places ----------
PLACES.push({
  id: "xiaobaocun", name: "小包村", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 100, maxDist: 180, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggABgT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "xb_fill" }, "g": { tile: "grass", room: "xb_ground" }, ":": { tile: "road", room: "xb_path" }, "A": { tile: "hut", room: "xb_bao" }, "B": { tile: "hut", room: "xb_school" } },
  rooms: {
    xb_fill: { name: "村邊樹林", desc: "村子周圍的樹林。" },
    xb_ground: { name: "村中", desc: "廬州合肥的小村莊，雞犬相聞。" },
    xb_path: { name: "村口小路", desc: "通往小包村的小路。" },
    xb_bao: { name: "包家", desc: "包員外的家，院子裡曬著糧食。人說包家三公子生下來又黑又醜，差點被扔到山裡。" },
    xb_school: { name: "村塾", desc: "村裡的私塾，先生說包家黑子是他教過最聰明的學生。" },
  },
});
PLACES.push({
  id: "jinlongsi", name: "金龍寺", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 100, maxDist: 180, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TgABCgT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "jls_fill" }, "g": { tile: "grass", room: "jls_ground" }, ":": { tile: "road", room: "jls_path" }, "A": { tile: "temple", room: "jls_hall" }, "B": { tile: "grass", room: "jls_back" }, "C": { tile: "hall", room: "jls_room" } },
  rooms: {
    jls_fill: { name: "寺外松林", desc: "寺外的松林。" },
    jls_ground: { name: "寺前", desc: "寺前的空地。" },
    jls_path: { name: "上山小路", desc: "通往金龍寺的小路。" },
    jls_hall: { name: "金龍寺大殿", desc: "殿上香火冷清，寺裡的和尚看人的眼神不大對勁。" },
    jls_back: { name: "寺後院", desc: "後院一間空屋的門從外面鎖著，牆頭有人翻過的痕跡。" },
    jls_room: { name: "禪房", desc: "幾間禪房，床底下藏著不少來路不明的財物。" },
  },
});
PLACES.push({
  id: "dingyuan", name: "定遠縣", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 100, maxDist: 180, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..AB.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "dy_wall" }, ".": { tile: "road", room: "dy_street" }, "G": { tile: "gate", room: "dy_gate" }, "g": { tile: "grass", room: "dy_out" }, ":": { tile: "road", room: "dy_road" }, "A": { tile: "hall", room: "dy_yamen" }, "B": { tile: "store", room: "dy_shop" } },
  rooms: {
    dy_wall: { name: "定遠縣城牆", desc: "城牆。" },
    dy_street: { name: "定遠街上", desc: "小縣城的街道，百姓說起包縣令，都說是青天大老爺。" },
    dy_gate: { name: "定遠縣城門", desc: "城門口人來人往。" },
    dy_out: { name: "城外", desc: "城外的田野。" },
    dy_road: { name: "往定遠縣的路", desc: "通往定遠縣的大路。" },
    dy_yamen: { name: "定遠縣衙", desc: "縣衙大堂，包公做縣令時在這裡審過許多冤案。" },
    dy_shop: { name: "縣前雜貨", desc: "縣衙前的小店。" },
  },
});
PLACES.push({
  id: "nanqinggong", name: "南清宮", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 100, maxDist: 180, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..AB.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "nq_wall" }, ".": { tile: "road", room: "nq_street" }, "G": { tile: "gate", room: "nq_gate" }, "g": { tile: "grass", room: "nq_out" }, ":": { tile: "road", room: "nq_road" }, "A": { tile: "hall", room: "nq_hall" }, "B": { tile: "grass", room: "nq_garden" } },
  rooms: {
    nq_wall: { name: "南清宮城牆", desc: "城牆。" },
    nq_street: { name: "南清宮前", desc: "東京城裡一片幽靜的街坊，南清宮就在這裡。" },
    nq_gate: { name: "南清宮城門", desc: "城門口人來人往。" },
    nq_out: { name: "城外", desc: "城外的田野。" },
    nq_road: { name: "往南清宮的路", desc: "通往南清宮的大路。" },
    nq_hall: { name: "八賢王府", desc: "八賢王的府第，仁宗小時候就在這裡長大。" },
    nq_garden: { name: "王府花園", desc: "府裡的花園，假山後面有一間小屋。" },
  },
});
PLACES.push({
  id: "longhushan", name: "龍虎山", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggABg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "lh_fill" }, "g": { tile: "grass", room: "lh_ground" }, ":": { tile: "road", room: "lh_path" }, "A": { tile: "temple", room: "lh_shangqing" }, "B": { tile: "temple", room: "lh_fumo" } },
  rooms: {
    lh_fill: { name: "龍虎山", desc: "江西信州的名山，張天師的道場。" },
    lh_ground: { name: "山門前", desc: "上清宮前的山坡。" },
    lh_path: { name: "上山道", desc: "上龍虎山的山道。" },
    lh_shangqing: { name: "上清宮", desc: "天師的道宮，道眾往來不絕。" },
    lh_fumo: { name: "伏魔殿", desc: "殿門上貼著一重重封皮，殿中立著一塊石碣，背後鑿著『遇洪而開』四字。" },
  },
});
PLACES.push({
  id: "shijiacun", name: "史家村", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggABgT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "sj_fill" }, "g": { tile: "grass", room: "sj_ground" }, ":": { tile: "road", room: "sj_path" }, "A": { tile: "hall", room: "sj_house" }, "B": { tile: "square", room: "sj_chang" } },
  rooms: {
    sj_fill: { name: "村外林子", desc: "村外的樹林。" },
    sj_ground: { name: "史家村", desc: "華陰縣的史家村，三四百戶人家都姓史。" },
    sj_path: { name: "村道", desc: "通往史家村的路。" },
    sj_house: { name: "史家莊", desc: "史太公的莊院，莊上的人說少莊主史進身上刺著九條青龍。" },
    sj_chang: { name: "打麥場", desc: "莊前的打麥場，史進常在這裡使棒。" },
  },
});
PLACES.push({
  id: "weizhou", name: "渭州", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABC.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "wzh_wall" }, ".": { tile: "road", room: "wzh_street" }, "G": { tile: "gate", room: "wzh_gate" }, "g": { tile: "grass", room: "wzh_out" }, ":": { tile: "road", room: "wzh_road" }, "A": { tile: "store", room: "wzh_meat" }, "B": { tile: "inn", room: "wzh_inn" }, "C": { tile: "hall", room: "wzh_fu" } },
  rooms: {
    wzh_wall: { name: "渭州城牆", desc: "城牆。" },
    wzh_street: { name: "渭州街上", desc: "西北的州城，人說鎮關西是個屠戶，又是個惡霸。" },
    wzh_gate: { name: "渭州城門", desc: "城門口人來人往。" },
    wzh_out: { name: "城外", desc: "城外的田野。" },
    wzh_road: { name: "往渭州的路", desc: "通往渭州的大路。" },
    wzh_meat: { name: "狀元橋肉鋪", desc: "鄭屠的肉鋪，案上的肉切得整整齊齊，地上卻有一攤洗不掉的血跡。" },
    wzh_inn: { name: "潘家酒樓", desc: "魯提轄在這裡聽見金翠蓮父女哭訴。" },
    wzh_fu: { name: "經略府", desc: "老種經略相公的府衙。" },
  },
});
PLACES.push({
  id: "wutaishan", name: "五台山", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggABg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "wt_fill" }, "g": { tile: "grass", room: "wt_ground" }, ":": { tile: "road", room: "wt_path" }, "A": { tile: "temple", room: "wt_temple" }, "B": { tile: "hut", room: "wt_ting" } },
  rooms: {
    wt_fill: { name: "五台山", desc: "代州的五台山，五座山峰圍成一圈。" },
    wt_ground: { name: "山門前", desc: "寺前的空地。" },
    wt_path: { name: "上山道", desc: "上五台山的路。" },
    wt_temple: { name: "文殊院", desc: "智真長老的寺院，山門前一座亭子被人打壞了半邊，兩尊金剛也倒在地上。" },
    wt_ting: { name: "半山亭", desc: "半山上的亭子，常有挑酒的漢子在這裡歇腳。" },
  },
});
PLACES.push({
  id: "yezhulin", name: "野豬林", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggAggT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "yz_fill" }, "g": { tile: "grass", room: "yz_ground" }, ":": { tile: "road", room: "yz_path" }, "A": { tile: "grass", room: "yz_pine" } },
  rooms: {
    yz_fill: { name: "野豬林", desc: "好大一片林子，枝葉密得透不進光。" },
    yz_ground: { name: "林中", desc: "林中陰森，有名的險惡去處。" },
    yz_path: { name: "林中小路", desc: "穿過野豬林的路。" },
    yz_pine: { name: "大松樹下", desc: "林中一棵大松樹，樹幹上有繩子磨過的痕跡。" },
  },
});
PLACES.push({
  id: "damingfu", name: "大名府", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABCD#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "dm_wall" }, ".": { tile: "road", room: "dm_street" }, "G": { tile: "gate", room: "dm_gate" }, "g": { tile: "grass", room: "dm_out" }, ":": { tile: "road", room: "dm_road" }, "A": { tile: "hall", room: "dm_liang" }, "B": { tile: "hall", room: "dm_lu" }, "C": { tile: "inn", room: "dm_cuiyun" }, "D": { tile: "square", room: "dm_jiaochang" } },
  rooms: {
    dm_wall: { name: "大名府城牆", desc: "城牆。" },
    dm_street: { name: "大名府街上", desc: "河北的大名府，人稱北京，城池寬闊。" },
    dm_gate: { name: "大名府城門", desc: "城門口人來人往。" },
    dm_out: { name: "城外", desc: "城外的田野。" },
    dm_road: { name: "往大名府的路", desc: "通往大名府的大路。" },
    dm_liang: { name: "梁中書府", desc: "大名府留守梁中書的府第，年年要給岳父蔡太師送生辰綱。" },
    dm_lu: { name: "盧員外家", desc: "河北三絕盧俊義的家，人稱玉麒麟。" },
    dm_cuiyun: { name: "翠雲樓", desc: "城裡最高的酒樓，元宵節的花燈從這裡看得最清楚。" },
    dm_jiaochang: { name: "東郭校場", desc: "楊志和索超在這裡比過武。" },
  },
});
PLACES.push({
  id: "dongxicun", name: "東溪村", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggAggT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "dx_fill" }, "g": { tile: "grass", room: "dx_ground" }, ":": { tile: "road", room: "dx_path" }, "A": { tile: "hall", room: "dx_chao" } },
  rooms: {
    dx_fill: { name: "村邊林子", desc: "村邊的樹林。" },
    dx_ground: { name: "東溪村", desc: "鄆城縣的東溪村。" },
    dx_path: { name: "村道", desc: "通往東溪村的路。" },
    dx_chao: { name: "晁家莊", desc: "保正晁蓋的莊院，晁蓋人稱托塔天王，莊上常有江湖好漢出入。" },
  },
});
PLACES.push({
  id: "yuncheng", name: "鄆城縣", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..AB.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "ycx_wall" }, ".": { tile: "road", room: "ycx_street" }, "G": { tile: "gate", room: "ycx_gate" }, "g": { tile: "grass", room: "ycx_out" }, ":": { tile: "road", room: "ycx_road" }, "A": { tile: "hall", room: "ycx_yamen" }, "B": { tile: "hall", room: "ycx_wulong" } },
  rooms: {
    ycx_wall: { name: "鄆城縣城牆", desc: "城牆。" },
    ycx_street: { name: "鄆城街上", desc: "山東的小縣城，離梁山泊不遠。" },
    ycx_gate: { name: "鄆城縣城門", desc: "城門口人來人往。" },
    ycx_out: { name: "城外", desc: "城外的田野。" },
    ycx_road: { name: "往鄆城縣的路", desc: "通往鄆城縣的大路。" },
    ycx_yamen: { name: "鄆城縣衙", desc: "縣衙，押司宋江在這裡辦公，人稱及時雨。" },
    ycx_wulong: { name: "烏龍院", desc: "宋江為閻婆惜置下的小院，樓上一張床、一個招文袋。" },
  },
});
PLACES.push({
  id: "huangnigang", name: "黃泥岡", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggAgg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "hn_fill" }, "g": { tile: "sand", room: "hn_ground" }, ":": { tile: "road", room: "hn_path" }, "A": { tile: "grass", room: "hn_top" } },
  rooms: {
    hn_fill: { name: "黃泥岡", desc: "光禿禿的土岡，盛夏烈日底下熱得冒煙。" },
    hn_ground: { name: "岡上", desc: "岡上熱得厲害。" },
    hn_path: { name: "上岡的路", desc: "通往黃泥岡的路。" },
    hn_top: { name: "岡上松林", desc: "岡上一片松林，林子裡停著七輛江州車，一個挑酒的漢子坐在樹蔭下。" },
  },
});
PLACES.push({
  id: "yanggu", name: "陽穀縣", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABC.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "yg_wall" }, ".": { tile: "road", room: "yg_street" }, "G": { tile: "gate", room: "yg_gate" }, "g": { tile: "grass", room: "yg_out" }, ":": { tile: "road", room: "yg_road" }, "A": { tile: "hall", room: "yg_wuda" }, "B": { tile: "teahouse", room: "yg_wangpo" }, "C": { tile: "inn", room: "yg_shizi" } },
  rooms: {
    yg_wall: { name: "陽穀縣城牆", desc: "城牆。" },
    yg_street: { name: "陽穀街上", desc: "陽穀縣城，人人說起打虎的武都頭。" },
    yg_gate: { name: "陽穀縣城門", desc: "城門口人來人往。" },
    yg_out: { name: "城外", desc: "城外的田野。" },
    yg_road: { name: "往陽穀縣的路", desc: "通往陽穀縣的大路。" },
    yg_wuda: { name: "紫石街武家", desc: "賣炊餅的武大郎的家，樓下擺著一張靈桌。" },
    yg_wangpo: { name: "王婆茶坊", desc: "武家隔壁的茶坊，王婆什麼生意都做。" },
    yg_shizi: { name: "獅子樓", desc: "城裡的酒樓，武松在樓上鬥殺了西門慶。" },
  },
});
PLACES.push({
  id: "shiziop", name: "十字坡", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggAggT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "szp_fill" }, "g": { tile: "grass", room: "szp_ground" }, ":": { tile: "road", room: "szp_path" }, "A": { tile: "inn", room: "szp_inn" } },
  rooms: {
    szp_fill: { name: "坡上大樹", desc: "坡上幾棵大樹，樹下就是去孟州的大路。" },
    szp_ground: { name: "十字坡", desc: "四條路在這裡交會。" },
    szp_path: { name: "孟州道", desc: "去孟州的大路。" },
    szp_inn: { name: "十字坡酒店", desc: "孫二娘開的酒店，賣的包子據說是人肉餡的，過往的客人都小心翼翼。" },
  },
});
PLACES.push({
  id: "mengzhou", name: "孟州", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABC.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "mz_wall" }, ".": { tile: "road", room: "mz_street" }, "G": { tile: "gate", room: "mz_gate" }, "g": { tile: "grass", room: "mz_out" }, ":": { tile: "road", room: "mz_road" }, "A": { tile: "inn", room: "mz_kuaihuo" }, "B": { tile: "hall", room: "mz_yuanyang" }, "C": { tile: "hall", room: "mz_anping" } },
  rooms: {
    mz_wall: { name: "孟州城牆", desc: "城牆。" },
    mz_street: { name: "孟州街上", desc: "孟州城。" },
    mz_gate: { name: "孟州城門", desc: "城門口人來人往。" },
    mz_out: { name: "城外", desc: "城外的田野。" },
    mz_road: { name: "往孟州的路", desc: "通往孟州的大路。" },
    mz_kuaihuo: { name: "快活林酒店", desc: "快活林的酒店，原是施恩的，被蔣門神霸佔了去。" },
    mz_yuanyang: { name: "鴛鴦樓", desc: "張都監府後花園的樓，樓上粉牆寫著『殺人者，打虎武松也』。" },
    mz_anping: { name: "安平寨", desc: "孟州牢城營。" },
  },
});
PLACES.push({
  id: "qingfengzhai", name: "清風寨", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggAgg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "qf_fill" }, "g": { tile: "grass", room: "qf_ground" }, ":": { tile: "road", room: "qf_path" }, "A": { tile: "hall", room: "qf_zhai" } },
  rooms: {
    qf_fill: { name: "清風山", desc: "青州的清風山。" },
    qf_ground: { name: "寨前", desc: "寨前的空地，元宵節掛滿了花燈。" },
    qf_path: { name: "山道", desc: "通往清風寨的路。" },
    qf_zhai: { name: "清風寨", desc: "知寨花榮守著的寨子，正知寨劉高卻和他處處作對。" },
  },
});
PLACES.push({
  id: "jiangzhou", name: "江州", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABC.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "jzh_wall" }, ".": { tile: "road", room: "jzh_street" }, "G": { tile: "gate", room: "jzh_gate" }, "g": { tile: "grass", room: "jzh_out" }, ":": { tile: "road", room: "jzh_road" }, "A": { tile: "inn", room: "jzh_xunyang" }, "B": { tile: "square", room: "jzh_fachang" }, "C": { tile: "hall", room: "jzh_ying" } },
  rooms: {
    jzh_wall: { name: "江州城牆", desc: "城牆。" },
    jzh_street: { name: "江州街上", desc: "長江邊的州城，江上帆影點點。" },
    jzh_gate: { name: "江州城門", desc: "城門口人來人往。" },
    jzh_out: { name: "城外", desc: "城外的田野。" },
    jzh_road: { name: "往江州的路", desc: "通往江州的大路。" },
    jzh_xunyang: { name: "潯陽樓", desc: "江邊的酒樓，粉牆上題著一首反詩，落款鄆城宋江。" },
    jzh_fachang: { name: "十字路口法場", desc: "城中十字路口的法場，梁山好漢在這裡劫過法場。" },
    jzh_ying: { name: "牢城營", desc: "江州的牢城營，戴宗是這裡的節級。" },
  },
});
PLACES.push({
  id: "yiling", name: "沂嶺", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggABg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "yil_fill" }, "g": { tile: "grass", room: "yil_ground" }, ":": { tile: "road", room: "yil_path" }, "A": { tile: "cave", room: "yil_den" }, "B": { tile: "temple", room: "yil_temple" } },
  rooms: {
    yil_fill: { name: "沂嶺", desc: "沂州的沂嶺，山高林密。" },
    yil_ground: { name: "嶺上", desc: "嶺上的草叢裡有大蟲踩過的痕跡。" },
    yil_path: { name: "上嶺的路", desc: "上沂嶺的路。" },
    yil_den: { name: "虎窩", desc: "嶺上一個石洞，洞口散著骨頭。" },
    yil_temple: { name: "泗州大聖廟", desc: "嶺上的小廟。" },
  },
});
PLACES.push({
  id: "gaotangzhou", name: "高唐州", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..AB.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "gt_wall" }, ".": { tile: "road", room: "gt_street" }, "G": { tile: "gate", room: "gt_gate" }, "g": { tile: "grass", room: "gt_out" }, ":": { tile: "road", room: "gt_road" }, "A": { tile: "hall", room: "gt_fu" }, "B": { tile: "hall", room: "gt_chai" } },
  rooms: {
    gt_wall: { name: "高唐州城牆", desc: "城牆。" },
    gt_street: { name: "高唐州街上", desc: "高唐州城。" },
    gt_gate: { name: "高唐州城門", desc: "城門口人來人往。" },
    gt_out: { name: "城外", desc: "城外的田野。" },
    gt_road: { name: "往高唐州的路", desc: "通往高唐州的大路。" },
    gt_fu: { name: "高唐州府", desc: "知府高廉的府衙，他是高太尉的堂弟，會使妖法。" },
    gt_chai: { name: "柴皇城宅", desc: "柴進叔叔的宅子，花園被殷天錫強佔了去。" },
  },
});
PLACES.push({
  id: "qingzhousan", name: "青州三山", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^gABCg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "qz_fill" }, "g": { tile: "grass", room: "qz_ground" }, ":": { tile: "road", room: "qz_path" }, "A": { tile: "temple", room: "qz_baozhu" }, "B": { tile: "hut", room: "qz_taohua" }, "C": { tile: "grass", room: "qz_baihu" } },
  rooms: {
    qz_fill: { name: "青州群山", desc: "青州境內的群山。" },
    qz_ground: { name: "山下", desc: "三座山之間的谷地，往東便是青州城。" },
    qz_path: { name: "山道", desc: "通往三山的路。" },
    qz_baozhu: { name: "二龍山寶珠寺", desc: "二龍山上的寺，魯智深、楊志在這裡落草。" },
    qz_taohua: { name: "桃花山", desc: "李忠、周通的山寨。" },
    qz_baihu: { name: "白虎山", desc: "孔明、孔亮兄弟的山寨。" },
  },
});
PLACES.push({
  id: "zengtoushi", name: "曾頭市", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggABgT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "zt_fill" }, "g": { tile: "grass", room: "zt_ground" }, ":": { tile: "road", room: "zt_path" }, "A": { tile: "hall", room: "zt_fu" }, "B": { tile: "temple", room: "zt_fahua" } },
  rooms: {
    zt_fill: { name: "市外林子", desc: "市外的樹林。" },
    zt_ground: { name: "曾頭市", desc: "三千多人家的大鎮，曾家五虎霸著這一方。" },
    zt_path: { name: "市道", desc: "通往曾頭市的路。" },
    zt_fu: { name: "曾家府", desc: "曾長官和五個兒子的府第，人稱曾家五虎。" },
    zt_fahua: { name: "法華寺", desc: "市外的一座寺，寺裡的和尚說能引路去劫曾家的寨。" },
  },
});
PLACES.push({
  id: "youzhou", blank: { quest: "dt-3" }, name: "幽州", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggABg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "yzh_fill" }, "g": { tile: "grass", room: "yzh_ground" }, ":": { tile: "road", room: "yzh_path" }, "A": { tile: "hall", room: "yzh_camp" }, "B": { tile: "grass", room: "yzh_zhen" } },
  rooms: {
    yzh_fill: { name: "燕山", desc: "北邊的燕山。" },
    yzh_ground: { name: "幽州郊外", desc: "宋遼交界的原野。" },
    yzh_path: { name: "北上大路", desc: "向北的大路。" },
    yzh_camp: { name: "遼兵大營", desc: "遼國的大營，旌旗都是番字。" },
    yzh_zhen: { name: "太乙混天象陣", desc: "遼將兀顏光擺陣的平原。" },
  },
});
PLACES.push({
  id: "liaoerwa", name: "蓼兒洼", kind: "scene", since: 49,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 140, maxDist: 260, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~ggAgg~",
    "~ggggg~",
    "~~~:~~~",
    "~~~:~~~",
  ],
  legend: { "~": { tile: "water", room: "lew_fill" }, "g": { tile: "grass", room: "lew_ground" }, ":": { tile: "road", room: "lew_path" }, "A": { tile: "grass", room: "lew_tomb" } },
  rooms: {
    lew_fill: { name: "蓼兒洼", desc: "楚州城外的蓼兒洼，四面水港，中間一座小山，景色和梁山泊一般無二。" },
    lew_ground: { name: "小山", desc: "水中間的小山，長滿了蓼草。" },
    lew_path: { name: "湖邊小路", desc: "通往蓼兒洼的小路。" },
    lew_tomb: { name: "宋江墓", desc: "小山上一座墳，旁邊是李逵的墳，再過去是吳用、花榮自縊的樹。" },
  },
});

// ---------- world generation 50: 《三國演義》 places ----------
PLACES.push({
  id: "zhuojun", name: "涿郡", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TgABCgT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "zhj_fill" }, "g": { tile: "grass", room: "zhj_ground" }, ":": { tile: "road", room: "zhj_path" }, "A": { tile: "grass", room: "zhj_taoyuan" }, "B": { tile: "hall", room: "zhj_zhang" }, "C": { tile: "inn", room: "zhj_inn" } },
  rooms: {
    zhj_fill: { name: "桃林", desc: "一大片桃林，春天開得滿山粉紅。" },
    zhj_ground: { name: "樓桑村", desc: "涿郡涿縣的樓桑村，村口一棵大桑樹，遠看像車蓋。" },
    zhj_path: { name: "村道", desc: "通往樓桑村的路。" },
    zhj_taoyuan: { name: "桃園", desc: "張飛莊後的桃園，桃花正開，園中擺著香案，劉備、關羽、張飛在這裡結為兄弟。" },
    zhj_zhang: { name: "張飛莊", desc: "張飛的莊子，賣酒屠豬，頗有些莊田。" },
    zhj_inn: { name: "村中酒店", desc: "劉備和張飛在這裡喝酒，一個推車的紅臉大漢走了進來。" },
  },
});
PLACES.push({
  id: "anxi", name: "安喜縣", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..A..#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "ax_wall" }, ".": { tile: "road", room: "ax_street" }, "G": { tile: "gate", room: "ax_gate" }, "g": { tile: "grass", room: "ax_out" }, ":": { tile: "road", room: "ax_road" }, "A": { tile: "hall", room: "ax_yi" } },
  rooms: {
    ax_wall: { name: "安喜縣城牆", desc: "城牆。" },
    ax_street: { name: "安喜街上", desc: "劉備在這裡做過縣尉。" },
    ax_gate: { name: "安喜縣城門", desc: "城門口人來人往。" },
    ax_out: { name: "城外", desc: "城外的田野。" },
    ax_road: { name: "往安喜縣的路", desc: "通往安喜縣的大路。" },
    ax_yi: { name: "驛館", desc: "督郵住的驛館，館前一根拴馬樁，樹皮都被打掉了。" },
  },
});
PLACES.push({
  id: "luoyang", name: "洛陽", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABC.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "ly_wall" }, ".": { tile: "road", room: "ly_street" }, "G": { tile: "gate", room: "ly_gate" }, "g": { tile: "grass", room: "ly_out" }, ":": { tile: "road", room: "ly_road" }, "A": { tile: "hall", room: "ly_jiade" }, "B": { tile: "grass", room: "ly_wenming" }, "C": { tile: "hall", room: "ly_jin" } },
  rooms: {
    ly_wall: { name: "洛陽城牆", desc: "城牆。" },
    ly_street: { name: "洛陽街上", desc: "東漢的都城，宮闕連綿。後來被董卓一把火燒成了焦土。" },
    ly_gate: { name: "洛陽城門", desc: "城門口人來人往。" },
    ly_out: { name: "城外", desc: "城外的田野。" },
    ly_road: { name: "往洛陽的路", desc: "通往洛陽的大路。" },
    ly_jiade: { name: "嘉德殿", desc: "漢朝的宮殿，十常侍在這裡把持朝政。" },
    ly_wenming: { name: "溫明園", desc: "董卓在這裡大宴百官，提出廢立天子。" },
    ly_jin: { name: "晉宮", desc: "後來晉朝的宮殿，天下三分，終歸於晉。" },
  },
});
PLACES.push({
  id: "lvboshe", name: "呂伯奢莊", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggAggT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "lbs_fill" }, "g": { tile: "grass", room: "lbs_ground" }, ":": { tile: "road", room: "lbs_path" }, "A": { tile: "hut", room: "lbs_house" } },
  rooms: {
    lbs_fill: { name: "林子", desc: "莊外的林子。" },
    lbs_ground: { name: "莊前", desc: "成皋附近的村莊。" },
    lbs_path: { name: "村道", desc: "通往呂家莊的路。" },
    lbs_house: { name: "呂家莊", desc: "呂伯奢的家，後院傳來磨刀的聲音，其實是要殺豬待客。" },
  },
});
PLACES.push({
  id: "xuzhou", name: "徐州", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABC.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "xzh_wall" }, ".": { tile: "road", room: "xzh_street" }, "G": { tile: "gate", room: "xzh_gate" }, "g": { tile: "grass", room: "xzh_out" }, ":": { tile: "road", room: "xzh_road" }, "A": { tile: "hall", room: "xzh_fu" }, "B": { tile: "square", room: "xzh_yuanmen" }, "C": { tile: "hall", room: "xzh_baimen" } },
  rooms: {
    xzh_wall: { name: "徐州城牆", desc: "城牆。" },
    xzh_street: { name: "徐州街上", desc: "四戰之地的徐州。" },
    xzh_gate: { name: "徐州城門", desc: "城門口人來人往。" },
    xzh_out: { name: "屯土山", desc: "城外的小土山，關羽在這裡和張遼約了三件事。" },
    xzh_road: { name: "往徐州的路", desc: "通往徐州的大路。" },
    xzh_fu: { name: "徐州府", desc: "陶謙三讓徐州，劉備在這裡接了州牧的印。" },
    xzh_yuanmen: { name: "小沛轅門", desc: "轅門外一百五十步插著一枝方天畫戟，呂布說他一箭射中戟上小枝，兩家就罷兵。" },
    xzh_baimen: { name: "下邳白門樓", desc: "下邳城的城樓，呂布在這裡被縛，曹操一句話就定了他的生死。" },
  },
});
PLACES.push({
  id: "guandu", name: "官渡", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~gABCg~",
    "~ggggg~",
    "~~~:~~~",
    "~~~:~~~",
  ],
  legend: { "~": { tile: "water", room: "gd_fill" }, "g": { tile: "grass", room: "gd_ground" }, ":": { tile: "road", room: "gd_path" }, "A": { tile: "grass", room: "gd_baima" }, "B": { tile: "hall", room: "gd_cao" }, "C": { tile: "hut", room: "gd_wuchao" } },
  rooms: {
    gd_fill: { name: "黃河", desc: "黃河邊的官渡。" },
    gd_ground: { name: "官渡原野", desc: "曹袁兩家在這裡對峙。" },
    gd_path: { name: "渡口大路", desc: "通往官渡的路。" },
    gd_baima: { name: "白馬坡", desc: "關羽在萬軍之中斬了顏良的地方。" },
    gd_cao: { name: "曹營", desc: "曹操的大營，糧草快吃完了。" },
    gd_wuchao: { name: "烏巢", desc: "袁紹屯糧的地方，曹操夜襲燒了這裡的糧草。" },
  },
});
PLACES.push({
  id: "gucheng", name: "古城", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..A..#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "gc_wall" }, ".": { tile: "road", room: "gc_street" }, "G": { tile: "gate", room: "gc_gate" }, "g": { tile: "grass", room: "gc_out" }, ":": { tile: "road", room: "gc_road" }, "A": { tile: "hall", room: "gc_ya" } },
  rooms: {
    gc_wall: { name: "古城城牆", desc: "城牆。" },
    gc_street: { name: "古城街上", desc: "一座小城。" },
    gc_gate: { name: "古城城門", desc: "城門口人來人往。" },
    gc_out: { name: "城外", desc: "城外的田野。" },
    gc_road: { name: "往古城的路", desc: "通往古城的大路。" },
    gc_ya: { name: "古城縣衙", desc: "張飛佔了這座小城，關羽千里尋兄，在城下斬了蔡陽才得進城。" },
  },
});
PLACES.push({
  id: "chaisang", name: "柴桑", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABC.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "cs_wall" }, ".": { tile: "road", room: "cs_street" }, "G": { tile: "gate", room: "cs_gate" }, "g": { tile: "grass", room: "cs_out" }, ":": { tile: "road", room: "cs_road" }, "A": { tile: "hall", room: "cs_fu" }, "B": { tile: "hall", room: "cs_dudu" }, "C": { tile: "grass", room: "cs_jiang" } },
  rooms: {
    cs_wall: { name: "柴桑城牆", desc: "城牆。" },
    cs_street: { name: "柴桑街上", desc: "江東的重鎮。" },
    cs_gate: { name: "柴桑城門", desc: "城門口人來人往。" },
    cs_out: { name: "城外", desc: "城外的田野。" },
    cs_road: { name: "往柴桑的路", desc: "通往柴桑的大路。" },
    cs_fu: { name: "吳侯府", desc: "孫氏的府第，諸葛亮在這裡舌戰群儒。" },
    cs_dudu: { name: "都督府", desc: "周瑜的都督府。" },
    cs_jiang: { name: "江邊", desc: "孫策在這裡練兵，人稱小霸王。" },
  },
});
PLACES.push({
  id: "tanxi", name: "檀溪", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~ggAgg~",
    "~ggggg~",
    "~~~:~~~",
    "~~~:~~~",
  ],
  legend: { "~": { tile: "water", room: "tx_fill" }, "g": { tile: "grass", room: "tx_ground" }, ":": { tile: "road", room: "tx_path" }, "A": { tile: "sand", room: "tx_bank" } },
  rooms: {
    tx_fill: { name: "檀溪", desc: "數丈寬的溪水，水流湍急。" },
    tx_ground: { name: "溪邊", desc: "溪邊的草地。" },
    tx_path: { name: "襄陽西門外", desc: "從襄陽西門出來的路。" },
    tx_bank: { name: "檀溪岸", desc: "劉備騎的盧馬一躍三丈，跳過了這條溪。" },
  },
});
PLACES.push({
  id: "huarongdao", name: "華容道", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggAggT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "hr_fill" }, "g": { tile: "grass", room: "hr_ground" }, ":": { tile: "road", room: "hr_path" }, "A": { tile: "grass", room: "hr_narrow" } },
  rooms: {
    hr_fill: { name: "林子", desc: "道旁的樹林。" },
    hr_ground: { name: "華容道", desc: "赤壁敗走的必經之路。" },
    hr_path: { name: "大路", desc: "通往華容的大路。" },
    hr_narrow: { name: "華容小路", desc: "一條泥濘的小路，關羽在這裡放走了曹操。" },
  },
});
PLACES.push({
  id: "lukou", name: "陸口", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~ggAgg~",
    "~ggggg~",
    "~~~:~~~",
    "~~~:~~~",
  ],
  legend: { "~": { tile: "water", room: "lk_fill" }, "g": { tile: "sand", room: "lk_ground" }, ":": { tile: "road", room: "lk_path" }, "A": { tile: "hall", room: "lk_ting" } },
  rooms: {
    lk_fill: { name: "長江", desc: "滔滔長江。" },
    lk_ground: { name: "江岸", desc: "江邊的灘地。" },
    lk_path: { name: "江邊路", desc: "通往陸口的路。" },
    lk_ting: { name: "臨江亭", desc: "魯肅請關羽赴宴的亭子，關羽只帶一口刀、一隻小船就來了。" },
  },
});
PLACES.push({
  id: "luofengpo", name: "落鳳坡", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggAgg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "lf_fill" }, "g": { tile: "grass", room: "lf_ground" }, ":": { tile: "road", room: "lf_path" }, "A": { tile: "grass", room: "lf_slope" } },
  rooms: {
    lf_fill: { name: "山", desc: "兩旁山勢逼窄。" },
    lf_ground: { name: "山谷", desc: "狹窄的山谷。" },
    lf_path: { name: "入川小路", desc: "入川的小路。" },
    lf_slope: { name: "落鳳坡", desc: "龐統騎著劉備的白馬經過這裡，坡名『落鳳』，他心裡一驚。" },
  },
});
PLACES.push({
  id: "bajun", name: "巴郡", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..A..#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "bjx_wall" }, ".": { tile: "road", room: "bjx_street" }, "G": { tile: "gate", room: "bjx_gate" }, "g": { tile: "grass", room: "bjx_out" }, ":": { tile: "road", room: "bjx_road" }, "A": { tile: "hall", room: "bj2_fu" } },
  rooms: {
    bjx_wall: { name: "巴郡城牆", desc: "城牆。" },
    bjx_street: { name: "巴郡街上", desc: "蜀地的城。" },
    bjx_gate: { name: "巴郡城門", desc: "城門口人來人往。" },
    bjx_out: { name: "城外", desc: "城外的田野。" },
    bjx_road: { name: "往巴郡的路", desc: "通往巴郡的大路。" },
    bj2_fu: { name: "巴郡府", desc: "老將嚴顏守的城，張飛在這裡義釋嚴顏。" },
  },
});
PLACES.push({
  id: "dingjunshan", name: "定軍山", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggABg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "djs_fill" }, "g": { tile: "grass", room: "djs_ground" }, ":": { tile: "road", room: "djs_path" }, "A": { tile: "grass", room: "djs_top" }, "B": { tile: "hall", room: "djs_camp" } },
  rooms: {
    djs_fill: { name: "定軍山", desc: "漢中的定軍山。" },
    djs_ground: { name: "山下", desc: "山下的平地。" },
    djs_path: { name: "山道", desc: "上定軍山的路。" },
    djs_top: { name: "山頂", desc: "黃忠在這裡斬了夏侯淵。" },
    djs_camp: { name: "夏侯淵營", desc: "魏軍的營寨。" },
  },
});
PLACES.push({
  id: "fancheng", name: "樊城", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..AB.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "fcc_wall" }, ".": { tile: "road", room: "fcc_street" }, "G": { tile: "gate", room: "fcc_gate" }, "g": { tile: "grass", room: "fcc_out" }, ":": { tile: "road", room: "fcc_road" }, "A": { tile: "hall", room: "fcc_tower" }, "B": { tile: "grass", room: "fcc_zeng" } },
  rooms: {
    fcc_wall: { name: "樊城城牆", desc: "城牆。" },
    fcc_street: { name: "樊城街上", desc: "漢水邊的城。" },
    fcc_gate: { name: "樊城城門", desc: "城門口人來人往。" },
    fcc_out: { name: "城外", desc: "城外的田野。" },
    fcc_road: { name: "往樊城的路", desc: "通往樊城的大路。" },
    fcc_tower: { name: "樊城城樓", desc: "曹仁死守的城樓。" },
    fcc_zeng: { name: "罾口川", desc: "于禁七軍屯在這低窪地方，關羽決了襄江的水，七軍盡沒。" },
  },
});
PLACES.push({
  id: "maicheng", name: "麥城", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#..A..#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "mc_wall" }, ".": { tile: "road", room: "mc_street" }, "G": { tile: "gate", room: "mc_gate" }, "g": { tile: "grass", room: "mc_out" }, ":": { tile: "road", room: "mc_road" }, "A": { tile: "hall", room: "mc_ya" } },
  rooms: {
    mc_wall: { name: "麥城城牆", desc: "城牆。" },
    mc_street: { name: "麥城街上", desc: "破敗的小城。" },
    mc_gate: { name: "麥城城門", desc: "城門口人來人往。" },
    mc_out: { name: "城外", desc: "城外的田野。" },
    mc_road: { name: "往麥城的路", desc: "通往麥城的大路。" },
    mc_ya: { name: "麥城城樓", desc: "關羽敗走到這座小城，城小兵少，四面都是吳兵。" },
  },
});
PLACES.push({
  id: "baidicheng", name: "白帝城", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~ggAgg~",
    "~ggggg~",
    "~~~:~~~",
    "~~~:~~~",
  ],
  legend: { "~": { tile: "water", room: "bdc_fill" }, "g": { tile: "grass", room: "bdc_ground" }, ":": { tile: "road", room: "bdc_path" }, "A": { tile: "hall", room: "bdc_yongan" } },
  rooms: {
    bdc_fill: { name: "長江", desc: "三峽口的江水。" },
    bdc_ground: { name: "白帝城", desc: "江邊山上的小城。" },
    bdc_path: { name: "上城石階", desc: "上白帝城的石階。" },
    bdc_yongan: { name: "永安宮", desc: "劉備病重，在這裡託孤給諸葛亮。" },
  },
});
PLACES.push({
  id: "nanzhong", blank: { quest: "dt-4" }, name: "南中", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TggABgT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "nz_fill" }, "g": { tile: "grass", room: "nz_ground" }, ":": { tile: "road", room: "nz_path" }, "A": { tile: "cave", room: "nz_cave" }, "B": { tile: "sand", room: "nz_lu" } },
  rooms: {
    nz_fill: { name: "密林", desc: "瘴氣瀰漫的密林。" },
    nz_ground: { name: "林中空地", desc: "林中的空地。" },
    nz_path: { name: "林中小路", desc: "南去的小路。" },
    nz_cave: { name: "孟獲洞", desc: "南蠻王孟獲的洞府，七次被擒，七次被放。" },
    nz_lu: { name: "瀘水", desc: "瀘水邊，五月渡瀘，深入不毛。" },
  },
});
PLACES.push({
  id: "jieting", name: "街亭", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggABg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "jt_fill" }, "g": { tile: "grass", room: "jt_ground" }, ":": { tile: "road", room: "jt_path" }, "A": { tile: "hall", room: "jt_camp" }, "B": { tile: "grass", room: "jt_water" } },
  rooms: {
    jt_fill: { name: "山", desc: "街亭四周的山。" },
    jt_ground: { name: "街亭", desc: "隴西的咽喉要道。" },
    jt_path: { name: "大路", desc: "通往街亭的大路。" },
    jt_camp: { name: "山上營寨", desc: "馬謖不聽王平勸，把營紮在山上。" },
    jt_water: { name: "山下水源", desc: "山下的水源，被魏軍一斷，山上便沒了水。" },
  },
});
PLACES.push({
  id: "wuzhangyuan", name: "五丈原", kind: "scene", since: 50,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 120, maxDist: 240, angle: [0, 360] }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "^^^^^^^",
    "^ggAgg^",
    "^ggggg^",
    "^^^:^^^",
    "^^^:^^^",
  ],
  legend: { "^": { tile: "stone", room: "wzy_fill" }, "g": { tile: "grass", room: "wzy_ground" }, ":": { tile: "road", room: "wzy_path" }, "A": { tile: "hall", room: "wzy_tent" } },
  rooms: {
    wzy_fill: { name: "山", desc: "原上的山。" },
    wzy_ground: { name: "五丈原", desc: "秋風蕭瑟，蜀軍的營寨連綿。" },
    wzy_path: { name: "原上大路", desc: "通往五丈原的路。" },
    wzy_tent: { name: "中軍帳", desc: "諸葛亮在帳中點起七星燈祈禳，燈卻被魏延撞滅了。" },
  },
});

// ---------- world generation 51: 登州 and 芒碭山 (《水滸傳》 第四十九、五十九回) ----------
PLACES.push({
  id: "dengzhou", blank: { quest: "dt-1" }, name: "登州", kind: "scene", since: 51,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 4 },
  scatter: { minDist: 120, maxDist: 260, angle: [20, 70] }, entrance: { x: 0, y: 4, facing: "s" },
  rows: [
    "^^^^^^^^^^^",
    "^Dgg^^gVVg^",
    "^gggggggggg",
    "#####G#####",
    "#LLh...MMM#",
    "#h.....hMh#",
    "#####S#####",
    "gKK..:..ggg",
    "ggggg:ggggg",
  ],
  legend: { "^": { tile: "stone", room: "dzh_hill" }, "D": { tile: "floor", room: "dzh_yun" }, "g": { tile: "grass", room: "dzh_wild" }, "V": { tile: "grass", room: "dzh_shan" }, "#": { tile: "citywall", room: "dzh_wall" }, "G": { tile: "gate", room: "dzh_gate_n" }, "S": { tile: "gate", room: "dzh_gate_s" }, "L": { tile: "hut", room: "dzh_lao" }, "h": { tile: "house", room: "dzh_house" }, ".": { tile: "lane", room: "dzh_street" }, "M": { tile: "hall", room: "dzh_mao" }, "K": { tile: "inn", room: "dzh_shop" }, ":": { tile: "road", room: "dzh_road" } },
  rooms: {
    dzh_hill: { name: "登州山", desc: "州城外層層疊疊的山，山裡虎狼出沒。" },
    dzh_yun: { name: "登雲山寨", desc: "登雲山臺峪裡一個小小的寨子，聚著八九十個嘍囉，門前架著一口大鍋。" },
    dzh_wild: { name: "登州郊野", desc: "海風吹過來，帶著鹹味，野草一片一片伏倒又立起。" },
    dzh_shan: { name: "窩弓坡", desc: "獵戶們埋窩弓藥箭的山坡，草上還有一道滾壓過的痕跡，一直通到山下人家的後園。" },
    dzh_wall: { name: "登州城牆", desc: "靠海的城牆，磚縫裡結著白白的鹽霜。" },
    dzh_gate_n: { name: "登州北門", desc: "城門外就是山，門邊貼著限期捕虎的告示。" },
    dzh_gate_s: { name: "登州東門", desc: "出了這座門，再走十里就是十里牌。" },
    dzh_lao: { name: "登州大牢", desc: "陰森森的大牢，牆角一個獄神龕，點著一盞小燈。牢房裡鎖著兩條大漢。" },
    dzh_house: { name: "民居", desc: "登州城裡的人家，屋頂上曬著魚乾。" },
    dzh_street: { name: "登州大街", desc: "一條通向州衙的大街，賣海貨的攤子一個接一個。" },
    dzh_mao: { name: "毛家莊", desc: "毛太公的莊院，前廳寬敞，後園的門上掛著一把大鎖，鎖上的鏽卻是新抹上去的。" },
    dzh_shop: { name: "十里牌酒店", desc: "東門外十里牌的酒店，門前掛著牛羊肉，後面還有一間賭場，吆喝聲震天。" },
    dzh_road: { name: "登州大路", desc: "通往登州的大路，挑著海貨的腳夫一個跟著一個。" },
  },
});
PLACES.push({
  id: "mangdang", name: "芒碭山", kind: "scene", since: 51,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  scatter: { minDist: 90, maxDist: 200, angle: [300, 350] }, entrance: { x: 0, y: 3, facing: "s" },
  rows: [
    "^^^^^^^",
    "^^ttt^^",
    "^^tTt^^",
    "^^^s^^^",
    "^CgsgC^",
    "^^^s^^^",
    "ggg:ggg",
  ],
  legend: { "^": { tile: "stone", room: "mds_cliff" }, "t": { tile: "grass", room: "mds_ding" }, "T": { tile: "floor", room: "mds_top" }, "s": { tile: "road", room: "mds_path" }, "C": { tile: "hut", room: "mds_camp" }, "g": { tile: "grass", room: "mds_slope" }, ":": { tile: "road", room: "mds_road" } },
  rooms: {
    mds_cliff: { name: "芒碭山崖", desc: "漢高祖斬蛇的芒碭山，山勢險惡。" },
    mds_ding: { name: "山頂亂石", desc: "山頂上到處是怪石，風一吹，彷彿都會動。" },
    mds_top: { name: "混世魔王陣", desc: "一座石壇，四面插著黑旗，旗上畫滿了符。壇上陰風慘慘，伸手看不清五指。" },
    mds_path: { name: "上山小路", desc: "一條陡峭的小路，路旁插著「混世魔王」的旗號。" },
    mds_camp: { name: "芒碭山寨", desc: "山腰的寨子，三千嘍囉在這裡操演團牌。" },
    mds_slope: { name: "山腰", desc: "山腰的草坡，草裡插著折斷的標槍。" },
    mds_road: { name: "芒碭山下", desc: "山下的大路，過往客商都繞著走。" },
  },
});

// world generation 52: the greater 蘇州 (the sea and 吉零國 to the north as before; 十五貫, 唐解元, 虎丘劍池)
{
  const i = PLACES.findIndex((p) => p.id === "dongtinghong-45" && p.until === undefined), small = PLACES[i], old = small.rooms;
  PLACES[i] = {
    ...small, since: 52, spawn: { x: 0, y: 9 }, entrance: { x: 0, y: 10, facing: "s" }, scatter: { minDist: 60, maxDist: 110 }, name: "蘇州",
    rows: [
      "~~~~~~~~~~~~~~~~~~~~~",
      "~~JJJJ~~~~~~~~~II~~~~",
      "~~JJJJ~~~~~~~~~II~~~~",
      "~~~~~~~~~~~~~~~~~~~~~",
      "~~~~~~~~~~~~~~~~~~~~~",
      "sssMMMssssDssBsssssss",
      "##########C##########",
      "#hhPPP.hh.|.hhh.XXX.#",
      "#..PPP....|.....XXX.#",
      "w=========|=========E",
      "#-----z---Z---z-----#",
      "#.hh....h.|.hh.YYYY.#",
      "#.SSS.KK..|....YYYY.#",
      "W=========|=========#",
      "#.hh.LLL..|.TTT.hh..#",
      "#.AA.LLL..|.TTT.....#",
      "#.........|.........#",
      "##########G##########",
      "^^UUffffff:fffRRf~~~~",
      "^dVUffffff:fffffffN~~",
      "^^VUffffff:ffffffffff",
    ],
    legend: { "~": { tile: "water", room: "dt_sea" }, "J": { tile: "lane", room: "dt_jiling" }, "I": { tile: "sand", room: "dt_island" }, "s": { tile: "sand", room: "sz_shore" }, "M": { tile: "lane", room: "dt_market" }, "D": { tile: "pier", room: "dt_dock" }, "B": { tile: "hut", room: "dt_persian" }, "f": { tile: "grass", room: "sz_field" }, ":": { tile: "road", room: "sz_road" }, "#": { tile: "citywall", room: "sz_wall" }, "C": { tile: "gate", room: "sz_changmen" }, "E": { tile: "gate", room: "sz_loumen" }, "W": { tile: "gate", room: "sz_xumen" }, "w": { tile: "gate", room: "sz_pingmen" }, "G": { tile: "gate", room: "sz_panmen" }, "h": { tile: "house", room: "sz_house" }, ".": { tile: "lane", room: "sz_lane" }, "|": { tile: "road", room: "sz_guanqian" }, "=": { tile: "road", room: "sz_shantang" }, "-": { tile: "water", room: "sz_canal" }, "z": { tile: "pier", room: "sz_qiao" }, "Z": { tile: "pier", room: "sz_yueqiao" }, "P": { tile: "hut", room: "sz_taohua" }, "X": { tile: "temple", room: "sz_xuanmiao" }, "Y": { tile: "hall", room: "sz_fuya" }, "S": { tile: "teahouse", room: "sz_shuchang" }, "K": { tile: "hut", room: "sz_xiufang" }, "L": { tile: "grass", room: "sz_canglang" }, "T": { tile: "temple", room: "sz_dongyue" }, "A": { tile: "hall", room: "sz_huafu" }, "^": { tile: "stone", room: "sz_shan" }, "U": { tile: "floor", room: "sz_huqiu" }, "V": { tile: "water", room: "sz_jianchi" }, "d": { tile: "sand", room: "sz_shiji" }, "R": { tile: "temple", room: "sz_hanshan" }, "N": { tile: "pier", room: "sz_fengqiao" } },
    rooms: {
      dt_sea: old.dt_sea, dt_jiling: old.dt_jiling, dt_island: old.dt_island, dt_market: old.dt_market, dt_dock: old.dt_dock, dt_persian: old.dt_persian, sz_shore: old.sz_shore, sz_field: old.sz_field, sz_road: old.sz_road,
      sz_wall: { name: "蘇州城牆", desc: "伍子胥相土嘗水築下的闔閭城，水陸城門並列，城牆下就是護城河。" },
      sz_changmen: { name: "閶門", desc: "蘇州的西北門閶門，天下最繁華的所在。門外萬商雲集，海船就泊在江口。" },
      sz_loumen: { name: "婁門", desc: "城東的婁門，往東是崑山的大路。" },
      sz_xumen: { name: "胥門", desc: "城西的胥門，伍子胥的頭顱曾經懸在這裡，望著越兵進城。" },
      sz_pingmen: { name: "平門", desc: "城西北的平門，出門望得見一片湖蕩。" },
      sz_panmen: { name: "盤門", desc: "城南的盤門，水陸兩道城門並排開著，搖櫓的船和挑擔的人各走各的。" },
      sz_house: { name: "枕河人家", desc: "粉牆黛瓦，家家枕著河，後門石級一直落到水裡。" },
      sz_lane: { name: "蘇州小巷", desc: "細細長長的石板巷，牆裡伸出一枝白蘭花，賣花的阿婆慢悠悠地喊著。" },
      sz_guanqian: { name: "觀前街", desc: "玄妙觀前的大街，糖食、滷味、糕團，香味一路跟著你走。" },
      sz_shantang: { name: "山塘街", desc: "白樂天開河築堤修成的山塘街，一邊是河，一邊是街，畫舫一艘接一艘，彈詞聲從窗裡飄出來。" },
      sz_canal: { name: "平江河", desc: "穿城而過的小河，搖櫓船咿咿呀呀地搖過去。" },
      sz_qiao: { name: "石拱橋", desc: "一座小小的石拱橋，橋洞和水裡的倒影合成一個圓。" },
      sz_yueqiao: { name: "樂橋", desc: "城中央的樂橋，橋上人擠人，橋下船擠船。" },
      sz_taohua: { name: "桃花庵", desc: "桃花塢裡幾間茅屋，四周種滿了桃樹，花瓣落在酒杯裡，也沒人去揀。" },
      sz_xuanmiao: { name: "玄妙觀", desc: "三清殿重檐疊瓦，氣象森嚴，殿前卻是賣藝的、相面的、吃小食的，擠成一團。" },
      sz_fuya: { name: "蘇州府衙", desc: "知府大堂，堂前立著一塊戒石，刻著「爾俸爾祿，民膏民脂」。" },
      sz_shuchang: { name: "書場", desc: "一間臨河的書場，一張半桌，一把三弦，臺下的茶客閉著眼睛，手指在桌上輕輕打拍子。" },
      sz_xiufang: { name: "繡坊", desc: "繡架一排排擺著，姑娘們低著頭，只聽見針尖穿過緞子的聲音。" },
      sz_canglang: { name: "滄浪亭", desc: "一池碧水繞著假山，山上一座小亭，柱上題著「清風明月本無價」。" },
      sz_dongyue: { name: "東嶽廟", desc: "陰沉沉的東嶽廟，兩旁塑著七十二司，判官手裡的生死簿翻開著，看得人心裡發毛。" },
      sz_huafu: { name: "華學士府", desc: "華學士在蘇州的別業，粉牆高聳，門前貼著一張招書僮的紅紙。" },
      sz_shan: { name: "虎丘山石", desc: "虎丘的山石，赤褐色的，傳說是殉葬工匠的血染的。" },
      sz_huqiu: { name: "虎丘千人石", desc: "一塊能坐千人的大盤石，旁邊兩片石崖夾著一泓深水，崖上刻著「虎丘劍池」。山上一座塔，斜斜地立著。" },
      sz_jianchi: { name: "劍池", desc: "劍池的水又深又冷，望下去黑沉沉的，彷彿有劍光一閃。" },
      sz_shiji: { name: "池中石磯", desc: "劍池盡頭一塊小小的石磯，石縫裡塞滿了水草，三面是崖，一面是水。", finds: { item: "yuchangjian", text: "你把手伸進石縫，在水草底下摸到一件冰涼的東西，抽出來一看：一口短劍，劍身上的紋路彎彎曲曲，就像魚腸一樣！" } },
      sz_hanshan: { name: "寒山寺", desc: "楓橋邊的寒山寺，山門對著運河，鐘樓上掛著一口大鐘。" },
      sz_fengqiao: { name: "楓橋", desc: "楓橋邊泊著幾條客船，漁火點點，霜氣滿天。" },
    },
  };
}
// world generation 52: the greater 應天府 (《儒林外史》: 貢院 with its 號舍, 秦淮河, 利涉橋, 河房, 清涼山)
{
  const i = PLACES.findIndex((p) => p.id === "yingtianfu" && p.until === undefined), small = PLACES[i], old = small.rooms;
  PLACES[i] = {
    ...small, since: 52, spawn: { x: 0, y: 9 }, entrance: { x: 0, y: 10, facing: "s" }, scatter: { minDist: 60, maxDist: 110 },
    rows: [
      "##########B##########",
      "#cccAccc.h|h.KKKK.hh#",
      "#cccyccc..|..KKKK.hh#",
      "#cccyccc..|.........#",
      "####L###..|.PPPP.JJ.#",
      "#.........|.PPPP.JJ.#",
      "w=========|=========e",
      "#.OOO.TT..|.h.QQQQ..#",
      "#.OOO.TT..|.h.QQQQ..#",
      "#.........|.........#",
      "#--p------q------p--#",
      "#.RRR.....|...DDDD..#",
      "#.RRR.MMM.|...DDDD..#",
      "s=========|=========t",
      "#.FF.MMM..|.YY.UU.h.#",
      "#.FF......|.YY.UU.h.#",
      "#.........|.........#",
      "##########G##########",
      "~~~Wgggggg:gggHHHgggg",
      "~~~Wgggggg:gggHHHgggg",
      "gggggggggg:gggggggggg",
    ],
    legend: { "#": { tile: "citywall", room: "yt_wall" }, "c": { tile: "floor", room: "yt_cell" }, "A": { tile: "hall", room: "yt_hall" }, "y": { tile: "lane", room: "yt_yong" }, "L": { tile: "gate", room: "yt_longmen" }, "F": { tile: "floor", room: "yt_fan" }, "T": { tile: "teahouse", room: "yt_tea" }, "M": { tile: "lane", room: "yt_market" }, "Q": { tile: "hall", room: "yt_wumen" }, "Y": { tile: "floor", room: "yt_yan" }, "G": { tile: "gate", room: "yt_gate" }, "W": { tile: "grass", room: "yt_lake" }, "~": { tile: "water", room: "yt_water" }, "g": { tile: "grass", room: "yt_field" }, "=": { tile: "lane", room: "yt_street" }, "|": { tile: "road", room: "yt_road" }, ":": { tile: "road", room: "yt_guandao" }, "B": { tile: "gate", room: "yt_beimen" }, "w": { tile: "gate", room: "yt_ximen" }, "e": { tile: "gate", room: "yt_dongmen" }, "s": { tile: "gate", room: "yt_shuiximen" }, "t": { tile: "gate", room: "yt_tongji" }, "h": { tile: "house", room: "yt_house" }, ".": { tile: "lane", room: "yt_lane" }, "K": { tile: "hall", room: "yt_guozijian" }, "P": { tile: "temple", room: "yt_chaotian" }, "J": { tile: "temple", room: "yt_jiming" }, "O": { tile: "temple", room: "yt_fuzimiao" }, "-": { tile: "water", room: "yt_qinhuai" }, "p": { tile: "pier", room: "yt_taoye" }, "q": { tile: "pier", room: "yt_lishe" }, "R": { tile: "hut", room: "yt_hefang" }, "D": { tile: "hall", room: "yt_xianya" }, "U": { tile: "lane", room: "yt_wuyi" }, "H": { tile: "grass", room: "yt_qingliang" } },
    rooms: {
      yt_wall: old.yt_wall, yt_cell: old.yt_cell, yt_hall: old.yt_hall, yt_yong: old.yt_yong, yt_longmen: old.yt_longmen, yt_fan: old.yt_fan, yt_tea: old.yt_tea, yt_market: old.yt_market, yt_wumen: old.yt_wumen, yt_yan: old.yt_yan, yt_gate: old.yt_gate, yt_lake: old.yt_lake, yt_water: old.yt_water, yt_field: old.yt_field, yt_street: old.yt_street, yt_road: old.yt_road,
      yt_guandao: { name: "聚寶門外大路", desc: "聚寶門外的大路，兩旁是賣板鴨的鋪子。" },
      yt_beimen: { name: "太平門", desc: "城北的太平門，門外就是鍾山，山色一天變幾回。" },
      yt_ximen: { name: "清涼門", desc: "城西的清涼門，靠著清涼山。" },
      yt_dongmen: { name: "朝陽門", desc: "城東的朝陽門，太陽頭一個照到的地方。" },
      yt_shuiximen: { name: "水西門", desc: "水西門外泊滿了船，進京趕考的、販鹽的、送妾的，都在這裡上岸。" },
      yt_tongji: { name: "通濟門", desc: "城東南的通濟門，秦淮河從旁邊的水關流進城來。" },
      yt_house: { name: "人家", desc: "應天府的人家，門口多半掛著一隻鳥籠。" },
      yt_lane: { name: "深巷", desc: "城裡幾十條大街，幾百條小巷，賣花的挑著擔子慢慢走過。連挑糞的都有些六朝煙水氣。" },
      yt_guozijian: { name: "國子監", desc: "國子監的琉璃牌坊後頭，書聲琅琅，幾個監生卻在後門數著銀子。" },
      yt_chaotian: { name: "朝天宮", desc: "百官演習朝賀的地方，紅牆黃瓦，臺階上長著幾根青草。" },
      yt_jiming: { name: "雞鳴寺", desc: "山坡上的雞鳴寺，一口古井叫胭脂井，亡國的皇帝帶著妃子躲在裡面，給人用繩子吊了上來。" },
      yt_fuzimiao: { name: "夫子廟", desc: "供著大成至聖先師的夫子廟，廟前卻是全城最熱鬧的地方，花燈、糖人、蟋蟀罐，什麼都有。" },
      yt_qinhuai: { name: "秦淮河", desc: "十里秦淮，畫舫的燈影落在水裡，笙簫聲從一頭飄到另一頭。" },
      yt_taoye: { name: "桃葉渡", desc: "王獻之送愛妾桃葉過河的渡口，欄杆邊總有人在等人。" },
      yt_lishe: { name: "利涉橋", desc: "秦淮河上的利涉橋，橋邊掛著一塊招牌，圍了一圈看熱鬧的人。" },
      yt_hefang: { name: "秦淮河房", desc: "臨河的一排河房，推開窗就是秦淮河。屋裡琴書散亂，階下碎了一地的方磚。" },
      yt_xianya: { name: "上元縣衙", desc: "上元縣的大堂，兩邊擺著刑具，差人們一見有錢的進來就站直了。" },
      yt_wuyi: { name: "烏衣巷", desc: "當年王謝兩家的烏衣巷，如今住的都是平常百姓，屋簷下有燕子做窠。" },
      yt_qingliang: { name: "清涼山", desc: "城西的清涼山，極是幽靜，一個灌園的老者種著幾畝菜，桌椅就擺在大樹底下。" },
    },
  };
}

// ---------- world generation 53: 揚州 (《太平廣記·張老》《杜牧》), 濟南府 and 冥府, 陵陽, 順天 (《聊齋志異》, 二拍), 獨樹浦 (〈謝小娥傳〉) ----------
PLACES.push({
  id: "yangzhou", name: "揚州", kind: "scene", since: 53,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 9 },
  scatter: { minDist: 60, maxDist: 130 }, entrance: { x: 0, y: 9, facing: "s" },
  rows: [
    "^^DD^^ggLLLLLLLLLgggg",
    "^^DD^^ggLLLLMLLLLgggg",
    "ggppppppppppMppppppVg",
    "gggggggggg:gggggggggg",
    "##########N##########",
    "#hhFFF.hh.|.hhh.QQQ.#",
    "#..FFF....|.....QQQ.#",
    "W=========|=========E",
    "#.hh.BB.h.|.h.TTT.h.#",
    "#....BB...|...TTT...#",
    "#-----z---Z---z-----#",
    "#.YYY.....|....JJJJ.#",
    "#.YYY.hh..|.hh.JJJJ.#",
    "#=========|=========#",
    "#.hh..hh..|..hh..hh.#",
    "##########S##########",
    "gggggggggg:gggggggggg",
    "KKKKKKKKKK:KKKKKKKKKK",
    "~~~~~~~~~~:~~~~~~~~~~",
  ],
  legend: { "^": { tile: "stone", room: "yzc_gang" }, "D": { tile: "temple", room: "yzc_daming" }, "g": { tile: "grass", room: "yzc_ye" }, "L": { tile: "water", room: "yzc_hu" }, "M": { tile: "pier", room: "yzc_ershisi" }, "p": { tile: "road", room: "yzc_di" }, "V": { tile: "grass", room: "yzc_gua" }, ":": { tile: "road", room: "yzc_guandao" }, "#": { tile: "citywall", room: "yzc_wall" }, "N": { tile: "gate", room: "yzc_beimen" }, "S": { tile: "gate", room: "yzc_nanmen" }, "W": { tile: "gate", room: "yzc_ximen" }, "E": { tile: "gate", room: "yzc_dongmen" }, "h": { tile: "house", room: "yzc_house" }, ".": { tile: "lane", room: "yzc_lane" }, "|": { tile: "road", room: "yzc_dajie" }, "=": { tile: "road", room: "yzc_dongguan" }, "F": { tile: "hall", room: "yzc_jiedu" }, "Q": { tile: "temple", room: "yzc_qionghua" }, "B": { tile: "herbshop", room: "yzc_beidi" }, "T": { tile: "teahouse", room: "yzc_cha" }, "-": { tile: "water", room: "yzc_he" }, "z": { tile: "pier", room: "yzc_xiaoqiao" }, "Z": { tile: "road", room: "yzc_kaiming" }, "Y": { tile: "inn", room: "yzc_lou" }, "J": { tile: "grass", room: "yzc_yuan" }, "K": { tile: "pier", room: "yzc_matou" }, "~": { tile: "water", room: "yzc_yunhe" } },
  rooms: {
    yzc_gang: { name: "蜀岡", desc: "城北一道低低的山岡，傳說地脈一直通到蜀中。" },
    yzc_daming: { name: "大明寺", desc: "蜀岡上的古寺，松風滿院。後殿供著一位閉目微笑的老和尚的像，是當年六次渡海的鑒真大師。" },
    yzc_ye: { name: "揚州郊外", desc: "平展展的綠野，楊柳一行一行，風裡有花香。" },
    yzc_hu: { name: "瘦西湖", desc: "一條瘦瘦長長的湖，畫舫慢慢地搖過去，水面上都是歌聲。" },
    yzc_ershisi: { name: "二十四橋", desc: "湖上一座窄窄的橋。月亮好的晚上，橋下的水裡也有一座橋、一個月亮。有人說能聽見簫聲。" },
    yzc_di: { name: "湖堤", desc: "種滿楊柳的長堤，柳絮飛起來像下雪。" },
    yzc_gua: { name: "園叟的瓜園", desc: "籬笆圍著一小片瓜地，藤蔓長得極好。一間茅屋，門前擺著一輛獨輪車，乾淨得像沒有人用過。" },
    yzc_guandao: { name: "揚州大道", desc: "通往揚州的大道，騎鶴的沒有，騎驢的很多。" },
    yzc_wall: { name: "揚州城牆", desc: "青磚城牆，垛口上長著幾叢瓦松。" },
    yzc_beimen: { name: "拱辰門", desc: "揚州的北門，出去就是瘦西湖和蜀岡。" },
    yzc_nanmen: { name: "安江門", desc: "揚州的南門，門外就是運河碼頭。" },
    yzc_ximen: { name: "通泗門", desc: "揚州的西門。" },
    yzc_dongmen: { name: "利津門", desc: "揚州的東門，鹽車從這裡進進出出。" },
    yzc_house: { name: "揚州人家", desc: "粉牆裡面，有人在梳頭，有人在拍曲。" },
    yzc_lane: { name: "揚州小巷", desc: "巷子窄得兩個人要側身才過得去，牆頭探出一枝紫藤。" },
    yzc_dajie: { name: "小秦淮大街", desc: "貫通南北的大街，賣剪紙的，賣漆器的，賣香粉的，一家挨著一家。" },
    yzc_dongguan: { name: "東關街", desc: "十里長街，入夜以後燈火比星星還密。" },
    yzc_jiedu: { name: "淮南節度使府", desc: "節度使的府署，廊下站著三十個換了便衣的士兵，正在互相幫忙把帽子戴歪一點。" },
    yzc_qionghua: { name: "瓊花觀", desc: "觀裡只有一株花，天下也只有這一株。花大如盤，潔白如玉，八朵小花圍著一團花蕊，風一吹就像要飛走。" },
    yzc_beidi: { name: "北邸藥鋪", desc: "一間老藥鋪，藥櫃的銅環都磨亮了。櫃檯後面有個小姑娘，用紅頭繩紮著辮子，正低著頭縫東西。" },
    yzc_cha: { name: "茶肆", desc: "早上皮包水，晚上水包皮。茶肆裡熱氣騰騰，一個麻臉的說書人正把醒木舉在半空。" },
    yzc_he: { name: "汶河", desc: "穿城的小河，胭脂水染得微微發紅。" },
    yzc_xiaoqiao: { name: "小橋", desc: "河上的一座小橋，橋欄上坐著納涼的人。" },
    yzc_kaiming: { name: "開明橋", desc: "城中央的大橋，賣花的人都聚在橋頭，春天一早，滿橋都是芍藥。" },
    yzc_lou: { name: "綠楊樓", desc: "一座臨河的歌樓，捲著珠簾，絲竹聲從早響到晚。牆上題滿了詩。" },
    yzc_yuan: { name: "鹽商園林", desc: "園裡的假山是從太湖整座搬來的，竹子是用銀子圍起來的。亭子上的匾寫著「風雅」，漆還沒有乾。" },
    yzc_matou: { name: "運河碼頭", desc: "鹽船、糧船、花船擠在一起，扛鹽包的漢子喊著號子上上下下。" },
    yzc_yunhe: { name: "運河", desc: "隋煬帝開的大運河，他坐著龍舟來看花，就沒有再回去。" },
  },
});
PLACES.push({
  id: "jinanfu", name: "濟南府", kind: "scene", since: 53,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 5 },
  scatter: { minDist: 70, maxDist: 150 }, entrance: { x: 0, y: 5, facing: "s" },
  rows: [
    "^^^LLLLLLL^^^",
    "#############",
    "#YYY.hh.CCCM#",
    "#YYY....CCC.#",
    "#.....|.....#",
    "#=====|=====#",
    "#.hh..|..PP.#",
    "#.hh.X|..PP.#",
    "######G######",
    "gggggg:gggggg",
    "gggggg:gggggg",
  ],
  legend: { "^": { tile: "stone", room: "jnf_shan" }, "L": { tile: "water", room: "jnf_hu" }, "#": { tile: "citywall", room: "jnf_wall" }, "Y": { tile: "hall", room: "jnf_fansi" }, "h": { tile: "house", room: "jnf_house" }, ".": { tile: "lane", room: "jnf_lane" }, "C": { tile: "temple", room: "jnf_chenghuang" }, "M": { tile: "cave", room: "jnf_mingmen", to: "mfu_in" }, "|": { tile: "road", room: "jnf_dajie" }, "=": { tile: "road", room: "jnf_furong" }, "P": { tile: "grass", room: "jnf_baotu" }, "X": { tile: "hut", room: "jnf_xi" }, "G": { tile: "gate", room: "jnf_gate" }, "g": { tile: "grass", room: "jnf_ye" }, ":": { tile: "road", room: "jnf_road" } },
  rooms: {
    jnf_shan: { name: "千佛山", desc: "山壁上鑿滿了佛像，一個個都在微笑。" },
    jnf_hu: { name: "大明湖", desc: "一城山色半城湖，荷葉一直鋪到天邊。" },
    jnf_wall: { name: "濟南城牆", desc: "厚實的城牆，牆根下冒著泉水。" },
    jnf_fansi: { name: "藩司衙門", desc: "布政使的衙門。今天是立春前一日，各行商家紮了彩樓，吹吹打打地進來演春，堂上坐著四位穿紅袍的官。" },
    jnf_house: { name: "濟南人家", desc: "家家泉水，戶戶垂楊。" },
    jnf_lane: { name: "石板巷", desc: "石板縫裡滲著泉水，腳步聲都是濕的。" },
    jnf_chenghuang: { name: "濟南城隍廟", desc: "城隍廟裡陰風陣陣，判官的簿子翻開著。廟後有個黑黝黝的洞口，廟祝說，那是給有冤的人走的。" },
    jnf_mingmen: { name: "廟後洞口", desc: "一個黑黝黝的洞口，往下去。" },
    jnf_dajie: { name: "歷下大街", desc: "濟南府的大街，賣阿膠的，賣泉水豆腐的，都操著一口爽利的山東話。" },
    jnf_furong: { name: "芙蓉街", desc: "一條滿是小吃的街，油旋剛出爐，香得人走不動。" },
    jnf_baotu: { name: "趵突泉", desc: "三股泉水從池底湧起來，像三堆雪，咕嘟咕嘟，日夜不停。" },
    jnf_xi: { name: "席家", desc: "一間貧寒的屋子，床前擺著一雙老人的鞋，鞋頭朝外。" },
    jnf_gate: { name: "濟南南門", desc: "濟南府的南門。" },
    jnf_ye: { name: "濟南郊外", desc: "一望無際的麥田。" },
    jnf_road: { name: "濟南官道", desc: "往濟南府的官道。" },
  },
});
PLACES.push({
  id: "lingyang", name: "陵陽", kind: "scene", since: 53,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 60, maxDist: 150 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "TTTTTTT",
    "TgABCgT",
    "TgggggT",
    "TTT:TTT",
    "TTT:TTT",
  ],
  legend: { "T": { tile: "tree", room: "lyx_fill" }, "g": { tile: "grass", room: "lyx_ground" }, ":": { tile: "road", room: "lyx_path" }, "A": { tile: "temple", room: "lyx_shiwang" }, "B": { tile: "hut", room: "lyx_wenshe" }, "C": { tile: "temple", room: "lyx_huabi" } },
  rooms: {
    lyx_fill: { name: "陵陽樹林", desc: "黑壓壓的老林子，夜裡有貓頭鷹。" },
    lyx_ground: { name: "陵陽郊外", desc: "一片草坡，通著幾處人家。" },
    lyx_path: { name: "陵陽小路", desc: "一條安安靜靜的小路。" },
    lyx_shiwang: { name: "十王殿", desc: "殿裡塑著十殿閻王，個個像活的一樣。東廊下立著一位判官，綠臉紅鬍子，模樣最是猙獰。夜裡，廊下常常傳出拷打的聲音。" },
    lyx_wenshe: { name: "文社", desc: "秀才們會文飲酒的地方，牆上貼著各人的文章，朱爾旦那一篇貼在最角落。" },
    lyx_huabi: { name: "畫壁寺", desc: "一座小小的古寺，兩面牆上畫著散花天女，內中一位垂髫的，拈著花微笑，櫻唇欲動，眼波將流。" },
  },
});
PLACES.push({
  id: "shuntian", name: "順天", kind: "scene", since: 53,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 80, maxDist: 170 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "#######",
    "#.ABC.#",
    "#.....#",
    "###G###",
    "ggg:ggg",
  ],
  legend: { "#": { tile: "citywall", room: "stx_wall" }, ".": { tile: "road", room: "stx_street" }, "G": { tile: "gate", room: "stx_gate" }, "g": { tile: "grass", room: "stx_out" }, ":": { tile: "road", room: "stx_road" }, "A": { tile: "hut", room: "stx_xing" }, "B": { tile: "grass", room: "stx_shuncheng" }, "C": { tile: "inn", room: "stx_dian" } },
  rooms: {
    stx_wall: { name: "順天城牆", desc: "城牆。" },
    stx_street: { name: "順天街上", desc: "天子腳下，連賣豆汁的說話都帶三分官腔。" },
    stx_gate: { name: "順天城門", desc: "城門口人來人往。" },
    stx_out: { name: "順天城外", desc: "城外一條河，釣魚的人不少。" },
    stx_road: { name: "往順天的路", desc: "通往順天的大路。" },
    stx_xing: { name: "邢家", desc: "一間清靜的書房，几上供著一塊石頭，玲瓏剔透，峰巒疊秀。快下雨的時候，每個竅裡都會生出雲來，像塞了新棉花。" },
    stx_shuncheng: { name: "順城門", desc: "城門邊的騾馬市，賣馬的、餵騾的、吹牛的，都在這裡。" },
    stx_dian: { name: "村酒店", desc: "一間小酒店，櫃後的牆上掛著一張落滿灰塵的弓。店主人話很少，見了少年人總是格外客氣。" },
  },
});
PLACES.push({
  id: "dushupu", name: "獨樹浦", kind: "scene", since: 53,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 2 },
  scatter: { minDist: 70, maxDist: 160 }, entrance: { x: 0, y: 2, facing: "s" },
  rows: [
    "~~~~~~~",
    "~gABCg~",
    "~ggggg~",
    "~~~:~~~",
    "~~~:~~~",
  ],
  legend: { "~": { tile: "water", room: "dsp_fill" }, "g": { tile: "sand", room: "dsp_ground" }, ":": { tile: "road", room: "dsp_path" }, "A": { tile: "hut", room: "dsp_shenlan" }, "B": { tile: "temple", room: "dsp_miaoguo" }, "C": { tile: "hut", room: "dsp_dujia" } },
  rooms: {
    dsp_fill: { name: "大江", desc: "潯陽以下的大江，風帆來來去去。" },
    dsp_ground: { name: "獨樹浦", desc: "江邊一片沙地，孤零零立著一棵樹。" },
    dsp_path: { name: "江邊小路", desc: "沿江的小路，蘆葦比人高。" },
    dsp_shenlan: { name: "申蘭家", desc: "一座江邊的大宅，錦繡衣物堆得滿屋都是，箱籠上的封條，寫著別人家的姓。" },
    dsp_miaoguo: { name: "妙果寺", desc: "江邊的尼寺，井邊有個穿男裝的年輕人在舂米，手很巧，話很少。" },
    dsp_dujia: { name: "渡家", desc: "渡口人家，門前有一棵很大的樹，樹下曬著漁網。" },
  },
});

// The sect grounds enlarged: a door in each leads to an interior of its own (owner 2026-12-22: 「門派地方擴大」)
{
  const p = PLACES.find((x) => x.id === "mohuacun-5" && x.until === undefined)!, rows = [...p.rows];
  rows[5] = "#NNn....hh#";
  Object.assign(p, { rows, legend: { ...p.legend, "N": { tile: "gate", room: "mh_neimen", to: "mhn_in" }, "n": { tile: "lane", room: "mh_men" } }, rooms: { ...p.rooms, mh_neimen: { name: "丁家莊二門", desc: "一道月洞門，裡面就是丁家莊的內院。" },
    mh_men: { name: "月洞門前", desc: "巷子盡頭一道月洞門，門邊爬滿了薔薇。" } } });
}
{
  const p = PLACES.find((x) => x.id === "xiankongdao-5" && x.until === undefined)!, rows = [...p.rows];
  rows[3] = "~Nn..:...h~";
  Object.assign(p, { rows, legend: { ...p.legend, "N": { tile: "gate", room: "xk_neimen", to: "xkn_in" }, "n": { tile: "lane", room: "xk_men" } }, rooms: { ...p.rooms, xk_neimen: { name: "盧家莊二門", desc: "通往內院的門。" },
    xk_men: { name: "二門前", desc: "門上掛著一塊木牌：「生人止步，熟人小心腳下。」" } } });
}
{
  const p = PLACES.find((x) => x.id === "wohugou" && x.until === undefined)!, rows = [...p.rows];
  rows[1] = "stthNLhhtts"; rows[2] = "st..n....ts";
  Object.assign(p, { rows, legend: { ...p.legend, "N": { tile: "gate", room: "wh_neimen", to: "whn_in" }, "n": { tile: "lane", room: "wh_men" } }, rooms: { ...p.rooms, wh_neimen: { name: "沙家莊內寨門", desc: "通往內寨的木門。" },
    wh_men: { name: "內寨門前", desc: "粗木釘成的寨門，門楣上釘著一對鹿角。" } } });
}
{
  const p = PLACES.find((x) => x.id === "kunlun" && x.until === undefined)!, rows = [...p.rows];
  rows[2] = "sUn....ss";
  Object.assign(p, { rows, legend: { ...p.legend, "U": { tile: "gate", room: "kl_houmen", to: "kln_in" }, "n": { tile: "lane", room: "kl_men" } }, rooms: { ...p.rooms, kl_houmen: { name: "往後山", desc: "通往玉虛宮後山的石門。" },
    kl_men: { name: "石門前", desc: "廣場邊上一道不起眼的石門，門縫裡飄出雪花來。" } } });
}
{
  const p = PLACES.find((x) => x.id === "jinao" && x.until === undefined)!, rows = [...p.rows];
  rows[1] = "~~~hNBhh~~~"; rows[2] = "~~~Dn..Z~~~";
  Object.assign(p, { rows, legend: { ...p.legend, "N": { tile: "gate", room: "ja_houmen", to: "jan_in" }, "n": { tile: "lane", room: "ja_men" } }, rooms: { ...p.rooms, ja_houmen: { name: "往後島", desc: "繞過宮牆，就是後島。" },
    ja_men: { name: "宮牆邊", desc: "宮牆邊一條小路，地上的腳印什麼樣的都有。" } } });
}
{
  const p = PLACES.find((x) => x.id === "wudang" && x.until === undefined)!, rows = [...p.rows];
  rows[1] = "^MnN^";
  Object.assign(p, { rows, legend: { ...p.legend, "N": { tile: "gate", room: "wd_shanmen", to: "wdn_in" }, "n": { tile: "road", room: "wd_men" } }, rooms: { ...p.rooms, wd_shanmen: { name: "往金頂的路", desc: "一條更陡的石階，往雲裡去。" },
    wd_men: { name: "神道轉角", desc: "神道在這裡分成兩條，一條往紫霄宮，一條往雲上。" } } });
}
PLACES.push({
  id: "mingfu", name: "冥府", kind: "scene", since: 53, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  rows: [
    "^^^^^^^^^",
    "^EEE^LLL^",
    "^EEE^LLL^",
    "^...^...^",
    "^...:...^",
    "^CC.:.JJ^",
    "^CC.:.JJ^",
    "^^^^I^^^^",
    "^^^^O^^^^",
  ],
  legend: { "^": { tile: "stone", room: "mfu_wall" }, "E": { tile: "temple", room: "mfu_erlang" }, "L": { tile: "hall", room: "mfu_wang" }, ".": { tile: "floor", room: "mfu_yard" }, ":": { tile: "road", room: "mfu_road" }, "C": { tile: "hall", room: "mfu_chenghuang" }, "J": { tile: "hut", room: "mfu_yu" }, "I": { tile: "road", room: "mfu_in" }, "O": { tile: "cave", room: "mfu_out", to: "jnf_chenghuang" } },
  rooms: {
    mfu_wall: { name: "陰山", desc: "黑沉沉的石壁，摸上去是冷的，還有點濕。" },
    mfu_erlang: { name: "灌口二郎殿", desc: "殿裡沒有燈，卻很亮。兩廊的甲士一聲不響。" },
    mfu_wang: { name: "冥王殿", desc: "殿上掛著「公正無私」的匾，匾後面鼓鼓的，塞著東西。階下擺著一張燒紅的鐵床，和兩根立著的木柱。" },
    mfu_yard: { name: "冥府", desc: "來來往往的都是影子，沒有腳步聲。" },
    mfu_road: { name: "黃泉路", desc: "一條灰濛濛的路，兩邊開著紅花，沒有葉子。" },
    mfu_chenghuang: { name: "城隍衙", desc: "城隍的陰司衙門，門上貼著價目，又用紙糊住了。" },
    mfu_yu: { name: "陰司監獄", desc: "鐵門後面有人在低聲哭，是個老人的聲音。" },
    mfu_in: { name: "幽冥界口", desc: "過了這裡，影子就比人先走。" },
    mfu_out: { name: "回陽的洞口", desc: "洞口有一點天光。" },
  },
});
PLACES.push({
  id: "dingjia-nei", name: "丁家莊內院", kind: "sect", since: 53, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  rows: [
    "#############",
    "#AAA.BBB.CCC#",
    "#AAA.BBB.CCC#",
    "#...........#",
    "#DD.fffff.EE#",
    "#DD.fwwwf.EE#",
    "#...fffff...#",
    "#GG...:...HH#",
    "######I######",
    "######O######",
    "#############",
  ],
  legend: { "#": { tile: "fence", room: "mhn_wall" }, "A": { tile: "hall", room: "mhn_jian" }, "B": { tile: "hall", room: "mhn_neitang" }, "C": { tile: "hut", room: "mhn_xiu" }, "D": { tile: "hut", room: "mhn_chu" }, "E": { tile: "hut", room: "mhn_ke" }, "f": { tile: "grass", room: "mhn_yuan" }, "w": { tile: "water", room: "mhn_chi" }, "G": { tile: "floor", room: "mhn_wu" }, "H": { tile: "pier", room: "mhn_chuan" }, ".": { tile: "lane", room: "mhn_lang" }, ":": { tile: "road", room: "mhn_yong" }, "I": { tile: "road", room: "mhn_in" }, "O": { tile: "gate", room: "mhn_out", to: "mh_men" } },
  rooms: {
    mhn_wall: { name: "院牆", desc: "丁家莊的院牆。" },
    mhn_jian: { name: "藏劍閣", desc: "架上橫著十幾口劍，正中一個空著的劍架，刻著「湛盧」二字。牆上是丁家三代的劍譜。" },
    mhn_neitang: { name: "內堂", desc: "丁老夫人起居的內堂，佛龕前點著長明燈，地上鋪著厚厚的毯子，走路沒有聲音。" },
    mhn_xiu: { name: "月華閣", desc: "窗前擺著琴，琴旁擱著劍，劍穗上打著一個還沒有打完的結。" },
    mhn_chu: { name: "廚房", desc: "灶上燉著鱸魚，蘆芽剛摘回來，還帶著水。" },
    mhn_ke: { name: "客房", desc: "收拾得乾乾淨淨的客房，壁上掛著一件藍布斗篷，說是南俠上次留下的。" },
    mhn_yuan: { name: "後花園", desc: "一園子菊花，丁大爺親手種的。" },
    mhn_chi: { name: "荷花池", desc: "一池清水，幾尾紅鯉。" },
    mhn_wu: { name: "演武場", desc: "青磚地上磨出一圈一圈的腳印，兩代人都在這裡轉過。" },
    mhn_chuan: { name: "船塢", desc: "莊裡的船塢，停著十幾條快船，一聲鑼響就能划進蘆花蕩。" },
    mhn_lang: { name: "迴廊", desc: "曲曲折折的迴廊，掛著一排鳥籠，籠門都是開著的。" },
    mhn_yong: { name: "甬道", desc: "通往內堂的石板甬道。" },
    mhn_in: { name: "二門", desc: "丁家莊的二門，外客到這裡都要通報。" },
    mhn_out: { name: "莊門", desc: "出了門就是茉花村。" },
  },
});
PLACES.push({
  id: "lujia-nei", name: "盧家莊內院", kind: "sect", since: 53, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  rows: [
    "#############",
    "#AAA.BBB.CCC#",
    "#AAA.BBB.CCC#",
    "#...........#",
    "#DD..ggg..EE#",
    "#DD..gMg..EE#",
    "#....ggg....#",
    "#GG...:...HH#",
    "######I######",
    "######O######",
    "#############",
  ],
  legend: { "#": { tile: "fence", room: "xkn_wall" }, "A": { tile: "hall", room: "xkn_wuyi" }, "B": { tile: "hall", room: "xkn_zheng" }, "C": { tile: "cave", room: "xkn_di" }, "D": { tile: "hut", room: "xkn_yao" }, "E": { tile: "hut", room: "xkn_chu" }, "g": { tile: "grass", room: "xkn_chang" }, "M": { tile: "floor", room: "xkn_wei" }, "G": { tile: "hut", room: "xkn_zhen" }, "H": { tile: "pier", room: "xkn_shui" }, ".": { tile: "lane", room: "xkn_lang" }, ":": { tile: "road", room: "xkn_yong" }, "I": { tile: "road", room: "xkn_in" }, "O": { tile: "gate", room: "xkn_out", to: "xk_men" } },
  rooms: {
    xkn_wall: { name: "莊牆", desc: "盧家莊的內牆。" },
    xkn_wuyi: { name: "五義廳", desc: "五把一樣高的交椅圍成一圈，沒有上座。最小那把的扶手，給劍刻花了。" },
    xkn_zheng: { name: "正房", desc: "盧方夫妻的正房，桌上擺著一盤沒有下完的棋。" },
    xkn_di: { name: "地窖", desc: "韓二爺挖的地窖，四通八達，連主人也說不清通到哪裡。" },
    xkn_yao: { name: "鏢藥房", desc: "一邊架上是毒，一邊架上是解藥，瓶子一模一樣，只有主人分得清。" },
    xkn_chu: { name: "大灶", desc: "一口能煮半頭牛的大鍋，徐三爺最常來的地方。" },
    xkn_chang: { name: "桅場", desc: "一片草地，正中豎著一根高聳入雲的桅杆。" },
    xkn_wei: { name: "桅杆下", desc: "抬頭望不到頂。桅杆頂上，掛著一只小小的鳥籠。" },
    xkn_zhen: { name: "盧珍書房", desc: "少莊主的書房，書倒扣在桌上，窗子開著，人不在。" },
    xkn_shui: { name: "水道", desc: "莊裡通外江的水道，水底下有人在練閉氣。" },
    xkn_lang: { name: "迴廊", desc: "迴廊的柱子上刻著五個人的身高，每年一道。" },
    xkn_yong: { name: "甬道", desc: "通往正房的甬道，踩到第七塊磚，要記得往左。" },
    xkn_in: { name: "二門", desc: "盧家莊的二門。" },
    xkn_out: { name: "莊門", desc: "出了門就是陷空島的莊園。" },
  },
});
PLACES.push({
  id: "shajia-nei", name: "沙家莊內寨", kind: "sect", since: 53, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  rows: [
    "^^^^^^^^^^^^^",
    "^AAA.BBB.CC^^",
    "^AAA.BBB.CC^^",
    "^..........^^",
    "^DD.ggggg.EE^",
    "^DD.ggggg.EE^",
    "^...ggggg...^",
    "^GG...:...HH^",
    "^^^^^^I^^^^^^",
    "^^^^^^O^^^^^^",
    "^^^^^^^^^^^^^",
  ],
  legend: { "^": { tile: "stone", room: "whn_wall" }, "A": { tile: "hall", room: "whn_ju" }, "B": { tile: "hut", room: "whn_xiang" }, "C": { tile: "cave", room: "whn_bing" }, "D": { tile: "hut", room: "whn_pi" }, "E": { tile: "hut", room: "whn_chu" }, "g": { tile: "grass", room: "whn_ba" }, "G": { tile: "hut", room: "whn_ke" }, "H": { tile: "grass", room: "whn_yao" }, ".": { tile: "lane", room: "whn_lu" }, ":": { tile: "road", room: "whn_yong" }, "I": { tile: "road", room: "whn_in" }, "O": { tile: "gate", room: "whn_out", to: "wh_men" } },
  rooms: {
    whn_wall: { name: "山壁", desc: "寨子靠著山壁。" },
    whn_ju: { name: "聚獵堂", desc: "獵戶們分獵物的大堂，規矩寫在牆上：老人先拿，孤兒加一份。" },
    whn_xiang: { name: "姊妹廂房", desc: "一邊擺著繡架，一邊擺著石鎖，中間用一根紅繩隔開。" },
    whn_bing: { name: "兵器洞", desc: "山洞裡整整齊齊排著獵叉、鐵鞭、藤牌，乾燥得很。" },
    whn_pi: { name: "皮毛房", desc: "滿屋子的皮毛，熊的，狼的，還有一張小得可憐的，標著「誤傷，悔」。" },
    whn_chu: { name: "山灶", desc: "一鍋野菌燉山雞，香味飄過了半個山谷。" },
    whn_ba: { name: "彈弓場", desc: "場子盡頭掛著一排核桃，風一吹就晃。" },
    whn_ke: { name: "客舍", desc: "給過路人住的屋子，桌上永遠有一壺熱茶。" },
    whn_yao: { name: "藥圃", desc: "沙員外種的跌打草藥。" },
    whn_lu: { name: "寨中小路", desc: "踩得結結實實的泥路。" },
    whn_yong: { name: "寨路", desc: "進寨的路。" },
    whn_in: { name: "寨門內", desc: "兩個小獵戶抱著弓，裝得很威風。" },
    whn_out: { name: "寨門", desc: "出了寨門就是臥虎溝。" },
  },
});
PLACES.push({
  id: "yuxu-nei", name: "玉虛宮後山", kind: "sect", since: 53, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  rows: [
    "^^^^^^^^^^^^^",
    "^AAA^BBB^CCC^",
    "^AAA^BBB^CCC^",
    "^.....:.....^",
    "^DD.sssss.EE^",
    "^DD.sTsTs.EE^",
    "^...sssss...^",
    "^GG...:...HH^",
    "^^^^^^I^^^^^^",
    "^^^^^^O^^^^^^",
    "^^^^^^^^^^^^^",
  ],
  legend: { "^": { tile: "stone", room: "kln_wall" }, "A": { tile: "hall", room: "kln_cang" }, "B": { tile: "temple", room: "kln_jiang" }, "C": { tile: "cave", room: "kln_dan" }, "D": { tile: "hut", room: "kln_yuding" }, "E": { tile: "hut", room: "kln_huang" }, "s": { tile: "grass", room: "kln_song" }, "T": { tile: "tree", room: "kln_tree" }, "G": { tile: "floor", room: "kln_he" }, "H": { tile: "floor", room: "kln_yun" }, ".": { tile: "lane", room: "kln_lu" }, ":": { tile: "road", room: "kln_yong" }, "I": { tile: "road", room: "kln_in" }, "O": { tile: "gate", room: "kln_out", to: "kl_men" } },
  rooms: {
    kln_wall: { name: "雪壁", desc: "終年不化的雪壁。" },
    kln_cang: { name: "藏經閣", desc: "玉簡一排一排，抽出一枚，字自己會亮。" },
    kln_jiang: { name: "講道堂", desc: "十二個蒲團，坐出了十二個深深淺淺的窩。" },
    kln_dan: { name: "八景丹房", desc: "爐火是青色的，幾個童子輪流打扇，輪流打盹。" },
    kln_yuding: { name: "玉鼎真人居所", desc: "牆上畫滿了同一個少年，每一張都是不同的樣子，有鳥，有魚，有一座小廟。" },
    kln_huang: { name: "黃龍真人居所", desc: "屋裡掛著各色跌打膏藥。" },
    kln_song: { name: "松雪坪", desc: "雪落在松針上，沒有聲音。這裡的雪每天有人掃，每天又積滿。" },
    kln_tree: { name: "古松", desc: "千年古松。" },
    kln_he: { name: "鶴坪", desc: "一群白鶴單腳站著打盹。" },
    kln_yun: { name: "看雲臺", desc: "往下看是雲，雲下面是人間。" },
    kln_lu: { name: "石徑", desc: "積雪的石徑。" },
    kln_yong: { name: "玉階", desc: "一級一級的玉階。" },
    kln_in: { name: "後山門", desc: "玉虛宮的後山門。" },
    kln_out: { name: "回宮前", desc: "外頭就是宮前廣場。" },
  },
});
PLACES.push({
  id: "biyou-nei", name: "碧遊宮後島", kind: "sect", since: 53, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 3 },
  rows: [
    "~~~~~~~~~~~~~",
    "~AAA.BBB.CCC~",
    "~AAA.BBB.CCC~",
    "~...........~",
    "~DD.ggggg.EE~",
    "~DD.ggggg.EE~",
    "~...ggggg...~",
    "~GG...:...HH~",
    "~~~~~~I~~~~~~",
    "~~~~~~O~~~~~~",
    "~~~~~~~~~~~~~",
  ],
  legend: { "~": { tile: "water", room: "jan_sea" }, "A": { tile: "hall", room: "jan_ting" }, "B": { tile: "temple", room: "jan_wanxian" }, "C": { tile: "cave", room: "jan_gui" }, "D": { tile: "hut", room: "jan_jinling" }, "E": { tile: "hut", room: "jan_wudang" }, "g": { tile: "grass", room: "jan_ping" }, "G": { tile: "sand", room: "jan_tan" }, "H": { tile: "floor", room: "jan_lu" }, ".": { tile: "lane", room: "jan_jing" }, ":": { tile: "road", room: "jan_yong" }, "I": { tile: "road", room: "jan_in" }, "O": { tile: "gate", room: "jan_out", to: "ja_men" } },
  rooms: {
    jan_sea: { name: "外海", desc: "島外的大海。" },
    jan_ting: { name: "聽經石室", desc: "沒有座位，隨便坐。石壁上有爪印，有蹄印，也有手印。" },
    jan_wanxian: { name: "萬仙堂", desc: "牆上寫滿了弟子的名字，沒有先後，有的名字只是一個腳印。" },
    jan_gui: { name: "龜靈洞", desc: "洞裡濕濕涼涼的，有很慢很慢的呼吸聲。" },
    jan_jinling: { name: "金靈殿", desc: "一輛七香車停在殿中，擦得發亮。" },
    jan_wudang: { name: "無當居", desc: "屋子裡很空，只有一個收拾好的小包袱，好像隨時可以走。" },
    jan_ping: { name: "百獸坪", desc: "老虎在曬太陽，兔子在老虎背上曬太陽。" },
    jan_tan: { name: "退潮灘", desc: "潮水退了，留下許多小小的、還不會說話的弟子。" },
    jan_lu: { name: "丹爐", desc: "誰都可以來煉，所以常常炸。" },
    jan_jing: { name: "小徑", desc: "兩旁的花看見人來，會自己讓開。" },
    jan_yong: { name: "大道", desc: "通往萬仙堂的大道。" },
    jan_in: { name: "後門", desc: "碧遊宮的後門，從來不關。" },
    jan_out: { name: "回宮前", desc: "外頭就是宮前。" },
  },
});
PLACES.push({
  id: "wudang-nei", name: "武當山上", kind: "sect", since: 53, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 4 },
  rows: [
    "^^^^^^^^^^^^^",
    "^^^^AAAAA^^^^",
    "^^^^AAAAA^^^^",
    "^^^^..:..^^^^",
    "^BB...:...CC^",
    "^BB...:...CC^",
    "^^^.ggggg.^^^",
    "^DD.ggggg.EE^",
    "^DD...:...EE^",
    "^^^^^^I^^^^^^",
    "^^^^^^O^^^^^^",
  ],
  legend: { "^": { tile: "stone", room: "wdn_wall" }, "A": { tile: "temple", room: "wdn_jinding" }, "B": { tile: "temple", room: "wdn_nanyan" }, "C": { tile: "hut", room: "wdn_taizi" }, "g": { tile: "grass", room: "wdn_ping" }, "D": { tile: "hut", room: "wdn_zhai" }, "E": { tile: "cave", room: "wdn_quan" }, ".": { tile: "lane", room: "wdn_lu" }, ":": { tile: "road", room: "wdn_jie" }, "I": { tile: "road", room: "wdn_in" }, "O": { tile: "gate", room: "wdn_out", to: "wd_men" } },
  rooms: {
    wdn_wall: { name: "絕壁", desc: "萬丈絕壁。" },
    wdn_jinding: { name: "金頂", desc: "銅鑄的金殿立在天柱峰頂，雷雨夜裡，火球繞著殿頂滾，殿裡的燈卻從來不晃。" },
    wdn_nanyan: { name: "南巖宮", desc: "嵌在懸崖上的石殿，伸出去一根龍頭香，香爐就在龍頭上，底下什麼都沒有。" },
    wdn_taizi: { name: "太子坡", desc: "真武當太子的時候讀書的地方，院子裡一口缸，接著四十年的雨水。" },
    wdn_ping: { name: "練氣坪", desc: "一群道士在草坪上慢慢地動，慢得像雲。" },
    wdn_zhai: { name: "齋堂", desc: "白菜豆腐，豆腐白菜。" },
    wdn_quan: { name: "滴水巖", desc: "一滴一滴，滴了不知幾千年，把石頭滴出一隻碗。" },
    wdn_lu: { name: "山徑", desc: "雲在腳邊走。" },
    wdn_jie: { name: "天梯", desc: "一千多級石階。" },
    wdn_in: { name: "一天門", desc: "過了一天門，還有二天門、三天門。" },
    wdn_out: { name: "下山", desc: "往山下的路。" },
  },
});

// ---------- every world now moves up to the newest generation when loaded (Game.upgrade, owner 2026-12-21: 「我唔想留咁多舊
// data」), so records that ended at an older generation are dropped here: the ones above serve only as the base the newer
// copies are made from. Ids of the records kept never change (a place's scatter order follows the list). ----------
for (let i = PLACES.length - 1; i >= 0; i--) if (PLACES[i].until !== undefined) PLACES.splice(i, 1);
PLACES.push(...LETTER_PLACES, ...FLOOD_PLACES, ...EPISODE_PLACES, ...BOOK_PLACES, ...PLANK_PLACES, ...DRIFT_PLACES);
growTowns(PLACES);
