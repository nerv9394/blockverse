// A fight takes the whole screen (owner 2026-12-26: 「打鬥還是要全 screen，分清敵我」). Left and right the two of it, as ink pictures that stand still; before them one long line, on which souls of wet ink fight it out with their weapons and in their armour (soul.ts), each side one colour
// (「水墨人在打，不會要太有線條」, 「有時會打出水墨」, 「或者考慮兩個魂球在打」, 「最好還是一條線上，才看到飛與地上的分別，還有同時多敵人」, 「三方互攻」, 「可以再多到五個」, 「多人後要可以按人數增加」: past five the line grows beyond the screen, which goes along with me): a shadow on the line tells who is in the air. Two armies are seen from above, every few men a drop, drawn up in their 陣形.
// Then the blows in words, mine from the left, his from the right; at the foot the buttons. Everything else (the hour, the tabs, the map, the four doors) is away until it is over.
import { lay } from "./drops.js";
import { figure, hero, type Hero } from "./scene.js";
import type { Picture } from "./sights.js";
import { drawSoulOf, type Gear, type Hues } from "./soul.js";
import type { Array_ } from "../shared/array.js";
import { t as tr } from "../shared/i18n.js";

export interface Fighting { name: string; pic?: Picture | Hero; share: number; word: string; form?: string; beats?: boolean; windup?: boolean; down?: boolean; more?: number;
  /** 行動力 now and what the next heartbeat adds, of 100; none in a battle of armies. */
  ap?: number; pace?: number;
  /** The arts he strikes, blocks and steps aside by; whose colour he has. */
  arts?: string; side?: Side }
/** One on the line: whose side ("me", "foe", and in a fight of more sides x1 to x6), whom he is at, what he carries, the way he fights now, and whether he is light on his feet (輕功). */
export interface One { id: string; name: string; side: Side; share: number; at: string; down?: boolean; windup?: boolean; gear: Gear; way?: How; wayWord: string; light: boolean }
/** An army: how many, how drawn up, and whether it has a wall at its back. */
export interface Host extends Fighting { men: number; array: Array_; wall: boolean }
export type How = "gang" | "kuai" | "qiao"; export type End = "hit" | "block" | "dodge";
export type Side = "me" | "foe" | "x1" | "x2" | "x3" | "x4" | "x5" | "x6";
/** The two whose cards and pictures stand at the sides; the two hosts. */
type Pair = "me" | "foe";
const box = document.getElementById("arena")!, still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (cls: string, up: HTMLElement, tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; up.append(e); return e; };
const stage = el("ring2", box);
/** One of the two: his picture, his name, his 氣 and 行動力, and how he looks. */
function side(which: "me" | "foe") {
  const pic = el(`pic ${which}`, stage), card = el(`card ${which}`, box, which === "foe" ? "button" : "div"), top = el("nm", card), seal = el("seal", top, "i"), name = el("n", top, "b"), bar = el("bar", card), fill = el("fill", bar, "b"), ap = el("ap", card), apfill = el("fill", ap, "b"), foot = el("ft", card), arts = el("arts", card), word = el("w", foot, "span"), form = el("fm", foot, "span");
  return { pic, card, arts, seal, name, fill, bar, ap, apfill, word, form, shown: "", apWas: "", down: false, windup: false };
}
const S = { me: side("me"), foe: side("foe") }, field = el("field", stage, "canvas") as HTMLCanvasElement, call = el("call", stage), end = el("end", stage);
export const foeCard = S.foe.card as HTMLButtonElement;
export const moreBtn = el("arenamore", box, "button") as HTMLButtonElement; moreBtn.type = "button"; moreBtn.textContent = "⋯"; foeCard.type = "button";

