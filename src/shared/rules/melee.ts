// 混戰台 (owner 2026-12-26: 「三方互攻」, 「可以再多到五個」, 「不過連線有可能？」): three to eight on one stage, and as many more as there are players who step up (「其實多人後要可以按人數增加」), everyone against everyone, until one is left. Other players step up beside you; empty seats go to whoever is passing through.
// The one who beats the gong (`NpcDef.arena` "melee") keeps the stage in `NpcState.ring`; whoever takes an empty seat is one of `melee`'s own people, seen only while he fights (`NpcState.seat`). Nobody dies of it.
import { C } from "../content.js";
import { ORE } from "../data/gear.js";
import type { Action, Game, NpcState, Player, Result } from "../game.js";
import { formatMoney, type Martial } from "../martial.js";
import type { Fighter } from "../combat.js";
import { clockAt } from "../time.js";
import { arts, dress, give, learnt, pots, unfit } from "./arena.js";
import { t as tr } from "../i18n.js";

/** Heartbeats a stage waits for others, when there is anyone else about. */
export const MELEE_WAIT = 10;
/** Below this share of 氣 one is out. */
export const MELEE_OUT = 0.25;
/** Blows are pulled on this stage, so that it lasts long enough to choose and choose again. */
export const MELEE_MILD = 0.26;
export const MELEE_EXP = 1_000, MELEE_MIN = 3, MELEE_MAX = 8, /** With players enough, so many. */ MELEE_TOP = 12, /** Whoever steps up holds the gong back this long at least. */ MELEE_MORE = 5, MELEE_PAID = 3;
/** How strong those who fill the seats are, against the middle of the players. */
const ODDS = [0.62, 0.78, 0.7, 0.88];
export interface Ring { size: number; seats: string[]; out: string[]; opens: number; on?: true }
export const MELEE_NAMES = ["鐵臂周三", "賣藝胡六", "獨眼船夫", "雁門客人", "破笠道人", "青衫刀客", "蒙面婦人", "胖頭陀", "解甲軍漢", "啞巴樵夫", "西涼武師", "白鬚拳師", "賭坊打手", "瘦竹竿", "過路鏢師", "紅巾女子"];

const hostOf = (g: Game, p: Player): NpcState | undefined => { const t = p.martial?.trial; return t?.kind === "melee" ? g.npcs.get(t.npc) : undefined; };
/** Those still standing on the stage p is on, himself too. */
export function inRing(g: Game, p: Player): string[] { const r = hostOf(g, p)?.ring; return r?.on ? r.seats.filter((x) => !r.out.includes(x)) : []; }
export const ringAt = (g: Game, p: Player): Ring | undefined => g.npcsAt(p.x, p.y).find((n) => n.def.arena === "melee")?.s.ring;

