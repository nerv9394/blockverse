import { TILES } from "./data/tiles.js";
import { LODE, WILDS } from "./data/wilds.js";
import { landTile, regionOf } from "./land.js";
import { hash2, seedFromText } from "./noise.js";
import { t as tr } from "./i18n.js";
import { PlaceLayout, inPocket, type PlaceCell, type RoomText } from "./places.js";
import { ROAD_STYLE } from "./data/places.js";

/** World generation version. 1: wild only. 2: adds the starting town 青石鎮 at the centre.
 *  3: the town gains 武館, 茶館 and 城隍廟 (v0.5). 4: the road east to 茉花村 and 陷空島 (places, since 4).
 *  5: sect grounds stand where the seed puts them, with roads laid to them; towns stay fixed.
 *  6: 青石鎮 gains 回春堂藥舖, 通濟當舖 and a notice board on the square.
 *  7: 臥虎溝 (沙龍 and 智化, from 《三俠五義》) stands where the seed puts it.
 *  8: 霸王莊 (惡霸 馬強) stands where the seed puts it.
 *  9: 洞庭湖畔 (《柳毅傳》's 社橘 and the shepherdess) stands where the seed puts it.
 * 10: 景陽岡 (《水滸傳》) and 靈臺方寸山 (《西遊記》) stand where the seed puts them.
 * 11: 梁山泊 (《水滸傳》) stands where the seed puts it, an island reached by boat from 朱貴's tavern.
 * 12: 二仙山 紫虛觀 (《水滸傳》 羅真人) and 隆中 臥龍崗 (《三國演義》) stand where the seed puts them.
 * 13: 汜水關 and 長坂坡 (《三國演義》) stand where the seed puts them.
 * 14: 崑崙山 玉虛宮 (闡教) and 金鰲島 碧遊宮 (截教, an island) from 《封神演義》 stand where the seed puts them.
 * 15: 渭水 磻溪 and 陳塘關 (《封神演義》) and 許都 (《三國演義》) stand where the seed puts them.
  * 16: 花果山 水簾洞 (《西遊記》 第一回) stands where the seed puts it.
 * 17: 應天府 貢院 (《儒林外史》: the 文舉 road to 狀元) stands where the seed puts it.
 * 18: 清平縣衙 (a post: cases, troops) and 祝家莊 (《水滸傳》 盤陀路, a siege) stand where the seed puts them.
 * 19: 東京校場 (《說岳全傳》 武舉) and 西城 (《三國演義》 空城計) stand where the seed puts them.
 * 20: 赤壁 (《三國演義》 草船借箭, 借東風, 火燒連環船) stands where the seed puts it.
 * 21: 高老莊 (豬八戒) and 火焰山 (三調芭蕉扇; 《西遊記》) stand where the seed puts them.
 * 22: 蘭若寺 and 太原王生宅 (《聊齋志異》 聶小倩, 畫皮) and 白虎嶺 (三打白骨精) stand where the seed puts them.
 * 23: 東海之濱 (《東遊記》 八仙過海, 蓬萊 an island) and 勞山 (《聊齋志異·勞山道士》) stand where the seed puts them.
 * 24: 西梁女國 (《西遊記》) and 西湖 (《警世通言》 白娘子) stand where the seed puts them.
 * 25: 襄陽王府 (《三俠五義》 沖霄樓, 銅網陣) stands where the seed puts it.
 * 26: 誅仙陣 (《封神演義》: 闡教 against 截教) stands where the seed puts it.
 * 27: 長葉林 (《說唐》 劫皇槓) stands where the seed puts it.
 * 28: 西南山村 (嬰寧), 酆都 (《南遊記》) and 武當山 (《北遊記》) stand where the seed puts them.
 * 29: 華陰縣 (《聊齋志異·促織》, 鬥蟲) stands where the seed puts it.
 * 30: 海外諸國 (《鏡花緣》 君子國, 大人國) stands where the seed puts it.
 * 31: 干將舊宅 and 庸嶺 (《搜神記》) stand where the seed puts them.
 * 32: 瓜洲渡口 (《警世通言》 杜十娘) stands where the seed puts it.
 * 33: 滄州 (《閱微草堂筆記》 河中石獸, 縊鬼) stands where the seed puts it.
 * 34: 宛市 (宋定伯捉鬼) stands where the seed puts it.
 * 35: 華山雲臺峰 (杜子春) and 藍橋驛 (裴航) stand where the seed puts them.
 * 36: 臨安 (賣油郎獨佔花魁, 賣油翁) stands where the seed puts it.
 * 37: 蘇州閶門 (轉運漢遇巧洞庭紅) and 秦宮鳳臺 (蕭史) stand where the seed puts them.
 * 38: no new place; scattered places keep 20 cells apart (PLACE_GAP) and move further out when crowded.
 * 39: 靈石礦脈 and its 坊市 stand where the seed puts them.
 * 40: 漢陽江口 (伯牙 子期), 長樂村花園 (灌園叟) and 青青世界 (西遊補 萬鏡樓).
 * 41: 緱氏山 (王子喬), 博望坡 with 新野, and 鄉市 (聊齋 種梨).
 * 42: 淳于棼宅 (南柯太守傳) and 幫源洞 (征方臘).
 * 43: 開封府 and 陳州 (三俠五義: 包公, the 清官 road).
 * 44: 皇城 (the throne).
 * 45: 東京 (one great city for 東京校場, 開封府 and 皇城), and rooms nobody could step into mended.
 * 46: 圖中圖: 大內 and 開封府衙 as interiors behind their doors in 東京.
 * 54: one country (land.ts): rivers, ranges, desert, snow, the south, the sea; every place where it belongs (data/sites.ts); towns by rank (data/towns.ts); roads joined.
 * 55: a seam of iron within a short walk of the first town (LODE).
 * 56: 北海, 莫賀延磧, 桃花溪 and 桃花源 behind it (data/letters.ts); no road leads to them (`PlaceDef.alone`).
 * 57: 柳堤村 by the lake south-west of the first town, where nothing that attacks has its home (data/flood.ts).
 * 58: the 47 places of the later episodes (data/episodes.ts).
 * 59: eight places for the other books (data/books.ts).
 * 60: 斜谷棧道 behind a door in 斜谷 (data/planks.ts); nothing else moves.
 * 61: the middle of 流沙河 behind a door on its bank (data/drifts.ts); nothing else moves. */
