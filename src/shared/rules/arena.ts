// What a seasoned fighter still has before him (2026-12-22, 「you can do all」): 銅人陣 (a ladder without an end), 門派大比 (five
// bouts, once in seven days) and 高手榜 (the masters of the world in order, and where you stand among them).
import { pastBout } from "./saga.js";
import { wayBout } from "./wayfarers.js";
import { lastTick } from "./laststep.js";
import { C } from "../content.js";
import { hash2 } from "../noise.js";
import { ORE } from "../data/gear.js";
import { npcMartial, type Action, type Game, type NpcState, type Player, type Result } from "../game.js";
import { canRaise, earnQuiet, formatMoney, type Martial } from "../martial.js";
import type { NpcDef } from "../npcs.js";
import type { SkillDef } from "../skills.js";
import { gainPot } from "../combat.js";
import { clockAt } from "../time.js";
import { NIGHT_END, nightBout } from "./nightroad.js";
import { taleBout } from "./tale.js";
import { t as tr } from "../i18n.js";

export const TOWER_MAX = 60;
/** The strength of the n-th 銅人, as 經驗: fixed for all, so climbing on means having grown. */
export const towerExp = (n: number): number => Math.round(1000 * 1.4 ** n);
/** Given for the first time past these. */
export const TOWER_GIFTS: Record<number, string> = { 5: "tiexue~1", 10: "tiekui~2", 15: "tiejia~2", 20: "bintiegun~1", 25: "tiejia~3", 30: "yajiaoqiang~2", 35: "yanyuedao~3" };
/** 門派大比: each foe's 經驗 against one's own. */
export const DABI = [0.4, 0.6, 0.8, 1, 1.25];
/** Heartbeats one may take breath between two bouts of it. */
export const DABI_REST = 30;
export const WEEK_DAYS = 7;
export const weekOf = (time: number): number => Math.floor((clockAt(time).day - 1) / WEEK_DAYS);
export const RANK_SIZE = 100;
/** Not of this list: 修士 and what is more than human. */
const BEYOND = ["修士", "妖怪", "鬼", "小妖", "土地", "山神", "神仙", "仙人", "官府"];
/** Weakest that is put on the list. */
const RANK_EXP = 50_000;

const capLv = (exp: number): number => { let l = 0; while (canRaise(l + 1, exp)) l++; return l; };
/** Arts one may meet on a stage: with moves and a 絕招, by the plain skill they stand on. */
export const arts = (): SkillDef[] => C.skills.filter((s) => !s.art && !!s.basic?.length && !!s.moves?.length && !!s.performs?.length && !s.cultivator);
const armsFor = (s: SkillDef, exp: number): NpcDef["weapon"] => {
  if (!s.weapon) return undefined;
  const all = C.items.filter((i) => i.weapon?.kind === s.weapon && !i.base && !!i.price && i.price < 2_000).sort((a, b) => a.weapon!.damage - b.weapon!.damage);
  const it = all[exp < RANK_EXP ? 0 : all.length - 1];
  return it && { name: it.name, kind: s.weapon, damage: it.weapon!.damage };
};
export function dress(s: NpcState, def: NpcDef, exp: number, art: SkillDef, as: string): void {
  const lv = Math.max(5, Math.floor(capLv(exp) * 0.9)), basic = art.basic!.find((b) => (C.skills.get(b)?.weapon ?? null) === (art.weapon ?? null) && !!C.skills.get(b)?.moves) ?? art.basic![0];
  const weapon = armsFor(art, exp);
  s.m = npcMartial({ ...def, exp, weapon, skills: { [basic]: lv, dodge: lv, parry: lv, force: lv, [art.id]: lv }, enabled: { [basic]: art.id } });
  s.as = as; s.arms = weapon;
}
const towerArt = (n: number): SkillDef => {
  // the kinds of weapon in turn, so that no one way of fighting climbs it all
  const all = arts(), kinds = [...new Set(all.map((a) => a.weapon ?? ""))].sort(), of = all.filter((a) => (a.weapon ?? "") === kinds[n % kinds.length]);
  return of[Math.floor(hash2(n, 7, 53) * of.length)];
};
/** Where a newcomer starts: the first one not far below him. */
export const nextRung = (m: Martial): number => {
  if (m.tower) return m.tower + 1;
  let n = 1; while (n < TOWER_MAX && towerExp(n + 1) < m.exp / 4) n++;
  return n;
};

