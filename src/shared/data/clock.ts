// The twelve 時辰, in order from 子 (23:00–01:00). `news` is announced when it begins; `sky` is added to
// room descriptions while it lasts.
import type { ShichenDef } from "../time.js";

const NIGHT_SKY = "現在是晚上，四周黑沉沉的。";

export const SHICHEN: ShichenDef[] = [
  { id: "zi", name: "子", night: true, sky: NIGHT_SKY, news: "遠處傳來更鼓聲，已經是子時，夜深人靜。" },
  { id: "chou", name: "丑", night: true, sky: NIGHT_SKY },
  { id: "yin", name: "寅", night: true, sky: NIGHT_SKY },
  { id: "mao", name: "卯", night: false, sky: "天色濛濛亮。", news: "天邊泛起魚肚白，雞啼聲此起彼落，天快亮了。" },
  { id: "chen", name: "辰", night: false, news: "太陽升起，街上的人漸漸多起來。" },
  { id: "si", name: "巳", night: false },
  { id: "wu", name: "午", night: false, news: "太陽升到正中，已經是午時。" },
  { id: "wei", name: "未", night: false },
  { id: "shen", name: "申", night: false },
  { id: "you", name: "酉", night: false, sky: "天色漸暗。", news: "夕陽西沉，天邊一片紅霞。" },
  { id: "xu", name: "戌", night: true, sky: NIGHT_SKY, news: "天色全黑，家家戶戶點起油燈。" },
  { id: "hai", name: "亥", night: true, sky: NIGHT_SKY },
];
