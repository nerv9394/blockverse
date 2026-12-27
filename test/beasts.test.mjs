// 御獸 (owner 2026-12-27: 「如果有御獸功能也可以作騎兵」; catching, raising, riding, and letting them fight for one)
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { C } from "../dist/shared/content.js";
import { MATES, MATE_BODIES } from "../dist/shared/data/mates.js";
import { MATE_HEAL, grownMate, tameOdds } from "../dist/shared/rules/beasts.js";
import { GUEST_ACTIONS, HOST_ONLY } from "../dist/shared/protocol.js";

function start(seed = "beasts") {
  const g = new Game(seed, CURRENT_GEN); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.exp = 30000; for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: 60, pts: 0 }; m.qi = { cur: 3000, max: 3000, eff: 3000 }; p.inventory.shouliang = 40;
  const run = (a) => g.apply({ player: "p", ...a }, 0), tick = () => g.apply({ type: "tick", player: "p" }, 0).events ?? [];
  return { g, p, m, run, tick };
}
function win(h, id) { const { g, p, run } = h, z = g.npcs.get(id); delete z.dead; z.m ??= g.martialOf(C.npcs.get(id)); p.x = z.x; p.y = z.y; delete p.martial.fight; run({ type: "kill", target: C.npcs.get(id).name }); z.m.qi.cur = 1; let r; for (let i = 0; i < 30 && !p.martial.beasts?.some((b) => b.kind === id); i++) { z.m.qi.cur = 1; r = run({ type: "tame", target: C.npcs.get(id).name }); assert.ok(r.ok, r.message); } return z; }

test("a beast beaten down but not killed is won over with 獸糧; a man-eater, a man or a fresh one is not; three at most", () => {
  const h = start(), { g, p, m, run } = h, z = g.npcs.get("lushu"); p.x = z.x; p.y = z.y;
  assert.equal(tameOdds(m, z.m), 0); assert.ok(!run({ type: "tame", target: "鹿蜀" }).ok, "too strong yet");
  win(h, "lushu"); assert.ok(z.dead > 0, "it is gone from the wild"); assert.ok(!m.fight); assert.equal(m.beasts.length, 1); assert.ok(p.inventory.shouliang < 40);
  const e = g.npcs.get("mafu"); p.x = e.x; p.y = e.y; e.m.qi.cur = 1; assert.ok(!run({ type: "tame", target: "馬腹" }).ok);
  win(h, "xingxing"); win(h, "yegou"); const q = g.npcs.get("yeluotuo"); p.x = q.x; p.y = q.y; q.m.qi.cur = 1; assert.ok(!run({ type: "tame", target: "野駱駝" }).ok, "a fourth");
});

test("called it walks and fights beside one, grows by it, and struck down it does not die but must heal", () => {
  const h = start("mate"), { g, p, m, run, tick } = h; win(h, "lushu"); assert.ok(run({ type: "beast", op: "call", id: "lushu" }).ok); const s = g.npcs.get(m.ally.npc);
  assert.ok(g.npcsAt(p.x, p.y).some((n) => n.s === s)); const seen = [...g.npcs.values()].filter((n) => C.npcs.get(n.id).mateOf && g.npcsAt(n.x, n.y).some((x) => x.s === n)); assert.deepEqual(seen, [s], "nobody sees the others");
  const foe = g.npcs.get("shanzei"); foe.m = g.martialOf(C.npcs.get("shanzei")); foe.m.qi.cur = foe.m.qi.max = foe.m.qi.eff = 9000; p.x = foe.x; p.y = foe.y; tick(); run({ type: "kill", target: C.npcs.get("shanzei").name }); tick(); assert.equal(s.m.fight?.target, "shanzei");
  assert.ok(run({ type: "allyfight", how: "back" }).ok && !s.m.fight); run({ type: "allyfight", how: "on" });
  m.beasts[0].pts = 3; foe.m.exp = 5000; g.die(g.fighter("shanzei"), g.fighter(s.id)); assert.equal(m.beasts[0].lv, 2, "it learns");
  g.die(g.fighter(s.id), g.fighter("p")); assert.ok(!m.ally && m.beasts.length === 1 && m.beasts[0].hurt === g.time + MATE_HEAL); assert.ok(!run({ type: "beast", op: "call", id: "lushu" }).ok, "it heals");
  for (let i = 0; i < 3; i++) assert.ok(run({ type: "beast", op: "feed", id: "lushu" }).ok); assert.ok(run({ type: "beast", op: "ride", id: "lushu" }).ok, "fed, it is well again sooner");
});

