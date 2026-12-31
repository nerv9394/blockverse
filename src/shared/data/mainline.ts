// 主線 (owner 2026-12-29: 「任務不怕多，但現在要一條明顯主線帶動所有事」, 「為何主角存在，主角要做什麼」).
// Why one is here (owner 2026-12-30: 「主角是一個天才武痴，就差最後一步」): one was a genius who thought of nothing but fighting, without a rival, one step short for thirty years, because he had never looked at another person. The old man on
// 雲臺峰 asks 「你修了一生，到底悟了什麼？悟空悟了，你卻沒有」, one has no answer, falls, and wakes at 青石鎮 young and with nothing: one walks the whole road again. What one is to do: look at people this time, and when one can answer, climb up and
// say it, stand against the four pilgrims, and choose whether to take the last step (data/laststep.ts). The dying are asked 「你這一生，為的是什麼？」 (data/lives.ts); every story of 《長生錄》 carries the main line on. The chapters are those of 《長生問》 (data/longlife.ts); the steps between them are here. A step that asks for something done before is passed by itself.
export interface MainStep {
  id: string; part: string; name: string;
  /** Told when one comes to it, and on the page 主線. */
  say: string;
  /** One of: an errand done (told of with the sign in THREAD, if it is one of the chapters), a master, a first chapter of any 話本, so many lines in a volume of 《長生錄》. */
  want: { quest: string } | { master: true } | { saga: true } | { volume: string; count: number }
    /** So many asked in their last hour, at the end of a dream (data/lives.ts). */ | { lives: number };
  /** The level it waits for (owner 2026-12-31: the questions came to one of level 30 who had not lived through anything yet). Set so that every step is a few levels after the one before. */
  lv?: number;
  /** Passed by itself once this errand is done: for a step put in later, so that nobody is called back to it. */
  until?: string;
  /** For a step that is no errand, and so pays nothing itself. Between two chapters it pays most of the 經驗 the next one asks for: the way there is people, not beasts (owner: 「後期希望玩家去探索遊戲，練功其次」). */
  reward?: { exp: number; pot: number };
}
export interface MainPart { id: string; name: string; aim: string }

