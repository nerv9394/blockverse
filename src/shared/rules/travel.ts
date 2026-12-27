// 坐轎 / 騎馬 (owner 2026-12-15: a shortcut to other towns, paid, at different prices, with a cost): a 車馬行 (`NpcDef.travel`)
// hires out a sedan chair or a horse to any other 車馬行 you have stood at (`Martial.stations`). The price goes by the
// distance. A 轎 is dear and slow but easy; a horse is cheap and quick but shakes 氣 and 精 out of you on the way. Either way
// you are on the road for heartbeats (`Martial.journey`) and can do nothing else; halt gets you off where you started, the
// fare spent. Nobody hires to someone leading troops or in a fight.
import { C } from "../content.js";
import type { Action, Game, NpcState as Npc, Player, Result } from "../game.js";
import { own } from "../game.js";
import { t as tr } from "../i18n.js";

export interface TravelMode { name: string; perCell: number; speed: number; qi: number; jing: number }
/** 文 a cell of road, cells a heartbeat, and the share of the road's cells a ride shakes out of 氣 and 精 (paid on arrival:
 *  so many cells for one point; 0 = none). Cheaper and quicker by the cell since the country grew (generation 54). */
export const TRAVEL: Record<"jiao" | "ma", TravelMode> = {
  jiao: { name: "坐轎", perCell: 2, speed: 9, qi: 0, jing: 0 },
  ma: { name: "騎馬", perCell: 1, speed: 24, qi: 10, jing: 20 },
};

/** The 車馬行 in the player's room, if any. */
export function stationHere(g: Game, p: Player): Npc | undefined {
  const room = g.world.placeAt(p.x, p.y)?.room;
  return [...g.npcs.values()].find((n) => C.npcs.get(n.id)?.travel && !n.dead
    && ((n.x === p.x && n.y === p.y) || (!!room && g.world.placeAt(n.x, n.y)?.room === room)));
}

/** Where a station is: the place it stands in. */
export function stationName(g: Game, n: Npc): string {
  const at = g.world.placeAt(n.x, n.y);
  return at?.place || C.npcs.get(n.id)!.name;
}

/** The road between two stations: cells, fare and heartbeats for a mode. */
export function quote(from: Npc, to: Npc, how: "jiao" | "ma"): { cells: number; price: number; ticks: number } {
  const cells = Math.abs(from.x - to.x) + Math.abs(from.y - to.y);
  const t = TRAVEL[how];
  return { cells, price: Math.max(50, cells * t.perCell), ticks: Math.max(2, Math.ceil(cells / t.speed)) };
}

/** The other stations this player may hire a ride to, here and now. */
export function destinations(g: Game, p: Player): Npc[] {
  const here = stationHere(g, p);
  return (p.martial?.stations ?? []).map((id) => g.npcs.get(id)).filter((n): n is Npc => !!n && n !== here && !n.dead);
}

/** Standing at a station remembers it. */
export function noteStation(g: Game, p: Player): void {
  const m = p.martial;
  const n = m && stationHere(g, p);
  if (n && !(m.stations ??= []).includes(n.id)) m.stations.push(n.id);
}

export function travelRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "travel") return undefined;
  const m = p.martial!;
  const t = own(TRAVEL, a.how);
  if (!t) return { ok: false };
  const from = stationHere(g, p);
  if (!from) return { ok: false, message: tr("這裡沒有車馬行，僱不到{0}。", a.how === "jiao" ? tr("轎子") : tr("馬")) };
  const host = C.npcs.get(from.id)!.name;
  if (m.fight) return { ok: false, message: tr("正在打鬥，誰肯載你！") };
  if (m.army?.men) return { ok: false, message: tr("{0}搖頭：「您帶著兵馬，小號可載不了。」", host) };
  const list = destinations(g, p);
  if (!a.to) return { ok: false, message: list.length ? tr("要去哪裡？{0}", list.map((n) => stationName(g, n)).join("、")) : tr("{0}道：「別處的車馬行您都還沒去過，小號不認得路。」", host) };
  const want = a.to.trim();
  const to = list.find((n) => stationName(g, n) === want || C.npcs.get(n.id)!.name === want)
    ?? list.find((n) => stationName(g, n).includes(want) || want.includes(stationName(g, n)));
  if (!to) return { ok: false, message: tr("{0}道：「{1}？小號沒去過那裡的車馬行，不認得路。」", host, want) };
  const q = quote(from, to, a.how), own1 = a.how === "ma" && !!m.ride; if (own1) q.price = 0;
  if (m.money < q.price) return { ok: false, message: tr("{0}道：「到{1}，{2}要 {3} 文。」你的錢不夠。", host, stationName(g, to), tr(t.name), q.price) };
  if (t.qi && m.qi.cur <= Math.floor(q.cells / t.qi) + 10) return { ok: false, message: tr("騎這麼遠要很多氣力，你現在撐不住。先歇一歇，或者坐轎吧。") };
  m.money -= q.price;
  m.journey = { to: to.id, how: a.how, left: q.ticks, cells: q.cells };
  delete m.busy;
  g.room(p, a.how === "jiao" ? tr("{0}坐上一頂轎子，轎夫吆喝一聲，抬著走了。", p.name) : tr("{0}翻身上馬，一抖韁繩，絕塵而去。", p.name));
  if (own1) return { ok: true, message: tr("你騎著自己的{0}往{1}去，{2}看了一眼，沒有收錢。（halt 可以停下）", C.npcs.get(m.ride!)!.name, stationName(g, to), host) };
  return { ok: true, message: a.how === "jiao"
    ? tr("你付了 {0} 文，坐上轎子往{1}去。轎子一顛一顛的，要走好一陣子。（halt 可以下轎）", q.price, stationName(g, to))
    : tr("你付了 {0} 文，騎上一匹快馬往{1}去。馬跑得快，可是顛得你骨頭都要散了。（halt 可以下馬）", q.price, stationName(g, to)) };
}

/** A heartbeat on the road. */
export function journeyTick(g: Game, p: Player): void {
  const m = p.martial!, j = m.journey!;
  if (m.fight || m.faint) { delete m.journey; g.emit({ to: p.id, text: tr("半路出了事，你只好下來。") }); return; }
  const t = TRAVEL[j.how];
  if (--j.left > 0) return;
  // the ride's toll, all at once: legs like jelly
  if (t.qi) m.qi.cur = Math.max(1, m.qi.cur - Math.floor((j.cells ?? 0) / t.qi));
  if (t.jing) m.jing.cur = Math.max(1, m.jing.cur - Math.floor((j.cells ?? 0) / t.jing));
  delete m.journey;
  const to = g.npcs.get(j.to);
  if (!to) { g.emit({ to: p.id, text: tr("路斷了，你又回到了原地。") }); return; }
  g.room(p, tr("{0}{1}走了。", p.name, j.how === "jiao" ? tr("的轎子") : tr("騎的馬")));
  p.x = to.x; p.y = to.y;
  g.room(p, j.how === "jiao" ? tr("一頂轎子停了下來，{0}掀開簾子走了出來。", p.name) : tr("一匹快馬奔到，{0}跳下馬來。", p.name));
  g.emit({ to: p.id, text: j.how === "jiao" ? tr("轎子停了，你到了{0}。", stationName(g, to)) : tr("你到了{0}，跳下馬來，兩腿發軟。", stationName(g, to)) });
  g.visited(p);
}
