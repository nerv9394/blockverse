// A 絕招 as it is let go (owner 2026-12-24: 「不同的 performance 有不同程度的 popup 動畫」): a stroke of ink for the way it goes (剛 one great sweep, 快 a flight of cuts,
// 巧 a coil), its name in a brush hand, and more of everything the greater it is. The small ones keep to the picture; only the greatest take the whole page, for a moment.
import { ink } from "./scene.js";
import type { GameEvent } from "../shared/game.js";
import { t as tr } from "../shared/i18n.js";

type Art = NonNullable<GameEvent["art"]>;
const LASTS = [0, 1000, 1400, 1900, 2600];
let now: { el: HTMLElement; grade: number; till: number } | undefined, turn = 0;
/** Fetches the strokes before the first is needed (a fight has begun). */
export function readyMoves(): void { for (const n of ["gang", "kuai", "qiao", "burst"] as const) { void ink(`fx-${n}`); if (n !== "burst") void ink(`fx-${n}`, true); } }

export function showMove(art: Art, mine: boolean): void {
  if (now && performance.now() < now.till - 500 && now.grade > art.grade) return; // a small one does not wipe out a great one
  const at = ++turn, app = document.getElementById("app")!, still = matchMedia("(prefers-reduced-motion: reduce)").matches, letters = document.documentElement.lang === "en";
  void Promise.all([ink(`fx-${art.form}`, art.grade > 2), art.grade > 2 ? ink("fx-burst") : undefined]).then(([sweep, burst]) => {
    if (at !== turn) return; now?.el.remove();
    const el = document.createElement("div"), life = LASTS[art.grade] + (art.easy ? 300 : 0); el.className = `move g${art.grade} ${art.form} ${mine ? "mine" : "his"}${still ? " still" : ""}${art.hits ? "" : " missed"}${art.easy ? " easy" : ""}`; el.setAttribute("aria-hidden", "true"); el.style.setProperty("--life", `${life}ms`);
    if (art.grade < 4) { // over the picture, above the words
      const a = app.getBoundingClientRect(), tabs = document.querySelector(".tabs")!.getBoundingClientRect(), live = document.getElementById("live")!, foot = (live.hidden ? document.getElementById("sceneHead")!.getBoundingClientRect().bottom : live.getBoundingClientRect().top);
      el.style.top = `${tabs.bottom - a.top - 26}px`; el.style.height = `${Math.max(130, foot - tabs.bottom + 26)}px`;
    }
    const leaf = (src: HTMLCanvasElement, cls: string) => { const c = document.createElement("canvas"); c.width = src.width; c.height = src.height; c.getContext("2d")!.drawImage(src, 0, 0); c.className = cls; el.append(c); };
    if (burst) leaf(burst, "burst"); leaf(sweep, "sweep");
    const name = document.createElement("div"), parts = letters ? art.name.split(/(?<= )/) : [...art.name], long = letters ? art.name.length / 2.1 : parts.length; name.className = "mvname"; name.style.setProperty("--n", String(Math.max(2, long)));
    parts.forEach((p, i) => { const s = document.createElement("span"); s.textContent = p; s.style.animationDelay = `${(still ? 0 : 120 + i * (art.grade > 2 ? 95 : 60))}ms`; name.append(s); });
    if (art.grade > 1 || art.easy) { const s = document.createElement("i"); s.className = "mvseal"; s.textContent = art.easy ? tr("得心應手") : art.grade === 4 ? tr("絕") : tr(art.form === "gang" ? "剛" : art.form === "kuai" ? "快" : "巧"); s.style.animationDelay = `${still ? 0 : 200 + parts.length * 90}ms`; name.append(s); }
    el.append(name); app.append(el); now = { el, grade: art.grade, till: performance.now() + life };
    if (art.grade > 2 && !still) { app.classList.remove("shook", "shook-hard"); void app.offsetWidth; app.classList.add(art.grade === 4 ? "shook-hard" : "shook"); }
    window.setTimeout(() => { el.remove(); if (now?.el === el) { now = undefined; app.classList.remove("shook", "shook-hard"); } }, life);
  }, () => { /* without its picture a move is still told in words */ });
}
