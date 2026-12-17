// Copy static files (HTML, CSS) next to the compiled JavaScript in dist/, and give each build its own folder
// for the scripts and the stylesheet. GitHub Pages lets browsers cache files for ten minutes, so after a push a
// phone could mix new and old modules and fail to start; with a fresh folder per build every file is new.
// index.html points at the folder; if the folder is gone (an old cached index.html), the page reloads itself
// once with a query that skips the cache.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync } from "node:fs";

mkdirSync("dist", { recursive: true });
cpSync("public", "dist", { recursive: true });
for (const f of readdirSync("dist")) if (f.startsWith("b-")) rmSync(`dist/${f}`, { recursive: true, force: true });
const id = `b-${(process.env.GITHUB_SHA ?? Date.now().toString(36)).slice(0, 10)}`;
for (const d of ["client", "shared"]) cpSync(`dist/${d}`, `dist/${id}/${d}`, { recursive: true });
cpSync("dist/style.css", `dist/${id}/style.css`);
cpSync("dist/art.css", `dist/${id}/art.css`);
const recover = `<script>addEventListener("error",function(e){var t=e.target;if(t&&(t.tagName==="SCRIPT"||t.tagName==="LINK")&&String(t.src||t.href).indexOf("/${id}/")>=0&&!/[?&]r=/.test(location.search)){location.replace(location.pathname+"?r="+Date.now())}},true)</script>`;
const html = readFileSync("dist/index.html", "utf8")
  .replace('href="style.css"', `href="${id}/style.css"`)
  .replace('href="art.css"', `href="${id}/art.css"`)
  .replace('src="client/main.js"', `src="${id}/client/main.js"`)
  .replace("</head>", `${recover}\n</head>`);
if (!html.includes(`${id}/client/main.js`)) throw new Error("index.html: script tag not found");
writeFileSync("dist/index.html", html);
console.log(`copied public/ -> dist/, scripts in dist/${id}/`);
