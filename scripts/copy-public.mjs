// Copy static files (HTML, CSS) next to the compiled JavaScript in dist/, and give each build its own folder
// for the scripts and the stylesheet. GitHub Pages lets browsers cache files for ten minutes, so after a push a
// phone could mix new and old modules and fail to start; with a fresh folder per build every file is new.
// index.html points at the folder; if the folder is gone (an old cached index.html), the page reloads itself
// once with a query that skips the cache.
import { dirname, join } from "node:path/posix";
import { gzipSync } from "node:zlib";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync } from "node:fs";

mkdirSync("dist", { recursive: true });
cpSync("public", "dist", { recursive: true });
for (const f of readdirSync("dist")) if (f.startsWith("b-")) rmSync(`dist/${f}`, { recursive: true, force: true });
const id = `b-${(process.env.GITHUB_SHA ?? Date.now().toString(36)).slice(0, 10)}`;
for (const d of ["client", "shared"]) cpSync(`dist/${d}`, `dist/${id}/${d}`, { recursive: true });
cpSync("dist/style.css", `dist/${id}/style.css`);
cpSync("dist/art.css", `dist/${id}/art.css`);
// the pictures a stylesheet names stay in dist/ink, each asked for by its length, so that a changed one is fetched anew
writeFileSync(`dist/${id}/theme.css`, readFileSync("dist/theme.css", "utf8").replace(/url\("(ink\/[\w-]+\.webp)"\)/g, (_, f) => `url("../${f}?v=${readFileSync(`dist/${f}`).length}")`));
// the typeface stays in dist/fonts under names that change with their content: a phone keeps it from one build to the next
writeFileSync(`dist/${id}/fonts.css`, readFileSync("dist/fonts.css", "utf8").replaceAll("url(fonts/", "url(../fonts/"));
// The loading page (scripts/splash): a missing build folder reloads once, an error at start is told with a button instead of an empty frame (owner
// 2026-12-17: 「有時 reload page 冇字，只有外殼」), and how far it has come is measured by the files that are in.
const part = (f) => readFileSync(`scripts/splash/${f}`, "utf8");
// every module the client imports at the start, found by following its imports: all are asked for at once (modulepreload). Found one after
// another, a dozen deep, each step cost a phone a round trip.
const LOCALE = "shared/data/locale_en.js", mods = new Set();
(function follow(f) {
  if (mods.has(f)) return;
  mods.add(f);
  for (const m of readFileSync(`dist/${f}`, "utf8").matchAll(/^\s*(?:import|export)\b[^;"']*?["'](\.[^"']+)["']/gm)) follow(join(dirname(f), m[1]));
})("client/main.js");
if (mods.size < 40 || mods.has(LOCALE)) throw new Error(`copy-public: ${mods.size} modules followed from client/main.js`);
const kb = (f) => Math.max(1, Math.round(gzipSync(readFileSync(`dist/${f}`)).length / 1024));
const sizes = Object.fromEntries([...mods, "style.css", "art.css", "fonts.css", "theme.css"].map((f) => [f, kb(f)]));
const boot = part("boot.js").replace(/^\s*\/\/.*\n/gm, "").replace("__BUILD__", id).replace("__SIZES__", JSON.stringify(sizes)).replace("__LOCALE__", LOCALE).replace("__LOCALE_SIZE__", String(kb(LOCALE)));
const veilV = String(readFileSync("public/ink/veil.webp").length);
const veil = part("veil.css").replace("__NAME__", `data:image/webp;base64,${readFileSync("scripts/splash/name.webp").toString("base64")}`).replace("__VEIL__", veilV);
const recover = `<link rel="preload" as="image" href="ink/veil.webp?v=${veilV}" fetchpriority="high">\n<style>${veil}</style>\n<script>${boot}</script>`;
// asked for only after the loading page itself is there: in the head the stylesheets held back its first picture for seconds on a slow line
const rest = `<link rel="stylesheet" href="${id}/style.css">\n<link rel="stylesheet" href="${id}/art.css">\n<link rel="stylesheet" href="${id}/fonts.css">\n<link rel="stylesheet" href="${id}/theme.css">\n${[...mods].map((f) => `<link rel="modulepreload" href="${id}/${f}">`).join("\n")}`;
const splash = `<div id="splash" class="veil" role="status"><div class="veil-moon"></div><div class="veil-hills"></div><div class="veil-in">` +
  `<div class="veil-name">方寸江湖</div><span class="veil-seal">武</span><p class="veil-sub"></p><div class="veil-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>` +
  `<p class="msg"></p><p class="tip" aria-hidden="true"></p><p class="why"></p><button hidden onclick="location.replace(location.pathname+'?r='+Date.now())"></button></div></div><script>__splash()</script>`;
const html = readFileSync("dist/index.html", "utf8")
  .replace('<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="art.css">\n<link rel="stylesheet" href="fonts.css">\n<link rel="stylesheet" href="theme.css">\n', "")
  .replace('src="client/main.js"', `src="${id}/client/main.js"`)
  .replace("</head>", () => `${recover}\n</head>`)
  .replace("<body>", () => `<body>\n${splash}\n${rest}`);
if (!html.includes('id="splash"')) throw new Error("index.html: <body> not found");
if (!html.includes(`${id}/client/main.js`)) throw new Error("index.html: script tag not found");
writeFileSync("dist/index.html", html);
console.log(`copied public/ -> dist/, scripts in dist/${id}/`);
