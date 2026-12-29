// What one calls out as he comes into a fight that is already going on (owner 2026-12-28: 「打鬥插入其他人要有通知，最好有一句對白彈出」): by whose side he takes, and what sort he is. Told by the page only (client/main.ts);
// the rules know nothing of it. A player who comes in is named, but no words are put into his mouth.
export type JoinSide = "me" | "foe" | "none";
export type JoinSort = "beast" | "monk" | "dao" | "soldier" | "rogue" | "folk";
/** Lines in （） are what is seen, not said: beasts do not talk. */
export const JOIN_LINES: Record<JoinSide, Record<JoinSort, string[]>> = {
  me: {
    beast: ["（低吼一聲，擋在你身前。）", "（豎起毛，朝對面齜牙。）"],
    monk: ["「阿彌陀佛，貧僧來分一半。」", "「施主先喘口氣，這一杖貧僧代勞。」"],
    dao: ["「這位朋友，貧道幫定了。」", "「且慢，還有貧道！」"],
    soldier: ["「撐住！援兵到了！」", "「你攻左，我攻右！」"],
    rogue: ["「有架打也不叫我一聲？」", "「欺負我朋友？問過我沒有！」"],
    folk: ["「我來助你！」", "「背後交給我！」", "「朋友莫慌，算我一個！」"],
  },
  foe: {
    beast: ["（一聲嘶吼，撲了進來！）", "（紅著眼，從旁邊竄了出來！）"],
    monk: ["「阿彌陀佛，施主得罪了。」", "「放下兵器，回頭是岸！」"],
    dao: ["「無量天尊。這一位，你動不得。」", "「貧道也來領教！」"],
    soldier: ["「一起上，別讓他走了！」", "「拿下！」"],
    rogue: ["「弟兄別怕，我來了！」", "「敢在這裡撒野？一起剁了！」"],
    folk: ["「住手！要打，先過我這一關！」", "「我也來會會你！」", "「休得傷人！」"],
  },
  none: {
    beast: ["（誰也不認，見人就咬！）"],
    monk: ["「都住手！不然貧僧兩個都打。」"],
    dao: ["「吵了貧道清修，兩個都該打。」"],
    soldier: ["「當街鬥毆，統統拿下！」"],
    rogue: ["「你們打你們的，錢都歸我！」"],
    folk: ["「兩個一起上吧！」", "「這麼熱鬧，也算我一個！」"],
  },
};
/** Those who have a line of their own, by tag. */
export const JOIN_OWN: Record<string, string> = { "夢裡的猴子": "「俺老孫看得手都癢了！」",
  // the four of the last step (data/laststep.ts)
  "挑擔的": "「請。」", "扛釘鈀的": "「等等我老豬！」", "大聖": "「這一場，俺老孫認真打！」", "取經的": "「南無阿彌陀佛。」" };
