// 平 險 絕 (owner 2026-12-25: 「我想有不同難度任務，加強挑戰性，但回報亦好」): the last foe of a kill errand may be met on harder terms, chosen on
// taking it. He is then a match for whoever comes (險) or more than one (絕), there are things one has agreed not to do, and it pays more.
// 平 is always there, so no story ever waits on it; a lost bout costs nothing but the day.
import { C } from "../content.js";
import { REBOUND_GAP, attackBasic, type Fighter } from "../combat.js";
import { ORE } from "../data/gear.js";
import type { Action, Game, Player, Result } from "../game.js";
import { canRaise, effLevel, type Martial } from "../martial.js";
import { hash2, seedFromText } from "../noise.js";
import { actives, type ActiveQuest, type QuestDef, type QuestLog } from "../quests.js";
import type { SkillDef } from "../skills.js";
import { clockAt } from "../time.js";
import { gapOf } from "./party.js";
import { keepStory } from "./gear.js";
import { t as tr } from "../i18n.js";

export type Dare = 1 | 2;
export type Ban = "time" | "food" | "art";
/** How the foe stands to the hero (`gapOf`) in each, and what 經驗 and 潛能 are multiplied by. Measured with tools/dares.mjs. */
export const DARE_GAP: Record<Dare, number> = { 1: 1.8, 2: 3.2 };
export const DARE_PAY: Record<Dare, number> = { 1: 2, 2: 4 };
/** 限時: heartbeats (two days of the game, about twenty minutes). */
export const DARE_TIME = 576;
export const DARE_ORE = 0.5;
/** Titles by how many different errands one has done at 絕. */
export const DARE_TITLES: [number, string][] = [[1, "不服輸"], [3, "敢為人先"], [7, "險中求勝"], [12, "百折不回"], [20, "絕處逢生"]];

export const dareName = (n: number | undefined): string => (n === 2 ? tr("絕") : n === 1 ? tr("險") : tr("平"));
/** May it be done on harder terms? (Not a newcomer's lesson, nor one whose foe is no fighter: `plain`.) */
export const dareable = (q: QuestDef | undefined): q is QuestDef & { goal: { kill: { npc: string; count: number } } } => !!q && "kill" in q.goal && q.guide === undefined && !q.plain;
/** What one agrees not to do: one thing for 險 (always the same one for an errand), two for 絕. */
export const bansOf = (q: QuestDef, n: number | undefined): Ban[] => (!n ? [] : n === 2 ? ["time", "food"] : [(["time", "food", "art"] as const)[seedFromText(q.id) % 3]]);
export const banText = (b: Ban): string => (b === "time" ? tr("兩日之內辦成（約 20 分鐘）") : b === "food" ? tr("打的時候不吃藥、不吃東西") : tr("不使絕招"));
export const dareTitle = (log: QuestLog | undefined): string | undefined => {
  const n = Object.values(log?.feats ?? {}).filter((x) => x === 2).length, t = DARE_TITLES.filter(([k]) => n >= k).at(-1);
  return t && tr(t[1]);
};
/** The foe of the errand (or one that counts as him). */
const isFoe = (q: QuestDef, id: string): boolean => "kill" in q.goal && (q.goal.kill.npc === id || q.goal.kill.npc === C.npcs.get(id)?.countsAs);
const lastOne = (q: QuestDef, act: ActiveQuest): boolean => "kill" in q.goal && act.progress === q.goal.kill.count - 1;
/** The errand p has in hand on harder terms against this one, if his last foe is next. */
export function dareOn(p: Player | undefined, npc: string): { act: ActiveQuest; q: QuestDef } | undefined {
  const all = actives(p?.martial?.quests).flatMap((act) => { const q = C.quests.get(act.id); return q && act.dare && isFoe(q, npc) && lastOne(q, act) ? [{ act, q }] : []; });
  return all.sort((a, b) => (a.act.rest ?? 0) - (b.act.rest ?? 0) || b.act.dare! - a.act.dare!)[0];
}

