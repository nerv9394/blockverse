// Going about together and fighting smart (ES2 team, follow, guard, charge, wimpy, estimate).
import type { Action, Game, Player, Result } from "../game.js";
import { effLevel } from "../martial.js";
import { FORM_NAME, counterOf, habitOf, waysOf } from "../forms.js";
import { attackBasic, movesOf, power, special, strike, versus, type Fighter } from "../combat.js";
import type { Move } from "../skills.js";
import { DIRS, type DirId } from "../rooms.js";

import { t as tr } from "../i18n.js";
/** Chance a guard steps in front of a blow meant for the one guarded. */
export const GUARD_CHANCE = 0.4;
/** 氣 a charge costs. */
export const CHARGE_QI = 20;

export function partyRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  switch (a.type) {
    case "follow": {
      if (!a.target) {
        if (!p.follow) return { ok: false, message: tr("你沒有跟著任何人。") };
        const was = g.players.get(p.follow)?.name ?? "";
        delete p.follow;
        return { ok: true, message: tr("你不再跟著{0}。", was) };
      }
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && x.x === p.x && x.y === p.y && x.name === a.target!.trim());
      if (!o) return { ok: false, message: tr("這裡沒有這個人。（只能跟隨其他玩家）") };
      p.follow = o.id;
      g.emit({ to: o.id, text: tr("{0}決定跟著你走。", p.name) });
      return { ok: true, message: tr("你決定跟著{0}。", o.name) };
    }
    case "team": {
      if (a.op === "leave") {
        if (!p.team) return { ok: false, message: tr("你不在任何隊伍裡。") };
        for (const o of g.players.values()) if (o.team === p.team && o.id !== p.id) g.emit({ to: o.id, text: tr("{0}離開了隊伍。", p.name) });
        delete p.team; delete p.follow;
        return { ok: true, message: tr("你離開了隊伍。") };
      }
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && x.x === p.x && x.y === p.y && x.name === (a.target ?? "").trim());
      if (!o) return { ok: false, message: tr("要和在場的玩家才能組隊。") };
      if (p.team && p.team === o.team) return { ok: false, message: tr("你們已經是同一隊了。") };
      if (o.teamAsk === p.id) {
        // both asked: one team, led by whoever asked first
        const id = o.team ?? o.id;
        o.team = id; p.team = id;
        delete o.teamAsk; delete p.teamAsk;
        if (id === o.id) p.follow = o.id;
        g.emit({ to: o.id, text: tr("{0}加入了你的隊伍。", p.name) });
        return { ok: true, message: tr("你加入了{0}的隊伍，會跟著隊長走。", o.name) };
      }
      p.teamAsk = o.id;
      g.emit({ to: o.id, text: tr("{0}想和你組隊。（按「答應組隊」就行）", p.name) });
      return { ok: true, message: tr("你邀請{0}組隊，等他答應。", o.name) };
    }
    case "guard": {
      if (!a.target) { delete m.guard; return { ok: true, message: tr("你不再保護任何人。") }; }
      const f = g.findTarget(p, a.target);
      if (!f) return { ok: false, message: tr("這裡沒有這個人。") };
      m.guard = f.id;
      g.room(p, tr("{0}站到{1}身邊，擺明要保護他。", p.name, f.name));
      return { ok: true, message: tr("你決定保護{0}。有人打他，你會擋在前面。", f.name) };
    }
    case "charge": {
      const foe = g.findTarget(p, a.target);
      if (!foe) return { ok: false, message: tr("這裡沒有這個人。") };
      if (m.qi.cur <= CHARGE_QI) return { ok: false, message: tr("你沒有力氣衝鋒。") };
      m.qi.cur -= CHARGE_QI;
      m.fight = { target: foe.id, kill: true };
      foe.m.fight ??= { target: p.id, kill: true };
      const me = g.fighter(p.id)!;
      g.fightText(me, foe, tr("$N大吼一聲，搶先衝向$n！"));
      const blow = strike(me, foe, () => g.rand(), { hit: 20, dmg: 20 });
      g.fightText(me, foe, blow.text);
      return { ok: true };
    }
    case "wimpy": {
      const n = Math.floor(a.percent);
      if (!(n >= 0 && n <= 80)) return { ok: false, message: tr("用法：wimpy <0 至 80>，氣降到這個百分比就自動逃走；0 是不逃。") };
      m.wimpy = n || undefined;
      return { ok: true, message: n ? tr("氣跌到 {0}% 以下，你就會自動逃走。", n) : tr("你不會自動逃走。") };
    }
  }
  return undefined;
}

