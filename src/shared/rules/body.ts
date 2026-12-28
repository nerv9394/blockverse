// The body (ES2 perform, conditions, fill / drink): 絕招, poison and drink, flasks.
import { FORM_NAME, STALE, STALE_MAX, gradeOf, isForm, performForm, waysOf, type Form } from "../forms.js";
import { wornIds } from "./gear.js";
import { PERFORM_SHEN, stunFor } from "../martial.js";
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import type { Martial } from "../martial.js";
import { effLevel } from "../martial.js";
import { attackBasic, movesOf, phrase, strike, type Fighter } from "../combat.js";
import { DIRS, type DirId } from "../rooms.js";
import type { PerformDef } from "../skills.js";

import { t as tr } from "../i18n.js";
export interface ConditionDef {
  id: string;
  name: string;
  /** Change to the pools every tick (negative hurts). */
  perTick: { qi?: number; jing?: number; shen?: number };
  /** Change each tick in percent of the pool's whole (a wound that bleeds is as bad for the strong as for the weak). */
  pct?: { qi?: number; shen?: number };
  /** While it lasts, in percent: one's own blows (`attack`), one's dodging and parrying (`guard`), the harm taken (`harm`). */
  attack?: number;
  guard?: number;
  harm?: number;
  /** A wound: anything that heals (金創藥) closes it. */
  wound?: boolean;
  /** Chance each tick that walking goes a random way (drunk). */
  stagger?: number;
  /** $N: who caught it. */
  start: string;
  /** Now and then, to the sufferer. */
  tick?: string[];
  end: string;
}

export interface LiquidDef { id: string; name: string; qi?: number; jing?: number; condition?: { id: string; ticks: number }; meal?: string }

/** Ticks before another 絕招. */
export const PERFORM_COOLDOWN = 3;

/** The 絕招 a fighter can use now: from special skills it knows, enabled, at enough level. */
export function performsOf(m: Martial): { skill: string; p: PerformDef }[] {
  const out: { skill: string; p: PerformDef }[] = [];
  for (const sp of new Set(Object.values(m.enabled))) {
    const def = C.skills.get(sp);
    for (const p of def?.performs ?? []) out.push({ skill: sp, p });
  }
  return out;
}

/** Give someone a condition (longest wins). */
export function catchCondition(m: Martial, id: string, ticks: number): void {
  const c = (m.conditions ??= {});
  c[id] = Math.max(c[id] ?? 0, ticks);
}

/** One heartbeat of conditions for a fighter; returns texts for it, and true when it ran out of 氣. */
export function conditionTick(g: Game, f: Fighter): void {
  const cs = f.m.conditions;
  if (!cs) return;
  for (const [id, left] of Object.entries(cs)) {
    const def = C.conditions.get(id);
    if (!def || left <= 0) { delete cs[id]; continue; }
    for (const k of ["qi", "jing", "shen"] as const) {
      const d = def.perTick[k] ?? 0;
      const e = d || !def.pct ? 0 : k === "jing" ? 0 : Math.trunc(f.m[k].max * (def.pct[k] ?? 0) / 100);
      if (e) f.m[k].cur = Math.max(k === "qi" ? 1 : 0, Math.min(f.m[k].eff, f.m[k].cur + e));
      if (d) f.m[k].cur = Math.max(k === "qi" ? 1 : 0, Math.min(f.m[k].eff, f.m[k].cur + d));
    }
    if (f.player && def.tick?.length && g.rand() < 0.2) g.emit({ to: f.id, text: def.tick[Math.floor(g.rand() * def.tick.length)] });
    cs[id] = left - 1;
    if (cs[id] <= 0) {
      delete cs[id];
      if (f.player) g.emit({ to: f.id, text: def.end });
    }
  }
  if (!Object.keys(cs).length) delete f.m.conditions;
}

/** Pools a fighter's conditions keep from healing on their own. */
export function hurtPools(m: Martial): Set<string> {
  const out = new Set<string>();
  for (const id of Object.keys(m.conditions ?? {})) {
    const def = C.conditions.get(id);
    for (const [k, v] of Object.entries({ ...def?.perTick, ...def?.pct })) if ((v ?? 0) < 0) out.add(k);
  }
  return out;
}

