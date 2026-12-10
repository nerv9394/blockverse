// Non-player characters of 青石鎮 (江湖篇). Data only; Game.apply runs them.
// Heroes come from the public-domain originals 《三俠五義》 and Tang 傳奇 (《虬髯客傳》, 《聶隱娘》,
// 《紅線》, 《崑崙奴》); every line here is written for this game. Town folk are original.
import type { AttrId } from "./character.js";

/** What a master asks of someone who wants to 拜師. */
export interface Apprenticeship {
  /** Name of the line, shown in score, e.g. 南俠門下. */
  family: string;
  needAttr?: { attr: AttrId; min: number; refuse: string };
  needExp?: { min: number; refuse: string };
  accept: string;
}

export interface NpcDef {
  id: string;
  name: string;
  /** Shown before the name, like 「南俠」展昭. */
  title?: string;
  /** English words that also pick this NPC in commands (XKX habit), e.g. "kill xiao er". */
  ids: string[];
  gender: "male" | "female";
  /** What `look` shows. */
  desc: string;
  /** Where it stands: a town building, by tile id. */
  home: { tile: string };
  /** Seen by a player who walks in. Starting with 「 means speech, otherwise an action. */
  greet?: string;
  /** Idle lines, one now and then when someone is there. */
  chat?: string[];
  /** Topics for `ask <npc> about <topic>`. A key may list several words, split by |. */
  ask: Record<string, string>;
  /** Martial skills (id -> level): how it fights and how far it can teach. */
  skills?: Record<string, number>;
  enabled?: Record<string, string>;
  exp?: number;
  /** Takes disciples, who may learn every skill it has. */
  master?: Apprenticeship;
  /** Teaches its basic skills to anyone, no 拜師 needed (王教頭). */
  teachesAnyone?: boolean;
}

/** Topic words every NPC understands, before its own. */
const COMMON_ASK: Record<string, (n: NpcDef) => string> = {
  "name|名字|你係邊個|你是誰": (n) => `「在下${n.name}${n.title ? `，江湖朋友叫我一聲${n.title}` : ""}。」`,
  "here|呢度|這裡|青石鎮": () => "「呢度係青石鎮，地方細，但南來北往嘅人都要經過。」",
};

