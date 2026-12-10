// Social gestures (XKX-style "emotes" with a target): 笑展昭, 拱手, 拍膊頭小二…
// $P is who does it, $T the one it is aimed at ("你" when you are that one). `alone` is used with no target.
import type { SocialDef } from "../socials.js";

export const SOCIALS: SocialDef[] = [
  { id: "smile", words: ["笑", "微笑", "smile"], to: "$P對住$T笑咗一笑。", alone: "$P笑咗一笑。" },
  { id: "laugh", words: ["大笑", "哈哈", "laugh"], to: "$P指住$T哈哈大笑。", alone: "$P哈哈大笑。" },
  { id: "bow", words: ["拱手", "抱拳", "bow"], to: "$P向$T拱一拱手。", alone: "$P拱一拱手。" },
  { id: "deepbow", words: ["鞠躬"], to: "$P向$T深深鞠咗個躬。", alone: "$P深深鞠咗個躬。" },
  { id: "nod", words: ["點頭", "nod"], to: "$P向$T點點頭。", alone: "$P點點頭。" },
  { id: "shake", words: ["搖頭"], to: "$P對住$T搖搖頭。", alone: "$P搖搖頭。" },
  { id: "wave", words: ["揮手", "wave"], to: "$P向$T揮揮手。", alone: "$P揮揮手。" },
  { id: "greet", words: ["打招呼", "問好", "greet"], to: "$P笑住同$T打招呼。", alone: "$P笑住同大家打招呼。" },
  { id: "pat", words: ["拍膊頭", "拍拍", "pat"], to: "$P拍拍$T嘅膊頭。", alone: "$P拍拍自己心口。" },
  { id: "hug", words: ["攬", "擁抱", "hug"], to: "$P一手攬住$T。", alone: "$P攬住自己，好似好凍咁。" },
  { id: "wink", words: ["眨眼", "單眼", "wink"], to: "$P向$T眨一眨眼。", alone: "$P眨一眨眼。" },
  { id: "sigh", words: ["嘆氣", "唉", "sigh"], to: "$P望住$T嘆咗一口氣。", alone: "$P嘆咗一口氣。" },
  { id: "clap", words: ["拍手", "鼓掌", "clap"], to: "$P向$T拍手叫好。", alone: "$P拍手叫好。" },
  { id: "thumb", words: ["讚", "豎拇指", "thumb"], to: "$P向$T豎起大拇指：「好嘢！」", alone: "$P豎起大拇指。" },
  { id: "stare", words: ["瞪", "睥", "stare"], to: "$P狠狠咁瞪住$T。", alone: "$P四圍睥嚟睥去。" },
  { id: "kneel", words: ["跪", "磕頭", "kneel"], to: "$P向$T跪低磕咗個頭。", alone: "$P跪喺地上。" },
  { id: "thank", words: ["多謝", "道謝", "thank"], to: "$P向$T道謝。", alone: "$P向大家道謝。" },
];
