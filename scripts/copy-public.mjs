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
// a missing build folder reloads once; and if the game has not started after a while (a script failed, an error at
// start), the page says so with a button instead of staying an empty frame (owner 2026-12-17: 「有時 reload page 冇字，只有外殼」)
const recover = `<script>addEventListener("error",function(e){var t=e.target;if(t&&(t.tagName==="SCRIPT"||t.tagName==="LINK")&&String(t.src||t.href).indexOf("/${id}/")>=0&&!/[?&]r=/.test(location.search)){location.replace(location.pathname+"?r="+Date.now())}},true);` +
  `window.__bootErr="";addEventListener("error",function(e){if(!window.__booted&&e.message)window.__bootErr=e.message});addEventListener("unhandledrejection",function(e){if(!window.__booted)window.__bootErr=String(e.reason&&e.reason.message||e.reason)});` +
  // after 8 s still loading: say so (a phone back from a long break may have to fetch everything again on a slow line);
  // the box goes away by itself once the game is up, and says it failed only on an error or after 40 s
  `setTimeout(function(){if(window.__booted)return;var d=document.createElement("div");d.className="bootfail";d.innerHTML='<p class="msg"></p><p class="why"></p><button>重新載入</button>';` +
  `var m=d.querySelector(".msg"),w=d.querySelector(".why"),t=0;d.querySelector("button").onclick=function(){location.replace(location.pathname+"?r="+Date.now())};` +
  `function upd(){if(window.__booted){d.remove();clearInterval(k);return}t+=1;var bad=window.__bootErr||t>64;m.textContent=bad?"方寸江湖沒有順利載入。":"方寸江湖載入中……網絡慢的話要多等一陣。";w.textContent=window.__bootErr||""}` +
  `var k=setInterval(upd,500);upd();document.body.appendChild(d)},8000)</script>`;
const html = readFileSync("dist/index.html", "utf8")
  .replace('href="style.css"', `href="${id}/style.css"`)
  .replace('href="art.css"', `href="${id}/art.css"`)
  .replace('src="client/main.js"', `src="${id}/client/main.js"`)
  .replace("</head>", `${recover}\n</head>`);
if (!html.includes(`${id}/client/main.js`)) throw new Error("index.html: script tag not found");
writeFileSync("dist/index.html", html);
console.log(`copied public/ -> dist/, scripts in dist/${id}/`);
