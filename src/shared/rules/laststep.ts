// 最後一步 at work (data/laststep.ts): the bout with the four pilgrims, who come in one after another, and what comes after it.
import { C } from "../content.js";
import { gainPot } from "../combat.js";
import { ALL_LIVES, LIVES } from "../data/lives.js";
import { CHANT, LAST_ALL, LAST_ALL_HITS, LAST_ALL_LOST, LAST_BACK, LAST_GONE, LAST_LIVES, LAST_LOST, LAST_LOST_SEEN, LAST_OPENS, LAST_WON, PILGRIMS } from "../data/laststep.js";
import { npcMartial, type Action, type Game, type Player, type Result } from "../game.js";
import { t as tr } from "../i18n.js";
import { earnExp } from "../martial.js";

import { dropActive } from "../quests.js";
import { noteOf } from "./longlife.js";
import type { TaleChoice } from "./tale.js";

/** Below this share of 氣 one is out of it, on either side. */
export const LAST_OUT = 0.25;
/** The next comes in when those before him are down to this, or after so many heartbeats. */
const JOIN_AT = 0.6, JOIN_AFTER = 24;
/** What one regains at each arrival, in percent, for every person one has asked what his life was for; at most so much. */
const LIFE_WARMTH = 1, WARMTH_MOST = 40;
/** What the chanting gives back to those who still stand, in thousandths a heartbeat. */
const CHANT_HEAL = 6;
/** What the four take together from him who has asked too few, a heartbeat, as a share of all his 氣. */
const ALL_HIT = 0.12;
export const WU_MAX = 60;
/** So many more must be asked before the four come one by one. */
export const lastShort = (p: Player): number => Math.max(0, LAST_LIVES + 1 - (p.martial?.lives?.length ?? 0));

/** When the fourth shows who he is everybody stops, until one goes on (or so many heartbeats): it must not be lost among the blows. */
const HUSH = 60, HUSH_NOT = new Set(["exert", "eat", "use", "heal", "dazuo", "tuna", "sleep", "drink"]);
export const lastHush = (p: Player): boolean => inIt(p) && p.martial!.trial!.hush !== undefined;
const inIt = (p: Player): boolean => p.martial?.trial?.kind === "last";
const standing = (g: Game, id: string): boolean => { const m = g.npcs.get(id)?.m; return !!m && !m.faint && m.qi.cur >= m.qi.max * LAST_OUT; };
function home(g: Game, id: string): void { const s = g.npcs.get(id), h = s && g.homeOf(C.npcs.get(id)!); if (!s) return; delete s.m; delete s.dead; if (h) { s.x = h.x; s.y = h.y; } }
/** Those of the four who are still up, for the screen. */
export const lastFoes = (g: Game, p: Player): string[] => (inIt(p) ? PILGRIMS.slice(0, p.martial!.trial!.joined ?? 1).map((x) => x.id).filter((id) => !p.martial!.trial!.out?.includes(id) && standing(g, id)) : []);

