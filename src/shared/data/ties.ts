// Who knows whom (owner 2026-12-23: 「華佗、關羽好像不認識，有方法連繫人身嗎」): one line each has to say of the other, after the originals (all in the public domain).
// Told when one is asked about the other (rules/ties.ts), let fall now and then, and given to the AI that speaks for them. Made by hand; a line gives away no
// riddle and no hidden topic.
/** What binds them: sworn brothers, family, lovers, `a` the master or the lord of `b`, friends, enemies; "odd" is too tangled for one word. */
export type Rel = "sworn" | "kin" | "love" | "master" | "lord" | "friend" | "foe" | "odd";
export interface Tie { k: Rel; a: string; b: string; ab: string; ba: string }
/** "master<" and "lord<": it is `b` who is the master or lord. */
const T = (k: Rel | "master<" | "lord<", a: string, b: string, ab: string, ba: string): Tie =>
  (k.endsWith("<") ? { k: k.slice(0, -1) as Rel, a: b, b: a, ab: `「${ba}」`, ba: `「${ab}」` } : { k: k as Rel, a, b, ab: `「${ab}」`, ba: `「${ba}」` });
export const TIES: Tie[] = [
  // 岳飛・岳母
  T("kin", "yuefei", "yuemu", "娘在我背上刺字那天，手沒有抖。刺完了，她到屋後站了很久。", "鵬舉這孩子，小時候坐在缸裡，跟我從大水裡漂出來的。水沒收他，我就知道他不是我一個人的。"),
  // 華佗・關羽
  T("friend", "huatuo", "guanyu", "我替關將軍刮骨去毒，刀在骨上悉悉作響，他一手下棋，連眉頭也沒皺。行醫一輩子，只見過這一個。", "華先生是當世神醫。某這條右臂，全仗他一把尖刀救回來。他一文錢也不肯收。"),
  // 華佗・曹操
  T("foe", "huatuo", "caocao", "丞相請我看過頭疼。我說要開刀，他便疑心我要害他。治病不難，難在病人不信。", "華佗？他要拿斧頭劈開孤的腦袋，還說是治病！這種話，你敢信嗎？"),
  // 關羽・曹操
  T("odd", "guanyu", "caocao", "曹公待某甚厚，某在他那裡立了功才走。恩已報了，道卻不同。", "雲長啊……孤上馬金，下馬銀，也留他不住。天下的義士，孤最捨不得這一個。"),
  // 關羽・劉備
  T("sworn", "guanyu", "liubei", "兄長待我恩若兄弟，他在哪裡，某便往哪裡去，千里也不算遠。", "二弟的一口刀、一顆心，都交給了備。備這輩子，最對得起也最怕對不起的就是他。"),
  // 關羽・張飛
  T("sworn", "guanyu", "zhangfei", "三弟性急，卻是一團熱火。古城下他要跟某拚命，某不怪他，他是怕某忘了誓言。", "俺二哥！那把鬍子，那口刀！誰說他半句不是，先問問俺的蛇矛！"),
  // 關羽・華雄
  T("foe", "guanyu", "huaxiong", "酒還溫著，某就回來了。他也算一員猛將，只是命短。", "那個紅臉的馬弓手？哼，叫他來！俺華雄怕過誰？"),
  // 關羽・黃忠
  T("friend", "guanyu", "huangzhong", "長沙城下，他馬失前蹄，某不殺他；第二天他一箭只射某的盔纓。是個老英雄。", "關將軍？老夫欠他一條命，還他一箭。論義氣，老夫服他。"),
  // 劉備・張飛
  T("sworn", "liubei", "zhangfei", "三弟愛喝酒，喝了愛打人，備說過他多少回了。可他一片赤誠，天下少有。", "大哥就是心太軟！不過沒有大哥，俺現在還在涿縣殺豬呢。"),
  // 劉備・諸葛亮
  T("lord", "liubei", "zhugeliang", "備去了三次才見著先生。得了孔明，就像魚得了水。", "主公三顧草廬，亮這條命就許給他了。鞠躬盡瘁，也不敢說報答得完。"),
  // 劉備・趙雲
  T("lord", "liubei", "zhaoyun", "子龍一身都是膽！長坂坡上，他懷裡抱著阿斗，在百萬軍中殺了個來回。", "主公當日把孩子往地上一放，說：「為了你，幾乎折了我一員大將。」雲萬死難報。"),
  // 劉備・曹操
  T("foe", "liubei", "caocao", "他青梅煮酒，說天下英雄只有他和我。備嚇得筷子都掉了，幸好那時打雷。", "劉玄德？天下英雄，只有他和孤。可惜，孤當日放他走了。"),
  // 諸葛亮・周瑜
  T("odd", "zhugeliang", "zhouyu", "公瑾是當世奇才，就是容不得人。他走了，江東再也沒有人聽得懂亮的琴了。", "孔明！他借東風、借荊州，連我的氣也要借去！既生瑜，何生亮！"),
  // 諸葛亮・魯肅
  T("friend", "zhugeliang", "lusu", "子敬是老實人，借船借箭，都虧他替亮瞞著。", "孔明先生草船借箭那天，我就坐在船上，嚇得腿都軟了，他還在喝酒！"),
  // 諸葛亮・馬謖
  T("lord", "zhugeliang", "jieting-masu", "幼常談兵法，頭頭是道。先帝早說過他言過其實，是亮沒有聽進去。", "丞相千叮萬囑，叫我靠山近水下寨。我讀了一輩子兵書，偏偏那天不聽。"),
  // 諸葛亮・孟獲
  T("friend", "zhugeliang", "menghuo", "七擒七縱，為的不是抓他，是要南邊的人心裡服。", "丞相天威！俺輸了七次，頭六次不服，第七次，俺哭了。"),
  // 諸葛亮・姜維
  T("master", "zhugeliang", "jiangwei", "伯約是涼州上士，亮一生所學，總算找到人可以託付。", "丞相把一生所學都傳給了我。他沒走完的路，維接著走。"),
  // 周瑜・黃蓋
  T("lord", "zhouyu", "huanggai", "公覆這頓打，是我親口下的令，打在他身上，疼在我心裡。沒有他，那把火燒不起來。", "都督打得好！不打得皮開肉綻，曹賊怎麼會信我？"),
  // 周瑜・魯肅
  T("friend", "zhouyu", "lusu", "當年我缺糧，子敬有兩囷米，隨手指了一囷送我。這種朋友，一輩子有一個就夠。", "公瑾心高氣傲，待朋友卻是真心。我勸他別跟孔明鬥氣，他就是不聽。"),
  // 曹操・夏侯惇
  T("lord", "caocao", "xiahoudun", "元讓箭射中眼，拔出來連眼珠一口吞了，說父精母血不可棄。這樣的將，孤有幾個？", "主公叫我往東，我絕不往西。只剩一隻眼，也看得清誰是主公！"),
  // 曹操・陳宮
  T("odd", "caocao", "chengong", "公臺救過孤，又離了孤。他要死的時候，孤真的掉了眼淚。", "我棄了官跟他走，只當他是英雄。呂家那一夜以後，我就知道看錯了人。"),
  // 曹操・許攸
  T("odd", "caocao", "guandu-xuyou", "子遠光著腳來投孤，孤光著腳去迎他。官渡那一仗，全靠他一句話。", "阿瞞啊？沒有我，他得不了冀州！這話我當著他的面也敢說。"),
  // 曹操・左慈
  T("foe", "caocao", "zuoci", "那個跛腳道士！孤的柑子剝開都是空的，殺了他一個，滿街都是他。", "曹公什麼都有，就是放不下。貧道請他跟我上山，他倒要砍我的頭。"),
  // 張飛・嚴顏
  T("friend", "zhangfei", "yanyan", "老將軍好膽色！說有斷頭將軍，沒有投降將軍。俺當場給他解了綁，磕了個頭。", "老夫本來等著他砍頭，誰知那莽漢竟替我鬆綁。這一拜，老夫沒話說了。"),
  // 張飛・督郵
  T("foe", "zhangfei", "anxi-duyou", "那個害民賊！俺把他綁在馬樁上，柳條打斷了十幾根！", "別……別提那黑臉的！我一聽到柳樹響，屁股就疼。"),
  // 黃忠・夏侯淵
  T("foe", "huangzhong", "xiahouyuan", "定軍山上，老夫一刀定了輸贏。誰說老了不中用？", "黃忠？一個快七十的老頭，也配跟我交手？"),
  // 關勝・關羽
  T("kin", "guansheng", "guanyu", "先祖漢壽亭侯，關某每日焚香，不敢有一日辱沒了他。", "後世有子孫，也使青龍刀？好。刀不要緊，要緊的是那個「義」字。"),
  // 宋江・晁蓋
  T("sworn", "songjiang", "chaogai", "晁天王是我心腹兄弟。那天我飛馬去東溪村報信，心跳得比馬蹄還快。", "沒有宋押司那一趟，我們七個早就人頭落地。這份恩，山寨上下都記得。"),
  // 宋江・李逵
  T("sworn", "songjiang", "likui", "鐵牛是我帶在身邊的兄弟，心直口快，斧頭更快。我常要替他賠不是。", "哥哥就是俺的天！哥哥要打皇帝老子，俺也第一個上！"),
  // 宋江・吳用
  T("friend", "songjiang", "wuyong", "軍師一把羽扇，抵得上十萬兵。宋江遇事，先問的就是他。", "公明哥哥有一樣本事我學不來：天下好漢見了他，都肯低頭就拜。"),
  // 宋江・武松
  T("sworn", "songjiang", "wusong", "在柴大官人莊上初見他，正害著瘧疾，在廊下烤火。那樣的好漢，誰捨得不結交？", "公明哥哥是第一個不嫌我脾氣壞的人。他送我的十兩銀子，我捨不得花。"),
  // 宋江・方臘
  T("foe", "songjiang", "fangla", "征他那一趟，去時一百單八人，回來十停去了七停。你別再問了。", "宋江？本是一樣的人，他受了招安，倒來打我！"),
  // 宋江・花榮
  T("sworn", "songjiang", "huarong", "花知寨射雁，說射第三隻的頭，就是第三隻的頭。為了我，他連官都不要了。", "哥哥有難，花榮的弓就是他的。生同走，死也同路。"),
  // 武松・武大郎
  T("kin", "wusong", "wudalang", "我哥哥一輩子老老實實，挑著炊餅把我養大。誰欺負他，就是要我的命。", "我兄弟是打虎的都頭！我個子小，可是說起他，我站得比誰都直。"),
  // 武松・孫二娘
  T("friend", "wusong", "sunerniang", "十字坡的黑店，差點把我做成饅頭餡！打過一場，倒成了一家人。", "武二叔的酒量，蒙汗藥都放不倒！老娘開店這些年，就栽在他手裡。"),
  // 武松・蔣門神
  T("foe", "wusong", "jiangmenshen", "他霸了人家的快活林，我喝了三十幾碗酒，拿玉環步、鴛鴦腳請他搬家。", "別提武松！那天他醉得東倒西歪，我還笑他呢……後來我就躺在地上了。"),
  // 武松・施恩
  T("sworn", "wusong", "shien", "金眼彪待我一片心，天天好酒好肉，我替他出頭，是應該的。", "武二哥一雙拳頭，替我把快活林打了回來。施恩一輩子叫他哥哥。"),
  // 魯智深・林沖
  T("sworn", "luzhishen", "linchong", "林教頭是灑家在東京交的兄弟。他太能忍！灑家在野豬林裡，差點沒把那兩個公人打成肉餅！", "野豬林裡，水火棍已經舉起來了，是師兄一禪杖打飛的。這條命是他給的。"),
  // 魯智深・鄭屠
  T("foe", "luzhishen", "zhengtu", "鎮關西？灑家只打了三拳，誰知他這麼不經打！", "那個提轄，叫我切了十斤瘦的又切十斤肥的，分明是來找碴！"),
  // 魯智深・史進
  T("sworn", "luzhishen", "shijin", "史大郎是灑家的好兄弟，一身花繡九條龍，手頭又大方。", "魯提轄拉著我就去喝酒，見了不平的事，桌子一拍就走。這才叫痛快！"),
  // 楊志・牛二
  T("foe", "yangzhi", "niuer", "那個潑皮，纏著要我殺人試刀。我也是一時性起……刀是好刀，人是廢人。", "賣刀的青臉漢子？三千貫？嘿，老爺一文錢不給，也要他那把刀！"),
  // 楊志・晁蓋
  T("odd", "yangzhi", "chaogai", "黃泥岡上那七個販棗子的！灑家一世英名，全倒在那一瓢酒裡。", "楊制使是條好漢，那天對不住他了。天氣熱，酒又香，怪不得他。"),
  // 李逵・張順
  T("friend", "likui", "zhangshun", "那白條子！在岸上俺打得他滿地爬，到了水裡，他灌了俺一肚子江水！", "黑廝在岸上兇，到水裡就是秤砣。打過以後，倒成了兄弟。"),
  // 李逵・羅真人
  T("odd", "likui", "luozhenren", "俺一斧把他劈成兩半，誰知只是個葫蘆！還叫俺從天上掉下來，俺再也不敢了！", "那黑大漢劈了貧道兩個葫蘆。殺心雖重，倒是一根直腸子。"),
  // 李逵・李鬼
  T("foe", "likui", "liekuai", "他冒俺的名字剪徑，還騙俺說家有老娘！俺最聽不得這個……結果是假的！", "黑旋風爺爺？小的……小的只借他的名字用用，用用而已！"),
  // 燕青・盧俊義
  T("lord<", "yanqing", "lujunyi", "主人把我從雪地裡養大。他不聽我勸，我也不能不跟著他。", "小乙的話，我該早聽的。滿府的人，只有他一個肯替我討飯送飯。"),
  // 盧俊義・李固
  T("foe", "lujunyi", "ligu", "他凍倒在我門前，是我救活的。後來奪我家產、送我進牢的，也是他。", "員外？哼，他上了梁山，這份家業總得有人管吧。"),
  // 石秀・楊雄
  T("sworn", "shixiu", "yangxiong", "楊雄哥哥待我如親兄弟。有些事他看不見，我得替他看見。", "石秀兄弟那雙眼睛，什麼都瞞不過。我錯怪過他一回，至今慚愧。"),
  // 扈三娘・王英
  T("love", "husanniang", "wangying", "……他矮是矮，總算不欺負人。公明哥哥做的媒，我還能說什麼。", "我家娘子！一對日月雙刀，全山寨誰打得過？嘿嘿，我也打不過。"),
  // 解珍・毛太公
  T("foe", "jiezhen", "maotaigong", "那老賊賴了我們兄弟的大蟲，還把我們送進死牢！", "兩個窮獵戶，也敢到我莊上來討老虎？"),
  // 解珍・解寶
  T("kin", "jiezhen", "jiebao", "我弟弟脾氣比我還躁，兩隻腿上刺著兩個飛天夜叉，誰見誰怕。", "我哥說往東，我就往東。打獵、坐牢、上山，我們都沒分開過。"),
  // 顧大嫂・孫新
  T("love", "gudasao", "sunxin", "我家那口子拳腳還行，就是怕我。怕我好，怕我才不闖禍。", "我娘子發起火來，三二十個男人近不了身。我？我當然站在她後面。"),
  // 孫立・孫新
  T("kin", "sunli", "sunxin", "我弟弟和弟媳要劫牢，把我也拉下水。罵歸罵，一家人能不去嗎？", "我大哥是登州提轄，本事比我大，膽子嘛……得我娘子去推他一把。"),
  // 徐寧・湯隆
  T("kin", "xuning", "tanglong", "我那表弟！說是替我追賊，一路把我哄上了梁山。", "表哥的鉤鐮槍，天下第一。我騙他上山，也是為他好……大概吧。"),
  // 徐寧・時遷
  T("odd", "xuning", "shiqian", "那個賊！我祖傳的雁翎甲，鎖在樑上，他也偷得走。你看看你的錢袋還在不在。", "徐教頭那副甲，我在樑上蹲了一夜才到手。學老鼠叫，學得我嗓子都啞了。"),
  // 徐寧・呼延灼
  T("odd", "xuning", "huyanzhuo", "他那連環馬，一排三十匹，衝過來像一堵牆。不過馬有腿，我有鉤。", "我三千連環馬，就毀在他一根鉤鐮槍上。唉。"),
  // 朱仝・雷橫
  T("friend", "zhutong", "leiheng", "雷都頭性子急，愛計較，可我們是多年的搭檔。他有難，我放他走，刺配就刺配。", "朱仝哥哥！他放了我，自己臉上刺了金印。我欠他一輩子。"),
  // 張橫・張順
  T("kin", "zhangheng", "zhangshun", "我弟弟從小水性就比我好。以前我們在江上做買賣，他扮客人，我扮強盜。", "我哥在船上問人要吃「板刀麵」還是「餛飩」，嚇跑了多少客人！"),
  // 張順・安道全
  T("friend", "zhangshun", "andaoquan", "宋江哥哥背上生瘡，是我冒著風雪過江請他來的。他還捨不得相好的，真急死人。", "那條白魚！三更半夜把我騙出建康，弄得我回不了家，只好上山。"),
  // 公孫勝・羅真人
  T("master<", "gongsunsheng", "luozhenren", "家師在紫虛觀，一眼就看透人心。我塵緣未了，常常覺得愧對他。", "一清這孩子道緣是有的，只是放不下那班兄弟。由他去，時候到了自然回來。"),
  // 展昭・包拯
  T("lord<", "zhanzhao", "baozheng", "包大人待展某以國士，展某這口巨闕，便只為公道出鞘。", "展護衛數次救本府性命。有他在，本府夜裡批卷，心裡踏實。"),
  // 展昭・白玉堂
  T("friend", "zhanzhao", "baiyutang", "五弟心高氣傲，一個「御貓」的名號就氣了他大半年。其實他嘴上不饒人，心裡比誰都熱。", "那隻貓！聖上封他御貓，我們五鼠往哪裡擺？……不過，論人品，我服他。"),
  // 展昭・丁月華
  T("love", "zhanzhao", "dingyuehua", "……我們是比劍定的親。她的劍法，展某不敢大意。", "他讓了我一劍，當我看不出來嗎？哼。……那耳墜的事，不許你問。"),
  // 包拯・公孫策
  T("lord", "baozheng", "gongsunce", "公孫先生落第是朝廷的損失，卻是開封府的福氣。", "大人叫我扮郎中去查案，回來賞我一碗麵。可是跟著他，心裡痛快。"),
  // 包拯・龐吉
  T("foe", "baozheng", "pangji", "龐太師權傾朝野，本府只認得王法兩個字。", "包黑子！他鍘了我的兒子！這筆帳，老夫一天也沒忘。"),
  // 包拯・張別古
  T("friend", "baozheng", "zhangbiegu", "那老漢提著一隻烏盆來告狀，滿堂的人都笑。本府聽完，笑不出來。", "包大人！人家當我瘋了，只有他肯聽一隻盆子說話。"),
  // 張別古・趙大
  T("foe", "zhangbiegu", "zhaoda", "他欠我四百錢的柴火，還了我一隻盆。你猜怎麼著？……唉，不說了，夜裡睡不著。", "那個老頭……他、他拿走的只是個舊盆子，跟我可不相干！"),
  // 白玉堂・蔣平
  T("sworn", "baiyutang", "jiangping", "病夫鬼！在水裡我鬥不過他，被他拎著喝了一肚子水。四哥就四哥，我認了。", "五弟最怕水，也最怕丟臉。我讓他兩樣一起嘗了，他反倒服了。"),
  // 白玉堂・盧方
  T("sworn", "baiyutang", "lufang", "大哥待我最好，我闖了禍，他每次都紅著眼睛來找我。", "五弟是我看著長大的，心疼他，也怕他。那脾氣，早晚要吃虧。"),
  // 歐陽春・智化
  T("friend", "ouyangchun", "zhihua", "智賢弟的心眼，比我鬍子還多。跟他一道辦事，我只管出力氣就好。", "北俠哥哥有慧眼，有寶刀，偏偏什麼都不爭。我猴精一輩子，最服的就是他。"),
  // 歐陽春・艾虎
  T("kin", "ouyangchun", "aihu", "我那義子，什麼都好，就是貪杯。你若見他喝酒，替我瞪他一眼。", "義父那口七寶刀，我摸都不敢摸。他不罵人，光摸著鬍子看我，我就酒醒了。"),
  // 智化・艾虎
  T("master", "zhihua", "aihu", "我這徒弟膽大心細，小小年紀就敢上開封府出首。就是別讓他看見酒罈子。", "師父教我，本事要大，嘴巴要小。我做到一半，另一半在酒裡。"),
  // 牛魔王・羅剎女
  T("love", "niumowang", "luocha", "俺那夫人，扇子厲害，嘴巴更厲害。俺……俺過兩天就回去。", "那個沒良心的！住在外頭不回來，還有臉叫我夫人？"),
  // 牛魔王・紅孩兒
  T("kin", "niumowang", "honghaier", "我兒子練成了三昧真火，連那猴子都燒得跳河。像我！", "父王一年到頭在外頭喝酒，說來看我，一次也沒來。"),
  // 羅剎女・紅孩兒
  T("kin", "luocha", "honghaier", "我的兒……人家說他如今有了正果，我倒寧願他還在火雲洞裡胡鬧。", "娘的扇子一扇，八萬多里！小時候我不聽話，她就作勢要扇我。"),
  // 牛魔王・如意真仙
  T("kin", "niumowang", "ruyizhenxian", "我那兄弟守著一口井收禮，倒比我會過日子。", "家兄什麼都好，就是交了個猴子朋友，害得我侄兒沒了下落。"),
  // 豬剛鬣・高太公
  T("odd", "zhubajie", "gaotaigong", "我丈人！我替他種了三年地，他就嫌我吃得多。", "那個女婿，幹活是一把好手，就是……嘴巴越長越長，耳朵越長越大。"),
  // 黑熊精・金池長老
  T("friend", "heixiongjing", "jinchi", "老院主跟我是老朋友，常來洞裡談道。他愛袈裟，我也愛，這就叫臭味相投。", "黑大王是個雅人，懂茶，懂香，也懂衣裳。"),
  // 清風・明月
  T("friend", "wuzhuang-qingfeng", "mingyue", "明月比我小一百多歲，膽子也小。果子少了，他先哭。", "師兄罵起人來，一個時辰不重樣。我只管在旁邊點頭。"),
  // 哪吒・太乙真人
  T("master<", "nezha", "taiyi", "師父用荷葉荷花給了我這個身子。這世上，他是第一個問我疼不疼的人。", "我那徒兒惹的禍，夠別人惹三輩子。可他還爹娘的，也比誰都乾淨。"),
  // 哪吒・李靖
  T("odd", "nezha", "lijing", "骨頭我還給他了，肉也還了。你別問我叫他什麼。", "那孩子……我手裡這座塔，是防他的，也是防我自己後悔的。"),
  // 哪吒・敖丙
  T("foe", "nezha", "aobing", "是他先拿槍刺我的！……我那時才七歲，抽他的筋，只想給爹做條腰帶。", "我去問一句話，就回不了龍宮。他七歲，我也沒比他大多少。"),
  // 哪吒・石磯娘娘
  T("foe", "nezha", "shiji", "我只是試了試那張弓，誰知一箭飛那麼遠。她的徒弟，我不認得。", "我徒兒在洞口採花，一箭穿喉。我去討個公道，反倒成了我的不是。"),
  // 姜子牙・元始天尊
  T("master<", "jiangziya", "yuanshi", "師尊說我仙道難成，只好享人間之福。七十二歲下山，老朽那天走得很慢。", "子牙生來命薄，封神這件苦差，卻非他不可。"),
  // 姜子牙・申公豹
  T("foe", "jiangziya", "shengongbao", "我那師弟，嘴甜心熱，可惜熱錯了地方。他一句「道友請留步」，留住了多少人的命！", "姜尚？論道行他不如我，論運氣我不如他。師父偏心！"),
  // 姜子牙・周武王
  T("lord<", "jiangziya", "wuwang", "武王仁厚，渡河那天還怕傷了百姓。老臣八十歲了，還願意替他趕車。", "相父一根直鉤，釣來了周家八百年。沒有他，孤不敢過孟津。"),
  // 姜子牙・聞仲
  T("foe", "jiangziya", "wenzhong", "聞太師是忠臣，忠得教人難過。各為其主，老朽對他只有一個敬字。", "姜尚有本事。可惜他保的是周，老夫保的是商。老夫不怕輸，只怕先王問我。"),
  // 趙公明・雲霄娘娘
  T("kin", "zhaogongming", "yunxiao", "我三個妹子，就數雲霄最懂事。我來借金蛟剪，她勸了我半天。", "兄長性子剛，我勸過他閉門靜坐，莫管紅塵的事。他不聽。"),
  // 廣成子・通天教主
  T("foe", "guangchengzi", "tongtian", "我去還火靈聖母的金霞冠，一天進了碧遊宮三次，回回都像走刀口。", "闡教那個廣成子！三番兩次上我的門，我門下弟子哪裡忍得住？"),
  // 白娘子・許宣
  T("love", "bainiangzi", "xuxuan", "官人借我的那把傘，我一直收著。他膽子小，可是那天雨大，他把傘給了我。", "娘子……她待我是真好。可是他們說的那些話，我夜裡想起來就睡不著。"),
  // 白娘子・青青
  T("sworn", "bainiangzi", "qingqing", "青青跟著我，吃了不少苦。她嘴硬，心裡什麼都替我想。", "姐姐什麼都好，就是看人的眼光……哼，那個許宣，風一吹就倒。"),
  // 白娘子・法海
  T("foe", "bainiangzi", "fahai", "我不曾害過一個人。他說人妖殊途，可曾問過我走的是哪一條路？", "老衲不恨她。情字太重，壓得住塔，壓不住水。"),
  // 寧采臣・聶小倩
  T("love", "ningcaichen", "xiaoqian", "她本來是來害我的，卻先告訴了我怎麼活命。你說她是鬼，我說她是人。", "他看見金子扔出窗外，看見我也請我出去。那樣的人，我只見過一個。"),
  // 寧采臣・燕赤霞
  T("friend", "ningcaichen", "yanchixia", "燕兄看著粗，其實最細心。那只皮袋他送了我，說能鎮邪。", "寧兄弟一介書生，心正得像一把尺。他在，我這劍都少出幾回。"),
  // 王子服・嬰寧
  T("love", "wangzifu", "yingning", "她一笑，滿園的花都像剛剛開。我只撿了她一枝梅花，就病了一個月。", "哈哈，那個人！撿了我的花，還說要一直留著。花早就乾了呀，哈哈！"),
  // 莫邪・赤
  T("kin", "moye", "meijianchi", "我的孩子，眉間那麼寬，跟他爹一個樣。我寧可他一輩子不知道。", "娘不肯說，我自己問出來的。她的手一直在抖。"),
  // 杜十娘・李甲
  T("love", "dushiniang", "lijia", "郎君說要帶我回家。我把這些年的指望，都放在這艘船上了。", "十娘待我情深義重。只是……家父那裡，我實在不知怎麼開口。"),
  // 杜十娘・孫富
  T("foe", "dushiniang", "sunfu", "鄰船那個人，昨夜一直在唱歌。我不喜歡他的眼睛。", "鄰船那位小娘子，真是國色！李兄不識貨，小弟卻是出得起價的。"),
  // 秦重・莘瑤琴
  T("love", "qinzhong", "meiniang", "她喝醉了，我用自己的衣袖接著她吐的。她醒了，問我為什麼對她這樣好。", "王孫公子見得多了，知冷知熱的，只有那個賣油的。"),
  // 蕭史・弄玉
  T("love", "xiaoshi", "nongyu", "我吹簫，她吹笙，鳳凰就落在臺上。人生有一個聽得懂的人，便夠了。", "他第一次吹簫，我在宮裡就聽見了。那聲音像有人在喊我的名字。"),
  // 呂洞賓・漢鍾離
  T("master<", "lvdongbin", "zhongliquan", "師父煮一鍋黃粱，我就睡過了一輩子。醒來飯還沒熟，我便跟他走了。", "純陽這徒弟，試了他十回，回回都不動心。就是愛管閒事。"),
  // 秦瓊・程咬金
  T("sworn", "qinqiong", "chengyaojin", "小時候一塊兒長大的兄弟！他劫了皇杠，還報自己的名字，天下有這樣的響馬嗎？", "秦二哥為我染面涂鬚，兩肋插刀！俺老程這條命，一半是他的。"),
  // 程咬金・尤俊達
  T("friend", "chengyaojin", "youjunda", "他拿酒拿肉哄我入夥，說是賣珠寶，原來是賣我的膀子！", "我教了他六十四路斧法，他睡一覺只記得三路半。可就這三路半，誰也擋不住！"),
  // 岳飛・宗澤
  T("lord<", "yuefei", "zongze", "老元帥在校場上保我一命，臨終只喊了三聲「過河」。岳飛一日也不敢忘。", "老夫閱人無數，那個年輕人，將來是要扛起這半壁江山的。"),
  // 岳飛・牛皋
  T("sworn", "yuefei", "niugao", "牛兄弟是莽撞，可是打仗從不後退一步。我說他，他就嘿嘿笑。", "岳大哥說什麼都對！就是老不許俺喝酒。"),
  // 岳飛・柴桂
  T("foe", "yuefei", "chaigui", "我不想殺他。生死文書是他自己要立的。", "姓岳的鄉巴佬，也敢跟本王搶狀元？"),
  // 范進・胡屠戶
  T("kin", "fanjin", "hutuhu", "岳父……我中舉那天，是他一巴掌把我打醒的。手勁，真大。", "我那賢婿老爺，是天上的文曲星！我打了他一下，手到現在還彎不過來。"),
  // 范進・周進
  T("master<", "fanjin", "zhoujin", "周學道把我的卷子看了三遍，才看出好來。沒有他，我現在還在挨餓。", "那個穿麻布直裰的老童生……我看見他，就像看見從前的自己。"),
  // 唐寅・秋香
  T("love", "tangyin", "qiuxiang", "她那天在船上一笑，我就把自己賣了。值，太值了。", "那個傻書僮？我早看出來了，哪有書僮的字寫得那麼好的。"),
  // 崔寧・璩秀秀
  T("love", "cuining", "quxiuxiu", "她拉著我就跑，我連工具都沒帶。她的手……有點涼。", "他老實，老實得教人生氣。我不推他，他一輩子都不會開口。"),
  // 朱爾旦・陸判
  T("friend", "zhuerdan", "lupan", "他是我的酒友！十王殿那個綠臉的。別怕，他酒品好得很。", "朱兄文章不通，為人卻通得很。這樣的朋友，陰間也難找。"),
  // 俞伯牙・鍾公
  T("friend", "boya", "zhonggong", "他是子期的父親。那天我在墳前彈了一曲，他沒有聽懂，卻一直在流淚。", "先生為我兒摔了琴。我跟他說，琴沒有了，人還要活。"),
];
/** Many at once (owner 2026-12-23: 「可以一對多，或者某種關係連繫？」): all in one of these are bound to each other by `k`, the closest circle first. A tie between two of them goes
 *  before it. `tag`: everyone with that tag. */
