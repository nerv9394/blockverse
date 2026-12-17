// How long the 武者 ranks take by fighting alone: each hour the player kills what it beats (≥ 90%) and what still pays
// (exp ≤ 5 × theirs + 100), best experience first, each target no more often than it comes back, ~70 ticks of the
// player's time a kill (walk, fight, rest). 1800 ticks = one hour of play.
import { C } from "../dist/shared/content.js";
import { bout } from "./fights.mjs";
import { RANKS } from "../dist/shared/martial.js";

const PER_KILL = Number(process.argv[2] ?? 70);
const SKIP = new Set((process.argv[3] ?? "").split(","));
const targets = C.npcs.list().filter((n) => n.reward && n.reward.exp && !SKIP.has(n.name));
const winRate = new Map();
const win = (E, n) => {
  const key = n.id + ":" + Math.round(Math.log2(E + 1) * 4);
  if (!winRate.has(key)) { let w = 0, r = 0; for (let i = 0; i < 20; i++) { const o = bout(E, n); if (o.win) w++; r += o.r; } winRate.set(key, [w / 20, r / 20]); }
  return winRate.get(key);
};
let E = 0, hours = 0;
const marks = [];
const goals = [...RANKS.slice(1).map(([e, n]) => [e, n])];
while (E < 300000 && hours < 2000) {
  const opts = [];
  for (const n of targets) {
    if (E > (n.exp ?? 0) * 5 + 100) continue;
    const [w, rounds] = win(E, n);
    if (w < 0.9) continue;
    const hitExp = (n.exp ?? 0) * 3 + 30 >= E ? Math.round(rounds / 2) : 0;
    opts.push({ n, exp: n.reward.exp + hitExp, per: 1800 / Math.max(n.respawn ?? 600, PER_KILL) });
  }
  opts.sort((a, b) => b.exp - a.exp);
  let time = 1800, gain = 0;
  for (const o of opts) { const k = Math.min(o.per, time / PER_KILL); gain += k * o.exp; time -= k * PER_KILL; if (time <= 0) break; }
  if (gain <= 0) { marks.push(`stuck at ${E}: nothing beatable still pays`); break; }
  E += gain; hours += 1;
  while (goals.length && E >= goals[0][0]) { marks.push(`${goals[0][1]} (${goals[0][0]}) after ${hours} h; best now ${opts.slice(0, 3).map((o) => o.n.name).join("、")}`); goals.shift(); }
}
console.log(marks.join("\n"));
console.log("final", Math.round(E), "after", hours, "h");
