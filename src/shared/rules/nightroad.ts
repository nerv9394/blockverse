// 夜路 (owner 2026-12-26: 「現在還是欠一種特久的玩法」, 「不要太複雜，但會幫到玩家，但難度高」): a lamp a day, a bout at every mile, each harder than the last; after it one takes one of three things
// for the rest of the road, or turns back with all one has got. Who falls keeps half. The foes are measured against oneself, so there is no end to it at any strength, and how far one has got
// can be compared. On the road 內力 does not come back: it is the oil. Having gone farther than ever makes one a little better everywhere.
import { C } from "../content.js";
import { gainPot, type Fighter } from "../combat.js";
import { ORE } from "../data/gear.js";
import { BOONS, LAMP_TALES, MILES, WALKERS } from "../data/nightroad.js";
import { npcAttrs, type Action, type Game, type NpcState, type Player, type Result } from "../game.js";
import { earnQuiet, formatMoney, type Martial } from "../martial.js";
import { hash2, seedFromText } from "../noise.js";
import { clockAt } from "../time.js";
import { arts, dress, unfit } from "./arena.js";
import { tenths } from "./dare.js";
import { bringsHome, findPiece } from "./gallery.js";
import { gapOf } from "./party.js";
import { t as tr } from "../i18n.js";

export interface NightRun {
  /** The mile one is at, and what one carries. */
  n: number;
  got: { exp: number; pot: number; money: number; ore: number };
  /** Things taken: id -> how many. */
  has: Record<string, number>;
  /** Won, and now one may take one of these or turn back. */
  offer?: string[];
  /** 一枚銅錢: this mile is harder and pays threefold. */
  coin?: boolean;
  /** The line dropped in the middle of a bout: it is fought again. */
  again?: boolean;
  x: number; y: number;
  day: number;
}
/** How the foe of the first mile stands to one (`gapOf`), and by how much each is harder than the last. Measured with tools/nightroad.mjs. */
/** `breath`: they last longer, with blows to match (a bout of four rounds was only luck). An object, so that the tool can try others. */
export const TUNE = { breath: 2.5, gap: 0.3, grow: 1.2 };
export const NIGHT_EXP = 1000;
const COIN = 1.25;
/** A bout of the road is not over at half of one's 氣, as a friendly one is: at that, looking on got one as far as fighting well (measured). */
export const NIGHT_END = 0.08;
/** Every so many miles of one's record: one percent more in attack, dodge and parry, up to a tenth. */
export const EYE_MILES = 2, EYE_MAX = 10;
export const nightEye = (m: Martial): number => Math.min(EYE_MAX, Math.floor((m.nightBest ?? 0) / EYE_MILES));

/** What the things taken do in a bout (added to the gear's; game.ts `fighter`). */
export function nightGives(m: Martial): { attack: number; dodge: number; parry: number; armor: number } {
  const h = m.night?.has ?? {}, eye = nightEye(m), n = (id: string): number => h[id] ?? 0;
  return { attack: eye + n("dao") * 15 + n("jiu") * 30, dodge: eye + n("xie") * 20 - n("jiu") * 15, parry: eye + n("wan") * 20, armor: n("ao") * Math.max(3, Math.round(Math.cbrt(m.exp * 10) / 9)) };
}
/** One's own strength without what the road gave. */
function bare(g: Game, p: Player): Fighter {
  const m = p.martial!, run = m.night, best = m.nightBest;
  delete m.night; delete m.nightBest;
  const f = g.fighter(p.id)!;
  if (run) m.night = run;
  if (best !== undefined) m.nightBest = best;
  return f;
}
const seedOf = (g: Game, p: Player, run: NightRun): number => seedFromText(`${g.world.seedText}/${p.id}/${run.day}`);
/** Whoever comes along the n-th mile, as strong as he must be. */
function shape(g: Game, p: Player, run: NightRun, s: NpcState): Fighter {
  const def = C.npcs.get(s.id)!, seed = seedOf(g, p, run), all = arts(), art = all[Math.floor(hash2(seed, run.n, 11) * all.length)], me = bare(g, p);
  const want = TUNE.gap * TUNE.grow ** (run.n - 1) * (run.coin ? COIN : 1);
  const as = tr(WALKERS[Math.floor(hash2(seed, run.n, 12) * WALKERS.length)]);
  const at = (exp: number): Fighter => { dress(s, def, Math.round(exp), art, as); const q = s.m!.qi; q.max = q.eff = q.cur = Math.round(q.max * TUNE.breath); return { id: s.id, name: as, x: p.x, y: p.y, m: s.m!, attrs: npcAttrs(def), armor: 0, weapon: s.arms, player: false, tags: def.tags }; };
  let lo = Math.log(20), hi = Math.log(1e9);
  for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (gapOf(me, at(Math.exp(mid))) < want) lo = mid; else hi = mid; }
  return at(Math.exp(hi));
}
/** About how the next mile would go as one stands now, in tenths. */
export function nightOdds(g: Game, p: Player): number {
  const run = p.martial?.night;
  if (!run) return 0;
  return tenths(gapOf(g.fighter(p.id)!, shape(g, p, { ...run, n: run.n + (run.offer ? 1 : 0) }, { id: "yexing-1", x: p.x, y: p.y } as NpcState)));
}
/** What a mile pays: by one's strength as an errand would, and more the farther out. */
export function nightPay(exp: number, n: number, coin?: boolean): { exp: number; pot: number; money: number; ore: number } {
  const e = 8 * exp ** 0.61 * 0.018 * n * (coin ? 3 : 1);
  return { exp: Math.round(e), pot: Math.round(e * 0.6), money: Math.round(e * 0.5), ore: (n % 3 === 0 ? 1 : 0) * (coin ? 3 : 1) };
}
export const boonsFor = (g: Game, p: Player, run: NightRun): string[] => {
  const seed = seedOf(g, p, run), many = 3 + Math.min(2, run.has.deng ?? 0);
  // (a second wick is worth less than a second whetstone: at most two)
  return BOONS.filter((b) => b.id !== "deng" || (run.has.deng ?? 0) < 2).map((b, i) => ({ id: b.id, r: hash2(seed, run.n, 20 + i) })).sort((a, b) => a.r - b.r).slice(0, many).map((b) => b.id);
};

