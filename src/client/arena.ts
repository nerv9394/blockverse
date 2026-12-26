// A fight takes the whole screen (owner 2026-12-26: 「打鬥還是要全 screen，分清敵我」): you on the left in jade, the foe on the right in red, face to face; under them the blows,
// yours from the left, his from the right; at the foot the buttons. Everything else (the hour, the tabs, the map, the four doors) is away until it is over.
import { paintFighter, type Act, type Look } from "./fighter.js";
import { t as tr } from "../shared/i18n.js";

export interface Fighting { name: string; look: Look; share: number; word: string; form?: string; beats: boolean; windup?: boolean; down?: boolean; more?: string }
const box = document.getElementById("arena")!, still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (cls: string, up: HTMLElement, tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; up.append(e); return e; };
const stage = el("ring2", box);
const field = el("field", stage, "canvas") as HTMLCanvasElement;
/** One of the two: his name, his 氣 and how he looks. */
function side(which: "me" | "foe") {
  const card = el(`card ${which}`, box, which === "foe" ? "button" : "div"), top = el("nm", card), seal = el("seal", top, "i"), name = el("n", top, "b"), bar = el("bar", card), fill = el("fill", bar, "b"), foot = el("ft", card), word = el("w", foot, "span"), form = el("fm", foot, "span");
  return { card, seal, name, fill, bar, word, form, look: undefined as Look | undefined, act: "stand" as Act, since: 0, long: 1, goes: 0, down: false, windup: false };
}
/** The beat: both strike when the line is full (one heartbeat), and a way chosen before that counts. */
const pulse = el("pulse", box), line = el("line", pulse, "i");
export function beat(): void { if (still.matches) return; line.classList.remove("run"); void line.offsetWidth; line.classList.add("run"); }
const S = { me: side("me"), foe: side("foe") }, call = el("call", stage), end = el("end", stage);
export const foeCard = S.foe.card as HTMLButtonElement;
export const moreBtn = el("arenamore", box, "button") as HTMLButtonElement; moreBtn.type = "button"; moreBtn.textContent = "⋯"; foeCard.type = "button";