/** A drunk walker may stagger off another way. */
export function stagger(g: Game, m: Martial, dir: DirId): DirId {
  if (wornIds(m).some((id) => C.items.get(id)?.steady)) return dir;
  for (const id of Object.keys(m.conditions ?? {})) {
    const s = C.conditions.get(id)?.stagger ?? 0;
    if (s && g.rand() < s) return (["n", "s", "e", "w"] as DirId[])[Math.floor(g.rand() * 4)];
  }
  return dir;
}

/** What answers a 絕招 seen coming (newcomers are told by 王教頭): a string of blows is blocked, one great blow dodged, a trick rushed. */
export type Answer = "block" | "dodge" | "rush";
export function answerOf(p: PerformDef): Answer {
  return p.stun || p.condition ? "rush" : (p.hits ?? 1) > 1 ? "block" : "dodge";
}

/** What each blow of a 絕招 is worth beside what it says, in percent of harm: a string of blows is split among them, one great blow has all of it
 *  (measured 2026-12-23, tools/arts.mjs: three blows won every even fight, one great blow two in three). */
export function weightOf(p: PerformDef): number {
  const n = p.hits ?? 1;
  return n >= 3 ? -50 : n === 2 ? -15 : p.stun || p.condition ? 25 : 35;
}
/** The blows of a 絕招 land. One with no trick of its own often leaves what its weapon leaves (`SkillDef.leaves`). */
export function unleash(g: Game, me: Fighter, first: Fighter, p: PerformDef, easy = false): number {
  const art = { name: p.name, form: performForm(p), grade: gradeOf(p), hits: 0, easy };
  g.fightText(me, first, p.text.replace(/\$l/g, tr("胸口")).replace(/\$w/g, me.weapon?.name ?? tr("雙手")), art);
  let foe: Fighter | undefined = first, hits = 0;
  // seen before in this fight, it is worth less
  const seen = easy ? 0 : Math.min(STALE_MAX, me.m.used?.[p.name] ?? 0), less = seen * STALE + (easy ? EASY_LESS : 0);
  if (me.m.fight && !easy) (me.m.used ??= {})[p.name] = (me.m.used[p.name] ?? 0) + 1;
  if (seen) g.fightText(me, first, tr("（這一招$n已經見過，有了防備）"));
  const from = C.skills.get(me.m.enabled[attackBasic(me)?.id ?? ""] ?? ""), far = from?.fly && me.weapon ? "sword" as const : !me.weapon ? from?.cultivator ? "spell" as const : undefined : me.weapon.kind !== "archery" && (art.grade > 1 || from?.cultivator) ? "qi" as const : undefined;
  for (let i = 0; i < (p.hits ?? 1); i++) {
    const blow = strike(me, foe, () => g.rand(), { hit: (p.hit ?? 0) - less, dmg: (p.dmg ?? 0) - less + weightOf(p), form: performForm(p) });
    g.fightText(me, foe, blow.text, undefined, { ...blow.told, name: p.name, grade: art.grade, ...(far ? { far } : {}) });
    if (blow.hit) { hits += 1; art.hits = hits; }
    if (blow.condition) g.fightText(me, foe, C.conditions.get(blow.condition)?.start.replace(/\$N/g, "$n") ?? "");
    foe = g.fighter(foe.id);
    if (!foe || foe.m.qi.cur <= 0) break;
  }
  if (!foe || !hits) return hits;
  if (p.stun) foe.m.stun = Math.max(foe.m.stun ?? 0, stunFor(foe.m, p.stun));
  const own = attackBasic(me)?.leaves;
  const c = p.condition ?? (p.stun || !own ? undefined : { id: own.id, ticks: own.ticks + 2, chance: 0.5 });
  if (c && !foe.m.conditions?.[c.id] && g.rand() < (c.chance ?? 1)) {
    catchCondition(foe.m, c.id, c.ticks);
    g.fightText(me, foe, C.conditions.get(c.id)?.start.replace(/\$N/g, "$n") ?? "");
  }
  return hits;
}

/** 得心應手 (owner 2026-12-24: 「絕招有可能被動觸發」): one who has a 絕招 at his fingers' ends lets it go now and then without thinking, in place of a plain blow. It takes no
 *  內力 and leaves the one he keeps in hand as it was, but it is a little less than one meant. The chance in a round, and what more practice adds to it. */
