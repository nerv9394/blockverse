// Hand-made places laid over the seed world (towns now; sect grounds and other sites later).
// A place shows in worlds whose generation is between `since` and `until`: changing what a world of some
// generation contains needs a new generation (CURRENT_GEN in world.ts), so old worlds stay the same.
import type { PlaceDef, RoadStyle, RoomText } from "../places.js";

const QINGSHI_ROOMS: Record<string, RoomText> = {
  square: {
    name: "青石鎮廣場",
    desc: "鎮中心嘅廣場鋪滿青石板，中間有棵老榕樹，樹下立住一塊告示板。四條大街由呢度通向東南西北四個城門，來往嘅行人、挑擔嘅小販絡繹不絕。",
  },
  inn: {
    name: "悅來客店",
    desc: "客店入面擺住幾張八仙枱，櫃枱後面嘅掌櫃撥緊算盤。樓梯通上二樓嘅客房，出門在外嘅人多數喺度歇腳。",
  },
  bank: {
    name: "通寶錢莊",
    desc: "錢莊門面唔大，但櫃枱用厚厚嘅鐵木造成，後面嘅夥計一邊點銀兩一邊打量住你。",
  },
  store: {
    name: "雜貨鋪",
    desc: "鋪頭貨架上擺滿日用雜物：繩索、火摺子、乾糧、竹籃，總之樣樣都有少少。",
  },
  smithy: {
    name: "鐵匠鋪",
    desc: "爐火燒得正旺，鐵匠赤住膊揮動鐵鎚，火星四濺，叮噹聲響個不停。牆上掛住幾把新打嘅鋤頭同斧頭。",
  },
  wuguan: {
    name: "青石武館",
    desc: "武館前院係一片黃泥練武場，木人樁、石鎖、兵器架排得整整齊齊，幾個後生赤住膊喺度扎馬，嗌聲震天。",
  },
  teahouse: {
    name: "清風茶館",
    desc: "茶館入面擺滿方枱，茶客飲住茶、嗑住瓜子。正中有張高枱，係說書先生講古嘅地方；角落嗰幾張枱就多數坐住啲帶刀嘅江湖人。",
  },
  temple: {
    name: "城隍廟",
    desc: "廟入面香火唔算旺，城隍爺嘅泥像漆色都剝落咗。供桌前面擺住幾個蒲團，牆角堆住啲禾草，似乎有人喺度借宿。",
  },
  lane: { name: "小巷", desc: "兩邊都係民居嘅外牆，巷仔窄窄，晾衫竹喺頭頂伸嚟伸去。" },
  citywall: { name: "城牆", desc: "高大嘅青磚城牆。" },
  house: { name: "民居", desc: "一間普通民居。" },
  gate_n: { name: "青石鎮北門", desc: "厚重嘅木門敞開住，守門嘅兵丁懶洋洋咁挨住牆。出咗北門就係荒野，要小心。" },
  gate_s: { name: "青石鎮南門", desc: "厚重嘅木門敞開住，守門嘅兵丁懶洋洋咁挨住牆。出咗南門就係荒野，要小心。" },
  gate_w: { name: "青石鎮西門", desc: "厚重嘅木門敞開住，守門嘅兵丁懶洋洋咁挨住牆。出咗西門就係荒野，要小心。" },
  gate_e: { name: "青石鎮東門", desc: "厚重嘅木門敞開住，守門嘅兵丁懶洋洋咁挨住牆。出咗東門就係荒野，要小心。" },
  street_n: { name: "北大街", desc: "一條青石板大街，兩旁開滿店舖，人來人往。向南北兩頭望，一邊係廣場，一邊係城門。" },
  street_s: { name: "南大街", desc: "一條青石板大街，兩旁開滿店舖，人來人往。向南北兩頭望，一邊係廣場，一邊係城門。" },
  street_w: { name: "西大街", desc: "一條青石板大街，兩旁開滿店舖，人來人往。向東西兩頭望，一邊係廣場，一邊係城門。" },
  street_e: { name: "東大街", desc: "一條青石板大街，兩旁開滿店舖，人來人往。向東西兩頭望，一邊係廣場，一邊係城門。" },
  roadside: { name: "廣場邊", desc: "廣場邊緣擺咗幾檔小食，香氣撲鼻。" },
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
  square: { name: QINGSHI_ROOMS.square.name, desc: `${QINGSHI_ROOMS.square.desc}告示板上貼滿各式各樣嘅告示（read board 睇，post 貼）。`, board: true },
  herbshop: { name: "回春堂藥舖", desc: "藥舖入面一陣陣藥香，成面牆都係細細格嘅藥櫃，櫃面擺住秤同搗藥嘅銅臼。" },
  pawnshop: { name: "通濟當舖", desc: "高高嘅櫃枱後面坐住朝奉，枱面有個細窗口。身後架上擺滿人哋當落嘅衫褲兵器、古玩雜物。" },
};

