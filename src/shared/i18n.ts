// Languages. The game is written in Traditional Chinese (台灣書面語, `zh-Hant`), and that text is also the key:
//  - code: every line a player reads goes through t("原文 {0}", arg): a language's `strings` maps 原文 -> translation
//    (with the same {0} {1} slots, in any order). Missing ones fall back to the original.
//  - content: a language's `records` overlay fields of registry records by id (npcs.zhanzhao.name, items…), so
//    NPC talk, places, skills and so on are translated next to the records, never by editing them.
// Locales are records too (C.locales, data/locales.ts). Text never changes game state: every copy of a game may
// show a different language and still replay the same.
import { C } from "./content.js";
import type { Rec } from "./registry.js";
import { asYou } from "./english.js";

export interface LocaleDef {
  id: string;
  /** Its own name, shown in the language list. */
  name: string;
  /** Translations of the code's lines, keyed by the original text. */
  strings?: Record<string, string>;
  /** Field overlays for records, by registry name and record id. */
  records?: Record<string, Record<string, Record<string, unknown>>>;
  /** One dictionary, original text -> translation, for the code's lines (when `strings` lacks one) and for every text
   *  field of every record (TEXT_PATHS), applied when the language is chosen: records are walked as they are now, so a
   *  translation never carries an old copy of a record's other fields (English, 2026-12-17). */
  dict?: Record<string, string>;
}

/** Where each registry keeps words a player reads (the rest are ids, tags and numbers, never translated). A path is
 *  field names joined by dots; `[]` any item of a list, `*` the value under any key, `{key}` the keys themselves. */
export const TEXT_PATHS: Record<string, string[]> = {
  conditions: ["name", "start", "end", "tick.[]"],
  degrees: ["name", "call"],
  destinies: ["name", "desc", "hints.[]"],
  genders: ["name"],
  races: ["name", "hint", "look"],
  items: ["name", "desc"],
  liquids: ["name"],
  meals: ["name", "text", "end"],
  npcs: ["name", "title", "desc", "greet", "greets.*", "after.*", "chat.[]", "defend.[]", "moves.[].text", "ask.{key}", "ask.*", "ferry.label", "ferry.text",
    "master.accept", "master.needAttr.refuse", "master.needCultivator", "master.needExp.refuse", "master.needQuest.refuse",
    "master.virtue.refuse", "recruit.refuse", "recruit.text", "weapon.name", "cricket.name"],
  places: ["name", "rooms.*.name", "rooms.*.desc", "rooms.*.finds.text"],
  quests: ["name", "intro", "done", "late", "askTopic", "goal.secret.hint", "goal.secret.text", "goal.secret.words.[]",
    "goal.secret.alt.[].text", "goal.secret.alt.[].words.[]", "goal.siege.hint", "goal.siege.name", "goal.siege.text", "goal.visit.name",
    "goal.tale.stages.[].hint", "goal.tale.stages.[].text", "goal.tale.stages.[].lateText", "goal.tale.stages.[].wrong", "goal.tale.stages.[].choices.[].do", "goal.tale.stages.[].choices.[].text",
    "goal.tale.stages.[].choices.[].clue", "goal.tale.stages.[].choices.[].lost", "goal.tale.stages.[].choices.[].open", "endings.*.done"],
  reactions: ["lines.[]", "words.[]"],
  realms: ["name"],
  sagas: ["name", "intro", "chapters.[].title", "chapters.[].text", "chapters.[].way", "chapters.[].link", "chapters.[].act.do", "chapters.[].act.text", "chapters.[].act.words.[]"],
  roomtexts: ["names.[]", "descs.[]", "seen"],
  sets: ["name"],
  sights: ["by.*"],
  longlife: ["name", "about", "notes.[].line"],
  main: ["name", "say"],
  parts: ["name", "aim"],
  shichen: ["name", "news", "sky"],
  skills: ["name", "moves.[].text", "dodge.[]", "parry.[]", "performs.[].name", "performs.[].text"],
  socials: ["alone", "to"],
  thread: ["sign"],
  tiles: ["name", "trap.text"],
  topics: ["answer"],
  traits: ["name"],
  weathers: ["name", "news", "nightSky", "sky"],
};
/** Fields whose words a player may type back (names, topics, riddle answers): these are matched across languages. */
const MATCH_PATHS = new Set(["name", "ask.{key}", "askTopic", "goal.secret.words.[]", "goal.secret.alt.[].words.[]", "words.[]",
  "goal.visit.name", "rooms.*.name"]);

