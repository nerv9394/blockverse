// 青石鎮: the hand-made starting town at the centre of every world (world generation 2+).
// Original content. Town tiles cannot be dug or built on.

export const TOWN_NAME = "青石鎮";

// x runs -7..7 left to right, y runs -5..5 top to bottom; the square "S" is (0, 0).
// World generation 2 layout; never change it (gen-2 saves depend on it).
const LAYOUT_2 = [
  "#######^#######",
  "#hhhhh.:.hhhhh#",
  "#hhhhI.:.Khhhh#",
  "#hhhhh.:.hhhhh#",
  "#.....:::.....#",
  "<::::::S::::::>",
  "#.....:::.....#",
  "#hhhhh.:.hhhhh#",
  "#hhhhG.:.Bhhhh#",
  "#hhhhh.:.hhhhh#",
  "#######v#######",
];
// World generation 3 (v0.5 江湖篇): adds 武館 (W), 茶館 (T) and 城隍廟 (M) off the side lanes.
const LAYOUT_3 = [
  "#######^#######",
  "#hhhhh.:.hhhhh#",
  "#hhhhI.:.Khhhh#",
  "#hhhhh.:.hhhTh#",
  "#.....:::.....#",
  "<::::::S::::::>",
  "#.....:::.....#",
  "#hWhhh.:.hhhMh#",
  "#hhhhG.:.Bhhhh#",
  "#hhhhh.:.hhhhh#",
  "#######v#######",
];
export const TOWN_HALF_W = 7;
export const TOWN_HALF_H = 5;

const LEGEND: Record<string, string> = {
  "#": "citywall", h: "house", ".": "lane", ":": "road", S: "square",
  I: "inn", K: "bank", G: "store", B: "smithy", W: "wuguan", T: "teahouse", M: "temple",
  "^": "gate", v: "gate", "<": "gate", ">": "gate",
};

export function inTown(x: number, y: number): boolean {
  return Math.abs(x) <= TOWN_HALF_W && Math.abs(y) <= TOWN_HALF_H;
}

export function townTile(x: number, y: number, gen = 3): string | null {
  if (!inTown(x, y)) return null;
  const layout = gen >= 3 ? LAYOUT_3 : LAYOUT_2;
  return LEGEND[layout[y + TOWN_HALF_H][x + TOWN_HALF_W]] ?? "road";
}

/** Where a town building is (the first tile of that kind), or null if this generation has none. */
export function townSpot(tile: string, gen: number): { x: number; y: number } | null {
  if (gen < 2) return null;
  for (let y = -TOWN_HALF_H; y <= TOWN_HALF_H; y++) {
    for (let x = -TOWN_HALF_W; x <= TOWN_HALF_W; x++) if (townTile(x, y, gen) === tile) return { x, y };
  }
  return null;
}

interface TownText { name: string; desc: string }

const FIXED: Record<string, TownText> = {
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
};

const GATES: Record<string, string> = { n: "北門", s: "南門", e: "東門", w: "西門" };
const STREETS: Record<string, string> = { n: "北大街", s: "南大街", e: "東大街", w: "西大街" };

function side(x: number, y: number): "n" | "s" | "e" | "w" {
  return Math.abs(y) >= Math.abs(x) ? (y < 0 ? "n" : "s") : x < 0 ? "w" : "e";
}

/** Title and description of a town room, or null outside town. */
export function townRoom(x: number, y: number, gen = 3): TownText | null {
  const tile = townTile(x, y, gen);
  if (!tile) return null;
  if (tile === "gate") {
    const s = side(x, y);
    return { name: `${TOWN_NAME}${GATES[s]}`, desc: `厚重嘅木門敞開住，守門嘅兵丁懶洋洋咁挨住牆。出咗${GATES[s]}就係荒野，要小心。` };
  }
  if (tile === "road") {
    if (Math.abs(x) <= 1 && Math.abs(y) <= 1) return { name: "廣場邊", desc: "廣場邊緣擺咗幾檔小食，香氣撲鼻。" };
    const s = side(x, y);
    return { name: STREETS[s], desc: `一條青石板大街，兩旁開滿店舖，人來人往。向${s === "n" || s === "s" ? "南北" : "東西"}兩頭望，一邊係廣場，一邊係城門。` };
  }
  return FIXED[tile] ?? null;
}
