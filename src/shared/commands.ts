// Turns typed MUD commands into Actions (which change the game) or views (which only read it).
// English commands follow ES2/LPMud habits; Chinese aliases are accepted too.
import { C } from "./content.js";
import type { Action } from "./game.js";
import { DIRS, type DirId } from "./rooms.js";
import { findSkill } from "./skills.js";

export type Parsed =
  | { kind: "action"; action: Action }
  | { kind: "look"; target?: string }
  | { kind: "inventory" }
  | { kind: "score" }
  | { kind: "hp" }
  | { kind: "skills"; target?: string }
  | { kind: "list" }
  | { kind: "quest" }
  | { kind: "estimate"; target: string }
  | { kind: "reply"; text: string }
  | { kind: "identify"; item: string }
  | { kind: "board"; id?: number }
  | { kind: "finger"; target: string }
  | { kind: "clan" }
  | { kind: "gain" }
  | { kind: "tune"; channel?: string }
  | { kind: "ignore"; target?: string }
  | { kind: "time" }
  | { kind: "socials" }
  | { kind: "recipes" }
  | { kind: "help" }
  | { kind: "map" }
  | { kind: "worlds" }
  | { kind: "host" }
  | { kind: "join"; code: string }
  | { kind: "leave" }
  | { kind: "who" }
  | { kind: "export" }
  | { kind: "say"; text: string }
  | { kind: "emote"; text: string }
  | { kind: "error"; message: string }
  /** Not understood: some guesses, and the unknown word that a chosen guess will teach the game. */
  | { kind: "unknown"; message: string; word: string; options: Guess[] };

/** A guess at what an unknown line meant: a full command line to run, and the command it uses. */
export interface Guess { label: string; line: string; verb: string }

const DIR_WORDS: Record<string, DirId> = {
  n: "n", north: "n", 北: "n",
  s: "s", south: "s", 南: "s",
  e: "e", east: "e", 東: "e", 东: "e",
  w: "w", west: "w", 西: "w",
};

/** A direction from "n", "north", "北", "北面", "向北", "北邊"… */
export function parseDir(word: string | undefined): DirId | null {
  if (!word) return null;
  const w = word.trim().toLowerCase().replace(/^(向|往|去|朝)/, "").replace(/(面|邊|方|便)$/, "");
  return DIR_WORDS[w] ?? null;
}

/** Find an item by id or Chinese name, or by part of its name when only one item fits ("饅" -> 饅頭). */
export function findItem(word: string): string | null {
  const w = word.trim();
  if (!w) return null;
  if (C.items.get(w)) return w;
  const exact = C.items.find((i) => i.name === w);
  if (exact) return exact.id;
  const some = C.items.filter((i) => i.name.includes(w) || (w.length > 1 && w.includes(i.name)));
  // "鐵劍" also contains "鐵": prefer the longest name inside the words, then a unique partial match
  if (some.length > 1) {
    const inside = some.filter((i) => w.includes(i.name)).sort((a, b) => b.name.length - a.name.length);
    if (inside.length && inside[0].name.length > (inside[1]?.name.length ?? 0)) return inside[0].id;
  }
  return some.length === 1 ? some[0].id : null;
}

