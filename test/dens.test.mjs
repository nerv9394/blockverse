import { test } from "node:test"; import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js"), { C } = await import("../dist/shared/content.js"), { DENS } = await import("../dist/shared/data/dens.js"), { DEN_REST, denAt } = await import("../dist/shared/rules/dens.js"), { regionOf } = await import("../dist/shared/land.js"), { isWalkable } = await import("../dist/shared/game.js");
const start = (seed) => { const g = new Game(seed); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "甲", race: "human", gender: "male", roll: 5, total: true }, 0); return { g, p: g.players.get("p"), tick: (n = 1) => { for (let i = 0; i < n; i++) g.apply({ type: "tick", player: "p" }, 0); } }; };
const find = (g, kind, from = 0) => { for (let r = from; r < 60; r++) for (let bx = -r; bx <= r; bx++) for (let by = -r; by <= r; by++) if (Math.max(Math.abs(bx), Math.abs(by)) === r) { const d = denAt(g, bx, by); if (d?.kind === kind) return d; } };
test("the open country has its beasts, everywhere and the same in the same world (owner 2026-12-27: 「狗出現的地方太少？其他也是」)", () => {
  for (const seed of ["a", "b", "c"]) {
    const { g } = start(seed), g2 = new Game(seed), by = {}; let dogs = 0;
    for (let bx = -75; bx < 45; bx += 1) for (let y = -32; y < 34; y += 1) { const d = denAt(g, bx, y); if (!d) continue; assert.deepEqual(denAt(g2, bx, y), d); const r = regionOf((bx + 0.5) * 8, (y + 0.5) * 8).id; (by[r] ??= new Set()).add(d.kind); if (d.kind === "yegou") dogs++; for (const s of d.spots) assert.ok(isWalkable(g.world.base(s.x, s.y)) && !g.world.isTown(s.x, s.y)); }
    for (const r of Object.keys(DENS)) assert.ok(by[r]?.size >= Math.min(3, DENS[r].length), `${seed}: ${r}`); assert.ok(dogs > 300, `${seed}: ${dogs} packs of dogs`);
    const s = g.world.places.spawnSpot(); let near = 0; for (let bx = -4; bx <= 4; bx++) for (let y = -4; y <= 4; y++) { const d = denAt(g, Math.floor(s.x / 8) + bx, Math.floor(s.y / 8) + y); if (d) { near++; assert.ok(["yegou", "xingxing", "lili-shou", "qiuyu", "changyou", "lushu"].includes(d.kind), "nothing strong by the first town"); } } assert.ok(near >= 12, `${seed}: ${near} near the first town`);
  }
});
test("they are there while one is near, one struck down leaves its place empty for a while, and the world stays small", () => {
  const { g, p, tick } = start("a"), few = g.npcs.size, den = find(g, "yegou", 1), at = den.spots[0]; p.x = at.x; p.y = at.y; tick(); const s = [...g.npcs.values()].find((n) => n.den && n.x === at.x && n.y === at.y); assert.ok(s && C.npcs.get(s.id).countsAs === "yegou" && !C.npcs.get(s.id).aggressive); assert.ok(g.npcs.size < few + 40);
  const again = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.ok(again.npcs.get(s.id)?.den === s.den, "kept in a save");
  p.martial.exp = 50; p.martial.quests = { done: {}, list: [{ id: C.quests.list().find((q) => q.goal.kill?.npc === "yegou").id, progress: 0 }] }; g.die(g.fighter(s.id), g.fighter("p")); assert.equal(p.martial.quests.list[0].progress, 1, "counts for the errand");
  const k = s.den; tick(2); assert.ok(![...g.npcs.values()].some((n) => n.den === k)); assert.ok(g.dens.get(k) > g.time); tick(DEN_REST + 5); assert.ok([...g.npcs.values()].some((n) => n.den === k), "back in time");
  const home = g.world.places.spawnSpot(); p.x = home.x; p.y = home.y + 300; p.x += 200; tick(); assert.ok(![...g.npcs.values()].some((n) => n.den === k)); assert.ok(g.npcs.size < few + 40);
});
test("one of them can be tamed like the one of the book", () => {
  const { g, p, tick } = start("a"), at = find(g, "lushu").spots[0]; p.x = at.x; p.y = at.y; tick(); const s = [...g.npcs.values()].find((n) => n.den && C.npcs.get(n.id).den === "lushu"); p.x = s.x; p.y = s.y; p.martial.exp = 90_000; p.inventory.shouliang = 60; s.m.qi.cur = 1; s.m.faint = 30;
  for (let i = 0; i < 50 && !p.martial.beasts; i++) g.apply({ type: "tame", player: "p", target: "鹿蜀" }, 0); assert.equal(p.martial.beasts?.[0].kind, "lushu");
});
