import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { grown } from "../dist/shared/quests.js";
import { rumours } from "../dist/shared/rules/rumour.js";
import { clockAt } from "../dist/shared/time.js";

function hero(exp) {
  const g = new Game("tales", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.exp = exp;
  for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: 200, pts: 0 };
  for (const q of [m.jing, m.qi, m.shen]) q.max = q.eff = q.cur = 90_000;
  const act = (a) => g.apply({ player: "p", ...a }, 0);
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; }, room = (r) => { const s = g.world.places.findOpenRoom?.(r, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable) ?? g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  return { g, p, m, act, to, room };
}
test("a fight in a tale: the foe is not seen before, a loss lets one try again, a win leads on, and then he is gone", () => {
  const { g, p, m, act, to, room } = hero(300_000);
  m.quests = { list: [], done: { "mole-sanzhi": 1 } };
  while (!clockAt(g.time).night) g.time++;
  to("mole"); assert.match(act({ type: "ask", target: "磨勒", topic: "甲士" }).message, /接了任務/);
  room("ca_street"); assert.ok(!g.npcsAt(g.npcs.get("jiashi").x, g.npcs.get("jiashi").y).some((n) => n.def.id === "jiashi"), "hidden");
  const one = () => m.quests.list.find((x) => x.id === "ml-shichong");
  assert.ok(act({ type: "choose", id: "ml-shichong", n: 0 }).ok); assert.ok(act({ type: "choose", id: "ml-shichong", n: 2 }).ok); assert.equal(one().stage, 1);
  assert.ok(act({ type: "choose", id: "ml-shichong", n: 0 }).ok); assert.equal(m.fight.target, "jiashi"); assert.equal(m.fight.kill, false);
  m.qi.cur = 10; for (let i = 0; i < 60 && m.trial; i++) { m.qi.cur = Math.min(m.qi.cur, 10); act({ type: "tick" }); }
  assert.equal(one().stage, 1, "beaten: still there"); m.qi.cur = m.qi.eff = m.qi.max; delete m.faint; delete m.fight;
  const r = act({ type: "choose", id: "ml-shichong", n: 0 }); assert.ok(r.ok, r.message);
  const f = g.npcs.get("jiashi").m; for (let i = 0; i < 80 && m.trial; i++) { f.qi.cur = Math.min(f.qi.cur, Math.floor(f.qi.max * 0.51)); m.qi.cur = m.qi.max; act({ type: "tick" }); }
  assert.equal(one().stage, 2); assert.ok(!g.npcs.get("jiashi").m?.fight);
});
test("a story pays a master more than its record says, a job that repeats does not, and never less than written", () => {
  assert.deepEqual(grown({ exp: 100, pot: 50 }, 200_000), { exp: 2000, pot: 1000 });
  assert.deepEqual(grown({ exp: 100, pot: 50 }, 1_000), {}); assert.deepEqual(grown({ exp: 9000, pot: 9000 }, 1e9), {}); assert.deepEqual(grown({ money: 5 }, 1e6), {});
  assert.equal(grown({ exp: 1 }, 1e9).exp, 4000);
});
test("江湖傳聞 names people one can go to now, with stories that suit one, and never lets a hidden word out", () => {
  for (const exp of [100, 5_000, 60_000, 160_000, 1_000_000]) {
    const { g, p } = hero(exp), list = rumours(g, p); assert.equal(list.length, 3);
    for (const r of list) { assert.ok((r.quest.minExp ?? 0) <= exp); assert.ok(!r.quest.repeat); if (r.topic) assert.ok(Object.keys(C.npcs.get(r.npc).ask).some((k) => k.split("|")[0] === r.topic)); }
  }
  const { g, p } = hero(160_000); assert.ok(rumours(g, p).some((r) => (r.quest.minExp ?? 0) >= 20_000), "something of one's own strength");
});
test("asking for what is beyond one says so", () => {
  const { act, to } = hero(500); to("lukou-zhouzi");
  assert.match(act({ type: "ask", target: "陸口舟子", topic: "捧刀" }).message, /120000/);
});