/** The clock of the stage: it all but stands for a moment when a blow lands, so that one feels it. */
let clock = 0, before = 0, held = 0, W = 390, H = 200, army = false, over: Pair | "" = "";
let hues: Hues = { me: "#1d6a57", foe: "#b0321c", x1: "#3a3a3a", x2: "#2f5a96", x3: "#8a6420", x4: "#6a3f8e", x5: "#a8386f", x6: "#5f4630", ink: "#1b1b1a", paper: "#f4f2ec", steel: "#14100e" }, huesAt = "", drawing = 0;
const any = (n: number) => Math.random() * n, ease = (t: number): number => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); }, bump = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2)), wide = (s: Side): 1 | -1 => (s === "me" ? -1 : 1);
function portrait(s: Pair, pic: Fighting["pic"]): void {
  const x = S[s], key = pic ?? ""; if (x.shown === key) return; x.shown = key; x.pic.replaceChildren(); x.pic.classList.toggle("own", key.startsWith("h-")); if (!key) return;
  void (key.startsWith("h-") ? hero(key as Hero) : figure(key as Picture)).then((c) => { if (x.shown !== key) return; const o = document.createElement("canvas"); o.width = c.width; o.height = c.height; o.getContext("2d")!.drawImage(c, 0, 0); x.pic.replaceChildren(o); }, () => undefined);
}
function cards(me: Fighting, foe: Fighting): void {
  S.me.seal.textContent = document.documentElement.lang === "en" ? "You" : "我"; S.foe.seal.textContent = tr("敵");
  for (const [k, f] of [["me", me], ["foe", foe]] as const) {
    const s = S[k], r = Math.max(0, Math.min(1, f.share)); portrait(k, f.pic);
    const name = f.name + (f.more ? ` +${f.more}` : ""); if (s.name.textContent !== name) { s.name.textContent = name; s.name.classList.toggle("long", f.name.length > (document.documentElement.lang === "en" ? 12 : 5)); }
    s.fill.style.width = `${(r * 100).toFixed(1)}%`; s.bar.classList.toggle("low", r < 0.3); s.word.textContent = f.word; s.arts.textContent = f.arts ?? ""; s.card.dataset.side = f.side ?? k; s.form.textContent = f.form ?? ""; s.form.classList.toggle("beats", !!f.beats); s.pic.classList.toggle("down", !!f.down);
    // 行動力 runs up to where it will be when the next heartbeat comes; full, he strikes
    s.ap.hidden = f.ap === undefined; const w = `${f.ap}`; if (f.ap !== undefined && (s.apWas !== w || ticked)) { s.apWas = w; const b = s.apfill, a = Math.max(0, Math.min(1, f.ap / 100)), z = Math.max(0, Math.min(1, (f.ap + (f.pace ?? 100)) / 100)); b.style.transition = "none"; b.style.width = `${a * 100}%`; if (ticked && !still.matches) { void b.offsetWidth; b.style.transition = `width ${f.ap + (f.pace ?? 100) > 100 ? Math.round((2000 * (100 - f.ap)) / (f.pace ?? 100)) : 2000}ms linear`; b.style.width = `${z * 100}%`; } }
  }
  ticked = false; call.textContent = foe.windup && !foe.down ? tr("他要出絕招了！") : ""; call.hidden = !call.textContent;
}
let ticked = false;
/** A heartbeat has gone by. */
export function beat(): void { ticked = true; }