export const HELP = `指令可以自由噉打，唔使空格：殺野狗、問展昭御貓、向說書先生打聽五鼠、學王教頭基本拳腳十次、
買兩個饅頭、拜展昭為師、去北。名講一半都得（展、小二）。我唔明嘅字，你揀一次我就記住；
都可以自己教：alias 揍 打（教新字）、alias kk 殺野狗（快捷指令）、unalias kk、alias 睇全部。
一次打幾個指令用分號：n;n;w　　重複：東 5次、掘東×3、#4 西；再做上一個指令打「再」或者撳 ↻ 掣　　清走舊文字：清屏 / cls，或者撳頂部「清屏」　　表情動作一覽：表情 / socials（例如 dunno、hmm、笑展昭）

常用指令（括號入面係中文寫法）：
  n s e w（北 南 東 西）  行去嗰個方向
  look / l（看） [目標]    睇周圍，或者睇人、細節
  dig <方向>（掘）        掘隔籬格，例如 dig e
  place <物品> <方向>（放） 例如 place 木板 n
  craft <物品>（合成）     例如 craft 木板
  recipes（配方）          睇合成配方
  i / inventory（背包）    睇身上有咩
  score / sc（狀態）       睇角色資料、武者等級同經驗
  hp（氣血）               睇精、氣、神同內力
  time（時辰）             睇而家係咩時辰
  skills / sk（技能）       睇你識嘅武功；skills <師父> 睇佢教咩
  apprentice <人>（拜師）  拜師，例如 apprentice 展昭
  learn <人> <武功> [次數]（學）  例如 learn 王教頭 基本拳腳 10
  practice <基本武功> [次數]（練） 練 enable 咗嘅特殊武功，例如 practice sword 10
  enable <基本> <特殊>（激發）  例如 enable sword 南俠劍法；淨打 enable 睇而家用緊咩
  dazuo <數>（打坐）       用氣練內力，例如 dazuo 30（要學過內功）
  tuna <數>（吐納）        用精練神，例如 tuna 30（要學過內功）
  halt（停）               停止打坐、吐納，或者停止比試
  fight <人>（比試）       同人切磋，打到一方唔夠氣就停
  kill <人或野獸>（殺）     拚命，打到一方暈低或者死
  jiali <數>（加力）       每招用幾多內力加強傷害
  exert（運氣）            用 20 點內力補返氣
買賣同錢莊（100 文 = 1 兩白銀，100 兩白銀 = 1 兩黃金）：
  list（價目）             睇呢度啲人賣咩
  buy <物品> [數量]（買）   例如 buy 饅頭 2
  sell <物品> [數量]（賣）  雜貨鋪同鐵匠鋪會用半價收
  deposit <文> / all（存）  喺錢莊存錢；死咗身上啲錢會冇，存咗就唔會
  withdraw <文> / all（取） 喺錢莊取錢
  wield / unwield <兵器>   拎起或者收起兵器；wear / remove <衣甲> 著或者除
  eat <食物>（食）          食嘢補氣，金創藥醫傷
物品同門：
  get <物品|all> [數量]（執）  執地上嘅嘢；get 饅頭 from 布袋 由袋攞出嚟
  drop <物品|all>（放低）      放低喺地上
  put <物品> in <袋>（放入）   放入布袋（布袋可以裝 20 件）
  give <物品> to <人>（俾）    例如 俾小二兩個饅頭、送展昭100文
  open / close / lock / unlock <方向>（開門、閂門、鎖門、開鎖） 自己起嘅木門；鎖要有鑰匙
絕招同身體：
  perform [絕招] [人]（使出） 例如 使出御貓三撲；淨打 perform 用第一個識嘅絕招（要內力，有冷卻）
  fill <酒袋>（裝水）         喺水邊裝清水，喺客店向小二裝酒
  eat / drink（食、飲）       解毒丹解毒、醒酒湯醒酒；飲酒會醉，醉咗打唔準、行路會行錯
組隊同戰術：
  follow <玩家>（跟住）       佢行你就跟住行；follow none 唔再跟
  team with <玩家>（組隊）     兩個人都打就組成一隊，隊員跟住隊長；team leave 離隊
  guard <人>（保護）           有人打佢時你有機會擋喺前面；guard none 停
  charge <人>（衝鋒）          用 20 點氣搶先出手，第一擊特別準同重
  wimpy <百分比>               氣跌到呢個百分比以下自動逃走，例如 wimpy 30
  estimate <人>（估）          估吓對方有幾犀利
傾偈：
  shout <說話>（大叫）         全世界都聽到
  chat <說話>（閒聊）、rumor <說話>（謠言，唔會顯示邊個講）、tt <說話>（隊聊）
  tell <玩家> <說話>（私訊）   淨係佢收到，佢喺邊都得；reply <說話> 覆最後搵你嗰個
  whisper <玩家> <說話>（耳語） 同一間房，其他人只知你哋講咗悄悄話
  tune [頻道]                  開或者閂某個頻道（shout、chat、rumor、team、tell）；淨打 tune 睇狀態
  ignore [玩家]                唔再收某個玩家講嘅嘢；再打一次取消；淨打 ignore 睇名單
江湖技藝：
  backstab <人>（偷襲）       對方未打交時偷襲，成功就重擊兼令佢暈一陣；靠潛蹤術同敏捷
  berserk（拚命）             用 30 點神發狂一陣：出手重三成，但守得差
  sneak <方向>（潛行）         靜靜雞行過去，冇人察覺，兇獸一陣間都唔會撲你
  steal <物品|錢> from <人>（偷） 靠妙手同敏捷；失手會俾人捉住
  search（搜索）              喺野外搵草藥、靈芝
  identify <物品>（鑑定）      睇清楚件嘢有咩用
  study <書> [次數]（讀）      讀書學武功，要識字；說書先生教讀書識字同賣書
  heal [人]（醫）             用醫術幫人或者自己醫傷，醫術高可以逼毒
江湖生活：
  read [號碼]（睇告示）        睇廣場告示板；post <標題> <內容>（貼告示）
  clan（幫派）                 clan create <名>（開幫，五十兩）、clan invite <玩家>、clan join <名>、clan leave、clan say <說話>
  nick <綽號>                  改綽號；finger <玩家>（查）睇人哋資料；praise <玩家>（稱讚）
  keep / unkeep <物品>         保留住唔會賣、唔會 drop all；abandon <武功>（放棄）
  gain（進度）                 睇上次 gain 之後得咗幾多經驗同技能
任務：
  quest <人>（任務）        向人攞任務，或者 ask <人> about 任務；淨打 quest 睇手上嘅任務
  report（交差）            做完返去搵俾任務嗰個人交差
  giveup（放棄任務）        放棄手上嘅任務
  打鬥中行開有一半機會走得甩；死咗會喺城隍廟醒返，但會失去身上啲錢同少少經驗
  describe <描述>         寫自己嘅外觀
  retire <角色名>（歸隱）  放棄呢個角色，身上物品全部消失，重新建立角色
  ask <人> about <事>（問） 向人打聽，例如 ask 說書先生 about 五鼠；唔講事就會話你知可以問咩
  say <說話> 或者 '說話     講嘢
  emote <動作> 或者 :動作   做動作
起場景（要企喺自己鋪嘅木地板上面）：
  roomname <名>          改場景名
  roomdesc <描述>         寫場景描述
  detail <細節> <描述>     加細節，人哋可以 look <細節>
  undetail <細節>          刪除細節
多人（同朋友玩）：
  host（開房）            將而家嘅世界開放俾朋友，會顯示房號
  join <房號>（加入）      加入朋友嘅房
  bring（帶入）            加入之後，申請帶你嘅單機角色入去（要經評定）
  who（邊個）              睇邊個喺度
  leave（離開）            離開房，返去自己嘅世界
其他：map（地圖）開關小地圖、world（世界）切換世界、help（說明）`;

