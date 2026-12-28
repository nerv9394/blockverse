// 符紋 (owner 2026-12-28: 「可以玩附加屬性，用符，但什麼屬性要自己畫，畫出來可以加成，但怎麼畫要在世界探索，基本只有火、水、風，但不是寫中文」, 「但要學符，同要看等級加成」): one stroke of the finger on a sheet of
// yellow paper, slapped on what one fights with. The marks are drawings, not writing. Three are plain; how they go is seen in the world (`at`, `look`), and nobody but the paper checks whether one has been there.
// Two strokes on one sheet make another: which with which is only hinted at (`clue`). rules/sigil.ts reads the drawing and says what it is worth. Shown through tr().
export type Stroke = "fire" | "water" | "wind";
export interface MarkDef { id: Stroke; name: string;
  /** The way the finger goes, x to the right and y down. */
  line: [number, number][];
  /** Room key, what one looks at there, what one sees, and where that is, told by those who know. */
  at: string; do: string; look: string; where: string }
export const MARKS: MarkDef[] = [
  { id: "fire", name: "火紋", line: [[0, 100], [18, 38], [34, 74], [50, 0], [66, 74], [82, 38], [100, 100]], at: "smithy", do: "細看爐壁",
    look: "爐壁給火舔了幾十年，舔出一道焦痕：從左邊竄起來，低一低，竄到最高，再低一低，又竄一下才落地。三個火舌，中間那個最高。", where: "青石鎮鐵匠鋪的爐壁" },
  { id: "water", name: "水紋", line: [[0, 31], [8, 8], [17, 0], [26, 8], [34, 31], [42, 53], [50, 61], [58, 53], [66, 31], [74, 8], [83, 0], [92, 8], [100, 31]], at: "mh_ferry", do: "細看橋樁",
    look: "水在橋樁上留了一道白印。從左往右，起，伏，再起，不急不忙，一筆到底，中間沒有一個尖角。", where: "茉花村渡口的橋樁" },
  { id: "wind", name: "風紋", line: [[0, 78], [22, 74], [46, 74], [70, 72], [88, 62], [98, 44], [94, 24], [78, 12], [60, 16], [52, 32], [60, 46], [74, 44]], at: "plank", do: "細看蘆葦",
    look: "風貼著水面平平地過來，撞上一叢蘆葦，就往上捲，捲了一圈，鑽進圈裡不見了。蘆葦倒下去的樣子，正好把它畫了出來。", where: "往陷空島那片蘆葦蕩" },
];
/** What each shows on the weapon (client/soul.ts, flare.ts). */
export const SIGIL_FX: Record<string, "fire" | "water" | "wind" | "ice"> = { fire: "fire", water: "water", wind: "wind", fire2: "fire", water2: "water", wind2: "wind", wildfire: "fire", frost: "ice", jiji: "water" };
export interface SigilDef { id: string; name: string; of: [Stroke] | [Stroke, Stroke]; /** 符紋 must be this deep. */ level: number;
  /** What it gives, in shares of its worth (a percent that grows with the level): harm, 行動力, guard by stepping aside and by blocking, 氣 won back from the harm done. */
  harm?: number; pace?: number; dodge?: number; parry?: number; drinks?: number;
  leaves?: { id: string; chance: number; ticks: number };
  /** By the weather under the open sky: how much more or less it is worth. */
  sky?: Record<string, number>;
  tells: string; /** What one may see of it in the world. */ clue?: { at: string; do: string; look: string } }
export const SIGILS: SigilDef[] = [
  { id: "fire", name: "火紋", of: ["fire"], level: 1, harm: 1, leaves: { id: "burning", chance: 0.18, ticks: 6 }, sky: { clear: 1.15, drizzle: 0.8, storm: 0.6, snow: 0.7 }, tells: "傷人更重，會燒著人" },
  { id: "water", name: "水紋", of: ["water"], level: 1, parry: 1, drinks: 0.5, sky: { drizzle: 1.15, storm: 1.3, snow: 1.1, fog: 1.1 }, tells: "擋得更穩，打中了回氣" },
  { id: "wind", name: "風紋", of: ["wind"], level: 1, pace: 0.7, dodge: 0.7, sky: { wind: 1.3, fog: 0.8 }, tells: "出手更快，閃得更輕" },
  { id: "fire2", name: "重火紋", of: ["fire", "fire"], level: 15, harm: 1.45, leaves: { id: "burning", chance: 0.28, ticks: 8 }, sky: { clear: 1.15, drizzle: 0.8, storm: 0.6, snow: 0.7 }, tells: "傷人更重，會燒著人" },
  { id: "water2", name: "重水紋", of: ["water", "water"], level: 15, parry: 1.4, drinks: 0.8, sky: { drizzle: 1.15, storm: 1.3, snow: 1.1, fog: 1.1 }, tells: "擋得更穩，打中了回氣" },
  { id: "wind2", name: "重風紋", of: ["wind", "wind"], level: 15, pace: 1, dodge: 1, sky: { wind: 1.3, fog: 0.8 }, tells: "出手更快，閃得更輕" },
  { id: "wildfire", name: "燎原紋", of: ["fire", "wind"], level: 30, harm: 1.3, pace: 0.6, leaves: { id: "burning", chance: 0.35, ticks: 8 }, sky: { wind: 1.4, clear: 1.1, storm: 0.6, snow: 0.7 }, tells: "又猛又快，一燒一大片",
    clue: { at: "cb_dock", do: "細看江面", look: "水面漂著燒剩的船板。老兵說：「那一夜單有火，燒不過去；單有風，也只是冷。兩樣一起來，江就紅了。」" } },
  { id: "frost", name: "寒霜紋", of: ["water", "wind"], level: 30, parry: 0.8, dodge: 0.5, leaves: { id: "frozen", chance: 0.3, ticks: 5 }, sky: { snow: 1.4, wind: 1.1, clear: 0.9 }, tells: "凍得對手手腳發僵",
    clue: { at: "tt_river", do: "細看河冰", look: "冰裡凍著一道一道的浪，都朝著同一邊。渡口的人說：「單是水冷，不成這樣。要一夜大風壓著它，它來不及躺下，就硬了。」" } },
  { id: "jiji", name: "既濟紋", of: ["fire", "water"], level: 30, parry: 0.7, harm: 0.6, drinks: 1, sky: { fog: 1.3 }, tells: "水火相濟，打人也養人",
    clue: { at: "yt2_dan", do: "細看藥爐", look: "爐上是一鍋水，爐下是一爐火，隔著一層銅，誰也沒有滅了誰。鍋蓋一掀，滿屋子白氣，聞了精神一振。" } },
];
