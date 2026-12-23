// The loading page at work (owner 2026-12-18: 「長時間離開回來後先出 loading 畫面全 screen，得內容準備好再顯示」; 2026-12-23: a real measure of how far it is,
// in the player's language). Plain old JavaScript: it must run even where the game cannot. B: this build's folder; S: size of every file it needs.
(function () {
  var B = "__BUILD__", S = __SIZES__, LOCALE = "__LOCALE__", LOCALE_SIZE = __LOCALE_SIZE__;
  // a file of a build that is gone (an old cached page): load the page afresh, once
  addEventListener("error", function (e) {
    var t = e.target;
    if (t && (t.tagName === "SCRIPT" || (t.tagName === "LINK" && t.rel === "stylesheet")) && String(t.src || t.href).indexOf("/" + B + "/") >= 0 && !/[?&]r=/.test(location.search)) location.replace(location.pathname + "?r=" + Date.now());
  }, true);
  window.__bootErr = "";
  addEventListener("error", function (e) { if (!window.__booted && e.message) window.__bootErr = e.message; });
  addEventListener("unhandledrejection", function (e) { if (!window.__booted) window.__bootErr = String((e.reason && e.reason.message) || e.reason); });
  // the language, by the same rule as browserLang in main.ts
  var lang = null, i, w = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
  try { lang = localStorage.getItem("blockverse.lang"); } catch (e) { /* no storage */ }
  if (lang === null) { lang = "en"; for (i = 0; i < w.length; i++) { if (/^zh/i.test(w[i])) { lang = ""; break; } if (/^en/i.test(w[i])) break; } }
  var en = lang === "en", total = 0, k;
  if (en) {
    document.documentElement.lang = "en";
    S[LOCALE] = LOCALE_SIZE; // the English words are fetched along with the rest, not after it
    var l = document.createElement("link"); l.rel = "modulepreload"; l.href = B + "/" + LOCALE; document.head.appendChild(l);
  }
  for (k in S) total += S[k];
  var T = en ? {
    load: "Loading", slow: "The line is slow; it is still coming", ready: "Setting out the jianghu", stuck: "It seems to have stopped. You can wait, or load it again.", bad: "Fangcun Jianghu did not load.", again: "Load again", sub: "Fangcun Jianghu",
    tips: ["Not sure what to do next? Type guide.", "Out of inner force? Sit in meditation and it slowly comes back.", "If you cannot win, run. Getting away is a skill too.", "Ask two people the same thing and you may hear two answers.", "Leave the public world and your character stays on, living among the people.", "Train to live long, live long to grow young. And then?"]
  } : {
    load: "載入中", slow: "網路有點慢，還在載入", ready: "正在鋪開江湖", stuck: "好像停住了。可以再等等，或重新載入。", bad: "方寸江湖沒有順利載入。", again: "重新載入", sub: "",
    tips: ["不知道做什麼，就打「指引」。", "內力不夠？靜修一會兒，慢慢就養回來。", "打不過就逃，逃得掉也是本事。", "同一句話，問兩個人，答的未必一樣。", "離開公開世界，你的角色還在那裡過日子。", "習武求長壽，長壽求還童。然後呢？"]
  };
  try { performance.setResourceTimingBufferSize(600); } catch (e) { /* old browser */ }
  var d, t = 0, shown = 0, had = -1, since = 0, tip = Math.floor(Math.random() * T.tips.length), timer;
  function loaded() {
    var list = performance.getEntriesByType ? performance.getEntriesByType("resource") : [], n = 0, seen = {}, j, at, name;
    for (j = 0; j < list.length; j++) { at = list[j].name.indexOf("/" + B + "/"); name = at < 0 ? "" : list[j].name.slice(at + B.length + 2); if (S[name] && !seen[name] && list[j].responseEnd > 0) { seen[name] = 1; n += S[name]; } }
    return n;
  }
  function tick() {
    if (!d) { d = document.getElementById("splash"); if (!d) return; d.querySelector(".veil-sub").textContent = T.sub; d.querySelector("button").textContent = T.again; d.querySelector(".tip").textContent = T.tips[tip]; }
    if (window.__booted) { clearInterval(timer); d.style.setProperty("--p", 1); d.className += " done"; setTimeout(function () { d.remove(); }, 480); return; }
    t++;
    var got = loaded(), bad = !!window.__bootErr, full = got >= total;
    if (got !== had) { had = got; since = t; }
    var stuck = t - since > 300, goal = full ? .97 : got / total * .92;
    // between two files it creeps, so that a big one does not look like a stop
    shown = Math.min(.97, goal > shown ? shown + (goal - shown) * .3 : shown + (Math.min(goal + .06, .95) > shown ? .001 : 0));
    d.style.setProperty("--p", shown.toFixed(3));
    d.querySelector(".veil-bar").setAttribute("aria-valuenow", String(Math.round(shown * 100)));
    d.querySelector(".msg").textContent = bad ? T.bad : stuck ? T.stuck : (full ? T.ready : t > 80 ? T.slow : T.load) + "…… ".slice(0, en ? 0 : 3) + (en ? "… " : "") + Math.round(shown * 100) + "%";
    d.querySelector(".why").textContent = window.__bootErr;
    d.querySelector("button").hidden = !bad && !stuck;
    d.classList.toggle("failed", bad);
    if (t % 55 === 0) { var e = d.querySelector(".tip"); e.style.opacity = 0; setTimeout(function () { tip = (tip + 1) % T.tips.length; e.textContent = T.tips[tip]; e.style.opacity = 1; }, 400); }
  }
  timer = setInterval(tick, 100);
  window.__splash = tick;
})();
