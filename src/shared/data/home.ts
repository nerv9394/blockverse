// 立業 (owner 2026-12-31: 「有無可能俾玩家自己起自己的地方 or 改變地形，當然要在城外特定距離」): a piece of open country of one's own, what may stand on it, how its ground is changed, what grows there.
// It is what the materials are for: the first things want wood and stone, the better ones what grows in other regions. The rules are in rules/home.ts. Shown through tr().
import type { TileDef } from "../content.js";

/** 屋: the house, by its level; what it wants, how far its ground reaches from the middle, and how much its store holds. */
export interface House { name: string; needs: Record<string, number>; reach: number; holds: number; beds: number; desc: string }
export const HOUSES: House[] = [
  { name: "茅屋", needs: { planks: 16, stone: 8 }, reach: 2, holds: 100, beds: 2, desc: "四根柱子，一把茅草。下雨的時候，聽得見每一滴。這是你的。" },
  { name: "瓦房", needs: { brick: 12, planks: 24, tongzi: 6, songzhi: 1 }, reach: 3, holds: 250, beds: 4, desc: "牆是磚的，梁上刷過桐油，風進不來了。睡一覺，比在客店歇得快。" },
  { name: "大宅", needs: { brick: 30, planks: 40, iron: 12, yunmu: 3, zheshi: 3, guqian: 3 }, reach: 4, holds: 600, beds: 6, desc: "窗上嵌著雲母，門是赭石刷的，梁下壓著三枚古錢。過路的人看見它，會問一句，這是誰家。" },
];
/** 作: what may be built beside it, one to a cell. `from`: the house it wants. */
export interface Work { id: string; name: string; needs: Record<string, number>; from: number; many?: true; does: string; desc: string }
export const WORKS: Work[] = [
  { id: "zao", name: "灶", needs: { stone: 10, wood: 4 }, from: 1, does: "在自己的地方隨時可以煮東西，不用生營火", desc: "三塊石頭起的灶。灶膛裡的灰是溫的。" },
  { id: "pu", name: "藥圃", needs: { wood: 4, sand: 2 }, from: 1, many: true, does: "種一份下去，過些日子收好幾份", desc: "圍了一圈木條的一小塊地，土翻得很鬆。" },
  { id: "jing", name: "水井", needs: { stone: 16 }, from: 1, does: "整塊地的藥圃都算近水，收成多", desc: "往下看，水裡有一小塊天，還有你。" },
  { id: "cang", name: "倉房", needs: { planks: 20, stone: 6 }, from: 1, does: "放東西，貨也放得，等好價錢再賣", desc: "地板架高了一尺，老鼠上不來。" },
  { id: "chang", name: "練功場", needs: { planks: 10, sand: 12, goupi: 4 }, from: 1, does: "在這塊地上練功，每次多長進一成半", desc: "一塊鋪了沙的平地，中間立著一根裹了皮的木樁。" },
  { id: "fang", name: "工坊", needs: { brick: 8, iron: 6, planks: 12 }, from: 2, does: "在自己的地方合成，更容易做出精品", desc: "爐子、砧板、刨刀，各在各的地方。" },
  { id: "nuan", name: "暖房", needs: { glass: 6, planks: 8, yunmu: 1 }, from: 2, does: "別處的東西在這裡種，不再慢一倍", desc: "玻璃蓋的小屋，冬天裡頭也有露水。" },
  { id: "zhan", name: "貨棧", needs: { brick: 12, planks: 20, iron: 6, guqian: 1 }, from: 2, does: "隔天就有過路商隊來，出高價收材料和你做的東西", desc: "門口拴馬的柱子磨得發亮。牆上寫著一行行的數目。" },
];
const work = (id: string, name: string, glyph: string, bg: string): TileDef => ({ id, name, glyph, color: "#fff3e0", bg, walkable: true, drop: null, hardness: 0 });
/** Each stands on the map with a sign of its own. */
export const HOME_TILES: TileDef[] = [
  work("w-wu", "屋子", "家", "#8a5a3a"), work("w-zao", "灶", "灶", "#7a4a35"), work("w-pu", "藥圃", "圃", "#5b7d4a"), work("w-jing", "水井", "井", "#4a6f7d"), work("w-cang", "倉房", "倉", "#75664a"),
  work("w-chang", "練功場", "練", "#8d7a55"), work("w-fang", "工坊", "工", "#5d5f66"), work("w-nuan", "暖房", "暖", "#6a8f8a"), work("w-zhan", "貨棧", "棧", "#6d5080"), work("w-lin", "鄰居家", "鄰", "#6f5d4a"),
];
/** 種: what grows from one of it, after how many days (288 heartbeats each), and how many come up. */
export const CROPS: Record<string, { days: number; yield: number }> = {
  caoyao: { days: 1, yield: 4 }, mudanpi: { days: 1, yield: 4 }, chaihu: { days: 1, yield: 4 }, aicao: { days: 1, yield: 5 }, huajiao: { days: 1, yield: 4 }, changpu: { days: 1, yield: 5 }, tongzi: { days: 2, yield: 6 },
  chuanbei: { days: 1, yield: 4 }, shazao: { days: 2, yield: 6 }, shacong: { days: 1, yield: 5 }, lingzhi: { days: 5, yield: 2 }, xuelian: { days: 5, yield: 2 },
};
/** 改地: what a cell may be made into, and what that takes. */
export interface Shape { id: string; name: string; tile: string; needs: Record<string, number>; said: string }
export const SHAPES: Shape[] = [
  { id: "flat", name: "整平種草", tile: "grass", needs: {}, said: "你把地整平了，撒上草籽。" },
  { id: "field", name: "開田", tile: "field", needs: {}, said: "你翻開土，一壟一壟地耙直。" },
  { id: "pond", name: "挖池引水", tile: "water", needs: {}, said: "你挖了下去，挖到半人深，水自己滲了出來。" },
  { id: "tree", name: "種樹", tile: "tree", needs: { wood: 1 }, said: "你插下一段帶芽的枝，澆了水。這裡的地氣好，它長得很快。" },
  { id: "bamboo", name: "種竹", tile: "bamboo", needs: { wood: 1 }, said: "你埋下一節竹鞭。竹子這東西，給它一寸，它自己會要一尺。" },
  { id: "rock", name: "疊石", tile: "stone", needs: { stone: 2 }, said: "你把石頭疊起來，退後兩步看看，又挪了一下。" },
  { id: "lane", name: "鋪路", tile: "lane", needs: { stone: 1 }, said: "你把石片一塊一塊鋪平，踩了踩。" },
  { id: "fence", name: "圍籬笆", tile: "fence", needs: { planks: 1 }, said: "你打下木樁，編上枝條。" },
];
/** 過路商隊: what the man in front says. {0} is the town he comes from. */
export const CARAVAN_SAYS = ["「從{0}來的。」領頭的人拍拍帽子上的土，「看見你這裡有柱子拴馬，就停了。有什麼好東西沒有？」", "騾鈴響到門口就不響了。「{0}的貨，要不要看看？」領頭的問，「你有什麼，也拿出來看看。」", "「討碗水喝。」領頭的說。他喝完了，才把單子拿出來：「我們{0}那邊，近來缺這幾樣。」"];
