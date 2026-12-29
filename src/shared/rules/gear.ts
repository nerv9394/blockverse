// What one wears and wields (2026-12-22): four places on the body (身 頭 腳 佩), sets, grades of make, and 淬煉.
import { C, type Gives, type ItemDef, type SetDef } from "../content.js";
import { GRADES, ORE } from "../data/gear.js";
import { take, type Action, type Game, type Player, type Result } from "../game.js";
import { formatMoney, type Martial } from "../martial.js";
import { t as tr } from "../i18n.js";
import { artLevel } from "../skills.js";

export type Slot = "body" | "head" | "feet" | "charm";
export const slotOf = (it: ItemDef): Slot => it.slot ?? "body";
/** What is on the body: 身 (`wear`, as in old saves) and the other places. */
export const wornIds = (m: Martial | undefined): string[] => (m ? [m.wear, ...Object.values(m.worn ?? {})].filter((x): x is string => !!x) : []);
export const isWorn = (m: Martial | undefined, id: string): boolean => wornIds(m).includes(id);
/** The plain thing behind a better-made one. */
export const plain = (id: string | undefined): string | undefined => (id ? C.items.get(id)?.base ?? id : undefined);

/** How many of a thing someone has, better-made ones counted: what an errand asks for may have been 淬煉. */
export const amountOf = (inv: Record<string, number>, id: string): number => [id, ...GRADES.map((_, i) => `${id}~${i + 1}`)].reduce((s, x) => s + (inv[x] ?? 0), 0);
/** Hand over n of them, the plainest first. */
export function takeAny(p: Player, id: string, n: number): void {
  for (const x of [id, ...GRADES.map((_, i) => `${id}~${i + 1}`)]) { const k = Math.min(n, p.inventory[x] ?? 0); if (k > 0) { take(p, x, k); n -= k; } }
}
/** An inventory from a save: a grade that is no more (精良虎皮, for one day in 2026-12) is the plain thing again. */
export function plainAgain(inv: Record<string, number>): void {
  for (const [id, n] of Object.entries(inv)) {
    const base = id.split("~")[0];
    if (base !== id && !C.items.has(id) && C.items.has(base)) { delete inv[id]; inv[base] = (inv[base] ?? 0) + n; }
  }
}

export function takeOff(m: Martial, id: string): void {
  if (m.wear === id) delete m.wear;
  for (const [s, x] of Object.entries(m.worn ?? {})) if (x === id) delete m.worn![s];
}

/** The most that gear may add to any one side, in percent. */
export const GEAR_MAX = 40;
export interface Gear { armor: number; gives: Required<Gives>; against?: Record<string, number>; drinks?: number; shuns?: string[]; sets: { set: SetDef; n: number }[] }
export function gearOf(p: Player): Gear {
  const m = p.martial, gives = { attack: 0, dodge: 0, parry: 0 };
  const add = (g?: Gives) => { for (const k of ["attack", "dodge", "parry"] as const) gives[k] += g?.[k] ?? 0; };
  const on = [...wornIds(m), ...(m?.wield ? [m.wield] : [])].filter((id) => p.inventory[id] > 0);
  let armor = 0, drinks = 0;
  const against: Record<string, number> = {}, shuns: string[] = [];
  for (const id of on) { const it = C.items.get(id); armor += it?.armor ?? 0; add(it?.gives);
    for (const [t, n] of Object.entries(it?.against ?? {})) against[t] = (against[t] ?? 0) + n;
    drinks += it?.drinks ?? 0; shuns.push(...(it?.shuns ?? [])); }
  for (const [t, n] of Object.entries((m?.oil && C.items.get(m.oil.id)?.oil?.against) || {})) against[t] = (against[t] ?? 0) + n;
  const sets: Gear["sets"] = [];
  const pieces = (ids: string[], set: SetDef) => new Set(ids.filter((id) => C.items.get(id)?.set === set.id).map(plain)).size;
  for (const set of C.sets.list()) {
    // a set one merely carries still wants one piece of it in use
    const used = pieces(on, set), n = set.carry && used ? pieces(Object.keys(p.inventory).filter((id) => p.inventory[id] > 0), set) : used;
    if (!n) continue;
    sets.push({ set, n });
    let best: Gives | undefined;
    for (const s of set.steps) if (n >= s.n) best = s.gives;
    add(best);
  }
  for (const k of ["attack", "dodge", "parry"] as const) gives[k] = Math.min(GEAR_MAX, gives[k]);
  return { armor, gives, sets, ...(Object.keys(against).length ? { against } : {}), ...(drinks ? { drinks } : {}), ...(shuns.length ? { shuns } : {}) };
}

