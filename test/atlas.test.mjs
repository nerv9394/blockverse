// 江湖全圖 (rules/atlas.ts): one's own steps open it, an errand gives the whole, and some of it stays in cloud.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { DRIFT, atlasOf, goalsOf, trodKey, trodSpot, TROD } from "../dist/shared/rules/atlas.js";

const world = () => { const g = new Game("atlas", 53); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); p.martial.quests = { list: [], done: {} }; return { g, p, m: p.martial }; };
test("walking opens the map, and the ground is kept once", () => {
  for (const [x, y] of [[0, 0], [-1, -1], [237, -418], [-600, 9]]) { const s = trodSpot(trodKey(x, y)); assert.ok(x >= s.x && x < s.x + TROD && y >= s.y && y < s.y + TROD); }
  const { g, p, m } = world(), before = atlasOf(g, p).length;
  for (let i = 0; i < 4; i++) for (const d of "nnnnnnssssss") g.apply({ type: "move", player: "p", dir: d }, 0);
  assert.ok(m.trod.length >= 1 && new Set(m.trod).size === m.trod.length); assert.ok(before < 5);
  const far = g.world.places.where().find((w) => w.id === "xudu"); p.x = far.x; p.y = far.y; g.visited(p); assert.ok(atlasOf(g, p).some((x) => x.id === "xudu" && x.kind === "place" && x.been));
  assert.ok(Game.load(g.save()).players.get("p").martial.trod.length === m.trod.length);
});
test("the whole map: clouds have no name and no true spot, the five blanks wait for their stories, and one place is not mentioned", () => {
  const { g, p, m } = world(); m.atlas = true; const all = atlasOf(g, p), at = new Map(g.world.places.where().map((w) => [w.id, w]));
  assert.ok(all.length > 120);
  const misty = all.filter((x) => x.kind === "misty"); assert.ok(misty.length >= 10 && misty.some((x) => x.x !== at.get(x.id).x));
  for (const x of misty) assert.ok(Math.abs(x.x - at.get(x.id).x) <= DRIFT && Math.abs(x.y - at.get(x.id).y) <= DRIFT);
  assert.equal(all.filter((x) => x.kind === "blank").length, 5); assert.ok(!all.some((x) => x.id === "dongting"));
  m.quests.done["dt-1"] = 1; assert.equal(atlasOf(g, p).find((x) => x.id === "dengzhou").kind, "place");
  m.roads = [at.get("dongting").name]; assert.equal(atlasOf(g, p).find((x) => x.id === "dongting").kind, "place", "what one has seen oneself is there");
});
test("errands: marked where one was told or has been, never a riddle's answer", () => {
  const { g, p, m } = world(), of = (id, more = {}) => { m.quests.list = [{ id, progress: 0, ...more }]; return goalsOf(g, p); };
  const riddle = C.quests.find((q) => "secret" in q.goal); assert.equal(of(riddle.id).length, 0);
  assert.equal(of("bounty-dadao").length, 0, "nobody said where he hides"); const s = g.npcs.get("dadao"); m.trod = [trodKey(s.x, s.y)]; assert.equal(of("bounty-dadao")[0].x, s.x);
  assert.ok(of("bounty-dadao", { progress: 1 })[0].ready); assert.equal(of("dt-0").length, 1);
});
test("描一張圖 gives the map, once and for all", () => {
  const { g, p, m } = world(); m.exp = 1500; m.quests.list = [{ id: "dt-0", progress: 1, ending: "bu" }]; const s = g.npcs.get("huitu"); p.x = s.x; p.y = s.y;
  const r = g.apply({ type: "report", player: "p" }, 0); assert.ok(r.ok, r.message); assert.equal(m.atlas, true);
});
test("every square is painted or has a sign of its own", () => {
  for (const t of C.tiles.list()) assert.ok(t.paint || /[\u3400-\u9fff]/.test(t.glyph), t.id);
});
