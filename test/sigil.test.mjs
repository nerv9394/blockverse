// 符紋 (owner 2026-12-28): drawn by the finger, seen in the world, learnt, and worth more with the level
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { C } from "../dist/shared/content.js";
import { ANSWERS, MARKS, OVER, SIGILS, SIGIL_FX } from "../dist/shared/data/sigils.js";
import { answered, SIGIL_TICKS, levelWorth, markHere, packed, readSigil, unpacked } from "../dist/shared/rules/sigil.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
const line = (id, f = (p) => p) => MARKS.find((m) => m.id === id).line.map(([x, y]) => f([x * 0.6 + 15, y * 0.6 + 15]));
function start() { const g = new Game("sigil", CURRENT_GEN); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿符", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); return { g, p, m: p.martial, run: (a) => g.apply({ player: "p", ...a }, 0) }; }

test("each mark is read as itself, either way round and drawn askew, and a scrawl as nothing", () => {
  for (const m of MARKS) { for (const f of [(p) => p, ([x, y]) => [x + 5 * Math.sin(y), y + 4 * Math.cos(x)], ([x, y]) => [x * 0.99 - y * 0.12 + 10, x * 0.12 + y * 0.99]]) { const r = readSigil(unpacked(packed([line(m.id, f)]))); assert.deepEqual(r.of, [m.id]); } assert.deepEqual(readSigil([line(m.id).reverse()]).of, [m.id]); }
  for (const s of [[[10, 50], [40, 50], [70, 50], [90, 50]], [[10, 90], [50, 10], [90, 90], [91, 91]], [[10, 10], [30, 50], [50, 90], [70, 50], [90, 10]], Array.from({ length: 30 }, (_, i) => [50 + 30 * Math.cos(i / 4.6), 50 + 30 * Math.sin(i / 4.6)])]) assert.deepEqual(readSigil([s]).of, []);
  for (const bad of ["", "12", "abcd", "1234/", "1234/1234/1234", 7, undefined, "0".repeat(5000)]) assert.equal(unpacked(bad), undefined);
  for (const s of SIGILS) { assert.equal(readSigil(s.of.map((x) => line(x))).sigil.id, s.id); assert.ok(SIGIL_FX[s.id]); }
});
test("it must be learnt and there must be paper; the level says what it is worth and which will lie together; it fades", () => {
  const { g, p, m, run } = start(), fire = packed([line("fire")]);
  assert.ok(!run({ type: "sigil", op: "draw", path: fire }).ok, "not learnt"); m.skills.fuwen = { lv: 1, pts: 0 }; assert.ok(!run({ type: "sigil", op: "draw", path: fire }).ok, "no paper"); p.inventory.huangzhi = 9;
  assert.ok(!run({ type: "sigil", op: "draw", path: "10101111" }).ok); assert.equal(p.inventory.huangzhi, 9, "a failure costs nothing");
  const r = run({ type: "sigil", op: "draw", path: fire }); assert.ok(r.ok, r.message); assert.equal(p.inventory.huangzhi, 8); assert.ok(g.fighter("p").harm > 0); assert.equal(g.fighter("p").leaves.id, "burning"); const low = m.sigil.worth;
  assert.ok(!run({ type: "sigil", op: "draw", path: packed([line("fire"), line("wind")]) }).ok, "too deep yet"); assert.equal(p.inventory.huangzhi, 8);
  m.skills.fuwen.lv = 60; run({ type: "sigil", op: "draw", path: fire }); assert.ok(m.sigil.worth > low * 2); assert.ok(run({ type: "sigil", op: "draw", path: packed([line("wind"), line("fire")]) }).ok); assert.equal(m.sigil.id, "wildfire"); assert.ok(g.fighter("p").quick > 0);
  for (let i = 0; i <= SIGIL_TICKS; i++) run({ type: "tick" }); assert.equal(m.sigil, undefined); assert.equal(g.fighter("p").harm, undefined); assert.ok(levelWorth(0) === 0 && levelWorth(1) > 8 && levelWorth(500) === 40);
});
test("the marks and the hints stand where they are said to be, and who teaches is found in the first town", () => {
  const { g, p, m, run } = start(), all = [...MARKS.map((x) => [x.id, x.at]), ...SIGILS.filter((s) => s.clue).map((s) => [s.id, s.clue.at])]; assert.equal(all.length, 6);
  for (const [id, room] of all) { const at = g.world.places.findRoom(room); assert.ok(at, room); p.x = at.x; p.y = at.y; assert.equal(markHere(g, p)?.id, id, room); assert.ok(run({ type: "sigil", op: "see" }).ok); assert.ok(m.marks.includes(id)); }
  const n = C.npcs.get("shuoshu"); assert.ok(n.teaches.includes("fuwen") && n.sells.includes("huangzhi")); const z = g.npcs.get("shuoshu"); p.x = z.x; p.y = z.y; assert.ok(run({ type: "learn", target: n.name, skill: "fuwen" }).ok); assert.ok(m.skills.fuwen);
  for (const x of [...MARKS.flatMap((k) => [k.name, k.do, k.look, k.where]), ...SIGILS.flatMap((s) => [s.name, s.tells, ...(s.clue ? [s.clue.do, s.clue.look] : [])])]) assert.ok(LOCALE_EN.dict[x], x);
});
test("places answer the right mark once, and only that; what is wrong with them is told in both languages", () => {
  const { g, p, m, run } = start(); m.skills.fuwen = { lv: 60, pts: 0 }; m.exp = 90000; p.inventory.huangzhi = 99; const rooms = new Set(); let n = 0;
  for (const a of ANSWERS) {
    assert.ok(!rooms.has(a.at)); rooms.add(a.at); const at = g.world.places.findRoom(a.at) ?? (() => { for (let x = -12; x < 13; x++) for (let y = -12; y < 13; y++) if (g.world.placeAt(x, y)?.room === a.at) return { x, y }; })(); assert.ok(at, a.at); p.x = at.x; p.y = at.y;
    const h = markHere(g, p); assert.equal(h.answer?.id, a.id, a.at); const draw = (s) => { const r = run({ type: "sigil", op: "draw", path: packed(s.of.map((x) => line(x))) }); return { message: [r.message, ...(r.events ?? []).map((e) => e.text)].join("") }; }, right = SIGILS.find((s) => s.id === a.of[0]), wrong = SIGILS.find((s) => !a.of.includes(s.id) && s.of[0] !== right.of[0]);
    assert.ok(!m.marks?.includes(`done-${a.id}`)); assert.ok(!draw(wrong).message.includes(a.text)); assert.equal(answered(m), n); assert.ok(draw(right).message.includes(a.text), a.id); assert.equal(answered(m), ++n); assert.ok(!draw(right).message.includes(a.text), "once"); for (const x of [a.do, a.look, a.text]) assert.ok(LOCALE_EN.dict[x], x);
  }
});
test("修士 answer a mark with one of their own, water beats fire, fire wind, wind water; to one who draws none nothing is done", () => {
  const { g, p, m, run } = start(), z = g.npcs.get("shengongbao") ?? [...g.npcs.values()].find((n) => C.npcs.get(n.id).tags?.includes("修士")); for (const k of ["unarmed", "dodge", "parry", "force"]) m.skills[k] = { lv: 100, pts: 0 }; m.exp = 2e6; m.skills.fuwen = { lv: 60, pts: 0 }; p.inventory.huangzhi = 99; p.x = z.x; p.y = z.y; z.m ??= g.martialOf(C.npcs.get(z.id));
  const keep = () => { m.qi = { cur: 1e6, eff: 1e6, max: 1e6 }; z.m.qi = { cur: 1e6, eff: 1e6, max: 1e6 }; delete m.stun; delete z.m.stun; }; keep(); assert.ok(run({ type: "fight", target: C.npcs.get(z.id).name }).ok);
  for (let i = 0; i < 25; i++) { keep(); run({ type: "tick" }); } assert.equal(z.m.sigil, undefined);
  let seen = 0; for (let i = 0; i < 90 && !seen; i++) { keep(); if (!m.sigil) run({ type: "sigil", op: "draw", path: packed([line("fire")]) }); run({ type: "tick" }); if (z.m.sigil) seen++; } assert.ok(seen); assert.ok(g.fighter(z.id).mark); assert.deepEqual([OVER.water, OVER.fire, OVER.wind], ["fire", "wind", "water"]);
});