// ---------- souls ----------
interface Soul extends One { X: number; Z: number; vx: number; vz: number; ox: number; oz: number; swell: number; act: How | End | "big" | ""; since: number; long: number; to: string; far: boolean; over: boolean; busy: number; gone?: number; shed: number; seed: number; dir: number; w: number; reach: number; fist: number; guard: number; stamp: number; run: number }
/** What a soul leaves behind it: ink going off in water. */
interface Puff { x: number; y: number; vx: number; vy: number; r: number; grow: number; at: number; life: number; a: number; k: number; hue: Side }
/** Ink thrown on the page. */
interface Stain { kind: "fling" | "sweep" | "wet" | "soft"; x: number; y: number; r: number; turn: number; at: number; life: number; a: number; k: number; hue: Side; pop: number }
const souls = new Map<string, Soul>(), puffs: Puff[] = [], stains: Stain[] = [];
/** How long the line is, and how far along it the screen has gone. */
let L = 390, cam = 0;
/** Whom I am at; where on the line the two of us range; how large a soul is, and how many there are. */
let focus = "", mid = 195, tmid = 195, stir = 0, R = 15, crowd = 2;
const FOOT = 30, floor = () => H - FOOT, sy = (s: Soul) => floor() - R * 1.12 - s.Z - s.oz, sx = (s: Soul) => s.X + s.ox;
/** Tapped: whom one would rather fight. */
let onPick: (id: string) => void = () => undefined; export const picked = (f: (id: string) => void): void => { onPick = f; };
function enter(o: One, i: number): Soul { const left = o.id === "me" || o.id !== focus && (o.side === "me" || i % 2 === 0), s: Soul = { ...o, X: left ? -30 - i * 8 : L + 30 + i * 8, Z: 0, vx: 0, vz: 0, ox: 0, oz: 0, swell: 1, act: "", since: 0, long: 1, to: "", far: false, over: false, busy: 0, shed: 0, seed: Math.floor(any(60)), dir: left ? 1 : -1, w: 40, reach: 0, fist: 0, guard: 0, stamp: clock - 900, run: 0, down: false }; souls.set(o.id, s); return s; }
const stain = (kind: Stain["kind"], x: number, y: number, r: number, turn: number, life: number, a: number, hue: Side, pop = 110): void => { stains.push({ kind, x, y, r, turn, at: clock, life, a, k: Math.floor(any(60)), hue, pop }); if (stains.length > 260) stains.shift(); };
const puff = (x: number, y: number, vx: number, vy: number, r: number, life: number, a: number, hue: Side, grow = 1.1): void => { if (puffs.length < 520) puffs.push({ x, y, vx, vy, r, grow, at: clock, life, a, k: Math.floor(any(60)), hue }); };
function fall(s: Soul | undefined, yes: boolean): void {
  if (!s || !!s.down === yes) return; s.down = yes; s.act = ""; if (!yes) return; const x = sx(s), y = sy(s); // he bursts, and lies on the line as a blot
  for (let i = 0; i < 24; i++) { const a = any(6.28), v = 0.02 + any(0.09); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, R * (0.4 + any(0.6)), 900 + any(900), 0.5, s.side); } stain("fling", x, y, R * 3.3, -1.57 + any(1) - 0.5, 4200, 0.8, s.side); stain("wet", x, floor() - 3, R * 1.5, any(6), 7000, 0.75, s.side, 500);
}
export function drawArena(me: Fighting, foe: Fighting, all: One[], at: string): void {
  cards(me, foe); if (army) return; focus = at; crowd = all.length;
  all.forEach((o, i) => { const s = souls.get(o.id) ?? enter(o, i), was = s.wayWord, down = s.down; Object.assign(s, o); s.down = down; if (o.wayWord && o.wayWord !== was) { s.stamp = clock; for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28; puff(sx(s), sy(s), Math.cos(a) * 0.09, Math.sin(a) * 0.09, 5, 420, 0.5, s.side); } } fall(s, !!o.down); }); // another way of fighting: stamped on him
  const now = new Set(all.map((x) => x.id)); for (const s of souls.values()) if (!now.has(s.id) && s.gone === undefined) { fall(s, true); s.gone = clock + 900; }
}
/** Blows come together from the rules; here each waits until the one who strikes and the one who is struck are free, so that one sees who strikes and what the other does. */
interface Seen { from: string; to: string; how: How; end: End; big: boolean; name: string; by: string }
const waiting: Seen[] = [], lands: (Seen & { at: number; last: boolean })[] = [];
export function blowSeen(b: Seen): void { if (!document.body.classList.contains("duel") || army) return; waiting.push(b); while (waiting.length > 12) waiting.shift(); }
function word(cls: string, side: Side, on: string, text: string, x: number, y: number, life = 950): void {
  const w = document.createElement("span"); w.className = `struckword ${cls}`; w.textContent = text; w.dataset.on = on; w.style.color = hues[side]; w.style.left = `${Math.max(50, Math.min(W - 50, x - cam))}px`; w.style.top = `${Math.max(2, y)}px`; stage.querySelectorAll<HTMLElement>(".struckword").forEach((e) => { if (e.dataset.on === on) e.remove(); }); stage.append(w); window.setTimeout(() => w.remove(), life);
}
/** In a crowd only what touches me is put in words. */
const mine = (b: Seen): boolean => crowd <= 2 || b.from === "me" || b.to === "me";
function strike(b: Seen, long: number): void {
  const a = souls.get(b.from), d = souls.get(b.to); if (!a || !d || a.down) return; a.act = b.how; a.since = clock; a.long = long; a.to = b.to; a.far = a.gear.arm === "archery"; a.over = b.how === "qiao" && any(1) < 0.55 && d.X > 70 && d.X < L - 70; a.busy = clock + long; d.busy = Math.max(d.busy, clock + long * 0.8); a.dir = d.X >= a.X ? 1 : -1; if (d.act === "") d.dir = -a.dir;
  if (mine(b) && b.name) word("art", a.side, `${a.id}art`, b.name, a.X, sy(a) - R * 3.6, long + 250);
  if (b.how === "kuai") for (const [i, t] of [0.3, 0.44].entries()) lands.push({ ...b, at: clock + long * t, end: b.end === "hit" && i ? "hit" : "dodge", last: false }); // two quick ones before the one that counts
  lands.push({ ...b, at: clock + long * (b.how === "kuai" ? 0.58 : 0.5), last: true });
}
function land(b: (typeof lands)[number]): void {
  const d = souls.get(b.to), a = souls.get(b.from); if (!d || !a || d.down) return; const x = sx(d), y = sy(d), ux = Math.sign(x - a.X) || a.dir, high = b.how === "qiao" && !a.far, way = high ? (ux > 0 ? 0.9 : 2.24) : ux > 0 ? -0.12 : 3.26;
  if (!b.last) { if (b.end === "hit") for (let i = 0; i < 4; i++) puff(x, y, ux * any(0.12), any(0.08) - 0.05, 6, 420, 0.5, d.side); return; }
  if (mine(b)) word(b.end === "hit" ? `yes${b.big ? " big" : ""}` : "no", b.end === "hit" ? a.side : d.side, d.id, b.end === "hit" ? tr("中") : (b.end === "block" ? tr("擋") : tr("避")) + (b.by ? ` ${b.by}` : ""), x, y - R * 2.7);
  const heavy = b.big ? 1.5 : b.how === "gang" ? 1.15 : b.how === "kuai" ? 0.8 : 0.95; d.since = clock;
  if (b.end === "hit") { // ink flies off him, and now and then a great deal of it; a great blow throws him into the air
    d.act = b.big ? "big" : "hit"; d.long = b.big ? 900 : 420; d.vx += ux * 0.3 * heavy; if (b.big) d.vz = 0.34; else if (b.how === "gang") d.vz = Math.max(d.vz, 0.1); d.swell = 0.72;
    for (let i = 0; i < 13 * heavy; i++) { const t = way + (any(1) - 0.5) * 1.7, v = 0.03 + any(0.17) * heavy; puff(x, y, Math.cos(t) * v, Math.sin(t) * v - 0.03, 4 + any(R * 0.6), 420 + any(600), 0.62, d.side); }
    if (b.big || any(1) < (crowd > 3 ? 0.22 : 0.45)) { stain("fling", x, y, b.big ? 92 : 46 + any(22), way + any(0.5) - 0.25, b.big ? 4200 : 2400, 0.85, d.side); if (b.big) { stain("sweep", x - ux * 10, y, 84, way, 900, 0.9, a.side, 60); stain("fling", x, y, 70, way - ux * 0.9, 3600, 0.7, d.side); } } else stain("fling", x, y, 26 * heavy, way + any(0.6) - 0.3, 900, 0.75, d.side, 60);
    if (b.how !== "kuai" && !b.big && !a.far) stain("sweep", x - ux * 8, y, 36 * heavy, way, 420, 0.8, a.side, 50);
  } else if (b.end === "block") { // his feet plough the line
    d.act = "block"; d.long = 460; d.vx += ux * 0.13; if (!a.far) a.vx -= ux * 0.16; stain("sweep", x - ux * 4, y, 32, way + Math.PI, 520, 0.95, d.side, 40);
    for (let i = 0; i < 9; i++) { const t = way + Math.PI + (any(1) - 0.5) * 2.4, v = 0.06 + any(0.12); puff(x - ux * R * 1.4, y, Math.cos(t) * v, Math.sin(t) * v, 3 + any(4), 380, 0.6, i % 2 ? a.side : d.side); } for (let i = 0; i < 5; i++) puff(x + any(10) - 5, floor(), ux * (0.04 + any(0.06)), -any(0.02), 4, 460, 0.35, d.side);
  } else { d.act = "dodge"; d.long = d.light ? 620 : 460; for (let i = 0; i < 6; i++) puff(x + any(8) - 4, y + any(8) - 4, 0, -0.004, R * 0.9, 620, 0.22, d.side, 0.7); if (d.light) for (let i = 0; i < 6; i++) puff(x, floor() - 2, any(0.12) - 0.06, -0.01, 5, 420, 0.4, d.side); } // what he struck was only the shade left behind
  if (!still.matches && b.end !== "dodge" && mine(b)) held = b.big ? 150 : b.end === "hit" ? 60 : 36;
}
/** Where one is, off his place on the line and above it, in the midst of what he does; and how he holds what he fights with. */
function gesture(s: Soul, dt: number): void {
  const t = (clock - s.since) / s.long, wave = Math.sin(clock / 330 + s.seed); let ox = 0, oz = 0, swell = 1, reach = 0, fist = 0, guard = 0, quick = 0.012;
  // at rest each way has its own bearing: 剛 planted, the weapon over the shoulder; 快 on his toes, the point at the foe; 巧 off the ground, weaving
  let w = s.way === "gang" ? 116 + 5 * wave : s.way === "kuai" ? 6 + 6 * wave : s.way === "qiao" ? -26 + 44 * Math.sin(clock / 520 + s.seed) : 44 + 8 * wave;
  if (s.way === "kuai") oz = 4 * Math.abs(Math.sin(clock / 150 + s.seed)); else if (s.way === "qiao") oz = 9 + 5 * Math.sin(clock / 420 + s.seed);
  if (t >= 1 && s.act) { if (s.act === "qiao" && s.over) { s.X += s.ox; s.ox = 0; s.vx = 0; } s.act = ""; }
  const d = s.act === "gang" || s.act === "kuai" || s.act === "qiao" ? souls.get(s.to) : undefined;
  if (d) {
    const dx = sx(d) - s.X, ux = s.act === "qiao" && s.over ? s.dir : Math.sign(dx) || s.dir, near = Math.max(0, Math.abs(dx) - R * (s.gear.arm ? (["spear", "staff"].includes(s.gear.arm) ? 3.3 : 2.7) : 2.2)); if (!s.over) s.dir = ux;
    if (s.far) { w = 0; fist = ease(t / 0.36) * (t < 0.4 ? 1 : 0); ox = -ux * 5 * bump(t, 0.42, 0.06); }
    else if (s.act === "gang") { const go = ease((t - 0.3) / 0.18) * (1 - ease((t - 0.64) / 0.36)), back = bump(t, 0.24, 0.12) * 24; ox = ux * (near * go - back); oz = 0; swell = 1 + 0.3 * bump(t, 0.34, 0.16); w = t < 0.36 ? 116 + 44 * ease(t / 0.3) : 160 - 200 * ease((t - 0.38) / 0.13) + 90 * ease((t - 0.7) / 0.3); reach = 0.5 * bump(t, 0.52, 0.14); fist = 1.25 * bump(t, 0.51, 0.1); if (go > 0.2 && t < 0.55) puff(s.X + ox, floor() - 1, -ux * any(0.08), -any(0.03), 5 + any(4), 420, 0.42, s.side); } // along the ground, tearing it up
    else if (s.act === "kuai") { const j = Math.max(bump(t, 0.3, 0.05), bump(t, 0.44, 0.05), bump(t, 0.585, 0.075)), base = ease(t / 0.24) * (1 - ease((t - 0.68) / 0.32)); ox = ux * near * Math.max(j, base * 0.62); oz = (t < 0.37 ? 3 : t < 0.51 ? 15 : 7) * base; swell = 0.9; w = t < 0.37 ? 4 : t < 0.51 ? -10 : 3; reach = 0.95 * j; fist = t < 0.37 || t >= 0.51 ? j : -j; }
    else { // through the air, down on his head, and as like as not over it to the other side
      const up = Math.min(H * 0.42, 74), beyond = Math.abs(dx) * 0 + R * 3.6;
      if (s.over) { ox = t < 0.5 ? dx * ease(t / 0.5) : dx + ux * beyond * ease((t - 0.5) / 0.4); oz = t < 0.5 ? up * Math.sin(Math.PI * 0.5 * Math.min(1, t * 2.7)) * (t > 0.37 ? 1 - 0.55 * ease((t - 0.37) / 0.13) : 1) : up * 0.45 * (1 - ease((t - 0.54) / 0.4)) + 10 * Math.sin(Math.PI * Math.min(1, (t - 0.5) / 0.45)); }
      else { const go = ease(t / 0.46) * (1 - ease((t - 0.6) / 0.4)); ox = ux * near * go; oz = up * Math.sin(Math.PI * Math.min(1, t / 0.94)) * (1 - 0.72 * bump(t, 0.5, 0.1)); }
      w = t > 0.56 ? -300 + 360 * ease((t - 0.56) / 0.4) : 60 - 360 * ease(t / 0.52); reach = 0.4 * bump(t, 0.5, 0.12); fist = Math.sin(t * 16) * 0.7;
    }
  } else if (s.act === "dodge") { const go = ease(t / 0.24) * (1 - ease((t - 0.52) / 0.48)); if (s.light) { oz += Math.sin(Math.PI * Math.min(1, t)) * Math.min(H * 0.4, 62); ox = -s.dir * 16 * go; w = 150; } else { ox = -s.dir * 30 * go; oz = 0; w = 130; } quick = 0.03; } // with 輕功 he is in the air, without it a step back
  else if (s.act === "block") { w = 90 - 14 * bump(t, 0.1, 0.12); reach = 0.45; guard = 1; quick = 0.09; oz = 0; }
  else if (s.act === "hit" || s.act === "big") { swell = 1 - 0.2 * bump(t, 0.1, 0.2) + 0.1 * Math.sin(t * 22) * (1 - t); w = -60 * (1 - t) + w * t; quick = 0.03; }
  if (s.windup) { w = 128 + 6 * Math.sin(clock / 50); oz = 6; swell = 1.12 + 0.06 * Math.sin(clock / 60); }
  const f = 1 - Math.exp(-dt * quick), g = 1 - Math.exp(-dt * 0.03);
  if (d && !s.far) { s.w = w; s.reach = reach; s.fist = fist; s.ox = ox; s.oz += (oz - s.oz) * Math.min(1, dt * 0.05); }
  else { s.w = ((s.w % 360) + 540) % 360 - 180; const e = ((w - s.w) % 360 + 540) % 360 - 180; s.w += e * f; s.reach += (reach - s.reach) * f; s.fist += (fist - s.fist) * f; s.ox += (ox - s.ox) * g; s.oz += (oz - s.oz) * g; }
  s.guard += (guard - s.guard) * f; s.swell += (swell - s.swell) * 0.35;
}
/** Where everyone stands on the line. */
function range(gone: number): void {
  const me = souls.get("me"), foe = souls.get(focus), all = [...souls.values()].filter((s) => !s.down); if (!me) return; const dt = Math.min(gone, 40), free = clock > me.busy && (!foe || clock > foe.busy), long = W * (crowd > 5 ? 1 + (crowd - 5) * 0.15 : 1); L += (long - L) * (1 - Math.exp(-dt / 700)); R = crowd > 5 ? 12.5 : crowd > 3 ? 13 : 15;
  if (free && clock > stir && !still.matches) { stir = clock + 800 + any(1700); tmid = L * (0.3 + any(0.4)); } mid += (tmid - mid) * (1 - Math.exp(-dt / 620)); const want = new Map<Soul, number>(), apart = (crowd > 3 ? 62 : 84) / 2;
  if (foe && !foe.down) { const o = me.X <= foe.X ? -1 : 1; want.set(me, mid + o * apart); want.set(foe, mid - o * apart); } else want.set(me, mid);
  for (const s of all) if (!want.has(s)) { const t = souls.get(s.at) ?? me, o = s.X >= t.X ? 1 : -1; want.set(s, t.X + o * apart * 2); }
  // nobody stands in another's place
  for (let k = 0; k < 3; k++) for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i]!, b = all[j]!, A = want.get(a), B = want.get(b); if (A === undefined || B === undefined) continue; const need = Math.min(R * 3.6, (L - 44) / all.length), e = need - Math.abs(A - B); if (e <= 0) continue; const o = A === B ? (a.X < b.X ? -1 : 1) : Math.sign(A - B); want.set(a, A + o * e * 0.5); want.set(b, B - o * e * 0.5); }
  for (const s of all) {
    const x = Math.max(24, Math.min(L - 24, want.get(s) ?? s.X)), was = s.X; if (!(s.act === "gang" || s.act === "kuai" || s.act === "qiao")) { s.vx += ((x - s.X) * 0.00005 - s.vx * 0.0115) * dt; const t = souls.get(s.at); if (t && s.act === "" && Math.abs(t.X - s.X) > 8) s.dir = t.X > s.X ? 1 : -1; } else s.vx *= Math.exp(-dt * 0.02);
    s.X = Math.max(16, Math.min(L - 16, s.X + s.vx * dt)); if (s.Z > 0 || s.vz > 0) { s.vz -= 0.00115 * dt; s.Z += s.vz * dt; if (s.Z <= 0) { if (s.vz < -0.12) for (let i = 0; i < 8; i++) puff(s.X, floor() - 1, any(0.16) - 0.08, -any(0.03), 6, 480, 0.45, s.side); s.Z = 0; s.vz = 0; } } s.run = Math.abs(s.X - was) > 0.25 ? (s.run + Math.abs(s.X - was) / 26) % 1 + 0.03 : 0;
  }
}
function drawLine(c: CanvasRenderingContext2D): void { const y = floor(); c.fillStyle = hues.steel; c.globalAlpha = 0.8; c.beginPath(); c.moveTo(5, y); for (let i = 0; i <= 40; i++) c.lineTo(5 + ((L - 10) * i) / 40, y - 0.5 * Math.abs(Math.sin(i * 12.9))); for (let i = 40; i >= 0; i--) c.lineTo(5 + ((L - 10) * i) / 40, y + 0.7 + 1.7 * Math.abs(Math.sin(i * 7.3)) * Math.min(1, i / 3, (40 - i) / 5)); c.closePath(); c.fill(); c.globalAlpha = 1; }
function drawSoul(c: CanvasRenderingContext2D, s: Soul, gone: number, was: [number, number]): void {
  if (s.down) return; const x = sx(s), y = sy(s), r = R * (0.8 + 0.2 * s.share) * s.swell, hue = hues[s.side], dx = x - was[0], dy = y - was[1], d = Math.hypot(dx, dy), high = Math.max(0, floor() - R * 1.12 - y);
  c.fillStyle = hues.ink; c.globalAlpha = 0.34 / (1 + high * 0.03); c.beginPath(); c.ellipse(x, floor() + 1.5, r * (1.25 - Math.min(0.75, high * 0.009)), 2.6, 0, 0, 7); c.fill(); c.globalAlpha = 1; // the higher, the smaller and fainter his shadow
  if (high > 26) { c.fillStyle = hue; for (let v = 8; v < high - r; v += 7) { c.globalAlpha = 0.22; c.fillRect(x - 0.6, floor() - v, 1.2, 3); } c.globalAlpha = 1; }
  s.shed += d + gone * 0.04; const every = Math.max(3, r * 0.3), k = Math.min(12, Math.floor(s.shed / every)); s.shed %= every;
  for (let i = 0; i < k; i++) { const u = i / k; puff(x - dx * u + any(5) - 2.5, y - dy * u - r * 0.1, any(0.02) - 0.01 - dx * 0.0015, -0.016 - any(0.02), r * (0.55 + any(0.35)), 300 + any(380), 0.3, s.side, 0.3); } // still, it rises like a flame; flying, it streams behind
  if (s.windup) { for (let i = 0; i < 2; i++) { const a = any(6.28), q = r * (3 + any(1.6)); puff(x + Math.cos(a) * q, y + Math.sin(a) * q, -Math.cos(a) * q / 560, -Math.sin(a) * q / 560, 3 + any(5), 540, 0.7, s.side, 0.1); } lay(c, "sweep", 0, hue, x, y, r * 2.6, clock / 260, 0.55); lay(c, "sweep", 1, hue, x, y, r * 2.2, clock / 260 + 3.14, 0.45); } // it draws the ink of the whole page to it
  const t = (clock - s.since) / s.long; drawSoulOf(c, s.gear, { x, y, r, dir: s.dir, w: s.w, reach: s.reach, bend: 0.5 + 0.5 * Math.sin(clock / 160 + s.seed), fist: s.fist, t: clock, seed: s.seed, way: s.wayWord, stamp: (clock - s.stamp) / 620, run: s.run, guard: s.guard }, hue, hues);
  if (s.far && s.act && t > 0.36 && t < 0.52) { const o = souls.get(s.to); if (o) { const u = (t - 0.36) / 0.15, ax = x + (sx(o) - x) * u, ay = y + (sy(o) - y) * u - 12 * Math.sin(Math.PI * u), q = Math.sign(sx(o) - x); c.fillStyle = hues.steel; c.fillRect(Math.min(ax, ax - q * 20), ay - 0.9, 20, 1.8); puff(ax, ay, 0, 0, 3, 200, 0.5, s.side); } }
}
/** Those beyond the edge of the screen: a drop of each at the side he is on. */
function drawAway(c: CanvasRenderingContext2D): void { const n = { l: 0, r: 0 }; for (const s of souls.values()) { if (s.down) continue; const x = sx(s) - cam, k = x < -4 ? "l" : x > W + 4 ? "r" : ""; if (!k) continue; const o = k === "l" ? 1 : -1, X = k === "l" ? 9 : W - 9, Y = floor() - 14 - n[k]++ * 17; lay(c, "wet", s.seed, hues[s.side], X, Y, 6.5, s.seed, 0.95); c.fillStyle = hues[s.side]; c.beginPath(); c.moveTo(X - o * 8, Y); c.lineTo(X - o * 3, Y - 4); c.lineTo(X - o * 3, Y + 4); c.fill(); } }
/** Under the line: who is who, and what 氣 is left him; over the one I am at, a mark. */
function drawNames(c: CanvasRenderingContext2D): void {
  if (crowd < 3) return; const y = floor(), en = document.documentElement.lang === "en", taken: [number, number][] = [], fam = getComputedStyle(document.body).fontFamily, rank = (s: Soul) => (s.id === "me" ? 2 : s.id === focus ? 1 : 0); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.font = `600 11.5px ${fam}`;
  for (const s of [...souls.values()].filter((x) => !x.down).sort((a, b) => rank(b) - rank(a))) {
    const x = Math.max(22, Math.min(L - 22, s.X)); c.globalAlpha = 0.2; c.fillStyle = hues.ink; c.fillRect(x - 16, y + 7, 32, 3.4); c.globalAlpha = 1; c.fillStyle = hues[s.side]; c.fillRect(x - 16, y + 7, 32 * Math.max(0, s.share), 3.4);
    if (s.id === focus) { const t = sy(s) - R * 2.3 - 2 * Math.sin(clock / 200); c.beginPath(); c.moveTo(sx(s) - 5, t - 6); c.lineTo(sx(s) + 5, t - 6); c.lineTo(sx(s), t); c.fill(); }
    let n = s.id === "me" ? tr("我") : s.name; if (en && n.length > 11) n = n.split(" ").at(-1)!.slice(0, 11); else if (!en && n.length > 5) n = n.slice(-4); const w = c.measureText(n).width / 2 + 2; if (taken.some(([a, b]) => x - w < b && x + w > a)) continue; taken.push([x - w, x + w]); c.fillText(n, x, y + 22);
  }
}
field.addEventListener("click", (e) => { if (army || crowd < 3 || over) return; const at = e.clientX - field.getBoundingClientRect().left, x = at + cam, beyond = at < 24 ? -1 : at > W - 24 ? 1 : 0; let best: Soul | undefined; for (const s of souls.values()) if (s.side !== "me" && !s.down && (Math.abs(s.X - x) < 30 || beyond && (s.X - cam < 0 ? -1 : s.X - cam > W ? 1 : 0) === beyond) && (!best || Math.abs(s.X - x) < Math.abs(best.X - x))) best = s; if (best && best.id !== focus) onPick(best.id); });

