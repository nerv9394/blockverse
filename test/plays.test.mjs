import test from "node:test";
import assert from "node:assert/strict";
import { PLAYS } from "../dist/shared/data/plays.js";
import { C } from "../dist/shared/content.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { PLAYS_EN } from "../dist/shared/data/locale_en_plays.js";
test("the plays are clean Chinese, with no stray word of the writer's own format, and all stand in English", () => {
  const bad = [];
  for (const [k, p] of Object.entries(PLAYS)) for (const t of [p.as, p.open, ...p.beats.flatMap((b) => [b.text, ...b.ways.flat()])]) if (/[A-Za-z|]/.test(t) || !(PLAYS_EN[t] ?? LOCALE_EN.dict[t])) bad.push(k + " " + t.slice(0, 20));
  assert.deepEqual(bad, []);
});
test("every chapter of every book can be lived through", () => {
  const left = [];
  for (const s of C.sagas.list()) for (const c of s.chapters) if (!PLAYS[`${s.id}:${c.title}`]) left.push(`${s.id}:${c.title}`);
  assert.deepEqual(left, []);
});
test("the English of the plays comes with the plays, not with the game", () => {
  assert.ok(Object.keys(PLAYS_EN).length > 5000);
  assert.deepEqual(Object.keys(PLAYS_EN).filter((k) => LOCALE_EN.dict[k]), []);
});
