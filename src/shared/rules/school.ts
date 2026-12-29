// 拜師學藝 (data/schools.ts; owner 2026-12-29: 「會打的都可以拜師學藝」): whoever is good at something takes disciples. The fourteen lines with a story keep their own terms (`NpcDef.master`); for the rest the terms are worked out
// from the record. One may have several at once, more with every rank; whoever has learnt enough of one is 出師: he goes on teaching, and his place is free.
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import type { NpcDef } from "../npcs.js";
import { RANKS, earnQuiet, type Martial } from "../martial.js";
import { isBasic } from "../skills.js";
import { gainPot } from "../combat.js";
import { MANNERS, OWN_WORDS, type MannerId } from "../data/schools.js";
import { seedFromText } from "../noise.js";
import { roadWorth } from "./roads.js";
import { remember, spurned } from "./kin.js";
import { t as tr } from "../i18n.js";

/** From this level in something one has disciples. */
export const TEACH_FROM = 40;
/** 出師: this part of what he can do, and never more than so many levels. */
const DONE_SHARE = 0.8, DONE_MOST = 120, EXP_SHARE = 0.02, EXP_MOST = 50_000, LEAVE_POT = 0.1;

const bestOf = (n: NpcDef): number => Math.max(0, ...Object.values(n.skills ?? {}));
/** The arts that make him who he is: the special ones he knows best, else the one basic he is best at. */
export function mainArts(n: NpcDef): string[] {
  const all = Object.entries(n.skills ?? {}).filter(([id]) => C.skills.has(id)).sort((a, b) => b[1] - a[1]), own = all.filter(([id]) => !isBasic(id));
  return (own.length ? own : all.slice(0, 1)).map(([id]) => id);
}
/** Does he take disciples? */
export const takesPupils = (n: NpcDef): boolean => !!n.master || (!n.beast && !n.tale && !n.arena && !n.aggressive && !n.punisher && !n.mateOf && !n.solitary && bestOf(n) >= TEACH_FROM);
function mannerOf(n: NpcDef): MannerId {
  const s = C.skills.get(mainArts(n)[0] ?? ""), root = s?.basic?.[0] ?? s?.id;
  if (s?.art) return root === "literate" || root === "medicine" ? "wen" : "craft";
  return (Object.keys(MANNERS) as MannerId[]).find((k) => MANNERS[k].tags.some((t) => n.tags?.includes(t))) ?? "xia";
}
const say = (n: NpcDef, line: string): string => tr(line, n.name, C.skills.get(mainArts(n)[0] ?? "")?.name ?? "");
const one = (n: NpcDef, l: string[]): string => l[seedFromText(n.id) % l.length]!;
/** The errand by which he tries those who come, if he has one, and whether it is done. */
export const trialOf = (n: NpcDef): string | undefined => (n.master ? undefined : OWN_WORDS[n.id]?.trial);
export const tried = (m: Martial | undefined, n: NpcDef): boolean => { const t = trialOf(n); return !!t && !!m?.quests?.done[t]; };
const TRIED_SHARE = 0.2;
/** 經驗 he wants to see first; less from one he has tried. */
export function wantsExp(n: NpcDef, m?: Martial): number { const w = wantsOf(n); return tried(m, n) ? Math.round(w * TRIED_SHARE / 100) * 100 : w; }
function wantsOf(n: NpcDef): number {
  if (n.master) return n.master.needExp?.min ?? 0;
  const worth = Math.max(n.exp ?? 0, bestOf(n) ** 3 / 10), want = Math.min(EXP_MOST, worth * EXP_SHARE); return want < 200 ? 0 : Math.round(want / 100) * 100;
}
/** The name of his line. */
export const familyOf = (n: NpcDef): string => (n.master ? tr(n.master.family) : tr("{0}門下", n.name));

/** All who have taught one: the first is one's own school, then the rest, then those one is done with. */
export const teachersOf = (m: Martial | undefined): string[] => (m ? [...new Set([m.master, ...(m.tutors ?? []), ...(m.grads ?? [])])].filter((id): id is string => !!id && C.npcs.has(id)) : []);
export const isPupil = (m: Martial | undefined, id: string): boolean => !!m && (m.master === id || !!m.tutors?.includes(id) || !!m.grads?.includes(id));
/** Of this line, by any of one's teachers. */
export const ofFamily = (m: Martial | undefined, family: string): boolean => teachersOf(m).some((id) => C.npcs.get(id)?.master?.family === family);
/** Places for teachers, one more with every rank, and those taken. */
export const placesFor = (m: Martial): number => RANKS.filter(([min]) => m.exp >= min).length;
export const placesTaken = (m: Martial): number => teachersOf(m).filter((id) => !m.grads?.includes(id)).length;

