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

test("a tale: clues are noted once, a gate opens only with enough of them, and the ending chosen decides what is said and given", () => {
  const g = new Game("tale", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial;
  const stand = (room) => { const f = g.world.places.findOpenRoom(room, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable) ?? g.world.places.findRoom(room); p.x = f.x; p.y = f.y; g.visited(p, true); };
  const pick = (n) => g.apply({ type: "choose", player: "p", id: "case-shaozhu", n }, 0);
  const at = () => { const n = g.npcs.get("shiye"); p.x = n.x; p.y = n.y; };
  at(); assert.ok(g.apply({ type: "ask", player: "p", target: "師爺", topic: "火災" }, 0).ok);
  const act = () => m.quests.list?.find((x) => x.id === "case-shaozhu");
  assert.ok(act());
  stand("qp_yard"); assert.equal(pick(3).ok, false, "not before three clues");
  stand("qp_field"); assert.ok(pick(0).ok); assert.equal(pick(0).ok, false, "a clue is noted once"); assert.ok(pick(1).ok); assert.ok(pick(2).ok);
  assert.match(g.goalOf(C.quests.get("case-shaozhu"), 0, m), /死者嘴裡沒有一點灰/);
  stand("qp_yard"); assert.ok(pick(3).ok); stand("qp_court"); assert.ok(pick(1).ok); assert.ok(pick(0).ok);
  assert.equal(act().ending, "quan");
  const again = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.equal(again.players.get("p").martial.quests.list[0].ending, "quan");
  at(); const r = g.apply({ type: "report", player: "p", target: "師爺" }, 0);
  assert.ok(r.ok); assert.match(r.message, /兩個人的冤/);
  assert.equal(g.apply({ type: "choose", player: "p", id: "case-shaozhu", n: "__proto__" }, 0).ok, false);
});

test("two players: a sale holds only at the price that was shown, and a kill is shared by the team that is there", () => {
  const g = new Game("two", 53); const P = {};
  for (const [id, name] of [["a", "阿甲"], ["b", "阿乙"]]) { g.addPlayer(id, id); g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 5, total: true }, 0); P[id] = g.players.get(id); P[id].martial.money = 100; }
  P.a.inventory.mantou = 5;
  const offer = (price, count = 2) => g.apply({ type: "offer", player: "a", target: "阿乙", item: "mantou", count, price }, 0);
  const deal = (price, count = 2) => g.apply({ type: "deal", player: "b", target: "阿甲", item: "mantou", count, price }, 0);
  assert.ok(offer(30).ok); assert.ok(offer(90).ok);
  assert.equal(deal(30).ok, false, "the price was changed since"); assert.ok(deal(90).ok);
  assert.equal(P.a.martial.money, 190); assert.equal(P.b.martial.money, 10); assert.equal(P.b.inventory.mantou, 2); assert.equal(P.a.inventory.mantou, 3);
  assert.equal(deal(90).ok, false, "once only"); assert.ok(offer(50).ok); assert.equal(deal(50).ok, false, "not enough money");
  assert.equal(g.apply({ type: "offer", player: "a", target: "阿乙", item: "mantou", count: 1, price: -5 }, 0).ok, true); assert.equal(P.a.offer.price, 0, "never a negative price");
  g.apply({ type: "team", player: "a", target: "阿乙" }, 0); g.apply({ type: "team", player: "b", target: "阿甲" }, 0);
  assert.equal(P.a.team, P.b.team);
  for (const id of ["a", "b"]) { const m = P[id].martial; m.quests = { list: [{ id: "wang-dogs", progress: 0 }], done: {} }; m.exp = 50; }
  const n = g.npcs.get("yegou"); for (const id of ["a", "b"]) { P[id].x = n.x; P[id].y = n.y; }
  g.die(g.fighter("yegou"), g.fighter("a"));
  assert.equal(P.a.martial.quests.list[0].progress, 1); assert.equal(P.b.martial.quests.list[0].progress, 1);
  assert.equal(P.a.martial.exp, 60); assert.equal(P.b.martial.exp, 56);
});
