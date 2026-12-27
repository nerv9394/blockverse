// 御獸 (owner 2026-12-27): a beast of the wild, beaten down but not killed, may be won over with 獸糧. One keeps up to three; one at a time walks and fights beside one (it takes the place of a 同行, rules/ally.ts), and one
// that has a seat can be ridden instead. They grow with the fights they are in and with feeding, though never past what their master can hold. Struck down a beast does not die: it is carried home and must heal.
import { C } from "../content.js";
import { MATES, MATE_FOOD } from "../data/mates.js";
import { t as tr } from "../i18n.js";
import type { Action, Game, NpcState, Player, Result } from "../game.js";
import { actives } from "../quests.js";
import type { Fighter } from "../combat.js";
import type { Martial } from "../martial.js";
import type { NpcDef } from "../npcs.js";
import { part } from "./ally.js";

/** One beast kept: its kind, level (1 to MATE_TOP) and what it has learnt toward the next; when it was last fed; till when it must heal. */
export interface Mate { kind: string; lv: number; pts: number; fed?: number; hurt?: number }
export const MATE_MAX = 3, MATE_TOP = 10, MATE_HEAL = 900, FED_FOR = 300;
/** Too strong yet to be won over above this share of its 氣. */
export const TAME_BELOW = 0.4;
/** What kind a beast is: one of a 獸穴 is as good as the one of the book. */
export const kindOf = (id: string): string => C.npcs.get(id)?.den ?? id;
export const mateKind = (id: string) => MATES.find((x) => x.id === kindOf(id));
export const mateNeed = (lv: number): number => 4 * lv;
export const isHurt = (g: Game, b: Mate): boolean => (b.hurt ?? 0) > g.time;

/** How it fights at this level: less than in the wild at first, far more in the end, but at most as much as its master can hold. */
export function grownMate(def: NpcDef, lv: number, master: number): NpcDef {
  const wild = def.exp ?? 100, exp = Math.round(Math.min(wild * 0.6 * 1.6 ** (lv - 1), Math.max(wild * 0.6, master * 0.6))), k = Math.cbrt(exp / wild);
  return { ...def, exp, skills: Object.fromEntries(Object.entries(def.skills ?? {}).map(([s, v]) => [s, Math.max(1, Math.round(v * k))])), qi: Math.round((def.qi ?? 100) * k ** 1.6) };
}
/** What the one who rides has of it. */
export const rideGives = (m: Martial): { attack: number; dodge: number } => { const b = m.ride && m.beasts?.find((x) => x.kind === m.ride); return b ? { attack: 4 + 2 * b.lv, dodge: 3 + b.lv } : { attack: 0, dodge: 0 }; };

/** How likely it is to give in now. */
export function tameOdds(m: Martial, foe: Martial): number {
  const share = foe.qi.cur / foe.qi.max; if (share > TAME_BELOW) return 0;
  return Math.max(0.05, Math.min(0.9, 0.25 + 0.5 * (1 - share / TAME_BELOW) + Math.max(-0.4, Math.min(0.2, Math.log10((m.exp + 100) / (foe.exp + 100)) * 0.3))));
}

