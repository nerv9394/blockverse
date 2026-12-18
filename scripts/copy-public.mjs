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
  // a full-screen loading page from the first moment until the game is ready (owner 2026-12-18: 「長時間離開回來後先出
  // loading 畫面全 screen，得內容準備好再顯示」): after 8 s it adds that a slow line takes longer, on an error or after 40 s
  // it says the game did not load, with a button; once main.ts sets __booted it fades out and goes
  `(function(){var t=0,d,k;function bad(){return window.__bootErr||t>400}function upd(){d=d||document.getElementById("splash");if(!d)return;` +
  `if(window.__booted){clearInterval(k);d.classList.add("done");setTimeout(function(){d.remove()},400);return}t+=1;` +
  `var m=d.querySelector(".msg"),w=d.querySelector(".why"),b=d.querySelector("button");` +
  `m.textContent=bad()?"方寸江湖沒有順利載入。":t>80?"載入中……網絡慢的話要多等一陣。":"載入中……";w.textContent=window.__bootErr||"";b.hidden=!bad();d.classList.toggle("failed",!!bad())}` +
  `k=setInterval(upd,100);addEventListener("DOMContentLoaded",upd)})()</script>`;
const splash = `<div id="splash" role="status" aria-live="polite"><div class="sp-in"><div class="sp-seal">方寸</div><div class="sp-name">方寸江湖</div>` +
  `<div class="sp-bar"><i></i></div><p class="msg">載入中……</p><p class="why"></p>` +
  `<button hidden onclick="location.replace(location.pathname+'?r='+Date.now())">重新載入</button></div></div>` +
  // its look is inline: style.css may be what is still loading
  `<style>#splash{position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;background:#1d1813;color:#f0e4c8;` +
  `font-family:"Noto Serif TC","Songti TC",serif;text-align:center;transition:opacity .35s}#splash.done{opacity:0;pointer-events:none}` +
  `#splash .sp-seal{display:inline-block;width:64px;height:64px;line-height:64px;border-radius:8px;background:#a8322a;color:#fbe9d0;font-size:22px;letter-spacing:2px;margin-bottom:14px}` +
  `#splash .sp-name{font-size:28px;letter-spacing:.3em;color:#e6c27a;margin-bottom:18px}` +
  `#splash .sp-bar{width:160px;height:3px;margin:0 auto 14px;background:rgba(230,194,122,.18);overflow:hidden;border-radius:2px}` +
  `#splash .sp-bar i{display:block;width:40%;height:100%;background:#e6c27a;animation:spbar 1.2s ease-in-out infinite}` +
  `#splash.failed .sp-bar{display:none}@keyframes spbar{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}` +
  `#splash .msg{font-size:15px;margin:0 24px;color:#d8c9a8}#splash .why{font-size:12px;color:#a99a80;word-break:break-all;margin:6px 24px}` +
  `#splash button{margin-top:10px;min-height:44px;padding:0 20px;border-radius:10px;border:1px solid rgba(226,182,92,.6);background:#4a3a22;color:#f6e7c2;font-size:16px}</style>`;
const html = readFileSync("dist/index.html", "utf8")
  .replace('href="style.css"', `href="${id}/style.css"`)
  .replace('href="art.css"', `href="${id}/art.css"`)
  .replace('src="client/main.js"', `src="${id}/client/main.js"`)
  .replace("</head>", `${recover}\n</head>`)
  .replace("<body>", `<body>\n${splash}`);
if (!html.includes('id="splash"')) throw new Error("index.html: <body> not found");
if (!html.includes(`${id}/client/main.js`)) throw new Error("index.html: script tag not found");
writeFileSync("dist/index.html", html);
console.log(`copied public/ -> dist/, scripts in dist/${id}/`);
