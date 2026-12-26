import { test } from "node:test";
import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js");
const { BOONS, LAMP_TALES } = await import("../dist/shared/data/nightroad.js");
const { nightEye, nightGives, nightOdds, TUNE } = await import("../dist/shared/rules/nightroad.js");

const hero = (seed = "night") => {
  const g = new Game(seed); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, at = g.npcs.get("tideng"); p.x = at.x; p.y = at.y;
  m.exp = 50000; for (const k of ["unarmed", "dodge", "parry", "force"]) m.skills[k] = { lv: 70, pts: 0 }; m.maxNeili = m.neili = 500;
  return { g, p, m, night: (op, id) => g.apply({ type: "night", player: "p", op, ...(id ? { id } : {}) }, 0) };
};
/** The foe of this mile is beaten without a fight. */
const win = ({ g, m }) => { const s = g.npcs.get(m.trial.npc); for (let i = 0; i < 40 && m.fight; i++) { s.m.qi.cur = 1; m.qi.cur = m.qi.eff; g.apply({ type: "tick", player: "p" }, 0); } for (let i = 0; i < 3 && m.trial; i++) g.apply({ type: "tick", player: "p" }, 0); };

test("夜路: a mile won offers three things; turning back keeps all, and the record makes one better for good", () => {
  const h = hero(), { g, p, m, night } = h, spot = [p.x, p.y];
  assert.ok(night("start").ok); assert.ok(m.fight); assert.ok(g.npcs.get(m.trial.npc).as);
  assert.equal(night("back").ok, false, "not in the middle of a bout");
  for (let i = 0; i < 4; i++) { win(h); assert.equal(m.night.offer.length >= 3, true); assert.ok(m.night.offer.every((x) => BOONS.some((b) => b.id === x))); if (i < 3) assert.ok(night("take", m.night.offer[0]).ok); }
  assert.equal(g.apply({ type: "move", player: "p", dir: "n" }, 0).ok, false, "one is on the road"); assert.equal(night("take", "no-such").ok, false);
  const got = { ...m.night.got }, exp = m.exp, money = m.money; assert.ok(got.exp > 0);
  assert.ok(night("back").ok); assert.equal(m.night, undefined); assert.equal(m.exp + (m.insight ?? 0) >= exp + got.exp, true); assert.equal(m.money, money + got.money);
  assert.equal(m.nightBest, 4); assert.equal(nightEye(m), 2); assert.equal(nightGives(m).attack, 2); assert.deepEqual([p.x, p.y], spot);
  assert.equal(night("start").ok, false, "one lamp a day"); g.time += 300; assert.ok(night("start").ok);
});

test("夜路: who falls keeps half, wherever he was carried; food is not allowed, and the road is not harder for a better body", () => {
  const h = hero("fall"), { g, p, m, night } = h;
  night("start"); win(h); const got = { ...m.night.got }, money = m.money;
  p.inventory.mantou = 1; assert.equal(g.apply({ type: "eat", player: "p", item: "mantou" }, 0).ok, false);
  assert.ok(nightOdds(g, p) > 0);
  night("take", m.night.offer.find((x) => x !== "you") ?? m.night.offer[0]);
  for (let i = 0; i < 60 && m.night; i++) { m.qi.cur = 1; g.npcs.get(m.trial?.npc ?? "yexing-1").m && (g.npcs.get(m.trial?.npc ?? "yexing-1").m.qi.cur = 1e6); g.apply({ type: "tick", player: "p" }, 0); }
  assert.equal(m.night, undefined); assert.equal(m.money, money + Math.floor(got.money / 2)); assert.equal(m.nightBest, 1);
  assert.ok(TUNE.grow > 1); assert.ok(LAMP_TALES.every(([n], i) => !i || n > LAMP_TALES[i - 1][0]));
});

test("夜路: the same day has the same road, another day another", () => {
  const road = (day) => { const h = hero("same"); h.g.time += 300 * day; const out = []; h.night("start"); for (let i = 0; i < 5; i++) { out.push(h.g.npcs.get(h.m.trial.npc).as); win(h); out.push(...h.m.night.offer); h.night("take", h.m.night.offer[0]); } return out.join(); };
  assert.equal(road(0), road(0)); assert.notEqual(road(0), road(1));
});
