// A 絕招 as it is let go (owner 2026-12-24: 「不同的 performance 有不同程度的 popup 動畫」): a stroke of ink for the way it goes (剛 one great sweep, 快 a flight of cuts,
// 巧 a coil), its name down the middle of the page in wild grass script
// (owner, the same day: 「可能都畫面中間 字可以是草書 or 狂書」), and more of everything the greater it is.
import { ink } from "./scene.js";
import type { GameEvent } from "../shared/game.js";
import { t as tr } from "../shared/i18n.js";

type Art = NonNullable<GameEvent["art"]>;
/** How long the whole name stands once its last stroke is down (owner 2026-12-24: 「招名未見到就消失，可以停留一下 或早d出現」), and how fast it is written. */
const STANDS = [0, 900, 1100, 1400, 1800], FADE = 350, STROKE = 160;
let now: { el: HTMLElement; grade: number; till: number } | undefined, turn = 0;
/** Fetches the strokes before the first is needed (a fight has begun). */
export function readyMoves(): void { void document.fonts?.load('90px "Fangcun Grass"', "拳").catch(() => undefined); for (const n of ["gang", "kuai", "qiao", "burst"] as const) { void ink(`fx-${n}`); if (n !== "burst") void ink(`fx-${n}`, true); } }

/** `by`: his own colour, and his name where there are more than two. */
export function showMove(art: Art, mine: boolean, by?: { hue: string; name: string }): void {
  if (now && performance.now() < now.till - 500 && now.grade > art.grade) return; // a small one does not wipe out a great one
  const at = ++turn, app = document.getElementById("app")!, stage = document.body.matches(".duel:not(.war)") ? document.querySelector<HTMLElement>(".arena:not([hidden]) .ring2") : null, still = matchMedia("(prefers-reduced-motion: reduce)").matches, letters = document.documentElement.lang === "en";
  void Promise.all([ink(`fx-${art.form}`, art.grade > 2), art.grade > 2 ? ink("fx-burst") : undefined]).then(([sweep, burst]) => {
    if (at !== turn) return; now?.el.remove();
    const parts = letters ? art.name.split(/(?<= )/) : [...art.name], from = still ? 0 : art.grade > 2 ? 150 : 40, step = still ? 0 : art.grade > 2 ? 80 : 60;
    const el = document.createElement("div"), life = from + (parts.length - 1) * step + STROKE + STANDS[art.grade] + (art.easy ? 200 : 0) + FADE; el.className = `move g${art.grade} ${art.form} ${mine ? "mine" : "his"}${still ? " still" : ""}${art.hits ? "" : " missed"}${art.easy ? " easy" : ""}`; el.setAttribute("aria-hidden", "true"); el.style.setProperty("--life", `${life}ms`);
    const leaf = (src: HTMLCanvasElement, cls: string) => { const c = document.createElement("canvas"); c.width = src.width; c.height = src.height; c.getContext("2d")!.drawImage(src, 0, 0); c.className = cls; el.append(c); };
    if (burst) leaf(burst, "burst"); leaf(sweep, "sweep");
    const name = document.createElement("div"), long = letters ? art.name.length / 2.1 : parts.length; name.className = "mvname"; name.style.setProperty("--n", String(Math.max(2, long)));
    { const who = document.createElement("i"); who.className = "mvwho"; who.textContent = mine ? (letters ? "You" : "我") : by?.name || tr("敵"); if (!letters && who.textContent.length > 1) who.classList.add("named"); if (by) el.style.setProperty("--of", by.hue); el.append(who); } // whose it is, before anything else
    parts.forEach((p, i) => { const s = document.createElement("span"); s.textContent = p; s.style.animationDelay = `${from + i * step}ms`;
      if (!letters) { const k = p.charCodeAt(0) * 7 + i * 13; s.style.transform = `translateX(${((i % 2 ? 1 : -1) * (4 + k % 9) / 100).toFixed(2)}em) rotate(${(k % 11) - 6}deg) scale(${(0.88 + (k % 5) * 0.075).toFixed(2)})`; } // one hand, no two characters alike
      name.append(s); });
    if (art.grade > 1 || art.easy) { const s = document.createElement("i"); s.className = "mvseal"; s.textContent = art.easy ? tr("得心應手") : art.grade === 4 ? tr("絕") : tr(art.form === "gang" ? "剛" : art.form === "kuai" ? "快" : "巧"); s.style.animationDelay = `${still ? 0 : from + parts.length * step + 60}ms`; name.append(s); }
    el.append(name); if (stage) { el.classList.add("back"); stage.insertBefore(el, stage.querySelector(".field")); } else app.append(el); now = { el, grade: art.grade, till: performance.now() + life };
    if (art.grade > 2 && !still) { app.classList.remove("shook", "shook-hard"); void app.offsetWidth; app.classList.add(art.grade === 4 ? "shook-hard" : "shook"); }
    window.setTimeout(() => { el.remove(); if (now?.el === el) { now = undefined; app.classList.remove("shook", "shook-hard"); } }, life);
  }, () => { /* without its picture a move is still told in words */ });
}