export interface Circle { id: string; name: string; k: Rel; who?: string[]; tag?: string }
export const CIRCLES: Circle[] = [
  { id: "wushu", name: "五鼠", k: "sworn", who: ["lufang", "hanzhang", "xuqing", "jiangping", "baiyutang"] }, // 盧方、韓彰、徐慶、蔣平、白玉堂
  { id: "dengzhou", name: "登州一家", k: "kin", who: ["sunli", "sunxin", "gudasao", "jiezhen", "jiebao"] }, // 孫立、孫新、顧大嫂、解珍、解寶
  { id: "ruan", name: "阮氏兄弟", k: "kin", who: ["ruanxiaoer", "ruanxiaowu", "ruanxiaoqi"] }, // 阮小二、阮小五、阮小七
  { id: "mu", name: "穆家兄弟", k: "kin", who: ["muhong", "muchun"] }, // 穆弘、穆春
  { id: "kong", name: "孔家兄弟", k: "kin", who: ["kongming", "kongliang"] }, // 孔明（毛頭星）、孔亮
  { id: "cai", name: "蔡家兄弟", k: "kin", who: ["caifu", "caiqing"] }, // 蔡福、蔡慶
  { id: "tong", name: "童家兄弟", k: "kin", who: ["tongwei", "tongmeng"] }, // 童威、童猛
  { id: "zhu", name: "朱家兄弟", k: "kin", who: ["zhugui", "zhufu"] }, // 朱貴、朱富
  { id: "songjia", name: "宋家兄弟", k: "kin", who: ["songjiang", "songqing"] }, // 宋江、宋清
  { id: "niu", name: "牛家", k: "kin", who: ["niumowang", "luocha", "honghaier", "ruyizhenxian"] }, // 牛魔王、羅剎女、紅孩兒、如意真仙
  { id: "ding", name: "茉花村丁家", k: "kin", who: ["dingzhaolan", "dingzhaohui", "dingyuehua", "dingmu"] }, // 丁兆蘭、丁兆蕙、丁月華、丁老夫人
  { id: "lu", name: "盧家", k: "kin", who: ["lufang", "luzhen", "lufuren"] }, // 盧方、盧珍、盧夫人
  { id: "sha", name: "臥虎溝沙家", k: "kin", who: ["shalong", "fengxian", "qiukui"] }, // 沙龍、鳳仙、秋葵
  { id: "pang", name: "龐家", k: "kin", who: ["pangji", "pangyu"] }, // 龐吉、龐昱
  { id: "taoyuan", name: "桃園", k: "sworn", who: ["liubei", "guanyu", "zhangfei"] }, // 劉備、關羽、張飛
  { id: "shu", name: "蜀漢", k: "friend", who: ["liubei", "guanyu", "zhangfei", "zhaoyun", "zhugeliang", "huangzhong", "yanyan", "jiangwei", "jieting-masu", "wangping"] }, // 劉備、關羽、張飛、趙雲、諸葛亮、黃忠、嚴顏、姜維、馬謖、王平
  { id: "wu", name: "江東", k: "friend", who: ["zhouyu", "lusu", "huanggai"] }, // 周瑜、魯肅、黃蓋
  { id: "wei", name: "曹營", k: "friend", who: ["caocao", "xiahoudun", "xiahouyuan", "guandu-xuyou"] }, // 曹操、夏侯惇、夏侯淵、許攸
  { id: "kaifeng", name: "開封府", k: "friend", who: ["baozheng", "gongsunce", "zhanzhao"] }, // 包拯、公孫策、展昭
  { id: "xiayi", name: "俠義道", k: "friend", who: ["zhanzhao", "ouyangchun", "zhihua", "aihu", "shalong", "dingzhaolan", "dingzhaohui", "baiyutang", "lufang"] }, // 展昭、歐陽春、智化、艾虎、沙龍、丁兆蘭、丁兆蕙、白玉堂、盧方
  { id: "chan", name: "闡教", k: "friend", who: ["yuanshi", "taiyi", "guangchengzi", "yudingzhenren", "huanglongzhenren", "nanji", "jiangziya"] }, // 元始天尊、太乙真人、廣成子、玉鼎真人、黃龍真人、南極仙翁、姜子牙
  { id: "jie", name: "截教", k: "friend", who: ["tongtian", "duobao", "zhaogongming", "yunxiao", "jinlingshengmu", "wudangshengmu", "guilingshengmu", "wuyunxian", "shiji", "wenzhong"] }, // 通天教主、多寶道人、趙公明、雲霄娘娘、金靈聖母、無當聖母、龜靈聖母、烏雲仙、石磯娘娘、聞仲
  { id: "wagang", name: "瓦崗", k: "friend", who: ["qinqiong", "chengyaojin", "youjunda"] }, // 秦瓊、程咬金、尤俊達
  { id: "baxian", name: "八仙", k: "friend", who: ["lvdongbin", "zhongliquan", "tieguaili", "zhangguolao"] }, // 呂洞賓、漢鍾離、鐵拐李、張果老
  { id: "sanxing", name: "斜月三星洞", k: "friend", who: ["puti", "fangcun-daotong", "fangcun-shixiong"] }, // 須菩提祖師、斜月三星洞道童、方寸山師兄
  { id: "liangshan", name: "梁山", k: "friend", tag: "梁山" },
];
/** Circles at war with each other: known of, nothing more. */
export const AT_WAR: [string, string][] = [["shu", "wei"], ["wu", "wei"], ["chan", "jie"]];
/** Other names people are called by, besides their name and title. */
export const AKA: Record<string, string[]> = {
  "guanyu": ["關公", "雲長", "關雲長", "關將軍", "關二爺", "二爺"],
  "caocao": ["孟德", "曹孟德", "曹公", "曹丞相", "阿瞞"],
  "liubei": ["玄德", "劉玄德", "劉皇叔"],
  "zhangfei": ["翼德", "張翼德", "三爺"],
  "zhaoyun": ["子龍", "趙子龍"],
  "zhugeliang": ["孔明", "諸葛孔明", "臥龍", "諸葛丞相"],
  "zhouyu": ["公瑾", "周公瑾", "周都督"],
  "lusu": ["子敬", "魯子敬"],
  "huanggai": ["公覆"],
  "huangzhong": ["漢升"],
  "huatuo": ["華陀", "華它", "華先生", "華神醫"],
  "jiangwei": ["伯約"],
  "xiahoudun": ["元讓"],
  "chengong": ["公臺"],
  "guandu-xuyou": ["子遠"],
  "jieting-masu": ["幼常"],
  "songjiang": ["宋公明", "及時雨", "公明哥哥"],
  "likui": ["黑旋風", "鐵牛"],
  "wusong": ["武二郎", "武二", "武都頭"],
  "luzhishen": ["花和尚", "魯達", "魯提轄"],
  "linchong": ["豹子頭", "林教頭"],
  "chaogai": ["晁天王", "托塔天王"],
  "wuyong": ["智多星", "吳學究"],
  "lujunyi": ["玉麒麟", "盧員外"],
  "yanqing": ["浪子燕青", "小乙"],
  "huarong": ["小李廣"],
  "yangzhi": ["青面獸"],
  "zhangshun": ["浪裡白條"],
  "shiqian": ["鼓上蚤"],
  "husanniang": ["一丈青"],
  "wangying": ["矮腳虎"],
  "sunerniang": ["母夜叉"],
  "shijin": ["九紋龍", "史大郎"],
  "andaoquan": ["安神醫"],
  "gongsunsheng": ["入雲龍"],
  "baozheng": ["包公", "包青天", "包大人", "包黑子"],
  "zhanzhao": ["南俠", "御貓", "展護衛", "展大俠"],
  "baiyutang": ["錦毛鼠", "白五爺"],
  "ouyangchun": ["北俠"],
  "zhihua": ["黑妖狐"],
  "gongsunce": ["公孫先生"],
  "pangji": ["龐太師"],
  "niumowang": ["牛大王"],
  "luocha": ["鐵扇公主"],
  "zhubajie": ["豬八戒", "八戒", "天蓬元帥"],
  "honghaier": ["聖嬰大王"],
  "jiangziya": ["姜太公", "子牙", "姜尚"],
  "wenzhong": ["聞太師"],
  "tongtian": ["通天"],
  "bainiangzi": ["白素貞", "白蛇"],
  "qingqing": ["小青", "青蛇"],
  "meiniang": ["花魁娘子", "花魁"],
  "lvdongbin": ["純陽子", "呂祖"],
  "zhongliquan": ["鍾離權", "正陽祖師"],
  "chengyaojin": ["老程"],
  "qinqiong": ["秦叔寶", "叔寶"],
  "yuefei": ["岳鵬舉", "岳元帥"],
  "tangyin": ["唐伯虎", "伯虎"],
  "dushiniang": ["十娘"],
  "xiaoqian": ["小倩"],
  "zhaogongming": ["趙元帥"],
};