/** Who guards `id` on its tile (not fainted). */
export function guardOf(g: Game, d: Fighter): Fighter | undefined {
  for (const id of [...g.players.keys(), ...g.npcs.keys()]) {
    if (id === d.id) continue;
    const f = g.fighter(id);
    if (f && f.m.guard === d.id && f.x === d.x && f.y === d.y && !f.m.faint) return f;
  }
  return undefined;
}

/** Followers walking along: everyone on the old tile following p. */
export function followersOf(g: Game, p: Player, fromX: number, fromY: number): Player[] {
  return [...g.players.values()].filter((o) => o.follow === p.id && o.x === fromX && o.y === fromY && o.character && !o.martial?.busy && !o.martial?.faint && !o.martial?.fight);
}

/** A ways out of here that can be walked. */
export function exitsFrom(g: Game, x: number, y: number, walkable: (t: string) => boolean): DirId[] {
  return (Object.keys(DIRS) as DirId[]).filter((d) => walkable(g.world.get(x + DIRS[d].dx, y + DIRS[d].dy)));
}

/** What a's blow takes from d on the average: the chance that it lands, times what it does (the same sums as `strike`). */
function blowWorth(a: Fighter, d: Fighter): number {
  const basic = attackBasic(a), lv = basic ? effLevel(a.m, basic.id) : 0;
  const own = basic ? special(a, basic.id) : undefined;
  const moves = own?.moves?.length ? own.moves : !a.weapon && a.moves?.length ? a.moves : basic?.moves ?? [];
  const mean = (f: (x: Move) => number | undefined) => (moves.length ? moves.reduce((t, x) => t + (f(x) ?? 0), 0) / moves.length : 0);
  const ap = power(lv, a.m.exp, a.attrs.str) * (100 + mean((x) => x.hit) + (a.gives?.attack ?? 0)) / 100, dp = power(effLevel(d.m, "dodge"), d.m.exp, d.attrs.dex), pp = power(effLevel(d.m, "parry"), d.m.exp, d.attrs.str);
  const lands = (ap / (ap + dp)) * (1 - pp / 2 / (ap + pp)), inner = a.m.jiali > 0 && a.m.neili >= a.m.jiali ? a.m.jiali : 0;
  return lands * Math.max(1, (a.attrs.str + lv + (a.weapon?.damage ?? 0)) * 0.75 * (100 + mean((x) => x.dmg)) / 100 + inner - d.armor) * (1 + versus(a, d) / 100);
}
/** How many times sooner `them` would wear `me` down than I them: 1 is an even fight (measured over 900 fights, 2026-12-23: tools/odds.mjs).
 *  Before, only skill was compared, not the blade in one's hand or how much a body can take, and a bandit who won nine of ten looked like one's equal. */
export function gapOf(me: Fighter, them: Fighter): number {
  return (blowWorth(them, me) / Math.max(1, me.m.qi.max)) / (blowWorth(me, them) / Math.max(1, them.m.qi.max));
}

/** How strong `them` looks to `me`, in words (ES2 estimate). */
/** What a look tells of the way he fights: one not much above you, or one you have fought before, shows what he is used to; and whether your art holds what beats it. */
export function sizeUp(me: Fighter, them: Fighter, id: string): string {
  const own = waysOf(movesOf(them)), known = me.m.sized?.includes(id) || me.m.exp * 2 >= them.m.exp; if (!own.length && !them.moves) return "";
  if (!known) return tr("看不出他慣用什麼路數。問問教武功的人，或者先交一次手。");
  const h = habitOf(id, own), c = counterOf(h), mine = waysOf(movesOf(me)).includes(c);
  return tr("他慣用「{0}」，怕「{1}」。", tr(FORM_NAME[h]), tr(FORM_NAME[c])) + (mine ? tr("你手上這一套裡有。") : tr("你手上這一套裡沒有，先換一套，或者靠絕招。"));
}
export function estimate(me: Fighter, them: Fighter): string {
  const r = gapOf(me, them);
  const life = them.m.qi.max / Math.max(1, me.m.qi.max);
  const strength = r > 20 ? tr("深不可測，你在他面前就像個小孩") : r > 4 ? tr("武功遠勝於你") : r > 1.5 ? tr("比你高明") : r > 0.67 ? tr("和你差不多")
    : r > 0.25 ? tr("比你遜色") : tr("完全不是你的對手");
  return tr("{0}{1}{2}。", them.name, strength, life > 2 ? tr("，而且很耐打") : life < 0.5 ? tr("，看起來不太經打") : "");
}