export const CURRENT_GEN = 61;

/** Terrain from the seed alone (land.ts). Same seed + same (x, y) => same tile, everywhere. */
export const generateTile = (seed: number, x: number, y: number): string => landTile(seed, x, y);

export const key = (x: number, y: number) => `${x},${y}`;

/** A small sight of the open country (data/wilds.ts): the regions it may lie in, and its grid like a place's. */
export interface WildSight { id: string; in: string[]; rows: string[]; legend: Record<string, { tile: string; room: string }>; rooms: Record<string, RoomText> }
/** Cells a side of the blocks that may hold one, and how many of the blocks do. */
export const WILD_BLOCK = 26;
const WILD_SHARE = 0.5;
const OPEN_GROUND = new Set(["grass", "field", "paddy", "desert", "snow", "sand", "reed", "tree", "bamboo"]);

const WALKABLE = new Set(TILES.filter((t) => t.walkable).map((t) => t.id));

/** A world = seed + the tiles players have changed. Only changes are ever saved. */
export class World {
  readonly seedText: string;
  readonly seed: number;
  readonly edits = new Map<string, string>();
  readonly gen: number;

  /** Hand-made places of this world (towns, sect grounds) and the roads to them. */
  readonly places: PlaceLayout;

  constructor(seedText: string, gen = CURRENT_GEN) {
    this.seedText = seedText;
    this.seed = seedFromText(seedText);
    this.gen = gen;
    this.places = new PlaceLayout(this.seed, gen, (x, y) => generateTile(this.seed, x, y), gen >= 5 ? ROAD_STYLE : undefined);
  }

  /** The hand-made place cell here, if any. */
  placeAt(x: number, y: number): PlaceCell | null {
    return this.gen >= 2 ? this.places.at(x, y) : null;
  }