/** One who could keep this beast and has 獸糧 with him does not strike it dead where it lies, unless an errand wants it dead (a strong hand killed it before one could throw anything). */
export function holdBack(g: Game, a: Fighter, d: Fighter): void {
  const p = g.players.get(a.id), m = p?.martial, def = C.npcs.get(d.id); if (!p || !m || !def || !mateKind(d.id) || !p.inventory[MATE_FOOD] || m.beasts?.some((b) => b.kind === kindOf(d.id)) || (m.beasts?.length ?? 0) >= MATE_MAX) return;
  if (actives(m.quests).some((x) => { const q = C.quests.get(x.id)?.goal; return !!q && "kill" in q && q.kill.npc === kindOf(d.id); })) return;
  for (const s of g.npcs.values()) if (s.ally === p.id && s.m?.fight?.target === d.id) delete s.m.fight;
  delete m.fight; d.m.faint = DOWN; g.emit({ to: p.id, text: tr("你收了手。{0}倒在地上喘氣，看著你手裡的獸糧。現在可以馴服牠。", def.name) });
}
/** Heartbeats it lies there. */
const DOWN = 30;
/** A foe has fallen before the two of them: the beast learns. */
export function mateLearns(g: Game, p: Player, foeExp: number): void {
  const m = p.martial!, kind = m.ride ?? m.ally?.mate, b = kind && m.beasts?.find((x) => x.kind === kind); if (!b || foeExp < (C.npcs.get(b.kind)?.exp ?? 0) * 0.15) return; grow(g, p, b, 1);
}
function grow(g: Game, p: Player, b: Mate, n: number): void {
  if (b.lv >= MATE_TOP) return; b.pts += n; if (b.pts < mateNeed(b.lv)) return; b.pts = 0; b.lv++;
  g.emit({ to: p.id, text: tr("{0}長大了些，毛色也亮了。（{1} 級）", C.npcs.get(b.kind)!.name, b.lv) });
}
/** Struck down: carried home, and long in healing (rules/ally.ts). */
export function mateFell(g: Game, p: Player, kind: string): void {
  const b = p.martial?.beasts?.find((x) => x.kind === kind); if (!b) return; b.hurt = g.time + MATE_HEAL; b.pts = 0;
  g.emit({ to: p.id, text: tr("{0}低低地叫了一聲，倒下去還看著你。你把牠抱到一邊，傷得很重，要養上好一陣子。", C.npcs.get(kind)!.name) });
}

export function beastRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type === "tame") return tame(g, p, a.target);
  if (a.type !== "beast") return undefined;
  const m = p.martial!, b = m.beasts?.find((x) => x.kind === a.id), def = b && C.npcs.get(b.kind); if (!b || !def) return { ok: false, message: tr("你沒有養這種獸。") };
  const out = m.ally?.mate === b.kind, rid = m.ride === b.kind, name = def.name;
  switch (a.op) {
    case "feed": {
      if (!p.inventory[MATE_FOOD]) return { ok: false, message: tr("你沒有獸糧。青石鎮東門外養獸的阿木有賣。") };
      if (!isHurt(g, b) && b.fed !== undefined && g.time - b.fed < FED_FOR) return { ok: false, message: tr("{0}吃得飽飽的，把頭轉開了。", name) };
      if (--p.inventory[MATE_FOOD]! <= 0) delete p.inventory[MATE_FOOD]; b.fed = g.time;
      if (isHurt(g, b)) { b.hurt = b.hurt! - MATE_HEAL / 3; return { ok: true, message: isHurt(g, b) ? tr("{0}勉強吃了幾口，精神好了些。", name) : tr("{0}吃完，自己站了起來，抖了抖毛。牠好了。", name) }; }
      grow(g, p, b, 1); return { ok: true, message: tr("{0}從你手裡把獸糧吃了，用頭頂了頂你。", name) };
    }
    case "call": {
      if (m.fight) return { ok: false, message: tr("正在打鬥，這時候叫不來。") };
      if (out) return { ok: false, message: tr("{0}就在你身邊。", name) };
      if (m.ally) return { ok: false, message: tr("已經有人跟著你了，先請他回去吧。") };
      if (isHurt(g, b)) return { ok: false, message: tr("{0}的傷還沒有好，讓牠歇著吧。", name) };
      if (rid) delete m.ride;
      const s = [...g.npcs.values()].find((n) => !n.ally && C.npcs.get(n.id)?.mateOf === b.kind); if (!s) return { ok: false, message: tr("你吹了一聲口哨，什麼也沒有來。等一會兒再試試。") };
      delete s.dead; s.x = p.x; s.y = p.y; s.ally = p.id; s.m = g.martialOf(grownMate(C.npcs.get(s.id)!, b.lv, m.exp)); m.ally = { npc: s.id, left: 0, mate: b.kind };
      g.room(p, tr("{0}吹了一聲口哨，{1}跑到了他身邊。", p.name, name)); return { ok: true, message: tr("你吹了一聲口哨，{0}跑到你身邊，跟著你走。", name) };
    }
    case "rest": if (rid) delete m.ride; else if (out) part(g, p); else return { ok: false, message: tr("{0}正歇著呢。", name) }; return { ok: true, message: tr("你拍拍{0}，牠自己找地方歇著去了。", name) };
    case "ride": {
      if (!mateKind(b.kind)!.seat) return { ok: false, message: tr("{0}回頭看看你，又看看自己的背，搖了搖頭。", name) };
      if (m.fight) return { ok: false, message: tr("正在打鬥，上不去！") };
      if (isHurt(g, b)) return { ok: false, message: tr("{0}的傷還沒有好，讓牠歇著吧。", name) };
      if (out) part(g, p); m.ride = b.kind; g.room(p, tr("{0}翻身騎上了{1}。", p.name, name)); return { ok: true, message: tr("你翻身騎上{0}。坐得高，風也大些。（打鬥時攻擊 +{1}，閃避 +{2}）", name, rideGives(m).attack, rideGives(m).dodge) };
    }
    case "free": if (m.fight) return { ok: false, message: tr("正在打鬥！") }; if (out) part(g, p); if (rid) delete m.ride; m.beasts = m.beasts!.filter((x) => x !== b); if (!m.beasts.length) delete m.beasts; return { ok: true, message: tr("你解開{0}頸上的繩子。牠走了幾步，回頭看了你很久，才跑進草裡。", name) };
  }
  return { ok: false };
}

