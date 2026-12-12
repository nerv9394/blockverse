// The body (ES2 perform, conditions, fill / drink): 絕招, poison and drink, flasks.
import { PERFORM_SHEN, stunFor } from "../martial.js";
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import type { Martial } from "../martial.js";
import { effLevel } from "../martial.js";
import { attackBasic, phrase, strike, type Fighter } from "../combat.js";
import { DIRS, type DirId } from "../rooms.js";
import type { PerformDef } from "../skills.js";

import { t as tr } from "../i18n.js";
export interface ConditionDef {
  id: string;
  name: string;
  /** Change to the pools every tick (negative hurts). */
  perTick: { qi?: number; jing?: number; shen?: number };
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
    for (const [k, v] of Object.entries(C.conditions.get(id)?.perTick ?? {})) if ((v ?? 0) < 0) out.add(k);
  }
  return out;
}

/** A drunk walker may stagger off another way. */
export function stagger(g: Game, m: Martial, dir: DirId): DirId {
  if (m.wear && C.items.get(m.wear)?.steady) return dir;
  for (const id of Object.keys(m.conditions ?? {})) {
    const s = C.conditions.get(id)?.stagger ?? 0;
    if (s && g.rand() < s) return (["n", "s", "e", "w"] as DirId[])[Math.floor(g.rand() * 4)];
  }
  return dir;
}

export function bodyRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  switch (a.type) {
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
      let foe = a.target ? g.findTarget(p, a.target) : m.fight ? g.fighter(m.fight.target) : undefined;
      if (!foe || foe.x !== p.x || foe.y !== p.y) return { ok: false, message: tr("你要對誰使？（在打鬥中使，或者 perform <絕招> <人>）") };
      m.neili -= pf.p.neili;
      m.shen.cur -= PERFORM_SHEN;
      m.pfCool = PERFORM_COOLDOWN;
      m.fight ??= { target: foe.id, kill: true };
      foe.m.fight ??= { target: p.id, kill: m.fight.kill };
      g.fightText(me, foe, pf.p.text.replace(/\$w/g, me.weapon?.name ?? tr("雙手")));
      let hits = 0;
      for (let i = 0; i < (pf.p.hits ?? 1); i++) {
        const blow = strike(me, foe, () => g.rand(), { hit: pf.p.hit, dmg: pf.p.dmg });
        g.fightText(me, foe, blow.text);
        if (blow.hit) hits += 1;
        if (blow.condition) g.fightText(me, foe, C.conditions.get(blow.condition)?.start.replace(/\$N/g, "$n") ?? "");
        foe = g.fighter(foe.id);
        if (!foe || foe.m.qi.cur <= 0) break;
      }
      if (foe && hits) {
        if (pf.p.stun) foe.m.stun = Math.max(foe.m.stun ?? 0, stunFor(foe.m, pf.p.stun));
        if (pf.p.condition && g.rand() < (pf.p.condition.chance ?? 1)) catchCondition(foe.m, pf.p.condition.id, pf.p.condition.ticks);
      }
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
