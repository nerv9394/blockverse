// 《長生錄》 (owner 2026-12-23: 「把人從習武、求長壽、返老還童，至修仙求道、求長成，作為背後主題，貫串所有劇情」). The game's one theme:
// one trains, and is strong; the strong grow old all the same; some look for longer years, some for young ones, some for the Way;
// and at the end the question is not how long one lives but whether one has grown up (長生 / 長成). Stories lived through leave a line.

export interface LongVolume { id: string; name: string; about: string; notes: { quest: string; line: string }[] }

/** 《長生問》, the thread itself: its chapters in order (three of them need not be done to go on), each with where the red cord is next seen. */
export const THREAD: { id: string; sign: string; hou?: true }[] = [
  { id: "cs-yikouqi", sign: "天亮的時候，青石鎮的廣場上，有個老人在打拳。" },
  { id: "cs-zaisannian", sign: "鎮上的藥舖裡，有個人把一粒藥數了又數。他左腕上，也繫著一條紅繩。" },
  { id: "cs-ping", sign: "武館的角落裡，有個孩子在練一套拳。那套拳，你見過。" },
  { id: "cs-mojing", sign: "長安大街上，有個磨鏡的人，從來不照鏡子。他哼的曲子，你聽過一半。" },
  { id: "cs-changdeng", sign: "長安城外的茶攤後頭，有人在劈柴，劈得很急。" },
  { id: "cs-shijie", sign: "崑崙山的登天石階上，有個少年在掃雪。他腕上的紅繩，顏色很新。" },
  { id: "cs-guifan", sign: "武當金頂上，有個孩子在數石頭，好像在等誰。" },
  { id: "cs-shitou", sign: "武當山門前的掃地道人說，有人把石頭一顆一顆，朝東邊擺了過去。" },
  { id: "cs-zhangcheng", sign: "青石鎮的廣場上，有個婦人抱著孩子。他看見誰都哭，看見你就不哭。" },
  // 《後來的人》, its mirror (2026-12-24): the old man of 長生問 grew younger from chapter to chapter; this one grows older, and it is oneself who is asked
  { id: "hl-zao", sign: "青石鎮的廣場上，來了一個年輕人，背著藍布包袱，鞋子走得開了口。", hou: true },
  { id: "hl-qiao", sign: "藍橋斷過半座。有個青年站在橋上，四個月沒有走。", hou: true },
  { id: "hl-hai", sign: "臨安的藥市裡，有個漢子一家一家地問，可以多買幾年。", hou: true },
  { id: "hl-fa", sign: "應天府的秦淮茶樓上，有個鏢師，頭髮黑得太齊。", hou: true },
  { id: "hl-men", sign: "勞山的道觀前，有個老人坐在門檻外面，坐了七天。", hou: true },
  { id: "hl-liu", sign: "滄州下游的河灘上，有人在種柳樹。他說，來不及了，所以要趕快。", hou: true },
  { id: "hl-wu", sign: "青石鎮的廣場上，有個老人坐在石凳上，腿上蓋著一塊藍布。", hou: true },
];

