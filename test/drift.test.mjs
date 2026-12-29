// 流沙河 (rules/drift.ts): the sand goes by the clock, one can always get over, stopping sinks, and by night the skull makes a raft.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { DRIFTS } from "../dist/shared/data/drifts.js";
import { driftMarks, rafted, riverAt, sandAt } from "../dist/shared/rules/drift.js";
import { FIND_TURN } from "../dist/shared/rules/forage.js";
import { clockAt } from "../dist/shared/time.js";

const D = DRIFTS[0], begin = (seed = "drift") => { const g = new Game(seed); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿沙", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); while (clockAt(g.time).night) g.time++; return { g, p, m: p.martial, act: (a) => g.apply({ player: "p", ...a }, 0) }; };
const names = new Map(), at = (g, x, y) => { const k = `${x},${y}`; if (!names.has(k)) names.set(k, g.world.placeAt(x, y)?.room); return names.get(k); }, // (interiors lie at the same squares in every world)
  MOVES = [["n", 0, -1], ["s", 0, 1], ["e", 1, 0], ["w", -1, 0]];
/** A way over found by looking ahead: at most two steps a heartbeat (four seconds are enough for a thumb), never longer than it bears. */
function plan(g, from, goal) {
  const t0 = g.time, seen = new Set(), todo = [{ x: from.x, y: from.y, t: 0, left: 0, steps: 0, way: [] }];
  const sand = (x, y, t) => { g.time = t0 + t; const r = sandAt(g, x, y); g.time = t0; return r; };
  for (let i = 0; i < todo.length; i++) { const s = todo[i], k = [s.x, s.y, s.t, s.left, s.steps].join(); if (seen.has(k) || s.t > 60) continue; seen.add(k); const room = at(g, s.x, s.y); if (room === goal) return { way: s.way, t: s.t };
    if (s.steps < 2) for (const [d, dx, dy] of MOVES) { const x = s.x + dx, y = s.y + dy, r = at(g, x, y), spot = riverAt(g, x, y), old = riverAt(g, s.x, s.y); if (spot ? !sand(x, y, s.t) : ![D.near, D.far, "lsx_liang"].includes(r)) continue; todo.push({ x, y, t: s.t, steps: s.steps + 1, left: !spot ? 0 : old && old.part === spot.part && old.n === spot.n ? s.left : D.sinks, way: [...s.way, d] }); }
    const spot = riverAt(g, s.x, s.y); let x = s.x; if (spot) { if (s.left <= 1) continue; g.time = t0 + s.t + 1; if (Math.floor(g.time / spot.row.every) !== Math.floor((g.time - 1) / spot.row.every)) x += spot.row.dir; g.time = t0; if (at(g, x, s.y) !== room || !sand(x, s.y, s.t + 1)) continue; }
    todo.push({ x, y: s.y, t: s.t + 1, steps: 0, left: spot ? s.left - 1 : 0, way: [...s.way, "."] }); }
}
test("from any time one can get over within two minutes, there and back, and it is done as planned", () => {
  let long = 0, n = 0; for (const seed of ["drift", "hello", "fangcun", "a", "b"]) { const { g, p, m, act } = begin(seed); for (let k = 0; k < 6; k++) {
    g.time += 7; while (clockAt(g.time).night) g.time++; const f = g.world.places.findRoom(k % 2 ? D.far : D.near); p.x = f.x + 5; p.y = f.y; const got = plan(g, p, k % 2 ? D.near : D.far); assert.ok(got, `${seed} ${k}`); long += got.t; n++; const qi = m.qi.cur;
    for (const w of got.way) { const r = act(w === "." ? { type: "tick" } : { type: "move", dir: w }); assert.ok(r.ok, JSON.stringify(r)); } assert.equal(at(g, p.x, p.y), k % 2 ? D.near : D.far); assert.ok(m.qi.cur >= qi, "dry"); } }
  assert.ok(long / n < 25, `${long / n}`);
});
test("stopping sinks after a warning; water sinks at once; one is pulled out where it is told", () => {
  const { g, p, m, act } = begin(), a = g.world.places.findRoom("lsx_a"); m.exp = 5000; const start = () => { for (let k = 0; k < 40; k++, g.time++) for (let i = 3; i < 8; i++) { p.x = a.x + i; p.y = a.y + 3; if (sandAt(g, p.x, p.y - 1)) return true; } };
  assert.ok(start()); assert.ok(act({ type: "move", dir: "n" }).ok); const said = []; let n = 0; while (riverAt(g, p.x, p.y) && n++ < 20) said.push(...(act({ type: "tick" }).events ?? []).filter((e) => e.to === "p").map((e) => e.text)); assert.ok(n <= D.sinks); assert.equal(at(g, p.x, p.y), "lsx_an"); assert.ok(m.qi.cur < m.qi.max && m.qi.cur > 0);
  let wet; for (let i = 0; i < 11 && !wet; i++) { p.x = a.x + i; p.y = a.y + 3; wet = !sandAt(g, p.x, p.y - 1); } assert.ok(act({ type: "move", dir: "n" }).events.some((e) => e.scene)); assert.equal(at(g, p.x, p.y), "lsx_an");
  const b = g.world.places.findRoom("lsx_b"); for (let i = 0; i < 11; i++) { const l = g.world.places.findRoom("lsx_liang"); p.x = l.x + 2; p.y = l.y; if (!sandAt(g, p.x, b.y + 2)) break; g.time++; } act({ type: "move", dir: "n" }); assert.equal(at(g, p.x, p.y), "lsx_liang", "from the far half one gets back to the ridge");
});
test("by night, with the skull, it bears one all the way, and nothing drifts", () => {
  const { g, p, act } = begin(), f = g.world.places.findRoom("lsx_an"); p.inventory.jiugulou = 1; assert.ok(!rafted(g, p)); while (!clockAt(g.time).night) g.time++; assert.ok(rafted(g, p)); p.x = f.x + 5; p.y = f.y; assert.equal(driftMarks(g, p)[0].state, "raft");
  for (let i = 0; i < 8; i++) { const x = p.x; assert.ok(act({ type: "move", dir: "n" }).ok); for (let k = 0; k < 9; k++) act({ type: "tick" }); assert.equal(p.x, x); } assert.equal(at(g, p.x, p.y), "lsx_bian");
});
test("the door is on the bank, nothing else has moved, the way back is only from the far side; paid once a turn", () => {
  const g = new Game("same", CURRENT_GEN), o = new Game("same", 60); for (const r of ["lsh2_bank", "xzd_tou", "hfl_dong", "wdn_in"]) assert.deepEqual(g.world.places.findRoom(r), o.world.places.findRoom(r), r); assert.ok(!o.world.places.findRoom("lsx_an"));
  const { g: h, p, m, act } = begin("pay"); m.exp = 9000; const j = h.world.places.findRoom("lsh2_dukou"); p.x = j.x - 1; p.y = j.y; assert.ok(act({ type: "move", dir: "e" }).ok); assert.equal(at(h, p.x, p.y), "lsx_in"); act({ type: "move", dir: "n" }); assert.equal(at(h, p.x, p.y), "lsx_an");
  const go = () => { const w = plan(h, p, D.far); for (const x of w.way) act(x === "." ? { type: "tick" } : { type: "move", dir: x }); }, sum = () => m.exp + (m.insight ?? 0); let was = sum(); go(); assert.ok(sum() - was > 50); const f = h.world.places.findRoom("lsx_an"); p.x = f.x + 5; p.y = f.y; while (clockAt(h.time).night) h.time++; was = sum(); go(); assert.ok(sum() - was < 50, "not again"); assert.ok(FIND_TURN > 0);
  const q = h.world.places.findRoom("lsx_yuan"); p.x = q.x - 1; p.y = q.y; act({ type: "move", dir: "e" }); assert.equal(at(h, p.x, p.y), "lsh2_path");
});
