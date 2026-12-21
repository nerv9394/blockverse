// Rule tests run against the compiled shared code in dist/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { generateTile, CURRENT_GEN } from "../dist/shared/world.js";
import { seedFromText } from "../dist/shared/noise.js";
import { parse } from "../dist/shared/commands.js";
import { describeRoom } from "../dist/shared/rooms.js";
import { verifyImport } from "../dist/shared/journal.js";

function newPlayer(g, id = "p", name = "阿明") {
  const p = g.addPlayer(id, name);
  assert.equal(g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 42 }).ok, true);
  return p;
}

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
  newPlayer(g);
  g.players.get("p").character.attrs.str = 13; // two hits for a tree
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
  const p = newPlayer(g);
  assert.equal(g.apply({ type: "dig", player: "p", x: p.x + 5, y: p.y }).ok, false);
  assert.equal(g.apply({ type: "place", player: "p", x: p.x + 1, y: p.y, item: "planks" }).ok, false);
});

test("no actions before a character exists; names are checked", () => {
  const g = new Game("hello");
  const p = g.addPlayer("p", "P");
  assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, false);
  assert.equal(g.apply({ type: "create", player: "p", name: "我", race: "human", gender: "male", roll: 1 }).ok, false);
  assert.equal(g.apply({ type: "create", player: "p", name: "阿明", race: "dragon", gender: "male", roll: 1 }).ok, false);
  assert.equal(g.apply({ type: "create", player: "p", name: "阿明", race: "hill", gender: "female", roll: 1 }).ok, true);
  const a = p.character.attrs;
  for (const v of Object.values(a)) assert.ok(v >= 11 && v <= 20);
  g.addPlayer("q", "Q");
  assert.equal(g.apply({ type: "create", player: "q", name: "阿明", race: "human", gender: "male", roll: 2 }).ok, false);
});

test("build a named scene on your own floor, others cannot edit it", () => {
  const g = new Game("hello");
  const p = newPlayer(g);
  const q = newPlayer(g, "q", "阿強");
  p.x = q.x = 400; p.y = q.y = 400; // out in the wild
  assert.equal(g.apply({ type: "scene", player: "p", field: "name", text: "小屋" }).ok, false); // not on floor
  p.inventory.floor = 1;
  const spot = { x: p.x + 1, y: p.y };
  g.world.set(spot.x, spot.y, "grass");
  assert.equal(g.apply({ type: "place", player: "p", item: "floor", ...spot }).ok, true);
  p.x = spot.x;
  assert.equal(g.apply({ type: "scene", player: "p", field: "name", text: "阿明的木屋" }).ok, true);
  assert.equal(g.apply({ type: "scene", player: "p", field: "detail", key: "匾額", text: "寫住「有朋自遠方來」。" }).ok, true);
  q.x = p.x; q.y = p.y;
  assert.equal(g.apply({ type: "scene", player: "q", field: "name", text: "我的屋" }).ok, false);
  const view = describeRoom(g.world, p.x, p.y, g.scenes.get(`${p.x},${p.y}`));
  assert.equal(view.title, "阿明的木屋");
  const g2 = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.equal(g2.scenes.get(`${p.x},${p.y}`).details["匾額"], "寫住「有朋自遠方來」。");
});

test("v1 saves still load", () => {
  const g = Game.load({ version: 1, seed: "old", edits: [["0,0", "planks"]], players: [{ id: "p", name: "P", x: 1, y: 1, inventory: { wood: 2 } }] });
  assert.equal(g.world.get(0, 0), "planks");
  assert.equal(g.players.get("p").character, undefined);
});

test("commands parse into actions", () => {
  const at = { x: 5, y: 5 };
  assert.deepEqual(parse("dig e", "p", at), { kind: "action", action: { type: "dig", player: "p", x: 6, y: 5 } });
  assert.deepEqual(parse("放 木板 北", "p", at), { kind: "action", action: { type: "place", player: "p", item: "planks", x: 5, y: 4 } });
  assert.equal(parse("craft 木板", "p", at).action.recipe, "planks");
  assert.equal(parse("north", "p", at).action.dir, "n");
  assert.equal(parse("look 匾額", "p", at).target, "匾額");
  assert.equal(parse("xyz", "p", at).kind, "error");
});

test("new worlds start in 青石鎮; town is protected; old worlds have no town", async () => {
  const g = new Game("hello");
  const p = newPlayer(g);
  assert.deepEqual([p.x, p.y], [0, 0]);
  assert.equal(g.world.get(0, 0), "square");
  assert.equal(describeRoom(g.world, 0, 0, undefined).title, "青石鎮廣場");
  assert.equal(describeRoom(g.world, 0, -5, undefined).title, "青石鎮北門");
  assert.equal(g.apply({ type: "dig", player: "p", x: -1, y: -1 }).ok, false);
  p.inventory.planks = 1;
  assert.equal(g.apply({ type: "place", player: "p", item: "planks", x: 0, y: 1 }).ok, false);
  // walk out of the north gate
  for (let i = 0; i < 6; i++) assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, true);
  assert.ok(!describeRoom(g.world, p.x, p.y, undefined).title.startsWith("青石鎮"), "out of the town (a road to a place may run on)");
  // old save without gen loads as gen 1: no town
  const old = Game.load({ version: 2, seed: "hello", edits: [], players: [] });
  assert.equal(old.world.gen, 1);
  assert.equal(old.world.isTown(0, 0), false);
  // save/load keeps gen
  assert.equal(Game.load(JSON.parse(JSON.stringify(g.save()))).world.gen, CURRENT_GEN);
});

test("retire needs the name, clears the character and items, then a new one can be made", () => {
  const g = new Game("hello");
  const p = newPlayer(g);
  p.inventory.wood = 3;
  assert.equal(g.apply({ type: "retire", player: "p", confirm: "錯名" }).ok, false);
  assert.equal(g.apply({ type: "retire", player: "p", confirm: "阿明" }).ok, true);
  assert.equal(p.character, undefined);
  assert.deepEqual(p.inventory, {});
  assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, false);
  assert.equal(g.apply({ type: "create", player: "p", name: "阿明", race: "sylvan", gender: "female", roll: 5 }).ok, true);
  const save = g.save();
  assert.equal(verifyImport({ seed: save.seed, gen: save.gen, playerId: "p", journal: save.journal, claim: save.players[0] }).ok, true);
});
