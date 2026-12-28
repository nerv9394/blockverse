// What stands written on the walls of the old stories, whole and as it is in the old books (all of them long in the public domain), to be read where it was written
// (owner 2026-12-28: 「封神第一回，詩是什麼？可以看牆看到嗎？」). Verse does not go over into English: the Chinese is always shown, in brush, and under it, in another language, what it says
// (「這類英文譯不了，可以寫中文或出圖，然後再加翻譯」). `lines` are never put through the dictionary themselves; their English stands in i18n/en.tsv like any other line.
export interface Verse { /** The room of the wall. */ room: string; title: string; /** Who wrote it, and where it is told. */ by: string; lines: string[]; /** What it says, or how it stands there, in plain words. */ note: string }
/** What the first look at a wall teaches; the last of them ten times that. */
export const WALL_POT = 60;
export const VERSES: Verse[] = [
  { room: "nw_gong", title: "女媧宮粉壁題詩", by: "紂王・《封神演義》第一回", lines: ["鳳鸞寶帳景非常，盡是泥金巧樣妝。", "曲曲遠山飛翠色，翩翩舞袖映霞裳。", "梨花帶雨爭嬌豔，芍藥籠煙騁媚妝。", "但得妖嬈能舉動，取回長樂侍君王。"],
    note: "前六句誇聖像的帳子、眉毛、衣裳和臉，像在看一個美人。最後兩句說：要是她能動，就帶回長樂宮去服侍我。對著一位上古的正神寫這種話，商朝六百年，就是從這面牆開始完的。" },
  { room: "cg_wumen", title: "午門反詩", by: "冀州侯蘇護・《封神演義》第二回", lines: ["君壞臣綱，", "有敗五常。", "冀州蘇護，", "永不朝商。"],
    note: "做君王的先壞了規矩，要臣子獻出女兒。冀州蘇護，從此不再來朝見商朝。十六個字，等於宣戰。" },
  { room: "ls_tavern", title: "朱貴酒店壁上", by: "林沖・《水滸傳》第十一回", lines: ["仗義是林沖，為人最樸忠。", "江湖馳譽望，京國顯英雄。", "身世悲浮梗，功名類轉蓬。", "他年若得志，威鎮泰山東。"],
    note: "他說自己老實、講義氣，在京城也有過名聲，如今像水上的斷枝、風裡的蓬草，不知道漂到哪裡。最後一句才露出火氣：哪天得志，要叫泰山以東都怕他。" },
  { room: "jzh_xunyang", title: "潯陽樓醉題（一）", by: "宋江・《水滸傳》第三十九回，調寄《西江月》", lines: ["自幼曾攻經史，長成亦有權謀。", "恰如猛虎臥荒丘，潛伏爪牙忍受。", "不幸刺文雙頰，那堪配在江州。", "他年若得報冤仇，血染潯陽江口。"],
    note: "從小讀書，長大有計謀，像一隻老虎趴在荒山上，把爪牙收起來忍著。如今臉上刺了字，發配江州。哪天報得了仇，要讓潯陽江口染成紅的。" },
  { room: "jzh_xunyang", title: "潯陽樓醉題（二）", by: "鄆城宋江作・《水滸傳》第三十九回", lines: ["心在山東身在吳，", "飄蓬江海謾嗟吁。", "他時若遂凌雲志，", "敢笑黃巢不丈夫。"],
    note: "人在江州，心在山東，漂在江湖上白白嘆氣。要是有一天遂了心願，連造反的黃巢，他都要笑人家不夠大丈夫。後面端端正正寫著自己的名字。" },
  { room: "mz_yuanyang", title: "鴛鴦樓白粉壁", by: "武松・《水滸傳》第三十一回", lines: ["殺人者，", "打虎武松也。"],
    note: "他割下死人的衣襟，蘸著血寫的。別人殺了人要逃，他先把名字留下，免得連累旁人。" },
  { room: "dm_lu", title: "盧家壁上的四句卦", by: "吳用口占，盧俊義親筆・《水滸傳》第六十一回", lines: ["蘆花叢裡一扁舟，", "俊傑俄從此地遊。", "義士若能知此理，", "反躬逃難可無憂。"],
    note: "看起來是勸人出門避禍。把每一句的第一個字連起來讀，是「蘆俊義反」。員外自己拿筆寫在自己家牆上，讀了好幾遍，沒有看出來。" },
  { room: "lz_hut", title: "草堂春睡", by: "諸葛亮・《三國演義》第三十八回", lines: ["大夢誰先覺？", "平生我自知。", "草堂春睡足，", "窗外日遲遲。"],
    note: "這一場大夢，誰先醒過來？我這輩子要做什麼，自己心裡有數。在草堂睡飽了，窗外的太陽還慢慢地走。他唸完才問：有客人來嗎？劉備已經在階下站了半天。" },
  { room: "wx_box", title: "中間那根柱子上", by: "孫悟空・《西遊記》第七回", lines: ["齊天大聖，", "到此一遊。"],
    note: "他以為翻到了天邊，拔根毛變成筆，在柱子上寫了八個字，還撒了一泡尿。那根柱子是如來的中指，後來五根指頭壓下來，就是這座山。字留在手指上，山上的，是後人描的。" },
  { room: "dn_ting", title: "忠烈祠題壁", by: "白玉堂・《三俠五義》第四十回前後", lines: ["忠烈保君王，", "哀哉杖下亡。", "芳名垂不朽，", "博得一爐香。"],
    note: "寫的是當年替太子送了命的宮人：為了保住君王，死在杖下，名字留了下來，換到一爐香。他夜裡闖進大內，本來是要壓過御貓一頭，寫出來的，倒是一首好好的悼詩。字原在祠裡，這是值夜的太監抄來的。" },
];
