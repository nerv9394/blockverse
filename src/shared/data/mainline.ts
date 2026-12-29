// 主線 (owner 2026-12-29: 「任務不怕多，但現在要一條明顯主線帶動所有事」, 「為何主角存在，主角要做什麼」).
// Why one is here: one night one dreamt of standing on 雲臺峰, in a bout thirty years old, with hands that were not one's own; it was not finished. What one is to do: walk up there oneself and finish it. What one
// needs on the way: an answer to 「我這一生，為的是什麼？」 (owner 2026-12-30). The old man on the square asks the small form of it (「你練功，是為了什麼？」); the dying are asked the whole of it; everybody met has answered it in his own life; so every story of 《長生錄》 carries the main line on. Whose hands they were is NOT said here: only the last
// ending of 沒有打完的那一場 says it. The chapters are those of 《長生問》 (data/longlife.ts); the steps between them are here. A step that asks for something done before is passed by itself.
export interface MainStep {
  id: string; part: string; name: string;
  /** Told when one comes to it, and on the page 主線. */
  say: string;
  /** One of: an errand done (told of with the sign in THREAD, if it is one of the chapters), a master, a first chapter of any 話本, so many lines in a volume of 《長生錄》. */
  want: { quest: string } | { master: true } | { saga: true } | { volume: string; count: number }
    /** So many asked in their last hour, at the end of a dream (data/lives.ts). */ | { lives: number };
  /** For a step that is no errand, and so pays nothing itself. */
  reward?: { exp: number; pot: number };
}
export interface MainPart { id: string; name: string; aim: string }

