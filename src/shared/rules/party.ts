// Going about together and fighting smart (ES2 team, follow, guard, charge, wimpy, estimate).
import type { Action, Game, Player, Result } from "../game.js";
import { effLevel } from "../martial.js";
import { attackBasic, power, strike, type Fighter } from "../combat.js";
import { DIRS, type DirId } from "../rooms.js";

/** Chance a guard steps in front of a blow meant for the one guarded. */
export const GUARD_CHANCE = 0.4;
/** 氣 a charge costs. */
export const CHARGE_QI = 20;

export function partyRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  switch (a.type) {
    case "follow": {
      if (!a.target) {
        if (!p.follow) return { ok: false, message: "你冇跟住任何人。" };
        const was = g.players.get(p.follow)?.name ?? "";
        delete p.follow;
        return { ok: true, message: `你唔再跟住${was}。` };
      }
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && x.x === p.x && x.y === p.y && x.name === a.target!.trim());
      if (!o) return { ok: false, message: "呢度冇呢個人。（只可以跟其他玩家）" };
      p.follow = o.id;
      g.emit({ to: o.id, text: `${p.name}決定跟住你行。` });
      return { ok: true, message: `你決定跟住${o.name}。` };
    }
    case "team": {
      if (a.op === "leave") {
        if (!p.team) return { ok: false, message: "你唔喺任何隊伍入面。" };
        for (const o of g.players.values()) if (o.team === p.team && o.id !== p.id) g.emit({ to: o.id, text: `${p.name}離開咗隊伍。` });
        delete p.team; delete p.follow;
        return { ok: true, message: "你離開咗隊伍。" };
      }
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && x.x === p.x && x.y === p.y && x.name === (a.target ?? "").trim());
      if (!o) return { ok: false, message: "要同埋喺度嘅玩家先組到隊。" };
      if (p.team && p.team === o.team) return { ok: false, message: `你哋已經係同一隊。` };
      if (o.teamAsk === p.id) {
        // both asked: one team, led by whoever asked first
        const id = o.team ?? o.id;
        o.team = id; p.team = id;
        delete o.teamAsk; delete p.teamAsk;
        if (id === o.id) p.follow = o.id;
        g.emit({ to: o.id, text: `${p.name}加入咗你嘅隊伍。` });
        return { ok: true, message: `你加入咗${o.name}嘅隊伍，會跟住隊長行。` };
      }
      p.teamAsk = o.id;
      g.emit({ to: o.id, text: `${p.name}想同你組隊。同意就打：team with ${p.name}` });
      return { ok: true, message: `你邀請${o.name}組隊，等佢答應。` };
    }
    case "guard": {
      if (!a.target) { delete m.guard; return { ok: true, message: "你唔再保護任何人。" }; }
      const f = g.findTarget(p, a.target);
      if (!f) return { ok: false, message: "呢度冇呢個人。" };
      m.guard = f.id;
      g.room(p, `${p.name}企到${f.name}身邊，擺明要保護佢。`);
      return { ok: true, message: `你決定保護${f.name}。有人打佢，你會擋喺前面。` };
    }
    case "charge": {
      const foe = g.findTarget(p, a.target);
      if (!foe) return { ok: false, message: "呢度冇呢個人。" };
      if (m.qi.cur <= CHARGE_QI) return { ok: false, message: "你冇力氣衝鋒。" };
      m.qi.cur -= CHARGE_QI;
      m.fight = { target: foe.id, kill: true };
      foe.m.fight ??= { target: p.id, kill: true };
      const me = g.fighter(p.id)!;
      g.fightText(me, foe, "$N大吼一聲，搶先衝向$n！");
      const blow = strike(me, foe, () => g.rand(), { hit: 20, dmg: 20 });
      g.fightText(me, foe, blow.text);
      return { ok: true };
    }
    case "wimpy": {
      const n = Math.floor(a.percent);
      if (!(n >= 0 && n <= 80)) return { ok: false, message: "用法：wimpy <0 至 80>，氣跌到呢個百分比就自動逃走；0 係唔逃。" };
      m.wimpy = n || undefined;
      return { ok: true, message: n ? `氣跌到 ${n}% 以下，你就會自動逃走。` : "你唔會自動逃走。" };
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

/** How strong `them` looks to `me`, in words (ES2 estimate). */
export function estimate(me: Fighter, them: Fighter): string {
  const mine = power(effLevel(me.m, attackBasic(me)?.id ?? "unarmed"), me.m.exp, me.attrs.str)
    + power(effLevel(me.m, "dodge"), me.m.exp, me.attrs.dex);
  const theirs = power(effLevel(them.m, attackBasic(them)?.id ?? "unarmed"), them.m.exp, them.attrs.str)
    + power(effLevel(them.m, "dodge"), them.m.exp, them.attrs.dex);
  const r = theirs / Math.max(1, mine);
  const life = them.m.qi.max / Math.max(1, me.m.qi.max);
  const strength = r > 20 ? "深不可測，你喺佢面前好似細路仔" : r > 4 ? "武功遠勝於你" : r > 1.5 ? "比你高明" : r > 0.67 ? "同你差唔多"
    : r > 0.25 ? "比你遜色" : "完全唔係你對手";
  return `${them.name}${strength}${life > 2 ? "，而且好耐打" : life < 0.5 ? "，睇落唔多經打" : ""}。`;
}