/** A copy of `v` with the text at `path` (split on dots) passed through `f`; untouched branches are shared. */
function mapPath(v: unknown, path: string[], f: (s: string, match: boolean) => string, match: boolean): unknown {
  if (!path.length) return typeof v === "string" ? f(v, match) : v;
  const [head, ...rest] = path;
  if (head === "[]") return Array.isArray(v) ? v.map((x) => mapPath(x, rest, f, match)) : v;
  if (!v || typeof v !== "object" || Array.isArray(v)) return v;
  const o = v as Record<string, unknown>;
  if (head === "{key}") { const out: Record<string, unknown> = {}; for (const [k, x] of Object.entries(o)) out[f(k, match)] = x; return out; }
  if (head === "*") { const out: Record<string, unknown> = {}; for (const [k, x] of Object.entries(o)) out[k] = mapPath(x, rest, f, match); return out; }
  if (!(head in o)) return v;
  return { ...o, [head]: mapPath(o[head], rest, f, match) };
}
/** A record with every text field passed through `f` (`match` says the words may be typed back by a player). */
export function mapText<R>(kind: string, rec: R, f: (s: string, match: boolean) => string): R {
  let out: unknown = rec;
  for (const p of TEXT_PATHS[kind] ?? []) out = mapPath(out, p.split("."), f, MATCH_PATHS.has(p));
  return out as R;
}
/** The translation of a line. A topic is written with "~" where it is only answered and without it in the errand it starts: one
 *  line in the dictionary serves both (76 errands could not be begun in English, 2026-12-22). */
function look(d: Record<string, string> | undefined, s: string): string | undefined {
  return d?.[s] ?? (s.startsWith("~") ? undefined : d?.["~" + s]?.replace(/^~/, ""));
}
const bare = (k: string) => k.replace(/^~/, "");
/** Names and topics in the current language -> how they were written, so either can be typed. */
const writtenAs = new Map<string, Set<string>>();
const CJK = /[\u3400-\u9fff]/;

export const DEFAULT_LOCALE = "zh-Hant";
let current: LocaleDef | undefined;
/** Records as written, kept to undo an overlay when the language changes. */
const originals = new Map<string, Map<string, Rec>>();

/** A record as it was written, before any language was laid over it. */
export function asWritten<R extends { id: string }>(kind: string, r: R): R { return (originals.get(kind)?.get(r.id) as R | undefined) ?? r; }
export function locale(): string { return current?.id ?? DEFAULT_LOCALE; }

/** A line in the current language; {0} {1}… are filled with the arguments. */
export function t(text: string, ...args: unknown[]): string {
  const s = current?.strings?.[text] ?? current?.dict?.[text] ?? text;
  if (!args.length) return s;
  const line = s.replace(/\{(\d+)\}/g, (m, i: string) => (Number(i) < args.length ? String(args[Number(i)]) : m));
  return current?.id === "en" ? line.replace(/(?<![\d,.])1 (tael|time|copper coin|coin|step|minute|hour|day|piece)s\b/g, "1 $1").replace(/、\s*/g, ", ") : line;
}

/** Switch language: overlays from the old one are undone, the new one's put on. Unknown ids fall back to the default. */
export function setLocale(id: string): string {
  for (const [kind, recs] of originals) {
    const reg = (C as unknown as Record<string, { add(r: Rec): unknown }>)[kind];
    for (const r of recs.values()) reg?.add(r);
  }
  originals.clear();
  writtenAs.clear();
  current = C.locales.get(id) ?? C.locales.get(DEFAULT_LOCALE);
  const dict = current?.dict;
  if (dict) {
    const tr = (s: string, match: boolean) => {
      const x = CJK.test(s) ? look(dict, s) ?? s : s;
      if (match && x !== s) { const k = bare(x); (writtenAs.get(k) ?? writtenAs.set(k, new Set()).get(k)!).add(bare(s)); }
      return x;
    };
    for (const kind of Object.keys(TEXT_PATHS)) {
      const reg = (C as unknown as Record<string, { list(): Rec[]; add(r: Rec): unknown }>)[kind];
      if (!reg) continue;
      const saved = originals.get(kind) ?? new Map<string, Rec>();
      originals.set(kind, saved);
      for (const r of reg.list()) {
        const t2 = mapText(kind, r, tr);
        if (t2 !== r) { if (!saved.has(r.id)) saved.set(r.id, r); reg.add(t2); }
      }
    }
  }
  buildPhrases();
  for (const [kind, byId] of Object.entries(current?.records ?? {})) {
    const reg = (C as unknown as Record<string, { get(id: string): Rec | undefined; add(r: Rec): unknown }>)[kind];
    if (!reg) continue;
    const saved = originals.get(kind) ?? new Map<string, Rec>();
    originals.set(kind, saved);
    for (const [rid, fields] of Object.entries(byId)) {
      const r = reg.get(rid);
      if (!r) continue;
      if (!saved.has(rid)) saved.set(rid, r);
      reg.add({ ...r, ...fields } as Rec);
    }
  }
  return locale();
}

