// 正邪 (owner 2026-12-13: not only 正派 quests; villains and opposed sides too; and "正反只是修行方式，沒有絕對":
// 正 and 邪 are two ways of the same road, not good and evil, so names stay neutral and each side has its own friends,
// foes and teachers). `Martial.virtue`: above 0 leans 正, below leans 邪. Quests move it (`reward.virtue`), and so do killings: the dead one's `NpcDef.karma`, else the first of
// its tags found here. People notice (reactions with `virtueMin` / `virtueMax`), some masters refuse
// (`Apprenticeship.virtue`), and some errands are only for one side (`QuestDef.virtue`).
export interface VirtueRank {
  /** Lowest virtue that earns the name (the list runs from high to low; the last has none). */
  min?: number;
  name: string;
}

export const VIRTUE_RANKS: VirtueRank[] = [
  { min: 500, name: "正道領袖" },
  { min: 150, name: "名門正派" },
  { min: 30, name: "行俠仗義" },
  { min: -30, name: "不正不邪" },
  { min: -150, name: "亦正亦邪" },
  { min: -500, name: "邪道梟雄" },
  { name: "魔道巨擘" },
];

/** Virtue gained by killing one with this tag (the first tag listed here counts). */
export const TAG_KARMA: Record<string, number> = {
  "師父": -20, "俠客": -15, "鎮民": -10, "村民": -10, "商人": -10, "武師": -10,
  "惡霸": 8, "賊": 4, "妖怪": 5,
};
