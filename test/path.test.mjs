import { test } from "node:test"; import assert from "node:assert/strict";
const { LOOK_MAX, findWay, nextStep } = await import("../dist/client/path.js"), { Game, isWalkable } = await import("../dist/shared/game.js");
const D = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }, walk = (way, x, y, tx, ty, open) => { let n = 0; while ((x !== tx || y !== ty) && n < 5000) { const [a, b] = D[nextStep(way, x, y)]; x += a; y += b; n++; assert.ok(open(x, y)); } return n; };
test("the way is found once, short, round what is in it, and quickly even across half the land (owner 2026-12-27: 「自動行走會 hang」)", () => {
  const plain = { open: () => true, land: (x, y) => [x, y], near: () => true, plain: true }; assert.equal(walk(findWay(0, 0, 7, -5, plain), 0, 0, 7, -5, plain.open), 12);
  const wall = { ...plain, open: (x, y) => !(x === 3 && y > -20 && y < 4) }; assert.equal(walk(findWay(0, 0, 6, 0, wall), 0, 0, 6, 0, wall.open), 14);
  assert.equal(findWay(0, 0, 9, 9, { ...plain, near: (x, y) => Math.abs(x) < 9 && Math.abs(y) < 5 }), undefined); assert.equal(findWay(2, 2, 2, 2, plain), undefined);
  const door = { ...plain, plain: false, open: (x) => x < 5 || x > 100, land: (x, y) => (x === 4 && y === 0 ? [101, 0] : [x, y]), near: (x) => x > -8 && x < 112 && true }; assert.ok(nextStep(findWay(0, 0, 103, 0, { ...door, near: (x, y) => Math.abs(x) < 120 && Math.abs(y) < 9 }), 0, 0));
  const g = new Game("path"), s = g.world.places.spawnSpot(), open = (x, y) => isWalkable(g.world.get(x, y)); let worst = 0, sum = 0, found = 0;
  for (const p of ["ls_beach", "jy_ridge", "zhj_taoyuan", "la_gate_yj", "dh_shore", "lyn_duanmen", "xk_jetty"]) { const to = g.world.places.findRoom(p); if (!to || !open(to.x, to.y)) continue; const span = Math.max(Math.abs(to.x - s.x), Math.abs(to.y - s.y)) + 8, t = performance.now(), way = findWay(s.x, s.y, to.x, to.y, { ...plain, open, near: (x, y) => Math.abs(x - s.x) <= span && Math.abs(y - s.y) <= span }), d = performance.now() - t; worst = Math.max(worst, d); sum += d; if (way) { found++; assert.ok(walk(way, s.x, s.y, to.x, to.y, open) < 4 * span); } }
  console.log("found", found, "worst ms", Math.round(worst), "sum", Math.round(sum)); assert.ok(found >= 5, `${found}`); assert.ok(LOOK_MAX <= 100_000);
});
