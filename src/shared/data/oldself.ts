// 從前的你 (owner 2026-12-31: 「劇情都係得個睇」, 「主劇情上做多d，唔好咁直接就過」, 「話本結合會唔會好d」): whoever dies at the end of a dream answers one who has done something there. For a passer-by there is
// the other way: past the man he himself used to be, who stands before the dying and sees no use in asking. What he says changes with how many one has asked, and in the end he steps aside.
import type { NpcDef } from "../npcs.js";
export const OLD_SELF = "從前的你";
/** So many asked, and he stands in the way no longer. */
export const OLD_SELF_YIELDS = 30;
/** How strong he is, for one's own 經驗 or, where one's arts lag behind it, for the level they are at. */
export const OLD_SELF_EXP = 0.85, OLD_SELF_QI = 1.7, OLD_SELF_ART = 1.18;
export const OLD_SELF_LEAST = 300;
export interface OldSelf { under: number; stands: string; won: string; lost: string }
export const OLD_SELVES: OldSelf[] = [
  { under: 3, stands: "你要走過去，有個人站在中間。他背對著將死的人，像是沒有看見。他的臉，是你從前的臉。「打完了，還不走？」他說，「問他們做什麼，又不能讓你贏。」",
    won: "他往後退了一步，看看自己的手，好像不明白。「你比我慢，」他說，「你怎麼會贏？」他還是沒有回頭去看地上的人。你走過去了。",
    lost: "「你看，」他收了手，「問這種話的人，手都是軟的。」他轉過身，打了一個呵欠。" },
  { under: 10, stands: "又是他，站在同一個地方。「又來問？」從前的你說，「上回那個人答了什麼？」你告訴他。他想了想，搖搖頭：「聽不懂。拿招來。」",
    won: "他坐在地上，頭一次往背後看了一眼。「他叫什麼名字？」他問。你說了。他唸了一遍，唸錯了一個字。",
    lost: "他把你打退了，卻沒有走開。「你回去想想，」他說，「想好了再來跟我說，為什麼要問。」" },
  { under: 20, stands: "從前的你已經在那裡了，這一次，他蹲在將死的人旁邊，聽見你的腳步聲，趕快站了起來。「我沒有在看。」他說，擺開了架勢。",
    won: "他沒有再問你為什麼會贏。「我從前打過這樣的人，」他說，「打過很多。我連他們有沒有站起來，都不知道。」他讓開了。",
    lost: "他贏了，可是臉上沒有高興的樣子。「你別倒啊，」他說，「你倒了，誰來問？」" },
  { under: OLD_SELF_YIELDS, stands: "從前的你站在那裡，手垂著。「我有時候想，」他說，「那天在雲臺峰上，要是我也問過這麼多人，就不會掉下來了。」他抬起手，「可是我只會這個。來罷。」",
    won: "「再下一次，」他坐在你旁邊，喘著氣，「你不用打了，叫我一聲就好。」他頓了頓，「我也想聽聽他怎麼說。」",
    lost: "「再來，」他把你拉起來，這是他頭一次伸手拉人，拉得很笨，「我等你。」" },
];
/** Said when he no longer stands in the way. */
export const OLD_SELF_ASIDE = "從前的你也來了。他沒有攔你，在旁邊坐下來，把兵器放在地上，等著聽。";
export const OLD_SELF_FOLK: NpcDef[] = [1, 2, 3, 4, 5, 6].map((i) => ({ id: `jiuwo-${i}`, name: OLD_SELF, ids: [`jiuwo-${i}`], gender: "male", tags: ["夢中人"], desc: "他的臉，是你從前的臉。他看著你的手，不看你的眼睛。", home: { room: "gate_n" }, greet: "他沒有說話。", ask: {}, skills: { unarmed: 10, dodge: 10, parry: 10, force: 10 }, exp: 1_000, tale: true }) as NpcDef);
