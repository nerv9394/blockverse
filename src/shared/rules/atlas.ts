// 江湖全圖 (owner 2026-12-25: 「全地圖要任務得到，否則要自己開地圖。但某神秘地區還是要不詳盡」): the ground one has walked opens by itself; the whole map is a copy made
// by 畫地圖的老人 (`reward.atlas`); a few places lie in cloud on every map, and what he has not drawn yet is blank on his (`PlaceDef.misty`, `blank`).
import { C } from "../content.js";
import type { Game, Player } from "../game.js";
import type { Martial } from "../martial.js";
import { hash2, seedFromText } from "../noise.js";
import { inPocket } from "../places.js";
import { actives, closerOf, type QuestDef } from "../quests.js";
import { roadsOf } from "./roads.js";
import { t as tr } from "../i18n.js";

/** Walked ground is kept in squares of so many cells a side. */
export const TROD = 10;
const HALF = 5000;
export const trodKey = (x: number, y: number): number => (Math.floor(x / TROD) + HALF) * HALF * 2 + Math.floor(y / TROD) + HALF;
export const trodSpot = (k: number): { x: number; y: number } => ({ x: (Math.floor(k / (HALF * 2)) - HALF) * TROD, y: (k % (HALF * 2) - HALF) * TROD });
/** p stands somewhere: that ground is known from now on. */
export function tread(g: Game, p: Player): void {
  if (!p.martial || inPocket(p.y)) return;
  const k = trodKey(p.x, p.y), t = (p.martial.trod ??= []);
  // (the last ones first: one mostly walks where one has just been)
  if (t.lastIndexOf(k) < 0) t.push(k);
}
const near = (t: number[] | undefined, x: number, y: number): boolean => !!t && [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => t.includes(trodKey(x + i * TROD, y + j * TROD))));

export interface Mark { id: string; place: string; x: number; y: number; kind: "place" | "misty" | "blank"; been: boolean; size: number; stories: number; done: number }
/** How far off the middle of a cloud may be from what it hides. */
export const DRIFT = 16;
/** What the map in p's hand shows. */
export function atlasOf(g: Game, p: Player): Mark[] {
  const m = p.martial, whole = !!m?.atlas, told = new Map(roadsOf(g, p).map((r) => [r.place, r])), done = m?.quests?.done ?? {}, seed = g.world.seed, out: Mark[] = [];
  for (const w of g.world.places.where()) {
    const def = C.places.get(w.id);
    if (!def || def.inside) continue;
    const r = told.get(w.name), been = !!r?.been || !!m?.roads?.includes(w.name), rows = def.rows;
    const base = { id: w.id, place: w.name, been, size: rows.length * rows[0].length, stories: r?.stories ?? 0, done: r?.done ?? 0 };
    if (def.misty) {
      if (!whole && !been) continue;
      const h = seedFromText(w.id), off = (n: number) => Math.round((hash2(seed ^ h, n, 3, 17) - 0.5) * 2 * DRIFT);
      out.push({ ...base, kind: "misty", x: w.x + off(1), y: w.y + off(2) });
    } else if (been || near(m?.trod, w.x, w.y)) out.push({ ...base, kind: "place", x: w.x, y: w.y });
    else if (whole && def.blank && !done[def.blank.quest]) { if (!def.blank.hidden) out.push({ ...base, kind: "blank", x: w.x, y: w.y }); }
    else if (whole) out.push({ ...base, kind: "place", x: w.x, y: w.y });
  }
  return out;
}

export interface Goal { quest: string; name: string; x: number; y: number; ready: boolean }
/** Where the errands in hand lead, as far as p has been told or has seen for himself: a 迷題 keeps its secret, and a foe is only marked on ground one knows. */
export function goalsOf(g: Game, p: Player): Goal[] {
  const out: Goal[] = [], m: Martial | undefined = p.martial, inside = inPocket(p.y);
  const add = (q: QuestDef, name: string, at: { x: number; y: number } | null | undefined, ready = false) => {
    if (!at) return;
    const to = inside && inPocket(at.y) && Math.abs(at.x - p.x) < 40 ? at : g.world.places.outside(at.x, at.y);
    if (inPocket(to.y) === inside) out.push({ quest: q.id, name, x: to.x, y: to.y, ready });
  };
  const live = (id: string) => { const all = [...g.npcs.values()].filter((n) => !n.dead && (n.id === id || C.npcs.get(n.id)?.countsAs === id)); return all.sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - Math.abs(b.x - p.x) - Math.abs(b.y - p.y))[0]; };
  for (const act of actives(m?.quests)) {
    const q = C.quests.get(act.id);
    if (!q) continue;
    const goal = q.goal;
    if (g.questReady(p, act)) { const n = live(closerOf(q)); add(q, C.npcs.get(closerOf(q))?.name ?? "", n, true); continue; }
    if ("visit" in goal) add(q, goal.visit.name, g.world.places.findRoom(goal.visit.room));
    else if ("siege" in goal) add(q, goal.siege.name, g.world.places.findRoom(goal.siege.room));
    else if ("tale" in goal) { const st = goal.tale.stages[act.stage ?? 0], at = st?.room ? g.world.places.findRoom(st.room) : null; add(q, q.name, at); }
    else if ("kill" in goal) { const n = live(goal.kill.npc); if (n && near(m?.trod, n.x, n.y)) add(q, C.npcs.get(goal.kill.npc)?.name ?? "", n); }
  }
  return out;
}

/** 座標 (owner 2026-12-22: 「給坐標比帶路好」): where a cell is from 青石鎮's square, as 東 12・北 5; an interior counts at its door. */
export function coordsOf(g: Game, x: number, y: number): string {
  const o = g.world.places.spawnSpot() ?? { x: 0, y: 0 }, a = g.world.places.outside(x, y), dx = a.x - o.x, dy = o.y - a.y;
  const parts = [dx > 0 ? tr("東 {0}", dx) : dx < 0 ? tr("西 {0}", -dx) : "", dy > 0 ? tr("北 {0}", dy) : dy < 0 ? tr("南 {0}", -dy) : ""].filter(Boolean);
  return parts.length ? parts.join(tr("・")) : tr("原點");
}
