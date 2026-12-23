// NPCs who learn (owner 2026-12-23: 「像按與玩家有新互動，作出新的反應，但下次同一個就不一定再經 AI」; public world only, free, in character).
// When a player asks or does something no one wrote an answer for, the game notes that the person is lost for words (`Game.wonders`). The room
// server (server/minds.js) puts it to an AI, once, and hands the line back as an `utter` action; every copy of the world keeps it, and the next
// one who does the same gets it at once. In a world of one's own the player's Chrome AI does the thinking (client/main.ts). A line is only words: it gives nothing, changes nothing, and never stands before a written answer.
import { C } from "../content.js";
import type { Action, Game, NpcState, Player, Result } from "../game.js";
import { locale, t as tr } from "../i18n.js";
import { wits } from "../mindtalk.js";
import { hash2 } from "../noise.js";
import { NO_IDEA, SMALLTALK, TURN_TO } from "../data/smalltalk.js";
import { npcTopics, type NpcDef } from "../npcs.js";
import { answerAbout } from "./ties.js";
import { asPerson, feeling, remembers, warm } from "./kin.js";

/** A line someone has learnt. `k`: what it answers ("ask:<words>", "social:<id>", "give:<item>"). $N the NPC, $P the player; `d` the day (since 1970) it was
 *  thought of, so that old ones come up for thinking over again. */
export interface Learned { k: string; zh: string; en?: string; d?: number; by?: Aside; mood?: number }
/** What someone standing by puts in. */
export interface Aside { npc: string; zh: string; en?: string }
/** One exchange of a talk going on: what was said to him, what he answered (rules only; never saved, but sent to who joins). */
export interface Turn { said: string; zh: string; t: number }
/** Beats a talk stays in mind. */
export const TALK_BEATS = 150, TURNS = 3;
/** Something new done to someone, waiting for an answer. */
export interface Wonder { npc: string; k: string; said: string; uid: string }

/** Whether someone has more to say than usual to this player (owner 2026-12-23: 「按機率觸發，可能 10 次先有一次」; 「禁玩家特意觸發，所以決定咗會維持一段時間」): drawn
 *  once for each two of them and held for `beats` (half an hour), so asking again, or asking something else, never draws again. Nothing shows it. And it is
 *  good for one answer only (`once`; owner 2026-12-23: 「抽中咗就只有嗰一下，否則會被洗」): then he is as usual till the next draw. */
