// 遊歷 (owner 2026-12-24: 「後期希望玩家去探索遊戲，練功其次，所以劇情好重要」): a place one sets foot in for the first time is worth something, the more the
// farther it lies and the more one has seen already; and the road book says what is left of it to hear.
import { C } from "../content.js";
import type { Game, Player } from "../game.js";
import { earnQuiet } from "../martial.js";
import { potCap } from "../combat.js";
import type { QuestDef } from "../quests.js";
import { t as tr } from "../i18n.js";

/** Share of one's own 經驗 a new place far away is worth, and the most and least of it. */
export const ROAD_SHARE = 0.01, ROAD_MOST = 3_000, ROAD_LEAST = 40;
export function roadWorth(exp: number, far: number): number {
  return Math.max(ROAD_LEAST, Math.min(ROAD_MOST, Math.round(exp * ROAD_SHARE * (0.5 + Math.min(1, far / 300)))));
}
const apart = (g: Game, x: number, y: number): number => { const a = g.world.places.outside(x, y), o = g.world.places.spawnSpot() ?? { x: 0, y: 0 }; return Math.abs(a.x - o.x) + Math.abs(a.y - o.y); };

/** p stands somewhere: is it a place he has never been to? */
export function newRoad(g: Game, p: Player): void {
  const m = p.martial, place = m && g.world.placeAt(p.x, p.y)?.place;
  if (!m || !place || m.roads?.includes(place)) return;
  (m.roads ??= []).push(place);
  const d = apart(g, p.x, p.y);
  if (d < 12) return; // the town one wakes in
  const n = roadWorth(m.exp, d), { now, later } = earnQuiet(m, n), pot = Math.min(potCap(m) - m.pot, Math.floor(n / 2));
  if (pot > 0) m.pot += pot;
  g.emit({ to: p.id, text: tr("（遊歷：你把{0}記進了遊歷錄。經驗 +{1}，潛能 +{2}）", tr(place), now + later, Math.max(0, pot)), scene: true });
}

export interface Road { place: string; x: number; y: number; d: number; been: boolean; stories: number; done: number }
/** Every place of this world, nearest to the town first, with how many of its people's stories one may hear and has. */
export function roadsOf(g: Game, p: Player): Road[] {
  const here = g.world.placeAt(p.x, p.y)?.place, been = new Set([...(p.martial?.roads ?? []), ...(here ? [here] : [])]), done = p.martial?.quests?.done ?? {}, failed = new Set(p.martial?.quests?.failed ?? []), by = new Map<string, Road>();
  for (const l of g.world.places.landmarks(p)) {
    const d = apart(g, l.x, l.y), r = by.get(l.place);
    if (!r) by.set(l.place, { place: l.place, x: l.x, y: l.y, d, been: been.has(l.place), stories: 0, done: 0 });
    else if (d < r.d) { r.d = d; r.x = l.x; r.y = l.y; }
  }
  const told = (q: QuestDef) => !q.repeat && q.guide === undefined && !failed.has(q.id) && (!q.race || q.race.includes(p.character?.race ?? ""));
  for (const q of C.quests.list()) {
    const s = told(q) ? g.npcs.get(q.giver) : undefined, r = s && by.get(g.world.placeAt(s.x, s.y)?.place ?? "");
    if (r) { r.stories++; if (done[q.id]) r.done++; }
  }
  return [...by.values()].sort((a, b) => a.d - b.d);
}
/** The nearest places one has not been to, from where one stands. */
export function nextRoads(g: Game, p: Player, count = 3, all: Road[] = roadsOf(g, p)): Road[] {
  const o = g.world.places.outside(p.x, p.y), away = (r: Road) => { const a = g.world.places.outside(r.x, r.y); return Math.abs(a.x - o.x) + Math.abs(a.y - o.y); };
  return all.filter((r) => !r.been).sort((a, b) => away(a) - away(b)).slice(0, count);
}