// ---------- two armies from above ----------
interface Man { side: Pair; X: number; Y: number; vx: number; vy: number; hx: number; hy: number; seed: number; flee?: number }
const hosts: Record<Pair, { men: Man[]; array: Array_ | ""; share: number; wall: boolean }> = { me: { men: [], array: "", share: 1, wall: false }, foe: { men: [], array: "", share: 1, wall: false } };
const FULL = 54; let front = 195, clash = 0, ahead: Pair | "" = "";
/** Places in a 陣形: how far behind the front, and how far to the side, in paces. */
function places(a: Array_, n: number): [number, number][] {
  const o: [number, number][] = [];
  if (a === "fang") { const deep = Math.max(2, Math.round(Math.sqrt(n / 1.5))), rows = Math.ceil(n / deep); for (let d = 0; d < deep; d++) for (let r = 0; r < rows && o.length < n; r++) o.push([d, r - (Math.min(rows, n - d * rows) - 1) / 2]); }
  else if (a === "zhui") for (let d = 0; o.length < n; d++) { const w = Math.min(d + 1, 9), k = Math.min(w, n - o.length); for (let i = 0; i < k; i++) o.push([d * 0.86, (i - (k - 1) / 2) * 1.02]); }
  else if (a === "yan") { const l = Math.max(3, Math.ceil(n / 3)); for (let i = 0; i < n; i++) { const k = i % l, y = (k - (l - 1) / 2) * 0.96; o.push([((l - 1) / 2 - Math.abs(k - (l - 1) / 2)) * 0.62 + Math.floor(i / l) * 1.05, y]); } }
  else { let left = n; const R = Math.max(1.2, n / 15); for (let r = R; left > 0; r = Math.max(0.01, r - 1.15)) { const k = Math.min(left, Math.max(1, Math.round((6.283 * r) / 1.02))); for (let i = 0; i < k; i++) { const t = (i / k) * 6.283; o.push([R + Math.cos(t) * r, Math.sin(t) * r]); } left -= k; } }
  return o;
}
function drawUp(s: Pair): void { // everyone to the nearest place, so that one sees them wheel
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
  const sky = document.body.dataset.sky ?? ""; if (sky !== huesAt) { huesAt = sky; const v = getComputedStyle(document.body), g = (n: string, d: string) => v.getPropertyValue(n).trim() || d; hues = { me: g("--mine", hues.me), foe: g("--his", hues.foe), x1: g("--third", hues.x1), x2: g("--fourth", hues.x2), x3: g("--fifth", hues.x3), x4: g("--sixth", hues.x4), x5: g("--seventh", hues.x5), x6: g("--eighth", hues.x6), ink: g("--soul", hues.ink), paper: g("--spark", hues.paper), steel: g("--steel", hues.steel) }; }
  const gone = Math.max(0, Math.min(60, now - before)); before = now; if (held > 0) { held -= gone; clock += gone * 0.07; } else clock += gone; const dt = held > 0 ? gone * 0.07 : gone;
  const c = field.getContext("2d")!; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  if (army) drawField(c, dt);
  else {
    for (let i = 0; i < waiting.length; i++) { const b = waiting[i]!, a = souls.get(b.from), d = souls.get(b.to); if (!a || !d) { waiting.splice(i--, 1); continue; } if (clock < a.busy || clock < d.busy - (crowd > 3 ? 420 : b.from === "me" || b.to === "me" ? 0 : 260)) continue; waiting.splice(i--, 1); const left = waiting.filter((x) => [x.from, x.to].some((y) => y === b.from || y === b.to)).length; strike(b, Math.max(500, Math.min(b.how === "gang" ? 1050 : b.how === "kuai" ? 820 : 1040, 1960 / (left + 1)))); }
    const was = new Map([...souls.values()].map((s) => [s.id, [sx(s), sy(s)] as [number, number]])); range(dt); for (const s of souls.values()) { gesture(s, dt); if (s.gone !== undefined && clock > s.gone) souls.delete(s.id); }
    for (let i = lands.length - 1; i >= 0; i--) if (lands[i]!.at <= clock) land(lands.splice(i, 1)[0]!);
    { const m = souls.get("me"), f = souls.get(focus), to = Math.max(0, Math.min(L - W, m ? (f && !f.down ? m.X * 0.6 + f.X * 0.4 : m.X) - W / 2 : 0)); cam += (to - cam) * (1 - Math.exp(-gone / 380)); if (L - W < 1) cam = 0; }
    c.save(); c.translate(-cam, 0); drawLine(c); drawStains(c); drawPuffs(c); for (const s of [...souls.values()].sort((a, b) => (a.act ? 1 : 0) - (b.act ? 1 : 0))) drawSoul(c, s, dt, was.get(s.id) ?? [sx(s), sy(s)]);
    drawNames(c); c.restore(); drawAway(c);
  }
  drawing = requestAnimationFrame(draw);
}
export function openArena(war = false): void {
  souls.clear(); puffs.length = stains.length = waiting.length = lands.length = 0; hosts.me.men = []; hosts.foe.men = []; hosts.me.array = hosts.foe.array = ""; army = war; over = ""; L = W; cam = 0; mid = tmid = W / 2; focus = ""; front = W / 2; stir = clock + 1500; before = performance.now(); S.me.shown = S.foe.shown = "?"; huesAt = "?"; if (!drawing) drawing = requestAnimationFrame(draw);
  end.hidden = true; end.textContent = ""; box.hidden = false; document.body.classList.remove("duelover", "dueldock"); document.body.classList.add("duel"); document.body.classList.toggle("war", war);
}
/** It is over: how, in one great character, until the page comes back. */
export function endArena(how: "won" | "lost" | "", felled = true): void {
  document.body.classList.add("duelover"); call.hidden = true; end.textContent = how === "won" ? tr("勝") : how === "lost" ? tr("敗") : ""; end.className = `end ${how}`; end.hidden = !how; waiting.length = 0; for (const s of souls.values()) s.windup = false; if (!how) return;
  over = how === "won" ? "foe" : "me"; if (felled) S[over].fill.style.width = "0"; S[over].pic.classList.add("down"); for (const s of souls.values()) if (over === "me" ? s.id === "me" : s.side !== "me") fall(s, true); for (const m of hosts[over].men) { m.flee = clock; m.vy = any(0.08) - 0.04; m.vx = 0; }
}
export function closeArena(): void { box.hidden = true; document.body.classList.remove("duel", "duelover", "dueldock", "war"); stage.querySelectorAll(".struckword").forEach((x) => x.remove()); }
