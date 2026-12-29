// 斜谷棧道 (rules/planks.ts): always a way over, the marks never lie, a fall costs a climb, footprints and gaps stay for everybody.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { BREAKS, HOLDS, PLANK_ROADS } from "../dist/shared/data/planks.js";
import { brokenAt, holding, leapChance, plankAt, plankMarks, troddenAt } from "../dist/shared/rules/planks.js";
import { FIND_TURN } from "../dist/shared/rules/forage.js";
import { clockAt } from "../dist/shared/time.js";

const R = PLANK_ROADS[0], begin = (seed = "planks") => { const g = new Game(seed); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿板", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); while (clockAt(g.time).night) g.time++; return { g, p, m: p.martial, act: (a) => g.apply({ player: "p", ...a }, 0) }; };
const room = (g, p, r) => { const f = g.world.places.findRoom(r); p.x = f.x; p.y = f.y; };
const sure = (b) => b.state === "trod" || (b.state === "sign" && HOLDS.includes(b.text));
/** Cross by the marks alone: the nearest plank further on that people have used. */
const cross = (g, p, act) => {
  const start = g.world.places.findRoom("xzd_tou"); let best;
  const seen = new Set(), todo = [[start, []]]; for (let i = 0; i < 5; i++) todo.push([{ x: start.x + i, y: start.y }, []]);
  while (todo.length) { const [at, way] = todo.shift(), k = `${at.x},${at.y}`; if (seen.has(k)) continue; seen.add(k); const r = g.world.placeAt(at.x, at.y).room; if (r === R.far) { best = way; break; } p.x = at.x; p.y = at.y;
    const marks = plankMarks(g, p); for (const [d, dx, dy] of [["n", 0, -1], ["s", 0, 1], ["e", 1, 0], ["w", -1, 0]]) { const x = at.x + dx, y = at.y + dy, rr = g.world.placeAt(x, y)?.room, b = marks.find((q) => q.dir === d); if (b ? sure(b) : ["xzd_tou", "xzd_yao", "xzd_kan", R.far].includes(rr)) todo.push([{ x, y }, [...way, [at, d]]]); } }
  assert.ok(best, "there is a way"); p.x = best[0][0].x; p.y = best[0][0].y; const said = []; for (const [, d] of best) { const r = act({ type: "move", dir: d }); assert.ok(r.ok); said.push(...(r.events ?? []).map((e) => e.text)); } return said;
};
test("there is a way in every turn, and not every plank is one", () => {
  for (let seed = 1; seed < 40; seed++) for (let turn = 0; turn < 20; turn++) for (let part = 0; part < 2; part++) {
    const ok = holding(seed, turn, part, 5, 5), seen = new Set(), todo = [...ok].filter((k) => k.endsWith(",4")); while (todo.length) { const k = todo.pop(); if (seen.has(k)) continue; seen.add(k); const [x, y] = k.split(",").map(Number); for (const q of [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`]) if (ok.has(q)) todo.push(q); }
    assert.ok([0, 1, 2, 3, 4].some((x) => seen.has(`${x},0`)), `${seed} ${turn} ${part}`); assert.ok(ok.size >= 5 && ok.size <= 20);
  }
});
test("who reads the marks gets across dry, is paid once a turn, and leaves footprints others may follow", () => {
  const { g, p, m, act } = begin(); m.exp = 5000; const exp = m.exp, qi = m.qi.cur, said = cross(g, p, act); assert.ok(m.qi.cur >= qi); assert.ok(m.exp + (m.insight ?? 0) > exp); assert.equal(said.filter((t) => t.startsWith("你走過來了")).length, 1);
  const after = m.exp + (m.insight ?? 0); cross(g, p, act); assert.equal(m.exp + (m.insight ?? 0), after);
  const again = Game.load(g.save()); let prints = 0; for (const k of again.searched.keys()) if (k.startsWith("kt:")) { const [x, y] = k.slice(3).split(",").map(Number); assert.ok(troddenAt(again, x, y)); prints++; } assert.ok(prints >= 10);
  g.time += FIND_TURN; assert.ok(![...g.searched.keys()].filter((k) => k.startsWith("kt:")).some((k) => troddenAt(g, ...k.slice(3).split(",").map(Number))), "the rain washes them off");
});
test("a bad plank breaks once: a fall, or a leap back for the light of foot", () => {
  const { g, p, m, act } = begin(), a = g.world.places.findRoom("xzd_a"); const bad = () => { for (let i = 0; i < 5; i++) { p.x = a.x + i; p.y = a.y + 5; const b = plankMarks(g, p).find((q) => q.dir === "n"); if (b.state === "sign" && BREAKS.includes(b.text)) return b; } };
  m.skills.dodge = { lv: 0, xp: 0 }; let b = bad(); assert.ok(b); const qi = m.qi.cur; act({ type: "move", dir: "n" }); assert.equal(g.world.placeAt(p.x, p.y).room, "xzd_di"); assert.equal(p.y, b.y); assert.ok(m.qi.cur < qi && m.qi.cur > 0); assert.ok(brokenAt(g, b.x, b.y));
  p.x = b.x; p.y = b.y + 1; const r = act({ type: "move", dir: "n" }); assert.ok(!r.ok && /斷了/.test(r.message));
  // the way back up, on foot
  p.x = a.x - R.drop; p.y = a.y; for (let i = 0; i < 5; i++) assert.ok(act({ type: "move", dir: "s" }).ok); assert.ok(act({ type: "move", dir: "e" }).ok && act({ type: "move", dir: "e" }).ok); assert.equal(g.world.placeAt(p.x, p.y).room, "xzd_tou");
  m.skills.dodge = { lv: 300, xp: 0 }; assert.ok(leapChance(p) > 0.5); let leapt = 0, fell = 0; for (let t = 0; t < 60; t++) { g.time += FIND_TURN; while (clockAt(g.time).night) g.time++; b = bad(); if (!b) continue; const from = [p.x, p.y]; act({ type: "move", dir: "n" }); if (p.x === from[0] && p.y === from[1]) leapt++; else fell++; } assert.ok(leapt > 10 && fell > 5, `${leapt} ${fell}`);
});
test("by night the marks cannot be read, but with a light", () => {
  const { g, p, act } = begin(); room(g, p, "xzd_tou"); while (!clockAt(g.time).night) g.time++; assert.equal(plankMarks(g, p)[0].state, "dark"); p.inventory.yeguangpei = 1; assert.ok(act({ type: "wear", item: "yeguangpei" }).ok); assert.equal(plankMarks(g, p)[0].state, "sign");
});
test("the door leads in and out, nothing else has moved, and an older world takes it in", () => {
  const g = new Game("same", CURRENT_GEN), o = new Game("same", 59); for (const r of ["xgu_ground", "hfl_dong", "wd_men", "dn_in", "xzd_tou"]) { const a = g.world.places.findRoom(r), b = o.world.places.findRoom(r); if (r === "xzd_tou") assert.ok(a && !b); else assert.deepEqual(a, b, r); }
  for (let y = -60; y < 60; y += 3) for (let x = -200; x < -100; x += 3) if (!g.world.placeAt(x, y)?.to) assert.equal(g.world.get(x, y), o.world.get(x, y));
  o.addPlayer("p", "p"); o.apply({ type: "create", player: "p", name: "阿舊", race: "human", gender: "male", roll: 5, total: true }, 0); const up = Game.upgrade(JSON.parse(JSON.stringify(o.save()))); assert.equal(up.world.gen ?? CURRENT_GEN, CURRENT_GEN); assert.ok(up.npcs.has("xzd-laojiang"));
  const p = up.players.get("p"), d = up.world.places.findRoom("xgu_zhandao"); p.x = d.x - 1; p.y = d.y; assert.ok(up.apply({ type: "move", player: "p", dir: "e" }, 0).ok); assert.equal(up.world.placeAt(p.x, p.y).room, "xzd_in"); assert.ok(!plankAt(up, p.x, p.y));
  up.apply({ type: "move", player: "p", dir: "s" }, 0); assert.ok(up.world.placeAt(p.x, p.y).room.startsWith("xgu_"));
});
