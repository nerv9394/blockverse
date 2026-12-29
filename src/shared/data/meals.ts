// 飽食加成: a good meal or drink leaves a small benefit for a while. Only one at a time: a new one replaces the old.
// Nothing is lost by not eating (owner's choice 2026-12-11: food and water are restoratives, never a need).
// regen: points added to 精 / 氣 / 神 each tick; learn: % more from lessons, practice and books; hit / dmg: % in fights.
export interface MealDef {
  id: string;
  name: string;
  ticks: number;
  /** Told when it starts (after the eating line) and when it wears off. */
  text: string;
  end: string;
  regen?: { jing?: number; qi?: number; shen?: number };
  learn?: number;
  hit?: number;
  dmg?: number;
}

export const MEALS: MealDef[] = [
  { id: "full", name: "飽足", ticks: 150, regen: { qi: 1 },
    text: "肚子飽飽的，氣力恢復得快些。", end: "你覺得肚子又有點空了。" },
  { id: "feast", name: "酒足飯飽", ticks: 200, regen: { qi: 2, jing: 1 }, dmg: 5,
    text: "一頓好吃的下肚，渾身是勁！（回氣加快，出手重了一點）", end: "那頓好飯的勁頭過去了。" },
  { id: "tea", name: "神清氣爽", ticks: 150, regen: { jing: 1 }, learn: 15,
    text: "一杯好茶下肚，神清氣爽，學什麼都特別快。", end: "茶香散了，你的精神回到平常。" },
  { id: "cool", name: "清涼", ticks: 60, regen: { jing: 1 },
    text: "清水入喉，一陣清涼。", end: "那陣清涼過去了。" },
  { id: "courage", name: "酒膽", ticks: 40, dmg: 10,
    text: "酒壯人膽，出手更狠了！", end: "酒意退了，那股膽氣也散了。" },
  { id: "lingqi", name: "靈氣入體", ticks: 300, regen: { jing: 2, qi: 2, shen: 1 }, learn: 10,
    text: "一股靈氣在體內遊走，四肢百骸都暖洋洋的。", end: "體內的靈氣慢慢散去。" },
  { id: "jingxin", name: "靜心", ticks: 300, regen: { jing: 1 }, learn: 25,
    text: "茶喝完了，四周的聲音都遠了一點，心裡卻很清楚。（學什麼都快得多）", end: "靜心茶的餘味散了，外頭的聲音又回來了。" },
];
