import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { mainMet, mainNow, mainSay, mainWays } from "../dist/shared/rules/mainline.js";

const hero = (exp = 0) => { const g = new Game("mainline"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿主", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); p.martial.exp = exp; return { g, p, m: p.martial, tick: () => (g.apply({ type: "tick", player: "p" }, 0).events ?? []).filter((e) => e.text?.includes("主線")).map((e) => e.text) }; };
/** Does what a step asks for, without living through it. */
const pass = (m, s) => { const w = s.want; m.quests ??= { done: {} }; if ("quest" in w) m.quests.done[w.quest] = 1; else if ("master" in w) m.master = "zhanzhao"; else if ("saga" in w) m.sagas = { [C.sagas.list()[0].id]: 1 }; else for (const n of C.longlife.get(w.volume).notes.slice(0, w.count)) m.quests.done[n.quest] = 1; };

test("the 主線 leads from the first day to the last, one step at a time, and each is told once", () => {
  const { p, m, tick } = hero(); m.quests ??= { done: {} };
  assert.equal(mainNow(p).step.id, "wake"); assert.deepEqual(tick(), [], "the first is told by the screen"); assert.equal(m.mainStep, "wake");
  let was = "wake";
  for (;;) {
    const now = mainNow(p); if (!now) break; const pot = m.pot; m.pot = 0;
    pass(m, now.step); assert.ok(mainMet(p, now.step), now.step.id);
    const told = tick(), next = mainNow(p); assert.equal(told.length, 1, now.step.id); assert.notEqual(m.mainStep, was); was = m.mainStep;
    if (next) assert.ok(told[0].includes(mainSay(next.step)), next.step.id); if (now.step.reward) assert.ok(m.pot > 0, now.step.id); m.pot = pot;
    assert.equal(tick().length, 0, "once");
  }
  assert.equal(m.mainStep, "end");
});
test("an old character finds his place in silence, and is not paid for what is behind him", () => {
  const { g, p, m, tick } = hero(40_000); m.quests = { ...(m.quests ?? {}), done: {} }; for (const s of C.main.list().slice(0, 6)) pass(m, s); delete m.mainStep; const e = m.exp;
  assert.deepEqual(tick(), []); assert.equal(m.exp, e); assert.equal(mainNow(p).step.id, "ping"); assert.equal(m.mainStep, "ping");
  assert.equal(Game.load(JSON.parse(JSON.stringify(g.save()))).players.get("p").martial.mainStep, "ping");
});
test("whenever a step wants people asked, or more 經驗 first, somebody can be gone to", () => {
  for (const [exp, upto] of [[600, 4], [1_200, 4], [2_600, 5], [4_000, 6], [9_000, 6], [12_000, 7], [20_000, 8], [40_000, 9], [70_000, 10], [120_000, 11], [250_000, 13], [350_000, 15], [450_000, 17]]) {
    const { g, p, m } = hero(exp); m.quests = { ...(m.quests ?? {}), done: {} }; const all = C.main.list(); for (const s of all.slice(0, upto)) pass(m, s);
    const now = mainNow(p), ways = mainWays(g, p); assert.ok(ways.length, `${exp} ${now.step.id}`);
    for (const w of ways) { assert.ok(g.questOpen(p, w.quest) && m.exp >= (w.quest.minExp ?? 0), w.quest.id); if (now.quest && !now.short) assert.equal(w.quest.id, now.quest.id); }
  }
});
test("enough can be asked before the next chapter's 經驗, and nothing says early whose hands they were", () => {
  const min = (q, s = new Set()) => (!q || s.has(q.id) ? 0 : (s.add(q.id), Math.max(q.minExp ?? 0, q.needs ? min(C.quests.get(q.needs), s) : 0)));
  const all = C.main.list();
  all.forEach((s, i) => { if (!("volume" in s.want)) return; const next = all.slice(i).find((x) => "quest" in x.want), cap = C.quests.get(next.want.quest).minExp ?? 0;
    const can = C.longlife.get(s.want.volume).notes.filter((n) => min(C.quests.get(n.quest)) <= cap && !C.quests.get(n.quest).race); assert.ok(can.length >= s.want.count, `${s.id}: ${can.length}`); });
  for (const s of all) assert.doesNotMatch(s.say, /三十年後|就是你自己/);
  const en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t")));
  for (const x of [...all.flatMap((s) => [s.name, s.say]), ...C.parts.list().flatMap((x) => [x.name, x.aim])]) assert.ok(en.get(x.replace(/\n/g, "\\n")), x);
});
