// Who knows whom (data/ties.ts): what one says when asked about another, what he lets fall by himself, and what an AI speaking for him is told of it
// (owner 2026-12-23: 「有方法連繫人身嗎」). Pure: it only reads the records.
import { C } from "../content.js";
import { AKA, AT_WAR, CIRCLES, TIES, type Circle, type Rel } from "../data/ties.js";
import { t as tr } from "../i18n.js";
import { wits } from "../mindtalk.js";
import type { NpcDef } from "../npcs.js";

/** `as`: what the other is to him. */
export type As = "sworn" | "kin" | "love" | "master" | "pupil" | "lord" | "man" | "friend" | "foe" | "odd";
export interface Bond { who: NpcDef; line: string; as: As }
const asOf = (k: Rel, first: boolean): As => (k === "master" ? (first ? "pupil" : "master") : k === "lord" ? (first ? "man" : "lord") : k);
let bonds: Map<string, Bond[]> | undefined;
/** Everyone he has something to say of: one to many. */
export function bondsOf(id: string): Bond[] {
  if (!bonds) {
    bonds = new Map();
    const add = (a: string, b: string, line: string, as: As): void => { const who = C.npcs.get(b); if (who && C.npcs.has(a)) bonds!.set(a, [...(bonds!.get(a) ?? []), { who, line, as }]); };
    for (const x of TIES) { add(x.a, x.b, x.ab, asOf(x.k, true)); add(x.b, x.a, x.ba, asOf(x.k, false)); }
  }
  return bonds.get(id) ?? [];
}
const inCircle = (c: Circle, id: string): boolean => (c.who ? c.who.includes(id) : !!c.tag && !!C.npcs.get(id)?.tags?.includes(c.tag));
export const circlesOf = (id: string): Circle[] => CIRCLES.filter((c) => inCircle(c, id));
/** What b is to a, by a tie of their own, else by a circle both belong to, else by a war between their circles. */
export function relation(a: string, b: string): { as: As; circle?: Circle; war?: boolean } | undefined {
  const own = bondsOf(a).find((x) => x.who.id === b);
  if (own) return { as: own.as };
  const mine = circlesOf(a), his = circlesOf(b), both = mine.find((c) => his.includes(c));
  if (both) return { as: both.k as As, circle: both };
  return AT_WAR.some(([x, y]) => mine.some((c) => c.id === x) && his.some((c) => c.id === y) || mine.some((c) => c.id === y) && his.some((c) => c.id === x)) ? { as: "foe", war: true } : undefined;
}
export function asWord(as: As): string {
  switch (as) {
    case "sworn": return tr("結義兄弟"); case "kin": return tr("親人"); case "love": return tr("心上人"); case "master": return tr("師父"); case "pupil": return tr("徒弟");
    case "lord": return tr("主公"); case "man": return tr("部下"); case "friend": return tr("好友"); case "foe": return tr("對頭"); default: return tr("故人");
  }
}
/** Everyone bound to him, closest first, with what they are to him; a circle of more than twelve is left out (all of 梁山). */
export function allOf(id: string): { who: NpcDef; as: As }[] {
  const out = bondsOf(id).map(({ who, as }) => ({ who, as }));
  for (const c of circlesOf(id)) if (c.who && c.who.length <= 12) for (const x of c.who) if (x !== id && !out.some((o) => o.who.id === x)) { const who = C.npcs.get(x); if (who) out.push({ who, as: c.k as As }); }
  return out;
}
/** How much of what one does to somebody reaches the one he is that to: brothers feel half of it as their own, an enemy is pleased. */
const SHARE: Record<As, number> = { sworn: 0.5, kin: 0.5, love: 0.5, master: 0.4, pupil: 0.4, lord: 0.4, man: 0.34, friend: 0.34, foe: -0.3, odd: 0 };
/** Who hears of a deed done to `id` (ten at most: his own ties before those of a circle, as `allOf` has them), and what share of it each takes to heart. */
export const hearers = (id: string): { who: NpcDef; share: number }[] => allOf(id).map(({ who }) => ({ who, share: SHARE[relation(who.id, id)?.as ?? "odd"] })).filter((x) => x.share && !x.who.beast).slice(0, 10);
interface Known { def: NpcDef; word: string; latin: string[] }
let known: Known[] = [], knownIn = "";
/** Those with a name in the world, by every name they go by, longest first: whoever is tied to someone, has other names, or a title. */
function famous(): Known[] {
  const dicts = C.locales.list(), now = dicts.map((l) => l.dict?.["關羽"] ?? "").join("|"); // a dictionary may come in later
  if (!known.length || now !== knownIn) {
    knownIn = now;
    known = C.npcs.filter((n) => !n.beast && [...n.name].length > 1 && !!(bondsOf(n.id).length || AKA[n.id] || n.title || CIRCLES.some((c) => c.who?.includes(n.id)))).flatMap((def) => [def.name, ...(AKA[def.id] ?? [])].map((word) => ({ def, word,
      latin: dicts.map((l) => l.dict?.[word] ?? "").filter((x) => /^[a-z]/i.test(x)).map(plain) }))).sort((a, b) => b.word.length - a.word.length);
  }
  return known;
}
/** Words only, with a blank at each end. */
const plain = (l: string): string => ` ${l.toLowerCase().replace(/[^a-z0-9'-]+/g, " ").trim()} `;
/** Names that are also plain words: in a sentence they mean the person only to someone who knows him. */
const PLAIN = new Set(["明月", "清風", "青青", "花魁"]);
/** Who is spoken of in this line, if it is anyone with a name (the longest name wins: 夏侯惇 before 夏侯). */
export function mentioned(n: NpcDef, line: string): NpcDef | undefined {
  const latin = /[a-z]/i.test(line) ? plain(line) : "";
  return famous().find((k) => k.def.id !== n.id && (line.includes(k.word) || (!!latin && k.latin.some((x) => latin.includes(x))))
    && (!PLAIN.has(k.word) || line.trim() === k.word || bondsOf(n.id).some((b) => b.who.id === k.def.id)))?.def;
}
const books = (id: string, name: string): string[] => { let l = inBooks.get(id); if (!l) inBooks.set(id, l = C.sagas.list().filter((b) => b.chapters.some((c) => c.people?.includes(id) || c.text.includes(name))).map((b) => b.id)); return l; };
const inBooks = new Map<string, string[]>();
const sameBook = (a: NpcDef, b: NpcDef): boolean => books(a.id, a.name).some((x) => books(b.id, b.name).includes(x));
/** His own line about the one named, if he has one: a tie, or something he tells of him anyway (never a hidden topic). */
function own(n: NpcDef, who: NpcDef): string | undefined {
  return bondsOf(n.id).find((b) => b.who.id === who.id)?.line ?? Object.entries(n.ask).find(([k]) => !k.startsWith("~") && k.split("|").includes(who.name))?.[1];
}
/** What he says when someone else is brought up, or null if nobody was. `plainly`: only if that is all that was asked (「你認識關羽嗎」), not when it is a matter of
 *  its own (「關羽的刀多重」), which may be worth thinking over. */
