// 也可以打 (2027-01-01; owner 2026-12-31: 「當中應該會有打鬥。如果都係少」): below level 60 hardly a story had a fight in it. Where somebody stood in the way already, one may now also try it with him: one more way, never the only one, and to be tried again when lost.
// Each is laid over the errand as it was written (data/quests.ts and others), after its own choices, so that a tale begun before keeps its place.
import type { NpcDef } from "../npcs.js";
import type { QuestDef } from "../quests.js";

interface Also { quest: string; stage: number; do: string; text: string; lost: string; fight: string; to: number | string; clues?: number; /** An ending of its own. */ ends?: { id: string; done: string } }
export const ALSO: Also[] = [
  { quest: "chase-shisanlang", stage: 3, fight: "ad-guaizi", to: "=qi", do: "先把後窗頂死，再從前門進去，跟他們打",
    text: "你拿一根扁擔頂住後窗，才去踢前門。那個戴帽子的回頭找窗子，窗子推不開，他只好回過頭來對著你。打完了，你才聽見，米缸後面有人在數數，數得很小聲。一共七個孩子，從大到小排成一排，是十三郎叫他們排的。",
    lost: "你給推出門外，門「砰」的一聲關上了。裡面有個孩子大聲說：「他累了！再來一次！」" },
  { quest: "sgb-kaicang", stage: 1, fight: "ad-duyou", to: 2, do: "督郵的隨從來搶鑰匙了。擋在倉門口",
    text: "那隨從坐在地上，摸著腰：「我只是來拿鑰匙的！」倉夫撿起他掉下來的袋子，打開一看，是空的，很大。「拿鑰匙，」倉夫說，「帶這麼大的袋子？」隨從不說話了，爬起來走了。你把鑰匙收好，量糧的斗也帶上了。",
    lost: "隨從把你推開，伸手要拿鑰匙，倉夫一屁股坐在鑰匙上，抱著柱子，怎麼拉也不起來。隨從罵了一句，回去叫人了。你還有時間喘一口氣。" },
  { quest: "sgd-shui", stage: 0, fight: "ad-shaobing", to: "=da", do: "跟守溪的哨兵打一場", ends: { id: "da", done: "馬謖看見你肩膀上的傷，沒有先看水。「打下來的？」他問。你說，只打了一個，那個人也渴，他守著水，軍法不許他喝。馬謖把水分了，一個一個遞過去，遞到最後，站著沒有動。「他不許喝，」他說，「我是沒得喝。兩邊的書，都少了一頁。」" },
    text: "你贏了，可是沒有敲鑼的人，也沒有來追你的人。哨兵躺在溪邊，看著天。「快裝。」他說。你裝了兩袋水，想了想，捧了一捧，倒在他嘴裡。「軍法不許。」他說著，嚥了下去。",
    lost: "你趴在石頭上，嘴離水只有三寸。哨兵把你拖回山腳下：「不許喝。」他自己的嘴唇也是裂的，「我也不許。」" },
  { quest: "fsa-huojie", stage: 1, fight: "ad-guosheng", to: "=", do: "拉開繩子，跟他比一場",
    text: "繩子還沒有落地，你的拳頭就到了。郭盛一手拿著餅，一手拿著畫戟，打到後來，把餅咬在嘴裡。分出勝負的時候，餅還剩一口。「你是曹正叫來的！」他含含糊糊地說。你說是。他把那一口餅掰成兩半：「打完了，更餓。」",
    lost: "你躺在地上，郭盛一隻腳踩著繩頭，低頭看著你：「先吃飯，」他說，「吃飽了，再來騙我。」" },
  { quest: "shb-dan", stage: 1, fight: "ad-bingpi", to: "=san", do: "有個兵痞跟在你後面，伸手要搶。打發他",
    text: "兵痞坐在草裡，揉著手腕。「那麼多，」他說，「你一個人哪裡用得完。」你說，不是一個人。你把擔子挑到草棚前面，放下。十幾個傷兵都抬起頭來。兵痞看看他們，看看自己的兩隻手，兩條腿，過了一會兒，走過去，替他們劈柴去了。",
    lost: "兵痞把你推倒，抱起一個筐，走了三步，閃了腰，又放下了。「什麼東西，」他齜牙咧嘴，「這麼重！」筐還在那裡。" },
  { quest: "xya-haomao", stage: 0, fight: "ad-haomao", to: 1, do: "「來，跟我打一場。」",
    text: "牠一棒子打在你膝蓋上，兩下，跟打魔王的時候一樣。你真的有點疼。後來你把牠的小棒子接住了，牠吊在棒子上，晃來晃去，不肯放手，忽然咯咯地笑起來。「我輸了！」牠很高興，「大王也輸過的！」",
    lost: "你跌坐在地上，抱著膝蓋。小猴子跳到石頭上，舉著棒子，轉了一圈，到處找人看。一個人也沒有。牠又跳下來，蹲在你面前：「那你看見了沒有？」你說看見了。" },
  { quest: "fsa-suochao", stage: 0, fight: "ad-junhan", to: "=", clues: 2, do: "請軍漢當索超，你當楊志，打完第五十一回合",
    text: "軍漢的斧頭一上來就衝，衝到第三下，你忽然明白該怎麼退了：只退半步，等他收不住。你的槍尖到了他胸口，偏了一寸。不是打偏的，是你的手自己偏的。軍漢的斧頭也停在你耳邊，也偏了一寸。「哦，」他說。兩個人站在那裡，都不說話了。",
    lost: "斧頭停在你頭上。「不對不對，」軍漢急得直跺腳，「楊志不會這樣輸的！再來！我當年看得清清楚楚！」" },
  { quest: "smn-disifu", stage: 0, fight: "ad-louluo", to: "=", clues: 2, do: "找大堂裡的嘍囉，把四斧試一遍",
    text: "劈，剔，掏，三下都很靈。第四下，你想起那個背對著人的小人，轉過身，拔腿就跑。嘍囉愣了一下，追了出去，追過校場，追過馬廄，追到山門，抱著柱子喘：「不打了，不打了，算你贏！」你也抱著另一根柱子，忽然懂了，笑得直不起腰。",
    lost: "三斧使完，你站在那裡，等著第四斧自己出來。沒有出來。嘍囉把你摔在椅子前面，你正好看見第四個小人的兩條長腿。" },
  { quest: "fsa-wali", stage: 0, fight: "ad-kuibing", to: 1, do: "煙那邊有人在吵。過去，把搶鍋的潰兵趕開",
    text: "潰兵丟下鍋跑了，跑了幾步，又站住，回頭看那口鍋。「我三天沒有吃了。」他說。灶後面站起來一個老婆婆，手裡還拿著勺子。「吵什麼，」她說，「鍋都破了一半了。坐，都坐。」她擺出四副碗筷，想了想，又多拿了一副。",
    lost: "潰兵把你推倒在瓦礫上，抱著鍋要跑，鍋底的泥掉了，粥漏了一路。他站住了，看著地上，蹲下去，用手去捧。" },
  { quest: "wz-shouyuan", stage: 1, fight: "ad-yigen", to: 3, do: "跳上樹去攔他",
    text: "他拔了一根毛，吹一口氣，自己坐在樹枝上看，讓那根毛跟你打。那根毛變的小猴，打了三十幾招，給你摘了帽子，一下子變回一根毛，飄到你鼻子上，你打了個噴嚏。「好！」樹上的那個拍著手跳下來，「五百年，沒有人跟老孫的毛打得這樣認真！」",
    lost: "你掛在樹枝上，是那根毛把你掛上去的。毛臉的人湊過來看你：「疼不疼？」他把你摘下來，放在地上，拍拍灰，「再來，再來，老孫不急。」" },
  { quest: "mw-yuan", stage: 3, fight: "ad-shouye", to: "=tou", do: "守夜的醒了，提著棍子站起來。跟他打",
    text: "棍子掉在水裡，噗通一聲。守夜的坐在船板上，船艙裡有人翻了個身，問是什麼。守夜的看看你，看看籠子，籠子裡有兩隻眼睛，亮亮的。「魚。」他說。艙裡的人又睡了。你把繩結解開，牠一把抱住你的脖子，抱得好緊。走到城邊，黑暗裡有一個影子等著，兩個影子變成了一個。",
    lost: "你掉在水裡，爬上石階，冷得發抖。守夜的沒有喊人，他坐回桅桿下面，對著籠子說：「你別叫了。再叫，他又要來了。」" },
  { quest: "ep-ju", stage: 1, fight: "ad-chaiyi", to: 2, do: "有個差役跟在他後面。先把那條尾巴打發了",
    text: "差役的刀落在草裡。「我只是看見一個扛鐵鍬的，」他說，「告示上說，知道的來報，有賞。」你把那張告示上的名字唸給他聽。他聽著，把帽子摘了下來，又戴回去，戴得很正。「我沒有看見誰扛鐵鍬。」他說。扛鐵鍬的漢子站在牆邊，臉色發白，過了一會兒，對你說：「走罷，我帶你去。」",
    lost: "差役把你按在牆上：「那個扛鐵鍬的呢？」巷子裡已經沒有人了。他罵了一聲，往另一頭追去。過了一會兒，那漢子從柴堆後面探出頭來，朝你招手。" },
  { quest: "sgd-youding", stage: 0, fight: "ad-wushi", to: 1, do: "在第一個武士面前站住：「你先來。」",
    text: "刀架在刀上，離你的眉毛只有一寸。你把它推了回去。武士退了半步，踩到後面那個人的腳，那個人「哎喲」一聲，兩排刀都歪了。你這才看清楚他們的臉：左邊第三個在流汗，右邊第五個，大概才十六歲，正在忍著笑。看清楚了，刀就只是刀了。",
    lost: "你跌坐在兩排刀中間。武士把刀收了，伸手拉你起來，小聲說：「當年那一位，也跌過一跤的。只是他爬起來的時候，先撣了撣衣服。」" },
  { quest: "xya-bianshu", stage: 0, fight: "ad-baigu", to: 1, do: "樹下一副白骨站了起來，要你別動那張紙。跟它打",
    text: "骨頭散了一地，很輕，像一把筷子。頭骨滾到你腳邊，嘴一開一合：「那張紙，是為了我寫的。」它說，「三回，他都認出是我。他師父不信他。」風來了，那片紙自己鬆開，轉了幾個圈，先落在頭骨上，像替它蓋了一塊白布，才又飄起來，落在你手裡。",
    lost: "骨頭的手冷冰冰的，把你推開了。它又坐回樹底下，抬頭看著那片紙。「我不吃你，」它說，「我只是想再看一會兒。」" },
  { quest: "sgc-jinnang", stage: 1, fight: "ad-wujiang", to: 2, do: "寫：跟帶頭的比一場，贏了就讓路",
    text: "帶頭的將領把刀插在地上，認輸認得很快，快得有點奇怪。「我看著她長大的。」他小聲跟你說，眼睛看著車簾，「輸給你，回去，都督問起來，我好說話。」他大聲喊：「打不過！讓路！」另外三個人，喊得比他還大聲。",
    lost: "你倒在車輪旁邊。車簾動了一下，裡面的人說：「陳叔叔，你從前跟我比劍，不是都讓我的嗎？」帶頭的將領臉紅了，把刀垂下來：「再來，再來。」" },
  { quest: "choice-banqiao", stage: 2, fight: "ad-muren", to: "=fang", do: "去開後院的門。小木人從箱子裡跳出來，攔著你：跟它打",
    text: "木人只有六七寸高，踢在腳踝上，疼得要命。你追著它繞了三圈，踩翻了蕎麥，撞倒了水缸，最後拿飯碗把它扣住了。碗裡咚咚咚地響。你拔了門閂，驢子們一頭一頭走了出去，最後那一頭，經過的時候，輕輕把飯碗踩住了。",
    lost: "你抱著腳踝跳到院子裡。木人扛起它的小鋤頭，走回箱子裡，還把蓋子自己蓋上了。箱子裡傳出一聲很小很小的：哼。" },
];
/** 棄家贖友: the robbers of the road were there already, and were beaten in one line. */
const WAS: { quest: string; stage: number; choice: number; fight: string; lost: string }[] = [
  { quest: "escort-baoan", stage: 1, choice: 0, fight: "ad-jiejing", lost: "你倒在地上，那把刀就在你鼻子前面。孩子還閉著眼睛在數，數到三十，漏了一個，又從二十九數起。領頭的聽著，把刀收了回去：「起來，再打過。別讓他數完了，看見你躺著。」" },
];
/** An errand with its bouts laid over it. */
export function alsoBout(q: QuestDef): QuestDef {
  const more = ALSO.filter((x) => x.quest === q.id), was = WAS.filter((x) => x.quest === q.id); if ((!more.length && !was.length) || !("tale" in q.goal)) return q;
  const stages = q.goal.tale.stages.map((s, i) => ({ ...s, choices: [...s.choices.map((c, n) => { const w = was.find((x) => x.stage === i && x.choice === n); return w ? { ...c, skill: undefined, fight: w.fight, lost: w.lost } : c; }),
    ...more.filter((x) => x.stage === i).map(({ do: what, text, lost, fight, to, clues }) => ({ do: what, text, lost, fight, to, ...(clues ? { clues } : {}) }))] }));
  const ends = more.flatMap((x) => (x.ends ? [[x.ends.id, { done: x.ends.done }] as const] : []));
  return { ...q, goal: { ...q.goal, tale: { ...q.goal.tale, stages } }, ...(ends.length ? { endings: { ...q.endings, ...Object.fromEntries(ends) } } : {}) } as QuestDef;
}
const foe = (id: string, name: string, room: string, desc: string, greet: string, exp: number, qi: number, lv: number, arm = "unarmed", weapon?: { name: string; damage: number }): NpcDef =>
  ({ id, name, ids: [id], gender: "male", tags: ["攔路的"], desc, home: { room }, greet, ask: {}, skills: { [arm]: lv + 3, dodge: lv, parry: lv, force: lv }, attrs: { str: 20, dex: 20, con: 20 }, ...(weapon ? { weapon: { ...weapon, kind: arm } } : {}), qi, exp, tale: true }) as NpcDef;
