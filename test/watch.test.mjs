import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { C } from "../dist/shared/content.js";
import { WATCHES } from "../dist/shared/data/watch.js";
import { PLAYS } from "../dist/shared/data/plays.js";
import { actKey } from "../dist/shared/rules/saga.js";

const where = (k) => { const s = C.sagas.get(k.split(":")[0]); return [s, s.chapters.findIndex((_, i) => actKey(s, i) === k)]; };
test("觀戰: every fight to watch belongs to a chapter, has only its own people in it, and stands in English", () => {
  const en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t"))), has = (t) => assert.ok(en.get(t.replace(/\n/g, "\\n")), t);
  for (const [k, w] of Object.entries(WATCHES)) {
    const [s, ch] = where(k); assert.ok(ch >= 0 && s.chapters[ch].act && PLAYS[k], k); const ids = new Set(w.folk.map((f) => f.id)); assert.ok(ids.has(w.foe)); assert.ok(w.turns.length >= 3 && w.turns.length <= 6);
    for (const f of w.folk) has(f.name); has(w.end);
    for (const t of w.turns) { for (const x of [t.foe ?? w.foe, ...t.against, ...t.blows.flatMap((b) => [b.on, b.from ?? w.foe]), t.down ?? w.foe, t.comes?.id ?? w.foe]) assert.ok(ids.has(x), x); assert.ok(t.tell.length <= 110 && t.why.length <= 110, k); has(t.tell); has(t.why); if (t.comes) has(t.comes.line); }
  }
});