/** One command and every word for it (C.verbs, from data/verbs.ts). */
export interface VerbDef { id: string; words: string[] }

/** What the parser may know about the room, to split "問展昭御貓" into who and what. */
export interface ParseContext {
  /** Names (and other words) of the people here: NPCs, their titles and English ids, other players. */
  people?: string[];
}

const ASCII = /^[\x00-\x7f]*$/;

let verbIndex: { version: string; byWord: Map<string, string>; chinese: string[] } | null = null;
/** Command words, and social gestures as "social:<id>" (a command word wins over a gesture with the same word). */
function verbs(): { byWord: Map<string, string>; chinese: string[] } {
  const version = `${C.verbs.version}/${C.socials.version}`;
  if (verbIndex?.version !== version) {
    const byWord = new Map<string, string>();
    for (const s of C.socials.list()) for (const w of [s.id, ...s.words]) byWord.set(w.toLowerCase(), `social:${s.id}`);
    for (const v of C.verbs.list()) for (const w of v.words) byWord.set(w.toLowerCase(), v.id);
    const chinese = [...byWord.keys()].filter((w) => !ASCII.test(w)).sort((a, b) => b.length - a.length);
    verbIndex = { version, byWord, chinese };
  }
  return verbIndex;
}

const CN_DIGIT: Record<string, number> = { 零: 0, 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };

/** "30", "三十", "兩", "一百五十" -> number; null if it is not a number. */
export function parseNumber(s: string): number | null {
  const t = s.trim();
  if (/^\d+$/.test(t)) return Number(t);
  if (!t || !/^[零一二兩三四五六七八九十百千]+$/.test(t)) return null;
  let total = 0, cur = 0;
  for (const ch of t) {
    if (ch in CN_DIGIT) cur = CN_DIGIT[ch];
    else {
      const unit = ch === "十" ? 10 : ch === "百" ? 100 : 1000;
      total += (cur || 1) * unit;
      cur = 0;
    }
  }
  return total + cur;
}

const NUM = "[0-9零一二兩三四五六七八九十百千]+";
const UNIT = "(?:個|件|隻|次|下|碗|份|粒|塊|把|套|包|點|文)?";

/** Take a count off the end ("學劍 10", "練十次") or the front ("兩個饅頭") of some words. */
export function takeCount(text: string): { text: string; n?: number } {
  const t = text.trim();
  const end = t.match(new RegExp(`^(.*?[^0-9零一二兩三四五六七八九十百千\\s])\\s*(${NUM})\\s*${UNIT}$`));
  if (end && end[1].trim()) {
    const n = parseNumber(end[2]);
    if (n !== null) return { text: end[1].trim(), n };
  }
  const front = t.match(new RegExp(`^(${NUM})\\s*${UNIT}\\s*(.+)$`));
  if (front) {
    const n = parseNumber(front[1]);
    if (n !== null) return { text: front[2].trim(), n };
  }
  return { text: t };
}

/** Full-width letters and digits to plain ones, polite padding and end particles off. */
export function normalize(input: string): string {
  let s = input.replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, " ").trim();
  if (s.startsWith("'") || s.startsWith(":")) return s;
  s = s.replace(/[。！？!?，,]+$/, "").trim();
  const bare = s.replace(/^(?:(?:我想要|我想|我要|幫我|麻煩|請|試吓|試下)\s*)+/, "").replace(/\s*(啦|喇|吖|呀|囉|喎|一下|一吓)$/, "").trim();
  return bare || s;
}

/** The longest of `names` that `text` starts with. */
function startsWithName(text: string, names: string[]): string | null {
  let best: string | null = null;
  for (const n of names) if (n && text.toLowerCase().startsWith(n.toLowerCase()) && (!best || n.length > best.length)) best = n;
  return best;
}

