// Help with what an errand wants done at a place (owner 2026-12-26: 「任務 hints 越困難越少，但要有足夠彈性觸發」, 「初期要比較明顯，甚至要有明確指示，否則很容易卡」). At the place there is always a
// button. A newcomer is told outright; a little later four ways are offered, one of them right; later still one gets them only after thinking for a while or trying in vain; the hardest
// errands give no more than a first letter. Pure: it reads the state, the pages show it.
import { C } from "../content.js";
import type { Game, Player, Result } from "../game.js";
import { said, t as tr } from "../i18n.js";
import { amountOf, plain, wornIds } from "./gear.js";
import { waitOf, actives, type ActiveQuest, type QuestDef } from "../quests.js";
import { hash2, seedFromText } from "../noise.js";
import { clockAt, weatherAt } from "../time.js";
import { taleAsks } from "./tale.js";

export type HelpLevel = 0 | 1 | 2 | 3;
/** 0 told outright, 1 four ways, 2 the same after a while, 3 hardly anything. */
export function helpLevel(q: QuestDef, exp: number): HelpLevel {
  const need = q.minExp ?? 0;
  return q.race || (need < 800 && exp < 1000) ? 0 : need < 3000 ? 1 : need < 8000 ? 2 : 3;
}
export interface Riddle {
  act: ActiveQuest; q: QuestDef; level: HelpLevel;
  /** What may be said (none: be still, or only bring what is asked). */
  words?: string[];
  /** Heartbeats of stillness still to go. */
  waits?: number;
  /** What is not as it should be, in words. */
  lacks: string[];
}
/** The errand in hand that waits for something to be said or done right here. */
export function riddleHere(g: Game, p: Player): Riddle | undefined {
  const m = p.martial, here = g.world.placeAt(p.x, p.y)?.room;
  if (!m || !here || m.fight) return undefined;
  for (const act of actives(m.quests)) {
    const q = C.quests.get(act.id);
    if (!q || !("secret" in q.goal) || act.progress || q.goal.secret.room !== here) continue;
    const s = q.goal.secret, lacks: string[] = [], clock = clockAt(g.time), it = (id: string): string => C.items.get(id)?.name ?? id;
    if (s.night !== undefined && clock.night !== s.night) lacks.push(s.night ? tr("要等天黑") : tr("要等天亮"));
    if (s.shichen && !s.shichen.includes(clock.shichen)) lacks.push(tr("時辰不對，要等{0}", s.shichen.map((x) => tr(C.shichen.list()[x]?.name ?? "")).join(tr("或"))));
    if (s.weather && !s.weather.includes(weatherAt(g.world.seed, g.time)?.id ?? "")) lacks.push(tr("天氣不對，要等：{0}", [...new Set(s.weather.map((x) => tr(C.weathers.get(x)?.name ?? "")))].join(tr("、"))));
    if (s.wear && !wornIds(m).some((x) => plain(x) === s.wear)) lacks.push(tr("要穿戴{0}", it(s.wear)));
    if (s.wield && plain(m.wield) !== s.wield) lacks.push(tr("手裡要拿{0}", it(s.wield)));
    if (s.carry && !amountOf(p.inventory, s.carry)) lacks.push(tr("身上要有{0}", it(s.carry)));
    if (s.minSkill && (m.skills[s.minSkill.id]?.lv ?? 0) < s.minSkill.level) lacks.push(tr("{0}要練到 {1} 級", C.skills.get(s.minSkill.id)?.name ?? "", s.minSkill.level));
    if (s.noArmy && m.army?.men) lacks.push(tr("不能帶兵"));
    if (s.guise && !m.guise) lacks.push(tr("要先變化成別的樣子"));
    if (s.clean && m.taint) lacks.push(tr("手上要乾淨（沒有貪名）"));
    if (s.condition && !m.conditions?.[s.condition]) lacks.push(tr("還不是「{0}」的樣子", C.conditions.get(s.condition)?.name ?? ""));
    return { act, q, level: helpLevel(q, m.exp), ...(s.words ? { words: s.words } : {}), ...(s.waits ? { waits: Math.max(0, waitOf(s) - (act.waited ?? 0)) } : {}), lacks };
  }
  const ask = taleAsks(g, p), q = ask && C.quests.get(ask.act.id);
  if (!ask || !q) return undefined;
  return { act: ask.act, q, level: helpLevel(q, m.exp), words: ask.st.choices.find((c) => c.says && (c.room ?? ask.st.room) === here)!.says!, lacks: [] };
}
/** What is found out of one's own head pays so many times the experience and potential (owner 2026-12-26: 「小心這樣會把命令功能廢掉」): the buttons are there for who is stuck, the words
 *  for who likes to think. */