/** Problems in a language's records and strings: unknown registries or ids, and lines whose {n} slots differ. */
export function checkLocale(l: LocaleDef): string[] {
  const bad: string[] = [];
  const slots = (s: string) => [...new Set(s.match(/\{\d+\}/g) ?? [])].sort().join();
  for (const [src, tr] of Object.entries(l.strings ?? {})) if (slots(src) !== slots(tr)) bad.push(`${l.id}: slots differ in "${src}"`);
  for (const [kind, byId] of Object.entries(l.records ?? {})) {
    const reg = (C as unknown as Record<string, { has(id: string): boolean }>)[kind];
    if (!reg) { bad.push(`${l.id}: no registry ${kind}`); continue; }
    for (const rid of Object.keys(byId)) if (!reg.has(rid)) bad.push(`${l.id}: ${kind} ${rid} does not exist`);
  }
  return bad;
}

/** Words a player may type back (names, topics, riddle answers) in every language, each pointing at the current
 *  language's form, longest first: `localize` turns what a player of any language typed into the words this copy of
 *  the game matches against, so a guest playing in English and a host in Chinese agree (English, 2026-12-17). */
/** Everyday words: as a word's line for another use ("Do", "It") they would be heard in nearly every sentence, so none is an answer by itself. */
const EVERYDAY = /^(i|a|it|is|in|do|to|me|my|so|go|on|no|we|he|不|氣)$/i;
let phrases: [RegExp, string][] = [];
let phrasesBuilt = false;
function buildPhrases(): void {
  phrasesBuilt = true;
  const pairs = new Map<string, string>(); // any language's form (lower case) -> this language's form
  const dicts = C.locales.list().map((l) => l.dict).filter((d): d is Record<string, string> => !!d);
  const here = current?.dict;
  const add = (zh: string) => {
    const now = look(here, zh) ?? zh;
    for (const form of [zh, ...dicts.map((d) => look(d, zh)).filter((x): x is string => !!x)]) {
      // a topic's words answer to one another one by one
      const a = form.split("|"), b = now.split("|");
      if (a.length > 1) { if (a.length === b.length) a.forEach((w, i) => { if (w !== b[i] && w.length >= 2 && !pairs.has(w.toLowerCase())) pairs.set(w.toLowerCase(), b[i]); }); continue; }
      if (form !== now && form.length >= 2 && !EVERYDAY.test(form) && !pairs.has(form.toLowerCase())) pairs.set(form.toLowerCase(), now);
    }
  };
  for (const kind of Object.keys(TEXT_PATHS)) {
    const reg = (C as unknown as Record<string, { list(): Rec[] }>)[kind];
    for (const r of reg?.list() ?? []) {
      const orig = originals.get(kind)?.get(r.id) ?? r;
      mapText(kind, orig, (s, match) => { if (match && CJK.test(s) && ([...s].length <= 16 || s.includes("|"))) add(s.replace(/^~/, "")); return s; });
    }
  }
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  phrases = [...pairs.entries()].sort((a, b) => b[0].length - a[0].length).map(([from, to]) =>
    [new RegExp(/^[\x00-\x7f]+$/.test(from) ? `\\b${esc(from)}\\b` : esc(from), "gi"), to]);
}
/** What a player typed, with any language's names and words put in this copy's language (see buildPhrases). */
export function localize(text: string): string {
  if (!phrasesBuilt) buildPhrases(); // a copy that never chose a language (the room server) still understands every one
  if (!phrases.length || !text) return text;
  let out = text;
  for (const [re, to] of phrases) if (re.test(out)) { re.lastIndex = 0; out = out.replace(re, to); }
  return out;
}

/** Does what was asked name one of a topic's words ("甲|乙|丙"), in any language? Matched against this topic alone: one English word
 *  may stand for several Chinese ones, and only the person asked knows which is meant. */
export function names(topic: string, key: string): boolean {
  const k = bare(key), asked = topic.trim().toLowerCase(), here = localize(topic.trim()).toLowerCase();
  const zh = [...(writtenAs.get(k) ?? [k])];
  const forms = [k, ...zh, ...zh.flatMap((z) => C.locales.list().map((l) => look(l.dict, z))).filter((x): x is string => !!x)];
  return forms.some((f) => f.split("|").some((w) => { const x = w.toLowerCase(); return x === asked || x === here; }));
}
/** Did a line say `word` (a riddle's answer, a word a reaction waits for; "A+B" wants every part)? Matched in any language
 *  and any case, on the line as spoken, so what others hear is never rewritten. */