/** Split "<who> <what>" when who may have no space after it: "展昭御貓", "xiao er about 展昭". */
export function splitTarget(rest: string, ctx: ParseContext): [string, string] {
  const about = rest.match(/^(.+?)\s+(?:about|關於)\s+(.+)$/i);
  if (about) return [about[1].trim(), about[2].trim()];
  const name = startsWithName(rest, ctx.people ?? []);
  if (name) return [rest.slice(0, name.length).trim(), rest.slice(name.length).replace(/^\s*(about|關於)\s*/i, "").trim()];
  const sp = rest.search(/\s/);
  return sp < 0 ? [rest, ""] : [rest.slice(0, sp), rest.slice(sp + 1).trim()];
}

/** The command at the start of a line: by its first word, or (Chinese) by the longest word it starts with. */
function splitVerb(line: string): { verb: string; rest: string } | null {
  const v = verbs();
  const space = line.search(/\s/);
  const first = (space < 0 ? line : line.slice(0, space)).toLowerCase();
  const byFirst = v.byWord.get(first);
  if (byFirst) return { verb: byFirst, rest: space < 0 ? "" : line.slice(space + 1).trim() };
  if (ASCII.test(line[0] ?? "")) return null;
  const word = v.chinese.find((w) => line.startsWith(w));
  return word ? { verb: v.byWord.get(word)!, rest: line.slice(word.length).trim() } : null;
}

/** "向展昭打聽御貓", "同王教頭比試", "跟展昭學劍": the person first, then the command. */
function personFirst(line: string, ctx: ParseContext): { verb: string; rest: string } | null {
  const lead = line.match(/^(向|同|跟|對|搵|揾|找)\s*/);
  if (!lead) return null;
  const after = line.slice(lead[0].length);
  const v = verbs();
  let who = startsWithName(after, ctx.people ?? []);
  let tail: string;
  if (who) tail = after.slice(who.length).trim();
  else {
    // no list of people: the person is everything before the first command word
    let at = -1, word = "";
    for (let i = 1; i < after.length && at < 0; i++) {
      const w = v.chinese.find((x) => after.startsWith(x, i));
      if (w) { at = i; word = w; }
    }
    if (at < 0) return null;
    who = after.slice(0, at).trim();
    tail = after.slice(at).trim();
    void word;
  }
  const sv = splitVerb(tail);
  if (!sv) return null;
  return { verb: sv.verb, rest: `${who} ${sv.rest}`.trim() };
}

/** Levenshtein distance, for "did you mean". */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

/** The command a word means (any word in C.verbs), or null. */
export function verbOf(word: string): string | null {
  return verbs().byWord.get(word.trim().toLowerCase()) ?? null;
}

/**
 * Teach the game a new word for a command (adds it to that C.verbs record). Returns false if the word is
 * empty, too long, a number, or already means a different command.
 */
export function teachWord(word: string, verb: string): boolean {
  const w = word.trim();
  const rec = C.verbs.get(verb);
  if (!rec || !w || [...w].length > 6 || /\s/.test(w) || parseNumber(w) !== null || parseDir(w)) return false;
  const now = verbOf(w);
  if (now) return now === verb;
  C.verbs.add({ ...rec, words: [...rec.words, w] });
  return true;
}

/** Commands worth offering for someone or something named in a line. */
const FOR_PERSON: [string, string][] = [["ask", "問"], ["fight", "打"], ["kill", "殺"], ["apprentice", "拜"], ["look", "睇"]];
const FOR_ITEM: [string, string][] = [["buy", "買"], ["sell", "賣"], ["eat", "食"], ["wield", "拎"], ["wear", "著"]];

function unknown(line: string, ctx: ParseContext): Parsed {
  const who = [...(ctx.people ?? [])].sort((a, b) => b.length - a.length).find((n) => n && line.includes(n));
  if (who) {
    const word = line.replace(who, "").trim();
    return {
      kind: "unknown", word,
      message: `唔肯定你想同${who}做咩，揀一個吖${word ? `（揀咗之後，我會記住「${word}」嘅意思）` : ""}：`,
      options: FOR_PERSON.map(([verb, zh]) => ({ label: `${zh}${who}`, line: `${verb} ${who}`, verb })),
    };
  }
  const itemWord = C.items.list().map((i) => i.name).sort((a, b) => b.length - a.length).find((n) => line.includes(n));
  if (itemWord) {
    const word = line.replace(itemWord, "").replace(new RegExp(NUM + UNIT), "").trim();
    return {
      kind: "unknown", word,
      message: `唔肯定你想點處理${itemWord}，揀一個吖${word ? `（揀咗之後，我會記住「${word}」嘅意思）` : ""}：`,
      options: FOR_ITEM.map(([verb, zh]) => ({ label: `${zh}${itemWord}`, line: `${verb} ${itemWord}`, verb })),
    };
  }
  const first = line.split(/\s/)[0].toLowerCase();
  if (ASCII.test(first) && first.length > 1) {
    let best = "", bd = 3;
    for (const w of verbs().byWord.keys()) {
      if (!ASCII.test(w)) continue;
      const dd = distance(first, w);
      if (dd < bd) { bd = dd; best = w; }
    }
    if (best) return { kind: "error", message: `冇「${first}」呢個指令。你係咪想打 ${best}？` };
  }
  return { kind: "error", message: `唔明「${line}」。打 help 睇說明，或者撳下面嘅掣。` };
}

