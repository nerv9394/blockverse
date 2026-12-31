// Turns typed MUD commands into Actions (which change the game) or views (which only read it).
// English commands follow ES2/LPMud habits; Chinese aliases are accepted too.
import { MATES } from "./data/mates.js";
import { HELP_TOPICS, type HelpTopic } from "./data/help.js";
import { C } from "./content.js";
import type { Action } from "./game.js";
import { DIRS, type DirId } from "./rooms.js";
import { findSkill, isBasic } from "./skills.js";

import { t as tr } from "./i18n.js";
export type Parsed =
  | { kind: "action"; action: Action }
  | { kind: "look"; target?: string }
  | { kind: "inventory" }
  | { kind: "score" }
  | { kind: "hp" }
  | { kind: "skills"; target?: string }
  | { kind: "list" }
  | { kind: "home" }
  | { kind: "quest" }
  | { kind: "estimate"; target: string }
  | { kind: "reply"; text: string }
  | { kind: "identify"; item: string }
  | { kind: "board"; id?: number }
  | { kind: "sagas"; id?: string }
  | { kind: "finger"; target: string }
  | { kind: "clan" }
  | { kind: "gain" }
  | { kind: "rank" }
  | { kind: "tune"; channel?: string }
  | { kind: "ignore"; target?: string }
  | { kind: "time" }
  | { kind: "guide" }
  | { kind: "mainline" }
  /** 軍師: a question in one's own words, or none (what to do now). */
  | { kind: "advise"; text: string }
  | { kind: "socials" }
  | { kind: "recipes" }
  | { kind: "help"; topic?: string }
  | { kind: "map" }
  | { kind: "worlds" }
  | { kind: "host"; pass?: string }
  | { kind: "join"; code: string; pass?: string }
  | { kind: "leave" }
  /** The room server: list, `new [密碼]`, `<房號> <密碼>`, `server <網址>`. */
  | { kind: "online"; op: "list" | "new" | "join" | "server"; code?: string; pass?: string; url?: string }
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
  const some = C.items.filter((i) => (!i.grade || w.includes(i.name)) && (i.name.includes(w) || (w.length > 1 && w.includes(i.name))));
  // "鐵劍" also contains "鐵": prefer the longest name inside the words, then a unique partial match
  if (some.length > 1) {
    const inside = some.filter((i) => w.includes(i.name)).sort((a, b) => b.name.length - a.name.length);
    if (inside.length && inside[0].name.length > (inside[1]?.name.length ?? 0)) return inside[0].id;
  }
  return some.length === 1 ? some[0].id : null;
}

/** The whole help, page by page (data/help.ts). */
export const HELP = HELP_TOPICS.map((t) => `【${t.title}】\n${t.lines.map((l) => `  ${l}`).join("\n")}`).join("\n\n");
export const helpTopic = (word: string): HelpTopic | undefined =>
  HELP_TOPICS.find((t) => t.id === word || t.title === word || t.words.some((w) => w.toLowerCase() === word.toLowerCase()));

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
const UNIT = "(?:個|件|隻|次|下|碗|份|粒|塊|把|套|包|點|文|人|名|擔)?";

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