export function answerAbout(n: NpcDef, line: string, plainly = false): string | null {
  if (n.beast) return null;
  const who = mentioned(n, line);
  if (!who) return answerKind(n, line);
  const mine = own(n, who);
  if (plainly) return !isPlain(who, line) ? null : mine ? tr(mine) : relation(n.id, who.id) ? answerAbout(n, line) : null;
  if (mine) return tr(mine);
  const k = wits(n).kind, name = tr(who.name), r = relation(n.id, who.id);
  if (r?.war) return tr("「{0}？各為其主。戰場上見了，只好動手。」", name);
  if (r?.circle) return r.as === "kin" ? tr("「{0}是我們{1}的人，自家骨肉。」", name, tr(r.circle.name)) : r.as === "sworn" ? tr("「{0}是我們{1}的兄弟，磕過頭的。」", name, tr(r.circle.name)) : tr("「{0}？同是{1}的人，自己人。」", name, tr(r.circle.name));
  return k === "child" ? tr("「{0}是不是很厲害？你見過嗎？」", name) : sameBook(n, who) ? tr("「{0}？都在一條道上走，見過面，沒有深交。」", name)
    : k === "learned" || k === "road" ? tr("「{0}的大名我聽過，人倒是沒見過。」", name) : tr("「{0}？說書先生常講起，我哪裡認得。」", name);
}
const KINDS: [RegExp, As[]][] = [[/師父|師傅|老師|\b(?:master|teacher)\b/i, ["master"]], [/徒弟|徒兒|弟子|\b(?:pupil|disciple|student)s?\b/i, ["pupil"]], [/主公|主人|上司|\b(?:lord|boss)\b/i, ["lord"]], [/部下|手下|\bmen\b/i, ["man"]],
  [/妻|丈夫|夫人|娘子|相公|老婆|老公|心上人|\b(?:wife|husband|love|lover|sweetheart)\b/i, ["love"]], [/仇人|仇家|對頭|敵人|冤家|恨誰|\b(?:enem(?:y|ies)|foes?|hate)\b/i, ["foe"]],
  [/家人|親人|兒子|女兒|爹|娘親|父母|哥哥|弟弟|姐妹|\b(?:family|son|daughter|father|mother|brothers?|sisters?)\b/i, ["kin", "sworn", "love"]], [/兄弟|結義|結拜|\bsworn\b/i, ["sworn", "kin"]], [/朋友|交情|知己|相好|老友|\bfriends?\b/i, ["friend", "sworn"]]];