export function parse(input: string, player: string, at: { x: number; y: number }, ctx: ParseContext = {}): Parsed {
  const offset = (d: DirId) => ({ x: at.x + DIRS[d].dx, y: at.y + DIRS[d].dy });
  const line = normalize(input);
  if (!line) return { kind: "look" };
  if (line.startsWith("'")) return { kind: "say", text: line.slice(1).trim() };
  if (line.startsWith(":")) return { kind: "emote", text: line.slice(1).trim() };

  // a direction alone: "n", "北", "北面", "向北", "向北行"
  const dirOnly = parseDir(line.replace(/(行|走|去)$/, ""));
  if (dirOnly) return { kind: "action", action: { type: "move", player, dir: dirOnly } };

  const sv = personFirst(line, ctx) ?? splitVerb(line);
  if (!sv) return unknown(line, ctx);
  const { verb } = sv;
  const rest = sv.rest;
  const args = rest.split(/\s+/).filter(Boolean);

  if (verb.startsWith("social:")) {
    return { kind: "action", action: { type: "social", player, social: verb.slice(7), target: rest || undefined } };
  }
  switch (verb) {
    case "go": {
      const d = parseDir(rest);
      return d ? { kind: "action", action: { type: "move", player, dir: d } } : { kind: "error", message: "去邊個方向？例如 go north、去北" };
    }
    case "look":
      return { kind: "look", target: rest || undefined };
    case "inventory":
      return { kind: "inventory" };
    case "score":
      return { kind: "score" };
    case "hp":
      return { kind: "hp" };
    case "time":
      return { kind: "time" };
    case "socials":
      return { kind: "socials" };
    case "dazuo": case "tuna": {
      const amount = parseNumber(rest.replace(/點$/, "")) ?? takeCount(rest).n;
      return amount && amount > 0 ? { kind: "action", action: { type: verb, player, amount } }
        : { kind: "error", message: `用法：${verb} <數量>，例如 ${verb} 30、${verb === "dazuo" ? "打坐" : "吐納"}三十` };
    }
    case "ask": {
      if (!rest) return { kind: "error", message: "問邊個？例如 問展昭御貓、ask 展昭 about 御貓" };
      const [who, topic] = splitTarget(rest, ctx);
      return { kind: "action", action: { type: "ask", player, target: who, topic } };
    }
    case "skills":
      return { kind: "skills", target: rest || undefined };
    case "apprentice": {
      const who = rest.replace(/\s*(為師|做師父|做師傅|做老師)$/, "").trim();
      return who ? { kind: "action", action: { type: "apprentice", player, target: who } } : { kind: "error", message: "拜邊個為師？例如 拜展昭為師" };
    }
    case "learn": {
      // learn <npc> <skill> [n] | learn <skill> from <npc> [n] | 學王教頭基本拳腳十次
      const c = takeCount(rest);
      const from = c.text.match(/^(.+?)\s+(?:from|從)\s+(.+)$/i);
      let [who, what] = from ? [from[2].trim(), from[1].trim()] : splitTarget(c.text, ctx);
      if (!from && findSkill(who) && what && !findSkill(what)) [who, what] = [what, who];
      const skill = what ? findSkill(what) : null;
      if (!who || !skill) return { kind: "error", message: "用法：學 <人> <武功> [次數]，例如 學王教頭基本拳腳十次、learn 王教頭 unarmed 10" };
      return { kind: "action", action: { type: "learn", player, target: who, skill, times: c.n } };
    }
    case "practice": {
      const c = takeCount(rest);
      const skill = c.text ? findSkill(c.text) : null;
      if (!skill) return { kind: "error", message: "用法：練 <基本武功> [次數]，例如 練劍十次、practice sword 10" };
      return { kind: "action", action: { type: "practice", player, skill, times: c.n } };
    }
    case "enable": {
      if (!args.length) return { kind: "skills" };
      if (args.length === 1) return { kind: "error", message: "用法：enable <基本武功> <特殊武功>，例如 enable sword 南俠劍法；enable sword none 取消" };
      const basic = findSkill(args[0]);
      const none = ["none", "無", "冇"].includes(args[1].toLowerCase());
      const special = none ? null : findSkill(args.slice(1).join(" "));
      if (!basic || (!none && !special)) return { kind: "error", message: "用法：enable <基本武功> <特殊武功>，例如 enable sword 南俠劍法；enable sword none 取消" };
      return { kind: "action", action: { type: "enable", player, basic, special } };
    }
    case "kill": case "fight":
      return rest ? { kind: "action", action: { type: verb, player, target: rest } }
        : { kind: "error", message: verb === "kill" ? "殺邊個？例如 殺野狗" : "同邊個打？例如 打王教頭" };
    case "jiali": {
      const n = parseNumber(rest) ?? takeCount(rest).n;
      return n !== undefined && n !== null ? { kind: "action", action: { type: "jiali", player, amount: n } } : { kind: "error", message: "用法：加力 <數>，例如 加力5；加力0 唔加力" };
    }
    case "exert":
      return { kind: "action", action: { type: "exert", player } };
    case "list":
      return { kind: "list" };
    case "buy": case "sell": {
      const c = takeCount(rest);
      const item = findItem(c.text);
      return item ? { kind: "action", action: { type: verb, player, item, count: c.n } }
        : { kind: "error", message: `${verb === "buy" ? "買" : "賣"}咩？例如 ${verb === "buy" ? "買兩個饅頭" : "賣鐵 3"}` };
    }
    case "deposit": case "withdraw": {
      const all = ["all", "全部", "晒", "所有"].includes(rest.toLowerCase()) || rest === "" && false;
      const amount = all ? "all" : parseNumber(rest.replace(/文$/, "")) ?? takeCount(rest).n;
      return amount === "all" || (typeof amount === "number" && amount > 0) ? { kind: "action", action: { type: verb, player, amount } }
        : { kind: "error", message: `用法：${verb === "deposit" ? "存" : "取"} <文數> 或者 全部，100 文 = 1 兩白銀` };
    }
    case "wield": case "wear": case "eat": {
      const item = findItem(rest);
      return item ? { kind: "action", action: { type: verb, player, item } } : { kind: "error", message: `${verb === "eat" ? "食" : verb === "wear" ? "著" : "拎"}咩？` };
    }
    case "unwield":
      return { kind: "action", action: { type: "unwield", player } };
    case "remove":
      return { kind: "action", action: { type: "remove", player } };
    case "halt":
      return { kind: "action", action: { type: "halt", player } };
    case "perform": {
      // perform <絕招> [人] | 使出御貓三撲 | pf 御貓三撲 野狗
      const [name, who] = rest.split(/\s+/);
      return { kind: "action", action: { type: "perform", player, name: name ?? "", ...(who ? { target: who } : {}) } };
    }
    case "fill": {
      const item = findItem(rest) ?? C.items.find((i) => !!i.liquid)?.id ?? null;
      return item ? { kind: "action", action: { type: "fill", player, item } } : { kind: "error", message: "裝邊樣？例如 fill 酒袋" };
    }
    case "follow": {
      const t = rest.replace(/^(住)/, "").trim();
      return { kind: "action", action: { type: "follow", player, ...(t && !["none", "冇", "唔跟"].includes(t) ? { target: t } : {}) } };
    }
    case "team": {
      if (["leave", "離開", "退出"].includes(rest)) return { kind: "action", action: { type: "team", player, op: "leave" } };
      const t = rest.replace(/^(with|同)\s*/i, "").trim();
      return t ? { kind: "action", action: { type: "team", player, op: "with", target: t } } : { kind: "error", message: "用法：team with <玩家>（兩個人都要打），team leave 離隊" };
    }
    case "guard":
      return { kind: "action", action: { type: "guard", player, ...(rest && !["none", "cancel", "冇"].includes(rest) ? { target: rest } : {}) } };
    case "charge":
      return rest ? { kind: "action", action: { type: "charge", player, target: rest } } : { kind: "error", message: "衝向邊個？例如 衝鋒山賊" };
    case "wimpy": {
      const n = parseNumber(rest.replace(/%$/, ""));
      return n !== null ? { kind: "action", action: { type: "wimpy", player, percent: n } } : { kind: "error", message: "用法：wimpy <百分比>，例如 wimpy 30；wimpy 0 唔逃" };
    }
    case "estimate":
      return rest ? { kind: "estimate", target: rest } : { kind: "error", message: "估邊個？例如 估山賊" };
    case "shout":
      return rest ? { kind: "action", action: { type: "shout", player, text: rest } } : { kind: "error", message: "你想叫咩？" };
    case "chat": case "rumor": case "teamtalk": {
      const channel = verb === "teamtalk" ? "team" : verb;
      return rest ? { kind: "action", action: { type: "channel", player, channel, text: rest } } : { kind: "error", message: "你想講咩？" };
    }
    case "tell": case "whisper": {
      // tell <玩家> <說話> | 話俾阿強知今晚見
      const [who, text] = splitTarget(rest, ctx);
      const t = text.replace(/^知\s*/, "");
      return who && t ? { kind: "action", action: { type: verb, player, target: who, text: t } } : { kind: "error", message: `用法：${verb} <玩家> <說話>` };
    }
    case "reply":
      return rest ? { kind: "reply", text: rest } : { kind: "error", message: "覆咩？" };
    case "tune":
      return { kind: "tune", channel: rest || undefined };
    case "ignore":
      return { kind: "ignore", target: rest || undefined };
    case "backstab":
      return rest ? { kind: "action", action: { type: "backstab", player, target: rest } } : { kind: "error", message: "偷襲邊個？" };
    case "berserk":
      return { kind: "action", action: { type: "berserk", player } };
    case "sneak": {
      const d = parseDir(rest);
      return d ? { kind: "action", action: { type: "sneak", player, dir: d } } : { kind: "error", message: "潛行去邊？例如 潛行北" };
    }
    case "steal": {
      // steal <item|money> from <npc> | 偷小二錢 | 偷楊老闆嘅解毒丹
      const m = rest.match(/^(.+?)\s+from\s+(.+)$/i);
      const [who, what] = m ? [m[2], m[1]] : splitTarget(rest.replace(/嘅/, " "), ctx);
      const w = what.replace(/^嘅/, "").trim();
      const item = !w || /^(money|錢|銀|銅錢)$/i.test(w) ? "money" : findItem(w);
      return who && item ? { kind: "action", action: { type: "steal", player, target: who, item } } : { kind: "error", message: "偷邊個嘅咩？例如 偷小二錢、steal 解毒丹 from 楊老闆" };
    }
    case "search":
      return { kind: "action", action: { type: "search", player } };
    case "identify": {
      const item = findItem(rest);
      return item ? { kind: "identify", item } : { kind: "error", message: "鑑定咩？" };
    }
    case "study": {
      const c = takeCount(rest);
      const item = findItem(c.text.replace(/^(本)/, ""));
      return item ? { kind: "action", action: { type: "study", player, item, times: c.n } } : { kind: "error", message: "讀邊本書？例如 讀拳經十次" };
    }
    case "heal":
      return { kind: "action", action: { type: "heal", player, ...(rest && !["自己", "me", "self"].includes(rest) ? { target: rest } : {}) } };
    case "post": {
      const [title, ...text] = args;
      return title && text.length ? { kind: "action", action: { type: "post", player, title, text: text.join(" ") } }
        : { kind: "error", message: "用法：post <標題> <內容>，例如 post 求購 收靈芝，價錢好傾" };
    }
    case "read": {
      const n = parseNumber(rest.replace(/^(board|告示|號)/, "").replace(/號$/, "").trim());
      return { kind: "board", ...(n !== null ? { id: n } : {}) };
    }
    case "clan": {
      const [op, ...more] = args;
      const name = more.join(" ");
      if (!op) return { kind: "clan" };
      const ops: Record<string, "create" | "invite" | "join" | "leave" | "say"> = { create: "create", invite: "invite", join: "join", leave: "leave", say: "say" };
      return ops[op] ? { kind: "action", action: { type: "clan", player, op: ops[op], ...(name ? { name } : {}) } }
        : { kind: "error", message: "用法：clan create/invite/join/leave/say …；淨打 clan 睇幫派" };
    }
    case "clancreate": case "claninvite": case "clanjoin": case "clanleave": case "clansay": {
      const op = verb.slice(4) as "create" | "invite" | "join" | "leave" | "say";
      return { kind: "action", action: { type: "clan", player, op, ...(rest ? { name: rest } : {}) } };
    }
    case "nick":
      return { kind: "action", action: { type: "nick", player, nick: rest } };
    case "keep": case "unkeep": {
      const item = findItem(rest);
      return item ? { kind: "action", action: { type: "keep", player, item, on: verb === "keep" } } : { kind: "error", message: "保留咩？" };
    }
    case "abandon": {
      const [w, confirm] = args;
      const skill = w ? findSkill(w) : null;
      return skill ? { kind: "action", action: { type: "abandon", player, skill, ...(confirm ? { confirm } : {}) } } : { kind: "error", message: "放棄邊門武功？" };
    }
    case "praise":
      return rest ? { kind: "action", action: { type: "praise", player, target: rest } } : { kind: "error", message: "讚邊個？" };
    case "finger":
      return rest ? { kind: "finger", target: rest } : { kind: "error", message: "查邊個？" };
    case "gain":
      return { kind: "gain" };
    case "get": {
      // get <item|all> [n] [from <bag>] | 執饅頭 | 由布袋攞饅頭
      const m = rest.match(/^(.+?)\s*(?:from|由|從)\s*(.+)$/i);
      const bag = m ? findItem(m[2]) : undefined;
      const c = takeCount(m ? m[1] : rest);
      const all = ["all", "全部", "晒", "所有", ""].includes(c.text.toLowerCase());
      const item = all ? "all" : findItem(c.text);
      if (!item || (m && !bag)) return { kind: "error", message: "執咩？例如 執饅頭、get all、get 饅頭 from 布袋" };
      return { kind: "action", action: { type: "get", player, item, count: c.n, ...(bag ? { from: bag } : {}) } };
    }
    case "drop": {
      const c = takeCount(rest);
      const item = ["all", "全部", "晒", "所有"].includes(c.text.toLowerCase()) ? "all" : findItem(c.text);
      return item ? { kind: "action", action: { type: "drop", player, item, count: c.n } } : { kind: "error", message: "放低咩？例如 放低狗皮、drop all" };
    }
    case "put": {
      const m = rest.match(/^(.+?)\s*(?:in|into|入|入去|落)\s*(.+)$/i);
      const c = m ? takeCount(m[1]) : null;
      const item = c ? findItem(c.text) : null;
      const into = m ? findItem(m[2]) : null;
      return item && into ? { kind: "action", action: { type: "put", player, item, count: c!.n, into } }
        : { kind: "error", message: "用法：put <物品> in <袋>，例如 放饅頭入布袋" };
    }
    case "give": {
      // give <item> [n] to <who> | give <who> <item> | 俾小二兩個饅頭 | 送展昭100文
      const to = rest.match(/^(.+?)\s+to\s+(.+)$/i);
      const [who, what] = to ? [to[2].trim(), to[1].trim()] : splitTarget(rest, ctx);
      const c = takeCount(what);
      const moneyWord = /^(money|錢|銅錢|文|文錢|銀|銀両|銀兩)$/i.test(c.text) || (/^\d+$/.test(what.replace(/文$|文錢$/, "")) && /文/.test(what));
      const item = moneyWord ? "money" : findItem(c.text);
      if (!who || !item) return { kind: "error", message: "俾咩俾邊個？例如 俾小二兩個饅頭、送展昭100文、give 饅頭 to 小二" };
      return { kind: "action", action: { type: "give", player, target: who, item, count: c.n } };
    }
    case "open": case "close": case "lock": case "unlock": {
      const d = parseDir(rest.replace(/(道門|度門|扇門|門)/g, "").trim() || "");
      return d ? { kind: "action", action: { type: "door", player, dir: d, op: verb } }
        : { kind: "error", message: "邊個方向嘅門？例如 開門北、close s、lock e" };
    }
    case "quest":
      return rest ? { kind: "action", action: { type: "quest", player, target: rest.replace(/^(搵|揾|向|問)/, "").trim() } } : { kind: "quest" };
    case "report":
      return { kind: "action", action: { type: "report", player, target: rest || undefined } };
    case "giveup":
      return { kind: "action", action: { type: "giveup", player } };
    case "recipes":
      return { kind: "recipes" };
    case "help":
      return { kind: "help" };
    case "map":
      return { kind: "map" };
    case "worlds":
      return { kind: "worlds" };
    case "host":
      return { kind: "host" };
    case "join":
      return /^[a-z0-9]{6}$/i.test(args[0] ?? "") ? { kind: "join", code: args[0].toLowerCase() } : { kind: "error", message: "用法：join <6 個字母嘅房號>" };
    case "leave":
      return { kind: "leave" };
    case "who":
      return { kind: "who" };
    case "bring":
      return { kind: "export" };
    case "say":
      return rest ? { kind: "say", text: rest } : { kind: "error", message: "你想講咩？" };
    case "emote":
      return rest ? { kind: "emote", text: rest } : { kind: "error", message: "你想做咩動作？" };
    case "dig": {
      const d = parseDir(rest);
      if (!d) return { kind: "error", message: "掘邊個方向？例如 掘東、dig e" };
      return { kind: "action", action: { type: "dig", player, ...offset(d) } };
    }
    case "place": {
      // 放饅頭入布袋: put into a bag
      const into = rest.match(/^(.+?)\s*(?:入|落)去?\s*(.+)$/);
      if (into && C.items.get(findItem(into[2]) ?? "")?.container) {
        const c = takeCount(into[1]);
        const item = findItem(c.text);
        if (item) return { kind: "action", action: { type: "put", player, item, count: c.n, into: findItem(into[2])! } };
      }
      // place <item> <dir> | 放木板北 | 放木板喺北面
      const m = rest.match(/^(.+?)\s*(?:喺|在|去|向)?\s*((?:向|往)?[東南西北nsew](?:面|邊)?|north|south|east|west)$/i);
      const d = m ? parseDir(m[2]) : null;
      const item = m ? findItem(m[1]) : null;
      if (!d || !item) return { kind: "error", message: "用法：放 <物品> <方向>，例如 放木板北、place 木板 n" };
      return { kind: "action", action: { type: "place", player, item, ...offset(d) } };
    }
    case "craft": {
      const item = findItem(takeCount(rest).text);
      const recipe = C.recipes.find((r) => r.output.item === item);
      if (!recipe) return { kind: "error", message: "合成咩？打 recipes 睇配方。" };
      return { kind: "action", action: { type: "craft", player, recipe: recipe.id } };
    }
    case "retire":
      return { kind: "action", action: { type: "retire", player, confirm: rest } };
    case "describe":
      return rest ? { kind: "action", action: { type: "describe", player, text: rest.replace(/\\n/g, "\n") } }
        : { kind: "error", message: "用法：describe <描述>" };
    case "roomname":
      return { kind: "action", action: { type: "scene", player, field: "name", text: rest } };
    case "roomdesc":
      return { kind: "action", action: { type: "scene", player, field: "desc", text: rest.replace(/\\n/g, "\n") } };
    case "detail": {
      const [k, ...t] = args;
      return { kind: "action", action: { type: "scene", player, field: "detail", key: k, text: t.join(" ") } };
    }
    case "undetail":
      return { kind: "action", action: { type: "scene", player, field: "undetail", key: args[0], text: "" } };
  }
  return unknown(line, ctx);
}