const topLv = (exp: number): number => { let l = 0; while (canRaise(l + 1, exp)) l++; return l; };
const BODY = ["dodge", "parry", "force"];
/** `base` made k times as strong (k > 1), keeping the share of 氣 and 內力 left. */
function raised(f: Fighter, base: Martial, k: number, deep: number): Martial {
  const m = structuredClone(f.m), up = Math.cbrt(k), hit = attackBasic(f)?.id;
  m.exp = Math.round(base.exp * k) + Math.round((k - 1) * 50);
  // small folk know next to nothing: what a body of that strength would know, coming in gradually
  const least = Math.floor(topLv(m.exp) * 0.6 * Math.min(1, (k - 1) / 2));
  for (const [id, s] of Object.entries(base.skills)) m.skills[id] = { lv: Math.floor(s.lv * up), pts: 0 };
  for (const id of [...BODY, ...(hit ? [hit] : [])]) if ((m.skills[id]?.lv ?? 0) < least) m.skills[id] = { lv: least, pts: 0 };
  // his 內功 does not run so deep that every blow comes back on the striker (反震): no skill would help against that
  const force = m.skills.force, was = base.skills.force?.lv ?? 0;
  if (force) while (force.lv > was && effLevel(m, "force") > deep + REBOUND_GAP) force.lv--;
  const qi = Math.round(base.qi.max * Math.sqrt(up)), share = qi / m.qi.max;
  m.qi = { max: qi, eff: Math.round(m.qi.eff * share), cur: Math.round(m.qi.cur * share) };
  const full = effLevel(m, "force") * 10, had = m.maxNeili ? m.neili / m.maxNeili : 1;
  m.maxNeili = Math.max(m.maxNeili, full); m.neili = Math.round(m.maxNeili * had);
  m.jiali = Math.max(m.jiali, Math.floor(effLevel(m, "force") / 4));
  return m;
}
/** The foe as he will stand before `me`: never weaker than he is. */
export function matched(me: Fighter, foe: Fighter, n: Dare): Fighter {
  const base = structuredClone(foe.m), deep = effLevel(me.m, "force"), at = (k: number): Fighter => ({ ...foe, m: raised(foe, base, k, deep) });
  if (gapOf(me, foe) >= DARE_GAP[n] * 0.93) return foe;
  let lo = 1, hi = 2;
  while (hi < 1e6 && gapOf(me, at(hi)) < DARE_GAP[n]) { lo = hi; hi *= 2; }
  for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (gapOf(me, at(mid)) < DARE_GAP[n]) lo = mid; else hi = mid; }
  return at(hi);
}
/** 絕: one who has no 絕招 of his own has got hold of one (beasts fight as beasts). */
function armed(g: Game, f: Fighter, quest: string): void {
  const def = C.npcs.get(f.id), basic = attackBasic(f);
  if (!basic || def?.beast) return;
  const lv = f.m.skills[basic.id]?.lv ?? 0, usable = (s: SkillDef | undefined) => !!s?.performs?.some((x) => x.minLevel <= lv);
  if (usable(C.skills.get(f.m.enabled[basic.id] ?? ""))) return;
  const all = C.skills.filter((s) => !s.art && !s.cultivator && !!s.moves?.length && !!s.basic?.includes(basic.id) && (s.weapon ?? null) === (f.weapon?.kind ?? null) && usable(s));
  if (!all.length) return;
  const own = all[Math.floor(hash2(seedFromText(quest), 5, 9) * all.length)];
  f.m.skills[own.id] = { lv, pts: 0 }; f.m.enabled[basic.id] = own.id;
}
/** The foe as p would meet him now, harder terms counted: for an estimate, and before a blow. */
export function sized(g: Game, p: Player, foe: Fighter): Fighter {
  const on = foe.player || g.npcs.get(foe.id)?.dare ? undefined : dareOn(p, foe.id), me = g.fighter(p.id);
  if (!on || !me || (on.act.rest ?? 0) > g.time) return foe;
  const f = { ...foe, m: structuredClone(foe.m) };
  if (on.act.dare === 2) armed(g, f, on.q.id);
  return matched(me, f, on.act.dare!);
}
/** About how a usual player fares by `gapOf` (tools/dares.mjs, 2026-12-25: one who uses his 絕招 and answers now and then), in tenths. */
const ODDS: [number, number][] = [[0.6, 9], [0.9, 8], [1.2, 7], [1.5, 6], [1.95, 5], [2.3, 4], [2.8, 3], [3.8, 2], [6, 1]];
export const tenths = (gap: number): number => ODDS.find(([g]) => gap < g)?.[1] ?? 0;
/** What each way of doing it means for p now, for the menu. */
export function dareTerms(g: Game, p: Player, q: QuestDef, n: 0 | Dare): { odds?: number; bans: Ban[]; pay: number; prize?: string } {
  const me = g.fighter(p.id), foe = "kill" in q.goal ? g.fighter(q.goal.kill.npc) : undefined;
  let f = foe && { ...foe, m: structuredClone(foe.m) };
  if (me && f && n) { if (n === 2) armed(g, f, q.id); f = matched(me, f, n); }
  return { ...(me && f ? { odds: tenths(gapOf(me, f)) } : {}), bans: bansOf(q, n), pay: n ? DARE_PAY[n] : 1, ...(n === 2 && q.prize && p.martial?.quests?.feats?.[q.id] !== 2 ? { prize: q.prize } : {}) };
}