export function drawArena(me: Fighting, foe: Fighting): void {
  S.me.seal.textContent = document.documentElement.lang === "en" ? "You" : "我"; S.foe.seal.textContent = tr("敵");
  for (const [k, f] of [["me", me], ["foe", foe]] as const) {
    const s = S[k], r = Math.max(0, Math.min(1, f.share));
    if (s.name.textContent !== f.name) { s.name.textContent = f.name; s.name.classList.toggle("long", f.name.length > (document.documentElement.lang === "en" ? 12 : 5)); }
    s.fill.style.width = `${(r * 100).toFixed(1)}%`; s.bar.classList.toggle("low", r < 0.3); s.word.textContent = f.word + (f.more ? tr("・") + f.more : "");
    s.form.textContent = f.form ?? ""; s.form.classList.toggle("beats", f.beats); s.look = f.look; s.windup = !!f.windup; fall(s, !!f.down);
  }
  call.textContent = foe.windup && !foe.down ? tr("他要出絕招了！") : ""; call.hidden = !call.textContent;
}
type Side = ReturnType<typeof side>;
/** One goes down, and stays there. */
function fall(s: Side, yes: boolean): void { if (yes === s.down) return; s.down = yes; s.act = yes ? "down" : "stand"; s.since = performance.now(); s.long = 620; s.goes = 0; }
/** The blows of a round come together in the rules; here one follows the other, so that one sees who strikes and what the other does. */
const waiting: { from: "me" | "foe"; how: "gang" | "kuai" | "qiao"; end: "hit" | "block" | "dodge"; big: boolean }[] = []; let busy = 0;
const BLOW = 820;
export function blowSeen(from: "me" | "foe", how: "gang" | "kuai" | "qiao", end: "hit" | "block" | "dodge", big = false): void { if (!document.body.classList.contains("duel")) return; waiting.push({ from, how, end, big }); while (waiting.length > 3) waiting.shift(); }
function next(now: number): void {
  if (now < busy) return; const b = waiting.shift(); if (!b) return; busy = now + BLOW; const a = S[b.from], d = S[b.from === "me" ? "foe" : "me"], on = b.from === "me" ? "foe" : "me";
  if (!a.down || a === d) { a.act = b.how; a.since = now; a.long = BLOW; a.goes = 1; } if (!d.down) { d.act = b.end === "hit" ? "hurt" : b.end; d.since = now; d.long = BLOW; d.goes = 0; }
  window.setTimeout(() => { if (box.hidden) return; const w = document.createElement("span"); w.className = `struckword ${b.end === "hit" ? "yes" : "no"} on-${on}${b.big ? " big" : ""}`; w.textContent = b.end === "hit" ? tr("中") : b.end === "block" ? tr("擋") : tr("避"); stage.querySelectorAll(`.struckword.on-${on}`).forEach((x) => x.remove()); w.style.left = `${at[on]}px`; stage.append(w); window.setTimeout(() => w.remove(), 1000); if (b.end !== "dodge") splash.push({ at: performance.now(), on, hit: b.end === "hit", big: b.big }); }, BLOW * 0.5);
}
/** Where a blow lands: drops of ink for a wound, sparks where steel meets steel. */
const splash: { at: number; on: "me" | "foe"; hit: boolean; big: boolean }[] = [];
let drawing = 0; const at = { me: 0, foe: 0 };
function draw(now: number): void {
  drawing = 0; if (box.hidden) return; const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (field.width !== Math.round(w * dpr) || field.height !== Math.round(h * dpr)) { field.width = Math.round(w * dpr); field.height = Math.round(h * dpr); }
  const c = field.getContext("2d")!; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h); next(now);
  const tall = Math.min(h * 0.66, w * 0.36), apart = Math.min(w * 0.44, tall * 2.1), floor = h - 16, X = { me: w / 2 - apart / 2, foe: w / 2 + apart / 2 }, night = ["night", "dusk"].includes(document.body.dataset.sky ?? ""); Object.assign(at, X);
  const state = (k: "me" | "foe") => { const s = S[k]; let t = (now - s.since) / s.long; if (s.act !== "down" && t >= 1) { s.act = s.windup ? "gather" : "stand"; if (s.windup && t > 1.6) t = 1; s.goes = 0; } return { s, t: s.act === "gather" ? Math.min(1, t) : Math.max(0, Math.min(1, t)) }; };
  const M = { me: state("me"), foe: state("foe") }, order: ("me" | "foe")[] = M.me.s.goes ? ["foe", "me"] : ["me", "foe"];
  for (const k of ["me", "foe"] as const) { // each on his own ground: jade or red, and by night a light to be seen in
    if (night) { const g = c.createRadialGradient(X[k], floor - tall * 0.55, 4, X[k], floor - tall * 0.55, tall * 0.86); g.addColorStop(0, "rgba(232,224,204,.74)"); g.addColorStop(0.55, "rgba(222,214,196,.4)"); g.addColorStop(1, "rgba(222,214,196,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    c.save(); c.translate(X[k], floor); c.scale(1, 0.16); const g = c.createRadialGradient(0, 0, 2, 0, 0, tall * 0.5); g.addColorStop(0, k === "me" ? "rgba(29,138,108,.6)" : "rgba(194,59,34,.6)"); g.addColorStop(1, k === "me" ? "rgba(29,138,108,0)" : "rgba(194,59,34,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, tall * 0.5, 0, 7); c.fill(); c.restore();
  }
  for (const k of order) { const { s, t } = M[k], look = s.look; if (!look) continue;
    const reach = look.beast ? 0.5 : s.act === "qiao" ? 0.62 : { sword: 0.92, blade: 0.88, staff: 0.9, spear: 1.05, hammer: 0.82, whip: 1, bow: 0.4 }[look.arms ?? ""] ?? 0.5, step = s.goes ? Math.max(0, apart - tall * (reach + 0.14)) * Math.max(0, Math.min(1, t < 0.5 ? (t - 0.12) / 0.34 : (1 - t) / 0.3)) : 0, dir = k === "me" ? 1 : -1;
    if (s.windup && !s.down) { const p = 0.5 + 0.5 * Math.sin(now / 130), g = c.createRadialGradient(X[k], floor - tall * 0.5, 2, X[k], floor - tall * 0.5, tall * (0.6 + 0.1 * p)); g.addColorStop(0, `rgba(214,72,40,${0.32 + 0.2 * p})`); g.addColorStop(1, "rgba(214,72,40,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    paintFighter(c, look, still.matches && s.act !== "down" ? "stand" : s.act, t, still.matches ? 0 : (now / 2600 + (k === "me" ? 0 : 0.4)) % 1, [X[k] + dir * step, floor], tall, k === "foe", dpr); }
  for (let i = splash.length - 1; i >= 0; i--) { const p = splash[i]!, u = (now - p.at) / 460; if (u >= 1) { splash.splice(i, 1); continue; } const dir = p.on === "foe" ? 1 : -1, x = X[p.on] - dir * tall * 0.1, y = floor - tall * 0.62, n = p.big ? 16 : 9;
    for (let j = 0; j < n; j++) { const a = (p.hit ? -1.3 + (j / n) * 2.6 : (j / n) * 6.283) + (p.at % 7), r = tall * (p.big ? 0.5 : 0.32) * Math.sqrt(u) * (0.5 + ((j * 37) % 10) / 16); c.globalAlpha = 1 - u; if (p.hit) { c.fillStyle = "#8f2a1c"; c.beginPath(); c.arc(x + dir * Math.cos(a) * r, y + Math.sin(a) * r + u * u * tall * 0.22, (1 - u) * (1.4 + (j % 4)) + 0.6, 0, 7); c.fill(); } else { c.strokeStyle = "#d9a441"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } } c.globalAlpha = 1; }
  drawing = requestAnimationFrame(draw);
}
export function openArena(): void { waiting.length = splash.length = 0; busy = 0; for (const s of [S.me, S.foe]) { s.down = s.windup = false; s.act = "stand"; s.goes = 0; } if (!drawing) drawing = requestAnimationFrame(draw); end.hidden = true; end.textContent = ""; box.hidden = false; document.body.classList.remove("duelover", "dueldock"); document.body.classList.add("duel"); }
/** It is over: how, in one great character, until the page comes back. */
export function endArena(how: "won" | "lost" | "", felled = true): void { document.body.classList.add("duelover"); call.hidden = true; end.textContent = how === "won" ? tr("勝") : how === "lost" ? tr("敗") : ""; end.className = `end ${how}`; end.hidden = !how; S.me.windup = S.foe.windup = false; waiting.length = 0; if (how) { const s = S[how === "won" ? "foe" : "me"]; fall(s, true); if (felled) s.fill.style.width = "0"; } }
export function closeArena(): void { box.hidden = true; document.body.classList.remove("duel", "duelover", "dueldock"); stage.querySelectorAll(".struckword").forEach((x) => x.remove()); }
