import { test } from "node:test";
import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js");
const { C } = await import("../dist/shared/content.js");
const { answersHere, helpLevel, nearness, riddleHere, spoken, thoughtOut, waysFor } = await import("../dist/shared/rules/riddle.js");
const { said } = await import("../dist/shared/i18n.js");
const at = (id, exp = 0) => {
  const g = new Game("riddle"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), q = C.quests.get(id), f = g.world.places.findRoom(q.goal.secret.room); p.martial.exp = exp; p.x = f.x; p.y = f.y; p.martial.quests = { done: {}, list: [{ id, progress: 0 }] };
  const heard = []; return { g, p, q, heard, say: (text) => { const r = g.apply({ type: "say", player: "p", text }, 0); return (r.events ?? []).map((e) => e.text).join("\n"); } };
};
test("想一想: every errand that waits for a word offers four ways, the right one among them, said as it is offered", () => {
  let n = 0;
  for (const q of C.quests.filter((x) => "secret" in x.goal && x.goal.secret.words)) {
    const words = q.goal.secret.words, ways = waysFor({ q, words }); n++;
    assert.equal(new Set(ways).size, 4, q.id); assert.equal(ways.filter((w) => words.some((x) => said(spoken(w), x))).length, 1, q.id + " " + ways);
    assert.deepEqual(ways, waysFor({ q, words }), q.id);
  }
  assert.ok(n > 100);
});
test("想一想: the harder the errand the less is said, and staying or trying brings more", () => {
  assert.deepEqual([helpLevel({ minExp: 0 }, 100), helpLevel({ minExp: 0 }, 5000), helpLevel({ minExp: 5000 }, 9000), helpLevel({ minExp: 9000 }, 90000), helpLevel({ race: ["hill"], minExp: 0 }, 90000)], [0, 1, 2, 3, 0]);
  const r = (level, tries) => ({ level, act: { tries } });
  assert.ok(!thoughtOut(r(1), 0)); assert.ok(thoughtOut(r(1, 1), 0)); assert.ok(!thoughtOut(r(2), 20)); assert.ok(thoughtOut(r(2), 25)); assert.ok(thoughtOut(r(2, 2), 0)); assert.ok(!thoughtOut(r(3, 2), 20));
});
test("a word said in vain is answered, a right one ends the errand, and it may be typed as it is", () => {
  const h = at("sh-kouxin", 5000); assert.ok(riddleHere(h.g, h.p)); assert.ok(answersHere(h.g, h.p, "遲出早歸")); assert.ok(!answersHere(h.g, h.p, "看"));
  h.say("天氣真好"); h.say("要遲出"); assert.equal(h.p.martial.quests.list[0].tries, 2); assert.equal(nearness(["遲出+早歸"], "要遲出"), "half"); assert.equal(nearness(["華安"], "平安"), "near"); assert.equal(nearness(["跳"], "走"), "no");
  h.say("遲出，早歸"); assert.equal(h.p.martial.quests.list[0].progress, 1); assert.equal(riddleHere(h.g, h.p), undefined);
});
test("what is still wanting is said: the night, a thing, stillness", () => {
  const a = at("wupen-cry", 100), r = riddleHere(a.g, a.p); assert.equal(r.level, 0); assert.ok(r.lacks.some((x) => x.includes(C.items.get(a.q.goal.secret.carry).name)));
  const b = at("lz-sangu", 100); assert.ok(riddleHere(b.g, b.p).waits > 0); assert.equal(riddleHere(b.g, b.p).words, undefined);
});
test("what one finds out by oneself pays more than what one was told", () => {
  const pay = (look) => { const h = at("sh-kouxin", 5000), q = h.q, n = h.g.npcs.get(q.closer ?? q.giver); if (look) assert.ok(h.g.apply({ type: "think", player: "p" }, 0).ok);
    h.say("遲出早歸"); const a = h.p.martial.quests.list[0]; assert.equal(!!a.wise, !look); h.p.x = n.x; h.p.y = n.y; const m = h.p.martial, was = m.pot; const r = h.g.apply({ type: "report", player: "p" }, 0); assert.ok(r.ok, r.message); return [m.exp - 5000 + (m.insight ?? 0), m.pot - was]; };
  const own = pay(false), told = pay(true); assert.ok(own[0] > told[0] || own[1] > told[1], `${own} ${told}`);
  const h = at("lz-sangu"); assert.equal(h.g.apply({ type: "think", player: "p" }, 0).ok, false);
});
