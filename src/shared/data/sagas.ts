/**
 * 話本 (owner 2026-12-21: 「玩家可以當睇小說咁追蹤整個主劇情發生，去到一個劇情點會有另一個 hints 或座標去下一個劇情點，要簡單容易，
 * 直到看完整個故事；劇情解謎不影響發展，任務不接不做沒影響」): each main book as a string of chapters, read by walking to
 * the room each happened in. Begun at the storyteller (`NpcDef.sagas`), told in our own words after the original texts;
 * nothing here touches quests, rewards or riddles. A chapter whose room a world lacks is passed over there.
 */
export interface SagaChapter {
  /** The room key it happened in (a place's `rooms` key). */
  room: string;
  title: string;
  text: string;
  /** How to get there when walking will not do (an island), shown with the way to it. */
  way?: string;
  /** Optional ways into the episode itself (owner 2026-12-21: 「可以接到任務，亦應該可以互動，不過不是強制參加」): its quests (the
   *  reader is shown whom to ask) and people worth meeting there. Reading never needs them. */
  quests?: string[];
  people?: string[];
}
export interface SagaDef {
  id: string;
  /** The book's name, as players ask for it. */
  name: string;
  /** Read at the storyteller when one begins. */
  intro: string;
  chapters: SagaChapter[];
}

