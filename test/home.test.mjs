import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { C, checkContent } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { CROPS, HOUSES, HOME_TILES, SHAPES, WORKS, CARAVAN_SAYS } from "../dist/shared/data/home.js";
import { APART, DAY, FAR_OFF, caravanOf, cropLeft, homeAt, homeOf, homesMoved, noHome, storedOf, workAt } from "../dist/shared/rules/home.js";
import { FOLK, TOGETHER } from "../dist/shared/data/neighbours.js";
import { GIFT_DAYS, ROOM, callerOf, finds, folkAt, folkLines, folkOf, giftDue, pairOf, stepDue, stepText, strangers } from "../dist/shared/rules/neighbours.js";
import { stove } from "../dist/shared/rules/forage.js";
import { noCamp } from "../dist/shared/rules/camp.js";

const born = (g, id, name) => { g.addPlayer(id, id); g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get(id); p.martial.exp = 5_000; return p; };
/** The nearest ground where he may settle. */
const settle = (g, p, from = 14) => { for (let r = from; r < 90; r++) for (let i = -r; i <= r; i++) for (const [x, y] of [[i, -r], [i, r], [-r, i], [r, i]]) { p.x = x; p.y = y; if (!noHome(g, p)) return true; } return false; };
const load = (p, needs) => { for (const [k, n] of Object.entries(needs)) p.inventory[k] = (p.inventory[k] ?? 0) + n; };
const made = (seed = "home") => {
  const g = new Game(seed), p = born(g, "p", "阿木"), act = (a, who = "p") => g.apply({ type: "home", player: who, ...a }, 0); assert.ok(settle(g, p)); load(p, HOUSES[0].needs); const r = act({ op: "found", name: "聽雨軒" }); assert.ok(r.ok, r.message); return { g, p, act, h: homeOf(g, p) };
};
/** Stands on an empty cell of the ground. */
const empty = (g, p, h, n = 0) => { const R = HOUSES[h.lv - 1].reach; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const x = h.x + i, y = h.y + j; if ((i || j) && !workAt(h, x, y) && C.tiles.get(g.world.get(x, y)).walkable && n-- <= 0) { p.x = x; p.y = y; return; } } assert.fail("no room"); };

