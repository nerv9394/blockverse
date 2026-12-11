// 天命: drawn at birth, at random, and hidden from the player (owner 2026-12-11): never named in the game. It never forces anything (owner 2026-12-11: advanced
// stories may follow a character's 天命, but none is needed). It gives hints (in `guide`, and when meeting people:
// reactions with `destiny`), and quests with `destiny` are offered only to those born with it.
// weight: how often it is drawn.
export interface DestinyDef {
  id: string;
  name: string;
  desc: string;
  weight: number;
  /** Shown by `guide` once the first steps are done: where this 天命 might lead. */
  hints: string[];
}

export const DESTINIES: DestinyDef[] = [
  { id: "pingfan", name: "平凡", weight: 4, desc: "平平凡凡，天命未定——路要自己走出來。",
    hints: ["你的命裡沒有寫好的路。拜誰為師、學什麼手藝，都由你自己決定。"] },
  { id: "xiagu", name: "俠骨", weight: 2, desc: "天生一副俠骨，見不得不平的事。",
    hints: ["客店窗邊那位藍衫俠客，似乎是個能賞識你的人。", "南門外有山賊攔路，路見不平，正是你這種人該管的事。"] },
  { id: "xianyuan", name: "仙緣", weight: 1, desc: "命中帶著一點仙緣，只是還沒有人點破。",
    hints: ["說書先生講的劍仙故事，你總覺得不全是假的。", "深夜出現的那位黑衣女子，好像一眼就看穿了你。", "先把根基打好：醫術、讀書識字、鍛造，日後修道都用得著。"] },
  { id: "jiangxin", name: "匠心", weight: 2, desc: "一雙巧手，天生是做手藝的料。",
    hints: ["張鐵匠和楊老闆都說你手巧，去找他們學手藝吧。", "陷空島的韓彰精通機關，或許肯指點你。"] },
  { id: "yizhe", name: "醫者", weight: 2, desc: "心懷仁術，與醫藥有緣。",
    hints: ["回春堂的胡大夫看你的眼神，像看一個好苗子。", "城外的草叢裡藏著不少草藥，搜索（search）就找得到。"] },
  { id: "shangjia", name: "商賈", weight: 2, desc: "精打細算，天生會做買賣。",
    hints: ["當舖收東西給的價比雜貨鋪高，低買高賣，自有門道。", "楊老闆收沙、店小二收柴，都是小本生意的開始。"] },
  { id: "langzi", name: "浪子", weight: 2, desc: "無拘無束，四海為家。",
    hints: ["夜裡的崑崙奴磨勒說：天下之大，走得越遠見得越多。", "官道盡頭有茉花村和陷空島，那裡的人物都不簡單。"] },
];
