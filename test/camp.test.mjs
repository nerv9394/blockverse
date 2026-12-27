import { test } from "node:test"; import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js"), { C } = await import("../dist/shared/content.js"), { fireAt, fireGround, FIRE_TICKS } = await import("../dist/shared/rules/camp.js");
test("a bedroll and a fire: one sleeps out in the open country (owner 2026-12-27: 「合成可合睡袋，在野外可以睡覺，但要生火」)", () => {
  let g = new Game("camp"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "甲", race: "human", gender: "male", roll: 5, total: true }, 0); let p = g.players.get("p"); const m = p.martial, go = (a) => g.apply({ player: "p", ...a }, 0), tick = (n) => { for (let i = 0; i < n; i++) g.apply({ type: "tick", player: "p" }, 0); };
  for (let r = 1; r < 400; r++) if (!g.world.isTown(p.x + r, p.y) && fireGround(g, p.x + r, p.y) && !g.npcsAt(p.x + r, p.y).length) { p.x += r; break; }
  m.jing.cur = 1; p.inventory = { jingpi: 1, goupi: 1, wood: 5 };
  assert.match(go({ type: "sleep" }).message, /睡袋.*火/); assert.ok(go({ type: "craft", recipe: "shuidai" }).ok); assert.equal(p.inventory.shuidai, 1); assert.match(go({ type: "sleep" }).message, /先點起營火/);
  assert.match(go({ type: "campfire" }).message, /先合成/, "「火要製營火」"); assert.ok(go({ type: "craft", recipe: "yinghuo" }).ok); assert.ok(go({ type: "campfire" }).ok); assert.equal(p.inventory.wood, 3); assert.ok(!p.inventory.yinghuo); const left = fireAt(g, p.x, p.y); assert.ok(left >= FIRE_TICKS / 2);
  g = Game.load(JSON.parse(JSON.stringify(g.save()))); p = g.players.get("p"); assert.equal(fireAt(g, p.x, p.y), left, "it burns on in a saved world");
  assert.ok(go({ type: "sleep" }).ok); assert.equal(p.martial.busy.kind, "sleep"); tick(9); assert.ok(!p.martial.busy); assert.ok(p.martial.jing.cur >= p.martial.jing.eff - 1); assert.equal(p.inventory.shuidai, 1, "not used up");
  tick(left); assert.equal(fireAt(g, p.x, p.y), 0); assert.equal(g.fires.size, 0); p.martial.jing.cur = 1; assert.ok(!go({ type: "sleep" }).ok, "not without a fire");
});
test("no fire on a paved street, and beasts do not spring at one beside a fire", () => {
  const g = new Game("camp"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "甲", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); p.inventory.yinghuo = 9;
  if (!fireGround(g, p.x, p.y)) assert.ok(!g.apply({ type: "campfire", player: "p" }, 0).ok); else assert.fail("one begins in town");
  const beast = [...g.npcs.values()].find((s) => { const d = C.npcs.get(s.id); return d?.aggressive && d.beast && !g.world.isTown(s.x, s.y) && fireGround(g, s.x, s.y); }); const at = { x: beast.x, y: beast.y };
  const stand = (fire) => { let bitten = 0; for (let i = 0; i < 30; i++) { p.x = beast.x; p.y = beast.y; if (fire) g.fires.set(`${p.x},${p.y}`, g.time + 5); p.martial.qi.cur = p.martial.qi.max; g.apply({ type: "tick", player: "p" }, 0); if (p.martial.fight?.target === beast.id) { bitten++; break; } } return bitten; };
  assert.equal(stand(true), 0); g.fires.clear(); assert.equal(stand(false), 1, JSON.stringify(at));
});
