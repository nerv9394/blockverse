// What a recipe takes from the bag: where it asks for a hide, a better one will do as well, and the poorest that will do is taken first (owner 2026-12-27).
import { C } from "../content.js";

export const stands = (need: string, id: string): boolean => { if (need === id) return true; const a = C.items.get(need)?.hide, b = C.items.get(id)?.hide; return a !== undefined && b !== undefined && b >= a; };
/** How many there are that will do for it. */
export const haveFor = (bag: Record<string, number>, need: string): number => Object.keys(bag).reduce((n, id) => n + (bag[id]! > 0 && stands(need, id) ? bag[id]! : 0), 0);
/** What would be taken, or nothing if it does not suffice; `fine`: how much better the poorest hide is than was asked for. */
export function takeFor(bag: Record<string, number>, inputs: Record<string, number>): { take: Record<string, number>; fine: number } | undefined {
  const take: Record<string, number> = {}; let fine = 9, hides = false;
  for (const [need, n] of Object.entries(inputs)) {
    let left = n; const rank = (id: string): number => C.items.get(id)?.hide ?? 0;
    for (const id of Object.keys(bag).filter((x) => stands(need, x)).sort((a, b) => rank(a) - rank(b))) { const k = Math.min(left, (bag[id] ?? 0) - (take[id] ?? 0)); if (k <= 0) continue; take[id] = (take[id] ?? 0) + k; left -= k; if (C.items.get(need)?.hide !== undefined) { hides = true; fine = Math.min(fine, rank(id) - rank(need)); } if (!left) break; }
    if (left) return undefined;
  }
  return { take, fine: hides ? fine : 0 };
}