const QINGSHI_GATES: PlaceDef["gates"] = { n: { x: 0, y: -5 }, s: { x: 0, y: 5 }, w: { x: -7, y: 0 }, e: { x: 7, y: 0 } };

export const PLACES: PlaceDef[] = [
  // 青石鎮 as first built (world generation 2). Never change it: gen-2 saves depend on it.
  {
    id: "qingshi-2", name: "青石鎮", kind: "town", since: 2, until: 2, start: true,
    origin: { x: 0, y: 0 }, spawn: { x: 0, y: 0 },
    rows: [
      "#######^#######",
      "#hhhhh.1.hhhhh#",
      "#hhhhI.1.Khhhh#",
      "#hhhhh.1.hhhhh#",
      "#.....rrr.....#",
      "<33333rSr44444>",
      "#.....rrr.....#",
      "#hhhhh.2.hhhhh#",
      "#hhhhG.2.Bhhhh#",
      "#hhhhh.2.hhhhh#",
      "#######v#######",
    ],
    legend: QINGSHI_LEGEND, rooms: QINGSHI_ROOMS, gates: QINGSHI_GATES,
  },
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
  // 官道 from 青石鎮's east gate (x 7) to 茉花村's gate (x 31)
  {
    id: "guandao-east", name: "東邊官道", kind: "scene", since: 4, until: 4,
    origin: { x: 19, y: 0 }, spawn: { x: 0, y: 0 },
    rows: ["ddddddddddddddddddddddd"],
    legend: { d: { tile: "road", room: "guandao" } },
    rooms: { guandao: { name: "官道", desc: "一條黃泥官道向東延伸，兩旁係田野同疏林，間中有馬車轆轆駛過。東面遠處隱約見到一條臨水嘅村莊，西面就係青石鎮。" } },
  },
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
      fence: { name: "籬笆", desc: "竹枝紮成嘅籬笆。" },
      house: { name: "村屋", desc: "一間村屋。" },
      mh_gate: { name: "茉花村口", desc: "村口有棵大柳樹，樹下立住一塊石碑，刻住「茉花村」三個字。村入面傳嚟雞啼狗吠，仲有陣陣魚腥味。" },
      mh_lane: { name: "村中小路", desc: "泥路兩旁種滿茉莉花，花香混住湖邊吹嚟嘅水氣。" },
      mh_square: { name: "曬網場", desc: "一片空地上晾滿魚網，幾個村童喺網下面鑽嚟鑽去。北面通去渡口，南面就係丁家莊。" },
      mh_fisher: { name: "漁家", desc: "屋簷下掛住一串串曬乾嘅魚，門口幾個竹簍仲有鮮魚喺度跳。" },
      mh_tea: { name: "茶寮", desc: "幾張竹枱竹凳，一個大銅壺喺爐上滾住水，過路嘅人都喺度歇腳飲杯茶。" },
      mh_hall: { name: "丁家莊大廳", desc: "大廳寬敞明亮，正中掛住一幅水墨蘆花圖，兩邊兵器架上插滿刀劍。丁家世代住喺松江茉花村，兩位莊主人稱雙俠。" },
      mh_ferry: { name: "渡口", desc: "一條木棧橋伸出湖面，向北穿過一大片蘆葦蕩。聽講橋嘅盡頭就係陷空島，五鼠嘅地方。" },
    },
  },
  // 蘆葦蕩: a plank walk over the water between 茉花村 and 陷空島
  {
    id: "luweidang", name: "蘆葦蕩", kind: "scene", since: 4, until: 4,
    origin: { x: 36, y: -10 }, spawn: { x: 0, y: 0 },
    rows: ["~p~", "~p~", "~p~", "~p~", "~p~", "~p~", "~p~", "~p~", "~p~", "~p~", "~p~"],
    legend: { "~": { tile: "water", room: "reeds" }, p: { tile: "pier", room: "plank" } },
    rooms: {
      reeds: { name: "蘆葦", desc: "密密麻麻嘅蘆葦。" },
      plank: { name: "蘆葦蕩", desc: "窄窄嘅木板橋喺一人多高嘅蘆葦中間穿過，四周只聽到風吹蘆葦沙沙聲，好容易蕩失路。" },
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
      house: { name: "莊院", desc: "盧家莊嘅高牆。" },
      xk_pier: { name: "陷空島碼頭", desc: "木橋喺呢度上岸。岸邊泊住幾隻小船，一條石板路向北通入盧家莊。" },
      xk_path: { name: "石板路", desc: "石板路兩旁種滿竹，竹林後面隱約見到高高嘅莊牆。" },
      xk_garden: { name: "莊園", desc: "園入面假山水池佈置得好精巧，不過小心啲：聽講盧家莊周圍佈滿機關。" },
      xk_yard: { name: "練武場", desc: "一片沙地練武場，四周擺住石鎖、梅花樁，地上有幾個好深嘅腳印。" },
      xk_hall: { name: "盧家莊正廳", desc: "正廳上高懸一塊匾，寫住「聚義」兩個大字。五張交椅一字排開，係陷空島五位義士議事嘅地方。" },
      xk_bai: { name: "錦毛小築", desc: "一間雅緻嘅小屋，窗前掛住一把古劍，枱上擺住文房四寶。主人似乎文武雙全，又極之講究。" },
      xk_cave: { name: "通天窟", desc: "一個陰森森嘅石洞，洞口窄、入面闊，抬頭只見一線天光。聽講南俠展昭都曾經俾人困喺呢度。" },
      xk_jetty: { name: "水寨", desc: "一間臨水嘅竹屋，牆上掛滿魚叉同水靠，地板下就係湖水，水聲咚咚。" },
      xk_tunnel: { name: "地道口", desc: "一個斜斜向下嘅地洞，洞壁有新鮮嘅鋤痕，唔知通去邊度。" },
    },
  },
);

// ---------- world generation 5: sect grounds stand where the seed puts them ----------
// Towns stay fixed; each sect keeps its layout but moves with the seed, and a 官道 (with bridges over water)
// is laid from 青石鎮's nearest gate to its entrance.

export const ROAD_STYLE: RoadStyle = {
  tile: "road",
  room: { name: "官道", desc: "一條黃泥官道，兩旁係田野同疏林，車轍深深，一頭通去青石鎮，另一頭通去遠方。" },
  bridgeTile: "pier",
  bridgeRoom: { name: "木橋", desc: "一條窄窄嘅木橋橫跨水面，橋板喺腳下吱吱作響。" },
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
      mh_ferry: { name: "渡口", desc: "一條木棧橋伸出湖面，泊住幾隻小艇。船家話陷空島喺好遠嘅另一邊，要行官道先去到。" },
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
      plank: { name: "蘆葦蕩", desc: "窄窄嘅木板橋喺一人多高嘅蘆葦中間穿過，四周只聽到風吹蘆葦沙沙聲，好容易蕩失路。北面就係陷空島。" },
    },
  },
);
