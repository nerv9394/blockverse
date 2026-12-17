// Gathers every piece of Chinese a player can read that a language's dictionary lacks, numbered, in chunks to translate.
//   node tools/i18n/extract.mjs <lang> [chunk chars]   (after npm run build)
// Writes i18n/<lang>.todo/NNN.txt ("n<TAB>text", line breaks as \n). Translate each into i18n/<lang>.done/NNN.txt with the
// same numbers ("n<TAB>translation"), then node tools/i18n/merge.mjs <lang>.
// Sources: the text fields of every record (i18n TEXT_PATHS, walked exactly as the game does), Chinese string literals in
// the code (what tr() shows, help pages, words shown through tr(variable)), and the fixed words of index.html.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { C } from "../../dist/shared/content.js";
import { mapText, TEXT_PATHS } from "../../dist/shared/i18n.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const lang = process.argv[2] ?? "en";
const CHUNK = Number(process.argv[3] ?? 5000);
const CJK = /[\u3400-\u9fff]/;
const dictFile = join(root, "i18n", `${lang}.tsv`);
const unesc = (s) => s.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\\\/g, "\\");
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\t/g, "\\t").replace(/\n/g, "\\n");
const have = new Set();
if (existsSync(dictFile)) for (const line of readFileSync(dictFile, "utf8").split("\n")) { const i = line.indexOf("\t"); if (i > 0) have.add(unesc(line.slice(0, i))); }

const want = new Map(); // text -> where it was first seen (for ordering by source)
const add = (s, from) => { if (CJK.test(s) && !have.has(s) && !want.has(s)) want.set(s, from); };

// records, in a reading order: the town and newcomer first, then the rest by registry
const order = ["races", "genders", "items", "tiles", "roomtexts", "shichen", "weathers", "conditions", "meals", "liquids", "realms", "degrees",
  "destinies", "traits", "topics", "socials", "skills", "reactions", "quests", "npcs", "places"];
for (const kind of [...order, ...Object.keys(TEXT_PATHS).filter((k) => !order.includes(k))]) {
  const reg = C[kind];
  if (!reg) continue;
  for (const r of reg.list()) mapText(kind, r, (s) => { add(s, `${kind}:${r.id}`); if (s.startsWith("~")) add(s.slice(1), `${kind}:${r.id}`); return s; });
}
// code: string literals with Chinese in them (not template literals that splice values)
const files = [];
const walk = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) walk(p); else if (p.endsWith(".ts")) files.push(p); } };
walk(join(root, "src"));
const records = new Set(["clock", "conditions", "degrees", "destinies", "items", "locales", "meals", "npcs", "places", "quests", "races", "reactions",
  "realms", "recipes", "roomtext", "skills", "socials", "tiles", "traits", "verbs", "weathers"].map((n) => `${n}.ts`));
for (const f of files) {
  if (f.includes("/data/") && records.has(f.split("/").pop())) continue;
  const src = readFileSync(f, "utf8").replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of src.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\$]|\\.)*)`/g)) {
    const raw = m[1] ?? m[2] ?? m[3];
    if (raw === undefined || !CJK.test(raw)) continue;
    let s;
    try { s = JSON.parse(`"${raw.replace(/\\'/g, "'").replace(/\\`/g, "`").replace(/"/g, '\\"').replace(/\\\\"/g, '\\"')}"`); } catch { s = raw; }
    add(s, f.slice(root.length + 1));
  }
}
// the page's fixed words
const html = readFileSync(join(root, "public", "index.html"), "utf8");
for (const m of html.matchAll(/>([^<>]*[\u3400-\u9fff][^<>]*)</g)) add(m[1].trim(), "index.html");
for (const m of html.matchAll(/(?:placeholder|aria-label|title)="([^"]*[\u3400-\u9fff][^"]*)"/g)) add(m[1], "index.html");

const todo = join(root, "i18n", `${lang}.todo`);
if (existsSync(todo)) rmSync(todo, { recursive: true });
mkdirSync(todo, { recursive: true });
let n = 0, part = 0, size = 0, buf = [], total = 0;
const flush = () => { if (buf.length) writeFileSync(join(todo, `${String(part).padStart(3, "0")}.txt`), buf.join("\n") + "\n"); part++; buf = []; size = 0; };
const ids = {};
for (const s of want.keys()) {
  buf.push(`${n}\t${esc(s)}`); ids[n] = s; n++; size += s.length; total += s.length;
  if (size >= CHUNK) flush();
}
flush();
writeFileSync(join(todo, "ids.json"), JSON.stringify(ids));
console.log(`${lang}: ${n} texts, ${total} characters, ${part} chunks in i18n/${lang}.todo (already have ${have.size})`);