test("ridden it lends its speed, and one that has no seat is not ridden; let go it is gone; a save keeps them", () => {
  const h = start("ride"), { g, m, p, run } = h; win(h, "lushu"); win(h, "xingxing"); const a = g.fighter("p").gives; assert.ok(run({ type: "beast", op: "ride", id: "lushu" }).ok); const b = g.fighter("p").gives; assert.ok(b.attack > a.attack && b.dodge > a.dodge);
  assert.ok(!run({ type: "beast", op: "ride", id: "xingxing" }).ok); assert.ok(run({ type: "beast", op: "call", id: "xingxing" }).ok, "ride one, lead another"); assert.ok(m.ride && m.ally.mate);
  const again = Game.load(JSON.parse(JSON.stringify(g.save(true)))); again.apply({ type: "tick", player: "p" }, 0); const q = again.players.get("p").martial; assert.equal(q.beasts.length, 2); assert.equal(q.ally.mate, "xingxing");
  assert.ok(run({ type: "beast", op: "free", id: "lushu" }).ok); assert.ok(!m.ride && m.beasts.length === 1); assert.ok(run({ type: "unhire" }).ok); assert.ok(!m.ally); assert.ok(!p.martial.fight);
  assert.equal(run({ type: "beast", op: "call", id: "constructor" }).ok, false);
});

test("every kind is a real beast with bodies enough, and none outgrows its master", () => {
  for (const k of MATES) { const n = C.npcs.get(k.id); assert.ok(n?.beast && n.moves?.length && n.defend?.length, k.id); for (let i = 1; i <= MATE_BODIES; i++) assert.equal(C.npcs.get(`mate-${k.id}-${i}`).mateOf, k.id); assert.ok(grownMate(n, 10, 1e5).exp <= Math.max(6e4, n.exp * 0.6)); assert.ok(grownMate(n, 10, 1e9).exp > n.exp * 20); assert.ok(grownMate(n, 1, 1e9).exp < n.exp); }
});

test("a guest may do all that is his own: every action is allowed or named as the host's", () => {
  const src = fs.readFileSync("src/shared/game.ts", "utf8"), i = src.indexOf("export type Action"), end = src.indexOf(";\n\n", i), types = [...src.slice(i, end).matchAll(/type: ("\w+"(?: \| "\w+")*)/g)].flatMap((x) => x[1].match(/\w+/g));
  assert.ok(types.length > 90, String(types.length)); assert.deepEqual([...new Set(types)].filter((t) => !GUEST_ACTIONS.has(t) && !HOST_ONLY.includes(t)), []); for (const t of HOST_ONLY) assert.ok(!GUEST_ACTIONS.has(t), t);
});

test("whoever carries 獸糧 does not strike such a beast dead by accident; without it, or for an errand, he does", () => {
  const h = start("hold"), { g, p, m, run, tick } = h, z = g.npcs.get("lushu"); m.exp = 900000; for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: 250, pts: 0 }; p.x = z.x; p.y = z.y; run({ type: "kill", target: "鹿蜀" }); for (let i = 0; i < 30 && m.fight; i++) tick();
  assert.ok(!z.dead && z.m.faint > 6 && !m.fight, "it lies there"); let r; for (let i = 0; i < 12 && !m.beasts; i++) r = run({ type: "tame", target: "鹿蜀" }); assert.ok(m.beasts, r?.message);
  delete z.dead; z.m = g.martialOf(C.npcs.get("lushu")); p.x = z.x; p.y = z.y; run({ type: "kill", target: "鹿蜀" }); for (let i = 0; i < 40 && !z.dead; i++) tick(); assert.ok(z.dead, "one is enough: the next is killed as ever");
});