/** Why he would not have p; undefined: he would. */
export function refusal(g: Game, p: Player, n: NpcDef): string | undefined {
  const m = p.martial!, ap = n.master, v = m.virtue ?? 0;
  if (!takesPupils(n)) return tr("{0}不收徒弟。", n.name);
  if (isPupil(m, n.id)) return tr("你已經是{0}的徒弟了。", n.name);
  if (ap?.needCultivator && !m.cultivator) return ap.needCultivator;
  // one 仙家 never for another
  const rival = ap?.needCultivator ? teachersOf(m).map((id) => C.npcs.get(id)!).find((o) => o.master?.needCultivator && o.master.family !== ap.family) : undefined;
  if (rival) return tr("你已經拜了{0}為師，做人不可以見異思遷。", rival.name);
  if (ap?.needAttr && p.character!.attrs[ap.needAttr.attr] < ap.needAttr.min) return ap.needAttr.refuse;
  if (ap?.needExp && m.exp < ap.needExp.min) return ap.needExp.refuse;
  if (ap?.needQuest && !m.quests?.done[ap.needQuest.id] && !m.quests?.done[ap.needQuest.or ?? ""]) return ap.needQuest.refuse;
  const manner = MANNERS[mannerOf(n)], virtue = ap ? ap.virtue : manner.virtue;
  if (virtue && (v < (virtue.min ?? -Infinity) || v > (virtue.max ?? Infinity))) return ap ? virtue.refuse : say(n, virtue.refuse);
  if (!ap && m.exp < wantsExp(n, m)) { const own = OWN_WORDS[n.id]?.few; return (own ? tr(own) : say(n, one(n, manner.few))) + "\n" + tr("（經驗要到 {0}，你有 {1}。）", wantsExp(n, m), m.exp) + (trialOf(n) && !tried(m, n) && C.quests.has(trialOf(n)!) ? "\n" + tr("（過了他的試煉「{0}」，只要 {1}。）", C.quests.get(trialOf(n)!)!.name, Math.round(wantsExp(n) * TRIED_SHARE / 100) * 100) : ""); }
  if (spurned(g, n.id, p.id)) return tr("{0}轉過身去：「你做過什麼，自己清楚。要我教你？先拿點誠意來賠不是。」（送他幾樣東西，或替他辦事）", n.name);
  if (placesTaken(m) >= placesFor(m) && !(ap?.needCultivator && m.master && !C.npcs.get(m.master)?.master?.needCultivator)) return tr("你現在跟著 {0} 位師父，貪多嚼不爛。學到出師，或者先辭別一位，段位升了也可以多拜一位。", placesTaken(m));
  return undefined;
}
export function enroll(g: Game, p: Player, n: NpcDef): Result {
  const m = p.martial!, no = refusal(g, p, n); if (no) return { ok: false, message: no };
  const old = m.master ? C.npcs.get(m.master) : undefined, up = !!n.master?.needCultivator && !!old && !old.master?.needCultivator;
  // one's own school is one with a story, if one has any; a 修士 leaves the mortal one for good
  if (up) delete m.master; else if (old && n.master && !old.master) { (m.tutors ??= []).push(old.id); delete m.master; }
  if (m.master) (m.tutors ??= []).push(n.id); else m.master = n.id;
  remember(g, n.id, p, "pupil"); g.room(p, tr("{0}向{1}恭恭敬敬地磕了四個響頭，拜他為師。", p.name, n.name));
  const own = OWN_WORDS[n.id]?.accept;
  return { ok: true, message: (up ? tr("你辭別了凡間的師門（{0}），從此一心向道。\n", old!.name) : "") + tr("你恭恭敬敬地向{0}磕了四個響頭，叫了一聲：「師父！」\n{1}", n.name, n.master ? n.master.accept : own ? tr(own) : say(n, one(n, MANNERS[mannerOf(n)].accept))) };
}
/** How far one is with him: the level each of his own arts must reach. */
export const doneAt = (n: NpcDef, art: string): number => Math.min(DONE_MOST, Math.floor((n.skills?.[art] ?? 0) * DONE_SHARE));
export const isDone = (m: Martial, n: NpcDef): boolean => mainArts(n).every((a) => (m.skills[a]?.lv ?? 0) >= doneAt(n, a));
/** After a lesson: 出師, once with each. */
export function graduate(m: Martial, n: NpcDef): string {
  if (!isPupil(m, n.id) || m.grads?.includes(n.id) || !isDone(m, n)) return ""; (m.grads ??= []).push(n.id); m.tutors = m.tutors?.filter((x) => x !== n.id);
  const { now, later } = earnQuiet(m, roadWorth(m.exp, 300)), pot = Math.floor(gainPot(m, Math.floor((now + later) / 2)));
  return "\n" + tr("{0}看你練完，很久沒有說話。「可以了。」他說，「以後在外頭，不用說是我教的。人家看得出來。」\n（出師：他還是你的師父，可是不再佔名額。經驗 +{1}，潛能 +{2}）", n.name, now + later, pot);
}
/** He is no more one's teacher (slain by one's own hand). */
export function disowned(m: Martial, id: string): boolean { if (!isPupil(m, id)) return false; if (m.master === id) delete m.master; m.tutors = m.tutors?.filter((x) => x !== id); m.grads = m.grads?.filter((x) => x !== id); return true; }
export function schoolRules(_g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "farewell") return undefined;
  const m = p.martial!, w = a.target.trim(), id = teachersOf(m).find((x) => { const n = C.npcs.get(x)!; return x === w || n.name === w || n.ids.includes(w); }), n = id && C.npcs.get(id);
  if (!n) return { ok: false, message: tr("他不是你的師父。") };
  if (m.grads?.includes(n.id)) return { ok: false, message: tr("你已經出師了，{0}不佔名額，不用辭別。", n.name) };
  const lost = Math.floor(m.pot * LEAVE_POT); m.pot -= lost; disowned(m, n.id);
  return { ok: true, message: tr("你朝著{0}住的方向磕了四個頭，寫了一封信，托人帶去。學會的武功還是你的，以後要再學，得重新拜過。（潛能 -{1}）", n.name, lost) };
}