function meet(g: Game, p: Player): Result {
  const m = p.martial!, run = m.night!;
  const s = [...g.npcs.values()].find((x) => x.id.startsWith("yexing-") && !x.m?.fight && ![...g.players.values()].some((o) => o.martial?.trial?.npc === x.id));
  if (!s) return { ok: false, message: tr("今晚路上的人太多了，等一等再走。") };
  const foe = shape(g, p, run, s), k = (id: string): number => run.has[id] ?? 0;
  s.x = p.x; s.y = p.y; delete s.dead;
  delete run.offer; delete run.again;
  if (k("shi")) s.m!.stun = 1 + k("shi");
  if (k("er")) s.m!.qi.cur = Math.floor(s.m!.qi.max * (1 - Math.min(0.3, 0.07 * k("er"))));
  if (k("fu")) m.ward = 3 * k("fu");
  m.trial = { kind: "night", npc: s.id, n: run.n };
  m.fight = { target: s.id, kill: false };
  s.m!.fight = { target: p.id, kill: false };
  return { ok: true, message: tr("【夜路・第 {0} 里】{1}攔在路中間，手裡是{2}。", run.n, foe.name, foe.weapon?.name ?? tr("一雙空手")) };
}
/** What one passes on the way to the next mile. */
export const nightMile = (g: Game, p: Player, run: NightRun): string => tr(MILES[Math.floor(hash2(seedOf(g, p, run), run.n, 13) * MILES.length)]);
const load = (got: NightRun["got"]): string => [tr("經驗 {0}", got.exp), tr("潛能 {0}", got.pot), formatMoney(got.money), ...(got.ore ? [tr("{0} × {1}", C.items.get(ORE)!.name, got.ore)] : [])].join(tr("、"));
export const nightLoad = (run: NightRun): string => load(run.got);

/** Home again, with all of it or with half. `miles`: how many one has won. */
function home(g: Game, p: Player, share: number, miles: number): string {
  const m = p.martial!, run = m.night!, was = m.nightBest ?? 0, eye = nightEye(m);
  const got = { exp: Math.floor(run.got.exp * share), pot: Math.floor(run.got.pot * share), money: Math.floor(run.got.money * share), ore: Math.floor(run.got.ore * share) };
  p.x = run.x; p.y = run.y;
  delete m.night; delete m.ward;
  got.pot = Math.floor(gainPot(m, got.pot)); m.money += got.money;
  if (got.exp) earnQuiet(m, got.exp);
  if (got.ore) p.inventory[ORE] = (p.inventory[ORE] ?? 0) + got.ore;
  const lines = [miles ? tr("你帶回了：{0}。", load(got)) : tr("你空著手回來了。")];
  if (miles > was) {
    m.nightBest = miles;
    lines.push(tr("這是你走得最遠的一次：{0} 里。", miles));
    if (nightEye(m) > eye) lines.push(tr("走慣了黑路，眼睛亮了：往後無論跟誰動手，攻擊、閃避、招架都加 {0}%。", nightEye(m)));
    for (const [n, text] of LAMP_TALES) if (n > was && n <= miles) lines.push(`\n${tr(text)}`);
  }
  return lines.join("\n");
}