/** Is `ban` agreed to in the bout p is in now? */
export function barred(g: Game, p: Player | undefined, ban: Ban): boolean {
  const s = p && [...g.npcs.values()].find((x) => x.dare?.by === p.id && x.dare.on && !x.dare.void), q = s && C.quests.get(s.dare!.quest);
  return !!q && bansOf(q, s!.dare!.n).includes(ban);
}
const nextDay = (time: number): number => { const day = clockAt(time).day; let t = time + 1; while (clockAt(t).day === day) t++; return t; };
const helped = (g: Game, p: Player): boolean => !!p.martial?.ally || (!!p.team && [...g.players.values()].some((o) => o.id !== p.id && o.team === p.team && !o.gone && o.x === p.x && o.y === p.y));

/** The bout is on: he gathers all he has. */
function begin(g: Game, p: Player, npc: string): void {
  const s = g.npcs.get(npc), on = dareOn(p, npc);
  if (!s || s.dead || s.dare || !on || (on.act.rest ?? 0) > g.time || helped(g, p) || (s.m?.fight && s.m.fight.target !== p.id)) return;
  s.dare = { by: p.id, quest: on.q.id, n: on.act.dare! };
  const f = g.fighter(npc)!, me = g.fighter(p.id)!, share = f.m.qi;
  // he comes to it whole, whatever was done to him before
  share.cur = share.eff = share.max; delete f.m.conditions; delete f.m.faint; delete f.m.stun;
  if (on.act.dare === 2) armed(g, f, on.q.id);
  s.m = matched(me, f, on.act.dare!).m;
  g.fightText(f, me, C.npcs.get(npc)?.beast ? tr("$N豎起了毛，喉嚨裡滾出一聲低吼。這一回，牠把你當成了對手。") : tr("$N看了$n一眼，把外衣一緊：「原來是衝著我來的。好，今天就分個高下！」"));
}

export function dareRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial;
  if (!m) return undefined;
  if (a.type === "dare") {
    const act = actives(m.quests).find((x) => x.id === a.id), q = C.quests.get(a.id);
    if (!act || !q) return { ok: false, message: tr("你手上沒有這件任務。") };
    if (a.n !== 0 && a.n !== 1 && a.n !== 2) return { ok: false, message: tr("難度有三種：平、險、絕。") };
    if (!dareable(q)) return { ok: false, message: tr("這件事照著辦就行，沒有難易可選。") };
    if (g.questReady(p, act)) return { ok: false, message: tr("事情已經辦成了，回去交差吧。") };
    if ([...g.npcs.values()].some((s) => s.dare?.by === p.id && s.dare.quest === q.id && s.dare.on)) return { ok: false, message: tr("已經動上手了，現在改不了。") };
    if (a.n === (act.dare ?? 0)) return { ok: true, message: tr("「{0}」就照「{1}」的辦法辦。", q.name, dareName(a.n)) };
    if (a.n === 0) { delete act.dare; delete act.by; delete act.rest; return { ok: true, message: tr("「{0}」改成「平」，照平常的辦法辦就行。", q.name) }; }
    if (a.n > (act.dare ?? 0) && !g.npcsAt(p.x, p.y).some((n) => n.def.id === q.giver)) return { ok: false, message: tr("要挑難的辦，得當面跟{0}說。", C.npcs.get(q.giver)?.name ?? "") };
    if ((act.rest ?? 0) > g.time && a.n > act.dare!) return { ok: false, message: tr("今天已經敗過一次了，明天再說。") };
    act.dare = a.n;
    const bans = bansOf(q, a.n);
    if (bans.includes("time")) act.by = g.time + DARE_TIME; else delete act.by;
    return { ok: true, message: tr("你決定用「{0}」的辦法辦「{1}」：一個人去，{2}。", dareName(a.n), q.name, bans.map(banText).join(tr("、"))) };
  }
  // what was agreed to
  if ((a.type === "eat" || a.type === "heal" || a.type === "use") && barred(g, p, "food")) return { ok: false, message: tr("說好了這一仗不吃藥、不吃東西。") };
  if (a.type === "perform" && barred(g, p, "art")) return { ok: false, message: tr("說好了這一仗不使絕招。") };
  if (a.type === "kill" || a.type === "charge" || a.type === "backstab" || a.type === "perform") {
    const foe = a.target ? g.findTarget(p, a.target) : undefined, on = foe && !foe.player ? dareOn(p, foe.id) : undefined;
    if (!on || m.fight?.target === foe!.id && m.fight.kill) return undefined;
    if ((on.act.rest ?? 0) > g.time) return { ok: false, message: tr("你今天敗過一次，氣還沒順過來，明天再來會他。（不想等的話，可以在「任務」裡把難度改成「平」）") };
    if (helped(g, p)) return { ok: false, message: tr("說好了一個人去。先請同伴避一避。（或者在「任務」裡把難度改成「平」）") };
    if (a.type === "perform" && bansOf(on.q, on.act.dare).includes("art")) return { ok: false, message: tr("說好了這一仗不使絕招。") };
    begin(g, p, foe!.id);
  }
  return undefined;
}

