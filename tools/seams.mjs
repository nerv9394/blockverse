// Where a lived chapter (data/plays.ts) may seem to jump: something the next passage takes for granted was told in the answer to only one of the two choices.
//   node tools/seams.mjs [least score 2] [book]       lists the seams, the likeliest first, to be read by a person
const { PLAYS } = await import("../dist/shared/data/plays.js");
const least = Number(process.argv[2] ?? 2), book = process.argv[3], out = [];
const grams = (t) => { const s = new Set(); for (const w of t.split(/[^\u4e00-\u9fff]+/)) for (let i = 0; i + 1 < w.length; i++) s.add(w.slice(i, i + 2)); return s; };
const df = new Map(); for (const p of Object.values(PLAYS)) for (const x of grams(p.as + "。" + p.open + "。" + p.beats.map((b) => b.text + "。" + b.ways.flat().join("。")).join("。"))) df.set(x, (df.get(x) ?? 0) + 1);
for (const [k, p] of Object.entries(PLAYS)) {
  if (book && !k.startsWith(book + ":")) continue;
  let seen = p.as + "。" + p.open;
  p.beats.forEach((b, i) => {
    seen += "。" + b.text; const nb = p.beats[i + 1], next = nb && !nb.since ? nb.text : undefined; if (!next || b.ways.length < 2) return;
    const had = grams(seen), a = grams(b.ways[0][1] + "。" + b.ways[0][0]), z = grams(b.ways[1][1] + "。" + b.ways[1][0]), n = grams(next);
    for (const [one, other, which] of [[a, z, 0], [z, a, 1]]) { const only = [...n].filter((x) => one.has(x) && !other.has(x) && !had.has(x)), score = only.reduce((s, x) => s + Math.max(0, 1 - (df.get(x) - 1) / 25), 0); if (score >= least) out.push({ k, i, which, score, only }); }
  });
}
out.sort((x, y) => y.score - x.score); for (const o of out) console.log(o.score.toFixed(1), o.k, `[${o.i}] told only in way ${o.which + 1}:`, o.only.join(" ")); console.log(out.length, "seams");