function enter(g: Game, p: Player, i: number, quiet = false): void {
  const x = PILGRIMS[i]!, s = g.npcs.get(x.id); if (!s) return;
  s.x = p.x; s.y = p.y; const his = s.m = npcMartial(C.npcs.get(x.id)!); delete s.dead; his.fight = { target: p.id, kill: false };
  p.martial!.fight ??= { target: s.id, kill: false };
  if (!quiet) g.emit({ to: p.id, text: tr(x.joins), scene: true });
}
/** One has said what one understood: the four come up the path. */
export function lastBegin(g: Game, p: Player, quest: string, n: number, c: TaleChoice): Result {
  const m = p.martial!; if (inIt(p)) return { ok: false, message: tr("先聽他把話說完。") };
  if (PILGRIMS.some((x) => !g.npcs.has(x.id))) return { ok: false, message: tr("這裡做不到。") };
  if ([...g.players.values()].some((o) => o.id !== p.id && inIt(o))) return { ok: false, message: tr("山道上已經有人在答話了。等一等。") };
  if (c.own && !m.wu) return { ok: false, message: tr("先想好你要說的那一句。") };
  if (!c.own) m.wu = c.do;
  m.trial = { kind: "last", npc: PILGRIMS[0]!.id, n, quest, joined: 1, at: g.time }; delete m.fight; if (m.busy) delete m.busy;
  g.emit({ to: p.id, text: (c.own ? tr("你說：「{0}」", m.wu!) + "\n" : "") + (c.open ? tr(c.open) + "\n" : "") + tr(LAST_OPENS), scene: true });
  if (lastShort(p)) { m.trial.all = true; m.trial.joined = PILGRIMS.length - 1; g.emit({ to: p.id, text: tr(LAST_ALL), scene: true }); for (let i = 0; i < PILGRIMS.length - 1; i++) enter(g, p, i, true); /* (the fourth is heard, not seen) */ }
  else enter(g, p, 0);
  return { ok: true };
}
function over(g: Game, p: Player): void { for (const x of PILGRIMS) home(g, x.id); const m = p.martial; if (m) { delete m.trial; delete m.fight; delete m.faint; } }
function lose(g: Game, p: Player): void {
  const all = p.martial?.trial?.all, seen = (p.martial?.trial?.joined ?? 1) >= PILGRIMS.length; over(g, p); const m = p.martial!; m.qi.eff = Math.max(m.qi.eff, Math.ceil(m.qi.max * 0.6)); m.qi.cur = Math.max(m.qi.cur, Math.ceil(m.qi.max * 0.3));
  g.emit({ to: p.id, text: all ? tr(LAST_ALL_LOST) + "\n" + tr("（在夢裡問過「你這一生，為的是什麼？」的人要多過 {0} 個，四師徒才會一個一個來。你問過 {1} 個。）", LAST_LIVES, m.lives?.length ?? 0) : tr(seen ? LAST_LOST_SEEN : LAST_LOST), scene: true });
}
function win(g: Game, p: Player, quest: string): void {
  over(g, p); const m = p.martial!, q = C.quests.get(quest), log = m.quests, r = q?.reward; m.qi.eff = m.qi.max; m.qi.cur = m.qi.max;
  g.emit({ to: p.id, text: tr(LAST_WON), scene: true });
  if (q && log && !log.done[quest]) {
    const note = noteOf(quest); if (note) g.emit({ to: p.id, text: tr("（《長生錄》{0}：{1}）", note.volume, note.line) });
    log.done[quest] = 1; dropActive(log, quest);
    const got = [tr("{0} 點經驗", earnExp(m, r?.exp ?? 0)), tr("{0} 點潛能", gainPot(m, r?.pot ?? 0))];
    if (r?.item) { p.inventory[r.item.id] = (p.inventory[r.item.id] ?? 0) + r.item.count; got.push(C.items.get(r.item.id)?.name ?? ""); }
    g.emit({ to: p.id, text: tr("你完成了任務「{0}」，得到{1}。", q.name, got.join(tr("、"))) });
  }
  m.last = "open";
}
/** Each heartbeat after the blows, in place of `arenaTick`. */
export function lastTick(g: Game, p: Player): void {
  const m = p.martial!, t = m.trial!, first = g.npcs.get(PILGRIMS[0]!.id), joined = t.joined ?? 1;
  const spot = PILGRIMS.slice(0, joined).map((x) => g.npcs.get(x.id)).find((s) => !!s && !t.out?.includes(s.id)) ?? first;
  if (!spot || m.faint || p.away || p.gone || p.x !== spot.x || p.y !== spot.y || m.qi.cur < m.qi.max * LAST_OUT) { lose(g, p); return; }
  if (t.all) {
    // all at once: none of them tires, and there is no holding out
    m.qi.cur = Math.max(0, m.qi.cur - Math.ceil(m.qi.max * ALL_HIT)); if (g.time % 2) g.emit({ to: p.id, text: tr(LAST_ALL_HITS[Math.floor(g.rand() * LAST_ALL_HITS.length)]!) });
    for (const x of PILGRIMS.slice(0, joined)) { const his = g.npcs.get(x.id)!.m ??= npcMartial(C.npcs.get(x.id)!); delete his.faint; his.qi.eff = his.qi.cur = his.qi.max; his.fight = { target: p.id, kill: false }; }
    m.fight ??= { target: PILGRIMS[0]!.id, kill: false }; if (m.qi.cur < m.qi.max * LAST_OUT) lose(g, p); return;
  }
  if (t.hush !== undefined) {
    if (g.time - t.hush < HUSH) { delete m.fight; for (const x of PILGRIMS) { const his = g.npcs.get(x.id)?.m; if (his) delete his.fight; } return; }
    delete t.hush; t.at = g.time; g.emit({ to: p.id, text: tr(CHANT) });
  }
  // (he who gave in is written down: a body put away is made anew at the next heartbeat)
  for (const x of PILGRIMS.slice(0, joined)) if (!t.out?.includes(x.id) && !standing(g, x.id)) { (t.out ??= []).push(x.id); if (m.fight?.target === x.id) delete m.fight; const s = g.npcs.get(x.id)!; delete s.m; g.emit({ to: p.id, text: tr(x.yields) }); }
  const up = lastFoes(g, p), monk = PILGRIMS[3]!.id;
  if (joined < PILGRIMS.length) {
    const share = up.length ? up.reduce((a, id) => { const q = g.npcs.get(id)!.m!.qi; return a + q.cur / q.max; }, 0) / up.length : 0;
    if (!up.length || share < JOIN_AT || g.time - (t.at ?? 0) >= JOIN_AFTER) {
      t.joined = joined + 1; t.at = g.time; enter(g, p, joined);
      const lives = (m.lives ?? []).length, warm = Math.min(WARMTH_MOST, lives * LIFE_WARMTH);
      if (warm) { const [k, n] = ALL_LIVES.filter(([k, n]) => m.lives!.includes(`${k}/${n}`))[Math.floor(g.rand() * lives)] ?? ALL_LIVES[0]!; m.qi.eff = Math.min(m.qi.max, m.qi.eff + Math.floor(m.qi.max * warm / 100)); m.qi.cur = Math.min(m.qi.eff, m.qi.cur + Math.floor(m.qi.max * warm / 100)); m.neili = Math.min(Math.max(m.neili, m.maxNeili), m.neili + Math.floor(m.maxNeili * warm / 100)); g.emit({ to: p.id, text: tr("（你想起{0}說過的話，腳下又站穩了。氣 +{1}%）", tr(LIVES[k]![n]!.who), warm) }); }
      if (t.joined === PILGRIMS.length) { t.hush = g.time; delete m.fight; for (const id of lastFoes(g, p)) delete g.npcs.get(id)!.m!.fight; return; }
    }
  } else if (up.every((id) => id === monk)) { if (up.length) g.emit({ to: p.id, text: tr(PILGRIMS[3]!.yields) }); win(g, p, t.quest!); return; }
  const now = lastFoes(g, p);
  if (now.includes(monk)) { g.npcs.get(monk)!.m!.ap = -500; for (const id of now) if (id !== monk) { const q = g.npcs.get(id)!.m!.qi; q.cur = Math.min(q.eff, q.cur + Math.ceil(q.max * CHANT_HEAL / 1000)); } }
  for (const id of now) g.npcs.get(id)!.m!.fight = { target: p.id, kill: false };
  if (!m.fight || !now.includes(m.fight.target)) { const id = now.find((x) => x !== monk) ?? now[0]; if (id) m.fight = { target: id, kill: false }; }
}
export function lastRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial; if (!m) return undefined;
  if (inIt(p)) {
    if (lastHush(p) && HUSH_NOT.has(a.type)) return { ok: false, message: tr("先聽他把話說完。") };
    if (a.type === "last" && a.op === "on") {
      if (!lastHush(p)) return { ok: false, message: tr("這裡做不到。") };
      delete m.trial!.hush; m.trial!.at = g.time; const up = lastFoes(g, p), id = up.find((x) => x !== PILGRIMS[3]!.id) ?? up[0]; if (id) m.fight = { target: id, kill: false };
      g.emit({ to: p.id, text: tr(CHANT) }); return { ok: true };
    }
    if (a.type === "halt") { lose(g, p); return { ok: true }; }
    if (a.type === "kill" || a.type === "fight") { const f = g.findTarget(p, a.target); if (!f || !lastFoes(g, p).includes(f.id)) return { ok: false, message: tr("他不在這一場裡。") }; delete m.trial!.hush; m.fight = { target: f.id, kill: false }; return { ok: true, message: tr("你一轉身，換了{0}做對手。", f.name) }; }
  }
  if (a.type !== "last") return undefined;
  if (a.op === "say") { const w = g.ownWords(a.text, WU_MAX); if (!w) return { ok: false, message: tr("先想好你要說的那一句。") }; m.wu = w; return { ok: true }; }
  if (a.op === "again") {
    if (m.last !== "back" || !g.npcsAt(p.x, p.y).some((n) => C.quests.list().some((q) => q.dream && q.giver === n.def.id))) return { ok: false, message: tr("這裡做不到。") };
    m.last = "open"; return { ok: true };
  }
  if (m.last !== "open" || m.fight) return { ok: false, message: tr("這裡做不到。") };
  if (a.op === "no") {
    m.last = "back"; const s = g.world.places.findRoom("square"); if (s) { p.x = s.x; p.y = s.y; }
    g.emit({ to: p.id, text: tr(LAST_BACK), scene: true }); return { ok: true };
  }
  if (a.op === "yes") {
    if (a.confirm !== p.character?.name) return { ok: false, message: tr("名字不對。") };
    g.erase(p, true); return { ok: true, message: tr(LAST_GONE) };
  }
  return { ok: false, message: tr("這裡做不到。") };
}