export const SAGAS: SagaDef[] = [
  {
    id: "shuihu", name: "水滸傳",
    intro: "宋朝末年，奸臣當道，一百單八條好漢各有各的冤屈，一個個被逼上了梁山。這部書從一位打虎的英雄說起。",
    chapters: [
      { room: "jy_inn", quests: ["jy-dachong"], people: ["wusong"], title: "三碗不過岡",
        text: "武松回鄉探兄，路過景陽岡下的酒店。店家說這酒三碗就醉，客人從不過岡。武松一連喝了十幾碗，不聽勸阻，提著哨棒上岡，月下撞見一頭吊睛白額大蟲，赤手空拳把牠打死。從此打虎英雄的名聲傳遍了陽穀縣。" },
      { room: "bj_zhouqiao", quests: ["yz-maidao"], people: ["yangzhi"], title: "楊志賣刀",
        text: "楊家將的後人楊志丟了官，盤纏用盡，只好抱著祖傳寶刀到東京州橋上叫賣。潑皮牛二百般刁難，要他當場試刀，又來搶奪。楊志忍無可忍，一刀殺了牛二，自己到官府投案，從此走上了另一條路。" },
      { room: "ls_tavern", quests: ["song-toumingzhuang"], people: ["linchong"], title: "雪夜上梁山",
        text: "八十萬禁軍教頭林沖被高俅陷害，刺配滄州，草料場又被人放火。他雪夜殺了仇人，無處可去，來到梁山泊邊朱貴的酒店。朱貴向蘆葦裡射出一枝響箭，一條小船從水泊深處搖了出來，接他上山。" },
      { room: "zj_front", quests: ["zj-tanlu", "zj-dazhuang"], people: ["zhongli"], title: "三打祝家莊",
        text: "祝家莊與梁山結仇。莊前的盤陀路岔口無數，梁山人馬兩次攻打都迷了路，大敗而回。後來得知『見白楊樹便轉彎』的竅門，又有孫立假意投奔做內應，第三次終於打破了祝家莊。" },
      { room: "ex_guan", quests: ["gongsun-yinjian", "luo-jingzuo"], people: [], title: "二仙山求師",
        text: "高唐州的高廉會妖法，梁山兵馬屢戰屢敗。吳用想起公孫勝，派戴宗和李逵到二仙山去請。羅真人起初不肯放人，李逵性急，夜裡竟要去砍真人，反被戲弄一番。最後羅真人傳了五雷天心正法，公孫勝下山破了高廉的妖術。" },
      { room: "ls_hall", quests: ["ls-gaoqiu"], people: ["wuyong"], way: "梁山山寨在水泊中間的島上：到朱貴酒店找朱貴，坐船過去。", title: "忠義堂排座次",
        text: "好漢越聚越多，聚義廳改名忠義堂。一天夜裡天降石碣，上面刻著一百單八人的名號，三十六天罡、七十二地煞，各依天命排定了座次。宋江坐了第一把交椅，眾人歃血為盟，同生共死。" },
      { room: "fl_camp", quests: ["fl-zhengfang", "fl-shoudong"], people: ["liuhelaoseng"], title: "征方臘",
        text: "梁山眾人受了招安，奉命南征方臘。一路攻城破關，兄弟們卻一個接一個戰死。打下幫源洞之後，魯智深在杭州六和寺聽見錢塘江潮信，想起師父『聽潮而圓，見信而寂』的話，坐化圓寂。一百單八將，回來的已經不到三分之一。" },
    ],
  },
  {
    id: "sanguo", name: "三國演義",
    intro: "話說天下大勢，分久必合，合久必分。東漢末年，群雄並起，劉備、曹操、孫權各據一方。這部書從諸侯討伐董卓說起。",
    chapters: [
      { room: "sg_tent", quests: ["sg-wenjiu"], people: [], title: "溫酒斬華雄",
        text: "十八路諸侯討伐董卓，被華雄擋在汜水關前，連斬數將。劉備身邊一位紅臉長鬚的馬弓手關羽請戰。曹操斟了一杯熱酒給他，他說『酒且斟下，某去便來』，提刀出帳。不一會兒提著華雄的頭回來，那杯酒還是溫的。" },
      { room: "xd_palace", quests: ["zuoci-ganzi"], people: ["caocao"], title: "煮酒論英雄",
        text: "曹操迎天子到許都，挾天子以令諸侯。劉備寄身曹營，天天在後園種菜。一日曹操請他青梅煮酒，問天下誰是英雄，說『天下英雄，唯使君與操耳』。劉備嚇得筷子落地，正好天上打雷，便推說怕雷，掩飾了過去。" },
      { room: "lz_yard", quests: ["lz-yigu"], people: [], title: "三顧茅廬",
        text: "劉備聽說臥龍諸葛亮隱居隆中，帶著關羽、張飛去請。第一次童子說先生出門了；第二次頂著大雪再去，又沒見到；第三次先生正在午睡，劉備在階下靜靜站著等他醒來。諸葛亮被他的誠意打動，出山輔佐，說出三分天下的隆中對。" },
      { room: "bw_valley", quests: ["bw-shaotun", "bw-tanma"], people: [], title: "火燒博望",
        text: "諸葛亮初出茅廬，曹將夏侯惇率十萬大軍殺來。關羽、張飛心裡不服。諸葛亮在博望坡設下伏兵，等敵軍追進山谷，一把火燒起來，曹軍大亂。從此關、張二人對這位年輕軍師心服口服。" },
      { room: "cb_bridge", quests: ["cb-jiuzhu"], people: ["zhangfei"], title: "長坂坡",
        text: "曹操大軍南下，劉備帶著百姓逃難，在長坂坡被追上。趙雲在亂軍之中七進七出，找到劉備的兒子阿斗，揣在懷裡殺出重圍。張飛一人一馬站在長坂橋上，大喝一聲，嚇得曹兵不敢上前，有人竟從馬上摔了下來。" },
      { room: "cb_altar", quests: ["cb-jiejian", "cb-dongfeng"], people: ["huanggai"], title: "火燒赤壁",
        text: "孫劉聯手抗曹。諸葛亮借草船向曹營『借』了十萬枝箭，又在七星壇上祭風，借來東南風。黃蓋用苦肉計詐降，船上載滿柴草，順風衝進曹軍連環戰船。一時火光沖天，曹操八十三萬大軍大敗，三分天下從此定了下來。" },
      { room: "xc_tower", quests: ["xc-kaicheng"], people: [], title: "空城計",
        text: "司馬懿十五萬大軍殺到西城，城裡只有老弱殘兵。諸葛亮下令大開城門，派兵扮作百姓灑掃街道，自己帶著琴坐在城樓上焚香彈琴。司馬懿疑心城中有伏兵，不敢進城，引兵退去。多年以後，諸葛亮病死五丈原，星落秋風。這部書的大事，到這裡也說得差不多了。" },
    ],
  },
  {
    id: "xiyou", name: "西遊記",
    intro: "東勝神洲傲來國海外有座花果山，山頂一塊仙石，吸收天地精華，迸出一隻石猴。這部書從他說起，一直說到西天取經。",
    chapters: [
      { room: "hg_fall", quests: ["hg-shuilian"], people: ["tongbei"], title: "石猴出世",
        text: "石猴和群猴在山澗嬉戲，順著溪水找到一道瀑布。眾猴說誰敢跳進去找到源頭，便拜他為王。石猴縱身一跳，原來瀑布後面是一座石洞，上刻『花果山福地，水簾洞洞天』。他從此做了美猴王。" },
      { room: "fc_hall", quests: ["puti-qiudao"], people: [], title: "方寸山拜師",
        text: "美猴王想求長生，漂洋過海來到靈臺方寸山，拜須菩提祖師為師，取名孫悟空。祖師講道時在他頭上打了三下，背著手關門離去。悟空猜破了啞謎，三更時分從後門進去，祖師便傳他長生之道、七十二變和筋斗雲。" },
      { room: "gl_room", quests: ["gl-xiangyao"], people: [], title: "高老莊收八戒",
        text: "悟空大鬧天宮，被如來壓在五行山下五百年，後來保護唐僧西天取經。師徒來到高老莊，聽說高太公的女兒被一個豬臉妖怪強佔。悟空變作翠蘭坐在繡房裡等，原來妖怪是天蓬元帥投錯了豬胎，名叫豬剛鬣，也在等取經人。唐僧收他為徒，取名八戒。" },
      { room: "bh_ridge", quests: ["bh-sanda", "bh-zhutudi"], people: [], title: "三打白骨精",
        text: "白虎嶺上的白骨夫人想吃唐僧肉，先後變成村姑、老婦、老翁來騙。悟空一眼看穿，三次都一棒打去。唐僧卻只看見悟空打死了三個好人，又聽八戒在旁挑撥，氣得寫了貶書，把悟空趕回花果山。" },
      { room: "nv_palace", quests: ["nv-luotai", "nv-zhaoqin"], people: [], title: "女兒國",
        text: "師徒誤喝了子母河的水，唐僧和八戒竟然懷了胎，悟空到解陽山取來落胎泉水才化解。西梁女國的女王愛上唐僧，願以一國相讓，請他留下為王。唐僧一心西行，只好假意答應，換了通關文牒，出城後辭別而去。" },
      { room: "hy_foot", quests: ["hy-yidiao", "hy-hushan"], people: [], title: "三調芭蕉扇",
        text: "火焰山八百里火焰擋住去路，只有鐵扇公主的芭蕉扇搧得滅。悟空第一次借到假扇，越搧火越大；第二次變作牛魔王的模樣騙得真扇，又被牛魔王變作八戒騙了回去；第三次天兵相助，才收伏牛魔王，三扇熄了火焰山。過了千山萬水、九九八十一難，師徒終於到了靈山，取得真經。" },
    ],
  },
  {
    id: "fengshen", name: "封神演義",
    intro: "商朝末年，紂王無道，寵信妲己。天上定下封神榜，闡教、截教的仙人捲入人間的興亡。這部書從陳塘關一個鬧海的孩子說起。",
    chapters: [
      { room: "ct_river", quests: [], people: ["nezha", "lijing"], title: "哪吒鬧海",
        text: "陳塘關總兵李靖的三兒子哪吒，生來帶著乾坤圈和混天綾。七歲那年在九灣河口洗澡，混天綾一攪，攪得東海龍宮搖動，又打死了夜叉和龍王三太子。為了不連累父母，哪吒剔骨還父、割肉還母，後來師父太乙真人用蓮花為他重塑了身體。" },
      { room: "ws_fish", quests: ["jiang-wanghou"], people: [], title: "渭水垂釣",
        text: "崑崙山的姜子牙奉師命下山，八十歲還在渭水邊磻溪釣魚。他的釣鉤是直的，也不放魚餌，還離水面三尺，說『願者上鉤』，又說只釣王與侯。西伯侯姬昌聽說，親自來訪，請他回去做丞相，輔佐周室。" },
      { room: "kl_yuxu", quests: ["kl-qiujian"], people: ["yuanshi"], title: "玉虛宮",
        text: "姜子牙回到崑崙山玉虛宮，元始天尊把封神榜交給他，命他回到人間，興周滅商，將來在封神臺上把陣亡的人神一一封了。下山時，師弟申公豹在後面叫住他，勸他改投商朝，兩人從此結下仇怨。" },
      { room: "ja_biyou", quests: ["ja-tingjiang"], people: ["tongtian"], way: "金鰲島在東海上：到岸邊的望鰲崖找截教道童，駕雲過海。", title: "碧遊宮",
        text: "東海金鰲島上的碧遊宮是截教通天教主的道場，門下弟子萬千，不論出身，有教無類。闡教與截教本是同門，卻因商周之爭越走越遠。截教弟子屢次被闡教所殺，通天教主終於動了怒。" },
      { room: "zx_tai", quests: ["zx-pozhen", "zx-shouzhen"], people: [], title: "誅仙陣",
        text: "通天教主在界牌關擺下誅仙陣，四門懸著誅仙、戮仙、陷仙、絕仙四口寶劍，非四聖不能破。元始天尊、太上老君、接引、準提四位聖人齊來，各破一門，誅仙陣終於被破。後來萬仙陣一戰，截教大敗，周武王伐紂成功，姜子牙登上封神臺，三百六十五位正神各歸其位。" },
    ],
  },
  {
    id: "sanxia", name: "三俠五義",
    intro: "北宋仁宗年間，包公在開封府斷案如神，身邊有一班俠客相助：南俠展昭、北俠歐陽春、雙俠丁氏兄弟，還有陷空島的五鼠。這部書從展昭說起。",
    chapters: [
      { room: "mh_hall", quests: [], people: ["dingzhaolan", "dingzhaohui"], title: "茉花村比劍",
        text: "南俠展昭在耀武樓前獻藝，被皇帝封為『御貓』。他到茉花村拜訪丁兆蘭、丁兆蕙兄弟，與丁家小姐比劍，不分高下，兩家交換寶劍，定下了親事。" },
      { room: "xk_hall", quests: [], people: ["baiyutang", "lufang"], title: "五鼠鬧東京",
        text: "陷空島的五鼠聽說皇帝封展昭為御貓，心裡不服，以為貓是衝著鼠來的。錦毛鼠白玉堂夜入東京，在開封府盜走三寶，留字挑戰，引展昭到陷空島來。展昭在通天窟中了機關被困，後來丁家兄弟巧計相助，才取回三寶。" },
      { room: "kf_front", quests: ["kf-toujiao"], people: ["baozheng"], title: "開封府",
        text: "包拯知開封府，鐵面無私，堂上擺著龍頭、虎頭、狗頭三口鍘刀，不論皇親國戚、貴官平民，犯了法一樣處置。白玉堂等五鼠受了招安，在開封府當差，與展昭一同輔佐包公。" },
      { room: "cz2_granary", quests: ["kf-chenzhou", "kf-shouhui", "kf-limao"], people: [], title: "陳州放糧",
        text: "陳州大旱，朝廷撥糧賑災，太師龐吉的兒子安樂侯龐昱卻把糧食私吞，還強搶民女，在軟紅堂裡作威作福。包公奉旨查辦，開倉放糧，用龍頭鍘鍘了龐昱。後來又在天齊廟的破窯裡遇見一位盲眼婆婆，查出了狸貓換太子的舊案。" },
      { room: "wh_hall", quests: ["aihu-ledger", "shalong-paoxiao"], people: ["shalong"], title: "臥虎溝",
        text: "北俠歐陽春與黑妖狐智化、小俠艾虎投奔臥虎溝的沙龍。眾人在這裡聚義，又打破了惡霸馬強的霸王莊，查得襄陽王趙爵暗中招兵買馬，結黨謀反。" },
      { room: "xy_gate", quests: ["xy-chumao"], people: ["dengche"], title: "沖霄樓",
        text: "襄陽王把謀反的盟書藏在沖霄樓上，樓下佈滿銅網陣。白玉堂心高氣傲，獨自夜探沖霄樓，誤觸機關，墜入銅網陣，亂箭穿身而死。展昭、歐陽春和眾俠義聞訊悲憤，同心協力，終於破了銅網陣，取得盟書，平定了襄陽王的叛亂。" },
    ],
  },
];