export const NPCS: NpcDef[] = [
  {
    id: "xiaoer", name: "店小二", ids: ["xiao er", "xiaoer", "waiter"], gender: "male",
    desc: "一個廿幾歲嘅後生，膊頭搭住條白毛巾，手腳勤快，對住邊個都笑口噬噬。",
    home: { tile: "inn" },
    greet: "「客官，裡邊請！住店定食嘢呀？」",
    chat: ["「嚟喇嚟喇！」店小二一路應一路捧住托盤走過。", "店小二用毛巾抹抹枱，偷偷望咗窗邊嗰位藍衫客人一眼。"],
    ask: {
      "展昭|南俠|藍衫客": "「窗邊嗰位展爺？佢住咗幾日喇，日日都坐喺度抹佢把劍，出手又闊綽，係好人嚟㗎。」",
      "消息|rumors|news": "「呢排鎮上多咗好多江湖人物，連北俠都喺城隍廟借宿，你話奇唔奇？」",
      "住店|食嘢": "「客官稍等，掌櫃話小店廚房仲執緊，過多排先開。」",
    },
  },
  {
    id: "qianzhanggui", name: "錢掌櫃", ids: ["qian zhanggui", "zhanggui", "banker"], gender: "male",
    desc: "一個瘦削嘅中年人，戴住副圓眼鏡，一手撥算盤，一手按住賬簿，眼角不時瞄住門口。",
    home: { tile: "bank" },
    greet: "「客官係存錢定取錢？通寶錢莊童叟無欺。」",
    chat: ["錢掌櫃噼哩啪啦咁撥算盤，口中唸唸有詞。"],
    ask: {
      "錢莊|存錢|取錢": "「銀兩放喺身上，萬一俾人打劫或者有咩三長兩短就冇晒；存喺小號就穩陣得多。」",
      "消息|rumors|news": "「聽講開封府有三樣寶物失咗，查咗成個月都未有下落。」",
    },
  },
  {
    id: "yanglaoban", name: "楊老闆", ids: ["yang laoban", "laoban", "shopkeeper"], gender: "male",
    desc: "雜貨鋪老闆，胖胖地，笑起上嚟兩隻眼瞇埋一條線。",
    home: { tile: "store" },
    greet: "「隨便睇吓，隨便睇吓！」",
    chat: ["楊老闆將貨架上嘅繩索重新捲好。"],
    ask: {
      "消息|rumors|news": "「早幾日有個好似猴子咁嘅白耳怪獸喺北門外出沒，識企起身行路，你出城要小心。」",
      "木頭|石頭|鐵": "「你喺城外掘到嘅材料，小店都收㗎。」",
    },
  },
  {
    id: "zhangtiejiang", name: "張鐵匠", ids: ["zhang tiejiang", "tiejiang", "smith"], gender: "male",
    desc: "一條赤膊大漢，手臂粗過人哋條腳，成身都係爐灰同汗水。",
    home: { tile: "smithy" },
    greet: "張鐵匠停低手上個鎚，向你點一點頭。",
    chat: ["叮！叮！叮！張鐵匠一鎚一鎚咁打緊一把刀胚。"],
    ask: {
      "兵器|刀|劍": "「好兵器要好鐵。你帶鐵嚟，我打得出鐵劍鋼刀；想要七寶刀咁嘅神兵，就要睇緣份喇。」",
      "七寶刀": "「聽講北俠歐陽春把七寶刀削鐵如泥，我打咗一世鐵都未見過。」",
    },
  },
  {
    id: "wangjiaotou", name: "王教頭", ids: ["wang jiaotou", "jiaotou", "trainer"], gender: "male",
    desc: "武館嘅教頭，五十出頭，一身短打，雙目有神，雙手滿佈老繭。",
    home: { tile: "wuguan" },
    greet: "「年輕人，想學功夫就要肯捱！」",
    chat: ["「腰馬合一！」王教頭大聲喝住一個扎馬扎到腳震嘅後生。", "王教頭隨手一推，個木人樁轉咗幾個圈。"],
    ask: {
      "學武|功夫|拜師": "「我呢度教基本功夫，唔使拜師，有潛能就學得：learn 王教頭 基本拳腳。真正嘅上乘武功，就要搵高人拜師喇。」",
      "高人|師父": "「客店嗰位南俠、城隍廟嗰位北俠，同埋茶館角落嗰個赤鬚大漢，都係一等一嘅高手。」",
      "潛能|經驗": "「潛能要靠打鬥歷練得返嚟；經驗唔夠，武功練到某個地步就再上唔去。」",
    },
    skills: { unarmed: 30, sword: 30, blade: 30, parry: 30, dodge: 30, force: 30 },
    exp: 20_000,
    teachesAnyone: true,
  },
  {
    id: "shuoshu", name: "說書先生", ids: ["shuoshu", "storyteller"], gender: "male",
    desc: "一位穿長衫嘅老先生，手執摺扇同醒木，講到興起就成個企起身。",
    home: { tile: "teahouse" },
    greet: "說書先生摺扇一揮：「新來嘅客官請坐！今日講三俠五義，下回講唐朝傳奇。」",
    chat: [
      "醒木一拍！說書先生：「話說錦毛鼠白玉堂夜入開封府，盜走三寶，留低一張字條……」",
      "說書先生：「各位，聶隱娘十歲俾神尼帶走，五年之後返嚟，已經可以白日刺人，人不能見！」",
      "說書先生：「紅線一夜來回七百里，喺田承嗣床頭攞走個金盒，你話犀唔犀利？」",
      "說書先生：「崑崙奴磨勒背住崔生，一躍就過咗十幾重高牆！」",
    ],
    ask: {
      "三俠五義|故事|講古": "「三俠就係南俠展昭、北俠歐陽春，同埋茉花村丁兆蘭、丁兆蕙兩兄弟嘅雙俠；五義就係陷空島五鼠。你想聽邊段？」",
      "五鼠|陷空島": "「陷空島盧家莊有五位結義兄弟：鑽天鼠盧方、徹地鼠韓彰、穿山鼠徐慶、翻江鼠蔣平，同埋年紀最細、本事最大嘅錦毛鼠白玉堂。」",
      "御貓": "「南俠展昭喺耀武樓獻藝，皇上見佢身手輕快似貓，就封咗佢做『御貓』。陷空島五鼠一聽就唔服氣：貓捉老鼠，咁仲得了？」",
      "白玉堂|錦毛鼠": "「白玉堂少年英俊，心高氣傲，唔服『御貓』呢個名，夜入開封府盜走三寶，留低字條叫展昭親自去陷空島攞返。」",
      "展昭|南俠": "「展昭字熊飛，常州人氏，一把巨闕劍，行俠仗義，後來做咗開封府嘅護衛。」",
      "北俠|歐陽春|紫髯伯": "「北俠歐陽春，一把紫色長鬚，人稱紫髯伯，手上七寶刀削鐵如泥，最肯扶弱鋤強。」",
      "雙俠|丁兆蘭|丁兆蕙|茉花村": "「松江府茉花村丁家兩兄弟，丁兆蘭、丁兆蕙，人稱雙俠，同陷空島五鼠係隔水相望嘅鄰居。」",
      "包公|包大人|開封府": "「開封府包大人鐵面無私，有公孫先生出謀劃策，王朝、馬漢、張龍、趙虎四位校尉聽差，仲有南俠展昭護衛。」",
      "聶隱娘|隱娘": "「唐朝魏博大將聶鋒有個女叫隱娘，十歲俾一個尼姑偷走，學劍五年，返嚟已經識飛簷走壁，用一把羊角匕首取人首級。」",
      "紅線": "「潞州節度使薛嵩有個婢女叫紅線，一夜之間來回七百里，喺魏博節度使田承嗣床頭偷走個金盒，嚇到田承嗣唔敢再打潞州主意。」",
      "崑崙奴|磨勒": "「崔生有個老奴叫磨勒，人稱崑崙奴。佢打死咗一品官府上嘅猛犬，背住崔生同紅綃姑娘飛越十幾重高牆。」",
      "虬髯客|赤鬚大漢": "「隋朝末年，李靖同紅拂喺靈石旅舍遇到一個赤鬚大漢，就係虬髯客。佢本來有心爭天下，見過太原李公子之後，知道真命天子已出，就將成副家財送咗俾李靖，自己去咗海外。」說書先生講完，偷偷望咗角落一眼。",
    },
  },
  {
    id: "zhanzhao", name: "展昭", title: "南俠", ids: ["zhan zhao", "zhanzhao", "zhan"], gender: "male",
    desc: "一位二十出頭嘅年輕俠客，劍眉星目，身穿藍衫，腰間掛住一把古樸嘅寶劍，坐喺度好似一隻收埋爪嘅貓。",
    home: { tile: "inn" },
    greet: "展昭抬頭望咗你一眼，向你拱一拱手。",
    chat: ["展昭用一塊軟布輕輕抹拭手上嘅寶劍。", "展昭望住窗外，自言自語：「陷空島……遲早要走一趟。」"],
    ask: {
      "巨闕|劍|寶劍": "「呢把係巨闕劍，跟咗我好多年，從來未出過錯。」",
      "御貓": "展昭苦笑：「『御貓』只係皇上一句戲言，點知惹到陷空島幾位義士唔開心。」",
      "白玉堂|錦毛鼠|五鼠": "「白五爺武藝高強，只係性子傲咗啲。開封府三寶俾佢攞走咗，我遲早要去陷空島一趟。」",
      "包大人|包公|開封府": "「包大人為民請命，展某甘願追隨左右。」",
      "南俠": "「江湖朋友抬舉，叫我一聲南俠。」",
      "拜師|學劍": "「學劍先學膽。你有膽識，展某就收你。」",
    },
    skills: { sword: 120, nanxiajian: 150, dodge: 120, yanzifei: 160, parry: 120, force: 80, unarmed: 60 },
    enabled: { sword: "nanxiajian", parry: "nanxiajian", dodge: "yanzifei" },
    exp: 800_000,
    master: {
      family: "南俠門下",
      needAttr: { attr: "cor", min: 15, refuse: "展昭搖搖頭：「學劍先學膽，你膽識未夠，練我嘅劍法反而害咗你。」" },
      accept: "展昭扶你起身：「好！由今日起你就係展某嘅弟子，記住劍係用嚟護人，唔係用嚟逞強。」",
    },
  },
  {
    id: "ouyangchun", name: "歐陽春", title: "北俠", ids: ["ouyang chun", "ouyangchun", "ouyang"], gender: "male",
    desc: "一位四十幾歲嘅大漢，一把紫色長鬚垂喺胸前，背住一口刀，坐喺蒲團上面，神態從容。",
    home: { tile: "temple" },
    greet: "歐陽春捋一捋紫鬚，微微一笑。",
    chat: ["歐陽春閉目養神，呼吸悠長，幾乎聽唔到聲。", "歐陽春將背上把刀解落嚟，抹一抹，又揹返上去。"],
    ask: {
      "七寶刀|刀": "「呢口刀刀柄鑲咗七粒寶石，所以叫七寶刀，削鐵如泥。刀係好刀，最緊要係用嚟做啱嘅事。」",
      "紫髯伯|鬍鬚": "「哈哈，人哋見我啲鬍鬚帶紫色，就咁叫我囉。」",
      "智化|黑妖狐": "「黑妖狐智化係我好兄弟，足智多謀，就係太鍾意作弄人。」",
      "艾虎|小俠": "「艾虎呢個細路好有俠氣，將來一定有出息。」",
      "展昭|南俠": "「南俠展熊飛，好人物，好身手。」",
      "北俠": "「虛名而已，唔好再提。」",
      "拜師|學刀": "「想跟我學？先去江湖行走吓，見過啲世面先再嚟搵我。」",
    },
    skills: { blade: 130, qibaodao: 160, force: 140, beixiaxinfa: 170, parry: 130, dodge: 100, unarmed: 80 },
    enabled: { blade: "qibaodao", parry: "qibaodao", force: "beixiaxinfa" },
    exp: 1_000_000,
    master: {
      family: "北俠門下",
      needExp: { min: 100, refuse: "歐陽春微微一笑：「你未曾見過血，先去城外歷練吓，經驗夠一百再嚟搵我。」" },
      accept: "歐陽春點點頭：「好，你肯吃苦，就跟住我啦。內功係根本，日日都要打坐。」",
    },
  },
  {
    id: "qiuranke", name: "虬髯客", ids: ["qiuran ke", "qiuranke", "qiuran"], gender: "male",
    desc: "一個中等身材嘅大漢，滿面赤色捲鬚好似虬龍，坐喺角落自斟自飲，腳邊放住一個皮囊。",
    home: { tile: "teahouse" },
    greet: "虬髯客斜眼望咗你一眼，又繼續飲佢嘅酒。",
    chat: ["虬髯客仰頭飲盡一碗酒，大笑幾聲。", "虬髯客用小刀切咗片肉，連刀帶肉送入口。"],
    ask: {
      "李靖|李郎": "「李郎係我結拜兄弟，佢日後必定位極人臣。」",
      "紅拂|一妹": "「一妹慧眼識英雄，夜奔李郎，係女中豪傑。」",
      "扶餘|海外": "「東南海外有個扶餘國，我諗住去嗰度闖一番事業。」",
      "天下": "虬髯客長嘆一聲：「本來我都有心爭一爭，但見過太原李公子之後，就知道呢個天下唔係我嘅。」",
      "皮囊": "虬髯客拍拍個皮囊：「入面係一個天下負心人嘅頭……唔關你事。」",
      "拜師|學拳": "「想學我嘅拳？手無縛雞之力就唔使諗喇。」",
    },
    skills: { unarmed: 140, qiuranquan: 160, force: 120, fuyuxinfa: 150, parry: 120, dodge: 100, talangbu: 120 },
    enabled: { unarmed: "qiuranquan", parry: "qiuranquan", force: "fuyuxinfa", dodge: "talangbu" },
    exp: 900_000,
    master: {
      family: "虬髯門下",
      needAttr: { attr: "str", min: 15, refuse: "虬髯客捏一捏你條手臂，哈哈大笑：「咁幼嘅手，返去食多幾碗飯先啦！」" },
      accept: "虬髯客將碗酒遞俾你：「飲咗佢！由今日起，你就係我虬髯客嘅徒弟。」",
    },
  },
];

export const NPC_BY_ID: Record<string, NpcDef> = Object.fromEntries(NPCS.map((n) => [n.id, n]));

/** 「南俠」展昭 */
export function npcLabel(n: NpcDef): string {
  return n.title ? `「${n.title}」${n.name}` : n.name;
}

/** Does `word` name this NPC (name, title + name, id or an English id)? */
export function npcMatches(n: NpcDef, word: string): boolean {
  const w = word.trim().toLowerCase();
  return !!w && (w === n.name || w === n.title || w === n.id || w === `${n.title ?? ""}${n.name}` || n.ids.includes(w));
}

/** The answer to `ask <npc> about <topic>`, or null if it knows nothing of it. */
export function npcAnswer(n: NpcDef, topic: string): string | null {
  const t = topic.trim().toLowerCase();
  const hit = (k: string) => k.split("|").some((w) => w.toLowerCase() === t);
  for (const [k, f] of Object.entries(COMMON_ASK)) if (hit(k)) return f(n);
  for (const [k, v] of Object.entries(n.ask)) if (hit(k)) return v;
  return null;
}

/** Topics to suggest when someone asks without saying what about. */
export function npcTopics(n: NpcDef): string[] {
  return Object.keys(n.ask).map((k) => k.split("|")[0]);
}
