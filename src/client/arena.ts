// A fight takes the whole screen (owner 2026-12-26: 「打鬥還是要全 screen，分清敵我」): you on the left in jade, the foe on the right in red, face to face; under them the blows,
// yours from the left, his from the right; at the foot the buttons. Everything else (the hour, the tabs, the map, the four doors) is away until it is over.
import { begin, drawActor, drawTrail, newActor, paper, type Look } from "./fighter.js";
import { t as tr } from "../shared/i18n.js";

export interface Fighting { name: string; look: Look; share: number; word: string; form?: string; beats: boolean; windup?: boolean; down?: boolean; more?: string }
const box = document.getElementById("arena")!, still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (cls: string, up: HTMLElement, tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; up.append(e); return e; };
const stage = el("ring2", box);
const field = el("field", stage, "canvas") as HTMLCanvasElement;
/** One of the two: his name, his 氣 and how he looks. */
function side(which: "me" | "foe") {
  const card = el(`card ${which}`, box, which === "foe" ? "button" : "div"), top = el("nm", card), seal = el("seal", top, "i"), name = el("n", top, "b"), bar = el("bar", card), fill = el("fill", bar, "b"), foot = el("ft", card), word = el("w", foot, "span"), form = el("fm", foot, "span");
  return { card, seal, name, fill, bar, word, form, look: undefined as Look | undefined, body: newActor(), down: false, windup: false };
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
/** The clock of the stage: it all but stands for a moment when a blow lands, so that one feels it. */
let clock = 0, before = 0, held = 0;
const armed = (s: Side) => !!s.look?.arms;
/** One goes down, and stays there. */
function fall(s: Side, yes: boolean): void { if (yes === s.down) return; s.down = yes; begin(s.body, yes ? "down" : "stand", clock, yes ? 1300 : 700, armed(s)); }
/** The blows of a round come together in the rules; here one follows the other, so that one sees who strikes and what the other does. */
const waiting: { from: "me" | "foe"; how: "gang" | "kuai" | "qiao"; end: "hit" | "block" | "dodge"; big: boolean }[] = []; let busy = 0;
const BLOW = 960;
export function blowSeen(from: "me" | "foe", how: "gang" | "kuai" | "qiao", end: "hit" | "block" | "dodge", big = false): void { if (!document.body.classList.contains("duel")) return; waiting.push({ from, how, end, big }); while (waiting.length > 3) waiting.shift(); }
function next(): void {
  if (clock < busy) return; const b = waiting.shift(); if (!b) return; busy = clock + BLOW; const on = b.from === "me" ? "foe" : "me", a = S[b.from], d = S[on];
  if (!a.down) begin(a.body, b.how, clock, BLOW, armed(a), 1);
  if (!d.down) { const big = b.big && b.end === "hit"; begin(d.body, b.end !== "hit" ? b.end : big ? "felled" : "hurt", clock, big ? BLOW * 1.75 : BLOW, armed(d)); if (big) busy += BLOW * 0.55; }
  lands.push({ at: clock + BLOW * 0.49, on, end: b.end, big: b.big });
}
const lands: { at: number; on: "me" | "foe"; end: "hit" | "block" | "dodge"; big: boolean }[] = [];
function land(b: (typeof lands)[number]): void {
  const w = document.createElement("span"); w.className = `struckword ${b.end === "hit" ? "yes" : "no"} on-${b.on}${b.big ? " big" : ""}`; w.textContent = b.end === "hit" ? tr("中") : b.end === "block" ? tr("擋") : tr("避"); w.style.left = `${at[b.on]}px`;
  stage.querySelectorAll(`.struckword.on-${b.on}`).forEach((x) => x.remove()); stage.append(w); window.setTimeout(() => w.remove(), 1000); if (b.end === "dodge") return;
  splash.push({ at: clock, on: b.on, hit: b.end === "hit", big: b.big, k: Math.random() * 7 }); if (!still.matches) held = b.big ? 130 : b.end === "hit" ? 75 : 45;
}
/** Where a blow lands: drops of ink for a wound, sparks where steel meets steel. */
const splash: { at: number; on: "me" | "foe"; hit: boolean; big: boolean; k: number }[] = [];
const layer = document.createElement("canvas");
let drawing = 0; const at = { me: 0, foe: 0 };
function draw(now: number): void {
  drawing = 0; if (box.hidden) return; const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr); if (field.width !== W || field.height !== H) { field.width = layer.width = W; field.height = layer.height = H; }
  const gone = Math.max(0, Math.min(60, now - before)); before = now; if (held > 0) { held -= gone; clock += gone * 0.07; } else clock += gone;
  next(); for (let i = lands.length - 1; i >= 0; i--) if (lands[i]!.at <= clock) land(lands.splice(i, 1)[0]!);
  const c = field.getContext("2d")!; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const tall = Math.min(h * 0.68, w * 0.36), u = tall / 100, apart = Math.min(w * 0.46, tall * 2.25), floor = h - 15, X = { me: w / 2 - apart / 2, foe: w / 2 + apart / 2 }, night = ["night", "dusk"].includes(document.body.dataset.sky ?? "");
  if (night) { c.save(); c.translate(w / 2, floor - tall * 0.5); c.scale(1, (floor - tall * 0.5) / (w * 0.5)); const g = c.createRadialGradient(0, 0, w * 0.08, 0, 0, w * 0.5); g.addColorStop(0, "rgba(232,224,204,.78)"); g.addColorStop(0.62, "rgba(226,218,198,.62)"); g.addColorStop(1, "rgba(222,214,196,0)"); c.fillStyle = g; c.fillRect(-w / 2, -h * 2, w, h * 4); c.restore(); } // by night they fight in the light of a lamp: black ink wants something to be black on
  const L = layer.getContext("2d")!; L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, W, H); const z = u * dpr, order: ("me" | "foe")[] = S.me.body.goes ? ["foe", "me"] : ["me", "foe"];
  for (const k of ["me", "foe"] as const) {
    const s = S[k], b = s.body, t = (clock - b.since) / b.long, reach = !s.look ? 50 : s.look.beast ? 58 : b.move.by === "foot" ? 52 : { sword: 74, blade: 70, staff: 72, spear: 90, hammer: 68, whip: 84, bow: 0 }[s.look.arms ?? ""] ?? 42;
    if (t >= 1 && !s.down && !["win"].includes(b.act)) { if (s.windup && b.act !== "gather") begin(b, "gather", clock, 900, armed(s)); else if (s.windup) b.since = clock - b.long; else if (b.act !== "stand") begin(b, "stand", clock, 260, armed(s)); }
    const step = b.goes ? Math.max(0, apart / u - reach - 26) * smooth((t - 0.1) / 0.32) * (1 - smooth((t - 0.66) / 0.34)) : 0; b.way += (step - b.way) * (1 - Math.exp(-gone / 34)); if (!b.goes && t >= 0) b.way *= Math.exp(-gone / 90);
    c.save(); c.translate(X[k] + (k === "me" ? 1 : -1) * b.way * u, floor); c.scale(1, 0.13); const g = c.createRadialGradient(0, 0, 2, 0, 0, tall * 0.5); g.addColorStop(0, k === "me" ? "rgba(29,138,108,.6)" : "rgba(194,59,34,.6)"); g.addColorStop(1, k === "me" ? "rgba(29,138,108,0)" : "rgba(194,59,34,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, tall * 0.5, 0, 7); c.fill(); c.restore();
    if (s.windup && !s.down) { const p = 0.5 + 0.5 * Math.sin(now / 130), q = c.createRadialGradient(X[k], floor - tall * 0.5, 2, X[k], floor - tall * 0.5, tall * (0.62 + 0.1 * p)); q.addColorStop(0, `rgba(214,72,40,${0.3 + 0.2 * p})`); q.addColorStop(1, "rgba(214,72,40,0)"); c.fillStyle = q; c.fillRect(0, 0, w, h); }
  }
  at.me = X.me + S.me.body.now.x * u; at.foe = X.foe - S.foe.body.now.x * u;
  L.setTransform(z, 0, 0, -z, 0, floor * dpr); for (const k of order) { const s = S[k]; if (s.look) drawActor(L, s.body, s.look, clock, X[k] / u, k === "me" ? 1 : -1, still.matches); }
  L.setTransform(dpr * 0.62, 0, 0, dpr * 0.62, 0, 0); L.globalCompositeOperation = "destination-out"; L.fillStyle = L.createPattern(paper(), "repeat")!; L.globalAlpha = 0.8; L.fillRect(0, 0, w / 0.62, h / 0.62); L.globalAlpha = 1; L.globalCompositeOperation = "source-over";
  c.setTransform(z, 0, 0, -z, 0, floor * dpr); for (const k of order) if (S[k].look) drawTrail(c, S[k].body, k === "me" ? "#1d5446" : "#7d2414", clock);
  c.setTransform(1, 0, 0, 1, 0, 0); c.save(); c.shadowColor = "rgba(30,32,38,.4)"; c.shadowBlur = 4 * dpr; c.drawImage(layer, 0, 0); c.restore(); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = splash.length - 1; i >= 0; i--) { const p = splash[i]!, v = (clock - p.at) / 520; if (v >= 1) { splash.splice(i, 1); continue; } const dir = p.on === "foe" ? 1 : -1, x = X[p.on] - dir * tall * 0.02, y = floor - tall * 0.6, n = p.big ? 26 : 14;
    for (let j = 0; j < n; j++) { const q = Math.abs(Math.sin((j + p.k) * 127.1) * 43.7) % 1, a = p.hit ? -1.2 + (j / n) * 2.4 : (j / n) * 6.283, R = tall * (p.big ? 0.85 : 0.52) * (1 - (1 - v) ** 3) * (0.25 + q); c.globalAlpha = (1 - v) ** 0.7; if (p.hit) { c.fillStyle = j % 3 ? "#1b1c20" : "#9c2c1a"; const rr = (1 - v * 0.6) * (0.8 + ((j * 7) % 5) * 0.75) * (p.big ? 1.4 : 1); c.beginPath(); c.ellipse(x + dir * Math.cos(a) * R, y + Math.sin(a) * R * 0.8 + v * v * tall * 0.3, rr * 1.7, rr, a * dir, 0, 7); c.fill(); } else { c.strokeStyle = "#c9922f"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5); c.lineTo(x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8); c.stroke(); } } c.globalAlpha = 1; }
  drawing = requestAnimationFrame(draw);
}
const smooth = (t: number): number => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };
export function openArena(): void { waiting.length = splash.length = lands.length = 0; busy = 0; before = performance.now(); for (const s of [S.me, S.foe]) { s.down = s.windup = false; s.body = newActor(); } if (!drawing) drawing = requestAnimationFrame(draw); end.hidden = true; end.textContent = ""; box.hidden = false; document.body.classList.remove("duelover", "dueldock"); document.body.classList.add("duel"); }
/** It is over: how, in one great character, until the page comes back. */
export function endArena(how: "won" | "lost" | "", felled = true): void { document.body.classList.add("duelover"); call.hidden = true; end.textContent = how === "won" ? tr("勝") : how === "lost" ? tr("敗") : ""; end.className = `end ${how}`; end.hidden = !how; S.me.windup = S.foe.windup = false; waiting.length = 0; if (how) { const v = S[how === "won" ? "me" : "foe"]; window.setTimeout(() => { if (!box.hidden && document.body.classList.contains("duelover")) begin(v.body, "win", clock, 900, armed(v)); }, 900); const s = S[how === "won" ? "foe" : "me"]; fall(s, true); if (felled) s.fill.style.width = "0"; } }
export function closeArena(): void { box.hidden = true; document.body.classList.remove("duel", "duelover", "dueldock"); stage.querySelectorAll(".struckword").forEach((x) => x.remove()); }
