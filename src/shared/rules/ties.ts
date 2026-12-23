// Who knows whom (data/ties.ts): what one says when asked about another, what he lets fall by himself, and what an AI speaking for him is told of it
// (owner 2026-12-23: 「有方法連繫人身嗎」). Pure: it only reads the records.
import { C } from "../content.js";
import { AKA, TIES } from "../data/ties.js";
import { t as tr } from "../i18n.js";
import { wits } from "../mindtalk.js";
import type { NpcDef } from "../npcs.js";

export interface Bond { who: NpcDef; line: string }
let bonds: Map<string, Bond[]> | undefined;
/** Everyone he has something to say of. */
export function bondsOf(id: string): Bond[] {
  if (!bonds) {
    bonds = new Map();
    const add = (a: string, b: string, line: string): void => { const who = C.npcs.get(b); if (who && C.npcs.has(a)) bonds!.set(a, [...(bonds!.get(a) ?? []), { who, line }]); };
    for (const x of TIES) { add(x.a, x.b, x.ab); add(x.b, x.a, x.ba); }
  }
  return bonds.get(id) ?? [];
}
interface Known { def: NpcDef; word: string; latin: string[] }
let known: Known[] = [], knownIn = "";
/** Those with a name in the world, by every name they go by, longest first: whoever is tied to someone, has other names, or a title. */
function famous(): Known[] {
  const dicts = C.locales.list(), now = dicts.map((l) => l.dict?.["關羽"] ?? "").join("|"); // a dictionary may come in later
  if (!known.length || now !== knownIn) {
    knownIn = now;
    known = C.npcs.filter((n) => !n.beast && [...n.name].length > 1 && !!(bondsOf(n.id).length || AKA[n.id] || n.title)).flatMap((def) => [def.name, ...(AKA[def.id] ?? [])].map((word) => ({ def, word,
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
  if (!who) return null;
  const mine = own(n, who);
  if (plainly) return mine && isPlain(who, line) ? tr(mine) : null;
  if (mine) return tr(mine);
  const k = wits(n).kind, name = tr(who.name);
  return k === "child" ? tr("「{0}是不是很厲害？你見過嗎？」", name) : sameBook(n, who) ? tr("「{0}？都在一條道上走，見過面，沒有深交。」", name)
    : k === "learned" || k === "road" ? tr("「{0}的大名我聽過，人倒是沒見過。」", name) : tr("「{0}？說書先生常講起，我哪裡認得。」", name);
}
const isPlain = (who: NpcDef, line: string): boolean => famous().filter((k) => k.def.id === who.id).some((k) => (line.includes(k.word) && [...line.replace(k.word, "").trim()].length <= 2) || k.latin.includes(plain(line))) || /認識|認得|識唔識|識不識|知道|知唔知|是誰|係邊個|什麼人|乜人|熟|交情|怎麼樣|點樣|如何|覺得|見過|聽過|說說|講講|\b(?:know|who|heard|met|think|tell|about)\b/i.test(line);
/** For the AI that speaks for him: how he stands to the one named, and a few others he is tied to. */
export function tiesFor(n: NpcDef, line: string, most = 3): string {
  const who = n.id.startsWith("@") ? undefined : mentioned(n, line), mine = who && own(n, who), rest = bondsOf(n.id).filter((b) => b.who.id !== who?.id).slice(0, most);
  return [who ? (mine ? `他和${who.name}是舊識，他提起${who.name}會說：${mine}` : `他${sameBook(n, who) ? "見過" : "只聽過"}${who.name}（${who.desc.replace(/\s+/g, " ").slice(0, 40)}），沒有深交，不要編造往事。`) : "",
    rest.length ? `他的舊識：${rest.map((b) => `${b.who.name}${most > 2 ? b.line : ""}`).join(most > 2 ? "\n- " : "、")}` : ""].filter(Boolean).join("\n");
}
/** Now and then he speaks of someone unasked. `roll`: 0 to 1. `here`: who stands by. */
export function letFall(n: NpcDef, roll: number, here: string[]): string | null {
  const l = bondsOf(n.id);
  if (!l.length) return null;
  const by = l.find((b) => here.includes(b.who.id)), b = by ?? l[Math.floor(roll * l.length) % l.length];
  return tr(by ? "{0}朝{1}努努嘴，對你說：{2}" : "{0}不知怎的說起{1}來：{2}", n.name, b.who.name, tr(b.line));
}
