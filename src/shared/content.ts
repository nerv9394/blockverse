// Game content as plain data. Later, player-made blocks and recipes will be loaded
// into these same shapes and checked by validate.ts before they take effect.

export interface TileDef {
  id: string;
  name: string;        // shown to players
  glyph: string;       // one character drawn on the tile
  color: string;       // glyph colour
  bg: string;          // tile background
  walkable: boolean;
  /** Item given when dug; null means it cannot be dug. */
  drop: string | null;
  /** Number of hits needed to dig it. */
  hardness: number;
}

export interface ItemDef {
  id: string;
  name: string;
  /** Tile this item becomes when placed; null means it cannot be placed. */
  places: string | null;
}

export interface Recipe {
  id: string;
  inputs: Record<string, number>;
  output: { item: string; count: number };
}

export const TILES: Record<string, TileDef> = {
  grass:  { id: "grass",  name: "草地",   glyph: "·", color: "#7fbf5a", bg: "#3f6b2c", walkable: true,  drop: null,     hardness: 0 },
  sand:   { id: "sand",   name: "沙",     glyph: "∴", color: "#c9ae6a", bg: "#d9c48a", walkable: true,  drop: "sand",   hardness: 1 },
  water:  { id: "water",  name: "水",     glyph: "≈", color: "#9fd4ff", bg: "#2a5f9e", walkable: false, drop: null,     hardness: 0 },
  tree:   { id: "tree",   name: "樹",     glyph: "♣", color: "#a6e07a", bg: "#2f5a22", walkable: false, drop: "wood",   hardness: 2 },
  stone:  { id: "stone",  name: "石",     glyph: "▲", color: "#d0d0d0", bg: "#6b6b6b", walkable: false, drop: "stone",  hardness: 3 },
  ore:    { id: "ore",    name: "鐵礦",   glyph: "◆", color: "#f2b27a", bg: "#6b6b6b", walkable: false, drop: "iron",   hardness: 4 },
  dirt:   { id: "dirt",   name: "泥",     glyph: "·", color: "#8a6a48", bg: "#5c4330", walkable: true,  drop: null,     hardness: 0 },
  planks: { id: "planks", name: "木板",   glyph: "≡", color: "#5a3c1e", bg: "#b8874e", walkable: false, drop: "planks", hardness: 2 },
  brick:  { id: "brick",  name: "石磚",   glyph: "▦", color: "#3a3a3a", bg: "#9a9a9a", walkable: false, drop: "brick",  hardness: 3 },
  floor:  { id: "floor",  name: "木地板", glyph: "□", color: "#8a5e30", bg: "#c99a62", walkable: true,  drop: "floor",  hardness: 1 },
  glass:  { id: "glass",  name: "玻璃",   glyph: "▢", color: "#e8f7ff", bg: "#8fc6d8", walkable: false, drop: "glass",  hardness: 1 },
};

export const ITEMS: Record<string, ItemDef> = {
  wood:   { id: "wood",   name: "木頭",   places: null },
  stone:  { id: "stone",  name: "石頭",   places: "stone" },
  sand:   { id: "sand",   name: "沙",     places: "sand" },
  iron:   { id: "iron",   name: "鐵",     places: null },
  planks: { id: "planks", name: "木板",   places: "planks" },
  brick:  { id: "brick",  name: "石磚",   places: "brick" },
  floor:  { id: "floor",  name: "木地板", places: "floor" },
  glass:  { id: "glass",  name: "玻璃",   places: "glass" },
};

export const RECIPES: Recipe[] = [
  { id: "planks", inputs: { wood: 1 },              output: { item: "planks", count: 4 } },
  { id: "floor",  inputs: { planks: 2 },            output: { item: "floor",  count: 2 } },
  { id: "brick",  inputs: { stone: 2 },             output: { item: "brick",  count: 1 } },
  { id: "glass",  inputs: { sand: 2, iron: 1 },     output: { item: "glass",  count: 2 } },
];

/** The tile left behind after digging something out. */
export const DUG_TILE = "dirt";
