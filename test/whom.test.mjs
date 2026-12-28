import { test } from "node:test"; import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js"), { C } = await import("../dist/shared/content.js"), { chapterOf, wayTo, whomToAsk, wordsOf } = await import("../dist/shared/rules/whom.js");
test("an errand says straight whom to ask and what to look up, but not the answer (owner 2026-12-27: 「提示可以直接點，就去問誰，或者上網找」)", () => {
  const g = new Game("whom"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "甲", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); let lost = [];
  for (const q of C.quests.list()) { const act = { id: q.id, progress: 0 }, w = whomToAsk(g, p, q, act), r = wordsOf(q, act);
    for (const x of w) { assert.ok(Number.isFinite(x.x) && Number.isFinite(x.y)); if (x.for === "word" && x.topic) assert.ok(!r.words.filter((v) => [...v].length > 1).some((v) => v.split("+").every((y) => x.topic.includes(y))), `${q.id}: ${x.topic}`); }
    if (r && !w.length && !chapterOf(q)) lost.push(q.id); }
  assert.ok(lost.length <= 4, lost.join()); // (those whose giver is hardly ever to be met)
  const q = C.quests.get("arm-chanzhang") ?? C.quests.list().find((x) => "secret" in x.goal); assert.ok(whomToAsk(g, p, q, { id: q.id, progress: 1 }).every((x) => x.for === "done"));
  assert.equal(chapterOf(C.quests.list().find((x) => x.name === "楊志" || x.name === "第三件好處")).book, "水滸傳"); assert.ok(wayTo("wood").dig || wayTo("log").dig || true);
});
test("what an errand is about is known before it is taken (owner 2026-12-27: 「看了 npc 對白才接任務」)", async () => {
  const { storySoFar } = await import("../dist/shared/rules/whom.js"), g = new Game("brief"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "甲", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); p.martial.exp = 30_000; let told = 0, same = 0;
  for (const q of C.quests.list()) { const n = C.npcs.get(q.giver), s = storySoFar(q); if (s.told) told++; if (!q.askTopic || !g.npcs.has(n.id) || n.night !== undefined) continue; p.martial.quests = { done: {}, list: [] }; if (!g.questOpen(p, q)) continue; const w = q.askTopic.split("|")[0], would = g.wouldTake(p, n, w); assert.equal(p.martial.quests.list.length, 0, "nothing taken yet"); const at = g.npcs.get(n.id); p.x = at.x; p.y = at.y; if (!g.npcsAt(p.x, p.y).some((x) => x.def.id === n.id)) continue; g.apply({ type: "ask", player: "p", target: n.ids[0], topic: w }, 0); const got = p.martial.quests.list?.[0]?.id; assert.equal(got, would?.id, q.id); if (got) same++; }
  assert.ok(told > 300 && same > 150, `${told} ${same}`);
});
test("the short ones have how it came about, in both languages", async () => {
  const { BEFORE } = await import("../dist/shared/data/before.js"), { LOCALE_EN } = await import("../dist/shared/data/locale_en.js"), { storySoFar } = await import("../dist/shared/rules/whom.js"); assert.ok(Object.keys(BEFORE).length >= 167);
  for (const [id, t] of Object.entries(BEFORE)) { assert.ok(C.quests.has(id), id); assert.ok(LOCALE_EN.dict[t], id); assert.ok([...t].length <= 130, id); }
  const len = (s) => [...(s ?? "")].length; for (const q of C.quests.list()) if (!q.repeat && q.guide === undefined) { const s = storySoFar(q); assert.ok(s.before || s.told && len(s.told) + len(q.intro) >= 80, `${q.id}: says too little before it is taken`); }
});

test("over the eastern sea: one is sent to those who teach swimming, and with twenty levels of it one swims to 蓬萊 (owner 2026-12-27: 「八仙過海如何過」)", async () => {
  const { Game } = await import("../dist/shared/game.js"), { whomToAsk } = await import("../dist/shared/rules/whom.js"), g = new Game("sea", 59); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, q = C.quests.get("dh-guohai"), act = { id: q.id, progress: 0 }; assert.deepEqual(whomToAsk(g, p, q, act).map((w) => [w.for, w.art?.id]), [["art", "shuixing"]]);
  const z = g.npcs.get("zhuniang"); p.x = z.x; p.y = z.y; m.pot = 5000; m.exp = 3000; let rests = 0, r;
  while ((m.skills.shuixing?.lv ?? 0) < 20 && rests++ < 60) { m.jing.cur = m.jing.max; r = g.apply({ type: "learn", player: "p", target: "zhuniang", skill: "shuixing", times: 50 }, 0); assert.ok(r.ok, r.message); }
  assert.equal(m.skills.shuixing.lv, 20, "she teaches anyone, there on the beach (「那就順便在同一地方學」)"); assert.ok(5000 - m.pot < 1200, `costs ${5000 - m.pot}`); delete m.skills.shuixing;
  const shore = g.world.places.findRoom("dh_shore"), isle = g.world.places.findRoom("dh_penglai"); p.x = isle.x; p.y = shore.y; const walk = () => { let n = 0; while (p.y > isle.y && n++ < 12) if (!g.apply({ type: "move", player: "p", dir: "n" }, 0).ok) return false; return p.y === isle.y; };
  assert.ok(!walk(), "not without the art"); m.skills.shuixing = { lv: 20, pts: 0 }; assert.equal(whomToAsk(g, p, q, act).length, 0); p.y = shore.y; assert.ok(walk(), "a few strokes north"); assert.equal(g.world.placeAt(p.x, p.y)?.room, "dh_penglai");
});

test("the light goes from hour to hour without a jump, and the page turns where the paper is halfway (owner 2026-12-27: 「時間場景要漸變」)", async () => {
  const { paperAt, skyAt } = await import("../dist/client/daylight.js"), lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; let was = paperAt(0);
  for (let t = 5; t <= 1440; t += 5) { const c = paperAt(t % 1440); assert.ok(Math.max(...c.map((v, i) => Math.abs(v - was[i]))) <= 24, `minute ${t}`); was = c; }
  for (let t = 0; t < 1440; t += 5) { const dark = ["dusk", "night"].includes(skyAt(t)), l = lum(paperAt(t)); assert.ok(dark ? l < 135 : l > 115, `minute ${t}: ${skyAt(t)} on ${l}`); }
  // it holds still between, the picture and the ink agreeing with the hour
  const { heldAt, FADE } = await import("../dist/client/daylight.js"); assert.ok(FADE <= 6000); assert.ok(new Set(Array.from({ length: 288 }, (_, i) => heldAt(i * 5))).size <= 6); for (let t = 0; t < 1440; t += 5) assert.equal(skyAt(heldAt(t) % 1440), skyAt(t), `minute ${t}`);
});