/** 兵器譜: a thing with a story is written down once had. */
export function keepStory(m: Martial, id: string): void {
  const base = plain(id)!;
  if (C.items.get(base)?.story && !m.keeps?.includes(base)) (m.keeps ??= []).push(base);
}
const better = (id: string, grade: number): string => (grade && C.items.has(`${id}~${grade}`) ? `${id}~${grade}` : id);
/** What comes off the anvil: with skill beyond the recipe's need, now and then something better than plain. */
export function forged(id: string, over: number, roll: number): string {
  let from = 0;
  for (let i = GRADES.length; i > 0; i--) {
    const f = GRADES[i - 1].forge, c = Math.max(0, Math.min(f.max, f.at + over * f.per));
    if (roll < from + c) return better(id, i);
    from += c;
  }
  return id;
}
/** What the fallen leave: how good it is. */
export function dropped(id: string, roll: number): string {
  let from = 0;
  for (let i = GRADES.length; i > 0; i--) { if (roll < from + GRADES[i - 1].drop) return better(id, i); from += GRADES[i - 1].drop; }
  return id;
}

/** 淬煉 a thing one grade higher: what it becomes and what it takes; undefined if it can go no further. */
export function temperOf(id: string): { to: ItemDef; ore: number; money: number; chance: number; level: number } | undefined {
  const it = C.items.get(id), next = (it?.grade ?? 0) + 1, to = C.items.get(`${it?.base ?? id}~${next}`);
  return to ? { to, ...GRADES[next - 1].temper } : undefined;
}
/** The 技藝 that stands in for a smith. */
const smithing = (): string | undefined => C.recipes.get(C.recipes.find((r) => !!C.items.get(r.output.item)?.weapon)?.id ?? "")?.skill;
export const smithHere = (g: Game, p: Player) => g.npcsAt(p.x, p.y).find((n) => n.def.forge && !n.s.dead);

export function gearRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "temper") return undefined;
  const m = p.martial;
  if (!m) return { ok: false, message: tr("你還沒有創建角色。") };
  const it = C.items.get(a.item);
  if (!it || !(p.inventory[a.item] > 0)) return { ok: false, message: tr("你身上沒有這樣東西。") };
  const w = temperOf(a.item);
  if (!w) return { ok: false, message: it.grade ? tr("{0}已經好到不能再好了。", it.name) : tr("{0}淬煉不了。", it.name) };
  if (m.fight) return { ok: false, message: tr("正在打鬥，做不了東西。") };
  const smith = smithHere(g, p), art = smithing(), own = art ? artLevel(m, art) : 0;
  if (!smith && own < w.level) return { ok: false, message: tr("要找個鐵匠幫你淬煉（自己動手，鍛造要 {0} 級）。", w.level) };
  const ore = C.items.get(ORE)!;
  if ((p.inventory[ORE] ?? 0) < w.ore) return { ok: false, message: tr("淬煉成{0}要 {1} 塊{2}，你有 {3} 塊。帶兵器的高手倒下時可能會留下，鍛造好的人也能用鐵煉出來。", w.to.name, w.ore, ore.name, p.inventory[ORE] ?? 0) };
  const fee = smith && own < w.level ? w.money : 0; // one's own hands cost nothing
  if (m.money < fee) return { ok: false, message: tr("{0}搖頭：「工錢要{1}。」", smith!.def.name, formatMoney(fee)) };
  m.money -= fee;
  take(p, ORE, w.ore);
  if (g.rand() >= w.chance) return { ok: true, message: tr("爐火一跳，火候過了。{0}沒有壞，可是{1}塊{2}都化成了渣。", it.name, w.ore, ore.name) };
  const held = m.wield === a.item, on = isWorn(m, a.item);
  take(p, a.item, 1);
  p.inventory[w.to.id] = (p.inventory[w.to.id] ?? 0) + 1;
  if (held) m.wield = w.to.id;
  if (on) putOn(m, w.to);
  g.room(p, tr("爐火通紅，{0}的{1}淬成了{2}！", p.name, it.name, w.to.name));
  return { ok: true, message: tr("鐵錘落處火星四濺，往水裡一浸，「嗤」的一聲白氣直冒：{0}淬成了{1}！", it.name, w.to.name) };
}
export function putOn(m: Martial, it: ItemDef): void {
  const s = slotOf(it);
  // an old save may wear at the body what now has a place of its own
  takeOff(m, it.id);
  if (s === "body") m.wear = it.id; else (m.worn ??= {})[s] = it.id;
}
