// 群英圖 measured (rules/gallery.ts): how many pieces until the pictures can be made, and what they are worth. `node tools/gallery.mjs [經驗] [pieces] [seasons]`
import { C, checkContent } from "../dist/shared/content.js";
import { BEASTS, PICTURES, facePre, markPre } from "../dist/shared/data/gallery.js";
import { bondsIn, castOf, checkGallery, drawPiece, endsOf, folkOf, givesText, pictureGives } from "../dist/shared/rules/gallery.js";
console.log([...checkContent(), ...checkGallery()]);
const exp = Number(process.argv[2] ?? 60000), many = Number(process.argv[3] ?? 200), seasons = Number(process.argv[4] ?? 200), g = { rand: Math.random }, name = (id) => C.npcs.get(id).name;
const tales = C.quests.filter((q) => "tale" in q.goal && !q.repeat);
console.log(`${tales.length} tales, ${tales.filter((q) => endsOf(q).length > 1).length} with more than one ending; without anyone of the roll: ${tales.filter((q) => !folkOf(q, endsOf(q)[0]).length).length} (first ending); own cast of two or more: ${tales.filter((q) => castOf(q).length > 1).length}`);
console.log("endings:", tales.flatMap((q) => endsOf(q)).length, "without folk:", tales.flatMap((q) => endsOf(q).filter((e) => !folkOf(q, e).length)).length);
const made = {}, at = {};
let seen = 0;
for (let s = 0; s < seasons; s++) {
  const bag = {}, done = new Set();
  for (let i = 1; i <= many; i++) {
    const near = i % 2 ? ((q) => { const e = endsOf(q); return folkOf(q, e[Math.floor(Math.random() * e.length)]); })(tales[Math.floor(Math.random() * tales.length)]) : [];
    const id = drawPiece(g, exp, Math.random() < 0.22 ? "beast" : "man", near); bag[id] = (bag[id] ?? 0) + 1;
    for (const d of PICTURES) if (!done.has(d.id) && bag[markPre + d.beast] && d.who.every((w) => bag[facePre + w])) { done.add(d.id); made[d.id] = (made[d.id] ?? 0) + 1; (at[d.id] ??= []).push(i); }
  }
  seen += Object.keys(bag).length / seasons;
}
console.log(`經驗 ${exp}, ${many} pieces, ${seasons} seasons: ${seen.toFixed(0)} different ones of ${C.items.filter((i) => i.piece).length}`);
for (const d of PICTURES) console.log(`${d.id}\t${(100 * (made[d.id] ?? 0) / seasons).toFixed(0)}%\t${d.who.map(name).join(" ")} + ${BEASTS.find((b) => b.id === d.beast).name}\t${bondsIn(d.who).map((x) => x.as + (x.war ? "*" : "")).join(" ") || "NO TIES"}\t${givesText(pictureGives(d, exp))}`);
