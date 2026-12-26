// A fight takes the whole screen (owner 2026-12-26: 「打鬥還是要全 screen，分清敵我」). Left and right the two of it, as ink pictures that stand still; between them two souls of wet ink that fly at each other, mine jade, the others red and no third colour
// (「水墨人在打，不會要太有線條」, 「有時會打出水墨」, 「或者考慮兩個魂球在打」): each trails off like ink in water, and what lands is flung on the page. Allies and further foes are smaller ones. Two armies are seen from above, every few men a drop, drawn up in their 陣形 (「兩軍的話就要俯視，同有陣形」).
// Then the blows in words, mine from the left, his from the right; at the foot the buttons. Everything else (the hour, the tabs, the map, the four doors) is away until it is over.
import { lay } from "./drops.js";
import { figure, hero, type Hero } from "./scene.js";
import type { Picture } from "./sights.js";
import type { Array_ } from "../shared/array.js";
import { t as tr } from "../shared/i18n.js";

export interface Fighting { name: string; pic?: Picture | Hero; share: number; word: string; form?: string; beats?: boolean; windup?: boolean; down?: boolean; more?: number;
  /** 行動力 now and what the next heartbeat adds, of 100; none in a battle of armies. */
  ap?: number; pace?: number }
/** Somebody else in it: on whose side, and whom he is at ("me", "foe" or another's id). */
export interface Extra { id: string; side: Side; share: number; at: string; down?: boolean }
/** An army: how many, how drawn up, and whether it has a wall at its back. */
export interface Host extends Fighting { men: number; array: Array_; wall: boolean }
export type How = "gang" | "kuai" | "qiao"; export type End = "hit" | "block" | "dodge";
type Side = "me" | "foe";
const box = document.getElementById("arena")!, still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (cls: string, up: HTMLElement, tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; up.append(e); return e; };
const stage = el("ring2", box);
/** One of the two: his picture, his name, his 氣 and 行動力, and how he looks. */
function side(which: "me" | "foe") {
  const pic = el(`pic ${which}`, stage), card = el(`card ${which}`, box, which === "foe" ? "button" : "div"), top = el("nm", card), seal = el("seal", top, "i"), name = el("n", top, "b"), bar = el("bar", card), fill = el("fill", bar, "b"), ap = el("ap", card), apfill = el("fill", ap, "b"), foot = el("ft", card), word = el("w", foot, "span"), form = el("fm", foot, "span");
  return { pic, card, seal, name, fill, bar, ap, apfill, word, form, shown: "", apWas: "", down: false, windup: false };
}
const S = { me: side("me"), foe: side("foe") }, field = el("field", stage, "canvas") as HTMLCanvasElement, call = el("call", stage), end = el("end", stage);
export const foeCard = S.foe.card as HTMLButtonElement;
export const moreBtn = el("arenamore", box, "button") as HTMLButtonElement; moreBtn.type = "button"; moreBtn.textContent = "⋯"; foeCard.type = "button";

/** The clock of the stage: it all but stands for a moment when a blow lands, so that one feels it. */
let clock = 0, before = 0, held = 0, W = 390, H = 200, army = false, over: Side | "" = "";
let hues = { me: "#1d6a57", foe: "#b0321c", ink: "#1b1b1a", paper: "#f4f2ec" }, huesAt = "", drawing = 0;
const any = (n: number) => Math.random() * n, ease = (t: number): number => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); }, bump = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2)), wide = (s: Side) => (s === "me" ? -1 : 1);
function portrait(s: Side, pic: Fighting["pic"]): void {
  const x = S[s], key = pic ?? ""; if (x.shown === key) return; x.shown = key; x.pic.replaceChildren(); x.pic.classList.toggle("own", key.startsWith("h-")); if (!key) return;
  void (key.startsWith("h-") ? hero(key as Hero) : figure(key as Picture)).then((c) => { if (x.shown !== key) return; const o = document.createElement("canvas"); o.width = c.width; o.height = c.height; o.getContext("2d")!.drawImage(c, 0, 0); x.pic.replaceChildren(o); }, () => undefined);
}
function cards(me: Fighting, foe: Fighting): void {
  S.me.seal.textContent = document.documentElement.lang === "en" ? "You" : "我"; S.foe.seal.textContent = tr("敵");
  for (const [k, f] of [["me", me], ["foe", foe]] as const) {
    const s = S[k], r = Math.max(0, Math.min(1, f.share)); portrait(k, f.pic);
    const name = f.name + (f.more ? ` +${f.more}` : ""); if (s.name.textContent !== name) { s.name.textContent = name; s.name.classList.toggle("long", f.name.length > (document.documentElement.lang === "en" ? 12 : 5)); }
    s.fill.style.width = `${(r * 100).toFixed(1)}%`; s.bar.classList.toggle("low", r < 0.3); s.word.textContent = f.word; s.form.textContent = f.form ?? ""; s.form.classList.toggle("beats", !!f.beats); s.pic.classList.toggle("down", !!f.down);
    // 行動力 runs up to where it will be when the next heartbeat comes; full, he strikes
    s.ap.hidden = f.ap === undefined; const w = `${f.ap}`; if (f.ap !== undefined && (s.apWas !== w || ticked)) { s.apWas = w; const b = s.apfill, a = Math.max(0, Math.min(1, f.ap / 100)), z = Math.max(0, Math.min(1, (f.ap + (f.pace ?? 100)) / 100)); b.style.transition = "none"; b.style.width = `${a * 100}%`; if (ticked && !still.matches) { void b.offsetWidth; b.style.transition = `width ${f.ap + (f.pace ?? 100) > 100 ? Math.round((2000 * (100 - f.ap)) / (f.pace ?? 100)) : 2000}ms linear`; b.style.width = `${z * 100}%`; } }
  }
  ticked = false; call.textContent = foe.windup && !foe.down ? tr("他要出絕招了！") : ""; call.hidden = !call.textContent;
}
let ticked = false;
/** A heartbeat has gone by. */
export function beat(): void { ticked = true; }