/** The masters of the world, the strongest first (those of flesh and blood: no beasts, no 修士). */
export function masters(): NpcDef[] {
  return C.npcs.filter((n) => (n.exp ?? 0) >= RANK_EXP && !n.beast && !n.arena && !n.tale && !n.unranked && !n.countsAs && Object.keys(n.skills ?? {}).some((id) => !!C.skills.get(id)?.moves)
    && !(n.tags ?? []).some((t) => BEYOND.includes(t))).sort((a, b) => b.exp! - a.exp! || (a.id < b.id ? -1 : 1)).slice(0, RANK_SIZE);
}
export interface Ranked { name: string; npc?: string; player?: string }
/** 高手榜: a player stands just above the strongest master he has beaten in a fair bout. */
export function ranking(g: Game): Ranked[] {
  const list = masters(), out: Ranked[] = [];
  const who = [...g.players.values()].filter((p) => p.martial?.beaten && p.character).sort((a, b) => b.martial!.exp - a.martial!.exp || (a.id < b.id ? -1 : 1));
  for (const n of list) {
    for (const p of who) if (p.martial!.beaten === n.id) out.push({ name: p.character!.name, player: p.id });
    out.push({ name: n.name, npc: n.id });
  }
  return out.slice(0, RANK_SIZE);
}
export const rankIn = (g: Game, id: string): number => ranking(g).findIndex((r) => r.player === id) + 1;
export const rankGift = (rank: number): { money: number; ore: number } => ({ money: (RANK_SIZE + 1 - rank) * 200, ore: 1 + Math.floor((RANK_SIZE - rank) / 20) + (rank === 1 ? 5 : 0) });

export const give = (p: Player, id: string, n: number): string => { p.inventory[id] = (p.inventory[id] ?? 0) + n; return tr("{0} × {1}", C.items.get(id)?.name, n); };
export const pots = (m: Martial, n: number): string => tr("潛能 {0}", Math.floor(gainPot(m, n)));
export const learnt = (m: Martial, n: number): string => { const { now, later } = earnQuiet(m, n); return tr("經驗 {0}", now) + (later ? tr("、心得 {0}", later) : ""); };

/** Before a fair bout: whole enough, alone, and not in one already. */
export const unfit = (m: Martial): string | undefined => m.fight ? tr("你正在打鬥。") : m.ally ? tr("要一個人上，先請同伴散了吧。") : m.qi.cur < m.qi.max * 0.6 ? tr("你氣血不足，先養一養再來。") : undefined;

