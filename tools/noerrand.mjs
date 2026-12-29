// Chapters of the 話本 that have no errand yet, book by book (owner 2026-12-29: 「每一回都有相關任務」). Needs dist/ (npm test or tsc).
import { C } from "../dist/shared/content.js";
import "../dist/shared/game.js";
let n = 0;
for (const s of C.sagas.list()) {
  const l = s.chapters.map((c, i) => [c, i]).filter(([c]) => !(c.quests ?? []).length);
  if (l.length) console.log(`${s.name} ${l.length}/${s.chapters.length}: ${l.map(([c, i]) => `${i + 1} ${c.title}`).join("、")}`);
  n += l.length;
}
console.log(`${n} chapters without an errand`);