// ---------- souls ----------
interface Soul { id: string; side: Side; at: string; share: number; X: number; Y: number; vx: number; vy: number; ox: number; oy: number; size: number; swell: number; act: How | End | "big" | ""; since: number; long: number; to: string; turn: number; busy: number; down: boolean; windup: boolean; gone?: number; shed: number; seed: number; ring: number }
/** What a soul leaves behind it: ink going off in water. */
interface Puff { x: number; y: number; vx: number; vy: number; r: number; grow: number; at: number; life: number; a: number; k: number; hue: Side }
/** Ink thrown on the page. */
interface Stain { kind: "fling" | "sweep" | "wet" | "soft"; x: number; y: number; r: number; turn: number; at: number; life: number; a: number; k: number; hue: Side; pop: number }
const souls = new Map<string, Soul>(), puffs: Puff[] = [], stains: Stain[] = [];
/** The middle of the bout, the line the two stand on (turning), and where it wants to go. */
let cx = 195, cy = 90, lean = 0, tx = 195, ty = 90, tlean = 0, stir = 0;
function enter(id: string, side: Side, at: string, share: number): Soul { const s: Soul = { id, side, at, share, X: side === "me" ? -30 : W + 30, Y: H * (0.3 + any(0.4)), vx: 0, vy: 0, ox: 0, oy: 0, size: id === side ? 1 : 0.62, swell: 1, act: "", since: 0, long: 1, to: "", turn: 1, busy: 0, down: false, windup: false, shed: 0, seed: Math.floor(any(60)), ring: 0 }; souls.set(id, s); return s; }
const stain = (kind: Stain["kind"], x: number, y: number, r: number, turn: number, life: number, a: number, hue: Side, pop = 110): void => { stains.push({ kind, x, y, r, turn, at: clock, life, a, k: Math.floor(any(60)), hue, pop }); if (stains.length > 260) stains.shift(); };
const puff = (x: number, y: number, vx: number, vy: number, r: number, life: number, a: number, hue: Side, grow = 1.1): void => { if (puffs.length < 520) puffs.push({ x, y, vx, vy, r, grow, at: clock, life, a, k: Math.floor(any(60)), hue }); };
function fall(s: Soul | undefined, yes: boolean): void {
  if (!s || s.down === yes) return; s.down = yes; s.act = ""; if (!yes) return; const x = s.X + s.ox, y = s.Y + s.oy, r = 17 * s.size; // he bursts, and lies on the page as a blot
  for (let i = 0; i < 26; i++) { const a = any(6.28), v = 0.02 + any(0.09); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, r * (0.4 + any(0.6)), 900 + any(900), 0.5, s.side); } stain("fling", x, y, r * 3.4, any(6.28), 5200, 0.8, s.side); stain("fling", x, y, r * 2.6, any(6.28), 5200, 0.7, s.side); stain("wet", x, y, r * 1.5, any(6), 7000, 0.75, s.side, 500);
}
export function drawArena(me: Fighting, foe: Fighting, more: Extra[] = []): void {
  cards(me, foe); if (army) return;
  for (const [k, f] of [["me", me], ["foe", foe]] as const) { const s = souls.get(k) ?? enter(k, k, k === "me" ? "foe" : "me", f.share); s.share = f.share; s.windup = !!f.windup; fall(s, !!f.down); }
  for (const x of more) { const s = souls.get(x.id) ?? enter(x.id, x.side, x.at, x.share); s.at = x.at; s.share = x.share; fall(s, !!x.down); }
  const now = new Set(["me", "foe", ...more.map((x) => x.id)]); for (const s of souls.values()) if (!now.has(s.id) && s.gone === undefined) { fall(s, true); s.gone = clock + 900; }
}
/** Blows come together from the rules; here each waits until the one who strikes and the one who is struck are free, so that one sees who strikes and what the other does. */
const waiting: { from: string; to: string; how: How; end: End; big: boolean }[] = [], lands: { at: number; on: string; from: string; how: How; end: End; big: boolean; last: boolean }[] = [];
export function blowSeen(from: string, to: string, how: How, end: End, big = false): void { if (!document.body.classList.contains("duel") || army) return; waiting.push({ from, to, how, end, big }); while (waiting.length > 9) waiting.shift(); }
function strike(b: (typeof waiting)[number], long: number): void {
  const a = souls.get(b.from), d = souls.get(b.to); if (!a || !d || a.down) return; a.act = b.how; a.since = clock; a.long = long; a.to = b.to; a.turn = any(1) < 0.5 ? -1 : 1; a.busy = clock + long; a.at = b.to; d.busy = clock + long * 0.8;
  if (b.how === "kuai") for (const [i, t] of [0.3, 0.44].entries()) lands.push({ ...b, at: clock + long * t, on: b.to, end: b.end === "hit" && i ? "hit" : "dodge", big: false, last: false }); // two quick ones before the one that counts
  lands.push({ ...b, at: clock + long * (b.how === "kuai" ? 0.58 : 0.5), on: b.to, last: true });
}
function land(b: (typeof lands)[number]): void {
  const d = souls.get(b.on), a = souls.get(b.from); if (!d || !a || d.down) return; const x = d.X + d.ox, y = d.Y + d.oy, ax = a.X + a.ox, ay = a.Y + a.oy; let ux = x - ax, uy = y - ay; const q = Math.hypot(ux, uy); if (q < 2) { ux = d.X - a.X; uy = d.Y - a.Y; } const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; const way = Math.atan2(uy, ux);
  if (!b.last) { if (b.end === "hit") for (let i = 0; i < 4; i++) puff(x, y, ux * any(0.12) + any(0.06) - 0.03, uy * any(0.12) + any(0.06) - 0.03, 6, 420, 0.5, d.side); return; }
  const w = document.createElement("span"); w.className = `struckword ${b.end === "hit" ? "yes" : "no"} on-${d.side}${b.big ? " big" : ""}`; w.textContent = b.end === "hit" ? tr("中") : b.end === "block" ? tr("擋") : tr("避"); w.dataset.on = b.on; w.style.left = `${Math.max(26, Math.min(W - 26, x))}px`; w.style.top = `${Math.max(16, y - 40)}px`;
  stage.querySelectorAll<HTMLElement>(".struckword").forEach((e) => { if (e.dataset.on === b.on) e.remove(); }); stage.append(w); window.setTimeout(() => w.remove(), 900);
  const heavy = b.big ? 1.5 : b.how === "gang" ? 1.12 : b.how === "kuai" ? 0.8 : 0.95, size = 17 * d.size;
  if (b.end === "hit") { // ink flies off him, and now and then a great deal of it
    d.act = b.big ? "big" : "hit"; d.since = clock; d.long = b.big ? 900 : 420; d.vx += ux * 0.34 * heavy; d.vy += uy * 0.24 * heavy; d.swell = 0.7;
    for (let i = 0; i < 14 * heavy; i++) { const t = way + (any(1) - 0.5) * 1.7, v = 0.03 + any(0.17) * heavy; puff(x, y, Math.cos(t) * v, Math.sin(t) * v, 4 + any(size * 0.6), 420 + any(600), 0.62, d.side); }
    if (b.big || any(1) < 0.45) { stain("fling", x, y, (b.big ? 92 : 46 + any(22)) * (0.75 + d.size * 0.25), way + any(0.5) - 0.25, b.big ? 4200 : 2400, 0.85, d.side); if (b.big) { stain("sweep", x - ux * 10, y - uy * 10, 84, way, 900, 0.9, a.side, 60); stain("fling", x, y, 70, way + (any(1) < 0.5 ? 0.9 : -0.9), 3600, 0.7, d.side); } } else stain("fling", x, y, 26 * heavy, way + any(0.6) - 0.3, 900, 0.75, d.side, 60);
    if (b.how !== "kuai" && !b.big) stain("sweep", x - ux * 8, y - uy * 8, 34 * heavy, way, 420, 0.8, a.side, 50);
  } else if (b.end === "block") { d.act = "block"; d.since = clock; d.long = 380; d.ring = way + Math.PI; d.vx += ux * 0.12; d.vy += uy * 0.08; a.vx -= ux * 0.2; a.vy -= uy * 0.14; stain("sweep", x - ux * 6, y - uy * 6, 30 * (0.6 + d.size * 0.4), way + Math.PI, 520, 0.95, d.side, 40); for (let i = 0; i < 7; i++) { const t = way + Math.PI + (any(1) - 0.5) * 2.4, v = 0.05 + any(0.1); puff(x - ux * size, y - uy * size, Math.cos(t) * v, Math.sin(t) * v, 4 + any(4), 380, 0.55, i % 2 ? a.side : d.side); } }
  else { d.act = "dodge"; d.since = clock; d.long = 460; d.turn = any(1) < 0.5 ? -1 : 1; for (let i = 0; i < 6; i++) puff(x + any(8) - 4, y + any(8) - 4, 0, -0.004, size * 0.9, 620, 0.2, d.side, 0.7); } // what he struck was only the shade left behind
  if (!still.matches && b.end !== "dodge") held = b.big ? 150 : b.end === "hit" ? 60 : 36;
}
/** Where one is, off his place, in the midst of what he does; and how much he swells. */
function gesture(s: Soul): void {
  const t = (clock - s.since) / s.long; let ox = 0, oy = 0, swell = 1; if (t >= 1) s.act = "";
  const d = s.act === "gang" || s.act === "kuai" || s.act === "qiao" ? souls.get(s.to) : undefined;
  if (d) {
    const dx = d.X + d.ox - s.X, dy = d.Y + d.oy - s.Y, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, near = Math.max(0, n - 15 * (s.size + d.size) * 0.62);
    if (s.act === "gang") { const go = ease((t - 0.3) / 0.2) * (1 - ease((t - 0.62) / 0.38)), back = bump(t, 0.24, 0.12) * 26; ox = ux * (near * go - back); oy = uy * (near * go - back) - back * 0.6; swell = 1 + 0.42 * bump(t, 0.34, 0.16); }
    else if (s.act === "kuai") { const go = Math.max(bump(t, 0.3, 0.055), bump(t, 0.44, 0.055), bump(t, 0.585, 0.08)), k = t < 0.37 ? 1 : t < 0.51 ? -1 : 0.3, base = ease(t / 0.24) * (1 - ease((t - 0.66) / 0.34)) * 0.45; ox = ux * near * Math.max(go, base) - uy * 22 * k * (1 - go) * base * 2; oy = uy * near * Math.max(go, base) + ux * 22 * k * (1 - go) * base * 2; swell = 0.86; }
    else { const go = ease(t / 0.5) * (1 - ease((t - 0.62) / 0.38)), round = Math.sin(Math.PI * Math.min(1, t / 0.56)) * 46 * s.turn; ox = ux * (near + 24 * bump(t, 0.36, 0.14)) * go - uy * round; oy = uy * (near + 24 * bump(t, 0.36, 0.14)) * go + ux * round * 0.8; } // round about, and in from the side
  } else if (s.act === "dodge") { const f = souls.get(s.at), a = f ? Math.atan2(s.Y - f.Y - f.oy, s.X - f.X - f.ox) + 1.4 * s.turn : 0, go = ease(t / 0.22) * (1 - ease((t - 0.5) / 0.5)) * 34; ox = Math.cos(a) * go; oy = Math.sin(a) * go * 0.8; }
  else if (s.act === "hit" || s.act === "big") swell = 1 - 0.22 * bump(t, 0.1, 0.2) + 0.12 * Math.sin(t * 22) * (1 - t);
  s.ox = ox; s.oy = oy; s.swell += (swell - s.swell) * 0.35;
}
function range(gone: number): void {
  const me = souls.get("me"), foe = souls.get("foe"); if (!me || !foe) return; const free = clock > me.busy && clock > foe.busy;
  if (free && clock > stir && !still.matches) { stir = clock + 700 + any(1500); tx = W * (0.3 + any(0.4)); ty = H * (0.36 + any(0.34)); tlean = (any(1) - 0.5) * 1.5 + (any(1) < 0.16 ? Math.PI : 0) + Math.round(lean / 6.283) * 6.283; } // between blows they circle and roam; now and then they change sides
  const f = 1 - Math.exp(-gone / 520); cx += (tx - cx) * f; cy += (ty - cy) * f; lean += (tlean - lean) * f; const apart = Math.min(104, W * 0.27) / 2, ux = Math.cos(lean), uy = Math.sin(lean) * 0.6, count: Record<string, number> = {};
  for (const s of souls.values()) {
    let hx: number, hy: number;
    if (s === me || s === foe) { const o = s === me ? -1 : 1; hx = cx + o * ux * apart; hy = cy + o * uy * apart; } else { const t = souls.get(s.at) ?? (s.side === "me" ? foe : me), i = (count[t.id] = (count[t.id] ?? 0) + 1), a = Math.atan2(t.Y - cy, t.X - cx) + (i % 2 ? 1 : -1) * (0.75 + Math.floor((i - 1) / 2) * 0.8) + clock / 5200, r = 50 + 6 * i; hx = t.X + Math.cos(a) * r; hy = t.Y + Math.sin(a) * r * 0.75; }
    hx += Math.sin(clock / 460 + s.seed) * 5; hy += Math.sin(clock / 610 + s.seed * 2) * 6; hx = Math.max(22, Math.min(W - 22, hx)); hy = Math.max(26, Math.min(H - 34, hy));
    if (!s.down) { const dt = Math.min(gone, 40); s.vx += ((hx - s.X) * 0.00006 - s.vx * 0.0105) * dt; s.vy += ((hy - s.Y) * 0.00006 - s.vy * 0.0105) * dt; s.X += s.vx * dt; s.Y += s.vy * dt; const q = 15 * s.size; if (s.X < q && s.vx < 0 || s.X > W - q && s.vx > 0) s.vx *= -0.5; if (s.Y < q + 6 && s.vy < 0 || s.Y > H - q - 8 && s.vy > 0) s.vy *= -0.5; }
  }
}
function drawSoul(c: CanvasRenderingContext2D, s: Soul, gone: number, was: [number, number]): void {
  const x = s.X + s.ox, y = s.Y + s.oy, r = 17 * s.size * (0.74 + 0.26 * s.share) * s.swell, hue = hues[s.side], dx = x - was[0], dy = y - was[1], d = Math.hypot(dx, dy); if (s.down) return;
  s.shed += d + gone * 0.055; const every = Math.max(2.6, r * 0.24); let k = Math.min(14, Math.floor(s.shed / every)); s.shed %= every;
  for (let i = 0; i < k; i++) { const u = i / k; puff(x - dx * u + any(5) - 2.5, y - dy * u - r * 0.1, any(0.02) - 0.01 - dx * 0.0015, -0.018 - any(0.022), r * (0.62 + any(0.4)), 380 + any(460), 0.34, s.side, 0.35); } // still, it rises like a flame; flying, it streams behind
  const p = 0.5 + 0.5 * Math.sin(clock / 300 + s.seed); lay(c, "soft", s.seed, hue, x, y, r * (1.9 + 0.12 * p), clock / 2600 + s.seed, 0.5); lay(c, "wet", s.seed + 1, hue, x, y, r * 1.12, clock / 1500, 0.92); lay(c, "soft", s.seed + 3, hues.ink, x + r * 0.1, y + r * 0.14, r * 1.05, -clock / 900, 0.5); lay(c, "soft", s.seed + 2, hues.paper, x - r * 0.1, y - r * 0.12, r * (0.62 + 0.08 * p), clock / 700, 0.55);
  if (s.windup) { for (let i = 0; i < 2; i++) { const a = any(6.28), R = r * (3 + any(1.6)); puff(x + Math.cos(a) * R, y + Math.sin(a) * R, -Math.cos(a) * R / 560, -Math.sin(a) * R / 560, 3 + any(5), 540, 0.7, s.side, 0.1); } lay(c, "sweep", 0, hue, x, y, r * (2.5 + 0.3 * p), clock / 260, 0.6); lay(c, "sweep", 1, hue, x, y, r * (2.1 + 0.3 * p), clock / 260 + 3.14, 0.5); } // it draws the ink of the whole page to it
}

