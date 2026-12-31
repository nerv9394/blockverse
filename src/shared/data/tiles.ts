// Tiles (terrain and blocks). Order does not matter; ids do.
import { HOME_TILES } from "./home.js";
import type { TileDef } from "../content.js";

// `regrow`: ticks until a dug tree or ore vein comes back where the world made it (288 ticks = one game day).
export const TILES: TileDef[] = [
  { id: "grass",  name: "草地", paint: "grass",   glyph: "·", color: "#8fae8c", bg: "#5b7d66", walkable: true,  drop: null,     hardness: 0 },
  { id: "sand",   name: "沙", paint: "sand",     glyph: "∴", color: "#b0955f", bg: "#cfb886", walkable: true,  drop: "sand",   hardness: 1 },
  { id: "water",  name: "水", paint: "water",     glyph: "≈", color: "#8fbcc6", bg: "#2f667a", walkable: false, wade: true, drop: null,     hardness: 0 },
  { id: "tree",   name: "樹", paint: "tree",     glyph: "♣", color: "#8fc0a4", bg: "#2d5a4c", walkable: false, drop: "wood",   hardness: 2, regrow: 288 },
  { id: "stone",  name: "石", paint: "rock",     glyph: "▲", color: "#c5cfd0", bg: "#5f7074", walkable: false, drop: "stone",  hardness: 3 },
  { id: "ore",    name: "鐵礦", paint: "ore",   glyph: "◆", color: "#e6b07c", bg: "#5f7074", walkable: false, drop: "iron",   hardness: 4, regrow: 576 },
  // a vein of 靈石: only a 修士 senses and digs it (world generation 39, 靈石礦脈)
  { id: "lingkuang", name: "靈石礦", paint: "ore", glyph: "◇", color: "#c3f0f2", bg: "#47697a", walkable: false, drop: "lingshi", hardness: 5, regrow: 576, cultivator: true, mine: true },
  // the country's own ground (land.ts, since generation 54)
  { id: "snow",   name: "雪地",   paint: "snow", glyph: "·", color: "#b9c6cf", bg: "#dfe6ea", walkable: true,  drop: null, hardness: 0 },
  { id: "desert", name: "沙漠",   paint: "desert", glyph: "∴", color: "#b98f4e", bg: "#dcbf86", walkable: true, drop: "sand", hardness: 1 },
  { id: "paddy",  name: "水田",   paint: "paddy", glyph: "≈", color: "#6f9a76", bg: "#a9c4ae", walkable: true, drop: null, hardness: 0 },
  { id: "field",  name: "田地",   paint: "field", glyph: "=", color: "#a08a4c", bg: "#c9ba80", walkable: true, drop: null, hardness: 0 },
  { id: "bamboo", name: "竹林",   paint: "bamboo", glyph: "∥", color: "#6fa07a", bg: "#8fb58e", walkable: false, drop: "wood", hardness: 1, regrow: 144 },
  { id: "reed",   name: "蘆葦",   paint: "reed", glyph: "ψ", color: "#a59763", bg: "#c4bd92", walkable: true, drop: null, hardness: 0 },
  { id: "dirt",   name: "泥", paint: "dirt",     glyph: "·", color: "#8f7152", bg: "#6a5342", walkable: true,  drop: null,     hardness: 0 },
  { id: "planks", name: "木板", paint: "wood",   glyph: "≡", color: "#5a3f28", bg: "#a98356", walkable: false, drop: "planks", hardness: 2 },
  { id: "brick",  name: "石磚", paint: "wall",   glyph: "▦", color: "#4a5456", bg: "#97a09d", walkable: false, drop: "brick",  hardness: 3 },
  { id: "floor",  name: "木地板", paint: "road", glyph: "□", color: "#8a6238", bg: "#c19a66", walkable: true,  drop: "floor",  hardness: 1 },
  { id: "glass",  name: "玻璃", paint: "glass",   glyph: "▢", color: "#e8f7ff", bg: "#8fc6d8", walkable: false, drop: "glass",  hardness: 1 },
  // 青石鎮 (town.ts): never diggable, never built on
  { id: "road",     name: "石板路", paint: "road", glyph: "＝", color: "#cfc7b0", bg: "#8a8674", walkable: true,  drop: null, hardness: 0 },
  { id: "lane",     name: "小巷", paint: "road",   glyph: "·", color: "#bdb59f", bg: "#6d6b5f", walkable: true,  drop: null, hardness: 0 },
  { id: "square",   name: "廣場", paint: "road",   glyph: "◎", color: "#f6e6b4", bg: "#9a917a", walkable: true,  drop: null, hardness: 0 },
  { id: "citywall", name: "城牆", paint: "wall",   glyph: "█", color: "#59584d", bg: "#3c4144", walkable: false, drop: null, hardness: 0 },
  { id: "house",    name: "民居", paint: "house",   glyph: "▤", color: "#3a3a38", bg: "#8d7a66", walkable: false, drop: null, hardness: 0 },
  { id: "gate",     name: "城門",   glyph: "門", color: "#f6e6b4", bg: "#6f4a35", walkable: true,  drop: null, hardness: 0 },
  { id: "inn",      name: "客店",   glyph: "客", color: "#fff3e0", bg: "#a34a35", walkable: true,  drop: null, hardness: 0 },
  { id: "bank",     name: "錢莊",   glyph: "錢", color: "#fff3e0", bg: "#a34a35", walkable: true,  drop: null, hardness: 0 },
  { id: "store",    name: "雜貨鋪", glyph: "雜", color: "#fff3e0", bg: "#a34a35", walkable: true,  drop: null, hardness: 0 },
  { id: "smithy",   name: "鐵匠鋪", glyph: "鐵", color: "#fff3e0", bg: "#a34a35", walkable: true,  drop: null, hardness: 0 },
  { id: "wuguan",   name: "武館",   glyph: "武", color: "#fff3e0", bg: "#6d5080", walkable: true,  drop: null, hardness: 0 },
  { id: "teahouse", name: "茶館",   glyph: "茶", color: "#fff3e0", bg: "#3d7a66", walkable: true,  drop: null, hardness: 0 },
  { id: "temple",   name: "城隍廟", glyph: "廟", color: "#fff3e0", bg: "#96753a", walkable: true,  drop: null, hardness: 0 },
  // 青石鎮 from world generation 6
  { id: "herbshop", name: "藥舖",   glyph: "藥", color: "#fff3e0", bg: "#3f6f56", walkable: true,  drop: null, hardness: 0 },
  { id: "pawnshop", name: "當舖",   glyph: "當", color: "#fff3e0", bg: "#5d4f78", walkable: true,  drop: null, hardness: 0 },
  // doors players build: closed blocks the way, open lets people through
  { id: "door",      name: "木門（關著）", glyph: "扉", color: "#fff3d6", bg: "#6b4a2a", walkable: false, drop: "mumen", hardness: 2 },
  { id: "door_open", name: "木門（開了）", glyph: "口", color: "#fff3d6", bg: "#8a6a4a", walkable: true,  drop: "mumen", hardness: 2 },
  // 茉花村 and 陷空島 (world generation 4)
  { id: "pier",     name: "木橋", paint: "wood",   glyph: "≡", color: "#ead8b0", bg: "#7d6243", walkable: true,  drop: null, hardness: 0 },
  // 流沙河: one may step on it, and then it is seen what comes of it (rules/drift.ts)
  { id: "ruoshui",  name: "弱水", paint: "water",  glyph: "~", color: "#8fbcc6", bg: "#2f667a", walkable: true,  drop: null, hardness: 0 },
  // around interiors (圖中圖): nothing, and nothing to dig
  { id: "void",     name: "虛空", paint: "none",   glyph: " ",  color: "#000000", bg: "#0b0b0d", walkable: false, drop: null, hardness: 0 },
  { id: "fence",    name: "籬笆", paint: "fence",   glyph: "#", color: "#c9b48a", bg: "#4a3d2a", walkable: false, drop: null, hardness: 0 },
  { id: "hall",     name: "廳堂",   glyph: "廳", color: "#fff3e0", bg: "#8c4132", walkable: true,  drop: null, hardness: 0 },
  { id: "hut",      name: "小屋",   glyph: "屋", color: "#fff3e0", bg: "#75664a", walkable: true,  drop: null, hardness: 0 },
  { id: "cave",     name: "石洞", paint: "rock",   glyph: "洞", color: "#e2e6e6", bg: "#3c464b", walkable: true,  drop: null, hardness: 0 },
  // a trap players set (機關): catches an NPC walking onto it
  { id: "trap", name: "捕獸夾", paint: "trap", glyph: "⊼", color: "#d5d9d6", bg: "#5b7d66", walkable: true, drop: "jiazi", hardness: 1,
    trap: { stun: 8, text: "$N一腳踩中捕獸夾，「喀嚓」一聲被夾住了，動彈不得！" } },
  // a 陣 a 修士 lays (陣法): holds whoever walks in, and stays
  { id: "zhen", name: "迷蹤陣", paint: "ring", glyph: "卍", color: "#f5cf86", bg: "#5b7d66", walkable: true, drop: "zhenqi", hardness: 2,
    trap: { stun: 12, keep: true, text: "$N一走進陣中，四周忽然起了一陣白霧，團團轉了半天也走不出來！" } },
  // 立業: what players build for themselves
  ...HOME_TILES,
];
