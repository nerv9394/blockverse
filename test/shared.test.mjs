// Rule tests run against the compiled shared code in dist/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { generateTile } from "../dist/shared/world.js";
import { seedFromText } from "../dist/shared/noise.js";

test("same seed gives the same world", () => {
  const a = seedFromText("dragon"), b = seedFromText("dragon"), c = seedFromText("tiger");
  let same = 0, diff = 0;
  for (let x = -30; x < 30; x++) for (let y = -30; y < 30; y++) {
    if (generateTile(a, x, y) === generateTile(b, x, y)) same++;
    if (generateTile(a, x, y) !== generateTile(c, x, y)) diff++;
  }
  assert.equal(same, 3600);
  assert.ok(diff > 500, "different seeds should differ");
});

test("worlds contain water, trees and stone", () => {
  const s = seedFromText("hello");
  const seen = new Set();
  for (let x = -150; x < 150; x += 2) for (let y = -150; y < 150; y += 2) seen.add(generateTile(s, x, y));
  for (const t of ["water", "grass", "tree", "stone"]) assert.ok(seen.has(t), `missing ${t}`);
});

function nextTo(game, tileId) {
  const p = game.players.get("p");
  for (let r = 1; r < 400; r++) for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) {
    if (game.world.get(x, y) !== tileId) continue;
    // stand on a walkable neighbour (teleport for the test)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (["grass", "sand", "dirt"].includes(game.world.get(x + dx, y + dy))) {
        p.x = x + dx; p.y = y + dy;
        return { x, y };
      }
    }
  }
  throw new Error("not found: " + tileId);
}

test("dig a tree, craft planks, place them, save and load", () => {
  const g = new Game("hello");
  g.addPlayer("p", "P");
  const t = nextTo(g, "tree");
  assert.equal(g.apply({ type: "dig", player: "p", ...t }).ok, true); // hit 1 of 2
  assert.equal(g.world.get(t.x, t.y), "tree");
  g.apply({ type: "dig", player: "p", ...t });
  assert.equal(g.world.get(t.x, t.y), "dirt");
  assert.equal(g.players.get("p").inventory.wood, 1);

  assert.equal(g.apply({ type: "craft", player: "p", recipe: "planks" }).ok, true);
  assert.equal(g.players.get("p").inventory.planks, 4);
  assert.equal(g.players.get("p").inventory.wood, undefined);
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "planks" }).ok, false);

  assert.equal(g.apply({ type: "place", player: "p", ...t, item: "planks" }).ok, true);
  assert.equal(g.world.get(t.x, t.y), "planks");

  const g2 = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.equal(g2.world.get(t.x, t.y), "planks");
  assert.equal(g2.players.get("p").inventory.planks, 3);
});

test("cannot act out of reach or place without items", () => {
  const g = new Game("hello");
  const p = g.addPlayer("p", "P");
  assert.equal(g.apply({ type: "dig", player: "p", x: p.x + 5, y: p.y }).ok, false);
  assert.equal(g.apply({ type: "place", player: "p", x: p.x + 1, y: p.y, item: "planks" }).ok, false);
});
