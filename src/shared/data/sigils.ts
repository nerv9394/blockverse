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
/** 水剋火, 火剋風, 風剋水: a mark on one's weapon against the mark on his. */
export const OVER: Record<Stroke, Stroke> = { water: "fire", fire: "wind", wind: "water" };
/** Places that answer (2026-12-28, 「繼續」): drawn there, the right mark does something. What is wrong with the place is told; which mark, one must think of. Once for each player. */
export interface AnswerDef { id: string; at: string; do: string; look: string; of: string[]; text: string; pot: number }
export const ANSWERS: AnswerDef[] = [
  { id: "deng", at: "temple", do: "看供桌", look: "城隍爺跟前的油燈滅了。油是滿的，燈芯也是新的。廟祝點了三次，三次都說手抖。", of: ["fire", "fire2"], pot: 40,
    text: "符紙貼上燈座，燈芯「噗」一聲自己亮了。廟祝看看燈，又看看你，把供桌上的一只橘子塞進你手裡：「城隍爺請的。」橘子是涼的，燈是暖的。" },
  { id: "zhiyuan", at: "square", do: "看老榕樹", look: "老榕樹最高的枝上掛著一只紙鳶，線斷了，尾巴纏在葉子裡。樹下站著一個小孩，仰著頭，看樣子站了很久。", of: ["wind", "wind2"], pot: 40,
    text: "你把符往樹幹上一拍。葉子先是一動，接著整棵樹都吸了一口氣。紙鳶鬆開了尾巴，沒有掉下來，往上去了。小孩沒有追。他說：「它本來就想走。」" },
  { id: "quan", at: "jnf_house", do: "看院裡的泉眼", look: "這一家的泉眼乾了三天。左邊鄰居的還在冒，右邊鄰居的也還在冒。老婆婆拿一只空瓢坐在旁邊，說它只是在生氣。", of: ["water", "water2"], pot: 90,
    text: "符紙一沾石頭就溼了。地底下咕嚕一聲，像有人翻了個身，泉水冒出來，先是渾的，慢慢就清了。老婆婆舀了第一瓢，沒有喝，澆在門前那棵柳樹上：「它比我渴。」" },
  { id: "jianlu", at: "gj_forge", do: "看冷了的爐", look: "爐冷了很多年。爐口的磚上有兩雙手印，一大一小，挨在一起。你把手伸進爐膛，摸到底下還有一點點溫。", of: ["fire", "fire2"], pot: 120,
    text: "火沒有竄起來，只在爐底紅了一圈，像有人睜開眼睛，看看是誰來了。爐渣裡有什麼東西輕輕響了一聲，是鐵認得火的聲音。過了一會兒它又暗下去，手印還是溫的。" },
  { id: "zhuzhu", at: "cg_paolao", do: "看銅柱", look: "柱子下面的炭還紅著。看守的兵說，天子有令，炭不許熄。他說這話的時候，沒有看那根柱子。", of: ["water", "water2"], pot: 160,
    text: "符落進炭裡，「嘶」的一聲，白氣把柱子整根遮住了。等氣散了，炭全黑了。看守的兵愣了很久，轉過身去，背對著你：「我什麼也沒看見。」他的肩膀在抖。這天夜裡，柱子是涼的。" },
  { id: "wu", at: "zx_fog", do: "看霧", look: "霧是冷的，貼著地走，繞著人轉，轉得人不知道自己站在哪裡。你扔出一塊石子，它落地的聲音從背後傳來。", of: ["wind", "wind2"], pot: 180,
    text: "一陣風從你手心裡出來，霧往兩邊讓開，讓出一條很窄的路。路上有好些腳印，都是進去的。最後面有一雙小一點的，走到一半，折了回來。你也看清了自己站在哪裡。" },
  { id: "jiefeng", at: "cb_altar", do: "看旗子", look: "二十八面旗都垂著，一動也不動。守壇的小兵悄悄告訴你，先生站了兩天了，旗子也垂了兩天。", of: ["wind", "wind2"], pot: 180,
    text: "你在壇角悄悄貼了一張。最靠邊的一面旗動了一動，往西北飄起一個角，又垂下去了。小兵張大了嘴。壇上那個披髮的人沒有回頭，手裡的羽扇卻停了一下：「還早。再等半夜。」" },
  { id: "lianhuan", at: "cb_caoying", do: "看連在一起的船", look: "船和船用鐵環扣著，走在上面像走在平地上。一個老水手摸著鐵環，低聲說：「平是平了。要是有一條出了事呢？」", of: ["wildfire"], pot: 300,
    text: "紋路在纜繩上一閃。只是一閃，火苗順著風，一口氣跑過了七條船，又熄了，什麼也沒燒著。甲板上一片靜。老水手看著那道焦痕，慢慢把自己那條船的鐵環解開了。沒有人攔他，也沒有人學他。" },
  { id: "qishan", at: "qs_slope", do: "看坡上的草", look: "盛夏的草，葉尖卻是白的。當地人說，那一年這裡結過一場冰，草到現在還記得，每到這幾天，都等著再冷一次。", of: ["frost"], pot: 300,
    text: "一層薄霜從你腳下鋪出去，鋪滿整面坡。草沒有倒，反而都站直了，像聽見有人點名。太陽一照，霜就化了，坡上濕漉漉的，全是光。它們終於可以把那件事忘了。" },
  { id: "danfang", at: "kln_dan", do: "看丹爐", look: "一個童子打扇，一個童子加水，兩個人都快睡著了。火大了，水就乾；水多了，火就熄。大的那個說：「師父說，要它們兩個自己不吵架。」", of: ["jiji"], pot: 400,
    text: "紋路貼上爐身，青色的火和鍋裡的水同時靜了一靜，然後各自做各自的事去了。扇子停了，火也不小；瓢放下了，水也不乾。兩個童子對看一眼，頭靠著頭睡著了。爐裡有一粒丹，慢慢地圓了。" },
];
