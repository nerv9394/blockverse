// What those who were there say of a chapter (rules/saga.ts `witnessSays`): where nothing was written for them (data/witness.ts), the nearest of their usual answers is taken, and it may belong to another chapter.
//   node tools/witness.mjs [book] [all]      lists those whose words are nearer to another chapter of the book than to their own, to be read by a person
const { C } = await import("../dist/shared/content.js"), { witnessSays } = await import("../dist/shared/rules/saga.js"), { WITNESS, LATER } = await import("../dist/shared/data/witness.js");
const grams = (t) => { const s = new Set(); for (const w of t.split(/[^\u4e00-\u9fff]+/)) for (let i = 0; i + 1 < w.length; i++) s.add(w.slice(i, i + 2)); return s; };
const only = process.argv[2], all = process.argv[3] === "all"; let n = 0, kept = 0, bad = 0;
for (const b of C.sagas.list()) {
  if (only && only !== b.id) continue;
  const G = b.chapters.map((c) => grams(c.title + "。" + c.text)), df = new Map(); for (const g of G) for (const x of g) df.set(x, (df.get(x) ?? 0) + 1);
  b.chapters.forEach((c, i) => (c.people ?? []).forEach((id) => {
    if (!C.npcs.has(id)) return; n++; if (WITNESS[`${b.id}:${c.title}/${id}`] ?? LATER[`${b.id}:${c.title}/${id}`]) { kept++; return; }
    const { told } = witnessSays(c, id), t = grams(told), sc = G.map((g) => [...t].filter((x) => g.has(x)).reduce((s, x) => s + 1 / df.get(x), 0)), best = sc.indexOf(Math.max(...sc));
    const why = sc[i] < 0.5 ? "nothing of its own" : best !== i && sc[best] > sc[i] * 1.2 ? `nearer to ${best + 1}${b.chapters[best].title}` : ""; if (!why && !all) return;
    bad++; console.log(`${b.id}:${c.title}/${id} (${C.npcs.get(id).name}) ${why}\n    ${told}`);
  }));
}
console.log(`${n} witnesses, ${kept} with words of their own, ${bad} to look at`);
