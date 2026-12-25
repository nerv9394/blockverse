// The country (world generation 54): land.ts, data/sites.ts, data/towns.ts, data/wilds.ts, and old worlds moving up to it.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { World, WILD_BLOCK, CURRENT_GEN } from "../dist/shared/world.js";
import { regionOf } from "../dist/shared/land.js";
import { SITES } from "../dist/shared/data/sites.js";
import { WILDS } from "../dist/shared/data/wilds.js";

const SEEDS = ["hello", "fangcun", "country"];
test("every place has a site and stands near it, and none is missing", () => {
  const ids = new Set(C.places.list().map((p) => p.id));
  for (const id of Object.keys(SITES)) assert.ok(ids.has(id), id);
  for (const s of SEEDS) {
    const w = new World(s, 54), at = new Map(w.places.where().map((p) => [p.id, p]));
    let far = 0; for (const [id, [x, y]] of Object.entries(SITES)) { const p = at.get(id); assert.ok(p, `${id} in ${s}`); if (Math.max(Math.abs(p.x - x), Math.abs(p.y - y)) > 30) far++; }
    assert.ok(far <= 6, `${far} places far from their site in ${s}`);
    // 長安 west of 洛陽 west of 東京; 江南 south, the north north
    assert.ok(at.get("changan").x < at.get("luoyang").x && at.get("luoyang").x < at.get("bianjing-46").x);
  }
});
test("towns by rank: the three capitals are the largest, a county is small", () => {
  const size = (id) => { const r = C.places.get(id).rows; return r.length * r[0].length; };
  for (const id of ["changan", "luoyang", "bianjing-46"]) assert.ok(size(id) >= 900, id);
  assert.ok(size("qingping") < 200); assert.ok(size("xudu") > size("qingping") && size("xudu") < size("changan"));
});
test("the open country has all its grounds, and small sights that are nobody's", () => {
  const w = new World("hello", 54), seen = new Set(), sights = new Set();
  for (let x = -520; x < 320; x += 3) for (let y = -230; y < 330; y += 3) seen.add(w.base(x, y));
  for (const t of ["water", "sand", "tree", "stone", "desert", "snow", "paddy", "field", "bamboo", "reed"]) assert.ok(seen.has(t), t);
  for (let x = -520; x < 320; x++) for (let y = -230; y < 330; y++) { const c = w.wildAt(x, y); if (c) { sights.add(c.room.split("-")[1]); if (sights.size === WILDS.length) x = 999; } if (x === 999) break; }
  assert.equal(sights.size, WILDS.length); assert.ok(WILD_BLOCK > 12);
  assert.equal(regionOf(-450, 0).id, "xiyu"); assert.equal(new World("hello", 53).wildAt(0, 0), null);
});
test("蓬萊 is an island: no way on foot", () => {
  for (const s of SEEDS) {
    const g = new Game(s, 54), w = g.world, at = w.places.findRoom("dh_penglai"), seen = new Set([`${at.x},${at.y}`]), todo = [at];
    while (todo.length && seen.size < 200) { const p = todo.pop(); for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const q = { x: p.x + dx, y: p.y + dy }, k = `${q.x},${q.y}`; if (!seen.has(k) && C.tiles.get(w.get(q.x, q.y)).walkable) { seen.add(k); todo.push(q); } } }
    assert.ok(seen.size < 10, s);
  }
});
test("a world of generation 53 moves up: the person keeps everything, and wakes in the first town", () => {
  const g = new Game("mover"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿搬", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), q = C.quests.list().find((x) => x.repeat).id;
  p.martial.exp = 54321; p.martial.skills.unarmed = { lv: 60, pts: 1 }; p.inventory.tiejian = 1; p.martial.quests = { list: [{ id: q, progress: 1 }], done: { "dt-0": 1 } }; p.martial.atlas = true; p.martial.trod = [1, 2]; p.x = 333; p.y = -71;
  const save = JSON.parse(JSON.stringify(g.save())); save.gen = 53;
  const u = Game.upgrade(save), r = u.players.get("p"), home = u.world.places.spawnSpot();
  assert.equal(u.world.gen, CURRENT_GEN); assert.deepEqual([r.x, r.y], [home.x, home.y]);
  assert.equal(r.martial.exp, 54321); assert.equal(r.martial.skills.unarmed.lv, 60); assert.equal(r.inventory.tiejian, 1);
  assert.equal(r.martial.quests.list[0].id, q); assert.equal(r.martial.quests.done["dt-0"], 1); assert.equal(r.martial.atlas, true); assert.ok(!r.martial.trod);
  assert.ok(u.apply({ type: "move", player: "p", dir: "n" }, 0) );
});
test("iron within a short walk of the first town, in every world", () => {
  for (let i = 0; i < 16; i++) {
    const w = new World(`iron${i}`), o = w.places.spawnSpot(), seen = new Set([`${o.x},${o.y}`]); let edge = [o], at = -1;
    for (let d = 1; d < 45 && at < 0; d++) { const next = []; for (const p of edge) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = p.x + dx, y = p.y + dy, k = `${x},${y}`; if (seen.has(k)) continue; seen.add(k); const t = w.get(x, y); if (t === "ore") at = d; if (C.tiles.get(t).walkable) next.push({ x, y }); } edge = next; }
    assert.ok(at > 0, `iron${i}`);
  }
});
