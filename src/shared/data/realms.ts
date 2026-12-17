// 修士 realms (劍仙篇): 煉氣 → 築基 → 金丹 → 元嬰 → 化神 → 渡劫 → 飛升, each but the last in 初期 / 中期 / 後期 / 大圓滿.
// A 修士 starts at the first; `breakthrough` (突破) climbs one step when 最大真元 (maxNeili) reaches `need`, taking a
// `pill` if one is named, and from 元嬰 up surviving a 天劫 (`tribulation`: it may fail). `bonus` is added to 精、氣、神
// 最大值 on reaching the step. From 金丹 on (`aloof`) a 修士 stands apart from the mortal world: no more 功名, posts or troops.
export interface RealmDef {
  id: string;
  name: string;
  need: number;
  pill?: string;
  tribulation?: boolean;
  bonus: number;
  /** 不問凡事: from here on a 修士 no longer takes up mortal affairs (quests with `mortal`, raising troops). */
  aloof?: boolean;
}

const MAJOR: [string, string, number, number, string?, boolean?][] = [
  // id, name, 最大真元 at 初期, step to the next sub-stage, pill to enter, 天劫 to enter
  ["lianqi", "煉氣", 0, 150],
  ["zhuji", "築基", 800, 300, "zhujidan"],
  ["jindan", "金丹", 2_000, 600, "ningyuandan"],
  // 2026-12-17 (owner: 「去到後期慢好正常，但應該係次方級，最後兩段佔大部份時間」): the 氣 each major realm takes to press grows
  // about 4.5 times a step (a point costs 3 + 真元/50), so with pools growing by √經驗 each realm takes ~3 times the one
  // before and 化神 + 渡劫 are most of the road
  ["yuanying", "元嬰", 4_400, 1_300, undefined, true],
  ["huashen", "化神", 9_500, 2_600, undefined, true],
  ["dujie", "渡劫", 20_000, 5_800, undefined, true],
];
const SUB = ["初期", "中期", "後期", "大圓滿"];

export const REALMS: RealmDef[] = [
  ...MAJOR.flatMap(([id, name, base, step, pill, trib], i) => SUB.map((s, j): RealmDef => ({
    id: `${id}-${j}`, name: `${name}${s}`, need: base + step * j, bonus: 10 * (i + 1),
    ...(j === 0 && pill ? { pill } : {}), ...(j === 0 && trib ? { tribulation: true } : {}), ...(i >= 2 ? { aloof: true } : {}),
  }))),
  { id: "feisheng", name: "飛升", need: 43_000, tribulation: true, bonus: 200, aloof: true },
];
