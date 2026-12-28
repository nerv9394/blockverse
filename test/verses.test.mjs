import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { VERSES } from "../dist/shared/data/verses.js";
import { halves } from "../dist/shared/rules/saga.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
test("walls that can be read: their rooms stand in the world, and every line has its English", () => {
  const g = new Game("hello", 59);
  for (const v of VERSES) { assert.ok(g.world.places.findRoom(v.room), v.room); for (const t of [v.title, v.by, v.note, ...v.lines]) assert.ok(LOCALE_EN.dict[t], t); }
});
test("a chapter is told in two halves that make it whole; the storyteller never gives away the end", () => {
  let two = 0, n = 0; for (const s of C.sagas.list()) for (const c of s.chapters) for (const [t, en] of [[c.text, false], [LOCALE_EN.dict[c.text] ?? c.text, true]]) { const [a, b] = halves(t, en); n++; assert.ok(b.length, c.title); assert.equal((a + b).replace(/\s/g, ""), t.replace(/\s/g, ""), c.title); if (a) { two++; assert.ok(a.length < t.length * 0.86, `${c.title}: ${a}`); } }
  assert.ok(two > n * 0.9, `${two} of ${n}`);
});
