import { test } from "node:test"; import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js"), { inRing, MELEE_WAIT, MELEE_PAID } = await import("../dist/shared/rules/melee.js"), { C } = await import("../dist/shared/content.js");
const add = (g, id, exp = 20_000) => { g.addPlayer(id, id); g.apply({ type: "create", player: id, name: "甲" + id, race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get(id), m = p.martial, n = g.npcs.get("luomeng"); m.exp = exp; for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: 50, pts: 0 }; m.qi.cur = m.qi.eff = m.qi.max = 400; p.x = n.x; p.y = n.y; return p; };
const tick = (g, id) => g.apply({ type: "tick", player: id }, 0).events ?? [];
const seated = (g) => [...g.npcs.values()].filter((s) => s.seat || s.ring).length;
test("混戰台: alone, the empty seats are filled, each is at another, and one is left (owner 2026-12-26: 「三方互攻」, 「可以再多到五個」)", () => {
  const g = new Game("melee1"), p = add(g, "a");
  for (const n of [3, 5, 8]) {
    assert.ok(g.apply({ type: "melee", player: "a", op: "join", n }, 0).ok); const all = inRing(g, p); assert.equal(all.length, n); for (const x of all) { const t = g.fighter(x).m.fight; assert.ok(t && t.target !== x && all.includes(t.target) && !t.kill, x); }
    // one turns on whom one likes, but only on the stage
    const other = all.find((x) => x !== "a" && x !== p.martial.fight.target); assert.ok(g.apply({ type: "fight", player: "a", target: C.npcs.get(other).ids[0] }, 0).ok); assert.equal(p.martial.fight.target, other); assert.equal(g.apply({ type: "kill", player: "a", target: "敲鑼的老孟" }, 0).ok, false);
    let k = 0, seen = false; while (p.martial.trial && k++ < 300) { for (const e of tick(g, "a")) if (e.blow && !e.side) seen = true; p.martial.qi.cur = p.martial.qi.eff = 400; } // (kept whole, he is the last)
    assert.ok(k < 300 && seen, "the others fight each other"); assert.equal(p.martial.melee.won, [3, 5, 8].indexOf(n) + 1); assert.equal(p.martial.fight, undefined); assert.equal(seated(g), 0);
  }
  // worn down he is out, alive; and it pays so many times a day
  p.martial.melee.n = MELEE_PAID; const money = p.martial.money; g.apply({ type: "melee", player: "a", op: "join", n: 3 }, 0); p.martial.qi.cur = 40; tick(g, "a"); for (let i = 0; i < 3 && p.martial.trial; i++) tick(g, "a"); assert.equal(p.martial.trial, undefined); assert.ok(!p.martial.faint && p.martial.qi.cur > 100); assert.equal(p.martial.money, money);
  for (let i = 0; i < 300 && seated(g); i++) tick(g, "a"); assert.equal(seated(g), 0, "the stage is free again");
});
test("混戰台: players of one room step up beside each other; who goes, drops out or steps down is out (owner: 「不過連線有可能？」)", () => {
  const g = new Game("melee2"), a = add(g, "a"), b = add(g, "b"), c = add(g, "c"); assert.ok(g.apply({ type: "melee", player: "a", op: "join", n: 4 }, 0).ok); assert.equal(a.martial.fight, undefined, "it waits for others"); assert.ok(g.apply({ type: "melee", player: "b", op: "join" }, 0).ok); assert.equal(g.apply({ type: "melee", player: "b", op: "join" }, 0).ok, false);
  for (let i = 0; i <= MELEE_WAIT; i++) tick(g, "a"); const all = inRing(g, a); assert.equal(all.length, 4); assert.ok(all.includes("a") && all.includes("b")); assert.equal(g.apply({ type: "melee", player: "c", op: "join" }, 0).ok, false); assert.equal(g.apply({ type: "fight", player: "c", target: "甲a" }, 0).ok, false, "not from below");
  assert.ok(g.apply({ type: "fight", player: "a", target: "甲b" }, 0).ok); assert.equal(a.martial.fight.target, "b"); b.away = true; tick(g, "a"); assert.ok(!inRing(g, a).includes("b") && !b.martial.trial);
  const kept = Game.load(g.save()); assert.ok(kept.players.get("a").martial); for (let i = 0; i < 5; i++) kept.apply({ type: "tick", player: "a" }, 0);
  assert.ok(g.apply({ type: "halt", player: "a" }, 0).ok); assert.equal(a.martial.trial, undefined); assert.equal(a.martial.fight, undefined); for (let i = 0; i < 300 && seated(g); i++) tick(g, "c"); assert.equal(seated(g), 0); assert.equal(c.martial.fight, undefined);
  assert.ok(g.apply({ type: "melee", player: "c", op: "join", n: 1e9 }, 0).ok); assert.ok(g.apply({ type: "melee", player: "c", op: "leave" }, 0).ok); assert.equal(seated(g), 0);
});
test("混戰台: it grows with those who step up, to twelve (owner: 「多人後要可以按人數增加」)", () => {
  const g = new Game("melee3"), all = Array.from({ length: 14 }, (_, i) => add(g, "q" + i)); assert.ok(g.apply({ type: "melee", player: "q0", op: "join", n: 3 }, 0).ok); const oks = all.slice(1).map((_, i) => g.apply({ type: "melee", player: "q" + (i + 1), op: "join" }, 0).ok);
  assert.equal(oks.filter(Boolean).length, 11); assert.ok(!all[13].martial.trial); for (let i = 0; i < 12 && !inRing(g, all[0]).length; i++) tick(g, "q0"); assert.equal(inRing(g, all[0]).length, 12); assert.ok(!inRing(g, all[0]).some((x) => g.npcs.has(x)), "no seat is empty");
  let k = 0; while (seated(g) && k++ < 600) tick(g, "q0"); assert.ok(k < 600, "it ends (357 to 447 heartbeats in six worlds)"); assert.ok(all.every((p) => !p.martial.trial && !p.martial.fight && !p.martial.faint)); assert.equal(all.reduce((n, p) => n + (p.martial.melee?.won ?? 0), 0), 1, "one wins");
});