test("a home stands in open country well away from any town, wants its materials, and there is one to a character", () => {
  assert.deepEqual(checkContent(), []);
  const g = new Game("home"), p = born(g, "p", "阿木"), act = (a, who = "p") => g.apply({ type: "home", player: who, ...a }, 0);
  load(p, HOUSES[0].needs); assert.match(noHome(g, p), /太近/); assert.ok(!act({ op: "found", name: "x" }).ok, "not in town"); assert.ok(settle(g, p));
  for (let j = -FAR_OFF; j <= FAR_OFF; j++) for (let i = -FAR_OFF; i <= FAR_OFF; i++) assert.ok(!g.world.placeAt(p.x + i, p.y + j)?.place);
  for (const name of ["", "   ", "很".repeat(30), undefined]) assert.ok(!act({ op: "found", name }).ok); p.inventory.planks = 3; assert.match(act({ op: "found", name: "聽雨軒" }).message, /材料不夠/); assert.equal(p.inventory.planks, 3, "nothing taken"); p.inventory.planks = 16; p.inventory.stone = 8;
  assert.ok(act({ op: "found", name: "聽雨軒" }).ok); assert.ok(!p.inventory.planks && !p.inventory.stone); assert.equal(g.world.get(p.x, p.y), "w-wu"); assert.match(noHome(g, p), /已經/);
  const q = born(g, "q", "阿石"); q.x = p.x + APART - 1; q.y = p.y; assert.ok(noHome(g, q)); assert.ok(settle(g, q, 30)); load(q, HOUSES[0].needs); assert.ok(act({ op: "found", name: "石屋" }, "q").ok); assert.ok(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) >= APART);
});
test("nobody else digs or builds on it, and what stands there is not built over", () => {
  const { g, p, act, h } = made(), q = born(g, "q", "阿石"); q.x = h.x + 1; q.y = h.y; g.world.set(h.x + 2, h.y, "tree"); q.inventory.planks = 5;
  assert.match(g.apply({ type: "dig", player: "q", x: h.x + 2, y: h.y }, 0).message, /阿木/); assert.match(g.apply({ type: "place", player: "q", x: h.x + 1, y: h.y + 1, item: "planks" }, 0).message, /阿木/); assert.ok(!act({ op: "build", id: "zao" }, "q").ok);
  q.x = h.x; q.y = h.y; q.martial.jing.cur = 5; assert.match(g.apply({ type: "sleep", player: "q" }, 0).message, /借宿/); delete q.martial.busy;
  // a guest in the house keeps nobody out; in the open one who is there does, and one who has left the game does not
  g.world.set(h.x + 1, h.y, "grass"); p.x = h.x + 1; p.y = h.y; assert.ok(g.apply({ type: "move", player: "p", dir: "w" }, 0).ok); assert.deepEqual([p.x, p.y], [h.x, h.y]);
  for (const [i, t] of [[5, "grass"], [6, "grass"]]) g.world.set(h.x + i, h.y, t); q.x = h.x + 6; q.y = h.y; p.x = h.x + 5; assert.ok(!g.apply({ type: "move", player: "p", dir: "e" }, 0).ok); q.gone = true; assert.ok(g.apply({ type: "move", player: "p", dir: "e" }, 0).ok); delete q.gone;
  p.x = h.x + 1; p.y = h.y; p.inventory.planks = 5; assert.ok(!g.apply({ type: "place", player: "p", x: h.x, y: h.y, item: "planks" }, 0).ok); for (let i = 0; i < 4; i++) g.apply({ type: "dig", player: "p", x: h.x + 2, y: h.y }, 0); assert.notEqual(g.world.get(h.x + 2, h.y), "tree");
});
test("each thing built does what it says", () => {
  const { g, p, act, h } = made(), m = p.martial;
  p.x = h.x; p.y = h.y; assert.equal(noCamp(g, p), undefined, "a bed of one's own"); m.jing.cur = 5; assert.ok(g.apply({ type: "sleep", player: "p" }, 0).ok); delete m.busy;
  for (const w of WORKS.filter((w) => w.from > 1)) { empty(g, p, h); load(p, w.needs); assert.match(act({ op: "build", id: w.id }).message, /瓦房/); }
  for (const x of HOUSES.slice(1)) { load(p, x.needs); empty(g, p, h); assert.ok(!act({ op: "raise" }).ok, "only in the house"); p.x = h.x; p.y = h.y; const r = act({ op: "raise" }); assert.ok(r.ok, r.message); } assert.ok(!act({ op: "raise" }).ok); assert.equal(h.lv, 3);
  assert.ok(!stove(g, h.x, h.y)); for (const w of WORKS) { empty(g, p, h); p.inventory = {}; assert.match(act({ op: "build", id: w.id }).message, /材料不夠/); load(p, w.needs); const r = act({ op: "build", id: w.id }); assert.ok(r.ok, `${w.id} ${r.message}`); assert.equal(g.world.get(p.x, p.y), `w-${w.id}`); empty(g, p, h); load(p, w.needs); if (!w.many) assert.ok(!act({ op: "build", id: w.id }).ok, "one is enough"); }
  assert.ok(stove(g, h.x, h.y)); assert.equal(h.works.length, WORKS.length);
  const w = h.works.find((x) => x.id === "zao"); p.x = w.x; p.y = w.y; p.inventory = {}; assert.ok(act({ op: "unbuild" }).ok); assert.equal(p.inventory.stone, 5); assert.ok(!stove(g, h.x, h.y)); assert.ok(!["constructor", "__proto__", "x", undefined].some((id) => act({ op: "build", id }).ok));
});
test("what is sown grows in its time, twice as slow away from home, and water makes it more", () => {
  const { g, p, act, h } = made(), pu = WORKS.find((w) => w.id === "pu"); empty(g, p, h); load(p, pu.needs); assert.ok(act({ op: "build", id: "pu" }).ok); const bed = workAt(h, p.x, p.y);
  for (const item of ["zheshi", "iron", "constructor", undefined]) assert.ok(!act({ op: "sow", item }).ok); assert.ok(!act({ op: "sow", item: "caoyao" }).ok, "he has none");
  p.inventory.caoyao = 1; assert.ok(act({ op: "sow", item: "caoyao" }).ok); assert.equal(p.inventory.caoyao, undefined); assert.ok(!act({ op: "reap" }).ok); g.time += CROPS.caoyao.days * DAY; h.works.push({ id: "jing", x: 9999, y: 9999 }); assert.equal(cropLeft(g, h, bed), 0); assert.ok(act({ op: "reap" }).ok); assert.equal(p.inventory.caoyao, 6); assert.ok(!act({ op: "reap" }).ok, "once");
  p.inventory.xuelian = 1; act({ op: "sow", item: "xuelian" }); g.time += CROPS.xuelian.days * DAY; assert.ok(!act({ op: "reap" }).ok, "far from the snow"); h.works.push({ id: "nuan", x: 9998, y: 9998 }); assert.ok(act({ op: "reap" }).ok, "under glass");
  // sowing is worth it, and no gold mine
  for (const [id, c] of Object.entries(CROPS)) { assert.ok(C.items.get(id), id); assert.ok(C.items.get(id).price * c.yield * 1.5 / c.days <= 250, id); }
});
test("the ground may be made over, on one's own land only; planted trees grow back", () => {
  const { g, p, act, h } = made(), m = p.martial; p.x = h.x; p.y = h.y; g.world.set(h.x + 1, h.y, "grass"); m.jing.cur = m.jing.eff = m.jing.max = 1000; p.inventory = { wood: 9, stone: 9, planks: 9, sand: 9 };
  assert.ok(act({ op: "shape", id: "pond", dir: "e" }).ok); assert.equal(g.world.get(h.x + 1, h.y), "water"); const sand = p.inventory.sand; assert.ok(act({ op: "shape", id: "flat", dir: "e" }).ok); assert.equal(p.inventory.sand, sand - 3); assert.equal(g.world.get(h.x + 1, h.y), "grass");
  for (const s of SHAPES) { assert.ok(C.tiles.get(s.tile), s.id); g.world.set(h.x + 1, h.y, s.tile === "grass" ? "field" : "grass"); const r = act({ op: "shape", id: s.id, dir: "e" }); assert.ok(r.ok, `${s.id} ${r.message}`); assert.equal(g.world.get(h.x + 1, h.y), s.tile); }
  g.world.set(h.x + 1, h.y, "grass"); act({ op: "shape", id: "tree", dir: "e" }); assert.ok(!act({ op: "shape", id: "flat", dir: "e" }).ok, "cut it first"); for (let i = 0; i < 4 && g.world.get(h.x + 1, h.y) === "tree"; i++) g.apply({ type: "dig", player: "p", x: h.x + 1, y: h.y }, 0); assert.notEqual(g.world.get(h.x + 1, h.y), "tree"); g.time += 2000; g.apply({ type: "tick", player: "p" }, 0); assert.equal(g.world.get(h.x + 1, h.y), "tree");
  p.x = h.x + HOUSES[0].reach; g.world.set(p.x + 1, p.y, "field"); assert.ok(!act({ op: "shape", id: "flat", dir: "e" }).ok, "the neighbour's is not one's own"); for (const dir of ["x", undefined]) assert.ok(!act({ op: "shape", id: "flat", dir }).ok); m.jing.cur = 1; assert.ok(!act({ op: "shape", id: "fence", dir: "w" }).ok, "tired");
});
test("the store keeps what is put in it, and no more than it holds", () => {
  const { g, p, act, h } = made(), w = WORKS.find((x) => x.id === "cang"); empty(g, p, h); load(p, w.needs); act({ op: "build", id: "cang" }); p.inventory = { stone: 300, "g-cubu": 5 };
  assert.ok(act({ op: "put", item: "g-cubu", count: 5 }).ok); assert.ok(act({ op: "put", item: "stone", count: 1e6 }).ok); assert.equal(storedOf(h), HOUSES[0].holds); assert.equal(p.inventory.stone, 300 - HOUSES[0].holds + 5); assert.ok(!act({ op: "put", item: "stone", count: 1 }).ok);
  for (const item of ["constructor", "nothing", undefined]) for (const op of ["put", "get"]) assert.ok(!act({ op, item, count: 1 }).ok); for (const count of [NaN, 1.5, "x"]) assert.ok(!act({ op: "get", item: "stone", count }).ok); act({ op: "get", item: "stone", count: -5 }); assert.equal(storedOf(h), HOUSES[0].holds - 1); assert.ok(!act({ op: "unbuild" }).ok, "not while it is full"); assert.ok(!act({ op: "leave", name: h.name }).ok);
});
test("a caravan stops every other day, pays well for what it lacks, as much as it wants and no more", () => {
  const { g, p, act, h } = made(); h.lv = 2; empty(g, p, h); load(p, WORKS.find((x) => x.id === "zhan").needs); assert.ok(act({ op: "build", id: "zhan" }).ok); let days = 0, seen = new Set();
  for (let d = 0; d < 20; d++) { g.time = d * DAY + 10; const c = caravanOf(g, h); if (!c) continue; days++; seen.add(c.town); assert.equal(new Set([...c.wants, ...c.brings].map((x) => x.id)).size, 5, "it never wants what it brings"); for (const x of [...c.wants, ...c.brings]) assert.ok(C.items.get(x.id) && x.price > 0); }
  assert.equal(days, 10); assert.ok(seen.size > 3); while (!caravanOf(g, h)) g.time += DAY; const c = caravanOf(g, h), x = c.wants[0], m = p.martial; p.inventory[x.id] = 5; h.store[x.id] = 100; const had = m.money; assert.ok(act({ op: "sell", item: x.id, count: 99 }).ok); assert.ok(m.money > had); assert.equal((p.inventory[x.id] ?? 0) + h.store[x.id], 105 - x.left); assert.ok(!act({ op: "sell", item: x.id, count: 1 }).ok, "enough for today");
  m.money = 1e6; const y = c.brings[0]; assert.ok(act({ op: "buy", item: y.id, count: 99 }).ok); assert.equal(p.inventory[y.id], y.left); assert.ok(!act({ op: "buy", item: y.id, count: 1 }).ok); assert.ok(!act({ op: "sell", item: "iron", count: 1 }).ok);
});
test("a home is saved and comes back, a broken one is mended, and it goes with its owner", () => {
  const { g, p, act, h } = made(); empty(g, p, h); load(p, WORKS[1].needs); act({ op: "build", id: "pu" }); p.inventory.caoyao = 1; act({ op: "sow", item: "caoyao" }); const back = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.deepEqual(back.homes.get("p"), h); assert.equal(back.world.get(h.x, h.y), "w-wu");
  const bad = JSON.parse(JSON.stringify(g.save())); bad.homes = [["p", { ...h, lv: 99, store: { stone: -4, nothing: 3, iron: 2 }, works: [{ id: "castle", x: 1, y: 1 }, { id: "zao", x: "a", y: 2 }, { id: "pu", x: 1, y: 2, crop: "constructor" }] }], ["q", null], 7]; const m = Game.load(bad).homes; assert.equal(m.size, 1); assert.deepEqual([m.get("p").lv, m.get("p").store, m.get("p").works], [3, { iron: 2 }, [{ id: "pu", x: 1, y: 2 }]]);
  assert.ok(!act({ op: "leave", name: "x" }).ok); assert.ok(act({ op: "leave", name: h.name }).ok); assert.ok(!g.homes.size); assert.equal(g.world.get(h.x, h.y), g.world.base(h.x, h.y)); const k = made("again"); k.g.erase(k.p); assert.ok(!k.g.homes.size);
  // ground that a new place takes is paid for in full
  const n = made("moved"), s = n.g.world.places.findRoom("square"); n.p.inventory = {}; n.h.x = s.x; n.h.y = s.y; homesMoved(n.g); assert.ok(!n.g.homes.size); assert.equal(n.p.inventory.planks, 16);
});
/** A good house on level ground, with something for everybody. */
const village = (seed) => { const x = made(seed), { g, h } = x; h.lv = 3; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i || j) g.world.set(h.x + i, h.y + j, "grass"); return x; };
const meet = (x, id) => { const { g, p, act, h } = x; for (let n = 0; n < 60; n++) { g.time += DAY; const f = callerOf(g, h); if (!f) continue; const r = act({ op: "welcome", id: f.id, n: f.id === id ? 0 : 1 }); assert.ok(r.ok, r.message); if (f.id === id) return h.folk.at(-1); } assert.fail(`${id} never came`); };
const door = (p, l) => { p.x = l.x; p.y = l.y; };
test("鄰里: nobody comes to a hut; to a better house comes who finds there what he looks for, and one may say no", () => {
  const x = village("lin1"), { g, p, act, h } = x; h.lv = 1; assert.equal(callerOf(g, h), undefined); h.lv = 2; const f = callerOf(g, h); assert.equal(f?.id, "azheng", "the grass is all there is"); assert.equal(strangers(h).filter((s) => finds(g, h, s)).length, 1);
  for (const bad of [{ id: "aqiao", n: 0 }, { id: f.id, n: 2 }, { id: f.id }, { n: 0 }, { id: "constructor", n: 0 }]) assert.ok(!act({ op: "welcome", ...bad }).ok); assert.ok(act({ op: "welcome", id: f.id, n: 1 }).ok); assert.equal(callerOf(g, h), undefined, "not again at once"); g.time += 3 * DAY; assert.equal(callerOf(g, h)?.id, "azheng", "he may ask again");
  assert.ok(act({ op: "welcome", id: "azheng", n: 0 }).ok); const l = h.folk[0]; assert.equal(g.world.get(l.x, l.y), "w-lin"); g.world.set(h.x + 2, h.y, "bamboo"); g.world.set(h.x + 2, h.y + 1, "bamboo"); g.time += DAY; assert.equal(callerOf(g, h)?.id, "aqiao", "bamboo brings the weaver");
  // his hut is his
  door(p, l); assert.ok(!act({ op: "build", id: "zao" }).ok); p.inventory.planks = 9; p.x = l.x > h.x ? l.x - 1 : l.x + 1; assert.ok(!g.apply({ type: "place", player: "p", x: l.x, y: l.y, item: "planks" }, 0).ok); assert.ok(!act({ op: "shape", id: "pond", dir: l.x > p.x ? "e" : "w" }).ok);
  act({ op: "welcome", id: "aqiao", n: 0 }); g.time += 9 * DAY; assert.equal(callerOf(g, h), undefined, "two are as many as a house of tiles has room for");
});
test("鄰里: every story can be lived to its end, each way, with what it asks for, in its own time", () => {
  assert.equal(FOLK.length, 8); assert.equal(new Set(FOLK.map((f) => f.id)).size, 8);
  for (const f of FOLK) for (const way of [0, 1]) {
    const x = village(`lin-${f.id}`), { g, p, act, h } = x, s = f.seeks; let n = 0; if (s.work) h.works.push({ id: s.work, x: h.x + 1, y: h.y }); else if (s.tile !== "grass") for (let i = -4; i <= 4 && n < s.count; i++, n++) g.world.set(h.x + i, h.y - 4, s.tile);
    const l = meet(x, f.id); door(p, l); assert.equal(f.steps.length, 4); assert.ok(!stepDue(g, l), "not on the first day"); let stays = true;
    for (const st of f.steps) {
      assert.ok(st.ways.length === 2 && (!st.was || st.was.length === 2)); g.time += st.days * DAY; const due = stepDue(g, l); assert.equal(due, st); assert.ok(stepText(l, due)); assert.ok(!act({ op: "talk", id: f.id, n: 5 }).ok); assert.ok(!act({ op: "talk", id: "nobody", n: 0 }).ok);
      if (st.wants) { assert.ok(C.items.get(st.wants.item), st.wants.item); delete p.inventory[st.wants.item]; assert.ok(!act({ op: "talk", id: f.id, n: way }).ok, "with empty hands"); p.inventory[st.wants.item] = st.wants.count; }
      const e = p.martial.exp + (p.martial.insight ?? 0), r = act({ op: "talk", id: f.id, n: way }); assert.ok(r.ok, r.message); assert.ok(p.martial.exp + (p.martial.insight ?? 0) > e); if (st.wants) assert.ok(!p.inventory[st.wants.item]); stays = !st.ways[way].goes; if (st !== f.steps.at(-1)) assert.ok(stays, "nobody leaves before the end"); assert.ok(!act({ op: "talk", id: f.id, n: way }).ok, "once");
    }
    assert.equal(!!folkAt(h, l.x, l.y), stays); assert.equal(g.world.get(l.x, l.y), stays ? "w-lin" : "grass"); assert.ok(folkLines(h).some((y) => y.line && y.here === stays)); assert.ok(!strangers(h).some((y) => y.id === f.id));
    if (stays) { g.time += GIFT_DAYS * DAY; assert.ok(giftDue(g, l)); const had = p.inventory[f.gift.item] ?? 0; assert.ok(act({ op: "gift", id: f.id }).ok); assert.equal(p.inventory[f.gift.item], had + f.gift.count); assert.ok(!act({ op: "gift", id: f.id }).ok); }
  }
  for (const f of FOLK) assert.equal(f.steps.at(-1).ways.filter((w) => w.goes).length, 1, `${f.id}: he may go or stay`);
});
test("鄰里: two who live side by side are seen together once; all of it is saved, and broken ones are left out", () => {
  const { g, p, act, h } = village("lin2"); for (const t of TOGETHER) { h.pairs = undefined; h.folk = t.who.map((id, i) => ({ id, x: h.x + 1 + i, y: h.y, step: 0, at: 0, ans: [], gift: 0 })); assert.ok(t.who.every(folkOf)); assert.equal(pairOf(h), t); assert.ok(!act({ op: "pair", id: "x" }).ok); assert.ok(act({ op: "pair", id: t.id }).ok); assert.equal(pairOf(h), undefined); }
  h.past = [{ id: "laosun", ans: [0, 1, 0, 1] }]; h.next = 5; const back = Game.load(JSON.parse(JSON.stringify(g.save()))).homes.get("p"); assert.deepEqual(back.folk, h.folk); assert.deepEqual([back.past, back.pairs, back.next], [h.past, h.pairs, 5]);
  const bad = JSON.parse(JSON.stringify(g.save())); Object.assign(bad.homes[0][1], { folk: [null, { id: "nobody", x: 1, y: 1 }, { id: "aqiao", x: 1, y: 2, step: 99, ans: [7, 1] }, 4], past: "x", pairs: ["y"], next: "soon" }); const m = Game.load(bad).homes.get("p"); assert.deepEqual(m.folk, [{ id: "aqiao", x: 1, y: 2, step: 4, at: 0, ans: [1], gift: 0 }]); assert.ok(!m.past && !m.pairs && !m.next); assert.equal(ROOM.length, HOUSES.length);
});
test("立業: every line of it can be read in English", () => {
  const en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t"))); for (const x of [...HOUSES.flatMap((x) => [x.name, x.desc]), ...WORKS.flatMap((x) => [x.name, x.does, x.desc]), ...SHAPES.flatMap((x) => [x.name, x.said]), ...HOME_TILES.map((x) => x.name), ...CARAVAN_SAYS, ...FOLK.flatMap((f) => [f.name, f.trade, f.rumour, f.comes, f.home, f.gift.says, f.line, ...f.steps.flatMap((s) => [s.text, ...(s.was ?? []), ...s.ways.flatMap((w) => [w.do, w.text])])]), ...TOGETHER.flatMap((t) => [t.text, t.line])]) assert.ok(en.get(x), x);
});