export function arenaRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial;
  if (a.type === "gift") {
    if (!m) return undefined;
    const keeper = g.npcsAt(p.x, p.y).find((n) => n.def.ranks);
    if (!keeper) return { ok: false, message: tr("榜上的賀禮由說書先生轉交，要到茶館找他。") };
    const rank = rankIn(g, p.id), week = weekOf(g.time);
    if (!rank) return { ok: false, message: tr("{0}翻翻冊子：「榜上還沒有閣下的名字。去和榜上的人光明正大比試一場，贏了，我就把你寫在他上面。」", keeper.def.name) };
    if (m.gifted === week) return { ok: false, message: tr("這七天的賀禮已經給過你了，過幾天再來。") };
    m.gifted = week;
    const w = rankGift(rank);
    m.money += w.money;
    return { ok: true, message: tr("{0}笑道：「閣下排第 {1}，這是各方送來的賀禮。」你得到{2}、{3}。", keeper.def.name, rank, formatMoney(w.money), give(p, ORE, w.ore)) };
  }
  if ((a.type === "kill" || a.type === "fight") && m) {
    const foe = g.findTarget(p, a.target), def = foe && !foe.player ? C.npcs.get(foe.id) : undefined;
    if (def?.arena === "night") return { ok: false, message: tr("他只提燈，不跟人動手。") };
    if (def?.arena && def.arena !== "melee") return { ok: false, message: tr("這裡有這裡的規矩，按「{0}」上場。", def.arena === "tower" ? tr("闖陣") : tr("上台")) };
    // a fair bout with a master counts for the list
    if (def && a.type === "fight" && !m.fight && !m.ally && foe!.m && !foe!.m.fight && !foe!.m.faint && foe!.m.qi.cur >= foe!.m.qi.max * 0.9) m.trial = { kind: "spar", npc: foe!.id, n: 0 };
    return undefined;
  }
  if (a.type !== "trial") return undefined;
  if (!m) return { ok: false, message: tr("你還沒有角色。") };
  const host = g.npcsAt(p.x, p.y).find((n) => n.def.arena && n.def.arena !== "night" && n.def.arena !== "melee" && !n.s.dead);
  if (!host) return { ok: false, message: tr("這裡沒有陣可以闖，也沒有台可以上。銅人陣在青石武館，門派大比在東京校場。") };
  const { s, def } = host;
  if (s.m?.fight) return { ok: false, message: tr("場上正有人比著，等一等。") };
  const no = unfit(m);
  if (no) return { ok: false, message: no };
  if (m.busy) delete m.busy;
  let n: number;
  if (def.arena === "tower") {
    n = nextRung(m);
    if (n > TOWER_MAX) return { ok: false, message: tr("六十尊銅人你都打倒了，陣裡再也沒有對手。") };
    dress(s, def, towerExp(n), towerArt(n), tr("第{0}尊銅人", n));
  } else {
    const week = weekOf(g.time);
    if (m.dabi?.week !== week) {
      if (m.exp < 5_000) return { ok: false, message: tr("{0}打量你一眼：「各派弟子都是練過的，你先把功夫練好（經驗 5000）再來。」", def.name) };
      m.dabi = { week, round: 0, won: m.dabi?.won ?? 0 };
    } else if (m.dabi.round < 0) return { ok: false, message: tr("這一屆你已經比過了，過幾天再來。") };
    else if (m.dabi.until !== undefined && g.time > m.dabi.until) { m.dabi.round = -1; return { ok: true, message: tr("你歇得太久，監場的已經當你認輸了。下一屆再來。") }; }
    n = m.dabi.round;
    const mine = C.npcs.get(m.master ?? "")?.master?.family;
    const halls = C.npcs.filter((x) => !!x.master?.family && !x.master.needCultivator && x.master.family !== mine);
    const h = halls[Math.floor(g.rand() * halls.length)];
    const own = arts().filter((x) => !!h.skills?.[x.id]), all = own.length ? own : arts();
    dress(s, def, Math.max(3_000, Math.round(m.exp * DABI[n])), all[Math.floor(g.rand() * all.length)], tr("{0}弟子", tr(h.master!.family)));
    delete m.dabi.until;
  }
  m.trial = { kind: def.arena as "tower" | "dabi", npc: s.id, n };
  m.fight = { target: s.id, kill: false };
  s.m!.fight = { target: p.id, kill: false };
  g.room(p, tr("{0}走上前去，向{1}拱一拱手。", p.name, s.as));
  return { ok: true, message: def.arena === "tower" ? tr("機括一響，{0}從牆邊滑了出來，手裡是{1}。", s.as, s.arms?.name ?? tr("一雙鐵拳"))
    : tr("第 {0} 場，共 {1} 場。監場的一聲鑼響，{2}跳上台來，手裡是{3}。", n + 1, DABI.length, s.as, s.arms?.name ?? tr("一雙鐵拳")) };
}