export const ALSO_FOES: NpcDef[] = [
  foe("ad-guaizi", "戴帽子的拐子", "bj_xiangguo", "帽子上別著一根針，穿著綵線，他自己不知道。", "「看什麼看！」", 600, 260, 17),
  foe("ad-jiejing", "領頭的劫匪", "nz_path", "他的刀很舊，刀柄上纏著小孩子衣服撕下來的布。", "「留下買路錢！」", 600, 260, 17, "blade", { name: "舊刀", damage: 6 }),
  foe("ad-muren", "六七寸高的木人", "bj_gate_w2", "它扛著一把小鋤頭，一臉認真。", "它跺了跺腳。", 600, 260, 17),
  foe("ad-haomao", "金黃色的小猴", "hg_path", "比別的小猴都瘦，風一吹，好像會飄起來。", "「我會打！」", 300, 220, 16, "staff", { name: "小棒子", damage: 5 }),
  foe("ad-duyou", "督郵的隨從", "axn_gu", "腰上掛著一個很大的空袋子。", "「鑰匙拿來！」", 919, 630, 32),
  foe("ad-guosheng", "咬著餅的郭盛", "qz_ground", "一手拿著畫戟，一手拿著半塊餅。", "「又是曹正！」", 977, 660, 34, "spear", { name: "方天畫戟", damage: 8 }),
  foe("ad-junhan", "當索超的軍漢", "dm_jiaochang", "他把袖子捲到肩膀上，瞪圓了眼睛，學得很像。", "「急先鋒來了！」", 1_207, 700, 36, "blade", { name: "大斧", damage: 9 }),
  foe("ad-louluo", "大堂上的嘍囉", "wgz_tang", "他跑得很快，可惜從來沒有想過要跑。", "「試什麼？」", 1_207, 700, 36),
  foe("ad-kuibing", "搶鍋的潰兵", "qz_path", "盔歪了，甲少了一半，眼睛盯著鍋。", "「別過來！」", 2_875, 1_020, 49, "blade", { name: "缺口的刀", damage: 12 }),
  foe("ad-wushi", "執刀的武士", "cs_fu", "鼎裡的油光照在他臉上，一跳一跳的。", "「喝！」", 3_449, 1_080, 53, "blade", { name: "長刀", damage: 13 }),
  foe("ad-wujiang", "攔路的東吳將領", "cs_out", "鬍子花白，一直往車簾那邊看。", "「都督有令！」", 3_449, 1_080, 53, "blade", { name: "環首刀", damage: 13 }),
  foe("ad-shaobing", "守溪的魏兵", "jt_camp", "嘴唇裂了，背對著溪水站著。", "「不許喝！」", 4_024, 1_140, 56, "spear", { name: "長矛", damage: 13 }),
  foe("ad-bingpi", "跟來的兵痞", "fl_camp", "兩隻手都好好的，不知道該拿來做什麼。", "「見者有份！」", 4_024, 1_140, 56),
  foe("ad-baigu", "站起來的白骨", "bh_ridge", "風一吹，肋骨之間嗚嗚地響。", "「別動那張紙。」", 4_024, 1_140, 56),
  foe("ad-shouye", "守夜的船夫", "bdc_path", "他沒有睡好，三天了，誰也沒有睡好。", "「誰？」", 10_925, 1_660, 75, "staff", { name: "船篙", damage: 18 }),
  foe("ad-yigen", "一根毛變的小猴", "wz_orchard", "跟樹上那個長得一模一樣，只是小一號，戴著一頂小帽子。", "牠對你做了個鬼臉。", 11_500, 1_720, 77, "staff", { name: "小金棍", damage: 18 }),
  foe("ad-chaiyi", "大理寺的差役", "fbt_path", "帽子有點歪，手按在刀上。", "「那個扛鐵鍬的呢？」", 13_799, 1_840, 82, "blade", { name: "腰刀", damage: 19 }),
];
