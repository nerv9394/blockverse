import { test } from "node:test";
import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js");
const { C } = await import("../dist/shared/content.js");
const { DREAM_SIGHTS, DREAM_KITS } = await import("../dist/shared/data/dream.js");
const { DREAM_BEATS } = await import("../dist/shared/rules/dream.js");
const { verifyImport } = await import("../dist/shared/journal.js");
const begin = (g = new Game("dream"), id = "p") => { g.addPlayer(id, id); g.apply({ type: "create", player: id, name: "阿夢" + id, race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get(id); return { g, p, act: (a) => g.apply({ player: id, ...a }, 0), tick: () => g.apply({ type: "tick", player: id }, 0) }; };
const real = (p) => JSON.stringify([p.martial.exp, p.martial.skills, p.martial.pot, p.martial.money, p.martial.qi, p.martial.quests ?? null, p.inventory, p.x, p.y, p.martial.cultivator ?? false]);

test("夢: a bout with a master's body, three sights, and awake as one was", () => {
  const { g, p, act, tick } = begin(), before = real(p);
  assert.ok(act({ type: "dream", op: "start" }).ok); assert.ok(p.martial.exp > 1e6 && !p.martial.fight); assert.equal(act({ type: "dream", op: "start" }).ok, false);
  for (const a of [{ type: "move", dir: "n" }, { type: "drop", item: "zhuxianjian" }, { type: "give", target: "x", item: "zhuxianjian", count: 1 }, { type: "retire", confirm: p.name }, { type: "learn", target: "x", skill: "sword" }]) assert.equal(act(a).ok, false, a.type);
  assert.ok(act({ type: "dream", op: "next" }).ok); assert.ok(p.martial.fight); assert.equal(act({ type: "dream", op: "next" }).ok, false);
  assert.ok(act({ type: "perform", name: "誅仙劍氣" }).ok);
  const asked = new Set(); let n = 0;
  while (p.dream && !p.dream.page && n++ < 60) { const w = g.npcs.get(p.martial.trial?.npc)?.m?.windup; if (w) asked.add(w.skill + w.i); tick(); }
  assert.ok(n <= DREAM_BEATS + 1, String(n)); assert.ok(asked.size >= 3, [...asked].join()); assert.equal(p.dream.page, 1); assert.equal(p.martial.fight, undefined);
  for (let i = 1; i < DREAM_SIGHTS.length; i++) { assert.ok(act({ type: "dream", op: "next" }).ok); assert.equal(p.dream.page, i + 1); }
  assert.ok(act({ type: "dream", op: "next" }).ok); assert.equal(p.dream, undefined); assert.equal(real(p), before); assert.ok(!g.npcsAt(...["yt2_path"].flatMap((r) => { const f = g.world.places.findRoom(r); return [f.x, f.y]; })).some((x) => x.def.id.startsWith("mengren")));
});
test("夢: woken in the middle, saved, or brought elsewhere, nothing of it stays", () => {
  const { g, p, act, tick } = begin(), before = real(p);
  act({ type: "dream", op: "start" }); act({ type: "dream", op: "next" }); tick(); tick();
  const kept = Game.load(g.save()).players.get("p"); assert.equal(kept.dream, undefined); assert.equal(real(kept), before);
  const v = verifyImport({ seed: "", playerId: "p", journal: [], claim: structuredClone(p) }); assert.ok(v.ok, v.reason); assert.ok(v.player.martial.exp < 100); assert.ok(!v.player.inventory.zhuxianjian);
  assert.ok(act({ type: "halt" }).ok); assert.equal(real(p), before); assert.equal(act({ type: "dream", op: "wake" }).ok, false);
});
test("夢: several may dream at once, each with an old man of his own; one who drops out or sleeps too long wakes", () => {
  const g = new Game("many"), all = ["a", "b", "c", "d", "e"].map((id) => begin(g, id)), ok = all.map((x) => x.act({ type: "dream", op: "start" }).ok);
  assert.deepEqual(ok, [true, true, true, true, false]); assert.equal(new Set(all.slice(0, 4).map((x) => x.p.martial.trial.npc)).size, 4);
  all[0].p.away = true; all[0].tick(); assert.equal(all[0].p.dream, undefined); assert.ok(all[4].act({ type: "dream", op: "start" }).ok);
  all[1].act({ type: "dream", op: "next" }); for (let i = 0; i < 40; i++) all[1].tick(); assert.equal(all[1].p.dream.page, 1); g.time += 400; all[1].tick(); assert.equal(all[1].p.dream, undefined);
  assert.ok(C.npcs.filter((n) => n.id.startsWith("mengren")).every((n) => n.unranked));
});
test("夢: whoever can walk up is told where when he wakes, until he has been there", () => {
  const { p, act } = begin(); act({ type: "dream", op: "start" }); { const w = act({ type: "dream", op: "wake" }).message; assert.match(w, /你要做的事/); assert.doesNotMatch(w, /走得上去了/); }
  p.martial.exp = 1_500_000; act({ type: "dream", op: "start" }); assert.match(act({ type: "dream", op: "wake" }).message, /走得上去了/);
  const q = C.quests.find((x) => x.dream); assert.ok(q.minExp <= 1_500_000); p.martial.quests = { done: { [q.id]: 1 } }; act({ type: "dream", op: "start" }); assert.doesNotMatch(act({ type: "dream", op: "wake" }).message, /雲臺峰/);
});

test("夢: any of the three weapons may be taken up, each with its own look, and his arts answer to it", () => {
  const looks = new Set();
  for (const k of DREAM_KITS) {
    const { g, p, act, tick } = begin(), before = real(p);
    act({ type: "dream", op: "start" }); assert.ok(act({ type: "dream", op: "next", id: k.id }).ok, k.id); const w = C.items.get(p.martial.wield); assert.ok(w?.weapon && w.fx, k.id); looks.add(w.fx);
    let n = 0; while (p.dream && !p.dream.page && n++ < 60) tick(); assert.equal(p.dream?.page, 1, k.id); assert.ok(act({ type: "dream", op: "wake" }).ok); assert.equal(real(p), before);
  }
  assert.equal(looks.size, DREAM_KITS.length); const { act } = begin(); act({ type: "dream", op: "start" }); act({ type: "dream", op: "next", id: "nosuch" }); // must not throw
});

test("夢: 齊天大聖 bursts in, fells the old man and then the dreamer, and goes back to where dreams are kept", () => {
  const { g, p, act } = begin(); act({ type: "dream", op: "start" }); act({ type: "dream", op: "next" }); const said = [], blows = []; let sage; for (let i = 0; i < 40 && !p.dream.page; i++) { for (const e of act({ type: "tick" }).events ?? []) { said.push(e.text); if (e.blow && e.blow.grade === 4 && e.blow.from.startsWith("mengsheng")) blows.push(e.blow.at); } sage ??= p.dream.sage?.npc; }
  assert.ok(sage); assert.deepEqual([...new Set(blows)].length, 2, blows.join()); assert.ok(said.some((x) => /俺老孫/.test(x))); assert.equal(p.dream.page, 1); assert.equal(g.npcs.get(sage).m, undefined); assert.equal(g.npcs.get(sage).as, undefined);
});

test("夢: there is yellow paper in the dream, and nothing of it stays", async () => {
  const { packed } = await import("../dist/shared/rules/sigil.js"), { MARKS } = await import("../dist/shared/data/sigils.js"), { g, p, act } = begin(), had = { ...p.inventory }; act({ type: "dream", op: "start" }); act({ type: "dream", op: "next" });
  const r = act({ type: "sigil", op: "draw", path: packed([MARKS[0].line.map(([x, y]) => [x * 0.6 + 15, y * 0.6 + 15])]) }); assert.ok(r.ok, r.message); assert.ok(g.fighter(p.id).harm > 20); act({ type: "dream", op: "wake" }); assert.deepEqual(p.inventory, had); assert.equal(p.martial.sigil, undefined); assert.equal(p.martial.skills.fuwen, undefined);
});
test("夢: two dreams at once cannot take each other's great sage away and stop the world (tools/fuzz.mjs, 2026-12-29)", () => {
  const a = begin(), b = begin(a.g, "q"); for (const x of [a, b]) { x.act({ type: "dream", op: "start" }); x.act({ type: "dream", op: "next" }); }
  for (let i = 0; i < 60 && !(a.p.dream?.sage && b.p.dream?.sage); i++) a.tick(); assert.ok(a.p.dream?.sage && b.p.dream?.sage); assert.notEqual(a.p.dream.sage.npc, b.p.dream.sage.npc);
  delete a.g.npcs.get(a.p.dream.sage.npc).m; for (let i = 0; i < 12; i++) a.tick(); assert.ok(!a.p.martial.fight);
});

test("nobody makes small talk to one who only dreams that he is there", async () => {
  const { seesEvent } = await import("../dist/shared/game.js"); const lines = new Set(C.npcs.list().flatMap((n) => n.chat ?? []));
  for (const seed of ["a", "d", "e", "hello", "small"]) { const { p, act, tick } = begin(new Game(seed)); act({ type: "dream", op: "start" }); act({ type: "dream", op: "next", id: "sword" }); for (let i = 0; i < 40 && p.dream; i++) for (const e of tick().events ?? []) assert.ok(!(seesEvent(e, p) && lines.has(e.text)), e.text); }
});