export const EASY_CHANCE = 0.06, EASY_MORE = 0.06, EASY_LESS = 10;
/** The blows landed, or undefined when this round is a plain one. */
export function easily(g: Game, me: Fighter, foe: Fighter): number | undefined {
  const m = me.m, basic = attackBasic(me); if (!basic) return undefined;
  // the plain skill has moves of its own, which come to a player only this way
  const all = [...performsOf(m).filter((x) => x.skill !== basic.id && C.skills.get(x.skill)?.basic?.includes(basic.id)), ...(basic.performs ?? []).map((p) => ({ skill: basic.id, p }))].filter((x) => (m.skills[x.skill]?.lv ?? 0) >= x.p.minLevel);
  if (!all.length) return undefined;
  const over = Math.max(...all.map((x) => m.skills[x.skill].lv - x.p.minLevel));
  if (g.rand() >= EASY_CHANCE + Math.min(EASY_MORE, over / 1000)) return undefined;
  const way: Form | undefined = m.stance, same = all.filter((x) => performForm(x.p) === way), of = same.length ? same : all;
  g.fightText(me, foe, tr("$N打得順了，不必多想，一招自然而然便到了手上。"));
  return unleash(g, me, foe, of[Math.floor(g.rand() * of.length)].p, true);
}

export function bodyRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  switch (a.type) {
    case "answer": {
      const foe = m.fight ? g.fighter(m.fight.target) : undefined;
      if (!foe?.m.windup) return { ok: false, message: tr("對方沒有在蓄勢，不用急著應招。") };
      m.answer = a.how;
      return { ok: true, message: a.how === "block" ? tr("你沉腰坐馬，封住門戶。") : a.how === "dodge" ? tr("你腳跟離地，隨時準備閃開。") : tr("你不退反進，搶步攻上！") };
    }
    case "stance": {
      if (a.form !== null && !isForm(a.form)) return { ok: false, message: tr("打法有三種：剛、快、巧。快打剛，剛破巧，巧制快。") };
      if (a.form === null) { delete m.stance; m.streak = 0; return { ok: true, message: tr("你不再拘泥，見招拆招。") }; }
      { const f = g.fighter(p.id)!, own = movesOf(f), sp = attackBasic(f), name = C.skills.get(m.enabled[sp?.id ?? ""] ?? "")?.name ?? sp?.name ?? ""; if (own.length && !waysOf(own).includes(a.form)) return { ok: false, message: tr("{0}裡沒有「{1}」的招式。換一套武功，或者用絕招。", name, tr(FORM_NAME[a.form])) }; }
      if (m.stance === a.form) return { ok: true, message: tr("你正是這樣打著。") };
      m.stance = a.form; m.streak = 0;
      return { ok: true, message: a.form === "gang" ? tr("你沉下氣來，一招一招打得又重又實。") : a.form === "kuai" ? tr("你腳下一緊，招式越出越快。") : tr("你虛虛實實，不把招式用老。") };
    }
    case "perform": {
      const all = performsOf(m);
      if (!all.length) return { ok: false, message: tr("你還不會任何絕招。（要 enable 有絕招的武功）") };
      const want = a.name.trim();
      const pf = want ? all.find((x) => x.p.name === want || x.p.name.includes(want)) : all[0];
      if (!pf) return { ok: false, message: tr("你會的絕招：{0}。", all.map((x) => x.p.name).join("、")) };
      if ((m.skills[pf.skill]?.lv ?? 0) < pf.p.minLevel) return { ok: false, message: tr("{0}要練到 {1} 級才使得出「{2}」。", C.skills.get(pf.skill)?.name, pf.p.minLevel, pf.p.name) };
      if (m.neili < pf.p.neili) return { ok: false, message: tr("「{0}」要 {1} 點內力。", pf.p.name, pf.p.neili) };
      if (m.shen.cur < PERFORM_SHEN) return { ok: false, message: tr("你心神不定，使不出絕招。（要 {0} 點神，吐納可以把神練深）", PERFORM_SHEN) };
      if (m.pfCool) return { ok: false, message: tr("你剛使完絕招，氣息還沒調順。") };
      const me = g.fighter(p.id)!;
      const basic = attackBasic(me);
      if (!basic || !C.skills.get(pf.skill)?.basic?.includes(basic.id)) return { ok: false, message: tr("你手上的兵器使不出這招。") };
      const foe = a.target ? g.findTarget(p, a.target) : m.fight ? g.fighter(m.fight.target) : undefined;
      if (!foe || foe.x !== p.x || foe.y !== p.y) return { ok: false, message: tr("你要對誰使？（在打鬥中使，或者 perform <絕招> <人>）") };
      m.neili -= pf.p.neili;
      m.shen.cur -= PERFORM_SHEN;
      m.pfCool = PERFORM_COOLDOWN;
      m.spent = true;
      m.fight ??= { target: foe.id, kill: true };
      foe.m.fight ??= { target: p.id, kill: m.fight.kill };
      unleash(g, me, foe, pf.p);
      return { ok: true };
    }
    case "fill": {
      const flask = C.items.get(a.item);
      if (!flask?.liquid || !p.inventory[flask.id]) return { ok: false, message: tr("你身上沒有可以裝水的容器。") };
      const nearWater = (Object.keys(DIRS) as DirId[]).some((d) => g.world.get(p.x + DIRS[d].dx, p.y + DIRS[d].dy) === "water")
        || g.world.get(p.x, p.y) === "water";
      const seller = g.npcsAt(p.x, p.y).find((n) => n.def.fills);
      let kind: string | undefined;
      let cost = 0;
      if (seller && (a.liquid ? seller.def.fills!.liquid === a.liquid : true)) {
        kind = seller.def.fills!.liquid;
        cost = seller.def.fills!.price * flask.liquid;
        if (m.money < cost) return { ok: false, message: tr("裝滿要{0}文，你的錢不夠。", cost) };
      } else if (nearWater) kind = "water";
      if (!kind) return { ok: false, message: tr("附近沒有水，也沒有人賣酒。") };
      m.money -= cost;
      (p.liquids ??= {})[flask.id] = { kind, sips: flask.liquid };
      const name = C.liquids.get(kind)?.name ?? kind;
      g.room(p, tr("{0}將{1}裝滿{2}。", p.name, flask.name, name));
      return { ok: true, message: tr("你把{0}裝滿了{1}{2}。", flask.name, name, cost ? tr("，花了{0}文", cost) : "") };
    }
  }
  return undefined;
}

