// 最後一步 (owner 2026-12-30: 「主角是一個天才武痴，就差最後一步。老人最後問：你修了一生，到底悟了什麼？悟空悟了，但你卻沒有」, 「最後主角再次登上，說出自己悟了什麼。最後大戰唐僧師徒，一個一個會加入。勝了，系統會說你已踏上最後一步：
// 是，你的存在會完全抹去，人物會清除，要三思；否，你會回到出生城鎮繼續玩」). The rules are in rules/laststep.ts, the errand (`meng-zai`) in dreamagain.ts. After 《西遊記》: the four who walked the whole road, three of them with the word 悟 in their names. Through tr().
import type { NpcDef } from "../npcs.js";

export interface Pilgrim { id: string; /** On coming in, and on giving in. */ joins: string; yields: string }
export const PILGRIMS: Pilgrim[] = [
  { id: "last-sha", joins: "雪地裡傳來擔子的吱呀聲。沙悟淨把擔子放下，雙手捧起降妖寶杖：「師父，我先來。我挑了一路的擔子，一句怨言也沒有，人家就以為我什麼都沒想。」他向你躬身，「請。」",
    yields: "沙悟淨退後一步，把寶杖插進雪裡：「好。你知道自己挑的是什麼。」他又去看擔子有沒有打翻。" },
  { id: "last-zhu", joins: "「打架也不叫我老豬一聲！」豬悟能扛著九齒釘鈀，一路滑著上來，「我好吃，我貪睡，我一路喊著要散夥回高老莊。可是十萬八千里，我一步也沒有少走！你走了幾步？」",
    yields: "豬悟能一屁股坐在雪裡，擺擺手：「不打了，不打了，餓了。你行，你比我老豬想得開。」" },
  { id: "last-sun", joins: "雲裡翻下來一個人，頭戴鳳翅紫金冠，身穿鎖子黃金甲。「又是你！」孫悟空把金箍棒往雪裡一頓，「上回俺老孫路過，一棍子掃了你們兩個，今天賠你一場。悟空，悟空，師父給俺取了這個名字，俺走完十四年才懂。你懂了沒有，手底下見！」",
    yields: "孫悟空收了棒子，歪著頭看了你半天，忽然笑了：「行。這一棍子，俺老孫是使足了力氣的。你沒有躲，也沒有逞強。」" },
  { id: "last-tang", joins: "最後走上來的，是一個不會武藝的和尚。唐三藏在雪地裡坐下，把九環錫杖橫在膝上：「貧僧手無縛雞之力，妖怪個個要吃我，我也個個都怕。怕，還是往西走。」他合掌念起經來。三個徒弟聽見經聲，腰桿都直了起來。",
    yields: "唐三藏的經聲停了。他站起來，拍拍身上的雪：「阿彌陀佛。貧僧認輸。」" },
];
/** Said while he chants. */
export const CHANT = "（經聲不停，還站著的徒弟，氣力慢慢回來。先請唐三藏停下來，或者趕快分出勝負。）";
export const LAST_OPENS = "老人聽完，沒有說對，也沒有說不對。他把槍插在雪裡，讓開了身子。\n「這句話，不要說給我聽。」他說，「有四個人，走過一條比你長的路，走到底了。說給他們聽。」";
/** One must have asked more than so many what their life was for (data/lives.ts); with fewer, the four come all at once and nobody can stand against them (owner 2026-12-30: 「玩家要問多過40一生為的是什麼，才可能打贏最後一關，不然最後一戰必會遭合擊，必敗」). */
export const LAST_LIVES = 40;
export const LAST_ALL = "山道上，四個人一起走上來，誰也沒有等誰。寶杖、釘鈀、金箍棒同時舉了起來，唐三藏的經聲壓著雪落下來。\n「你說的那句話，是你一個人想出來的。」孫悟空說，「那俺們就四個一起上。」";
export const LAST_ALL_HITS = ["三樣兵器同時落下來。你擋得住一樣，擋不住三樣。", "你轉身去擋釘鈀，寶杖已經到了背後。", "金箍棒從頭上壓下來，你退了一步，後面也有人。"];
export const LAST_ALL_LOST = "你跪在雪裡，喘不過氣來。孫悟空伸手把你拉起來：「四個打一個，不公平？俺們走了十四年，幫過的人，個個都站在俺們後頭。你後頭有幾個？」\n「多去問問人。」白衣老人說，「他們一生為的是什麼，聽得夠多了，再上來。」";
export const LAST_WON = "雪停了。四個人並排站著，孫悟空替師父牽馬，豬悟能在問哪裡有飯吃。\n「你打贏的不是我們。」唐三藏說，「是上一回從這裡掉下去的那個人。他天下第一，心裡卻一個人也沒有。」\n他們往西邊的雲裡走了，走得很慢，還在鬥嘴。\n白衣老人站在你旁邊：「三十年前，我也打贏過他們。最後那一步，我沒有踏。」他看著雲，「我捨不得。所以我一直站在這裡，替後來的人看著這扇門。」他拍拍你的肩膀，「踏不踏，都不算輸。你自己想。」";
export const LAST_LOST = "你跪在雪裡，喘不過氣來。一隻毛茸茸的手伸到你面前。\n「急什麼！」孫悟空把你拉起來，「俺老孫在山底下壓了五百年，也沒有人說俺輸了。回去歇歇，再來。」\n你抬起頭，雪地上只剩你和白衣老人。";
/** The last page: what 是 means, asked three times (「要三思」). */
export const LAST_ASKS: [string, string, string] = [
  "你已踏上最後一步。\n\n再走一步，你就不在了。不是死，是從來沒有來過。你的名字、武功、身上帶的、心裡記的，全部抹去。這個人物會清除，不能復原。\n\n不走，你會回到青石鎮，繼續過日子。什麼時候想清楚了，再上來。\n\n要三思。",
  "一思。\n\n鎮上認得你的人，不會記得你。你幫過的，恨過你的，叫過你師父的，都不會想起有過這麼一個人。\n\n你還要走嗎？",
  "二思。\n\n你問過很多人，他們一生為的是什麼。你走了這一步，就沒有人再替你記得那些話了。\n\n你還要走嗎？",
];
export const LAST_THIRD = "三思。\n\n這是最後一次問你。踏出去，就沒有了。\n\n要是心意已決，把你的名字寫下來，然後忘了它。";
export const LAST_GONE = "你往前走了一步。\n\n沒有聲音，也沒有光。雪繼續下。\n\n雪地上有一行腳印，從山下一直走到這裡。過了一會兒，連腳印也沒有了。";
export const LAST_BACK = "你搖搖頭，轉過身，往山下走。老人在後頭笑：「下面的雞，還在等你陪牠們起床呢。」\n下山的路很長。走到青石鎮的時候，天剛好亮了。";