export const LONGLIFE: LongVolume[] = [
  { id: "wu", name: "習武", about: "有了力氣，要拿它做什麼？", notes: [
    { quest: "ld-4", line: "「在這裡我不做生意。」他有刀，沒有砍過人。" },
    { quest: "xin-1", line: "信不會錯，是人搬了。她換了個地方等。" },
    { quest: "wang-dogs", line: "練武的第一件事，不是打贏，是敢站在那裡。" },
    { quest: "la-shoushu", line: "無他，手熟而已。可是手熟，要用一輩子去換。" },
    { quest: "wd-mozhen", line: "一根鐵杵磨成一根針。那個老婆婆，磨了多久？" },
    { quest: "jy-dachong", line: "你打得過老虎了。老虎也有老的一天，牠只是沒有說。" },
    { quest: "wz-zhengtu", line: "有人在你面前跪下。你扶起他的時候，忽然知道力氣是用來做什麼的。" },
    { quest: "stx-kuakou", line: "一個從沒有失過手的人，後來開了一家酒店，再也不說「我」字。" },
    { quest: "lds-shibaxiong", line: "天下最強的那個，才十五六歲，正在烤一張餅。" },
    { quest: "cs-yikouqi", line: "打拳的老人說：練到頂，也不過是老得比別人慢一點。" },
  ] },
  { id: "shou", name: "求壽", about: "再給我三年。", notes: [
    { quest: "ep-lu", line: "「少年人的心做得長生藥嗎？」做不得。數孩子的人，倒是活得很久。" },
    { quest: "xin-4", line: "那裡的人也會老。他們只是沒有數。" },
    { quest: "huatuo-herbs", line: "華佗把老虎、鹿、熊、猿、鳥的樣子教給人。牠們自己，倒沒有一隻想過要長壽。" },
    { quest: "lv-huangliang", line: "一鍋黃粱還沒有煮熟，你已經過完了一輩子。" },
    { quest: "nk-nanke", line: "二十年富貴，挖開來看，是一窩螞蟻。螞蟻們很忙。" },
    { quest: "wzy-qixing", line: "七盞燈，求十二年。他想的不是自己。" },
    { quest: "szp-renshen", line: "孫二娘捨不得把果子包進包子裡。她想要的，也不是三百六十歲，是多幾年有人陪。" },
    { quest: "xh-xiancao", line: "為了讓一個怕她的人活過來，她肯去求一隻會啄她的鶴。" },
    { quest: "fd-shouyu", line: "生死簿上，每個名字後面都有一個數目。判官寫的時候，從不抬頭。" },
    { quest: "cs-zaisannian", line: "只有一粒藥。要它的人，最後把手鬆開了。" },
    { quest: "cs-ping", line: "快的打給別人看，慢的打給自己看。那個孩子，打得很慢。" },
  ] },
  { id: "tong", name: "還童", about: "要是能從頭再來一次。", notes: [
    { quest: "jnf-toutao", line: "天上的桃子吃了不老。那孩子啃了半個，回頭對你做鬼臉。" },
    { quest: "xy-shoutao", line: "蟠桃園裡少了幾顆桃子，多了一個在樹上睡覺的。" },
    { quest: "wz-shouyuan", line: "三千年一開花，三千年一結果，三千年才熟。果子長得像小孩，不肯看人。" },
    { quest: "lyx-huanxin", line: "陸判說你的心不用換，擦一擦就好。" },
    { quest: "la-xunqin", line: "她老了的爹娘找到了她，靠的是耳朵後面一顆小痣。" },
    { quest: "yn-hezang", line: "嬰寧又笑了。有些笑，是哭過以後才會的。" },
    { quest: "taiyi-lianhua", line: "蓮花做的身子，不會老，也不會長高。" },
    { quest: "cs-mojing", line: "鏡子裡的人年輕了。鏡子外面，有人等老了。" },
    { quest: "cs-changdeng", line: "他一天比一天年輕。她把凳子擦得很亮。" },
  ] },
  { id: "dao", name: "問道", about: "山很高，路只有一個人寬。", notes: [
    { quest: "ep-kong", line: "「抓在手裡的，才會不見。」" },
    { quest: "xin-3", line: "迷了路，就放開韁繩。難的是放開。" },
    { quest: "puti-qiudao", line: "祖師打了你三下。求長生的人，先要聽得懂別人不說的話。" },
    { quest: "luo-jingzuo", line: "坐下來，比站著打三天還難。" },
    { quest: "dh-shishi", line: "你替三千年後的人想了一想。漢鍾離說，這就夠了。" },
    { quest: "zc-shoulu", line: "喜怒哀懼惡欲都忘了，連愛也放下了。道士很高興。你不知道該不該高興。" },
    { quest: "zui-qiudao", line: "凡人修道，比有仙緣的人難十倍。難十倍，也有人走。" },
    { quest: "gs-baihe", line: "太子晉在山頭停了幾天，向山下的人揮手。他還記得他們。" },
    { quest: "ft-fengming", line: "他們隨鳳凰飛走了。簫還留在你手裡，暖的。" },
    { quest: "xy-zhenjia", line: "有人什麼都學得像，只是想做另一個人。" },
    { quest: "wj-chumeng", line: "在鏡子裡過了好幾年，醒來，日影沒有移動一分。" },
    { quest: "cs-shijie", line: "石階走到一半，重的不是腳。" },
  ] },
  { id: "cheng", name: "長成", about: "走得上去，也要走得回來。", notes: [
    { quest: "ep-shui", line: "他們打得天翻地覆，中間有個人在找他的鍋。長大，大概就是先看見那個人。" },
    { quest: "ep-gui", line: "遠志是出去，當歸是回來。他一輩子，兩樣放在一個罐子裡。" },
    { quest: "ld-6", line: "他一個人記著四十一戶，記了十二年。鐘響了，才輪到四十一戶記得他。" },
    { quest: "xin-6", line: "二十六封白紙，一個字也沒有漏掉。" },
    { quest: "xin-5", line: "海填不滿，牠知道。飯在鍋裡，牠也知道。" },
    { quest: "xin-2", line: "十九年，杖上的毛都掉光了。他問的是，她好不好。" },
    { quest: "fs-mohuitou", line: "姜子牙說，當年他只走了三步，就回了頭。" },
    { quest: "fs-fengshen", line: "三百六十五個人成了神。封神的那一個，把自己忘了。" },
    { quest: "fs-mingzi", line: "長生的人，也怕沒有人記得名字。" },
    { quest: "fs-guilai", line: "窗前有一盞小燈。做不成，不要緊，回來。" },
    { quest: "xy-luhuo", line: "爐子裡關了四十九天，出來的，是一雙看得清楚的眼睛。" },
    { quest: "xy-tuoke", line: "肯在河邊等人的，早就是人了。" },
    { quest: "wd-disanyan", line: "第三隻眼，是用來看自己的。" },
    { quest: "cs-guifan", line: "上山的時候叫問道，下山的時候叫回首。是同一塊石頭。" },
    { quest: "cs-shitou", line: "練了一輩子快的。跟著小石頭走，要慢。" },
    { quest: "dt-6", line: "他量過天下的路，只有回家那一段，忘了畫。" },
    { quest: "cs-zhangcheng", line: "求了一輩子長生，原來是要長成。" },
  ] },
  { id: "hou", name: "後來", about: "有人跟在你後頭，走過來了。", notes: [
    { quest: "hl-zao", line: "他問你對不對。你替他把左腳，往後挪了半步。" },
    { quest: "hl-qiao", line: "一座橋牢不牢，要看兩邊的人低不低頭。" },
    { quest: "hl-hai", line: "四十七兩銀子，買不到一年。買得到一輛車，和一個天氣不太好的下午。" },
    { quest: "hl-fa", line: "跑在前面的人停下來，綁一條綁好的鞋帶。" },
    { quest: "hl-men", line: "進得去的門不難找。難的是想起來，灶上還燒著水。" },
    { quest: "hl-liu", line: "來不及，所以要趕快種。" },
    { quest: "hl-wu", line: "一、二、三、四，五。" },
  ] },
];