/** What one cannot do between two miles. */
const STILL = new Set(["move", "dig", "place", "eat", "heal", "use", "sleep", "dazuo", "tuna", "practice", "learn", "recall", "travel", "journey", "kill", "fight", "trial", "drink", "charge", "follow", "craft"]);
export function nightRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial;
  if (!m) return undefined;
  if (a.type !== "night") {
    if (!m.night || !STILL.has(a.type)) return undefined;
    if (a.type === "eat" || a.type === "heal" || a.type === "use") return { ok: false, message: tr("走夜路的規矩：不吃東西，不用藥。") };
    return m.fight ? undefined : { ok: false, message: tr("你還在夜路上。往前走，還是回頭，先拿個主意。") };
  }
  const run = m.night;
  if (a.op === "start") {
    if (run) return { ok: false, message: tr("你已經在夜路上了。") };
    if (!g.npcsAt(p.x, p.y).some((n) => n.def.arena === "night")) return { ok: false, message: tr("走夜路要一盞燈。青石鎮北門，有個提燈的人。") };
    if (m.exp < NIGHT_EXP) return { ok: false, message: tr("他把燈收了回去：「先把功夫練好一點（經驗 {0}），再來走夜路。」", NIGHT_EXP) };
    const no = unfit(m), day = clockAt(g.time).day;
    if (no) return { ok: false, message: no };
    if (m.nightDay === day) return { ok: false, message: tr("「一天一盞燈。」他說，「今天的油，你已經用完了。明天再來。」") };
    delete m.busy; m.nightDay = day; m.qi.cur = m.qi.eff;
    m.night = { n: 1, got: { exp: 0, pot: 0, money: 0, ore: 0 }, has: {}, x: p.x, y: p.y, day };
    return meet(g, p);
  }
  if (!run) return { ok: false, message: tr("你不在夜路上。") };
  if (m.fight) return { ok: false, message: tr("先顧眼前這一架吧！") };
  if (run.again) return meet(g, p);
  if (!run.offer) return { ok: false, message: tr("先顧眼前這一架吧！") };
  if (a.op === "back") { g.emit({ to: p.id, text: tr("你提著燈回頭。路還是那條路，回來卻快得多。") + "\n" + home(g, p, 1, run.n), scene: true }); return { ok: true }; }
  if (a.op !== "take" || !run.offer.includes(a.id ?? "")) return { ok: false, message: tr("路邊沒有這樣東西。") };
  const id = a.id!;
  if (id === "you") m.neili = Math.min(m.maxNeili, m.neili + Math.floor(m.maxNeili * 0.4));
  else if (id !== "qian") run.has[id] = (run.has[id] ?? 0) + 1;
  if (id === "qian") run.coin = true; else delete run.coin;
  run.n += 1;
  return meet(g, p);
}

/** A bout of the road is over (rules/arena.ts sees it). */
export function nightBout(g: Game, p: Player, won: boolean): void {
  const m = p.martial!, run = m.night;
  if (!run) return;
  delete m.ward; delete m.stun;
  p.x = run.x; p.y = run.y;
  if (!won && p.away) { run.again = true; m.qi.cur = m.qi.eff; return; } // the line dropped: that is no defeat
  if (!won) {
    const miles = run.n - 1;
    g.emit({ to: p.id, text: tr("燈滅了。你在黑裡摸了很久，摸到一隻手，把你拉了起來。是提燈的人。「走得太遠了。」他說，「帶得動多少，就帶多少。」") + "\n" + home(g, p, bringsHome(m) ? 1 : 0.5, miles), scene: true });
    return;
  }
  const pay = nightPay(m.exp, run.n, run.coin);
  for (const k of ["exp", "pot", "money", "ore"] as const) run.got[k] += pay[k];
  findPiece(g, p, run.coin ? 0.9 : 0.45, { finer: run.n >= 8 });
  delete run.coin;
  m.qi.cur = m.qi.eff; // one draws breath; only the oil does not come back
  run.offer = boonsFor(g, p, run);
  g.emit({ to: p.id, text: tr("第 {0} 里走過去了。他讓到路邊，朝你的燈點了點頭。", run.n) });
}
/** Who has come farthest, of those in this world. */
export const nightFarthest = (g: Game): { name: string; n: number }[] => [...g.players.values()].filter((p) => p.martial?.nightBest && p.character).map((p) => ({ name: p.character!.name, n: p.martial!.nightBest! })).sort((a, b) => b.n - a.n).slice(0, 5);
