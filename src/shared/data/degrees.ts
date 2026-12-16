// 功名 (科舉): a mortal road beside 武者 and 修士, from 《儒林外史》. Each record is one degree in a `track`
// (文舉, 官職, 武舉, 武職). `rank` orders them within the track: holding one counts as holding every lower one.
// A quest reward `degree` grants one; `strip` takes a whole track away (革去功名). Quests and reactions may ask for
// a degree (at least that rank in its track).
export interface DegreeDef {
  id: string;
  name: string;
  track: string;
  rank: number;
  /** What people call one who holds it. */
  call?: string;
  /** 俸祿: 文 paid into the bank each game day. */
  pay?: number;
  /** Men one may lead (募兵) while holding it. */
  troops?: number;
}

export const DEGREES: DegreeDef[] = [
  { id: "tongsheng", name: "童生", track: "文舉", rank: 1 },
  { id: "xiucai", name: "秀才", track: "文舉", rank: 2, call: "相公" },
  { id: "juren", name: "舉人", track: "文舉", rank: 3, call: "老爺" },
  { id: "jinshi", name: "進士", track: "文舉", rank: 4, call: "老爺" },
  { id: "zhuangyuan", name: "狀元", track: "文舉", rank: 5, call: "狀元公" },
  // 武舉 (《說岳全傳》: the 武場 at 東京)
  { id: "wuxiucai", name: "武秀才", track: "武舉", rank: 1 },
  { id: "wujuren", name: "武舉人", track: "武舉", rank: 2, call: "老爺" },
  { id: "wujinshi", name: "武進士", track: "武舉", rank: 3, call: "老爺" },
  { id: "wuzhuangyuan", name: "武狀元", track: "武舉", rank: 4, call: "狀元公" },
  // 武職: a military post
  { id: "tongzhi", name: "統制", track: "武職", rank: 1, call: "將軍", pay: 500, troops: 1_500 },
  // 官職 (posts): granted by quests like any degree; `strip: "官職"` is 革職.
  { id: "zhixian", name: "知縣", track: "官職", rank: 1, call: "大老爺", pay: 300, troops: 300 },
  { id: "zhifu", name: "知府", track: "官職", rank: 2, call: "太尊", pay: 800, troops: 1_000 },
  // the 清官 road (owner 2026-12-16: an honest way up through 官場, but very hard): 開封府 包公's cases
  { id: "xunan", name: "巡按御史", track: "官職", rank: 3, call: "按院大人", pay: 2_000, troops: 2_000 },
  { id: "longtu", name: "龍圖閣大學士", track: "官職", rank: 4, call: "閣老", pay: 5_000, troops: 3_000 },
  // 帝位 (owner 2026-12-16): no pay; a 皇帝 lives on taxes (rules/throne.ts)
  { id: "huangdi", name: "皇帝", track: "帝位", rank: 1, call: "陛下", troops: 10_000 },
];
