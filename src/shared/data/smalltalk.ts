// Small talk: what people say when a player just passes the time of day (written lines, no AI; five kinds of heads, see `wits` in mindtalk.ts). Nine times in ten
// this is what one hears, so it should be worth hearing. {0} is the speaker. `words`: any of them in what was said ("$": at its end, so 你好 is a greeting and 你好廢 is not).
import type { Head } from "../mindtalk.js";

export interface SmallTalk { id: string; words: string[]; says: Record<Head, string> }
export const SMALLTALK: SmallTalk[] = [
  { id: "hi", words: ["你好$", "hi$", "嗨$", "早安", "早晨", "午安", "晚安", "近來可好", "hello", "hi there", "how are you", "good morning", "good evening", "how have you been"], says: {
    child: "{0}仰起頭：「你好呀！你是從很遠的地方來的嗎？」",
    learned: "{0}欠了欠身：「閣下安好。」",
    road: "{0}抱拳：「好說，好說。有酒喝，有路走，就算好。」",
    trade: "{0}滿臉堆笑：「好，好！托您的福，還過得去。」",
    plain: "{0}點點頭：「老樣子，一天過一天。」" } },
  { id: "thanks", words: ["多謝", "謝謝", "唔該", "感謝", "thank"], says: {
    child: "{0}咧嘴一笑：「不用謝！」",
    learned: "{0}擺手：「舉手之勞，何足掛齒。」",
    road: "{0}哈哈一笑：「客氣什麼！」",
    trade: "{0}連連哈腰：「您客氣，下回再來。」",
    plain: "{0}倒有點不好意思：「謝什麼呀，又沒做什麼。」" } },
  { id: "bye", words: ["再見", "拜拜", "告辭", "我走了", "走先", "bye", "farewell", "see you"], says: {
    child: "{0}使勁揮手：「明天還來玩呀！」",
    learned: "{0}微微頷首：「後會有期。」",
    road: "{0}一拱手：「山高水長，路上小心。」",
    trade: "{0}送了兩步：「慢走，慢走！」",
    plain: "{0}應了一聲：「慢走啊。」" } },
  { id: "weather", words: ["天氣", "下雨", "落雨", "好熱", "好冷", "太陽", "weather", "rain", "cold today", "hot today"], says: {
    child: "{0}伸手接了接：「下雨最好玩了，可以踩水！」",
    learned: "{0}望了望天：「看雲識天氣，古人說的，十次倒有六七次準。」",
    road: "{0}看看天色：「走慣了路的人，晴雨都一樣，多帶一雙草鞋就是。」",
    trade: "{0}嘆口氣：「天一變，客人就少，愁人。」",
    plain: "{0}捶捶腰：「我這腰一痠，準要變天。」" } },
  { id: "eat", words: ["吃飯", "食飯", "食咗", "吃了", "吃過", "喜歡吃", "鍾意食", "eaten", "your food", "like to eat"], says: {
    child: "{0}摸摸肚子：「我想吃糖葫蘆！」",
    learned: "{0}淡淡一笑：「粗茶淡飯，夠了。」",
    road: "{0}咂咂嘴：「說起來，好久沒吃上一頓熱的了。」",
    trade: "{0}苦笑：「忙起來哪顧得上，扒兩口冷飯就算一頓。」",
    plain: "{0}應道：「吃過了，一碗稀飯，兩根鹹菜。你呢？」" } },
  { id: "long", words: ["多久", "幾耐", "住在這裡", "哪裡人", "邊度人", "老家", "how long have you", "where are you from", "live here"], says: {
    child: "{0}掰著手指頭數：「一、二、三……反正很久很久了！」",
    learned: "{0}想了想：「記不清了，只記得門前那棵樹，來時還沒有我高。」",
    road: "{0}搖搖頭：「走到哪裡，就算哪裡人。」",
    trade: "{0}得意起來：「這條街上，誰不認得我？」",
    plain: "{0}說：「生在這裡，長在這裡，也沒去過別處。」" } },
  { id: "fear", words: ["你怕", "怕不怕", "怕什麼", "怕唔怕", "最怕", "afraid", "scared", "fear"], says: {
    child: "{0}往四周看了看，小聲說：「我怕黑。你不要告訴別人。」",
    learned: "{0}沉默了一會兒：「怕光陰。別的都不要緊。」",
    road: "{0}笑了一聲：「說不怕是吹牛。怕，也還是得往前走。」",
    trade: "{0}脫口而出：「怕賒帳的！」",
    plain: "{0}老實說：「怕生病。一病，一家子就沒著落了。」" } },
  { id: "like", words: ["你喜歡", "鍾意咩", "最喜歡", "最鍾意", "心願", "願望", "夢想", "do you like", "your favourite", "your favorite", "your wish", "your dream"], says: {
    child: "{0}眼睛發亮：「我長大了要當大俠！」",
    learned: "{0}指指窗外：「有書，有月，有一壺茶，就很好。」",
    road: "{0}想也不想：「好朋友，好酒，最好是一起來。」",
    trade: "{0}壓低聲音：「攢夠了錢，換個大一點的鋪面。」",
    plain: "{0}憨笑：「家裡人都平平安安，就好。」" } },
];
/** More ways to have no answer, besides those in rules/minds.ts. */
export const NO_IDEA: Record<Head, string[]> = {
  child: ["{0}歪著頭想了半天，跑開了。", "{0}學著你的口氣把話又說了一遍，自己笑個不停。"],
  learned: ["{0}放下手裡的書：「這一問，我得回去翻翻。」", "{0}反問：「你自己怎麼看？」"],
  road: ["{0}灌了一口酒，把話岔開了。", "{0}搔搔下巴：「好像在哪聽人說過，記不真了。」"],
  trade: ["{0}一邊點貨一邊說：「等我忙完這陣再想想。」", "{0}笑道：「這要是能賣錢，我早就弄明白了。」"],
  plain: ["{0}愣了一下：「你們讀書人就愛問這些。」", "{0}擦擦手：「我只曉得天亮了起來幹活。」"],
};
/** He turns to what he does know: {1} is one of his topics. */
export const TURN_TO = ["{0}答不上來，倒提起另一件事：「你怎麼不問問我『{1}』？」", "{0}搖搖頭：「這個不懂。『{1}』的話，我倒能說上幾句。」"];
