// The way there. It was sought anew, over the whole square between, before every step: on a long road that was seconds of work each time, and the page stood still
// (owner 2026-12-27: 「自動行走會 hang」). Now it is found once, with the goal in view, and followed; it is sought again only when something has come in between.
export type Dir4 = "n" | "s" | "e" | "w";
const STEPS: [Dir4, number, number][] = [["n", 0, -1], ["s", 0, 1], ["e", 1, 0], ["w", -1, 0]];
export interface Ground {
  open: (x: number, y: number) => boolean;
  /** Where a step on this cell lands (a door leads elsewhere). */
  land: (x: number, y: number) => [number, number];
  /** Within the country one is willing to look at. */
  near: (x: number, y: number) => boolean;
  /** Start and goal lie on one map, so that how far it still is can guide the search. */
  plain: boolean;
}
/** No more cells than this are looked at for one way. */
export const LOOK_MAX = 90_000;
const code = (x: number, y: number): number => (x + 50_000) * 200_000 + y + 50_000;
/** From every cell of the way the step to take next; undefined: there is none (or it is too far to see). */
export function findWay(fx: number, fy: number, tx: number, ty: number, g: Ground): Map<number, Dir4> | undefined {
  if (fx === tx && fy === ty) return undefined;
  const from = new Map<number, [number, Dir4]>(), done = new Set<number>(), cost = new Map<number, number>([[code(fx, fy), 0]]), far = (x: number, y: number): number => (g.plain ? Math.abs(x - tx) + Math.abs(y - ty) : 0);
  // cells by how long the way over them must be at least: every step costs one, so buckets do for a heap. In one bucket the last found goes first: that one is nearest the goal.
  const buckets: number[][] = []; let at = far(fx, fy); buckets[at] = [fx, fy]; let looked = 0;
  for (; at < buckets.length && looked < LOOK_MAX; at++) {
    const b = buckets[at]; if (!b) continue;
    while (b.length && looked < LOOK_MAX) {
      const y = b.pop()!, x = b.pop()!, c = code(x, y); if (done.has(c)) continue; done.add(c); looked++;
      if (x === tx && y === ty) { const way = new Map<number, Dir4>(); for (let k = c; from.has(k); ) { const [p, d] = from.get(k)!; way.set(p, d); k = p; } return way; }
      const n = cost.get(c)! + 1;
      for (const [d, dx, dy] of STEPS) {
        const sx = x + dx, sy = y + dy, goal = sx === tx && sy === ty; if (!goal && !g.open(sx, sy)) continue;
        const [nx, ny] = goal ? [tx, ty] : g.land(sx, sy); if (!goal && !g.near(nx, ny)) continue;
        const k = code(nx, ny); if (done.has(k) || (cost.get(k) ?? Infinity) <= n) continue; cost.set(k, n); from.set(k, [c, d]); const f = Math.max(at, n + far(nx, ny)); (buckets[f] ??= []).push(nx, ny);
      }
    }
  }
  return undefined;
}
export const nextStep = (way: Map<number, Dir4>, x: number, y: number): Dir4 | undefined => way.get(code(x, y));
