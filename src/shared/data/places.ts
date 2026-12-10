// Hand-made places laid over the seed world (towns now; sect grounds and other sites later).
// A place shows in worlds whose generation is between `since` and `until`: changing what a world of some
// generation contains needs a new generation (CURRENT_GEN in world.ts), so old worlds stay the same.
import type { PlaceDef, RoomText } from "../places.js";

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

const QINGSHI_GATES: PlaceDef["gates"] = { n: { x: 0, y: -5 }, s: { x: 0, y: 5 }, w: { x: -7, y: 0 }, e: { x: 7, y: 0 } };

export const PLACES: PlaceDef[] = [
  // 青石鎮 as first built (world generation 2). Never change it: gen-2 saves depend on it.
  {
    id: "qingshi-2", name: "青石鎮", since: 2, until: 2, start: true,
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
    id: "qingshi", name: "青石鎮", since: 3, start: true,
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
