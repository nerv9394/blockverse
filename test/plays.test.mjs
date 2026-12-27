import test from "node:test";
import assert from "node:assert/strict";
import { PLAYS } from "../dist/shared/data/plays.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
test("the plays are clean Chinese, with no stray word of the writer's own format, and all stand in English", () => {
  const bad = [];
  for (const [k, p] of Object.entries(PLAYS)) for (const t of [p.as, p.open, ...p.beats.flatMap((b) => [b.text, ...b.ways.flat()])]) if (/[A-Za-z|]/.test(t) || !LOCALE_EN.dict[t]) bad.push(k + " " + t.slice(0, 20));
  assert.deepEqual(bad, []);
});
