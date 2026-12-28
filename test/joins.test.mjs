import test from "node:test";
import assert from "node:assert/strict";
import { JOIN_LINES, JOIN_OWN } from "../dist/shared/data/joins.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
test("whoever comes into a fight has something to call out, in both languages", () => {
  const all = Object.values(JOIN_LINES).flatMap((s) => Object.values(s)); assert.equal(all.length, 18); const lines = [...all.flat(), ...Object.values(JOIN_OWN)];
  assert.ok(all.every((x) => x.length)); for (const l of lines) { assert.match(l, /^(「.*」|（.*）)$/); assert.ok(LOCALE_EN.dict[l], l); }
});
