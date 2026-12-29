// 沿路拾野 and 歇腳處 (rules/forage.ts): something to find on every road, a use for all of it, and a roof on the long ones.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { LAND } from "../dist/shared/data/land.js";
import { HOUR_FINDS, REGION_FINDS, RESTS, WILD_ITEMS, WILD_RECIPES, WILD_WARES } from "../dist/shared/data/forage.js";
import { GUSTS } from "../dist/shared/data/gusts.js";
import { WILDS } from "../dist/shared/data/wilds.js";
import { FIND_TURN, findOn, findsNear, growsWhere, knows, restAt, restOnWay, restsIn } from "../dist/shared/rules/forage.js";
import { gearOf } from "../dist/shared/rules/gear.js";

const world = (seed = "forage") => { const g = new Game(seed); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0); return { g, p: g.players.get("p"), m: g.players.get("p").martial }; };
const doIt = (g, a) => g.apply({ player: "p", ...a }, 0);
const spot = (g, ok = () => true) => { for (let y = -90; y < 90; y++) for (let x = -90; x < 90; x++) { const item = findOn(g, x, y); if (item && !restAt(g, x, y) && ok(item)) return { x, y, item }; } };

test("each region has its own two things, and everything wild is good for something", () => {
  assert.deepEqual(Object.keys(REGION_FINDS).sort(), LAND.regions.map((r) => r.id).sort());
  for (const it of WILD_ITEMS) { assert.ok(growsWhere(it.id), `${it.id} grows somewhere`); assert.ok(WILD_RECIPES.some((r) => r.inputs[it.id]), `${it.id} is used`); }
  assert.equal(new Set([...Object.values(REGION_FINDS).flat(), ...HOUR_FINDS.map((x) => x.item), ...GUSTS.flatMap((x) => x.finds)]).size, WILD_ITEMS.length);
  for (const w of WILD_WARES) assert.ok(WILD_RECIPES.some((r) => r.output.item === w.id), `${w.id} can be made`);
  for (const [id, r] of Object.entries(RESTS)) { const s = WILDS.find((w) => w.id === id), t = Object.values(s.legend).find((c) => c.room === r.room); assert.ok(C.tiles.get(t.tile).walkable, `${id}: one can go in`); }
  // no money machine: sold in a shop, what is made brings less than twice what went in
  for (const r of WILD_RECIPES) { const cost = Object.entries(r.inputs).reduce((n, [i, k]) => n + (C.items.get(i).price ?? 0) * k, 0); assert.ok(C.items.get(r.output.item).price * r.output.count / 2 <= cost * 2, r.id); }
});
test("picked up from two steps off, gone until the country turns, and the first of its kind teaches", () => {
  const { g, p, m } = world(), f = spot(g); p.x = f.x; p.y = f.y; const jing = m.jing.cur;
  const near = findsNear(g, p.x, p.y)[0]; assert.equal(near.item, f.item);
  const r = doIt(g, { type: "search" }); assert.ok(r.ok && p.inventory[f.item] >= 1, r.message); assert.equal(m.jing.cur, jing); assert.deepEqual(m.wild, [f.item]);
  assert.equal(findOn(g, f.x, f.y), undefined); const again = Game.load(g.save()); assert.equal(findOn(again, f.x, f.y), undefined, "a saved world remembers");
  assert.deepEqual(again.players.get("p").martial.wild, [f.item]);
  g.time += FIND_TURN; assert.ok(spot(g), "and then there are others"); assert.ok(!findOn(g, 0, 0), "never in a town");
});
test("two worlds alike, whoever asks", () => { const a = world().g, b = world().g; assert.deepEqual(spot(a), spot(b)); });
test("what one has not met one cannot think of; cooking wants a fire or a stove", () => {
  const { g, p, m } = world(), soup = C.recipes.get("yugutang"); assert.ok(!knows(m, soup)); m.wild = ["yugu"]; assert.ok(knows(m, soup));
  const f = spot(g); p.x = f.x; p.y = f.y; p.inventory.yugu = 4; p.inventory.yinghuo = 1;
  assert.ok(!doIt(g, { type: "craft", recipe: "yugutang" }).ok); assert.ok(doIt(g, { type: "campfire" }).ok); assert.ok(doIt(g, { type: "craft", recipe: "yugutang" }).ok); assert.equal(p.inventory.yugutang, 1);
  const r = restsIn(g, -80, -80, 80, 80)[0]; p.x = r.x; p.y = r.y; assert.ok(doIt(g, { type: "craft", recipe: "yugutang" }).ok, "at a place to rest too");
  m.jing.cur = 5; const s = doIt(g, { type: "sleep" }); assert.ok(s.ok, s.message); assert.equal(m.busy.kind, "sleep");
});
test("two ways to one thing: the one he has the makings of", () => {
  const { g, p, m } = world(); m.skills.pharmacy = { lv: 10, pts: 0 }; p.inventory.chaihu = 3; p.inventory.mudanpi = 2;
  const r = doIt(g, { type: "craft", recipe: "jinchuang" }); assert.ok(r.ok, r.message); assert.equal(p.inventory.jinchuang, 1);
});
test("oil on the blade: more harm to its kind, for a while", () => {
  const { g, p, m } = world(); p.inventory.songzhiyou = 1; assert.ok(doIt(g, { type: "use", item: "songzhiyou" }).ok);
  assert.equal(gearOf(p).against["野獸"], 30); assert.equal(p.inventory.songzhiyou, undefined);
  for (let i = 0; i < 150; i++) g.apply({ type: "tick", player: "p" }, 0); assert.equal(m.oil, undefined); assert.ok(!gearOf(p).against?.["野獸"]);
});
test("a long way has a roof on it, more often than not", () => {
  const { g } = world(); let has = 0, all = 0;
  for (let i = 0; i < 60; i++) { const a = { x: Math.round(Math.cos(i) * 180), y: Math.round(Math.sin(i * 1.7) * 90) }, b = { x: -a.x, y: -a.y }, far = Math.abs(a.x - b.x) + Math.abs(a.y - b.y); if (far < 150) continue; all++; const r = restOnWay(g, a, b); if (r) { has++; assert.ok(restAt(g, r.x, r.y)); assert.ok(Math.abs(r.x - a.x) + Math.abs(r.y - a.y) < far); } }
  assert.ok(has / all > 0.6, `${has}/${all}`); assert.equal(restOnWay(g, { x: 0, y: 0 }, { x: 30, y: 10 }), undefined);
});