  private seam: { x: number; y: number } | null | undefined;
  /** Where LODE lies: on open ground 14 to 30 steps from the first town's square, that one can walk to. */
  private lode(): { x: number; y: number } | null {
    if (this.seam !== undefined) return this.seam;
    this.seam = null;
    const from = this.places.spawnSpot();
    if (!from || this.gen < 55) return null;
    const tile = (x: number, y: number) => this.places.at(x, y)?.tile ?? generateTile(this.seed, x, y), id = (x: number, y: number) => (x + 5000) * 10_000 + y + 5000;
    const steps = new Map([[id(from.x, from.y), 0]]), todo = [from], w = LODE.rows[0].length, t = LODE.rows.length, spots: { x: number; y: number }[] = [];
    for (let i = 0; i < todo.length; i++) {
      const { x, y } = todo[i], d = steps.get(id(x, y))!;
      if (d >= 14 && !this.places.at(x, y)) spots.push({ x, y });
      if (d < 30) for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) if (!steps.has(id(x + dx, y + dy)) && WALKABLE.has(tile(x + dx, y + dy))) { steps.set(id(x + dx, y + dy), d + 1); todo.push({ x: x + dx, y: y + dy }); }
    }
    // (x, y) is the cell before the seam's mouth
    const fits = spots.filter(({ x, y }) => { for (let j = -t; j <= 0; j++) for (let i = -2; i <= w - 1; i++) if (this.places.at(x + i, y + j) || !OPEN_GROUND.has(generateTile(this.seed, x + i, y + j)) || this.sightAt(x + i, y + j)) return false; return true; });
    const at = fits[Math.floor(hash2(this.seed, 55, 55, 550) * fits.length)];
    return (this.seam = at ? { x: at.x - 1, y: at.y - t } : null);
  }

  private sights = new Map<number, { x: number; y: number; def: WildSight } | null>();
  /** The small sight of the open country on this cell, if any: like a place's cell, but nobody's and not protected. */
  wildAt(x: number, y: number): PlaceCell | null {
    if (this.gen < 54 || inPocket(y)) return null;
    const l = this.gen >= 55 && Math.abs(x) < 60 && Math.abs(y) < 60 ? this.lode() : null, c = l && LODE.legend[LODE.rows[y - l.y]?.[x - l.x] ?? " "];
    if (c) { const text = LODE.rooms[c.room]; return { tile: c.tile, room: `wild-lode-${c.room}`, text: { name: tr(text.name), desc: tr(text.desc) } }; }
    return this.sightAt(x, y);
  }
  /** The small sight of one block of the country, if it has one. */
  sightIn(bx: number, by: number): { x: number; y: number; def: WildSight } | null {
    if (this.gen < 54) return null;
    const k = bx * 100_003 + by, h = (n: number) => hash2(this.seed, bx, by, 540 + n);
    let s = this.sights.get(k);
    if (s === undefined) {
      s = null;
      const pick = h(0) < WILD_SHARE ? WILDS.filter((w) => w.in.includes(regionOf((bx + 0.5) * WILD_BLOCK, (by + 0.5) * WILD_BLOCK).id)) : [];
      const def = pick[Math.floor(h(1) * pick.length)];
      if (def) {
        const w = def.rows[0].length, t = def.rows.length;
        // a few tries for open ground that no place or road takes
        for (let n = 2; n < 12 && !s; n += 2) {
          const ox = bx * WILD_BLOCK + 1 + Math.floor(h(n) * (WILD_BLOCK - w - 2)), oy = by * WILD_BLOCK + 1 + Math.floor(h(n + 1) * (WILD_BLOCK - t - 2));
          let ok = true;
          for (let j = -1; j <= t && ok; j++) for (let i = -1; i <= w; i++) if (this.places.at(ox + i, oy + j) || !OPEN_GROUND.has(generateTile(this.seed, ox + i, oy + j))) { ok = false; break; }
          if (ok) s = { x: ox, y: oy, def };
        }
      }
      this.sights.set(k, s);
    }
    return s;
  }
  private sightAt(x: number, y: number): PlaceCell | null {
    const s = this.sightIn(Math.floor(x / WILD_BLOCK), Math.floor(y / WILD_BLOCK));
    const c = s?.def.legend[s.def.rows[y - s.y]?.[x - s.x] ?? " "];
    if (!c) return null;
    const text = s!.def.rooms[c.room];
    return { tile: c.tile, room: `wild-${s!.def.id}-${c.room}`, text: { name: tr(text.name), desc: tr(text.desc) } };
  }

  /** The tile before any player changes. */
  base(x: number, y: number): string {
    return this.placeAt(x, y)?.tile ?? this.wildAt(x, y)?.tile ?? generateTile(this.seed, x, y);
  }

  /** Inside a protected hand-made place (a town)? */
  isTown(x: number, y: number): boolean {
    return this.placeAt(x, y) !== null;
  }

  get(x: number, y: number): string {
    return this.edits.get(key(x, y)) ?? this.base(x, y);
  }

  set(x: number, y: number, tile: string): void {
    if (this.base(x, y) === tile) this.edits.delete(key(x, y));
    else this.edits.set(key(x, y), tile);
  }

  /** Find a walkable tile near the origin to start on. */
  findSpawn(walkable: (tile: string) => boolean): { x: number; y: number } {
    const start = this.places.spawnSpot();
    if (start) return start;
    for (let r = 0; r < 200; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (const dy of [-r, r]) {
          if (walkable(this.get(dx, dy))) return { x: dx, y: dy };
          if (walkable(this.get(dy, dx))) return { x: dy, y: dx };
        }
      }
    }
    return { x: 0, y: 0 };
  }
}
