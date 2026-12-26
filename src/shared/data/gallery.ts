// 群英圖 (owner 2026-12-26: 「要一些機率性的、收集性的……而我們有的是小說」, 「用人物及之間聯繫」, 「或者是神獸，再交錯組合」): likenesses of the people of the old novels, and the
// marks of beasts. A beast and two or three people who have something to do with one another make a picture, and one carries it. What binds the people decides what it is good for
// (rules/gallery.ts), each beast likes one kind of bond (its line hints at it, nobody says it), and some pictures are known: `hint` for the people, `sign` for the beast. Those without
// a hint are told of nowhere. Shown through tr().
import type { ItemDef } from "../content.js";
import type { Rel } from "./ties.js";
export type Gift = "attack" | "dodge" | "parry" | "luck";
/** Who may be drawn: by grade, 1 (hardly ever) to 5, and what he is good at. */
export const PEOPLE: Record<number, Partial<Record<Gift, string>>> = {
  1: { attack: "taiyi duobao zhenwu guanyu zhangfei zhaoyun huaguang", dodge: "yuanshi tongtian puti zuoci rulai", parry: "luozhenren nanji zhaogongming shengongbao guangchengzi yunxiao jigong" },
  2: { attack: "wenzhong luzhishen linchong guansheng wusong dengche lujunyi xuning huyanzhuo ouyangchun qinqiong likui qinming baiyutang yanqing zhongliquan huarong zhangqing yangzhi honghaier qiuranke moliqing", dodge: "zhugeliang yuanhong hongxian nieyinniang", parry: "wuyunxian gongsunsheng baozheng shiji" },
  3: { attack: "zhanzhao niumowang lvdongbin husanniang zhutong lufang shalong tieguaili muhong dingzhaolan yuefei pangyu huangzhong yangxiong dingzhaohui nezha liutang hanzhang xuqing zhangheng heixiongjing lijing zhubajie yanchixia bainiangzi jiangwei jiezhen dingyuehua jiebao gudasao aobing songjiang caocao luocha chengyaojin xiahoudun xiahouyuan sunxin zhouyu fangla", dodge: "zhangguolao leiheng zhihua xiaoshi jiangping zhangshun ruanxiaowu ruanxiaoqi mole daizong shiqian shenzhongyuan", parry: "huatuo fahai jiangziya wuyong taibaijinxing" },
  4: { attack: "caifu wangying ruanxiaoer sunli huanggai xiangyangwang youjunda liubei yanyan kongming kongliang tongwei tongmeng zhugui shixiu tanglong chaogai menghuo caiqing muchun ruyizhenxian niugao shijin zhufu huaxiong chaigui wangping wuwang sunerniang jieting-masu maqiang maotaigong songqing jiangmenshen ximenqing tangtaizong shanxiongxin longnu", dodge: "qingqing andaoquan xiaorang aihu jindajian", parry: "pangji tianzi gongsunce boya" },
  5: { attack: "shien zhengtu zhaoda liekuai niuer", parry: "bigan", luck: "zongze lusu zhoujin tangyin qinzhong mabaoha anxi-duyou quxiuxiu hutuhu xiaoqian meiniang cuining nongyu fanjin meijianchi dushiniang sunfu zhonggong qiuxiang gaotaigong ningcaichen xuxuan yingning moye lijia wangzifu zhangbiegu jinchi mingyue wudalang chengong guandu-xuyou fangcun-daotong fangcun-shixiong wuzhuang-qingfeng ligu zhuerdan lupan dingmu luzhen lufuren fengxian qiukui yudingzhenren huanglongzhenren jinlingshengmu wudangshengmu guilingshengmu yuemu lianghongyu wangmian songwusao yunying" },
};
export interface Gives { attack?: number; dodge?: number; parry?: number;
  /** Times a thirtieth of what one's level bears. */
  armor?: number;
  against?: Record<string, number>; drinks?: number; shuns?: string[]; leaves?: { id: string; chance: number; ticks: number };
  /** More pieces found, in percent. */
  luck?: number;
  /** Who falls on the 夜路 brings all of it home. */
  home?: boolean }