/** Whom one goes for: whoever goes for him, whoever is nearly done, and a little the strongest. */
function choose(g: Game, r: Ring, id: string): void {
  const f = g.fighter(id), all = r.seats.filter((x) => x !== id && !r.out.includes(x)).map((x) => g.fighter(x)).filter((x): x is Fighter => !!x); if (!f || !all.length) return;
  const top = Math.max(...all.map((x) => x.m.exp)), w = all.map((x) => 1 + (x.m.fight?.target === id ? 1.2 : 0) + 1.6 * (1 - x.m.qi.cur / x.m.qi.max) + 0.5 * (x.m.exp / top)); let k = g.rand() * w.reduce((a, b) => a + b, 0);
  const t = all[w.findIndex((x) => (k -= x) <= 0)] ?? all[0]!; f.m.fight = { target: t.id, kill: false };
}
function start(g: Game, host: NpcState): void {
  const r = host.ring!, def = C.npcs.get(host.id)!, exp = r.seats.map((x) => g.players.get(x)!.martial!.exp).reduce((a, b) => a + b, 0) / r.seats.length;
  const free = [...g.npcs.values()].filter((s) => C.npcs.get(s.id)?.seatOf === def.id && !s.seat), names = [...MELEE_NAMES], all = arts();
  while (r.seats.length < r.size && free.length) {
    const s = free.shift()!, d = C.npcs.get(s.id)!, as = names.splice(Math.floor(g.rand() * names.length), 1)[0]!; dress(s, d, Math.max(600, Math.round(exp * ODDS[(r.seats.length + Math.floor(g.rand() * 2)) % ODDS.length]!)), all[Math.floor(g.rand() * all.length)]!, tr(as)); s.seat = host.id; s.x = host.x; s.y = host.y; r.seats.push(s.id);
  }
  r.on = true; for (const x of r.seats) { const p = g.players.get(x); if (p?.martial?.busy) delete p.martial.busy; choose(g, r, x); }
  g.emit({ at: [host.x, host.y], text: tr("「噹！」一聲鑼響，台上 {0} 個人同時動了。各打各的，剩下一個為止：{1}。", r.seats.length, r.seats.map((x) => g.fighter(x)?.name).join(tr("、"))) });
}
export function meleeRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial; if (!m) return undefined; const mine = hostOf(g, p), on = inRing(g, p);
  if (a.type === "halt" && mine?.ring) { step(g, mine, p.id, tr("你拱拱手，自己跳下台去。")); return { ok: true }; }
  if (a.type === "kill" || a.type === "fight") {
    const foe = g.findTarget(p, a.target); if (!foe) return undefined; const seated = !!g.npcs.get(foe.id)?.seat || g.players.get(foe.id)?.martial?.trial?.kind === "melee";
    if (!on.length) return seated || C.npcs.get(foe.id)?.arena === "melee" ? { ok: false, message: tr("台上的事，台上了。等這一場打完吧。") } : undefined;
    if (!on.includes(foe.id)) return { ok: false, message: tr("他不在台上。") };
    m.fight = { target: foe.id, kill: false }; return { ok: true, message: tr("你一轉身，換了{0}做對手。", foe.name) };
  }
  if (a.type !== "melee") return undefined;
  if (a.op === "leave") { if (!mine?.ring) return { ok: false, message: tr("你不在台上。") }; step(g, mine, p.id, tr("你拱拱手，自己跳下台去。")); return { ok: true }; }
  const host = mine ?? g.npcsAt(p.x, p.y).find((n) => n.def.arena === "melee" && !n.s.dead)?.s; if (!host) return { ok: false, message: tr("這裡沒有混戰台。青石鎮的武館和東京校場各有一座。") };
  const r = host.ring, seats = Math.max(MELEE_MIN, Math.min(MELEE_MAX, Math.floor(a.n ?? MELEE_MIN)));
  if (a.op === "begin") { if (!r || r.on || !r.seats.includes(p.id)) return { ok: false, message: tr("你還沒有上台。") }; start(g, host); return { ok: true }; }
  if (mine) return { ok: false, message: tr("你已經在台上了。") };
  if (r?.on) return { ok: false, message: tr("台上正打得熱鬧，等這一場完了再上。") };
  if (m.exp < MELEE_EXP) return { ok: false, message: tr("敲鑼的攔住你：「混戰不比單打，四面都是拳頭。練到經驗 {0} 再來。」", MELEE_EXP) };
  const no = unfit(m); if (no) return { ok: false, message: no }; if (m.busy) delete m.busy;
  m.trial = { kind: "melee", npc: host.id, n: r?.size ?? seats };
  if (r) { if (r.seats.length >= MELEE_TOP) { delete m.trial; return { ok: false, message: tr("台上站滿了，最多 {0} 個人。等下一場吧。", MELEE_TOP) }; } r.seats.push(p.id); r.size = Math.max(r.size, r.seats.length); r.opens = Math.max(r.opens, g.time + MELEE_MORE); g.room(p, tr("{0}也跳上了混戰台！（{1}／{2}）", p.name, r.seats.length, r.size)); return { ok: true, message: tr("你跳上了混戰台。（{0}／{1}，等鑼響）", r.seats.length, r.size) }; }
  const others = [...g.players.values()].some((o) => o.id !== p.id && o.character && !o.away && !o.gone && o.x === p.x && o.y === p.y);
  host.ring = { size: seats, seats: [p.id], out: [], opens: g.time + MELEE_WAIT };
  if (!others) { start(g, host); return { ok: true }; }
  g.room(p, tr("{0}跳上了混戰台，要打一場 {1} 個人的！誰想上台，趁鑼還沒響。", p.name, seats)); return { ok: true, message: tr("你跳上了混戰台。等別人上來，約 {0} 秒後敲鑼，空位由過路的補上。", MELEE_WAIT * 2) };
}
/** Off the stage: his place, and what it is worth. */
function step(g: Game, host: NpcState, id: string, line?: string): void {
  const r = host.ring!, p = g.players.get(id), s = g.npcs.get(id);
  if (!r.on) { r.seats = r.seats.filter((x) => x !== id); if (p?.martial) delete p.martial.trial; if (!r.seats.length) delete host.ring; if (line) g.emit({ to: id, text: line }); return; }
  const f = g.fighter(id), place = r.seats.length - r.out.length; r.out.push(id); if (f) delete f.m.fight;
  for (const x of r.seats) { const o = g.fighter(x); if (o?.m.fight?.target === id) delete o.m.fight; }
  if (s) { g.emit({ at: [host.x, host.y], text: tr("{0}一個踉蹌，退到台邊，拱手認輸。", s.as ?? "") }); send(g, s); }
  if (p?.martial) { delete p.martial.trial; if (line) g.emit({ to: id, text: line }); g.room(p, tr("{0}下了台。", p.name)); if (!p.away) pay(g, p, place, r.seats.length); }
}
function send(g: Game, s: NpcState): void { delete s.m; delete s.as; delete s.arms; delete s.seat; const h = g.homeOf(C.npcs.get(s.id)!); if (h) { s.x = h.x; s.y = h.y; } }
function pay(g: Game, p: Player, place: number, size: number): void {
  const m: Martial = p.martial!, beaten = size - place, day = clockAt(g.time).day, t = (m.melee = m.melee?.day === day ? m.melee : { day, n: 0, won: m.melee?.won ?? 0 }); if (place === 1) t.won += 1;
  m.qi.eff = Math.max(m.qi.eff, Math.ceil(m.qi.max * 0.7)); m.qi.cur = Math.max(m.qi.cur, Math.ceil(m.qi.max * 0.6)); delete m.faint; // a bowl of something hot under the stage
  const head = place === 1 ? tr("台上只剩你一個。敲鑼的扯開嗓子：「{0}！今天這一台，是他的！」", p.name) : tr("你排第 {0}，在你前面下台的有 {1} 個。", place, beaten); if (!beaten) { g.emit({ to: p.id, text: head }); return; }
  if (t.n >= MELEE_PAID) { g.emit({ to: p.id, text: head + tr("（今天的彩頭你已經領了 {0} 回，這一場只算練手。）", MELEE_PAID) }); return; }
  t.n += 1; const money = beaten <= 4 ? beaten * beaten * 200 : 3_200 + (beaten - 4) * 1_000, got = [formatMoney(money), pots(m, beaten * 70), learnt(m, beaten * (120 + Math.floor(m.exp / 500)))]; m.money += money; if (place === 1 && size > 3) got.push(give(p, ORE, Math.min(6, size - 3)));
  g.emit({ to: p.id, text: head + tr("得到{0}。", got.join(tr("、"))) });
}
/** Each heartbeat after the blows. */
export function meleeTick(g: Game): void {
  for (const host of g.npcs.values()) {
    const r = host.ring; if (!r) continue; const here = (x: string): boolean => { const p = g.players.get(x), s = g.npcs.get(x); return p ? !!p.martial && !p.away && !p.gone && p.x === host.x && p.y === host.y && p.martial.trial?.npc === host.id : s?.seat === host.id; };
    if (!r.on) { for (const x of [...r.seats]) if (!here(x)) step(g, host, x); if (host.ring && g.time >= r.opens) start(g, host); continue; }
    const left = () => r.seats.filter((x) => !r.out.includes(x)), share = (x: string): number => { const f = here(x) ? g.fighter(x) : undefined; return !f || f.m.faint ? -1 : f.m.qi.cur / f.m.qi.max; };
    for (const x of left().sort((a, b) => share(a) - share(b))) if (left().length > 1 && share(x) < MELEE_OUT) step(g, host, x, tr("你氣力不繼，退到台邊，抱拳道：「服了。」"));
    const now = left(); if (now.length > 1 && now.some((x) => g.players.has(x))) { for (const x of now) if (!g.fighter(x)?.m.fight || !g.players.has(x) && g.rand() < 0.14) choose(g, r, x); continue; }
    // one is left (or no player any more, and the rest agree to stop)
    for (const x of now) { const f = g.fighter(x), p = g.players.get(x), s = g.npcs.get(x); if (f) delete f.m.fight; if (p?.martial) { delete p.martial.trial; pay(g, p, 1, r.seats.length); g.room(p, tr("台上只剩{0}一個。這一台是他的！", p.name)); } else if (s) { if (now.length === 1) g.emit({ at: [host.x, host.y], text: tr("台上只剩{0}一個。這一台是他的！", s.as ?? "") }); send(g, s); } }
    delete host.ring;
  }
  for (const p of g.players.values()) if (p.martial?.trial?.kind === "melee" && !g.npcs.get(p.martial.trial.npc)?.ring?.seats.includes(p.id)) delete p.martial.trial; // an old save
  for (const s of g.npcs.values()) if (s.seat && !g.npcs.get(s.seat)?.ring?.seats.includes(s.id)) send(g, s);
}
