import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";

const wild = C.npcs.filter((n) => "gate" in n.home && n.exp);
test("outside the gates no attacker lives beside another beast, in any world", () => {
  for (const seed of ["e", "j1", "blockverse", "k2", "江湖", "a", "b", "c"]) {
    const g = new Game(seed, 53);
    for (const a of wild) for (const b of wild) {
      if (a === b || !a.aggressive) continue;
      const x = g.homeOf(a), y = g.homeOf(b);
      assert.ok(Math.max(Math.abs(x.x - y.x), Math.abs(x.y - y.y)) >= 5, `${seed}: ${a.name} beside ${b.name}`);
    }
  }
});
test("beasts never share a cell however long they roam, and a save from before their homes moved puts them right", () => {
  const g = new Game("e", 53);
  g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const beasts = wild.filter((n) => n.beast && !n.countsAs); // the dogs are a pack
  for (let i = 0; i < 600; i++) {
    g.apply({ type: "tick", player: "p" }, 0);
    const seen = new Map();
    for (const b of beasts) { const s = g.npcs.get(b.id), k = `${s.x},${s.y}`; assert.ok(!seen.has(k), `${b.name} on ${seen.get(k)}`); seen.set(k, b.name); }
  }
  const data = JSON.parse(JSON.stringify(g.save())), fox = data.npcs.find((n) => n.id === "jiuweihu"); fox.x += 30;
  const back = Game.load(data), home = back.homeOf(C.npcs.get("jiuweihu"));
  assert.deepEqual([back.npcs.get("jiuweihu").x, back.npcs.get("jiuweihu").y], [home.x, home.y]);
});
test("the constable's bounties suit the one who asks, and asking on gives the next", () => {
  const g = new Game("bounty", 53);
  g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, n = g.npcs.get("butou"); p.x = n.x; p.y = n.y;
  const ask = () => { const r = g.apply({ type: "ask", player: "p", target: C.npcs.get("butou").name, topic: "懸賞" }, 0); return r.message.match(/「懸賞・(.*?)」/)?.[1]; };
  const first = (exp) => { m.exp = exp; m.quests = { list: [], done: {} }; return ask(); };
  assert.equal(first(50), "野狗"); assert.equal(first(900), "長右"); assert.equal(first(3_000), "土螻"); assert.equal(first(9_000), "犀渠");
  const next = ask(); assert.ok(next && next !== "犀渠", next);
});