/** Before the blows of a heartbeat: bouts that others began (a beast that sprang), and foes who keep up with a hero who draws a better sword half-way. */
export function dareStart(g: Game): void {
  for (const p of g.players.values()) {
    const t = p.martial?.fight?.kill ? p.martial.fight.target : undefined, s = t ? g.npcs.get(t) : undefined;
    if (!s) continue;
    if (!s.dare) begin(g, p, s.id);
    if (s.dare?.by !== p.id) continue;
    s.dare.on = true;
    if (helped(g, p) || [...g.players.values(), ...g.npcs.values()].some((x) => x.id !== p.id && ("martial" in x ? x.martial : (x as { m?: Martial }).m)?.fight?.target === s.id)) {
      if (!s.dare.void) { s.dare.void = true; g.emit({ to: p.id, text: tr("（有人插手，這一仗不算數。先退開，再一個人來。）") }); }
      continue;
    }
    const me = g.fighter(p.id), foe = g.fighter(s.id);
    if (me && foe) s.m = matched(me, foe, s.dare.n).m;
  }
}
/** After them: did it end without him falling? */
export function dareTick(g: Game): void {
  for (const s of g.npcs.values()) {
    const d = s.dare;
    if (!d) continue;
    if (s.dead) { delete s.dare; continue; }
    const p = g.players.get(d.by), act = actives(p?.martial?.quests).find((x) => x.id === d.quest);
    if (p?.martial?.fight?.target === s.id || (p && s.m?.fight?.target === p.id && p.x === s.x && p.y === s.y)) continue;
    delete s.dare;
    s.m = g.martialOf(C.npcs.get(s.id)!); // (what he had gathered goes with the bout)
    // never begun, spoilt by others, or the line dropped: that is no defeat
    if (!d.on || d.void || !p || p.away || !act?.dare) continue;
    act.rest = nextDay(g.time);
    if (act.by !== undefined) act.by = act.rest + DARE_TIME;
    g.emit({ to: p.id, text: tr("（「{0}」這一仗沒有打贏。明天可以再去，經驗潛能都不會因此扣掉；也可以在「任務」裡把難度改成「平」。）", C.quests.get(d.quest)?.name) });
  }
}
/** Two days gone: the errand goes on as an ordinary one. */
export function dareClock(g: Game, p: Player): void {
  for (const act of actives(p.martial?.quests)) {
    const q = C.quests.get(act.id);
    if (!q || !act.dare || act.by === undefined || g.time < act.by || g.questReady(p, act) || [...g.npcs.values()].some((s) => s.dare?.by === p.id && s.dare.quest === act.id)) continue;
    delete act.dare; delete act.by; delete act.rest;
    g.emit({ to: p.id, text: tr("（「{0}」說好的兩日已經過了，改成「平」，照平常的辦法辦就行。）", q.name) });
  }
}
/** He fell: does it count for this errand? */
export function dareWon(g: Game, who: string, act: ActiveQuest, q: QuestDef, npc: string): boolean {
  if (!act.dare || !lastOne(q, act)) return true;
  const d = g.npcs.get(npc)?.dare;
  if (d && d.by === who && d.quest === act.id && !d.void) return true;
  g.emit({ to: who, text: tr("（這一仗不照「{0}」的規矩，「{1}」不算辦成。）", dareName(act.dare), q.name) });
  return false;
}
/** What harder terms add when it is reported, besides 經驗 and 潛能. */
export function darePrize(g: Game, p: Player, q: QuestDef, n: Dare | undefined): string[] {
  if (!n) return [];
  const log = p.martial!.quests!, got: string[] = [], before = dareTitle(log), first = log.feats?.[q.id] !== 2;
  const give = (id: string, k: number) => { p.inventory[id] = (p.inventory[id] ?? 0) + k; got.push(tr("{0} × {1}", C.items.get(id)!.name, k)); };
  if (n === 2 ? first : g.rand() < DARE_ORE) give(ORE, n);
  if (n === 2 && first && q.prize && C.items.has(q.prize)) { give(q.prize, 1); keepStory(p.martial!, q.prize); }
  (log.feats ??= {})[q.id] = Math.max(n, log.feats[q.id] ?? 0) as Dare;
  const now = dareTitle(log);
  if (now && now !== before) got.push(tr("稱號「{0}」", now));
  return got;
}