const one = (d: Pick<NpcDef, "id" | "name" | "desc" | "exp" | "skills" | "attrs" | "qi" | "enabled" | "weapon"> & { tags?: string[] }): NpcDef => ({ ...d, ids: [d.id], gender: "male", tags: d.tags ?? ["夢裡的人"], home: { room: "yt2_path" }, greet: "他向你點了點頭。", ask: {}, tale: true, unranked: true });
export const LAST_FOLK: NpcDef[] = [
  one({ id: "last-sha", name: "沙悟淨", tags: ["夢裡的人", "挑擔的"], desc: "一臉靛青，頸上掛著一串念珠，肩上一副擔子。他很少說話。", exp: 609_000, skills: { staff: 117, fumozhang: 117, parry: 126, dodge: 94, force: 117 }, enabled: { staff: "fumozhang" }, attrs: { str: 26, con: 30, dex: 20 }, qi: 6_090, weapon: { name: "降妖寶杖", kind: "staff", damage: 33 } }),
  one({ id: "last-zhu", name: "豬悟能", tags: ["夢裡的人", "扛釘鈀的"], desc: "長嘴大耳，腰裡別著半個饅頭，肩上扛著一柄九齒釘鈀。", exp: 696_000, skills: { hammer: 122, parry: 108, dodge: 94, force: 130, unarmed: 90 }, enabled: {}, attrs: { str: 32, con: 32, dex: 17 }, qi: 6_960, weapon: { name: "九齒釘鈀", kind: "hammer", damage: 40 } }),
  one({ id: "last-sun", name: "孫悟空", tags: ["夢裡的人", "大聖"], desc: "頭戴鳳翅紫金冠，身穿鎖子黃金甲，足登步雲履，肩上一根金箍棒。這一回，他沒有笑。", exp: 1_392_000, skills: { staff: 153, houquangun: 153, parry: 148, dodge: 153, force: 144 }, enabled: { staff: "houquangun", parry: "houquangun" }, attrs: { str: 34, con: 32, dex: 38 }, qi: 8_120, weapon: { name: "如意金箍棒", kind: "staff", damage: 50 } }),
  one({ id: "last-tang", name: "唐三藏", tags: ["夢裡的人", "取經的"], desc: "一個清瘦的和尚，披著舊袈裟，坐在雪地裡念經。", exp: 87_000, skills: { dodge: 18, parry: 18, force: 81 }, enabled: {}, attrs: { str: 10, con: 20, dex: 10 }, qi: 3_770, weapon: { name: "九環錫杖", kind: "staff", damage: 4 } }),
];