const UP = "從頭走一遍，看看人。等你答得出「我修了一生，到底悟了什麼」，再走上華山雲臺峰，踏出最後一步。";
export const MAIN_PARTS: MainPart[] = [
  { id: "wu", name: "一・站穩", aim: UP },
  { id: "shou", name: "二・求壽", aim: UP },
  { id: "tong", name: "三・還童", aim: UP },
  { id: "dao", name: "四・問道", aim: UP },
  { id: "cheng", name: "五・長成", aim: UP },
  { id: "hou", name: "六・後來的人", aim: UP },
  { id: "zui", name: "七・最後一步", aim: UP },
  // (on the page when all of it is lived through)
  { id: "done", name: "走完了", aim: "那句話你答過了，四位也打過了。最後一步踏不踏，你自己想。" },
];
export const MAIN_STEPS: MainStep[] = [
  { id: "wake", part: "wu", name: "先活下來", want: { quest: "cs-yikouqi" },
    say: "你本來是天下少有的天才，也是個武痴。練了一輩子，天下無敵，就差最後一步。\n雲臺峰上，白衣老人問你：「你修了一生，到底悟了什麼？悟空悟了，你卻沒有。」你一個字也答不出來，從雲裡掉了下來。\n醒來你在青石鎮，又年輕了，武功一點也不剩。這是你重走一遍的機會。上一回你眼裡只有武功，這一回，看看人。\n先站穩腳步。現在的你，連一隻野狗都打不過。" },
  { id: "guard", part: "wu", name: "有了力氣", want: { quest: "wang-xingxing" },
    say: "打拳的老人問你：「你練功，是為了什麼？」上一回練了一輩子，從來沒有人問過你這一句，你自己也沒有問過。\n先從眼前答起：力氣拿來做什麼？北門外的東西，鎮上的人還在怕。" },
  { id: "master", part: "wu", name: "找一個師父", want: { master: true }, reward: { exp: 100, pot: 100 },
    say: "鎮上能教你的，差不多就是這些了。雲臺峰在好幾百里外，光靠基本功走不到。\n去找一個肯收你的師父，學一門自己的功夫。" },
  { id: "book", part: "wu", name: "別人怎麼答", want: { saga: true }, reward: { exp: 150, pot: 150 },
    say: "師父教得了招式，教不了那個問題。\n茶館的說書先生說，書上那些人，一輩子都走完了，為的是什麼，他們自己最清楚。向他聽一部話本，再走到故事發生的地方，在夢裡回到那一天。" },
  { id: "ask-wu", lv: 45, part: "wu", name: "練功是為了什麼", want: { volume: "wu", count: 4 }, reward: { exp: 300, pot: 300 },
    say: "打拳的老人問過你：「你練功，是為了什麼？」你答了一句，可是自己也不曉得，答得對不對。\n去問問別人。磨針的，倒油的，送信的，他們花了那麼多年，值得嗎？練成了，又如何？\n替一個人把手上的事辦完，他才肯好好答你。答案會記在《長生錄》裡。" },
  { id: "gr-sanzhao", lv: 47, part: "wu", name: "第三招", want: { quest: "gr-sanzhao" }, until: "cs-zaisannian",
    say: "別人練功是為了什麼，你聽了幾個。可是你自己上一回打贏了那麼多人，他們後來怎麼樣了，你一個也說不出來。\n東京瓦子裡，有人天天在演一齣戲，叫《三招》。去看看。" },
  { id: "three", lv: 50, part: "shou", name: "再三年", want: { quest: "cs-zaisannian" },
    say: "你聽了幾個答案，也看見了一件事：答的人，都會老。夢裡那場架打了三十年，你有三十年嗎？" },
  { id: "last-1", lv: 55, part: "shou", name: "臨終一問", want: { lives: 1 }, reward: { exp: 400, pot: 400 },
    say: "上一回你打敗過很多人，沒有問過他們一句話。\n話本的夢裡，有些人會死。夢到最後，時間會停一停，你可以問他：「你這一生，為的是什麼？」要走的人，答案不會再改了。\n可是路過的人，他們不答。先替那一回的人辦成一件事；不然，夢裡會有人攔著你，那個人的臉，你認得。" },
  { id: "ping", lv: 60, part: "shou", name: "最後三招", want: { quest: "cs-ping" },
    say: "一粒藥，三年。給了這一個，就沒有那一個。老拳師剩下的日子，都拿去教那個孩子了。" },
  { id: "gr-qifen", lv: 62, part: "shou", name: "七分力", want: { quest: "gr-qifen" }, until: "cs-mojing",
    say: "那個孩子把慢的那一套練完了。你想起來，你從前出手，從來不知道自己用了幾分力。\n洛陽有個偷藥的人，偷的是治舊傷的藥。" },
  { id: "ask-shou", lv: 65, part: "shou", name: "問想活久一點的人", want: { volume: "shou", count: 5 }, reward: { exp: 1_500, pot: 1_200 },
    say: "天下求長壽的人很多。他們要那些年，是要拿來做什麼？去問問他們。" },
  { id: "last-5", lv: 70, part: "tong", name: "五個人的答案", want: { lives: 5 }, reward: { exp: 8_000, pot: 2_500 },
    say: "你問過要走的人了。有人為自己，有人為別人，有人到最後才知道為錯了。\n一個人的答案只夠他自己用。多問幾個，再看看哪些話，你也說得出口。" },
  { id: "ask-tong", lv: 75, part: "tong", name: "問想從頭再來的人", want: { volume: "tong", count: 3 }, reward: { exp: 8_000, pot: 2_500 },
    say: "多活幾年還不夠的人，就想從頭再來一次。你聽人說過，有些果子吃了不老，有些水喝了還童。\n要是真的能重來，他們會做一樣的事嗎？" },
  { id: "mirror", lv: 80, part: "tong", name: "磨鏡", want: { quest: "cs-mojing" },
    say: "有一個人，真的求到了。聽說他後來再也不照鏡子。" },
  { id: "gr-jiaming", lv: 86, part: "tong", name: "天下第一在此", want: { quest: "gr-jiaming" }, until: "cs-changdeng",
    say: "磨鏡的人不敢看自己。你也很久沒有聽人說起你從前的名字了。\n襄陽鼓樓下面，貼著一張告示：天下第一在此。你站在這裡，那麼，那一個是誰？" },
  { id: "last-8", lv: 90, part: "tong", name: "八個人的答案", want: { lives: 8 }, until: "cs-changdeng", reward: { exp: 25_000, pot: 4_000 },
    say: "磨鏡的人求到了年輕，卻不敢看自己。\n夢裡那些人沒有得重來，倒把話說得清清楚楚。再去問幾個：要是可以重來，他們捨不得的是什麼？" },
  { id: "bench", lv: 100, part: "tong", name: "長凳", want: { quest: "cs-changdeng" },
    say: "他年輕了，等他的人老了。那張長凳，她還是天天擦。" },
  { id: "ask-dao", lv: 110, part: "dao", name: "問修道的人", want: { volume: "dao", count: 4 }, reward: { exp: 50_000, pot: 6_000 },
    say: "不想老，又不想把誰丟下，走這條路的人叫修道的人。他們多半住在山上。\n你也要上山。先問問他們，上面有什麼。" },
  { id: "stairs", lv: 126, part: "dao", name: "石階", want: { quest: "cs-shijie" },
    say: "每一座山，走到後來都是石階。有人天天在掃它。" },
  { id: "gr-tiqiang", lv: 130, part: "dao", name: "二百一十二個名字", want: { quest: "gr-tiqiang" }, until: "cs-guifan",
    say: "上山的石階，有人天天在掃。你走過的地方，也有人替你掃著。\n長安雁塔背陰的那一面，刻了一牆的名字，都是輸給同一個人的。" },
  { id: "last-12", lv: 135, part: "dao", name: "十二個人的答案", want: { lives: 12 }, reward: { exp: 50_000, pot: 8_000 },
    say: "雲臺峰上那個人還在等。他問你悟了什麼，你總不能只拿自己一個人的事來答。\n再去夢裡問幾個人。問到十二個，你大概就知道，自己不想那樣過的是哪一種了。" },
  { id: "down", lv: 145, part: "cheng", name: "歸凡", want: { quest: "cs-guifan" },
    say: "石階走到一半，你停了下來。上一回你也走過這條路，走得飛快，一路上有誰，你一個也沒有看見。\n上得來的人不多，走得回去的更少。武當金頂有個孩子，想回去了。" },
  { id: "ask-cheng", lv: 150, part: "cheng", name: "問走回來的人", want: { volume: "cheng", count: 8 }, reward: { exp: 45_000, pot: 8_000 },
    say: "下山的路上，你又想起老人那句話來。這一回，去問那些走錯過路、又走回來的人：做不成的，迷了路的，把自己忘了又想起來的。" },
  { id: "gr-weidaode", lv: 154, part: "cheng", name: "沒有打的那一場", want: { quest: "gr-weidaode" }, until: "cs-shitou",
    say: "走錯了路的人，一個一個走回來了。你有沒有一個地方，是該去，卻沒有去的？\n蘇州楓橋的船娘，替你存著一封信，存了十五年。" },
  { id: "stones", part: "cheng", name: "一排石頭", want: { quest: "cs-shitou" },
    say: "有個孩子，把石頭一顆一顆朝東邊擺過去。跟著它走，要慢。" },
  { id: "last-16", part: "cheng", name: "十六個人的答案", want: { lives: 16 }, until: "cs-zhangcheng", reward: { exp: 50_000, pot: 8_000 },
    say: "石頭擺到這裡，還沒有完。你忽然想起夢裡那些人，有好人，也有壞人，臨走的時候說話都很老實。\n再問幾個。問到你不急著說他們對不對為止。" },
  { id: "grown", part: "cheng", name: "長成", want: { quest: "cs-zhangcheng" },
    say: "繞了一大圈，路又回到青石鎮的廣場上。有人要問你那句話了。這一回，換你答。" },
  { id: "hl-zao", part: "hou", name: "剛進鎮的年輕人", want: { quest: "hl-zao" }, say: "你答完了。可是廣場邊上，又有一個年輕人走了進來。" },
  { id: "last-20", part: "hou", name: "二十個人的答案", want: { lives: 20 }, until: "hl-qiao", reward: { exp: 45_000, pot: 8_000 },
    say: "年輕人往前走了，你有一段路要自己走。\n上一回打贏了就走，沒有人留得住你。這一回，走慢一點，再聽幾個人把話說完。" },
  { id: "hl-qiao", part: "hou", name: "守橋的青年", want: { quest: "hl-qiao" }, say: "他走了。聽說他在一座橋上，停了很久。" },
  { id: "last-24", part: "hou", name: "二十四個人的答案", want: { lives: 24 }, until: "hl-hai", reward: { exp: 70_000, pot: 10_000 },
    say: "橋修好了。以後走過去的人，大概不會記得是誰修的。\n夢裡也有這樣的人，書上只寫了一兩行。去問問他們。" },
  { id: "hl-hai", part: "hou", name: "藥市裡的漢子", want: { quest: "hl-hai" }, say: "他有了家。他在找一樣買不到的東西。" },
  { id: "last-28", part: "hou", name: "二十八個人的答案", want: { lives: 28 }, until: "hl-fa", reward: { exp: 85_000, pot: 10_000 },
    say: "他想替他娘多買幾年。買不到。\n有些人把自己的幾年給了別人，有些人拿了別人的。去問問他們，換得值不值得。" },
  { id: "hl-fa", part: "hou", name: "黑頭髮的鏢師", want: { quest: "hl-fa" }, say: "他走在最前面，走得很快。" },
  { id: "gr-helan", lv: 209, part: "hou", name: "忘了刀的人", want: { quest: "gr-helan" }, until: "hl-men",
    say: "他走在最前面，走得很快。你從前也是這樣，後面的人，前面的人，都沒有看。\n只有一個人，差一點贏了你。那一天河水很急，你站在岸上。" },
  { id: "last-32", part: "hou", name: "三十二個人的答案", want: { lives: 32 }, until: "hl-men", reward: { exp: 85_000, pot: 12_000 },
    say: "頭髮可以染黑，年紀染不回來。\n贏了一輩子的人，最後想起來的，常常不是贏的那一天。你自己呢？再去問幾個。" },
  { id: "hl-men", part: "hou", name: "門檻外的老人", want: { quest: "hl-men" }, say: "他也走到了一扇門前面。" },
  { id: "last-36", part: "hou", name: "三十六個人的答案", want: { lives: 36 }, until: "hl-liu", reward: { exp: 130_000, pot: 12_000 },
    say: "門就在那裡，他還是下山了。\n你也到過那扇門前面，你是掉下來的。問問那些只差一步的人，他們回頭看見了什麼。" },
  { id: "hl-liu", part: "hou", name: "種樹的老人", want: { quest: "hl-liu" }, say: "聽說他下了山，在種樹。" },
  { id: "last-40", part: "hou", name: "四十一個人的答案", want: { lives: 41 }, until: "meng-zai", reward: { exp: 200_000, pot: 15_000 },
    say: "樹要幾十年才長大，種樹的人看不到。\n去問最後幾個人。雲臺峰上那四個人，聽得出來你問過多少。少了，他們會一起動手。" },
  { id: "hl-wu", part: "hou", name: "石凳上的老人", want: { quest: "hl-wu" }, say: "天快亮了。廣場上有個老人，好像在等誰。" },
  { id: "summit", part: "zui", name: "雲臺峰", want: { quest: "meng-zai" },
    say: "你從青石鎮走到這裡，走了一生。這一回，路上的人你都看見了。\n白衣老人在雲臺峰的丹房門口等你。他會再問一次那句話：你修了一生，到底悟了什麼？\n想好了，就走上去。有四個人會攔你，你問過的那些人，會站在你後面。" },
];
