// 功名 (科舉): a mortal road beside 武者 and 修士, from 《儒林外史》. Each record is one degree in a `track`
// (文舉 now; 武舉 to come). `rank` orders them within the track: holding one counts as holding every lower one.
// A quest reward `degree` grants one; `strip` takes a whole track away (革去功名). Quests and reactions may ask for
// a degree (at least that rank in its track).
export interface DegreeDef {
  id: string;
  name: string;
  track: string;
  rank: number;
  /** What people call one who holds it. */
  call?: string;
}

export const DEGREES: DegreeDef[] = [
  { id: "tongsheng", name: "童生", track: "文舉", rank: 1 },
  { id: "xiucai", name: "秀才", track: "文舉", rank: 2, call: "相公" },
  { id: "juren", name: "舉人", track: "文舉", rank: 3, call: "老爺" },
  { id: "jinshi", name: "進士", track: "文舉", rank: 4, call: "老爺" },
  { id: "zhuangyuan", name: "狀元", track: "文舉", rank: 5, call: "狀元公" },
];