/** 「你師父是誰」「你有什麼仇人」: asked by what they are to him. */
function answerKind(n: NpcDef, line: string): string | null {
  if (!/誰|邊個|乜|什麼人|哪些|哪個|有沒有|有冇|有什麼|有乜|\b(?:who|any|your)\b/i.test(line)) return null;
  const want = KINDS.find(([w]) => w.test(line))?.[1], l = want ? want.flatMap((as) => allOf(n.id).filter((x) => x.as === as)) : [];
  if (!l.length) return null;
  const names = l.slice(0, 5).map((x) => tr(x.who.name)).join(tr("、")), first = bondsOf(n.id).find((b) => b.who.id === l[0].who.id);
  return tr("「要說{0}，有{1}。」", asWord(l[0].as), names) + (first && l.length === 1 ? tr(first.line) : "");
}
const isPlain = (who: NpcDef, line: string): boolean => famous().filter((k) => k.def.id === who.id).some((k) => (line.includes(k.word) && [...line.replace(k.word, "").trim()].length <= 2) || k.latin.includes(plain(line))) || /認識|認得|識唔識|識不識|知道|知唔知|是誰|係邊個|什麼人|乜人|熟|交情|怎麼樣|點樣|如何|覺得|見過|聽過|說說|講講|\b(?:know|who|heard|met|think|tell|about)\b/i.test(line);
/** For the AI that speaks for him: how he stands to the one named, and a few others he is tied to. */
export function tiesFor(n: NpcDef, line: string, most = 3): string {
  const who = n.id.startsWith("@") ? undefined : mentioned(n, line), mine = who && own(n, who), rest = bondsOf(n.id).filter((b) => b.who.id !== who?.id).slice(0, most);
  const r = who && relation(n.id, who.id), what = r ? (r.war ? "敵營的人" : zhWord[r.as]) : "";
  const others = allOf(n.id).filter((x) => x.who.id !== who?.id).slice(0, most * 3), band = circlesOf(n.id).map((c) => c.name).slice(0, 2);
  return [who ? (mine ? `${who.name}是他的${what || "舊識"}，他提起${who.name}會說：${mine}` : r ? `${who.name}是他的${what}${r.circle ? `，同屬${r.circle.name}` : ""}（${who.desc.replace(/\s+/g, " ").slice(0, 40)}）。` : `他${sameBook(n, who) ? "見過" : "只聽過"}${who.name}（${who.desc.replace(/\s+/g, " ").slice(0, 40)}），沒有深交，不要編造往事。`) : "",
    band.length ? `他屬於：${band.join("、")}` : "", others.length ? `和他有關係的人：${others.map((x) => `${x.who.name}（${zhWord[x.as]}）`).join("、")}` : "",
    most > 2 && rest.length ? `他說起他們：\n${rest.map((b) => `- ${b.who.name}：${b.line}`).join("\n")}` : ""].filter(Boolean).join("\n");
}
/** For the AI, which reads Chinese whatever the screen shows. */
const zhWord: Record<As, string> = { sworn: "結義兄弟", kin: "親人", love: "心上人", master: "師父", pupil: "徒弟", lord: "主公", man: "部下", friend: "朋友", foe: "對頭", odd: "故人（恩怨難說）" };
/** Now and then he speaks of someone unasked. `roll`: 0 to 1. `here`: who stands by. */
export function letFall(n: NpcDef, roll: number, here: string[]): string | null {
  const l = bondsOf(n.id);
  if (!l.length) return null;
  const by = l.find((b) => here.includes(b.who.id)), b = by ?? l[Math.floor(roll * l.length) % l.length];
  return tr(by ? "{0}朝{1}努努嘴，對你說：{2}" : "{0}不知怎的說起{1}來：{2}", n.name, b.who.name, tr(b.line));
}
