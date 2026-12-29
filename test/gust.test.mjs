// 黃風嶺的大風 (rules/gust.ts): a sign first, pushed back in the open, safe behind a rock or standing still, and what it uncovers.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { GUSTS } from "../dist/shared/data/gusts.js";
import { bared, blowsHere, downwind, holdChance, phaseOf, sheltered, skySeen, springOf, turnOf } from "../dist/shared/rules/gust.js";
import { growsWhere } from "../dist/shared/rules/forage.js";

const d = GUSTS[0], begin = (seed = "gust") => { const g = new Game(seed); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿風", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); return { g, p, m: p.martial, act: (a) => g.apply({ player: "p", ...a }, 0), from: springOf(g.world, d) }; };
const until = (g, ph) => { while (phaseOf(d, g.time) !== ph) g.time++; };
/** The road up to the ridge: open ground straight below the cave's side. */
const open = (g, from, ok = () => true) => { for (let r = 6; r <= d.far - 2; r++) for (let i = 3 - r; i <= r - 3; i++) for (const [x, y] of [[from.x + i, from.y + r], [from.x - r, from.y + i]]) { const [dx, dy] = downwind(from, x, y), free = (n) => { const t = C.tiles.get(g.world.get(x + dx * n, y + dy * n)); return t?.walkable && !g.world.placeAt(x + dx * n, y + dy * n)?.to; }; if ([-2, -1, 0, 1, 2, 3].every(free) && ok(x, y)) return { x, y, dx, dy }; } };
const KEY = (dx, dy) => (dy ? (dy > 0 ? "s" : "n") : dx > 0 ? "e" : "w");

test("a step against it is lost, one with it goes farther; standing still or behind a rock it does nothing", () => {
  for (const seed of ["gust", "hello", "fangcun"]) {
    const { g, p, m, act, from } = begin(seed), s = open(g, from); assert.ok(s, seed); m.skills.force = { lv: 0, xp: 0 }; let back = 0, on = 0, n = 0;
    for (let k = 0; k < 40; k++) { g.time += turnOf(d); until(g, "blow"); assert.ok(blowsHere(g, s.x, s.y)); p.x = s.x; p.y = s.y; assert.ok(act({ type: "move", dir: KEY(-s.dx, -s.dy) }).ok); const far = (p.x - s.x) * s.dx + (p.y - s.y) * s.dy; if (far > 0) back++; p.x = s.x; p.y = s.y; act({ type: "move", dir: KEY(s.dx, s.dy) }); if ((p.x - s.x) * s.dx + (p.y - s.y) * s.dy > 1) on++; n++; }
    assert.ok(back > n * 0.7 && on > n * 0.7, `${seed} ${back} ${on}`);
    until(g, "blow"); p.x = s.x; p.y = s.y; act({ type: "tick" }); assert.deepEqual([p.x, p.y], [s.x, s.y], "it moves nobody who stands");
    // a stone set down upwind of where one steps to
    const X = s.x + s.dy, Y = s.y + s.dx, side = C.tiles.get(g.world.get(X, Y)); if (side?.walkable) { until(g, "blow"); const [dx, dy] = downwind(from, X, Y); g.world.set(X - dx, Y - dy, "stone"); assert.ok(sheltered(g, X, Y)); p.x = s.x; p.y = s.y; act({ type: "move", dir: KEY(s.dy, s.dx) }); assert.deepEqual([p.x, p.y], [X, Y], "behind a stone"); }
  }
});
test("the calm lets one through, the pendant holds, and 內功 helps", () => {
  const { g, p, m, act, from } = begin(), s = open(g, from); until(g, "calm"); p.x = s.x; p.y = s.y; act({ type: "move", dir: KEY(-s.dx, -s.dy) }); assert.deepEqual([p.x, p.y], [s.x - s.dx, s.y - s.dy]);
  m.skills.force = { lv: 0, xp: 0 }; const a = holdChance(p); m.skills.force = { lv: 200, xp: 0 }; assert.ok(holdChance(p) > a && holdChance(p) < 1);
  p.inventory.fengshizhui = 1; assert.ok(act({ type: "wear", item: "fengshizhui" }).ok); assert.equal(holdChance(p), 1);
  until(g, "blow"); p.x = s.x; p.y = s.y; act({ type: "move", dir: KEY(-s.dx, -s.dy) }); assert.deepEqual([p.x, p.y], [s.x - s.dx, s.y - s.dy]);
  assert.equal(skySeen(g, s.x, s.y).name, "黃風"); assert.notEqual(skySeen(g, 0, 0).name, "黃風"); assert.equal(blowsHere(g, from.x, from.y), 0, "in the cave there is none");
});
test("told before, while and after; the sand uncovers things until the next", () => {
  const { g, p, m, act, from } = begin(), s = open(g, from); g.time = turnOf(d) * 4; p.x = s.x; p.y = s.y; const told = [];
  for (let i = 0; i < turnOf(d); i++) { p.x = s.x; p.y = s.y; told.push(...(act({ type: "tick" }).events ?? []).map((e) => e.text)); }
  for (const t of [d.coming, d.blows, d.over]) assert.equal(told.filter((x) => x === t).length, 1, t);
  let turns = 0, all = 0, rare = 0; for (let k = 5; k < 105; k++) { g.time = k * turnOf(d); let n = 0; for (let y = from.y - d.strew; y <= from.y + d.strew; y++) for (let x = from.x - d.strew; x <= from.x + d.strew; x++) { const b = bared(g, x, y); if (b) { n++; all++; if (b.item === d.finds[1]) rare++; if (n === 1 && turns === 0) { p.x = x; p.y = y; const r = act({ type: "search" }); assert.ok(r.ok, r.message); assert.equal(p.inventory[b.item], 1); assert.ok(!act({ type: "search" }).message?.includes(C.items.get(b.item).name)); } } } if (n) turns++; }
  assert.ok(turns > 90 && all > 120, `${turns} ${all}`); assert.ok(rare / all > 0.15 && rare / all < 0.45); for (const id of d.finds) assert.equal(growsWhere(id).when, "gust");
  assert.ok(m.wild.length);
});
