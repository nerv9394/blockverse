import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { answerOf, performsOf } from "../dist/shared/rules/body.js";
import { bodyFactor } from "../dist/shared/combat.js";

/** A strong player set upon 呼延灼; returns the world, both, and a way to pass a heartbeat. */
function duel(seed = "duel") {
  const g = new Game(seed, 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, n = g.npcs.get("huyanzhuo");
  m.exp = 2_000_000; for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: 150, pts: 0 };
  for (const q of [m.jing, m.qi, m.shen]) q.max = q.eff = q.cur = 90000;
  p.x = n.x; p.y = n.y;
  g.apply({ type: "kill", player: "p", target: "呼延灼" }, 0);
  n.m.qi.max = n.m.qi.eff = n.m.qi.cur = 90000;
  const tick = () => g.apply({ type: "tick", player: "p" }, 0).events ?? [];
  return { g, p, m, n, tick };
}

test("a master fights with the art he is known for, gathers himself before a 絕招, and a right answer turns it into an opening", () => {
  const { g, m, n, tick } = duel();
  assert.equal(n.m.enabled.whip, "shuimobian");
  for (let i = 0; i < 80 && !n.m.windup; i++) tick();
  assert.ok(n.m.windup, "he gathers himself");
  const how = answerOf(C.skills.get(n.m.windup.skill).performs[n.m.windup.i]);
  assert.ok(g.apply({ type: "answer", player: "p", how }, 0).ok);
  const before = m.qi.cur; for (let i = 0; i < 4 && n.m.windup; i++) tick();
  assert.ok(n.m.conditions?.opening, "he is wide open"); assert.ok(m.qi.cur >= before - 400);
  assert.equal(m.answer, undefined);
  assert.equal(g.apply({ type: "answer", player: "p", how }, 0).ok, false, "nothing to answer now");
});

test("every basic attack skill leaves its own mark, and every mark has an effect", () => {
  for (const id of ["unarmed", "sword", "blade", "spear", "staff", "whip", "hammer", "archery"]) {
    const s = C.skills.get(id), c = C.conditions.get(s.leaves?.id);
    assert.ok(c, id);
    assert.ok(c.pct || c.attack || c.guard || c.harm, `${id}: ${c.id}`);
    assert.deepEqual(new Set(s.performs.map(answerOf)), new Set(["block", "dodge", "rush"]), `${id}: one of each kind`);
  }
  const m = { conditions: { cracked: 3, opening: 3 } };
  assert.equal(bodyFactor(m, "harm"), 1.25); assert.equal(bodyFactor(m, "guard"), 0.7); assert.equal(bodyFactor(m, "attack"), 1);
});

test("a player never has the masters' common 絕招, and salve stops bleeding", () => {
  const { g, p, m } = duel("salve");
  assert.deepEqual(performsOf(m).map((x) => x.p.name), []);
  delete m.fight; m.conditions = { bleed: 5 }; p.inventory.jinchuang = 1;
  g.apply({ type: "eat", player: "p", item: "jinchuang" }, 0);
  assert.equal(m.conditions.bleed, undefined);
});
