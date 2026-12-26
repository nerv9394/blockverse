// A fight takes the whole screen (owner 2026-12-26: 「打鬥還是要全 screen，分清敵我」): you on the left in jade, the foe on the right in red, face to face; under them the blows,
// yours from the left, his from the right; at the foot the buttons. Everything else (the hour, the tabs, the map, the four doors) is away until it is over.
import { figure } from "./scene.js";
import type { Picture } from "./sights.js";
import { t as tr } from "../shared/i18n.js";

export interface Fighting { name: string; pic: Picture; share: number; word: string; form?: string; beats: boolean; windup?: boolean; down?: boolean; more?: string }
const box = document.getElementById("arena")!, still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (cls: string, up: HTMLElement, tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; up.append(e); return e; };
const stage = el("ring2", box);
/** One of the two: his picture, and over it his name, his 氣 and how he looks. */
function side(which: "me" | "foe") {
  const fig = el(`fig ${which}`, stage), card = el(`card ${which}`, box, which === "foe" ? "button" : "div"), top = el("nm", card), seal = el("seal", top, "i"), name = el("n", top, "b"), bar = el("bar", card), fill = el("fill", bar, "b"), foot = el("ft", card), word = el("w", foot, "span"), form = el("fm", foot, "span");
  return { fig, card, seal, name, fill, bar, word, form, pic: "", was: 1 };
}
const S = { me: side("me"), foe: side("foe") }, call = el("call", stage), end = el("end", stage);
export const foeCard = S.foe.card as HTMLButtonElement;
export const moreBtn = el("arenamore", box, "button") as HTMLButtonElement; moreBtn.type = "button"; moreBtn.textContent = "⋯"; foeCard.type = "button";

export function drawArena(me: Fighting, foe: Fighting): void {
  S.me.seal.textContent = document.documentElement.lang === "en" ? "You" : "我"; S.foe.seal.textContent = tr("敵");
  for (const [k, f] of [["me", me], ["foe", foe]] as const) {
    const s = S[k], r = Math.max(0, Math.min(1, f.share));
    if (s.name.textContent !== f.name) { s.name.textContent = f.name; s.name.classList.toggle("long", f.name.length > (document.documentElement.lang === "en" ? 12 : 5)); }
    s.fill.style.width = `${(r * 100).toFixed(1)}%`; s.bar.classList.toggle("low", r < 0.3); s.word.textContent = f.word + (f.more ? tr("・") + f.more : "");
    s.form.textContent = f.form ?? ""; s.form.classList.toggle("beats", f.beats); s.fig.classList.toggle("down", !!f.down); s.fig.classList.toggle("windup", !!f.windup);
    const key = f.pic; if (s.pic !== key) { s.pic = key; void figure(f.pic).then((c) => { if (s.pic === key) { c.className = "body"; s.fig.replaceChildren(c); } }, () => undefined); }
  }
  call.textContent = foe.windup && !foe.down ? tr("他要出絕招了！") : ""; call.hidden = !call.textContent;
}
/** A blow: who struck leans in, who was struck is shaken, or was not there. */
export function blowSeen(from: "me" | "foe", landed: boolean): void {
  if (!document.body.classList.contains("duel")) return;
  const a = S[from].fig, b = S[from === "me" ? "foe" : "me"].fig, again = (e: HTMLElement, c: string) => { e.classList.remove("lunge", "struck", "dodged"); void e.offsetWidth; e.classList.add(c); };
  if (!still.matches) { again(a, "lunge"); again(b, landed ? "struck" : "dodged"); }
  const w = document.createElement("span"); w.className = `struckword ${landed ? "yes" : "no"} on-${from === "me" ? "foe" : "me"}`; w.textContent = landed ? tr("中") : tr("避"); stage.querySelectorAll(`.struckword.on-${from === "me" ? "foe" : "me"}`).forEach((x) => x.remove()); stage.append(w); window.setTimeout(() => w.remove(), 1100);
}
export function openArena(): void { end.hidden = true; end.textContent = ""; box.hidden = false; document.body.classList.remove("duelover", "dueldock"); document.body.classList.add("duel"); }
/** It is over: how, in one great character, until the page comes back. */
export function endArena(how: "won" | "lost" | "", felled = true): void { document.body.classList.add("duelover"); call.hidden = true; end.textContent = how === "won" ? tr("勝") : how === "lost" ? tr("敗") : ""; end.className = `end ${how}`; end.hidden = !how; if (how) { const s = S[how === "won" ? "foe" : "me"]; s.fig.classList.add("down"); if (felled) s.fill.style.width = "0"; } }
export function closeArena(): void { box.hidden = true; document.body.classList.remove("duel", "duelover", "dueldock"); stage.querySelectorAll(".struckword").forEach((x) => x.remove()); }
