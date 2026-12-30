// Every line of the people, things and arts has its English (51 had slipped through by 2026-12-29: words that show a topic, better-made arms, a few speeches).
import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { mapText } from "../dist/shared/i18n.js";
test("nothing of the people, things and arts is left in Chinese alone", () => {
  const none = []; for (const kind of ["npcs", "quests", "items", "skills"]) for (const r of C[kind].list()) mapText(kind, r, (s) => { if (/[\u3400-\u9fff]/.test(s) && !(LOCALE_EN.dict[s] ?? LOCALE_EN.dict["~" + s])) none.push(`${kind} ${r.id}: ${s.slice(0, 24)}`); return s; });
  assert.deepEqual([...new Set(none)], []);
});

test("the labels one cannot do without say in English what they do, and texts call a button by its own words", () => {
  const D = LOCALE_EN.dict; assert.deepEqual(["精（量表）", "氣（量表）", "神（量表）", "內（量表）", "去", "動手", "休養", "練功", "任務"].map((k) => D[k]), ["Stamina", "Health", "Focus", "Qi", "Travel", "Gather & make", "Recover", "Train", "Quests"]);
  assert.deepEqual(Object.entries(D).filter(([, e]) => /\b(Vitality|Essence|Inner Force)\b|[Tt]ap (Do|Go|Rest|Flee|Practise)\b/.test(e)).map(([k]) => k), []);
});