export const WISE_PAY = 1.25;
/** He looks at the ways to try (or lets the button do it): the errand goes on, the extra is gone. */
export function thinkRules(g: Game, p: Player): Result {
  const r = riddleHere(g, p);
  if (!r?.words) return { ok: false, message: tr("這裡沒有什麼要想的。") };
  r.act.helped = true;
  return { ok: true };
}
/** The word was said: his own, unless he had looked. */
export function foundOut(act: ActiveQuest): string { if (act.helped) { delete act.wise; return ""; } act.wise = true; return tr("（是你自己想通的：交差時經驗和潛能多 {0}%）", Math.round((WISE_PAY - 1) * 100)); }
/** A word as one would say it: of the ways to put it the plainest ("A+B" wants both). */
export const spoken = (w: string): string => w.split("+").join(tr("，"));
const numeral = (w: string): boolean => /[0-9一二三四五六七八九十百千]|\b(?:two|three|four|five|six|seven|eight|nine|ten|\w+teen|\w+ty|hundred|thousand)\b/i.test(w);
/** Four ways, one of them right: the others are what other errands wait for, as long and of the same sort. The same each time. */
export function waysFor(r: Riddle): string[] {
  const right = r.words!.find((w) => !/^[0-9]+$/.test(w)) ?? r.words![0], seed = seedFromText(r.q.id), len = (w: string) => [...w].length;
  const pool = C.quests.list().flatMap((q) => (q.id === r.q.id ? [] : "secret" in q.goal ? [q.goal.secret.words?.[0] ?? ""] : [])).filter((w) => w && !w.includes("+") && !r.words!.some((x) => said(w, x) || said(x, w)));
  const near = [...new Set(pool)].map((w, i) => ({ w, d: (numeral(w) === numeral(right) ? 0 : 20) + Math.min(9, Math.abs(len(w) - len(right))) + hash2(seed, i, 3) })).sort((a, b) => a.d - b.d).slice(0, 3).map((x) => x.w);
  return [right, ...near].map((w, i) => ({ w, r: hash2(seed, i, 7) })).sort((a, b) => a.r - b.r).map((x) => x.w);
}
/** After how many heartbeats there, or how many words in vain, the four ways are offered (2) or the beginning of the right one (3). */
export const THINK = { beats: [0, 10, 25, 90], tries: [0, 1, 2, 4] };
export const thoughtOut = (r: Riddle, beats: number): boolean => beats >= THINK.beats[r.level] || (r.act.tries ?? 0) >= THINK.tries[r.level];
/** Said there in vain: how near it was. A word shared, half of two, or nothing at all. */
export function nearness(words: string[], line: string): "half" | "near" | "no" {
  if (words.some((w) => w.includes("+") && w.split("+").some((x) => said(line, x)))) return "half";
  return words.some((w) => [...w].length > 1 && [...w].filter((c) => /[\u4e00-\u9fff]/.test(c) && line.includes(c)).length * 2 >= [...w].length) ? "near" : "no";
}
export function vain(words: string[], line: string): string {
  const k = nearness(words, line);
  return k === "half" ? tr("（說對了一半，還差一半。）") : k === "near" ? tr("（很接近了，換個說法試試。）") : tr("（沒有動靜。不是這句話。）");
}
/** Does this line, typed without 說, answer what is waited for here? */
export const answersHere = (g: Game, p: Player, line: string): boolean => { const r = riddleHere(g, p); return !!r?.words?.some((w) => said(line, w)); };
