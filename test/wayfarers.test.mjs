// 路上遇人 (rules/wayfarers.ts): nobody stops one, nobody has to be fought, and who was answered remembers.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { WAYFARERS } from "../dist/shared/data/wayfarers.js";
import { AGAIN_DAYS, WAY_FIRST, WAY_STAY, waysideHere, wayStep } from "../dist/shared/rules/wayfarers.js";
import { DAY } from "../dist/shared/rules/home.js";
function hero() {
  const g = new Game("wayside", 61); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.exp = 20_000; for (const k of ["unarmed", "dodge", "parry", "force"]) m.skills[k] = { lv: 50, pts: 0 }; m.money = 1e5;
  const wild = []; for (let x = 20; x < 400 && wild.length < 60; x++) if (!g.world.placeAt(x, 40)) wild.push([x, 40]);
  const walk = (n) => { for (let i = 0; i < n && !waysideHere(m); i++) { [p.x, p.y] = wild[i % wild.length]; wayStep(g, p); } };
  const t = C.places.list().find((q) => q.name === "青石鎮"), at = g.world.places.findRoom("square"); return { g, p, m, walk, town: () => { p.x = at.x; p.y = at.y; } };
}
test("every one of them has two ways at least, things that exist, and English for all he says", () => {
  const en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t"))), ids = new Set(); assert.ok(WAYFARERS.length >= 20);
  for (const x of WAYFARERS) {
    assert.ok(!ids.has(x.id)); ids.add(x.id); assert.ok(x.ways.length >= 2); assert.equal(x.again.was.length, x.ways.length, x.id); assert.ok(x.ways.some((y) => !y.spar && !y.item && !y.money), `${x.id}: one way is free and without a fight`);
    for (const y of x.ways) for (const i of [y.item, y.gives?.item]) if (i) assert.ok(C.items.get(i), i); if (x.gift) assert.ok(C.items.get(x.gift.item));
    for (const t of [x.name, x.seen, x.text, x.line, x.again.text, ...x.again.was, ...x.ways.flatMap((y) => [y.do, y.text, y.spar?.won, y.spar?.lost])]) if (t) assert.ok(en.get(t), t);
  }
});
test("none on a short way; on a long one somebody, who is left behind without a loss", () => {
  const { g, p, m, walk } = hero(); walk(WAY_FIRST - 1); assert.ok(!waysideHere(m)); walk(300); const first = waysideHere(m); assert.ok(first && !first.again); assert.ok(!m.fight && !m.trial);
  const was = JSON.stringify([m.exp, m.money, m.virtue, p.inventory]); for (let i = 0; i < WAY_STAY; i++) wayStep(g, p); assert.ok(!waysideHere(m)); assert.equal(JSON.stringify([m.exp, m.money, m.virtue, p.inventory]), was); assert.ok(!g.apply({ type: "wayside", player: "p", n: 0 }, 0).ok);
  walk(2000); assert.notEqual(waysideHere(m).x.id, first.x.id, "another one next");
});
test("all of them are met, answered and met again in a town, once each; a save keeps it", () => {
  const { g, p, m, walk, town } = hero(); const seen = new Set();
  for (let i = 0; i < WAYFARERS.length; i++) {
    walk(3000); const w = waysideHere(m); assert.ok(w, `the ${i}th`); assert.ok(!seen.has(w.x.id)); seen.add(w.x.id); const n = w.x.ways.findIndex((y) => !y.spar && !y.item); const r = g.apply({ type: "wayside", player: "p", n }, 0); assert.ok(r.ok, r.message); assert.ok(!waysideHere(m)); assert.equal(m.wayside.met[w.x.id][0], n);
  }
  walk(4000); assert.ok(!waysideHere(m), "no more of them");
  town(); for (let i = 0; i < 50; i++) wayStep(g, p); assert.ok(!waysideHere(m), "not so soon"); g.time += AGAIN_DAYS * DAY;
  const at = { x: p.x, y: p.y }; for (let i = 0, k = 0; i < 9000 && k < seen.size; i++) { p.x = at.x + (i % 7) - 3; p.y = at.y + (Math.floor(i / 7) % 7) - 3; wayStep(g, p); if (waysideHere(m)) { assert.ok(waysideHere(m).again); assert.ok(g.apply({ type: "wayside", player: "p", n: 0 }, 0).ok); k++; } }
  assert.ok(Object.values(m.wayside.met).every((x) => x[2] === 1)); const q = Game.load(JSON.parse(JSON.stringify(g.save()))).players.get("p").martial; assert.deepEqual(q.wayside.met, m.wayside.met);
  m.wayside.on = { id: "nobody", left: 5 }; assert.ok(!waysideHere(m)); wayStep(g, p);
});
test("a bout only for who asks for it, to half of one's 氣, and won or lost he has been met", () => {
  for (const won of [true, false]) {
    const { g, p, m, walk } = hero(); walk(900); const x = WAYFARERS.find((y) => y.ways.some((w) => w.spar)), n = x.ways.findIndex((w) => w.spar); m.wayside.on = { id: x.id, left: 10 }; m.qi.cur = m.qi.eff = m.qi.max;
    const r = g.apply({ type: "wayside", player: "p", n }, 0); assert.ok(r.ok, r.message); const foe = g.npcs.get(m.trial.npc); assert.ok(foe.id.startsWith("lushang-")); const said = [];
    for (let i = 0; i < 300 && m.trial; i++) { if (won) { m.qi.cur = m.qi.max; foe.m.qi.cur = Math.min(foe.m.qi.cur, 1); } else { m.qi.cur = Math.min(m.qi.cur, Math.ceil(m.qi.max * 0.3)); foe.m.qi.cur = foe.m.qi.max; } said.push(...(g.apply({ type: "tick", player: "p" }, 0).events ?? [])); }
    assert.ok(!m.trial); const e = said.find((y) => y.way); assert.equal(e.way, x.id); assert.ok(e.text.includes(won ? x.ways[n].spar.won : x.ways[n].spar.lost)); assert.equal(m.wayside.met[x.id][0], n); assert.ok(!waysideHere(m));
  }
});