export const MOOD = { chance: 0.1, beats: 900, once: true };
const num = (s: string): number => [...s].reduce((a, c) => (Math.imul(a, 31) + c.codePointAt(0)!) | 0, 7);
export function inMood(g: Game, npc: string, uid: string): boolean {
  if (g.mindFree) return true;
  const who = num(`${npc}|${uid}`), part = partOf(g, npc);
  return hash2(who, part, g.world.seed) < MOOD.chance && !(MOOD.once && g.spent[`${npc}|${uid}`] === part);
}
const partOf = (g: Game, npc: string): number => Math.floor((g.time + (Math.abs(num(npc)) % MOOD.beats)) / MOOD.beats);
/** The one answer of this draw is used up, whatever comes of it. */
function spend(g: Game, npc: string, uid: string): void {
  for (const [k, part] of Object.entries(g.spent)) if (part < partOf(g, k.slice(0, k.lastIndexOf("|")))) delete g.spent[k];
  g.spent[`${npc}|${uid}`] = partOf(g, npc);
}
/** What people say when there is nothing more to be had from them: written lines, by the kind of head they have. */
const SHRUGS: Record<string, string[]> = {
  child: ["「不知道耶。」{0}說完，又低頭玩自己的去了。", "{0}眨眨眼睛：「你問我呀？我還想問你呢。」", "{0}想也不想就搖頭：「大人的事，我不懂。」"],
  learned: ["{0}沉吟片刻：「此事說來話長，改日再談吧。」", "{0}微微一笑，沒有接話。", "{0}搖搖頭：「知之為知之，不知為不知。這個，我不敢亂說。」"],
  road: ["{0}聳聳肩：「江湖上什麼事都有，這個我可說不準。」", "{0}擺擺手：「問我？我只知道自己那點事。」", "{0}看了你一眼：「你倒是愛打聽。」"],
  trade: ["{0}陪著笑：「這個嘛，小的真不清楚。您要不要看看別的？」", "{0}手上沒停：「忙著呢，改天再聊。」", "{0}壓低聲音：「客官，話不能亂說，生意還要做的。」"],
  plain: ["{0}撓撓頭：「這我哪知道。」", "{0}「嗯」了一聲，也不知道聽進去沒有。", "{0}笑笑：「我就是個過日子的人，這種事你問別人去。」"],
};
/** Passing the time of day: a written answer for his kind of head, or null. */
function smallTalk(def: NpcDef, said: string): string | null {
  const s = said.toLowerCase().replace(/[\s，。！？!?,.~～呀啊嗎呢啦]+$/, ""), t = SMALLTALK.find((x) => x.words.some((w) => (/^[\x00-\x7f]+$/.test(w) ? new RegExp(`\\b${w}\\b`).test(s) : w.endsWith("$") ? s.endsWith(w.slice(0, -1)) : s.includes(w))));
  return t ? tr(t.says[wits(def).kind], def.name) : null;
}
const aboutLine = (def: NpcDef, line: string): string | null => { const a = def.id.startsWith("@") ? null : answerAbout(def, line); return a && (a.startsWith("「") || a.startsWith('"') ? tr("{0}說：{1}", def.name, a) : a); };
function shrug(g: Game, id: string, def: NpcDef, uid: string): string {
  // not the same words twice in one talk
  const list = g.talks[talkKey(id, uid)] ?? [], used = list.map((x) => x.zh), kind = wits(def).kind;
  // now and then he turns to what he does know
  const known = npcTopics(def), topic = known.length && g.rand() < 0.35 ? known[Math.floor(g.rand() * known.length)] : "";
  const turn = topic ? TURN_TO.filter((x) => !used.includes(x)) : [], all = [...SHRUGS[kind], ...NO_IDEA[kind]], left = turn.length ? turn : all.filter((x) => !used.includes(x)), from = left.length ? left : all;
  const line = from[Math.floor(g.rand() * from.length)], last = list[list.length - 1];
  if (last && !last.zh) last.zh = line;
  return tr(line, def.name, topic);
}
/** The chance that an old question is thought about afresh, by how many lines it has already. */
const AFRESH = [1, 0.3, 0.12];
/** After so many days a line may be thought over (owner: 「一段日子可以再 review」): the new one takes its place. */
export const STALE_DAYS = 30;
const STALE_CHANCE = 0.5;
export const PER_NPC = 60, LEARNED_MAX = 1_000, LINE_MAX = 120, LINE_EN_MAX = 300;