/** Each heartbeat after the blows: has the bout come to an end, and for whom? */
export function arenaTick(g: Game, p: Player): void {
  const m = p.martial, t = m?.trial;
  if (!m || !t || t.kind === "melee") return;
  if (t.kind === "last") { lastTick(g, p); return; }
  const foe = g.fighter(t.npc), s = g.npcs.get(t.npc);
  if (m.fight?.target === t.npc && foe) return;
  delete m.trial;
  const won = !!foe && !m.faint && p.x === foe.x && p.y === foe.y && (!!foe.m.faint || foe.m.qi.cur < foe.m.qi.max * (t.kind === "night" || t.kind === "past" ? NIGHT_END : 0.5));
  const tell = (text: string) => g.emit({ to: p.id, text });
  if (t.kind === "tale") { taleBout(g, p, t.quest!, t.n, won); if (s) { s.m = undefined; const h = g.homeOf(C.npcs.get(t.npc)!); if (h) { s.x = h.x; s.y = h.y; } } return; }
  if (t.kind === "night") { if (s) { delete s.m; delete s.as; delete s.arms; const h = g.homeOf(C.npcs.get(t.npc)!); if (h) { s.x = h.x; s.y = h.y; } } nightBout(g, p, won); return; }
  if (t.kind === "past" || t.kind === "way") { if (s) { delete s.m; delete s.as; delete s.arms; const h = g.homeOf(C.npcs.get(t.npc)!); if (h) { s.x = h.x; s.y = h.y; } } (t.kind === "past" ? pastBout : wayBout)(g, p, t.quest!, t.n, won); return; }
  if (t.kind === "spar") {
    if (!won) return;
    const list = masters(), at = list.findIndex((x) => x.id === t.npc), was = list.findIndex((x) => x.id === m.beaten);
    if (at < 0 || (was >= 0 && was <= at)) return;
    m.beaten = t.npc;
    tell(tr("你光明正大勝了{0}，高手榜上你升到了第 {1} 位！", C.npcs.get(t.npc)!.name, rankIn(g, p.id)));
    return;
  }
  const name = s?.as ?? "";
  if (s) { delete s.m; delete s.as; delete s.arms; }
  if (t.kind === "tower") {
    if (!won) { tell(tr("{0}退回牆邊，一動也不動，像從來沒有動過。你還差一點，練練再來。", name)); return; }
    const got = [pots(m, 100 + t.n * 25), learnt(m, 100 * t.n), give(p, ORE, 1 + Math.floor(t.n / 10))];
    for (const [k, id] of Object.entries(TOWER_GIFTS)) if (Number(k) > (m.tower ?? 0) && Number(k) <= t.n) got.push(give(p, id, 1));
    m.tower = t.n;
    tell(tr("{0}胸口的銅片叮噹落地，再也不動了。你闖過了第 {1} 尊！得到{2}。", name, t.n, got.join(tr("、"))));
    return;
  }
  const d = m.dabi;
  if (!d) return;
  if (won && t.n + 1 < DABI.length) {
    d.round = t.n + 1; d.until = g.time + DABI_REST;
    m.qi.cur = Math.min(m.qi.eff, m.qi.cur + Math.floor(m.qi.max * 0.4));
    if (m.qi.cur < m.qi.max * 0.6) { m.qi.eff = Math.max(m.qi.eff, Math.ceil(m.qi.max * 0.6)); m.qi.cur = Math.ceil(m.qi.max * 0.6); }
    tell(tr("你勝了第 {0} 場！監場的讓你坐下喝口水，氣順了些。歇一會就上台，別走遠。", t.n + 1));
    return;
  }
  // the line dropped (a phone put away): that is no defeat, and the same bout waits a while
  if (!won && p.away) { d.until = g.time + DABI_REST * 20; return; }
  const wins = t.n + (won ? 1 : 0);
  d.round = -1; delete d.until;
  const got: string[] = [];
  if (wins) { const money = wins * wins * 800; m.money += money; got.push(formatMoney(money), pots(m, wins * 120), learnt(m, wins * 300)); }
  if (wins >= 3) got.push(give(p, ORE, wins === DABI.length ? 6 : wins - 2));
  if (wins === DABI.length) {
    d.won += 1;
    g.emit({ text: tr("【門派大比】{0}連勝五場，奪了這一屆的魁首！", p.name) });
    tell(tr("各派掌門紛紛站起來拱手。這是你第 {0} 次奪魁。得到{1}。", d.won, got.join(tr("、"))));
  } else tell(tr("這一屆你勝了 {0} 場。", wins) + (got.length ? tr("得到{0}。", got.join(tr("、"))) : "") + tr("過幾天還有下一屆。"));
}
