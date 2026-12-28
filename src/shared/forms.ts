// 剛 快 巧 (owner 2026-12-23: 「可否招式有相克，不是死板一招最強」): every move goes one of three ways, and each way beats one and loses to another, so no move is the best.
// 快打剛: the quick gets in before the heavy blow falls. 剛破巧: weight goes through a feint. 巧制快: a feint draws out the hasty.
import type { Move, PerformDef } from "./skills.js";

export type Form = "gang" | "kuai" | "qiao";
export const FORMS: Form[] = ["gang", "kuai", "qiao"];
/** What each way beats. */
export const BEATS: Record<Form, Form> = { kuai: "gang", gang: "qiao", qiao: "kuai" };
export const FORM_NAME: Record<Form, string> = { gang: "剛", kuai: "快", qiao: "巧" };
export const isForm = (x: unknown): x is Form => x === "gang" || x === "kuai" || x === "qiao";
/** The one that beats f. */
export const counterOf = (f: Form): Form => FORMS.find((x) => BEATS[x] === f)!;

/** A move that hits hard is 剛, one that hits surely is 快, one that is neither, or leaves something behind, is 巧. */
export function formOf(m: Move): Form {
  if (m.way) return m.way;
  if (m.condition) return "qiao";
  const h = m.hit ?? 0, d = m.dmg ?? 0;
  return d > h + 5 ? "gang" : h > d + 5 ? "kuai" : "qiao";
}
/** 絕招 likewise (the same three as `answerOf`): a trick, a string of blows, one great blow. */
export const performForm = (p: PerformDef): Form => (p.stun || p.condition ? "qiao" : (p.hits ?? 1) > 1 ? "kuai" : "gang");

/** How great a 絕招 is, by the 內力 it takes: 1 what anyone learns with a basic skill, 2, 3, 4 the great ones. The screen shows it accordingly
 *  (owner 2026-12-24: 「不同的 performance 有不同程度的 popup 動畫」). */
export type Grade = 1 | 2 | 3 | 4;
export const gradeOf = (p: PerformDef): Grade => (!p.neili ? 1 : p.neili < 50 ? 2 : p.neili < 75 ? 3 : 4);

/** 1: f has the better of r, -1: the worse, 0: neither. */
export const clash = (f: Form | undefined, r: Form | undefined): number => (!f || !r ? 0 : BEATS[f] === r ? 1 : BEATS[r] === f ? -1 : 0);
/** What having the better of it is worth: in the chance to hit and in the harm. */
export const EDGE_HIT = 0.3;
export const EDGE_DMG = 0.25;
/** A beginner (經驗) is not punished for it as others are: to be beaten counts for this share of it till then. */
export const TENDER_TILL = 2000, TENDER = 0.4;
/** The ways a set of moves can go (owner 2026-12-28: 「猜拳與招式合拼」): what is not in the art in hand cannot be struck. */
export const waysOf = (moves: readonly Move[]): Form[] => FORMS.filter((f) => moves.some((m) => formOf(m) === f));
/** The way someone falls back on more than on any other: always the same for the same one, so that it can be found out beforehand. */
export function habitOf(id: string, ways: readonly Form[]): Form {
  const all = ways.length ? ways : FORMS; let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return all[(h >>> 3) % all.length]!;
}
/** How often he does; the greater the master the more he is what he is (owner 2026-12-28), and how much of his wits goes into turning on one who keeps to one way. */
export const HABIT = 0.5, SET_WAYS = 0.35, WILY = 0.5;
/** The same 絕招 again in one fight: he has seen it. Less each time, down to this many times. */
export const STALE = 12;
export const STALE_MAX = 3;
/** Rounds of the same way before a thinking foe turns to what beats it. */
export const SEEN_THROUGH = 4;