/** An English sentence that begins with "I": its first word is no command. */
export const SENTENCE = /^i(?:'m|'d|'ll|\s+[a-z])/i;

/** Commands worth offering for someone or something named in a line. */
const FOR_PERSON: [string, string][] = [["ask", "問"], ["fight", "打"], ["kill", "殺"], ["apprentice", "拜"], ["look", "看"]];
const FOR_ITEM: [string, string][] = [["buy", "買"], ["sell", "賣"], ["eat", "吃"], ["wield", "拿"], ["wear", "穿"]];

function unknown(line: string, ctx: ParseContext): Parsed {
  const who = [...(ctx.people ?? [])].sort((a, b) => b.length - a.length).find((n) => n && line.includes(n));
  if (who) {
    const word = line.replace(who, "").trim();
    return {
      kind: "unknown", word,
      message: tr("不確定你想對{0}做什麼，選一個吧{1}：", who, word ? tr("（選了之後，我會記住「{0}」的意思）", word) : ""),
      options: FOR_PERSON.map(([verb, zh]) => ({ label: `${zh}${who}`, line: `${verb} ${who}`, verb })),
    };
  }
  const itemWord = C.items.list().map((i) => i.name).sort((a, b) => b.length - a.length).find((n) => line.includes(n));
  if (itemWord) {
    const word = line.replace(itemWord, "").replace(new RegExp(NUM + UNIT), "").trim();
    return {
      kind: "unknown", word,
      message: tr("不確定你想怎麼處理{0}，選一個吧{1}：", itemWord, word ? tr("（選了之後，我會記住「{0}」的意思）", word) : ""),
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
    if (best) return { kind: "error", message: tr("沒有「{0}」這個指令。你是不是想打 {1}？", first, best) };
  }
  return { kind: "error", message: tr("看不懂「{0}」。打 help 看說明，或者按下面的按鈕。", line) };
}

/** 看牆, 看詩, 讀牆上的字… and in English look at the wall, read the poem, what does the wall say: whatever is written here (rules/saga.ts). */
const WALL = new RegExp("^(?:去|再|細|仔細|抬頭)?(?:看看|看一看|看一下|看下|睇下|睇睇|讀一讀|讀讀|看|睇|讀|读|念|唸|瞧|觀)\\s*(?:那|這|呢|嗰)?(?:一?[面首道堵幅根])?(?:"
  + "(?:粉|白|石|樓|四)?(?:牆壁|墻壁|墙壁|牆|墻|墙|壁|柱子|柱)(?:上|上面)?(?:的|嘅)?(?:題詩|題字|詩詞|詩|诗|字)?|(?:反|題|题)?(?:詩詞|詩|诗|題字|题字|題壁)|(?:牆|墙|墻|壁|柱)?(?:上|上面)?(?:的|嘅)?字)$"
  + "|^(?:please |can i |could i |may i |i want to |i'd like to |let me |try to |go )*(?:look|read|see|view|examine|inspect|check|study|show me|translate|l|x|ex)(?: [a-z']+){0,5} (?:walls?|poems?|verses?|poetry|inscriptions?|graffiti|calligraphy|writings?|pillars?)(?: [a-z']+){0,5}$"
  + "|^(?:read|look at) (?:the )?words$|^what(?:'s| is| does| do)(?: [a-z']+){0,4} (?:walls?|poems?|verses?|writings?|pillars?)(?: [a-z]+){0,2}$", "i");

export function parse(input: string, player: string, at: { x: number; y: number }, ctx: ParseContext = {}): Parsed {
  const offset = (d: DirId) => ({ x: at.x + DIRS[d].dx, y: at.y + DIRS[d].dy });
  const line = normalize(input);
  if (!line) return { kind: "look" };
  if (line.startsWith("'")) return { kind: "say", text: line.slice(1).trim() };
  if (line.startsWith(":")) return { kind: "emote", text: line.slice(1).trim() };

  // a direction alone: "n", "北", "北面", "向北", "向北行"
  const dirOnly = parseDir(line.replace(/(行|走|去)$/, ""));
  if (dirOnly) return { kind: "action", action: { type: "move", player, dir: dirOnly } };

  if (WALL.test(line)) return { kind: "action", action: { type: "saga", player, op: "wall", id: "" } };
  // "i want to…" is a sentence, not the bag (i)
  if (SENTENCE.test(line)) return unknown(line, ctx);
  // 考店小二劍法, 教店小二基本拳腳: only when it names someone here and an art (教 also stands in 王教頭's name)
  const drill = line.match(/^(考考|考|教)(?!武功)(.+)$/);
  if (drill) { const [who, what] = splitTarget(drill[2], ctx), skill = what ? findSkill(what) : null; if (who && skill) return { kind: "action", action: { type: drill[1] === "教" ? "teach" : "exam", player, target: who, skill } }; }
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
      return d ? { kind: "action", action: { type: "move", player, dir: d } } : { kind: "error", message: tr("往哪個方向走？例如 go north、去北") };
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
    case "advise":
      return { kind: "advise", text: rest };
    case "mainline":
      return { kind: "mainline" };
    case "guide":
      return { kind: "guide" };
    case "socials":
      return { kind: "socials" };
    case "dazuo": case "tuna": {
      const amount = parseNumber(rest.replace(/點$/, "")) ?? takeCount(rest).n;
      return amount && amount > 0 ? { kind: "action", action: { type: verb, player, amount } }
        : { kind: "error", message: tr("用法：{0} <數量>，例如 {1} 30、{2}三十", verb, verb, verb === "dazuo" ? tr("打坐") : tr("吐納")) };
    }
    case "ask": {
      if (!rest) return { kind: "error", message: tr("問誰？例如 問展昭御貓、ask 展昭 about 御貓") };
      const [who, topic] = splitTarget(rest, ctx);
      return { kind: "action", action: { type: "ask", player, target: who, topic } };
    }
    case "skills":
      return { kind: "skills", target: rest || undefined };
    case "apprentice": {
      const who = rest.replace(/\s*(為師|做師父|做師傅|做老師)$/, "").trim();
      return who ? { kind: "action", action: { type: "apprentice", player, target: who } } : { kind: "error", message: tr("拜誰為師？例如 拜展昭為師") };
    }
    case "farewell":
      return rest ? { kind: "action", action: { type: "farewell", player, target: rest.trim() } } : { kind: "error", message: tr("辭別哪位師父？例如 辭別展昭") };
    case "learn": {
      // learn <npc> <skill> [n] | learn <skill> from <npc> [n] | 學王教頭基本拳腳十次
      const c = takeCount(rest);
      const from = c.text.match(/^(.+?)\s+(?:from|從)\s+(.+)$/i);
      let [who, what] = from ? [from[2].trim(), from[1].trim()] : splitTarget(c.text, ctx);
      if (!from && findSkill(who) && what && !findSkill(what)) [who, what] = [what, who];
      const skill = what ? findSkill(what) : null;
      if (!who || !skill) return { kind: "error", message: tr("用法：學 <人> <武功> [次數]，例如 學王教頭基本拳腳十次、learn 王教頭 unarmed 10") };
      return { kind: "action", action: { type: "learn", player, target: who, skill, times: c.n } };
    }
    case "exam": case "teach": {
      const [who, what] = splitTarget(rest, ctx), skill = what ? findSkill(what) : null;
      return who && skill ? { kind: "action", action: { type: verb, player, target: who, skill } }
        : { kind: "error", message: verb === "exam" ? tr("用法：考 <人> <武功>，例如 考店小二劍法") : tr("用法：教 <人> <武功>，例如 教店小二基本拳腳") };
    }
    case "stand":
      return { kind: "action", action: { type: "stand", player, on: !/^(?:off|no|關|不)/i.test(rest) } };
    case "practice": {
      const c = takeCount(rest);
      const skill = c.text ? findSkill(c.text) : null;
      if (!skill) return { kind: "error", message: tr("用法：練 <基本武功> [次數]，例如 練劍十次、practice sword 10") };
      return { kind: "action", action: { type: "practice", player, skill, times: c.n } };
    }
    case "enable": {
      if (!args.length) return { kind: "skills" };
      // only a special named: on every basic it serves (owner 2026-12-16: 激發燕子飛; one art may serve several basics at once)
      if (args.length === 1) {
        const only = findSkill(args[0]);
        if (only && !isBasic(only)) return { kind: "action", action: { type: "enable", player, special: only } };
        return { kind: "error", message: tr("用法：enable <基本武功> <特殊武功>，例如 enable sword 南俠劍法；enable sword none 取消") };
      }
      const basic = findSkill(args[0]);
      const none = ["none", "無", "冇"].includes(args[1].toLowerCase());
      const special = none ? null : findSkill(args.slice(1).join(" "));
      if (!basic || (!none && !special)) return { kind: "error", message: tr("用法：enable <基本武功> <特殊武功>，例如 enable sword 南俠劍法；enable sword none 取消") };
      return { kind: "action", action: { type: "enable", player, basic, special } };
    }
    case "kill": case "fight":
      return rest ? { kind: "action", action: { type: verb, player, target: rest } }
        : { kind: "error", message: verb === "kill" ? tr("殺誰？例如 殺野狗") : tr("跟誰打？例如 打王教頭") };
    case "jiali": {
      const n = parseNumber(rest) ?? takeCount(rest).n;
      return n !== undefined && n !== null ? { kind: "action", action: { type: "jiali", player, amount: n } } : { kind: "error", message: tr("用法：加力 <數>，例如 加力5；加力0 不加力") };
    }
    case "haggle": return rest ? { kind: "action", action: { type: "haggle", player, target: rest, op: "start" } } : { kind: "error", message: tr("跟誰講價？例如 講價楊老闆") };
    case "stance": {
      const w = rest.trim().toLowerCase();
      const form = /剛|刚|gang|hard|heavy/.test(w) ? "gang" : /快|kuai|quick|fast/.test(w) ? "kuai" : /巧|qiao|feint|trick/.test(w) ? "qiao" : null;
      return { kind: "action", action: { type: "stance", player, form } };
    }
    case "sleep":
      return { kind: "action", action: { type: "sleep", player } };
    case "campfire":
      return { kind: "action", action: { type: "campfire", player } };
    case "home": {
      // 立業 <name>: settles here; more is done on its page
      const name = rest.trim(); return name ? { kind: "action", action: { type: "home", player, op: "found", name } } : { kind: "home" };
    }
    case "exert":
      return { kind: "action", action: { type: "exert", player } };
    case "list":
      return { kind: "list" };
    case "buy": case "sell": {
      const c = takeCount(rest);
      const item = findItem(c.text);
      return item ? { kind: "action", action: { type: verb, player, item, count: c.n } }
        : { kind: "error", message: tr("{0}什麼？例如 {1}", verb === "buy" ? tr("買") : tr("賣"), verb === "buy" ? tr("買兩個饅頭") : tr("賣鐵 3")) };
    }
    case "deposit": case "withdraw": {
      const all = ["all", "全部", "晒", "所有"].includes(rest.toLowerCase()) || rest === "" && false;
      const amount = all ? "all" : parseNumber(rest.replace(/文$/, "")) ?? takeCount(rest).n;
      return amount === "all" || (typeof amount === "number" && amount > 0) ? { kind: "action", action: { type: verb, player, amount } }
        : { kind: "error", message: tr("用法：{0} <文數> 或者 全部，100 文 = 1 兩白銀", verb === "deposit" ? tr("存") : tr("取")) };
    }
    case "wield": case "wear": case "eat": {
      const item = findItem(rest);
      return item ? { kind: "action", action: { type: verb, player, item } } : { kind: "error", message: tr("{0}什麼？", verb === "eat" ? tr("吃") : verb === "wear" ? tr("穿") : tr("拿")) };
    }
    case "unwield":
      return { kind: "action", action: { type: "unwield", player } };
    case "remove":
      return { kind: "action", action: { type: "remove", player, ...(findItem(rest) ? { item: findItem(rest)! } : {}) } };
    case "melee": { // 混戰 5 / 混戰 開始 / 混戰 下台
      const w = rest.trim(), n = parseNumber(w) ?? undefined; return { kind: "action", action: { type: "melee", player, op: /^(begin|開始|敲鑼)$/.test(w) ? "begin" : /^(leave|下台)$/.test(w) ? "leave" : "join", ...(n ? { n } : {}) } };
    }
    case "trial": case "gift":
      return { kind: "action", action: { type: verb, player } };
    case "night": { // night / night take <id> / night back
      const [op, id] = rest.split(/\s+/);
      return { kind: "action", action: { type: "night", player, op: op === "take" || op === "back" ? op : "start", ...(id ? { id } : {}) } };
    }
    case "picture": { // picture make <beast> <who,who> / picture grind <grade> [beast] / picture again <quest>
      const [op, id, more] = rest.split(/\s+/);
      return op === "make" ? { kind: "action", action: { type: "picture", player, op, id: id ?? "", text: more ?? "" } } : op === "again" ? { kind: "action", action: { type: "picture", player, op, id: id ?? "" } }
        : op === "grind" ? { kind: "action", action: { type: "picture", player, op, n: Math.floor(Number(id)) || 0, ...(more ? { how: more } : {}) } } : { kind: "error", message: tr("背包裡有一頁「群英圖」：把一道獸紋和兩三個有牽連的人合成一幅，帶在身上。") };
    }
    case "temper": {
      const item = findItem(rest);
      return item ? { kind: "action", action: { type: "temper", player, item } } : { kind: "error", message: tr("淬煉什麼？例如：淬煉 鋼刀") };
    }
    case "choose": {
      const [quest, n] = rest.split(/\s+/);
      return /^\d+$/.test(n ?? "") ? { kind: "action", action: { type: "choose", player, id: quest, n: Number(n) } } : { kind: "error", message: tr("按眼前的按鈕就行。") };
    }
    case "recall":
      return { kind: "action", action: { type: "recall", player } };
    case "halt":
      return { kind: "action", action: { type: "halt", player } };
    case "block": case "evade": case "rush":
      return { kind: "action", action: { type: "answer", player, how: verb === "evade" ? "dodge" : verb } };
    case "perform": {
      // perform <絕招> [人] | 使出御貓三撲 | pf 御貓三撲 野狗
      const [name, who] = rest.split(/\s+/);
      return { kind: "action", action: { type: "perform", player, name: name ?? "", ...(who ? { target: who } : {}) } };
    }
    case "fill": {
      const item = findItem(rest) ?? C.items.find((i) => !!i.liquid)?.id ?? null;
      return item ? { kind: "action", action: { type: "fill", player, item } } : { kind: "error", message: tr("裝什麼？例如 fill 酒袋") };
    }
    case "follow": {
      const t = rest.replace(/^(住)/, "").trim();
      return { kind: "action", action: { type: "follow", player, ...(t && !["none", "冇", "唔跟"].includes(t) ? { target: t } : {}) } };
    }
    case "team": {
      if (["leave", "離開", "退出"].includes(rest)) return { kind: "action", action: { type: "team", player, op: "leave" } };
      const t = rest.replace(/^(with|同)\s*/i, "").trim();
      return t ? { kind: "action", action: { type: "team", player, op: "with", target: t } } : { kind: "error", message: tr("用法：team with <玩家>（兩個人都要打），team leave 離隊") };
    }
    case "guard":
      return { kind: "action", action: { type: "guard", player, ...(rest && !["none", "cancel", "冇"].includes(rest) ? { target: rest } : {}) } };
    case "charge":
      return rest ? { kind: "action", action: { type: "charge", player, target: rest } } : { kind: "error", message: tr("衝向誰？例如 衝鋒山賊") };
    case "wimpy": {
      const n = parseNumber(rest.replace(/%$/, ""));
      return n !== null ? { kind: "action", action: { type: "wimpy", player, percent: n } } : { kind: "error", message: tr("用法：wimpy <百分比>，例如 wimpy 30；wimpy 0 不逃") };
    }
    case "estimate":
      return rest ? { kind: "estimate", target: rest } : { kind: "error", message: tr("估量誰？例如 估山賊") };
    case "shout":
      return rest ? { kind: "action", action: { type: "shout", player, text: rest } } : { kind: "error", message: tr("你想喊什麼？") };
    case "chat": case "rumor": case "teamtalk": {
      const channel = verb === "teamtalk" ? "team" : verb;
      return rest ? { kind: "action", action: { type: "channel", player, channel, text: rest } } : { kind: "error", message: tr("你想說什麼？") };
    }
    case "tell": case "whisper": {
      // tell <玩家> <說話> | 話俾阿強知今晚見
      const [who, text] = splitTarget(rest, ctx);
      const t = text.replace(/^知\s*/, "");
      return who && t ? { kind: "action", action: { type: verb, player, target: who, text: t } } : { kind: "error", message: tr("用法：{0} <玩家> <說話>", verb) };
    }
    case "reply":
      return rest ? { kind: "reply", text: rest } : { kind: "error", message: tr("回覆什麼？") };
    case "tune":
      return { kind: "tune", channel: rest || undefined };
    case "ignore":
      return { kind: "ignore", target: rest || undefined };
    case "backstab":
      return rest ? { kind: "action", action: { type: "backstab", player, target: rest } } : { kind: "error", message: tr("偷襲誰？") };
    case "berserk":
      return { kind: "action", action: { type: "berserk", player } };
    case "sneak": {
      const d = parseDir(rest);
      return d ? { kind: "action", action: { type: "sneak", player, dir: d } } : { kind: "error", message: tr("潛行去哪裡？例如 潛行北") };
    }
    case "steal": {
      // steal <item|money> from <npc> | 偷小二錢 | 偷楊老闆嘅解毒丹
      const m = rest.match(/^(.+?)\s+from\s+(.+)$/i);
      const [who, what] = m ? [m[2], m[1]] : splitTarget(rest.replace(/嘅/, " "), ctx);
      const w = what.replace(/^嘅/, "").trim();
      const item = !w || /^(money|錢|銀|銅錢)$/i.test(w) ? "money" : findItem(w);
      return who && item ? { kind: "action", action: { type: "steal", player, target: who, item } } : { kind: "error", message: tr("偷誰的什麼？例如 偷小二錢、steal 解毒丹 from 楊老闆") };
    }
    case "search":
      return { kind: "action", action: { type: "search", player } };
    case "identify": {
      const item = findItem(rest);
      return item ? { kind: "identify", item } : { kind: "error", message: tr("鑑定什麼？") };
    }
    case "study": {
      const c = takeCount(rest);
      const item = findItem(c.text.replace(/^(本)/, ""));
      return item ? { kind: "action", action: { type: "study", player, item, times: c.n } } : { kind: "error", message: tr("讀哪本書？例如 讀拳經十次") };
    }
    case "heal":
      return { kind: "action", action: { type: "heal", player, ...(rest && !["自己", "me", "self"].includes(rest) ? { target: rest } : {}) } };
    case "post": {
      const [title, ...text] = args;
      return title && text.length ? { kind: "action", action: { type: "post", player, title, text: text.join(" ") } }
        : { kind: "error", message: tr("用法：post <標題> <內容>，例如 post 求購 收靈芝，價錢好商量") };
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
        : { kind: "error", message: tr("用法：clan create/invite/join/leave/say …；只打 clan 看幫派") };
    }
    case "clancreate": case "claninvite": case "clanjoin": case "clanleave": case "clansay": {
      const op = verb.slice(4) as "create" | "invite" | "join" | "leave" | "say";
      return { kind: "action", action: { type: "clan", player, op, ...(rest ? { name: rest } : {}) } };
    }
    case "nick":
      return { kind: "action", action: { type: "nick", player, nick: rest } };
    case "breakthrough":
      return { kind: "action", action: { type: "breakthrough", player } };
    case "fly":
      return rest ? { kind: "action", action: { type: "fly", player, room: rest } } : { kind: "error", message: tr("要去哪裡？") };
    case "transform":
      return { kind: "action", action: { type: "transform", player } };
    case "recruit": {
      const c = takeCount(rest.replace(/^(向|找|跟)/, ""));
      return c.text ? { kind: "action", action: { type: "recruit", player, target: c.text, count: c.n } } : { kind: "error", message: tr("找誰募兵？例如 募兵 兵曹 100") };
    }
    case "fish":
      return { kind: "action", action: { type: "fish", player } };
    case "tame":
      return rest ? { kind: "action", action: { type: "tame", player, target: rest } } : { kind: "error", message: tr("馴服什麼？例如 馴服 鹿蜀") };
    case "beast": {
      const [op, ...more] = rest.split(/\s+/), OPS = { call: "call", 叫: "call", rest: "rest", 歇: "rest", ride: "ride", 騎: "ride", feed: "feed", 餵: "feed", free: "free", 放: "free" } as const, w = more.join(" ");
      const kind = MATES.find((x) => x.id === w || C.npcs.get(x.id)?.name === w)?.id, o = Object.hasOwn(OPS, op ?? "") ? OPS[op as keyof typeof OPS] : undefined;
      return o && kind ? { kind: "action", action: { type: "beast", player, op: o, id: kind } } : { kind: "error", message: tr("例如：異獸 叫 鹿蜀（叫、歇、騎、餵、放）") };
    }
    case "hire":
      return rest ? { kind: "action", action: { type: "hire", player, target: rest } } : { kind: "error", message: tr("請誰同行？例如 邀同行 展昭") };
    case "allyback": case "allyon":
      return { kind: "action", action: { type: "allyfight", player, how: verb === "allyon" ? "on" : "back" } };
    case "unhire":
      return { kind: "action", action: { type: "unhire", player } };
    case "buythrone":
      return { kind: "action", action: { type: "buythrone", player } };
    case "tax": {
      const n = parseNumber(rest) ?? takeCount(rest).n;
      return n !== undefined && n !== null ? { kind: "action", action: { type: "tax", player, rate: n } } : { kind: "error", message: tr("用法：稅率 <0-60>，例如 稅率 15") };
    }
    case "saga": {
      // 話本: the books (a view), or follow / drop one by id or name
      const [op, ...more] = args;
      const find = (w: string) => C.sagas.get(w)?.id ?? C.sagas.find((x) => x.name === w || x.name.includes(w) || tr(x.name) === w)?.id;
      if (op === "follow" || op === "drop" || op === "追讀" || op === "放下") {
        const id = find(more.join(" "));
        return id ? { kind: "action", action: { type: "saga", player, op: op === "drop" || op === "放下" ? "drop" : "follow", id } } : { kind: "error", message: tr("沒有這部書。") };
      }
      return { kind: "sagas", ...(op ? { id: find(args.join(" ")) } : {}) };
    }
    case "abdicate":
      return { kind: "action", action: { type: "abdicate", player } };
    case "sedan": case "ride": {
      const to = rest.replace(/^(?:去|到|往)/, "").trim();
      return { kind: "action", action: { type: "travel", player, how: verb === "sedan" ? "jiao" : "ma", ...(to ? { to } : {}) } };
    }
    case "gamble": {
      // 押大 100、押小 莊家 50、賭 大 1000…: 大 or 小 anywhere, the dealer's name if given, the stake
      const big = !/小|small/.test(rest);
      const c = takeCount(rest.replace(/大|小|big|small/g, " ").trim());
      return { kind: "action", action: { type: "gamble", player, target: c.text || (ctx.people ?? [])[0] || "", big, stake: c.n } };
    }
    case "cricket": {
      const c = takeCount(rest.replace(/^(跟|和|同|與)/, ""));
      return c.text ? { kind: "action", action: { type: "cricket", player, target: c.text, stake: c.n } } : { kind: "error", message: tr("跟誰鬥蟲？例如 鬥蟲 少年 100") };
    }
    case "dismiss":
      return { kind: "action", action: { type: "dismiss", player } };
    case "array": {
      const w = rest.trim().toLowerCase(), form = /錐|锥|wedge/.test(w) ? "zhui" : /雁|goose|geese|wing/.test(w) ? "yan" : /方|square/.test(w) ? "fang" : /圓|圆|ring|round|circle/.test(w) ? "yuan" : undefined;
      return form ? { kind: "action", action: { type: "array", player, form } } : { kind: "error", message: tr("陣形有四種：錐形破方陣，雁行破錐形，方陣破雁行，圓陣守得住。例如 變陣 雁行") };
    }
    case "siege":
      return { kind: "action", action: { type: "siege", player } };
    case "retreat":
      return { kind: "action", action: { type: "retreat", player } };
    case "ferry":
      return rest ? { kind: "action", action: { type: "ferry", player, target: rest } } : { kind: "error", message: tr("坐誰的船？") };
    case "use": {
      const item = findItem(rest);
      return item ? { kind: "action", action: { type: "use", player, item } } : { kind: "error", message: tr("用什麼？") };
    }
    case "keep": case "unkeep": {
      const item = findItem(rest);
      return item ? { kind: "action", action: { type: "keep", player, item, on: verb === "keep" } } : { kind: "error", message: tr("保留什麼？") };
    }
    case "abandon": {
      const [w, confirm] = args;
      const skill = w ? findSkill(w) : null;
      return skill ? { kind: "action", action: { type: "abandon", player, skill, ...(confirm ? { confirm } : {}) } } : { kind: "error", message: tr("放棄哪門功夫？") };
    }
    case "praise":
      return rest ? { kind: "action", action: { type: "praise", player, target: rest } } : { kind: "error", message: tr("稱讚誰？") };
    case "finger":
      return rest ? { kind: "finger", target: rest } : { kind: "error", message: tr("查誰？") };
    case "rank":
      return { kind: "rank" };
    case "gain":
      return { kind: "gain" };
    case "get": {
      // get <item|all> [n] [from <bag>] | 執饅頭 | 由布袋攞饅頭
      const m = rest.match(/^(.+?)\s*(?:from|由|從)\s*(.+)$/i);
      const bag = m ? findItem(m[2]) : undefined;
      const c = takeCount(m ? m[1] : rest);
      const all = ["all", "全部", "晒", "所有", ""].includes(c.text.toLowerCase());
      const item = all ? "all" : findItem(c.text);
      if (!item || (m && !bag)) return { kind: "error", message: tr("撿什麼？例如 撿饅頭、get all、get 饅頭 from 布袋") };
      return { kind: "action", action: { type: "get", player, item, count: c.n, ...(bag ? { from: bag } : {}) } };
    }
    case "drop": {
      const c = takeCount(rest);
      const item = ["all", "全部", "晒", "所有"].includes(c.text.toLowerCase()) ? "all" : findItem(c.text);
      return item ? { kind: "action", action: { type: "drop", player, item, count: c.n } } : { kind: "error", message: tr("放下什麼？例如 放下粗皮、drop all") };
    }
    case "put": {
      const m = rest.match(/^(.+?)\s*(?:in|into|入|入去|落)\s*(.+)$/i);
      const c = m ? takeCount(m[1]) : null;
      const item = c ? findItem(c.text) : null;
      const into = m ? findItem(m[2]) : null;
      return item && into ? { kind: "action", action: { type: "put", player, item, count: c!.n, into } }
        : { kind: "error", message: tr("用法：put <物品> in <袋>，例如 放饅頭進布袋") };
    }
    case "give": {
      // give <item> [n] to <who> | give <who> <item> | 俾小二兩個饅頭 | 送展昭100文
      const to = rest.match(/^(.+?)\s+to\s+(.+)$/i);
      const [who, what] = to ? [to[2].trim(), to[1].trim()] : splitTarget(rest, ctx);
      const c = takeCount(what);
      const moneyWord = /^(money|錢|銅錢|文|文錢|銀|銀両|銀兩)$/i.test(c.text) || (/^\d+$/.test(what.replace(/文$|文錢$/, "")) && /文/.test(what));
      const item = moneyWord ? "money" : findItem(c.text);
      if (!who || !item) return { kind: "error", message: tr("把什麼給誰？例如 給小二兩個饅頭、送展昭100文、give 饅頭 to 小二") };
      return { kind: "action", action: { type: "give", player, target: who, item, count: c.n } };
    }
    case "open": case "close": case "lock": case "unlock": {
      const d = parseDir(rest.replace(/(道門|度門|扇門|門)/g, "").trim() || "");
      return d ? { kind: "action", action: { type: "door", player, dir: d, op: verb } }
        : { kind: "error", message: tr("哪個方向的門？例如 開門北、close s、lock e") };
    }
    case "quest":
      return rest ? { kind: "action", action: { type: "quest", player, target: rest.replace(/^(搵|揾|向|問)/, "").trim() } } : { kind: "quest" };
    case "report":
      return { kind: "action", action: { type: "report", player, target: rest || undefined } };
    case "dare": {
      const [w, ...of] = rest.split(/\s+/), n = ["平", "險", "絕"].indexOf(w), name = of.join(" "), q = C.quests.get(name) ?? C.quests.find((x) => !!name && (x.name === name || tr(x.name) === name));
      return n >= 0 && q ? { kind: "action", action: { type: "dare", player, id: q.id, n } } : { kind: "error", message: tr("用法：難度 <平|險|絕> <任務名>") };
    }
    case "giveup":
      return { kind: "action", action: { type: "giveup", player, target: rest || undefined } };
    case "recipes":
      return { kind: "recipes" };
    case "help":
      return { kind: "help", ...(rest ? { topic: rest } : {}) };
    case "map":
      return { kind: "map" };
    case "worlds":
      return { kind: "worlds" };
    case "host":
      return args[0] ? { kind: "host", pass: args[0].slice(0, 20) } : { kind: "host" };
    case "join":
      return /^[a-z0-9]{6}$/i.test(args[0] ?? "")
        ? { kind: "join", code: args[0].toLowerCase(), ...(args[1] ? { pass: args[1].slice(0, 20) } : {}) }
        : { kind: "error", message: tr("用法：join <6 個字母的房號> <密碼>") };
    case "leave":
      return { kind: "leave" };
    case "online": {
      const [a0, a1] = args;
      if (!a0) return { kind: "online", op: "list" };
      if (/^(?:new|開|開房|新)$/i.test(a0)) return { kind: "online", op: "new", ...(a1 ? { pass: a1.slice(0, 20) } : {}) };
      if (/^(?:server|伺服器)$/i.test(a0)) return a1 ? { kind: "online", op: "server", url: a1.slice(0, 200) } : { kind: "error", message: tr("用法：online server <網址>") };
      return /^[a-z0-9]{6}$/i.test(a0)
        ? { kind: "online", op: "join", code: a0.toLowerCase(), ...(a1 ? { pass: a1.slice(0, 20) } : {}) }
        : { kind: "error", message: tr("用法：online new [密碼]，或 online <房號> <密碼>") };
    }
    case "who":
      return { kind: "who" };
    case "bring":
      return { kind: "export" };
    case "say":
      return rest ? { kind: "say", text: rest } : { kind: "error", message: tr("你想說什麼？") };
    case "emote":
      return rest ? { kind: "emote", text: rest } : { kind: "error", message: tr("你想做什麼動作？") };
    case "dig": {
      const d = parseDir(rest);
      if (!d) return { kind: "error", message: tr("挖哪個方向？例如 挖東、dig e") };
      return { kind: "action", action: { type: "dig", player, ...offset(d) } };
    }
    case "place": {
      // 放饅頭入布袋: put into a bag
      const into = rest.match(/^(.+?)\s*(?:入|落|進)去?\s*(.+)$/);
      if (into && C.items.get(findItem(into[2]) ?? "")?.container) {
        const c = takeCount(into[1]);
        const item = findItem(c.text);
        if (item) return { kind: "action", action: { type: "put", player, item, count: c.n, into: findItem(into[2])! } };
      }
      // place <item> <dir> | 放木板北 | 放木板喺北面
      const m = rest.match(/^(.+?)\s*(?:喺|在|去|向)?\s*((?:向|往)?[東南西北nsew](?:面|邊)?|north|south|east|west)$/i);
      const d = m ? parseDir(m[2]) : null;
      const item = m ? findItem(m[1]) : null;
      if (!d || !item) return { kind: "error", message: tr("用法：放 <物品> <方向>，例如 放木板北、place 木板 n") };
      return { kind: "action", action: { type: "place", player, item, ...offset(d) } };
    }
    case "craft": {
      const item = findItem(takeCount(rest).text);
      const recipe = C.recipes.find((r) => r.output.item === item);
      if (!recipe) return { kind: "error", message: tr("合成什麼？打 recipes 看配方。") };
      return { kind: "action", action: { type: "craft", player, recipe: recipe.id } };
    }
    case "retire":
      return { kind: "action", action: { type: "retire", player, confirm: rest } };
    case "describe":
      return rest ? { kind: "action", action: { type: "describe", player, text: rest.replace(/\\n/g, "\n") } }
        : { kind: "error", message: tr("用法：describe <描述>") };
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