const UP = "走上華山雲臺峰，把夢裡那一場打完。上去以前，先找到一句話的答案：我這一生，為的是什麼？", DOWN = "從山上走回來，把路上聽到的答案，交給後面的人。";
export const MAIN_PARTS: MainPart[] = [
  { id: "wu", name: "一・站穩", aim: UP },
  { id: "shou", name: "二・求壽", aim: UP },
  { id: "tong", name: "三・還童", aim: UP },
  { id: "dao", name: "四・上山", aim: UP },
  { id: "cheng", name: "五・下山", aim: DOWN },
  { id: "hou", name: "六・後來的人", aim: DOWN },
  // (on the page when all of it is lived through)
  { id: "done", name: "走完了", aim: "那一場打完了，那句話也答過了。往後的路，你自己走。" },
];
export const MAIN_STEPS: MainStep[] = [
  { id: "wake", part: "wu", name: "先活下來", want: { quest: "cs-yikouqi" },
    say: "你夢見華山的雲臺峰上，有個白衣老人跟你打一場三十年的架。沒有打完，你就醒了。他喊：「下一回，你得自己走上來！先想清楚，你這一生，為的是什麼！」\n醒來，沒有人認得你，你也什麼都沒有，那句話你更答不出來。\n你要做的事只有兩件：走上雲臺峰，把那一場打完；上去以前，找到你的答案。只是現在的你，連一隻野狗都打不過。先在青石鎮站穩腳步。" },
  { id: "guard", part: "wu", name: "有了力氣", want: { quest: "wang-xingxing" },
    say: "打拳的老人也問你：「你練功，是為了什麼？」你答了，他卻說，以後還有人會再問。\n白衣老人問的是一輩子，他問的是眼前。先從眼前答起：力氣拿來做什麼？\n北門外的東西，鎮上的人還在怕。" },
  { id: "master", part: "wu", name: "找一個師父", want: { master: true }, reward: { exp: 100, pot: 100 },
    say: "鎮上能教你的，差不多就是這些了。雲臺峰在好幾百里外，光靠基本功走不到。\n去找一個肯收你的師父，學一門自己的功夫。" },
  { id: "book", part: "wu", name: "別人怎麼答", want: { saga: true }, reward: { exp: 150, pot: 150 },
    say: "師父教得了招式，教不了那個問題。\n茶館的說書先生說，書上那些人，一輩子都走完了，為的是什麼，他們自己最清楚。向他聽一部話本，再走到故事發生的地方，在夢裡回到那一天。" },
  { id: "ask-wu", part: "wu", name: "問練武的人", want: { volume: "wu", count: 4 }, reward: { exp: 300, pot: 300 },
    say: "帶著那句話，去問走在路上的人。練武的人，都為了什麼練？有人為了一口氣，有人為了一個人，有人練了一輩子，才想起來要問。\n幫他們把事情辦完，答案就會記在《長生錄》裡。" },
  { id: "three", part: "shou", name: "再三年", want: { quest: "cs-zaisannian" },
    say: "你聽了幾個答案，也看見了一件事：答的人，都會老。夢裡那場架打了三十年，你有三十年嗎？" },
  { id: "last-1", part: "shou", name: "臨終一問", want: { lives: 1 }, reward: { exp: 400, pot: 400 },
    say: "活著的人，答案還會改。要走的人，不會再改了。\n話本的夢裡，有些人會死。夢到最後，時間會停一停，你可以問他一句：「你這一生，為的是什麼？」去問第一個人。" },
  { id: "ping", part: "shou", name: "最後三招", want: { quest: "cs-ping" },
    say: "一粒藥，三年。給了這一個，就沒有那一個。老拳師剩下的日子，都拿去教那個孩子了。" },
  { id: "ask-shou", part: "shou", name: "問想活久一點的人", want: { volume: "shou", count: 5 }, reward: { exp: 1_500, pot: 1_200 },
    say: "天下求長壽的人很多。他們要那些年，是要拿來做什麼？去問問他們。" },
  { id: "last-5", part: "tong", name: "五個人的答案", want: { lives: 5 }, reward: { exp: 2_500, pot: 1_800 },
    say: "你問過要走的人了。有人為自己，有人為別人，有人到最後才知道為錯了。\n一個人的答案只夠他自己用。多問幾個，再看看哪些話，你也說得出口。" },
  { id: "ask-tong", part: "tong", name: "問想從頭再來的人", want: { volume: "tong", count: 3 }, reward: { exp: 2_500, pot: 1_800 },
    say: "多活幾年還不夠的人，就想從頭再來一次。你聽人說過，有些果子吃了不老，有些水喝了還童。\n要是真的能重來，他們會做一樣的事嗎？" },
  { id: "mirror", part: "tong", name: "磨鏡", want: { quest: "cs-mojing" },
    say: "有一個人，真的求到了。聽說他後來再也不照鏡子。" },
  { id: "bench", part: "tong", name: "長凳", want: { quest: "cs-changdeng" },
    say: "他年輕了，等他的人老了。那張長凳，她還是天天擦。" },
  { id: "ask-dao", part: "dao", name: "問修道的人", want: { volume: "dao", count: 4 }, reward: { exp: 8_000, pot: 4_000 },
    say: "不想老，又不想把誰丟下，走這條路的人叫修道的人。他們多半住在山上。\n你也要上山。先問問他們，上面有什麼。" },
  { id: "stairs", part: "dao", name: "石階", want: { quest: "cs-shijie" },
    say: "每一座山，走到後來都是石階。有人天天在掃它。" },
  { id: "last-12", part: "dao", name: "十二個人的答案", want: { lives: 12 }, reward: { exp: 8_000, pot: 4_000 },
    say: "快要上山了。上面的那個人會問你，你得有話答他。\n再去夢裡問幾個人。問到十二個，你大概就知道，自己不想答的是哪一種了。" },
  { id: "summit", part: "dao", name: "雲臺峰", want: { quest: "meng-zai" },
    say: "你站在華山腳下，抬頭看。風聲跟夢裡一樣。\n這一回，你是自己走來的。白衣老人在雲臺峰的丹房門口等你。他會問你那一句，你一路上問別人的那一句。" },
  { id: "down", part: "cheng", name: "歸凡", want: { quest: "cs-guifan" },
    say: "那一場打完了，那句話你也答了。可是答得出來，跟做得到，是兩件事。\n上得來的人不多，走得回去的更少。山下有人在等。" },
  { id: "ask-cheng", part: "cheng", name: "問走回來的人", want: { volume: "cheng", count: 8 }, reward: { exp: 15_000, pot: 8_000 },
    say: "下山的路上，你又想起那句話來。這一回，去問那些也走回來過的人：做不成的，迷了路的，把自己忘了又想起來的。" },
  { id: "stones", part: "cheng", name: "一排石頭", want: { quest: "cs-shitou" },
    say: "有個孩子，把石頭一顆一顆朝東邊擺過去。跟著它走，要慢。" },
  { id: "grown", part: "cheng", name: "長成", want: { quest: "cs-zhangcheng" },
    say: "繞了一大圈，路又回到青石鎮的廣場上。有人要問你那句話了。這一回，換你答。" },
  ...([["hl-zao", "你答完了。可是廣場邊上，又有一個年輕人走了進來。"], ["hl-qiao", "他走了。聽說他在一座橋上，停了很久。"], ["hl-hai", "他有了家。他在找一樣買不到的東西。"], ["hl-fa", "他走在最前面，走得很快。"],
    ["hl-men", "他也走到了一扇門前面。"], ["hl-liu", "他沒有進去。他在種樹。"], ["hl-wu", "天快亮了。廣場上有個老人，好像在等誰。"]] as const).map(([q, say]): MainStep => ({ id: q, part: "hou", name: "後來的人", want: { quest: q }, say })),
];
