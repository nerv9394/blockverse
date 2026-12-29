// A cell with a way through (`to`) moves whoever steps on it, so nobody can be met there and nothing done there
// (2026-12-29: 元宵失子 and 磨成以後 could not be done, their people stood in 宣德門 and on the way to 金頂).
import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";

test("no person, errand or chapter is set where nobody can stop", () => {
  const cells = new Map();
  for (const p of C.places.list()) if ((p.since ?? 0) <= CURRENT_GEN && (p.until ?? 999) >= CURRENT_GEN)
    for (const row of p.rows) for (const ch of row) { const l = p.legend[ch]; if (l?.room) cells.set(l.room, (cells.get(l.room) ?? false) || !l.to); }
  const hit = [], look = (o, own) => { if (typeof o === "string") { if (cells.get(o) === false) hit.push(`${own}: ${o}`); } else if (o && typeof o === "object") for (const k in o) look(o[k], own); };
  for (const kind of ["npcs", "quests", "sagas", "items", "skills"]) for (const r of C[kind].list()) look(r, `${kind} ${r.id}`);
  assert.ok([...cells.values()].includes(false), "there are such doorways"); assert.deepEqual(hit, []);
});

test("the two who stood in a doorway can be met, in an old save too", () => {
  const g = new Game("hello", CURRENT_GEN); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿測", race: "human", gender: "male", roll: 5, total: true }, 0);
  const old = JSON.parse(JSON.stringify(g.save())), ids = { "wangfu-jiaren": "bj_xuande", "lt-zhenwu": "wd_shanmen" };
  for (const n of old.npcs) if (ids[n.id]) { const f = g.world.places.findRoom(ids[n.id]); n.x = f.x; n.y = f.y; }
  for (const w of [g, Game.load(old)]) for (const id of Object.keys(ids)) {
    const n = w.npcs.get(id), p = w.players.get("p"); assert.ok(!w.world.placeAt(n.x, n.y)?.to, id);
    p.x = n.x; p.y = n.y; if (!C.npcs.get(id).tale) assert.ok(w.findNpc(p, C.npcs.get(id).name), id); // (a `tale` person shows himself only in his story)
  }
});