/** Drinking from a flask (eat on an item with `liquid`). */
export function drinkFrom(g: Game, p: Player, flaskId: string): Result {
  const flask = C.items.get(flaskId)!;
  const inside = p.liquids?.[flaskId];
  if (!inside || inside.sips <= 0) return { ok: false, message: tr("{0}是空的，要先裝（fill）。", flask.name) };
  const d = C.liquids.get(inside.kind);
  const m = p.martial!;
  if (d?.qi) m.qi.cur = Math.min(m.qi.eff, m.qi.cur + d.qi);
  if (d?.jing) m.jing.cur = Math.min(m.jing.eff, m.jing.cur + d.jing);
  if (d?.condition) catchCondition(m, d.condition.id, (m.conditions?.[d.condition.id] ?? 0) + d.condition.ticks);
  const meal = d?.meal ? startMeal(m, d.meal) : "";
  inside.sips -= 1;
  if (inside.sips <= 0) delete p.liquids![flaskId];
  g.room(p, tr("{0}拿起{1}喝了一口{2}。", p.name, flask.name, d?.name ?? ""));
  return { ok: true, message: tr("你拿起{0}喝了一口{1}。{2}{3}", flask.name, d?.name ?? "", inside.sips > 0 ? tr("（還剩 {0} 口）", inside.sips) : tr("（喝完了）"), meal) };
}

/** Start a 飽食加成 (replacing any other); returns the line to add to the eating message. */
export function startMeal(m: Martial, id: string): string {
  const def = C.meals.get(id);
  if (!def) return "";
  m.meal = { id, left: def.ticks };
  return `\n${def.text}`;
}

/** The 飽食加成 one has now, if any. */
export function mealOf(m: Martial) { return m.meal ? C.meals.get(m.meal.id) : undefined; }

/** One heartbeat of a 飽食加成: its regeneration, and its end. Returns the line to tell when it wears off. */
export function mealTick(m: Martial): string | undefined {
  const def = mealOf(m);
  if (!m.meal || !def) { delete m.meal; return undefined; }
  for (const k of ["jing", "qi", "shen"] as const) {
    const n = def.regen?.[k];
    if (n) m[k].cur = Math.min(m[k].eff, m[k].cur + n);
  }
  if (--m.meal.left <= 0) { delete m.meal; return def.end; }
  return undefined;
}

export { effLevel, phrase };