// ---------- two armies from above ----------
interface Man { side: Side; X: number; Y: number; vx: number; vy: number; hx: number; hy: number; seed: number; flee?: number }
const hosts: Record<Side, { men: Man[]; array: Array_ | ""; share: number; wall: boolean }> = { me: { men: [], array: "", share: 1, wall: false }, foe: { men: [], array: "", share: 1, wall: false } };
const FULL = 54; let front = 195, clash = 0, ahead: Side | "" = "";
/** Places in a 陣形: how far behind the front, and how far to the side, in paces. */
function places(a: Array_, n: number): [number, number][] {
  const o: [number, number][] = [];
  if (a === "fang") { const deep = Math.max(2, Math.round(Math.sqrt(n / 1.5))), rows = Math.ceil(n / deep); for (let d = 0; d < deep; d++) for (let r = 0; r < rows && o.length < n; r++) o.push([d, r - (Math.min(rows, n - d * rows) - 1) / 2]); }
  else if (a === "zhui") for (let d = 0; o.length < n; d++) { const w = Math.min(d + 1, 9), k = Math.min(w, n - o.length); for (let i = 0; i < k; i++) o.push([d * 0.86, (i - (k - 1) / 2) * 1.02]); }
  else if (a === "yan") { const l = Math.max(3, Math.ceil(n / 3)); for (let i = 0; i < n; i++) { const k = i % l, y = (k - (l - 1) / 2) * 0.96; o.push([((l - 1) / 2 - Math.abs(k - (l - 1) / 2)) * 0.62 + Math.floor(i / l) * 1.05, y]); } }
  else { let left = n; const R = Math.max(1.2, n / 15); for (let r = R; left > 0; r = Math.max(0.01, r - 1.15)) { const k = Math.min(left, Math.max(1, Math.round((6.283 * r) / 1.02))); for (let i = 0; i < k; i++) { const t = (i / k) * 6.283; o.push([R + Math.cos(t) * r, Math.sin(t) * r]); } left -= k; } }
  return o;
}
function drawUp(s: Side): void { // everyone to the nearest place, so that one sees them wheel
  const h = hosts[s], free = h.men.filter((m) => m.flee === undefined), n = free.length; if (!n) return; const w = wide(s), pace = Math.min(15.5, (H - 30) / 16.5), my = H / 2 + 2;
  for (const [d, y] of places(h.array || "fang", n)) { const X = w * d * pace, Y = my + y * pace; let best = 0, q = 1e9; free.forEach((m, i) => { const e = (m.X - front - X) ** 2 + (m.Y - Y) ** 2; if (e < q) { q = e; best = i; } }); const m = free.splice(best, 1)[0]!; m.hx = X; m.hy = Y; }
}
export function drawArmies(me: Host, foe: Host, struck: boolean): void {
  cards(me, foe); army = true; ahead = me.beats ? "me" : foe.beats ? "foe" : ""; if (struck) clash = clock;
  for (const [s, f] of [["me", me], ["foe", foe]] as const) {
    const h = hosts[s], stand = h.men.filter((m) => m.flee === undefined), want = f.men <= 0 ? 0 : Math.max(3, Math.round(f.share * FULL)); let moved = h.array !== f.array; h.array = f.array; h.wall = f.wall; h.share = f.share;
    if (want > stand.length) { moved = true; for (let i = stand.length; i < want; i++) h.men.push({ side: s, X: s === "me" ? -20 - any(90) : W + 20 + any(90), Y: 20 + any(H - 40), vx: 0, vy: 0, hx: 0, hy: 0, seed: Math.floor(any(60)) }); }
    if (want < stand.length) { moved = true; stand.sort((a, b) => wide(s) * (a.X - b.X) + any(24) - 12).slice(0, stand.length - want).forEach((m) => { h.men.splice(h.men.indexOf(m), 1); stain("wet", m.X, m.Y, 7 + any(3), any(6), 9000, 0.34, s, 200); if (any(1) < 0.5) stain("fling", m.X, m.Y, 15 + any(12), s === "me" ? Math.PI + any(1) - 0.5 : any(1) - 0.5, 2600, 0.6, s); }); }
    if (moved) drawUp(s);
  }
}
function drawField(c: CanvasRenderingContext2D, gone: number): void {
  const dt = Math.min(gone, 40), all = [...hosts.me.men, ...hosts.foe.men], a = hosts.me.share, b = hosts.foe.share, want = W * (0.5 + 0.16 * (a - b) / Math.max(0.2, a + b)), t = clock - clash, surge = Math.exp(-(((t - 260) / 190) ** 2)); front += (want - front) * (1 - Math.exp(-dt / 900));
  // the ground: a few pale washes, and the wall of whoever has one
  for (let i = 0; i < 9; i++) lay(c, "soft", i, hues.ink, ((i * 0.381) % 1) * W, ((i * 0.618 + 0.1) % 1) * H, 46 + ((i * 37) % 50), i, 0.055, 0.6);
  for (const s of ["me", "foe"] as const) if (hosts[s].wall) { const x = s === "me" ? 15 : W - 15; const o = wide(s); c.fillStyle = hues.ink; for (let y = 2, i = 0; y < H; y += 7, i++) { if (Math.abs(y + 3 - H / 2) < 18) continue; const j = Math.sin(i * 12.9) * 0.8; c.globalAlpha = 0.3 + 0.14 * Math.abs(Math.sin(i * 7.7)); c.fillRect(x - 5 + j, y, 11, 6.6); c.globalAlpha = 0.72; if (i % 2) c.fillRect(x - o * 6 - 2.5 + j, y, 5, 6.2); } c.globalAlpha = 1; for (const y of [H / 2 - 23, H / 2 + 23]) { lay(c, "soft", 3, hues.ink, x, y, 21, 1, 0.8); c.globalAlpha = 0.8; c.fillRect(x - 8, y - 7, 16, 14); c.globalAlpha = 1; } }
  drawStains(c);
  for (const m of all) {
    const w = wide(m.side); if (m.flee !== undefined) { m.vx += w * 0.0007 * dt; m.X += m.vx * dt; m.Y += m.vy * dt; } else {
      const push = (ahead === m.side ? 15 : ahead ? -3 : 3) + surge * (ahead === m.side ? 15 : 9), X = front + w * 8 + m.hx - w * push + Math.sin(clock / 500 + m.seed) * 1.2, Y = m.hy + Math.cos(clock / 620 + m.seed * 3) * 1.2; m.vx += ((X - m.X) * 0.00005 - m.vx * 0.0115) * dt; m.vy += ((Y - m.Y) * 0.00005 - m.vy * 0.0115) * dt; m.X += m.vx * dt; m.Y += m.vy * dt; }
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const p = all[i]!, q = all[j]!, dx = q.X - p.X, dy = q.Y - p.Y, d2 = dx * dx + dy * dy, near = p.side === q.side ? 10.5 : 13; if (d2 >= near * near || d2 < 0.01) continue; const d = Math.sqrt(d2), f = ((near - d) / d) * 0.3; p.X -= dx * f; p.Y -= dy * f; q.X += dx * f; q.Y += dy * f; if (p.side !== q.side && any(1) < 0.022 && held <= 0) { const x = (p.X + q.X) / 2, y = (p.Y + q.Y) / 2; puff(x, y, any(0.05) - 0.025, any(0.05) - 0.025, 4 + any(5), 420, 0.6, any(1) < 0.5 ? "me" : "foe"); if (any(1) < 0.1) stain("sweep", x, y, 11, any(6.28), 260, 0.8, any(1) < 0.5 ? "me" : "foe", 40); } }
  drawPuffs(c);
  for (const m of all) { const v = Math.hypot(m.vx, m.vy), n = Math.min(3, Math.floor(v * 26)); for (let i = n; i > 0; i--) lay(c, "soft", m.seed + i, hues[m.side], m.X - m.vx * i * 46, m.Y - m.vy * i * 46, 9 - i, i, 0.3); lay(c, "soft", m.seed, hues[m.side], m.X, m.Y, 10.5, m.seed + clock / 3000, 0.62); lay(c, "wet", m.seed, hues[m.side], m.X, m.Y, 5.2 + (m.seed % 4) * 0.5, m.seed, 0.72 + (m.seed % 5) * 0.06); }
  for (const s of ["me", "foe"] as const) { const st = hosts[s].men.filter((m) => m.flee === undefined); if (!st.length) continue; const back = st.reduce((x, m) => x + m.X, 0) / st.length + wide(s) * 14, r = 10; lay(c, "soft", 1, hues[s], back, H / 2 + 2, r * 1.8, clock / 1800, 0.55); lay(c, "wet", 2, hues[s], back, H / 2 + 2, r, clock / 1500, 1); lay(c, "soft", 4, hues.ink, back, H / 2 + 2, r * 1.1, -clock / 1200, 0.6); lay(c, "soft", 2, hues.paper, back, H / 2 + 1, r * 0.7, clock / 900, 0.7); } // whoever leads
}

