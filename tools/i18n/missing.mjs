// Lists every double-quoted string the code passes straight to tr() / t() that the language's dictionary lacks (the first
// extraction read backtick templates as text and missed strings inside them): node tools/i18n/missing.mjs en
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
const lang = process.argv[2] ?? "en";
const root = new URL("../..", import.meta.url).pathname;
const files = [];
const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith(".ts")) files.push(p); } };
walk(join(root, "src"));
const tsv = join(root, "i18n", `${lang}.tsv`);
const have = new Set();
if (existsSync(tsv)) for (const l of readFileSync(tsv, "utf8").split("\n")) { const i = l.indexOf("\t"); if (i > 0) have.add(l.slice(0, i)); }
const found = new Set();
const re = /\btr?\(\s*"((?:[^"\\\n]|\\.)*)"/g;
for (const f of files) {
  if (f.includes("locale_")) continue;
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(re)) found.add(m[1]); // kept escaped (\n as two characters), as the .tsv keeps them
}
const miss = [...found].filter((s) => /[\u4e00-\u9fff]/.test(s) && !have.has(s));
console.log(`${found.size} literals, ${miss.length} missing`);
writeFileSync(join(root, "i18n", `${lang}.missing.txt`), miss.map((s, i) => `m${i}\t${s}`).join("\n") + "\n");