const FILLER = /[\s，。、！？!?,.;:：；「」『』"'~～…]|呀|啊|呢|嗎|吧|啦|喇|喎|嘅|的|了|咗|請問|你|妳/g;
/** What is left of a question when the small words are gone. */
export const gist = (text: string): string => text.toLowerCase().replace(FILLER, "").slice(0, 24) || text.trim().slice(0, 24);
function alike(a: string, b: string): number {
  if (a === b) return 1;
  const cut = (s: string) => { const c = [...s]; return c.length < 2 ? c : c.slice(1).map((x, i) => c[i] + x); };
  const x = cut(a), y = cut(b), left = [...y];
  let n = 0;
  for (const w of x) { const i = left.indexOf(w); if (i >= 0) { left.splice(i, 1); n++; } }
  return (2 * n) / Math.max(1, x.length + y.length);
}
/** Whoever may speak: an NPC, or ("@" and the id) a player who is offline and lives among the people. */
export interface Body { id: string; x: number; y: number; m?: NpcState["m"]; def: NpcDef }
export function bodyOf(g: Game, id: string): Body | undefined {
  if (id.startsWith("@")) { const p = g.players.get(id.slice(1)); return p?.stand && !p.gone && p.character ? { id, x: p.x, y: p.y, m: p.martial, def: asPerson(p) } : undefined; }
  const s = g.npcs.get(id), def = s && C.npcs.get(s.id);
  return s && def ? { id, x: s.x, y: s.y, m: s.m, def } : undefined;
}
const talkKey = (npc: string, uid: string) => `${npc}|${uid}`;
/** The last exchanges between these two, while it is still the same talk. */
export const turnsOf = (g: Game, npc: string, uid: string): Turn[] => (g.talks[talkKey(npc, uid)] ?? []).filter((x) => g.time - x.t < TALK_BEATS);
/** Someone here spoke with him within the last minute: he does not walk off in the middle of it. */
export function inTalk(g: Game, s: { id: string; x: number; y: number }): boolean {
  for (const p of g.players.values()) if (!p.gone && !p.stand && p.x === s.x && p.y === s.y) { const l = g.talks[talkKey(s.id, p.id)]; if (l && g.time - l[l.length - 1].t < 30) return true; }
  return false;
}
export function noteTurn(g: Game, npc: string, uid: string, said: string, zh: string): void {
  if (!g.minds) return;
  for (const [k, l] of Object.entries(g.talks)) if (g.time - l[l.length - 1].t >= TALK_BEATS) delete g.talks[k];
  g.talks[talkKey(npc, uid)] = [...turnsOf(g, npc, uid), { said: said.slice(0, 60), zh: zh.slice(0, 90), t: g.time }].slice(-TURNS);
}
/** Words that lean on what was said before (那, 為什麼, 真的嗎…): their answer fits this talk alone. */
const LEANS = /^那|那個|那件|那人|這樣|為什麼|為何|然後|後來|真的|還有呢|接著|剛才|點解|^咁|佢|跟住|真係|^(?:why|then|really|so|and|but|what about)\b|\b(?:it|that|him|her|them)\b/i;
/** What this person already has to say to that: the same key, or for a question one much like it. */
function recall(g: Game, npc: string, k: string): Learned[] {
  const all = g.learned[npc] ?? [];
  const same = all.filter((l) => l.k === k), mood = (x: string) => /@[+-]$/.exec(x)?.[0] ?? "";
  if (same.length || !k.startsWith("ask:")) return same;
  let best = 0, at = "";
  for (const l of all) if (l.k.startsWith("ask:") && mood(l.k) === mood(k)) { const s = alike(l.k.slice(4), k.slice(4)); if (s > best) { best = s; at = l.k; } }
  return best >= 0.65 ? all.filter((l) => l.k === at) : [];
}
function utter(g: Game, s: { x: number; y: number }, def: NpcDef, l: Learned, who: string): void {
  const line = locale() === "en" && l.en ? l.en : l.zh;
  g.emit({ learnt: true, at: [s.x, s.y], text: line.replace(/\$N/g, () => def.name).replace(/\$P/g, () => who) });
  // someone who stood by then speaks up again, if he is here now
  const o = l.by && g.npcsAt(s.x, s.y).find((n) => n.s.id === l.by!.npc && !n.s.m?.fight && !n.s.m?.faint);
  if (o) g.emit({ learnt: true, at: [s.x, s.y], text: (locale() === "en" && l.by!.en ? l.by!.en : l.by!.zh).replace(/\$N/g, () => o.def.name).replace(/\$P/g, () => who) });
}
/** The line goes into the talk, and leaves its mark on how he likes the player. */
function felt(g: Game, id: string, uid: string, l: Learned): void {
  const list = g.talks[talkKey(id, uid)], last = list?.[list.length - 1];
  if (last && !last.zh) last.zh = l.zh;
  if (l.mood && !id.startsWith("@")) warm(g, id, uid, l.mood);
}

/** Something without a written answer was said or done to `def`. True if it is taken care of here. */
export function wonder(g: Game, p: Player, s: Pick<NpcState, "id" | "x" | "y" | "m">, def: NpcDef, k: string, said: string): boolean {
  if (!g.minds || def.beast || s.m?.fight || s.m?.faint) return false;
  // a friend and one he bears a grudge get answers of their own
  const f = def.id.startsWith("@") ? "" : feeling(g, def.id, p.id), talk = turnsOf(g, s.id, p.id);
  // leaning on what was just said: thought over for this talk, and not kept
  if (k.startsWith("ask:") && talk.length && (LEANS.test(said) || ([...k].length < 7 && !recall(g, def.id, k).length))) k = `say:${k.slice(4)}`;
  const personal = k.startsWith("own:") || k.startsWith("say:");
  noteTurn(g, s.id, p.id, k.startsWith("social:") ? `（${said}）` : k.startsWith("give:") ? `（送上${said}）` : said, "");
  if (f && !personal) k += `@${f}`;
  const old = personal ? [] : recall(g, def.id, k), stale = old.some((l) => g.mindDay - (l.d ?? 0) > STALE_DAYS), more = inMood(g, s.id, p.id), again = more ? Math.max(AFRESH[old.length] ?? 0, stale ? STALE_CHANCE : 0) : 0;
  if (old.length && g.rand() >= again) { const l = old[Math.floor(g.rand() * old.length)]; utter(g, s, def, l, p.name); felt(g, s.id, p.id, l); return true; }
  if (!more) {
    // the usual: a word or two and no more
    if (/^(?:own|ask|say):/.test(k)) g.shrugged.push({ npc: s.id, k, said: said.slice(0, 60), uid: p.id });
    if (k.startsWith("own:")) g.emit({ idle: true, at: [s.x, s.y], text: remembers(g, def, p) });
    else if (/^(?:ask|say):/.test(k)) g.emit({ idle: true, at: [s.x, s.y], text: aboutLine(def, said) ?? smallTalk(def, said) ?? shrug(g, s.id, def, p.id) });
    return true;
  }
  if (k.startsWith("ask:") || personal) g.emit({ pending: true, at: [s.x, s.y], text: tr("{0}想了想……", def.name) });
  spend(g, s.id, p.id);
  g.wonders.push({ npc: s.id, k: old[0]?.k ?? k, said: said.slice(0, 60), uid: p.id });
  return true;
}

export function mindRules(g: Game, a: Action): Result | undefined {
  if (a.type === "minds") { g.minds = a.on === true; g.mindFree = a.on === true && a.free === true; if (Number.isInteger(a.day)) g.mindDay = a.day!; return { ok: true }; }
  if (a.type !== "utter") return undefined;
  const s = bodyOf(g, String(a.npc)), def = s?.def, asker = g.players.get(String(a.who)), who = asker?.name ?? tr("有人");
  if (!g.minds || !s || !def || typeof a.k !== "string" || a.k.length > 40 || typeof a.zh !== "string") return { ok: false };
  const list = Object.prototype.hasOwnProperty.call(g.learned, def.id) ? g.learned[def.id] : [];
  if (!a.zh) { // nothing came: what he has said before, else that he does not know
    const old = recall(g, def.id, a.k);
    if (a.k.startsWith("own:") && asker) g.emit({ at: [s.x, s.y], text: remembers(g, def, asker) });
    else if (old.length) utter(g, s, def, old[Math.floor(g.rand() * old.length)], who);
    else if (/^(?:ask|say):/.test(a.k)) g.emit({ at: [s.x, s.y], text: shrug(g, s.id, def, String(a.who)) });
    return { ok: true };
  }
  const l: Learned = { k: a.k, zh: a.zh.slice(0, LINE_MAX), d: g.mindDay, ...(typeof a.en === "string" && a.en ? { en: a.en.slice(0, LINE_EN_MAX) } : {}) };
  if (Number.isInteger(a.mood) && a.mood) l.mood = Math.max(-2, Math.min(2, a.mood));
  if (a.by && typeof a.by.zh === "string" && a.by.zh && a.by.npc !== s.id && C.npcs.get(String(a.by.npc)) && !C.npcs.get(a.by.npc)!.beast)
    l.by = { npc: a.by.npc, zh: a.by.zh.slice(0, LINE_MAX), ...(typeof a.by.en === "string" && a.by.en ? { en: a.by.en.slice(0, LINE_EN_MAX) } : {}) };
  if (asker) felt(g, s.id, asker.id, l);
  // what he says of one person is for that person, now: it is not kept
  if (/^(?:own|say):/.test(a.k)) { utter(g, s, def, l, who); return { ok: true }; }
  // a stale line on the same matter gives way to it
  const stale = list.findIndex((x) => x.k === a.k && g.mindDay - (x.d ?? 0) > STALE_DAYS);
  g.learned[def.id] = [...list.filter((_, i) => i !== stale), l].slice(def.id.startsWith("@") ? -10 : -PER_NPC);
  // the world remembers so much and no more: whoever knows most forgets the oldest
  for (let n = Object.values(g.learned).reduce((x, y) => x + y.length, 0); n > LEARNED_MAX; n--) Object.values(g.learned).reduce((x, y) => (y.length > x.length ? y : x)).shift();
  utter(g, s, def, l, who);
  return { ok: true };
}
