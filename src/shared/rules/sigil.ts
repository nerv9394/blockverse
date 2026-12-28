// 符紋: a drawing of the finger read as one of the marks (data/sigils.ts), and what it lends one's weapon for a while. The drawing itself is the action, so host and guests read the same and nothing need be believed.
import { C } from "../content.js";
import { gainPot, type Fighter } from "../combat.js";
import { hash2 } from "../noise.js";
import { ANSWERS, MARKS, OVER, SIGILS, type AnswerDef, type MarkDef, type SigilDef, type Stroke } from "../data/sigils.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";
import type { Martial } from "../martial.js";
import { artLevel, improve } from "../skills.js";
import { weatherAt } from "../time.js";

export const SIGIL_ART = "fuwen", SIGIL_PAPER = "huangzhi";
/** Heartbeats it stays (about a minute), the least likeness that counts, and how long a drawing may be. */
export const SIGIL_TICKS = 30, LIKE_MIN = 0.66, STROKE_MAX = 64;
export type Pt = [number, number];
/** On whom: which, how well it was drawn (percent), what it is worth, and until when. */
export interface SigilOn { id: string; like: number; worth: number; till: number }

// ---------- reading ----------
const N = 40;
const long = (p: Pt[]): number => { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]); return s; };
/** N points the same way apart, about their middle, the longer side 1. */
function even(p: Pt[]): Pt[] {
  const step = long(p) / (N - 1), out: Pt[] = [p[0]!]; let had = 0, [px, py] = p[0]!;
  for (let i = 1; i < p.length; i++) { let d = Math.hypot(p[i]![0] - px, p[i]![1] - py); while (had + d >= step && out.length < N && step > 0) { const k = (step - had) / d; px += (p[i]![0] - px) * k; py += (p[i]![1] - py) * k; out.push([px, py]); d = Math.hypot(p[i]![0] - px, p[i]![1] - py); had = 0; } had += d; [px, py] = p[i]!; }
  while (out.length < N) out.push(p.at(-1)!);
  const xs = out.map((q) => q[0]), ys = out.map((q) => q[1]), k = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) || 1, mx = xs.reduce((a, b) => a + b) / N, my = ys.reduce((a, b) => a + b) / N;
  return out.map(([x, y]) => [(x - mx) / k, (y - my) / k]);
}
const FORMS = MARKS.map((m) => ({ m, line: even(m.line) }));
function apart(a: Pt[], b: Pt[]): number {
  let best = 9; for (const back of [false, true]) for (let g = -20; g <= 20; g += 5) { const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180); let d = 0; for (let i = 0; i < N; i++) { const [x, y] = a[back ? N - 1 - i : i]!, [u, v] = b[i]!; d += Math.hypot(x * c - y * s - u, x * s + y * c - v); } best = Math.min(best, d / N); }
  return best;
}
/** Which mark one stroke is most like, and how like it is, 0 to 1. */
export function readStroke(p: Pt[]): { mark: MarkDef; like: number } | undefined {
  if (p.length < 4 || long(p) < 30) return undefined; const e = even(p), all = FORMS.map((f) => ({ mark: f.m, like: Math.max(0, 1 - Math.max(0, apart(e, f.line) - 0.02) * 3.4) })).sort((x, y) => y.like - x.like); return all[0];
}
/** A drawing as it is sent: two digits for x and two for y of each point, a stroke parted from the next by "/". */
export const packed = (strokes: Pt[][]): string => strokes.map((s) => { const every = Math.max(1, s.length / STROKE_MAX), out: string[] = []; for (let i = 0; i < s.length; i += every) out.push(s[Math.floor(i)]!.map((v) => String(Math.max(0, Math.min(99, Math.round(v)))).padStart(2, "0")).join("")); return out.join(""); }).join("/");
export function unpacked(path: unknown): Pt[][] | undefined {
  if (typeof path !== "string" || path.length > STROKE_MAX * 8 + 9 || !/^(?:\d{4}){1,65}(?:\/(?:\d{4}){1,65})?$/.test(path)) return undefined;
  return path.split("/").map((s) => (s.match(/\d{4}/g) ?? []).map((q): Pt => [Number(q.slice(0, 2)), Number(q.slice(2))]));
}
export interface Reading { of: Stroke[]; like: number; sigil?: SigilDef; near?: MarkDef }
export function readSigil(strokes: Pt[][]): Reading {
  const r = strokes.map(readStroke), worst = r.reduce((a, b) => Math.min(a, b?.like ?? 0), 1); if (!r.length || worst < LIKE_MIN) return { of: [], like: worst, ...(r[0] && worst > 0.4 ? { near: r.find((x) => x && x.like < LIKE_MIN)?.mark } : {}) };
  const of = r.map((x) => x!.mark.id), key = [...of].sort().join(); return { of, like: r.reduce((a, b) => a + b!.like, 0) / r.length, sigil: SIGILS.find((s) => [...s.of].sort().join() === key) };
}
// ---------- what it is worth ----------
/** From the level alone, in percent: 8 to begin with, 40 at the most. */
export const levelWorth = (lv: number): number => (lv < 1 ? 0 : Math.min(40, 8 + lv * 0.27));
/** The least that passes is worth six tenths of a perfect one. */
export const likeWorth = (like: number): number => 0.6 + 0.4 * Math.max(0, Math.min(1, (like - LIKE_MIN) / (0.95 - LIKE_MIN)));
/** Under a roof the weather is nothing to it. */
const ROOFED = /hall|inn|shop|store|bank|smithy|teahouse|cave|house|temple|palace|room|tomb|jail/;
export const skyWorth = (g: Game, p: { x: number; y: number }, s: SigilDef): number => (ROOFED.test(g.world.get(p.x, p.y)) ? 1 : s.sky?.[weatherAt(g.world.seed, g.time)?.id ?? ""] ?? 1);
/** The numbers of it, for the page and for the fight. */
export function givesOf(s: SigilDef, worth: number): { harm: number; pace: number; dodge: number; parry: number; drinks: number } { const of = (k: number | undefined): number => Math.round((k ?? 0) * worth); return { harm: of(s.harm), pace: of(s.pace), dodge: of(s.dodge), parry: of(s.parry), drinks: of((s.drinks ?? 0) * 0.5) }; }
export const sigilOn = (g: Game, m: Martial): { def: SigilDef; on: SigilOn } | undefined => { const on = m.sigil, def = on && on.till > g.time ? SIGILS.find((s) => s.id === on.id) : undefined; return on && def ? { def, on } : undefined; };
export function withSigil(g: Game, f: Fighter): Fighter {
  const s = sigilOn(g, f.m); if (!s) return f; const v = givesOf(s.def, s.on.worth), was = f.gives ?? { attack: 0, dodge: 0, parry: 0 };
  return { ...f, gives: { attack: was.attack, dodge: was.dodge + v.dodge, parry: was.parry + v.parry }, mark: s.def.of[0], harm: v.harm, quick: v.pace, drinks: (f.drinks ?? 0) + v.drinks, ...(s.def.leaves ? { leaves: s.def.leaves } : {}) };
}
// ---------- the world ----------
/** What there is to be looked at here: a mark, or a hint of what two make together. */
export function markHere(g: Game, p: { x: number; y: number }): { id: string; do: string; look: string; mark?: MarkDef; answer?: AnswerDef; done?: boolean } | undefined {
  const room = g.world.placeAt(p.x, p.y)?.room; if (!room) return undefined; const m = MARKS.find((x) => x.at === room); if (m) return { id: m.id, do: m.do, look: m.look, mark: m };
  const s = SIGILS.find((x) => x.clue?.at === room);  if (s?.clue) return { id: s.id, do: s.clue.do, look: s.clue.look };
  const a = ANSWERS.find((x) => x.at === room); return a && { id: `at-${a.id}`, do: a.do, look: a.look, answer: a };
}
/** The places that have answered him. */
export const answered = (m: Martial): number => ANSWERS.filter((a) => m.marks?.includes(`done-${a.id}`)).length;
/** The right mark, where it is wanted: once. */
function answers(g: Game, p: Player, s: SigilDef): string {
  const m = p.martial!, a = m.fight ? undefined : markHere(g, p)?.answer, key = `done-${a?.id}`; if (!a || m.marks?.includes(key)) return ""; if (!a.of.includes(s.id)) return "\n" + tr("紋路亮了一下，這裡沒有什麼動靜。也許該換一道。");
  m.marks = [...(m.marks ?? []), key]; const got = gainPot(m, a.pot); improve(m, SIGIL_ART, 30); g.emit({ to: p.id, text: tr(a.text) + "\n" + (got ? tr("（你對符紋多懂了一些。潛能 +{0}，有回應的地方 {1}/{2}）", got, answered(m), ANSWERS.length) : tr("（你對符紋多懂了一些。有回應的地方 {0}/{1}）", answered(m), ANSWERS.length)), scene: true }); return ""; // (a page of its own, as the sights of a story have)
}
/** 修士 and 妖怪 know marks as well: seeing one on his weapon they lay their own on theirs, oftener than not the one that beats it. Whoever draws none is met with none. */
function foeAnswers(g: Game, p: Player): void {
  const m = p.martial!, on = sigilOn(g, m), id = m.fight?.target, n = id ? g.npcs.get(id) : undefined, def = n && C.npcs.get(n.id); if (!on || p.dream || !n?.m || !def?.tags?.some((t) => t === "修士" || t === "妖怪") || n.m.exp < 10_000 || n.m.faint || n.m.windup || n.m.fight?.target !== p.id || sigilOn(g, n.m) || g.time - (on.on.till - SIGIL_TICKS) < 3) return;
  const roll = (salt: number): number => hash2(g.world.seed, g.time, salt, def.id.length * 31 + def.id.charCodeAt(0)); if (roll(71) > 0.3) return; const mine = on.def.of[0], beats = (Object.keys(OVER) as Stroke[]).find((x) => OVER[x] === mine)!, of = roll(72) < 0.6 ? beats : (["fire", "water", "wind"] as const)[Math.floor(roll(73) * 3)]!;
  n.m.sigil = { id: of, like: 90, worth: Math.round(Math.min(24, 4 + Math.log10(n.m.exp) * 2.6)), till: g.time + 20 }; const s = SIGILS.find((x) => x.id === of)!, clash = OVER[of] === mine ? tr("（你的{0}給壓住了。換一道剋它的。）", tr(on.def.name)) : OVER[mine] === of ? tr("（正好給你的{0}剋住。）", tr(on.def.name)) : "";
  g.fightText(g.fighter(n.id)!, g.fighter(p.id)!, def.beast ? tr("$N盯著$n的兵器低吼一聲，爪牙之間也亮起一道{0}！", tr(s.name)) : tr("$N看了看$n的兵器，冷笑一聲，手指凌空一劃，也亮起一道{0}！", tr(s.name))); if (clash) g.emit({ to: p.id, text: clash });
}
export function sigilRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "sigil") return undefined; const m = p.martial!;
  if (a.op === "see") {
    const h = markHere(g, p); if (!h) return { ok: false, message: tr("這裡沒有什麼特別的痕跡。") };
    if (!m.marks?.includes(h.id)) m.marks = [...(m.marks ?? []), h.id];
    return { ok: true, message: tr(h.look) + (!m.skills[SIGIL_ART]?.lv ? "\n" + tr("（茶館的說書先生會教人把這些紋路畫在兵器上。問他「符紋」。）") : "") };
  }
  const lv = artLevel(m, SIGIL_ART), learnt = (m.skills[SIGIL_ART]?.lv ?? 0) >= 1;
  if (!learnt) return { ok: false, message: tr("你沒學過符紋，畫了也不過是一張花紙。（茶館的說書先生會教）") };
  if (!(p.inventory[SIGIL_PAPER] > 0)) return { ok: false, message: tr("你身上沒有黃紙。（茶館的說書先生有賣）") };
  const strokes = unpacked(a.path); if (!strokes) return { ok: false, message: tr("紙上什麼也沒有。") };
  const r = readSigil(strokes);
  if (!r.of.length) return { ok: false, message: r.near ? tr("有點像{0}，還差一些。（紙沒有用掉，再畫）", tr(r.near.name)) : tr("紙上只是一團亂線。（紙沒有用掉，再畫）") };
  const s = r.sigil!; if (lv < s.level) return { ok: false, message: tr("兩道紋路在紙上打架，誰也不讓誰。你的符紋還壓不住它們。（要 {0} 級，你現在 {1} 級）", s.level, lv) };
  if (!--p.inventory[SIGIL_PAPER]) delete p.inventory[SIGIL_PAPER];
  const sky = skyWorth(g, p, s), worth = Math.round(levelWorth(lv) * likeWorth(r.like) * sky * 10) / 10, first = !m.marks?.includes(s.id); if (first) m.marks = [...(m.marks ?? []), s.id];
  m.sigil = { id: s.id, like: Math.round(r.like * 100), worth, till: g.time + SIGIL_TICKS }; const up = improve(m, SIGIL_ART, 3 + Math.round(r.like * 5)), w = g.fighter(p.id)?.weapon?.name ?? tr("雙手"), v = givesOf(s, worth);
  g.room(p, tr("{0}一筆畫成一道符，往{1}上一拍，紋路亮了起來。", p.name, w));
  const adds = [v.harm ? tr("傷害 +{0}%", v.harm) : "", v.pace ? tr("行動力 +{0}%", v.pace) : "", v.dodge ? tr("閃避 +{0}%", v.dodge) : "", v.parry ? tr("招架 +{0}%", v.parry) : "", v.drinks ? tr("打中回氣 {0}%", v.drinks) : ""].filter(Boolean).join(tr("、"));
  return { ok: true, message: tr("你一筆畫成{0}，往{1}上一拍，紋路亮了起來！（像 {2}%：{3}）", tr(s.name), w, m.sigil.like, adds) + (sky > 1 ? tr("天時相助。") : sky < 1 ? tr("天時不合，弱了一些。") : "") + (up.levelled ? "\n" + tr("你的{0}進步了！（現在 {1} 級）", C.skills.get(SIGIL_ART)!.name, m.skills[SIGIL_ART]!.lv) : "") + answers(g, p, s) };
}
/** Each heartbeat: his foe may answer it, and it fades. */
export function sigilFade(g: Game, p: Player): void { if (p.martial?.fight) foeAnswers(g, p); const s = p.martial?.sigil; if (s && s.till <= g.time) { delete p.martial!.sigil; g.emit({ to: p.id, text: tr("{0}的紋路淡了下去。", tr(SIGILS.find((x) => x.id === s.id)?.name ?? "")) }); } }
