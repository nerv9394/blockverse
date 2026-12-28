// What is seen of a thing besides its shape (owner 2026-12-28: 「不同裝備有不同特效」). For the picture only: no rule reads it, and what a thing does stands in its own record. Whoever has no line here
// but wounds in some way of his own (`leaves`) shows that instead (client/soul.ts `fxOf`).
export type Fx =
  // on a weapon
  | "fire" | "ice" | "thunder" | "dragon" | "snake" | "swords" | "blood" | "water" | "wind" | "quake" | "silk" | "gold"
  // worn: a cloak, a halo, fur, wickerwork, a mirror that flashes as one blocks
  | "cloak" | "halo" | "fur" | "weave" | "mirror";
export const LOOKS: Record<string, Fx> = {
  zhuxianjian: "swords",
  huxinjing: "mirror", kaishuixi: "ice", buhuaxue: "ice", kongqueling: "gold", taofu: "fire", xionghuang: "gold",
  huangjinjia: "gold", changbanpao: "cloak", zhuangyuanpao: "cloak", daopao: "cloak", jialan: "halo", huohuanshan: "fire", tengjia: "weave", mianpao: "cloak",
  mafujia: "fur", hupijia: "fur", hupi: "fur", weimaojia: "fur", boyipi: "fur",
};
/** The same by what it is called in the originals' own tongue, for things whose record name says it. */
export const LOOKS_BY_NAME: [RegExp, Fx][] = [
  [/誅仙/, "swords"], [/太阿|龍泉|青龍|偃月|蛟/, "dragon"], [/干將|火尖/, "fire"], [/莫邪|湛盧|雪花|瀝泉|銀/, "ice"], [/蛇矛|蛇/, "snake"], [/八稜|擊石|霹靂|雷/, "thunder"],
  [/青鋒|白旄|麈尾|涯角|鵲畫/, "wind"], [/方天|鎏金|寶雕|彤弓|九環|楊家/, "gold"], [/鑌鐵棍|禪杖|銅瓜/, "quake"], [/蛛絲|套索/, "silk"], [/金箍|Golden-Banded/, "gold"],
];