// ---------- drawing ----------
function drawStains(c: CanvasRenderingContext2D): void { for (let i = stains.length - 1; i >= 0; i--) { const p = stains[i]!, t = clock - p.at; if (t > p.life) { stains.splice(i, 1); continue; } const u = t / p.life, g = 0.45 + 0.55 * ease(t / p.pop) + 0.08 * u; lay(c, p.kind, p.k, hues[p.hue], p.x, p.y, p.r * g, p.turn, p.a * (1 - ease((u - 0.25) / 0.75)) * Math.min(1, t / 40 + 0.3)); } }
function drawPuffs(c: CanvasRenderingContext2D): void { for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]!, t = clock - p.at, u = t / p.life; if (u >= 1) { puffs[i] = puffs[puffs.length - 1]!; puffs.pop(); continue; } const far = (1 - Math.exp(-t * 0.0045)) / 0.0045; lay(c, "soft", p.k, hues[p.hue], p.x + p.vx * far, p.y + p.vy * far, p.r * (1 + p.grow * u), p.k + u, p.a * (1 - u) ** 1.4); } }
function draw(now: number): void {
  drawing = 0; if (box.hidden) return; const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * dpr), ph = Math.round(h * dpr); if (field.width !== pw || field.height !== ph) { field.width = pw; field.height = ph; if (army) window.setTimeout(() => { drawUp("me"); drawUp("foe"); }, 0); } W = w; H = h;
  const sky = document.body.dataset.sky ?? ""; if (sky !== huesAt) { huesAt = sky; const v = getComputedStyle(document.body), g = (n: string, d: string) => v.getPropertyValue(n).trim() || d; hues = { me: g("--mine", hues.me), foe: g("--his", hues.foe), ink: g("--soul", hues.ink), paper: g("--spark", hues.paper) }; }
  const gone = Math.max(0, Math.min(60, now - before)); before = now; if (held > 0) { held -= gone; clock += gone * 0.07; } else clock += gone; const dt = held > 0 ? gone * 0.07 : gone;
  const c = field.getContext("2d")!; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  if (army) drawField(c, dt);
  else {
    for (let i = 0; i < waiting.length; i++) { const b = waiting[i]!, a = souls.get(b.from), d = souls.get(b.to); if (!a || !d) { waiting.splice(i--, 1); continue; } if (clock < a.busy || clock < d.busy - (a.id === "me" || a.id === "foe" ? 0 : 260)) continue; waiting.splice(i--, 1); const left = waiting.filter((x) => [x.from, x.to].some((y) => y === b.from || y === b.to)).length; strike(b, Math.max(500, Math.min(b.how === "gang" ? 1050 : b.how === "kuai" ? 820 : 960, 1960 / (left + 1)))); }
    const was = new Map([...souls.values()].map((s) => [s.id, [s.X + s.ox, s.Y + s.oy] as [number, number]])); range(dt); for (const s of souls.values()) { gesture(s); if (s.gone !== undefined && clock > s.gone) souls.delete(s.id); }
    for (let i = lands.length - 1; i >= 0; i--) if (lands[i]!.at <= clock) land(lands.splice(i, 1)[0]!);
    drawStains(c); drawPuffs(c); for (const s of [...souls.values()].sort((a, b) => (a.act ? 1 : 0) - (b.act ? 1 : 0))) drawSoul(c, s, dt, was.get(s.id) ?? [s.X, s.Y]);
  }
  drawing = requestAnimationFrame(draw);
}
export function openArena(war = false): void {
  souls.clear(); puffs.length = stains.length = waiting.length = lands.length = 0; hosts.me.men = []; hosts.foe.men = []; hosts.me.array = hosts.foe.array = ""; army = war; over = ""; cx = tx = W / 2; cy = ty = H * 0.5; lean = tlean = 0; front = W / 2; stir = clock + 1500; before = performance.now(); S.me.shown = S.foe.shown = "?"; huesAt = "?"; if (!drawing) drawing = requestAnimationFrame(draw);
  end.hidden = true; end.textContent = ""; box.hidden = false; document.body.classList.remove("duelover", "dueldock"); document.body.classList.add("duel"); document.body.classList.toggle("war", war);
}
/** It is over: how, in one great character, until the page comes back. */
export function endArena(how: "won" | "lost" | "", felled = true): void {
  document.body.classList.add("duelover"); call.hidden = true; end.textContent = how === "won" ? tr("勝") : how === "lost" ? tr("敗") : ""; end.className = `end ${how}`; end.hidden = !how; waiting.length = 0; for (const s of souls.values()) s.windup = false; if (!how) return;
  over = how === "won" ? "foe" : "me"; if (felled) S[over].fill.style.width = "0"; S[over].pic.classList.add("down"); for (const s of souls.values()) if (s.side === over) fall(s, true); for (const m of hosts[over].men) { m.flee = clock; m.vy = any(0.08) - 0.04; m.vx = 0; }
}
export function closeArena(): void { box.hidden = true; document.body.classList.remove("duel", "duelover", "dueldock", "war"); stage.querySelectorAll(".struckword").forEach((x) => x.remove()); }
