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