export function said(text: string, word: string): boolean {
  const lines = [text.toLowerCase(), localize(text).toLowerCase()];
  const plain = (l: string) => ` ${l.replace(/[^a-z0-9'-]+/g, " ").trim()}`; // words only, so a comma more or less does not matter
  const forms = [word, ...C.locales.list().map((l) => l.dict?.[word]).filter((x): x is string => !!x)];
  const has = (part: string) => /^[a-z]/.test(part) ? lines.some((l) => plain(l).includes(plain(part))) : lines.some((l) => l.includes(part));
  // an everyday word is an answer only when it is all that was said ("No!")
  return forms.some((f) => (!EVERYDAY.test(f) || lines.some((l) => l.replace(/[^\p{L}]/gu, "") === f.toLowerCase())) && f.toLowerCase().split("+").every(has));
}

// ---------- a line made elsewhere, in another language ----------
// A room on the server speaks Chinese; one who plays in English reads what it says through the same dictionary: the line
// whole, else the pattern it was filled from ("{0}給了你{1}。", "$N$w一抖…"), else its parts (two players tried it, 2026-12-22).

type Pattern = { re: RegExp; key: string; marks: string[]; to: string };
let patterns: Pattern[] | null = null, patternsOf: LocaleDef | undefined;
const MARK = /(\{\d+\}|\$[NnlwPT])/;
function buildPatterns(): Pattern[] {
  if (patterns && patternsOf === current) return patterns;
  patternsOf = current; patterns = [];
  for (const [k, v] of Object.entries({ ...current?.dict, ...current?.strings })) {
    if (!CJK.test(k) || !MARK.test(k)) continue;
    const parts = k.split(MARK), fixed = parts.filter((_, i) => i % 2 === 0);
    const key = fixed.reduce((a, b) => (b.length > a.length ? b : a), "");
    if ((key.match(/[\u3400-\u9fff]/g) ?? []).length < 2) continue; // nearly nothing but slots: would match anything
    patterns.push({ key, to: v, marks: parts.filter((_, i) => i % 2 === 1), re: new RegExp("^" + parts.map((x, i) => (i % 2 ? "([^\\n]*?)" : x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("") + "$") });
  }
  return patterns.sort((a, b) => b.key.length - a.key.length);
}
const heard = new Map<string, string>();
/** `text`, made in Chinese by another copy of the game, in the language here. What the dictionary does not know (names, talk) stays. */
export function hear(text: string): string {
  if (!current?.dict || !CJK.test(text)) return text;
  const known = heard.get(text);
  if (known !== undefined && patternsOf === current) return known;
  if (heard.size > 2000 || patternsOf !== current) heard.clear();
  const out = hearPart(text, 0) ?? text.split("\n").map((l) => hearPart(l, 0) ?? l).join("\n");
  heard.set(text, out);
  return out;
}
function hearPart(s: string, depth: number): string | undefined {
  if (!CJK.test(s)) return s;
  const whole = current?.strings?.[s] ?? look(current?.dict, s);
  if (whole) return whole;
  if (depth > 3) return undefined;
  // a line about you has words of its own (「你和{0}說話」): one made for others with 你 in the place of a name is only the last resort ("You talks")
  for (const last of s.startsWith("你") ? [false, true] : [true]) for (const p of buildPatterns()) {
    if (!s.includes(p.key)) continue;
    const m = p.re.exec(s);
    if (!m || (!last && m[1] === "你" && !p.marks[0].startsWith("$") && s.startsWith("你"))) continue;
    const got = new Map<string, string>();
    p.marks.forEach((k, i) => { if (!got.has(k)) got.set(k, m[i + 1] === "你" ? (k.startsWith("$") ? "你" : "you") : hearPart(m[i + 1], depth + 1) ?? m[i + 1]); });
    // the one the line is about is you: the words round it agree (english.ts)
    let to = p.to;
    for (const [k, v] of got) if (v === "你") to = asYou(to, k);
    const line = to.replace(new RegExp(MARK.source, "g"), (k) => got.get(k) ?? "");
    return line.replace(/^you\b/, "You").replace(/([.!?]["”']? )you\b/g, "$1You");
  }
  // two lines set side by side: a sentence and a note in brackets, or several sentences
  for (const cut of [s.indexOf("（", 1), s.indexOf("\n")]) {
    if (cut <= 0) continue;
    const a = hearPart(s.slice(0, cut), depth + 1), b = hearPart(s.slice(cut).replace(/^\n/, ""), depth + 1);
    if (a || b) return `${a ?? s.slice(0, cut)}${s[cut] === "\n" ? "\n" : " "}${(b ?? s.slice(cut)).trimStart()}`;
  }
  const said = /^(.{1,12}?)(說|道|笑道|說道)：(「.*」)$/.exec(s);
  if (said) { const q = hearPart(said[3], depth + 1); if (q) return `${hearPart(said[1], depth + 1) ?? said[1]}: ${q}`; }
  return undefined;
}