/** `attack`, `dodge`, `parry`, `armor`, `drinks`: shares of what a beast of its grade is worth. */
export interface BeastDef extends Gives { id: string; name: string; grade: number; likes: Rel; line: string }
export const BEASTS: BeastDef[] = [
  { id: "xingxing", name: "狌狌", grade: 5, likes: "friend", dodge: 1, line: "書上說吃了牠善走。兩個酒友勾著肩膀回家，牠就跟在後頭，一路學他們說話。" },
  { id: "lushu", name: "鹿蜀", grade: 5, likes: "kin", armor: 1, line: "「佩之宜子孫。」一屋子老老小小的地方，牠才肯開口唱歌。" },
  { id: "boyi", name: "猼訑", grade: 5, likes: "foe", parry: 1, line: "眼睛長在背上，佩了牠就不知道怕。有人在背後恨你，牠看得見。" },
  { id: "changyou", name: "長右", grade: 5, likes: "odd", drinks: 1, line: "四隻耳朵，叫起來像人嘆氣。說不清楚的事，牠最愛聽。" },
  { id: "jufu", name: "舉父", grade: 5, likes: "sworn", attack: 1, line: "手臂上有花紋，最會扔石頭。一個扔，一個撿，一個把風。" },
  { id: "mo", name: "貘", grade: 5, likes: "lord", armor: 1.2, line: "吃銅吃鐵。軍營的甲仗庫外面，常常看見牠的腳印。" },
  { id: "jiuweihu", name: "九尾狐", grade: 4, likes: "love", dodge: 1, line: "塗山的人說：看見白狐狸九條尾巴，就是該成親了。" },
  { id: "zhuyan", name: "朱厭", grade: 4, likes: "foe", attack: 1, line: "白頭紅腳。牠一出來，兩邊就要打起來了。" },
  { id: "bo", name: "駁", grade: 4, likes: "lord", attack: 0.6, against: { "野獸": 40 }, line: "樣子像馬，吃虎豹。帶兵的人把牠畫在旗上。" },
  { id: "si", name: "兕", grade: 4, likes: "master", armor: 1.3, line: "青黑色，一隻角。有位老人騎著牠出了關，在關口留下五千個字。" },
  { id: "gudiao", name: "蠱雕", grade: 4, likes: "odd", attack: 1.1, line: "哭聲像嬰兒，走近了才知道牠要吃你。是哭是餓，誰分得清？" },
  { id: "qiongqi", name: "窮奇", grade: 3, likes: "foe", attack: 1.2, line: "看見兩個人打架，牠一定去吃有理的那個。" },
  { id: "zheng", name: "猙", grade: 3, likes: "sworn", attack: 0.7, parry: 0.5, line: "五條尾巴，一隻角，叫聲像石頭撞石頭。五條尾巴從來不往兩邊甩。" },
  { id: "bifang", name: "畢方", grade: 3, likes: "odd", attack: 0.7, leaves: { id: "bleed", chance: 0.1, ticks: 6 }, line: "一隻腳的青鶴。牠到哪裡，哪裡就起火，沒有人知道是牠放的，還是牠來報信。" },
  { id: "manman", name: "蠻蠻", grade: 3, likes: "love", dodge: 1.2, line: "一隻翅膀，一隻眼睛。要兩隻並在一起，才飛得起來。" },
  { id: "xuangui", name: "旋龜", grade: 3, likes: "friend", parry: 1.2, line: "鳥頭蛇尾，聲音像劈木頭。佩了牠，耳朵就不聾：別人聽不見的，你聽得見。" },
  { id: "baize", name: "白澤", grade: 2, likes: "master", dodge: 0.7, against: { "妖怪": 40, "鬼": 40 }, line: "黃帝問，牠答，天下的鬼怪一萬一千五百二十種，一種一種教給他認。" },
  { id: "luwu", name: "陸吾", grade: 2, likes: "lord", parry: 1.2, line: "人臉虎身，九條尾巴，替天帝看管崑崙。天帝很少回來，牠一天也沒離開過。" },
  { id: "xiezhi", name: "獬豸", grade: 2, likes: "foe", attack: 0.7, against: { "賊": 40, "惡霸": 40 }, line: "兩個人爭到牠面前，牠低下頭，用角去頂沒道理的那個。" },
  { id: "jingwei", name: "精衛", grade: 2, likes: "kin", drinks: 1.3, line: "炎帝的小女兒，在東海淹死了，變成一隻鳥，天天叼石頭去填海。她爹在岸上看著。" },
  { id: "kui", name: "夔", grade: 2, likes: "sworn", attack: 0.7, leaves: { id: "numb", chance: 0.08, ticks: 4 }, line: "一隻腳，叫聲像雷。黃帝用牠的皮蒙了一面鼓，敲起來五百里外的兄弟都聽得見。" },
  { id: "yinglong", name: "應龍", grade: 1, likes: "lord", attack: 1.2, line: "有翅膀的龍。替黃帝打完了仗，再也回不到天上去，牠沒有怨過。" },
  { id: "zhulong", name: "燭龍", grade: 1, likes: "odd", attack: 0.5, dodge: 0.5, parry: 0.5, line: "睜眼是白天，閉眼是黑夜。是恩是仇，在牠眼裡都是同一天的事。" },
  { id: "fenghuang", name: "鳳凰", grade: 1, likes: "love", dodge: 1.2, line: "雄的在南邊唱，雌的在北邊聽。有人為這支曲子，跟著一個窮書生連夜走了。" },
  { id: "qilin", name: "麒麟", grade: 1, likes: "master", parry: 0.8, drinks: 0.6, line: "不踩活的草，不踩活的蟲。有個教了三千學生的老人看見牠死了，哭著放下了筆。" },
];
/** `attack`, `dodge`, `parry`: shares of what its pieces are worth together. */
export interface PictureDef extends Gives { id: string; who: string[]; beast: string; book?: string; hint?: string; sign?: string }
export const PICTURES: PictureDef[] = [
  { id: "桃園結義", who: ["liubei", "guanyu", "zhangfei"], beast: "bo", book: "三國演義", hint: "不求同年同月同日生。", sign: "那天祭天，殺了一頭烏牛、一匹白馬。像馬的那一頭。", attack: 0.7, parry: 0.5 },
  { id: "三顧茅廬", who: ["liubei", "zhugeliang"], beast: "yinglong", book: "三國演義", hint: "第三次去，他還在睡午覺。", sign: "先生的外號，和牠是同一類。", parry: 1, luck: 30 },
  { id: "華容道", who: ["guanyu", "caocao"], beast: "qilin", book: "三國演義", hint: "一條窄路。一個欠了人情，一個只剩十八騎。", sign: "連活的草也不踩的那一種。", parry: 0.6, dodge: 0.6, home: true },
  { id: "借東風", who: ["zhugeliang", "zhouyu", "huanggai"], beast: "bifang", book: "三國演義", hint: "一個人出計，一個人挨打，一個人在壇上披散了頭髮。", sign: "牠到哪裡，哪裡就起火。", attack: 1.1, leaves: { id: "bleed", chance: 0.15, ticks: 8 } },
  { id: "刮骨療毒", who: ["huatuo", "guanyu"], beast: "xuangui", book: "三國演義", hint: "刀在骨頭上響，他在下棋。", sign: "書上說牠能治腳底的繭。那響聲，跟牠劈木頭似的叫聲差不多。", parry: 0.6, drinks: 3, shuns: ["bleed", "poison"] },
  { id: "七擒孟獲", who: ["zhugeliang", "menghuo"], beast: "si", book: "三國演義", hint: "放了六次，第七次他自己不走了。", sign: "南蠻的甲，用牠的皮來做最好。", parry: 0.8, armor: 1 },
  { id: "開封府", who: ["baozheng", "gongsunce", "zhanzhao"], beast: "xiezhi", book: "三俠五義", hint: "一個審，一個寫，一個站在柱子旁邊按著劍。", sign: "公堂上畫的，就是這一頭。", attack: 0.6, parry: 0.5, against: { "惡霸": 40, "賊": 40 } },
  { id: "御貓與錦毛鼠", who: ["zhanzhao", "baiyutang"], beast: "luwu", book: "三俠五義", hint: "為了一個外號，他盜了三件寶。", sign: "貓裡面最大的一隻，九條尾巴，替天帝看門。", dodge: 0.7, attack: 0.6 },
  { id: "陷空島", who: ["lufang", "hanzhang", "xuqing"], beast: "zheng", book: "三俠五義", hint: "五個人的島，圖上只站得下前面三個。", sign: "尾巴的數目對得上。", attack: 0.6, dodge: 0.6 },
  { id: "野豬林", who: ["linchong", "luzhishen"], beast: "mo", book: "水滸傳", hint: "水火棍舉起來了。樹後面飛出一條禪杖。", sign: "那條禪杖六十二斤，全是牠愛吃的。", attack: 0.7, parry: 0.5, against: { "官府": 40 } },
  { id: "武家兄弟", who: ["wusong", "wudalang"], beast: "bo", book: "水滸傳", hint: "弟弟高，哥哥矮。滿城的人都來看弟弟，弟弟下馬去拜哥哥。", sign: "弟弟在岡上打死的那一種，牠當飯吃。", attack: 1, against: { "野獸": 60 } },
  { id: "大劫牢", who: ["gudasao", "sunxin", "jiezhen"], beast: "lushu", book: "水滸傳", hint: "為了兩個獵戶表弟，開酒店的夫妻把店也燒了。", sign: "一家人的事，牠最喜歡。", attack: 0.7, armor: 1 },
  { id: "火焰山", who: ["niumowang", "luocha", "honghaier"], beast: "bifang", book: "西遊記", hint: "借一把扇子，借了三次。這一家三口，個個都打過。", sign: "那座山，正是牠住的地方。", attack: 0.7, dodge: 0.6, leaves: { id: "bleed", chance: 0.12, ticks: 8 } },
  { id: "三更後門", who: ["puti", "fangcun-shixiong"], beast: "xingxing", book: "西遊記", hint: "祖師在他頭上敲了三下，背著手走了。滿堂師兄都怪他。", sign: "那個開竅的學生，是牠的遠親。", dodge: 1.2 },
  { id: "八仙過海", who: ["lvdongbin", "tieguaili", "zhangguolao"], beast: "xuangui", book: "東遊記", hint: "不坐船，各人把自己的東西丟下水。", sign: "也是會在水裡轉的。", dodge: 0.5, parry: 0.5, attack: 0.3, shuns: ["drunk"] },
  { id: "斷橋", who: ["bainiangzi", "xuxuan"], beast: "manman", book: "白蛇傳", hint: "下雨，借傘。後來那座橋就有了名字。", sign: "少了一隻，另一隻就飛不起來。", dodge: 1.2, drinks: 2 },
  { id: "水漫金山", who: ["bainiangzi", "qingqing", "fahai"], beast: "changyou", book: "白蛇傳", hint: "兩個女子在山下，一個和尚在山上。水上來了。", sign: "牠出來的地方，一定發大水。", attack: 1.2, leaves: { id: "winded", chance: 0.15, ticks: 6 } },
  { id: "吹簫引鳳", who: ["nongyu", "xiaoshi"], beast: "fenghuang", book: "東周列國志", hint: "十年只教一支曲子。有一天晚上，牠們真的來了。", sign: "他們騎著牠走了。", dodge: 1.4, luck: 30 },
  { id: "蘭若寺", who: ["ningcaichen", "xiaoqian", "yanchixia"], beast: "baize", book: "聊齋誌異", hint: "一個書生，一個女鬼，一個把劍放在箱子裡的人。", sign: "天下的鬼怪，牠都叫得出名字。", attack: 0.5, dodge: 0.6, against: { "鬼": 80, "妖怪": 60 } },
  { id: "三仙島", who: ["zhaogongming", "yunxiao"], beast: "luwu", book: "封神演義", hint: "哥哥死在一個草人上，妹妹把金斗借了出來。", sign: "哥哥的坐騎，是黑的，這一頭是牠的老祖宗。", attack: 0.8, parry: 0.5 },
  { id: "哪吒鬧海", who: ["nezha", "aobing", "lijing"], beast: "yinglong", book: "封神演義", hint: "一個洗澡，一個來問罪，一個在家裡氣得發抖。", sign: "來問罪的那個，抽出來的筋，跟牠是一家。", attack: 0.9, dodge: 0.5 },
  { id: "封神臺", who: ["jiangziya", "shengongbao"], beast: "qilin", book: "封神演義", hint: "兩個師兄弟。一個拿著榜，一個叫了一聲「道友請留步」。", sign: "拿著榜的那個騎「四不相」。頭像牠，身子不像。", attack: 0.5, parry: 0.7, against: { "修士": 50 } },
  { id: "高山流水", who: ["boya", "zhonggong"], beast: "xuangui", book: "警世通言", hint: "琴摔碎了。來開門的，是那個人的爹。", sign: "別人聽不見的，佩了牠就聽得見。", parry: 0.8, dodge: 0.8, luck: 60 },
  { id: "精忠報國", who: ["yuefei", "yuemu"], beast: "jingwei", book: "說岳全傳", hint: "一根針，四個字。她自己動的手。", sign: "明知道填不滿，還是天天去。", attack: 1.1, parry: 0.5 },
  { id: "百寶箱", who: ["dushiniang", "lijia", "sunfu"], beast: "jingwei", book: "警世通言", hint: "一層一層打開，一層一層丟下江去。", sign: "也是在水裡死的。她沒有就這樣算了。", dodge: 0.7, drinks: 4 },
  { id: "賣油郎", who: ["qinzhong", "meiniang"], beast: "xingxing", book: "醒世恒言", hint: "攢了一年多的錢。那一夜，他把茶壺抱在懷裡暖著。", sign: "愛喝酒的，喝醉了給人捉住的那一種。她那夜也醉了。", dodge: 0.8, luck: 80 },
  { id: "三笑", who: ["tangyin", "qiuxiang"], beast: "jiuweihu", book: "警世通言", hint: "解元賣身進了相府，只為船上那一笑。", sign: "塗山的人看見牠，就說該成親了。", dodge: 0.9, luck: 60 },
  { id: "瓦崗寨", who: ["qinqiong", "chengyaojin", "youjunda"], beast: "kui", book: "說唐全傳", hint: "劫了皇槓的兩個，偏偏是他的朋友。他把批文燒了。", sign: "聲音像雷。那個使斧頭的，嗓門也差不多。", attack: 1, parry: 0.4 },
  { id: "鑄劍", who: ["moye", "meijianchi"], beast: "mo", attack: 1.4, leaves: { id: "bleed", chance: 0.12, ticks: 8 } },
  { id: "真假李逵", who: ["likui", "liekuai"], beast: "jufu", attack: 1.2, against: { "賊": 60 } },
  { id: "換心", who: ["zhuerdan", "lupan"], beast: "zhulong", parry: 1, dodge: 0.8, shuns: ["numb", "tangled", "opening", "winded"] },
  { id: "萬仙陣", who: ["yuanshi", "tongtian"], beast: "zhulong", attack: 0.9, dodge: 0.7, parry: 0.7, drinks: 4 },
  { id: "范進中舉", who: ["fanjin", "hutuhu"], beast: "boyi", parry: 0.8, luck: 120 },
];
export const facePre = "xiang-", markPre = "wen-";
const PRICE = [0, 20_000, 5_000, 1_200, 300, 80];
/** Things one can carry, give away and sell like any other. */
export const galleryItems = (nameOf: (id: string) => string | undefined): ItemDef[] => [
  ...Object.entries(PEOPLE).flatMap(([g, by]) => Object.values(by).flatMap((l) => l.split(" ")).flatMap((id) => { const n = nameOf(id); return n ? [{ id: facePre + id, name: `${n}小像`, places: null, price: PRICE[Number(g)], raw: true, piece: Number(g) }] : []; })),
  ...BEASTS.map((b) => ({ id: markPre + b.id, name: `獸紋・${b.name}`, places: null, price: PRICE[b.grade], raw: true, piece: b.grade })),
];
