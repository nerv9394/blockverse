// Tiles (terrain and blocks). Order does not matter; ids do.
import type { TileDef } from "../content.js";

// `regrow`: ticks until a dug tree or ore vein comes back where the world made it (288 ticks = one game day).
export const TILES: TileDef[] = [
  { id: "grass",  name: "草地",   glyph: "·", color: "#7fbf5a", bg: "#3f6b2c", walkable: true,  drop: null,     hardness: 0 },
  { id: "sand",   name: "沙",     glyph: "∴", color: "#c9ae6a", bg: "#d9c48a", walkable: true,  drop: "sand",   hardness: 1 },
  { id: "water",  name: "水",     glyph: "≈", color: "#9fd4ff", bg: "#2a5f9e", walkable: false, wade: true, drop: null,     hardness: 0 },
  { id: "tree",   name: "樹",     glyph: "♣", color: "#a6e07a", bg: "#2f5a22", walkable: false, drop: "wood",   hardness: 2, regrow: 288 },
  { id: "stone",  name: "石",     glyph: "▲", color: "#d0d0d0", bg: "#6b6b6b", walkable: false, drop: "stone",  hardness: 3 },
  { id: "ore",    name: "鐵礦",   glyph: "◆", color: "#f2b27a", bg: "#6b6b6b", walkable: false, drop: "iron",   hardness: 4, regrow: 576 },
  // a vein of 靈石: only a 修士 senses and digs it (world generation 39, 靈石礦脈)
  { id: "lingkuang", name: "靈石礦", glyph: "◇", color: "#b8f0ff", bg: "#4a5a6b", walkable: false, drop: "lingshi", hardness: 5, regrow: 576, cultivator: true, mine: true },
  { id: "dirt",   name: "泥",     glyph: "·", color: "#8a6a48", bg: "#5c4330", walkable: true,  drop: null,     hardness: 0 },
  { id: "planks", name: "木板",   glyph: "≡", color: "#5a3c1e", bg: "#b8874e", walkable: false, drop: "planks", hardness: 2 },
  { id: "brick",  name: "石磚",   glyph: "▦", color: "#3a3a3a", bg: "#9a9a9a", walkable: false, drop: "brick",  hardness: 3 },
  { id: "floor",  name: "木地板", glyph: "□", color: "#8a5e30", bg: "#c99a62", walkable: true,  drop: "floor",  hardness: 1 },
  { id: "glass",  name: "玻璃",   glyph: "▢", color: "#e8f7ff", bg: "#8fc6d8", walkable: false, drop: "glass",  hardness: 1 },
  // 青石鎮 (town.ts): never diggable, never built on
  { id: "road",     name: "石板路", glyph: "＝", color: "#cfc6b4", bg: "#7d766a", walkable: true,  drop: null, hardness: 0 },
  { id: "lane",     name: "小巷",   glyph: "·", color: "#b9b09c", bg: "#625b50", walkable: true,  drop: null, hardness: 0 },
  { id: "square",   name: "廣場",   glyph: "◎", color: "#ffe9a8", bg: "#8e8572", walkable: true,  drop: null, hardness: 0 },
  { id: "citywall", name: "城牆",   glyph: "█", color: "#4a4538", bg: "#3a362d", walkable: false, drop: null, hardness: 0 },
  { id: "house",    name: "民居",   glyph: "▤", color: "#2e2a24", bg: "#9b6b4a", walkable: false, drop: null, hardness: 0 },
  { id: "gate",     name: "城門",   glyph: "門", color: "#ffe9a8", bg: "#6b4a2e", walkable: true,  drop: null, hardness: 0 },
  { id: "inn",      name: "客店",   glyph: "客", color: "#fff3d6", bg: "#a8442f", walkable: true,  drop: null, hardness: 0 },
  { id: "bank",     name: "錢莊",   glyph: "錢", color: "#fff3d6", bg: "#a8442f", walkable: true,  drop: null, hardness: 0 },
  { id: "store",    name: "雜貨鋪", glyph: "雜", color: "#fff3d6", bg: "#a8442f", walkable: true,  drop: null, hardness: 0 },
  { id: "smithy",   name: "鐵匠鋪", glyph: "鐵", color: "#fff3d6", bg: "#a8442f", walkable: true,  drop: null, hardness: 0 },
  { id: "wuguan",   name: "武館",   glyph: "武", color: "#fff3d6", bg: "#7a3d8f", walkable: true,  drop: null, hardness: 0 },
  { id: "teahouse", name: "茶館",   glyph: "茶", color: "#fff3d6", bg: "#3d7a5a", walkable: true,  drop: null, hardness: 0 },
  { id: "temple",   name: "城隍廟", glyph: "廟", color: "#fff3d6", bg: "#8a6a2a", walkable: true,  drop: null, hardness: 0 },
  // 青石鎮 from world generation 6
  { id: "herbshop", name: "藥舖",   glyph: "藥", color: "#fff3d6", bg: "#3d6a3a", walkable: true,  drop: null, hardness: 0 },
  { id: "pawnshop", name: "當舖",   glyph: "當", color: "#fff3d6", bg: "#5a3a6a", walkable: true,  drop: null, hardness: 0 },
  // doors players build: closed blocks the way, open lets people through
  { id: "door",      name: "木門（關著）", glyph: "扉", color: "#fff3d6", bg: "#6b4a2a", walkable: false, drop: "mumen", hardness: 2 },
  { id: "door_open", name: "木門（開了）", glyph: "口", color: "#fff3d6", bg: "#8a6a4a", walkable: true,  drop: "mumen", hardness: 2 },
  // 茉花村 and 陷空島 (world generation 4)
  { id: "pier",     name: "木橋",   glyph: "≡", color: "#e8d3a8", bg: "#7a5a36", walkable: true,  drop: null, hardness: 0 },
  // around interiors (圖中圖): nothing, and nothing to dig
  { id: "void",     name: "虛空",   glyph: " ",  color: "#000000", bg: "#0b0b0d", walkable: false, drop: null, hardness: 0 },
  { id: "fence",    name: "籬笆",   glyph: "#", color: "#c9b48a", bg: "#4a3d2a", walkable: false, drop: null, hardness: 0 },
  { id: "hall",     name: "廳堂",   glyph: "廳", color: "#fff3d6", bg: "#8a3a2a", walkable: true,  drop: null, hardness: 0 },
  { id: "hut",      name: "小屋",   glyph: "屋", color: "#fff3d6", bg: "#6b5a3a", walkable: true,  drop: null, hardness: 0 },
  { id: "cave",     name: "石洞",   glyph: "洞", color: "#e0e0e0", bg: "#3a3a40", walkable: true,  drop: null, hardness: 0 },
  // a trap players set (機關): catches an NPC walking onto it
  { id: "trap", name: "捕獸夾", glyph: "⊼", color: "#c9c9c9", bg: "#3f6b2c", walkable: true, drop: "jiazi", hardness: 1,
    trap: { stun: 8, text: "$N一腳踩中捕獸夾，「喀嚓」一聲被夾住了，動彈不得！" } },
  // a 陣 a 修士 lays (陣法): holds whoever walks in, and stays
  { id: "zhen", name: "迷蹤陣", glyph: "卍", color: "#ffd27a", bg: "#3f6b2c", walkable: true, drop: "zhenqi", hardness: 2,
    trap: { stun: 12, keep: true, text: "$N一走進陣中，四周忽然起了一陣白霧，團團轉了半天也走不出來！" } },
];