/** What one notices on reaching each rank of the 武者 (RANKS, by place) and each great realm of the 修士 (by id). */
export const RANK_LINES: (string | undefined)[] = [undefined,
  "你跑得比從前快了，一口氣上得了城牆。水缸裡映出來的人，眼睛很亮。",
  "昨天的傷，睡一覺就好了。茶館裡的老人看著你，嘆了口氣：「年輕，真好。」",
  "你拔下了第一根白頭髮。內力一天比一天深，它卻沒有變回黑的。",
  "你站在江湖的頂上了。這裡風很大，膝蓋有一點疼。武功能走的路，走到這裡為止。前面要是還有路，就不是用腳走的了。",
];
export const REALM_LINES: Record<string, string> = {
  "zhuji-0": "你在水邊洗臉，忽然停住了：那根白頭髮，變回了黑的。",
  "jindan-0": "有人恭恭敬敬叫你一聲老前輩，抬起頭來，愣住了。你也愣了一下：你看起來，比他的兒子還年輕。",
  "yuanying-0": "你回了一趟青石鎮。當年跟你一起紮馬步的孩子，在門口曬太陽，牙齒都掉光了。他沒有認出你，請你喝了一碗茶。",
  "huashen-0": "你想起一個打拳的老人，想起他的手，他的紅繩，他喘氣的樣子。只有他的臉，想了很久，也想不起來。",
  "dujie-0": "天上打雷的時候，你忽然有點怕。你很久沒有怕過了。你坐在那裡，慢慢地想：真好，還會怕。",
  feisheng: "雲散開了。你低頭看，青石鎮只有一粒米那麼大，廣場上好像有個孩子，正在學打第一拳。",
};