function tame(g: Game, p: Player, word: string): Result {
  const m = p.martial!, f = g.findTarget(p, word), s = f && g.npcs.get(f.id), def = s && C.npcs.get(s.id);
  if (!f || !s || !def) return { ok: false, message: tr("這裡沒有這隻獸。") };
  if (!mateKind(def.id) || s.dare) return { ok: false, message: def.beast ? tr("{0}看你的眼神，不像肯跟人走的樣子。", def.name) : tr("{0}可不是能養的。", def.name) };
  if (m.beasts?.some((x) => x.kind === kindOf(def.id))) return { ok: false, message: tr("你已經養了一隻{0}了。", def.name) };
  if ((m.beasts?.length ?? 0) >= MATE_MAX) return { ok: false, message: tr("你最多養三隻。先放走一隻吧。") };
  if (!p.inventory[MATE_FOOD]) return { ok: false, message: tr("你沒有獸糧。青石鎮東門外養獸的阿木有賣。") };
  if (f.m.fight && f.m.fight.target !== p.id && m.fight?.target !== s.id) return { ok: false, message: tr("牠正跟別人打著呢。") };
  const odds = tameOdds(m, f.m); if (!odds) return { ok: false, message: tr("{0}還兇得很。先跟牠打，打到牠沒有力氣，再把獸糧丟過去。", def.name) };
  if (--p.inventory[MATE_FOOD]! <= 0) delete p.inventory[MATE_FOOD];
  if (g.rand() >= odds) { g.room(p, tr("{0}把一把獸糧丟給{1}，牠吃了，還是齜著牙。", p.name, def.name)); return { ok: true, message: tr("{0}把獸糧吃了，還是朝你齜著牙。牠不服氣。再累牠一點，或者再試一次。", def.name) }; }
  for (const id of [...g.players.keys(), ...g.npcs.keys()]) { const o = g.fighter(id); if (o?.m.fight?.target === s.id) delete o.m.fight; }
  gone(s, def); (m.beasts ??= []).push({ kind: kindOf(def.id), lv: 1, pts: 0, fed: g.time }); g.room(p, tr("{0}蹲下來，{1}慢慢走過去，把頭放在他手裡。", p.name, def.name));
  return { ok: true, message: tr("{0}慢慢低下頭，把獸糧吃完，聞了聞你的手，跟在你後面不走了。\n（馴服了！在「更多→異獸」裡叫牠出來、餵牠{1}。）", def.name, mateKind(def.id)!.seat ? tr("、騎牠") : "") };
}
function gone(s: NpcState, def: NpcDef): void { delete s.m; s.dead = def.respawn ?? 90; }
