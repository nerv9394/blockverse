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

/** The form of a weapon within its kind (owner 2026-12-28: 「請細查武器，青龍刀是長柄刀」): a 刀 may stand on a long pole, a 鞭 be a rod of iron. What is not named here has the plain form of its kind. */
export type Make = "glaive" | "sanjian" | "short" | "axe" | "rod" | "hook" | "trident" | "rake" | "halberd" | "sickle" | "snake" | "ringed" | "crescent" | "banner" | "whisk" | "lasso" | "spikes" | "mace" | "melon" | "pestle" | "sling" | "stones" | "sleeve" | "flame";
export const MAKES: [RegExp, Make][] = [
  [/三尖兩刃/, "sanjian"], [/偃月|大刀|大桿刀|大滾刀|搜山刀|象鼻刀|朴刀/, "glaive"], [/匕首|尖刀|魚腸|囊中|短劍/, "short"], [/斧/, "axe"], [/鐧|鋼鞭|雙鞭|鐵尺/, "rod"], [/吳鉤/, "hook"],
  [/火尖/, "flame"], [/叉/, "trident"], [/鈀/, "rake"], [/戟/, "halberd"], [/鉤鐮/, "sickle"], [/蛇矛/, "snake"], [/錫杖/, "ringed"], [/禪杖/, "crescent"], [/旄|幡/, "banner"], [/麈尾|拂塵/, "whisk"], [/套索/, "lasso"],
  [/狼牙/, "spikes"], [/骨朵/, "mace"], [/瓜錘/, "melon"], [/玉杵/, "pestle"], [/彈弓/, "sling"], [/飛石|卵石/, "stones"], [/袖箭/, "sleeve"],
];
export const makeOf = (name: string): Make | undefined => MAKES.find(([re]) => re.test(name))?.[1];
/** One for each hand. */
export const twinned = (name: string): boolean => /雙(?:劍|刀|槍|鞭)|板斧/.test(name);
