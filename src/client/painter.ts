// The painted scene behind the words (owner 2026-12-24: 「perfect and professional ui and graphic」). Every place is painted when one gets there, in the
// blue-and-green manner of the Song court scrolls (青綠山水: azurite and malachite hills, ochre feet, a thin gold line on the ridges), and by night in ink.
// Nothing is downloaded and nothing is copied: the brush is this file, the hand is the place's own name, so a place always looks the same and no two do.
// The foot of the picture melts into mist (留白), and the words stand in the mist.

import { landmark, shop, type Landmark, type Trade } from "./landmarks.js";

export type Sky = "dawn" | "day" | "dusk" | "night";
/** What a place is made of. `main` is the subject; the rest season it. */
export interface Scenery { main: Subject; snow?: boolean; pines?: boolean; bamboo?: boolean; willow?: boolean; pagoda?: boolean; boat?: boolean; blossom?: boolean; red?: boolean; trade?: Trade }
export type Subject = "peak" | "hills" | "sea" | "river" | "lake" | "gate" | "street" | "square" | "hall" | "palace" | "temple" | "forest" | "cave" | "room" | "tavern"
  | "camp" | "village" | "desert" | "bridge" | "garden" | "fire" | "graves" | "road" | "cloud" | "underwater" | "terrace" | "bare" | Landmark;

interface Tone { sky: string[]; paper: string; far: string; mid: string; near: string; foot: string; line: string; gold: string; water: string; roof: string; wall: string; glow: string; leaf: string; trunk: string; dark: boolean }
export const TONES: Record<Sky, Tone> = {
  day: { sky: ["#9dbcc0", "#cfd8c8", "#e9dfc2"], paper: "#e4e4d6", far: "#a9c0bf", mid: "#4f8792", near: "#2e6b62", foot: "#c7a878", line: "#1e2f33", gold: "#c99a45", water: "#8fb3b4", roof: "#33454a", wall: "#e8dcc0", glow: "#c2452d", leaf: "#2f6350", trunk: "#4a3a2c", dark: false },
  dawn: { sky: ["#a9a7bd", "#e3bfae", "#f6dcb4"], paper: "#ebe2d6", far: "#c3b1bb", mid: "#74819f", near: "#486d76", foot: "#d9a988", line: "#2b2c3a", gold: "#d79a4e", water: "#c9b8b8", roof: "#40434f", wall: "#f0dcc4", glow: "#d9603c", leaf: "#466b62", trunk: "#4f3d36", dark: false },
  dusk: { sky: ["#2a3049", "#7d4353", "#dd8450"], paper: "#1d2129", far: "#6d4a5a", mid: "#3d3f59", near: "#25303f", foot: "#4a3339", line: "#0f131b", gold: "#f0b26a", water: "#6b4a55", roof: "#141a24", wall: "#6a4a48", glow: "#ffb75e", leaf: "#1f2c33", trunk: "#12161c", dark: true },
  night: { sky: ["#0d1826", "#1b3349", "#3a6177"], paper: "#121b23", far: "#4a7186", mid: "#2c5167", near: "#1b3a48", foot: "#152631", line: "#070d13", gold: "#a9c3c9", water: "#22404f", roof: "#0a131b", wall: "#2a4250", glow: "#ffc36b", leaf: "#17333a", trunk: "#0a141b", dark: true },
};

// ---------- the hand ----------
const hash = (s: string): number => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0)!; h = Math.imul(h, 16777619); } return h >>> 0; };
class Hand {
  constructor(private s: number) {}
  r = (): number => { this.s = (this.s + 0x6d2b79f5) | 0; let t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  in = (a: number, b: number): number => a + this.r() * (b - a);
  pick = <T>(l: T[]): T => l[Math.floor(this.r() * l.length)];
}
/** Smooth noise in one dimension, −1..1. */
function wave(seed: number): (x: number) => number {
  const v = (i: number) => { let t = Math.imul(i ^ seed, 0x27d4eb2d); t ^= t >>> 15; t = Math.imul(t, 0x85ebca6b); return ((t ^ (t >>> 13)) >>> 0) / 2147483648 - 1; };
  const one = (x: number) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return v(i) * (1 - u) + v(i + 1) * u; };
  return (x) => one(x) * 0.6 + one(x * 2.3 + 17) * 0.28 + one(x * 5.1 + 5) * 0.12;
}
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const ink = (c: string, a: number) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`; };

/** Ground = where the earth meets the mist; the subject stands on it. */
export interface Ctx { c: CanvasRenderingContext2D; w: number; h: number; g: number; t: Tone; k: Hand; n: number; sky: Sky; u: number; top?: number }

/** A stroke of the brush: thick in the belly, thin at the ends. */
export function stroke(x: Ctx, pts: [number, number][], wide: number, colour: string, tail = 0.15): void {
  const { c } = x, n = pts.length; if (n < 2) return;
  const L: [number, number][] = [], R: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const p = i / (n - 1), s = (wide / 2) * (tail + (1 - tail) * Math.sin(Math.PI * Math.min(1, p * 0.85 + 0.12)));
    L.push([pts[i][0] - (dy / d) * s, pts[i][1] + (dx / d) * s]); R.push([pts[i][0] + (dy / d) * s, pts[i][1] - (dx / d) * s]);
  }
  c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); R.reverse().forEach((p) => c.lineTo(...p)); c.closePath(); c.fillStyle = colour; c.fill();
}
export const curve = (a: [number, number], b: [number, number], bend: number, n = 10): [number, number][] => Array.from({ length: n + 1 }, (_, i) => {
  const p = i / n, dx = b[0] - a[0], dy = b[1] - a[1], s = Math.sin(Math.PI * p) * bend; return [a[0] + dx * p - dy * s, a[1] + dy * p + dx * s]; });
export function shape(x: Ctx, pts: [number, number][], fill: string | CanvasGradient, line?: string, lw = 0.8): void {
  const { c } = x; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = fill; c.fill();
  if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = "round"; c.stroke(); }
}
export function mist(x: Ctx, y: number, h: number, a = 0.8): void {
  const { c, w, t } = x, col = mix(t.paper, t.sky[2], 0.3), G = c.createLinearGradient(0, y - h, 0, y + h);
  G.addColorStop(0, ink(col, 0)); G.addColorStop(0.5, ink(col, a)); G.addColorStop(1, ink(col, 0)); c.fillStyle = G; c.fillRect(0, y - h, w, h * 2);
}

// ---------- hills ----------
/** One mountain: its outline, folds inside it turning left and right, colour thinning into ochre and then mist. */
export function mountain(x: Ctx, cx: number, foot: number, high: number, half: number, top: string, low: string, a: number, steep: number, snow = false): void {
  const { c, k, t } = x, nz = wave(Math.floor(k.r() * 1e9)), lean = k.in(-0.22, 0.22);
  const ridge = (s: number, sh: number, hi: number): [number, number][] => {
    const out: [number, number][] = [], n = 44;
    for (let i = 0; i <= n; i++) {
      const p = (i / n) * 2 - 1, body = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(p), 1.35)), steep), rough = nz(p * 5 + sh * 3) * 0.1 * Math.pow(1 - p * p, 0.5) * (0.4 + body);
      out.push([cx + sh * half + (p + lean * body) * half * s, foot - high * hi * Math.max(0, body + rough)]);
    }
    return out;
  };
  const out = ridge(1, 0, 1), G = c.createLinearGradient(0, foot - high, 0, foot);
  G.addColorStop(0, ink(top, a)); G.addColorStop(0.45, ink(mix(top, low, 0.45), a * 0.92)); G.addColorStop(0.8, ink(low, a * 0.5)); G.addColorStop(1, ink(low, 0));
  shape(x, [...out, [cx + half, foot], [cx - half, foot]], G);
  c.save(); c.beginPath(); out.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.clip();
  // folds: smaller hills inside the hill, lit on one side
  const folds = Math.round(3 + high / 26);
  for (let i = 0; i < folds; i++) {
    const s = k.in(0.24, 0.55), sh = k.in(-0.55, 0.55), hi = k.in(0.25, 0.86) * (1 - Math.abs(sh) * 0.75), f = ridge(s, sh, hi), F = c.createLinearGradient(cx + (sh - s) * half, 0, cx + (sh + s) * half, 0), up = foot - high * hi;
    const V = c.createLinearGradient(0, up, 0, up + high * hi * 0.75); V.addColorStop(0, ink(i % 2 ? t.near : mix(top, "#ffffff", t.dark ? 0.06 : 0.16), a * 0.5)); V.addColorStop(1, ink(low, 0));
    shape(x, f, V); F.addColorStop(0, ink(t.line, a * 0.3)); F.addColorStop(1, ink(t.line, 0)); c.strokeStyle = F; c.lineWidth = 0.7; c.beginPath(); f.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); c.stroke();
  }
  // the texture strokes (皴) that run down from the ridge
  const cun = Math.round(half * 0.5);
  for (let i = 0; i < cun; i++) { const p = out[Math.floor(k.in(4, 40))], l = k.in(0.08, 0.3) * high, d = Math.sign(p[0] - cx) * k.in(1, 7); stroke(x, curve([p[0], p[1] + k.in(0, high * 0.4)], [p[0] + d, p[1] + l + k.in(0, high * 0.3)], k.in(-0.1, 0.1), 5), k.in(0.5, 1.3), ink(t.line, a * 0.13)); }
  if (snow) { const S = c.createLinearGradient(0, foot - high, 0, foot - high * 0.35); S.addColorStop(0, ink(t.dark ? "#c9dbe3" : "#ffffff", 0.95 * a)); S.addColorStop(0.5, ink(t.dark ? "#9fb9c6" : "#f3f7f7", 0.6 * a)); S.addColorStop(1, ink("#ffffff", 0)); c.fillStyle = S; c.fillRect(cx - half * 1.3, foot - high * 1.2, half * 2.6, high); }
  c.restore();
  c.beginPath(); out.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.strokeStyle = ink(t.line, a * 0.45); c.lineWidth = 0.9; c.stroke();
  c.beginPath(); out.slice(6, 38).forEach((p, i) => (i ? c.lineTo(p[0], p[1] + 1.1) : c.moveTo(p[0], p[1] + 1.1))); c.strokeStyle = ink(t.gold, a * (t.dark ? 0.35 : 0.6)); c.lineWidth = 0.7; c.stroke();
}
export function range(x: Ctx, foot: number, high: number, n: number, layer: 0 | 1 | 2, steep = 1.1, snow = false): void {
  const { w, k, t } = x, top = [mix(t.far, t.sky[2], 0.34), t.mid, t.near][layer], low = layer ? t.foot : mix(t.far, t.sky[2], 0.5), a = [0.9, 0.94, 0.97][layer];
  const at = Array.from({ length: n }, (_, i) => ({ x: ((i + k.in(0.1, 0.9)) / n) * w * 1.16 - w * 0.08, h: high * k.in(0.5, 1) })).sort((p, q) => q.h - p.h);
  for (const m of at) mountain(x, m.x, foot, m.h, (w / n) * k.in(0.62, 1.05), layer === 1 && k.r() < 0.4 ? mix(t.mid, t.near, 0.7) : top, low, a, steep, snow);
}

// ---------- trees ----------
export function pine(x: Ctx, bx: number, by: number, s: number, a = 1): void {
  const { k, t } = x, lean = k.in(-0.2, 0.2), pts = curve([bx, by], [bx + lean * s, by - s], k.in(-0.12, 0.12), 8); stroke(x, pts, s * 0.075, ink(t.trunk, a), 0.5);
  for (let i = 3; i <= 8; i++) { const p = pts[i], side = i % 2 ? 1 : -1, l = s * (0.46 - i * 0.032) * k.in(0.8, 1.15); if (i < 8) stroke(x, curve(p, [p[0] + side * l, p[1] - s * 0.03], side * 0.12, 5), s * 0.025, ink(t.trunk, a));
    for (const q of i === 8 ? [0] : [0.55, 1]) pad(x, p[0] + side * l * q, p[1] - s * 0.05, l * (i === 8 ? 0.8 : 0.52), a); }
}
/** A flat cushion of needles. */
function pad(x: Ctx, cx: number, cy: number, r: number, a: number): void {
  const { c, t, k } = x; c.save(); c.translate(cx, cy); c.scale(1, 0.38); const G = c.createRadialGradient(0, -r * 0.4, 0, 0, 0, r); G.addColorStop(0, ink(mix(t.leaf, t.mid, 0.35), a)); G.addColorStop(1, ink(t.leaf, a * 0.92)); c.fillStyle = G; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore();
  c.strokeStyle = ink(t.line, a * 0.35); c.lineWidth = 0.5; c.beginPath(); for (let i = 0; i < r * 1.1; i++) { const d = k.in(-0.9, 0.9) * r; c.moveTo(cx + d, cy + r * 0.12); c.lineTo(cx + d * 1.12, cy - r * 0.34); } c.stroke();
}
export function broad(x: Ctx, bx: number, by: number, s: number, col: string, a = 1): void {
  const { c, k, t } = x, top = curve([bx, by], [bx + k.in(-0.12, 0.12) * s, by - s * 0.62], 0.05, 6); stroke(x, top, s * 0.08, ink(t.trunk, a), 0.6);
  const e = top[6]; for (const d of [-0.3, 0.28, 0.05]) stroke(x, curve(top[4], [e[0] + d * s, e[1] - s * 0.1], d * 0.4, 5), s * 0.03, ink(t.trunk, a));
  const puffs = [[0, -0.2, 0.2], [-0.27, -0.06, 0.17], [0.27, -0.08, 0.17], [-0.12, 0.03, 0.15], [0.14, 0.02, 0.15]];
  for (const [dx, dy, r] of puffs) { const px = e[0] + (dx + k.in(-0.05, 0.05)) * s, py = e[1] + (dy + k.in(-0.04, 0.04)) * s, R = r * s * k.in(0.85, 1.15);
    for (let i = 0; i < 46; i++) { const an = k.in(0, 6.28), d = Math.sqrt(k.r()) * R, X = px + Math.cos(an) * d * 1.2, Y = py + Math.sin(an) * d * 0.8, lit = (py - Y) / R; c.fillStyle = ink(mix(col, lit > 0.1 ? mix(t.mid, t.gold, 0.35) : t.line, Math.abs(lit) * 0.45), a * k.in(0.55, 0.95)); const z = Math.max(1.1, s * k.in(0.018, 0.034)); c.beginPath(); c.ellipse(X, Y, z * 1.5, z * 0.8, k.in(-0.7, 0.7), 0, 7); c.fill(); } }
}
export function willow(x: Ctx, bx: number, by: number, s: number): void {
  const { c, k, t } = x, d = k.r() < 0.5 ? -1 : 1, tr = curve([bx, by], [bx + d * s * 0.16, by - s * 0.7], -d * 0.12, 8); stroke(x, tr, s * 0.09, t.trunk, 0.5); const e = tr[8];
  for (let i = 0; i < 34; i++) { const sx = e[0] + k.in(-0.42, 0.42) * s, sy = e[1] - (1 - Math.pow((sx - e[0]) / (s * 0.45), 2)) * s * 0.2, l = k.in(0.3, 0.72) * s; c.strokeStyle = ink(mix(t.leaf, t.foot, k.in(0, 0.45)), k.in(0.4, 0.85)); c.lineWidth = k.in(0.6, 1.3); c.beginPath(); c.moveTo(e[0] + (sx - e[0]) * 0.3, e[1] + s * 0.02); c.quadraticCurveTo(sx, sy, sx + d * 3, sy + l); c.stroke(); }
}
function bamboo(x: Ctx, bx: number, by: number, s: number, a = 1): void {
  const { k, t } = x, e: [number, number] = [bx + k.in(-0.12, 0.12) * s, by - s], pts = curve([bx, by], e, k.in(-0.04, 0.04), 12), col = mix(t.leaf, t.near, 0.4);
  for (let i = 0; i < 12; i++) stroke(x, [pts[i], [pts[i + 1][0], pts[i + 1][1] + 1.2]], s * 0.022, ink(col, a), 0.9);
  for (let i = 0; i < 13; i++) { const p = pts[Math.floor(k.in(5, 13))] ?? e, d = k.r() < 0.5 ? -1 : 1, q: [number, number] = [p[0] + d * k.in(4, s * 0.13), p[1] - k.in(-2, s * 0.05)]; stroke(x, curve(p, q, d * 0.1, 4), 0.8, ink(col, a), 0.6);
    for (let j = 0; j < 4; j++) { const an = 1.57 - d * (0.25 + j * 0.36), l = s * k.in(0.045, 0.085); stroke(x, curve(q, [q[0] + Math.cos(an) * l, q[1] + Math.sin(an) * l], d * 0.08, 4), Math.max(1.2, s * 0.012), ink(j % 2 ? t.leaf : col, a * 0.92), 0.05); } }
}
export function blossom(x: Ctx, bx: number, by: number, s: number): void {
  const { c, k, t } = x, go = (p: [number, number], an: number, l: number, w: number, d: number): void => {
    const q: [number, number] = [p[0] + Math.cos(an) * l, p[1] + Math.sin(an) * l]; stroke(x, curve(p, q, k.in(-0.15, 0.15), 5), w, t.trunk, 0.55);
    if (d) { for (let i = 0; i < 2 + (d > 1 ? 1 : 0); i++) go(q, an + k.in(-0.8, 0.8), l * k.in(0.55, 0.8), w * 0.62, d - 1); }
    else for (let i = 0; i < 7; i++) { c.fillStyle = ink(k.pick(["#f3d6d3", "#e8a9a6", "#d9706a"]), t.dark ? 0.7 : 0.95); c.beginPath(); c.arc(q[0] + k.in(-0.09, 0.09) * s, q[1] + k.in(-0.07, 0.07) * s, k.in(1, 2.1), 0, 7); c.fill(); } };
  go([bx, by], -1.57 + k.in(-0.25, 0.25), s * 0.36, s * 0.07, 3);
}

// ---------- buildings ----------
/** A hip roof with its corners turned up. */
export function roof(x: Ctx, cx: number, y: number, half: number, high: number, col = x.t.roof): void {
  const { c, t } = x, up = high * 0.34; c.beginPath(); c.moveTo(cx - half, y - up); c.quadraticCurveTo(cx - half * 0.72, y - high * 0.12, cx - half * 0.5, y - high); c.lineTo(cx + half * 0.5, y - high); c.quadraticCurveTo(cx + half * 0.72, y - high * 0.12, cx + half, y - up); c.quadraticCurveTo(cx + half * 0.82, y + 0.8, cx + half * 0.6, y); c.lineTo(cx - half * 0.6, y); c.quadraticCurveTo(cx - half * 0.82, y + 0.8, cx - half, y - up); c.closePath();
  const G = c.createLinearGradient(0, y - high, 0, y); G.addColorStop(0, mix(col, t.line, 0.3)); G.addColorStop(1, mix(col, t.mid, 0.28)); c.fillStyle = G; c.fill();
  c.strokeStyle = ink(t.line, 0.35); c.lineWidth = 0.5; c.beginPath(); for (let i = -0.46; i <= 0.461; i += Math.max(0.06, 3 / half)) { c.moveTo(cx + half * i, y - high); c.lineTo(cx + half * i * 1.5, y - 0.6); } c.stroke();
  c.strokeStyle = ink(t.gold, t.dark ? 0.5 : 0.75); c.lineWidth = 0.9; c.beginPath(); c.moveTo(cx - half * 0.53, y - high - 1.6); c.lineTo(cx - half * 0.5, y - high); c.lineTo(cx + half * 0.5, y - high); c.lineTo(cx + half * 0.53, y - high - 1.6); c.stroke();
}
/** A house under it: columns, doors, a lit window after dark. */
export function house(x: Ctx, cx: number, y: number, half: number, body: number, bays = 3, red = false): void {
  const { c, t, k } = x, w = half * 0.68; c.fillStyle = t.wall; c.fillRect(cx - w, y - body, w * 2, body);
  const G = c.createLinearGradient(0, y - body, 0, y); G.addColorStop(0, ink(t.line, 0.45)); G.addColorStop(0.35, ink(t.line, 0.08)); G.addColorStop(1, ink(t.line, 0.12)); c.fillStyle = G; c.fillRect(cx - w, y - body, w * 2, body);
  const bw = (w * 2) / bays; for (let i = 0; i < bays; i++) { const l = cx - w + i * bw, lit = k.r() < 0.7 && t.dark; c.fillStyle = lit ? ink(t.glow, 0.85) : ink(t.line, 0.5); if (lit) { c.shadowColor = t.glow; c.shadowBlur = 8 * x.u; } c.fillRect(l + bw * 0.2, y - body * 0.72, bw * 0.6, body * 0.72 - (i === bays >> 1 ? 0 : body * 0.22)); c.shadowBlur = 0;
    c.strokeStyle = ink(t.dark ? t.line : t.wall, 0.55); c.lineWidth = 0.5; c.beginPath(); for (let q = 1; q < 4; q++) { c.moveTo(l + bw * (0.2 + q * 0.15), y - body * 0.72); c.lineTo(l + bw * (0.2 + q * 0.15), y - body * 0.22); } c.stroke(); }
  c.fillStyle = red ? (t.dark ? "#5d2a24" : "#a8402c") : t.trunk; for (let i = 0; i <= bays; i++) c.fillRect(cx - w + i * bw - half * 0.018 - 0.4, y - body, half * 0.036 + 0.8, body);
}
export function hall(x: Ctx, cx: number, y: number, half: number, tiers: number, red: boolean): void {
  const { c, t } = x, steps = half * 0.1; for (let i = 0; i < 3; i++) { c.fillStyle = mix(t.wall, t.line, 0.12 + i * 0.1); c.fillRect(cx - half * (0.86 + i * 0.07), y - steps * (3 - i) / 3, half * 2 * (0.86 + i * 0.07), steps / 3 + 0.5); }
  let b = y - steps, hw = half; for (let i = 0; i < tiers; i++) { const bd = hw * (i ? 0.16 : 0.34); house(x, cx, b, hw, bd, i ? 5 : 5, red); roof(x, cx, b - bd, hw, hw * (i === tiers - 1 ? 0.36 : 0.17)); b -= bd + hw * 0.16; hw *= 0.78; }
}
export function pagoda(x: Ctx, cx: number, y: number, high: number, n = 7): void {
  const { c, t } = x; let b = y, hw = high * 0.13; const bd = high / (n * 1.75); for (let i = 0; i < n; i++) { c.fillStyle = mix(t.wall, t.line, 0.18); c.fillRect(cx - hw * 0.6, b - bd, hw * 1.2, bd); c.fillStyle = t.dark ? ink(t.glow, 0.8) : ink(t.line, 0.55); c.fillRect(cx - hw * 0.14, b - bd * 0.75, hw * 0.28, bd * 0.6); roof(x, cx, b - bd * 0.82, hw, bd * 0.8); b -= bd * 1.52; hw *= 0.9; }
  stroke(x, [[cx, b + bd * 0.5], [cx, b - high * 0.1]], 1.6, t.gold, 0.3);
}
export function gate(x: Ctx, y: number, high: number, at: number): void {
  const { c, w, t } = x, W = high * 0.62; c.fillStyle = mix(t.foot, t.roof, 0.42); const G = c.createLinearGradient(0, y - W, 0, y); G.addColorStop(0, mix(t.foot, t.roof, 0.5)); G.addColorStop(1, mix(t.foot, t.paper, 0.3)); c.fillStyle = G; c.fillRect(0, y - W, w, W);
  for (let i = -2; i < w; i += 9) c.fillRect(i, y - W - 4.4, 5.4, 5); c.strokeStyle = ink(t.line, 0.16); c.lineWidth = 0.5; c.beginPath(); for (let r = 0; r * 5 < W; r++) for (let i = (r % 2) * 7; i < w; i += 14) { c.moveTo(i, y - W + r * 5); c.lineTo(i + 14, y - W + r * 5); c.moveTo(i, y - W + r * 5); c.lineTo(i, y - W + r * 5 + 5); } c.stroke();
  const B = high * 0.62; shape(x, [[at - B * 1.02, y], [at - B * 0.94, y - W * 1.14], [at + B * 0.94, y - W * 1.14], [at + B * 1.02, y]], mix(t.foot, t.roof, 0.6), ink(t.line, 0.4));
  c.fillStyle = t.dark ? "#05080c" : ink(t.line, 0.85); c.beginPath(); c.moveTo(at - W * 0.26, y); c.lineTo(at - W * 0.26, y - W * 0.45); c.arc(at, y - W * 0.45, W * 0.26, Math.PI, 0); c.lineTo(at + W * 0.26, y); c.fill(); if (t.dark) { const L = c.createRadialGradient(at, y, 0, at, y, W * 0.6); L.addColorStop(0, ink(t.glow, 0.7)); L.addColorStop(1, ink(t.glow, 0)); c.fillStyle = L; c.fillRect(at - W, y - W, W * 2, W); }
  let b = y - W * 1.14, hw = B * 1.02; for (let i = 0; i < 2; i++) { const bd = hw * 0.24; house(x, at, b, hw, bd, 5, true); roof(x, at, b - bd, hw * 1.08, hw * (i ? 0.36 : 0.16)); b -= bd + hw * 0.14; hw *= 0.82; }
}
export function lantern(x: Ctx, cx: number, y: number, r: number): void {
  const { c, t } = x; if (t.dark) { const L = c.createRadialGradient(cx, y, 0, cx, y, r * 5); L.addColorStop(0, ink(t.glow, 0.55)); L.addColorStop(1, ink(t.glow, 0)); c.fillStyle = L; c.fillRect(cx - r * 5, y - r * 5, r * 10, r * 10); }
  c.strokeStyle = ink(t.line, 0.7); c.lineWidth = 0.7; c.beginPath(); c.moveTo(cx, y - r * 2.2); c.lineTo(cx, y - r); c.moveTo(cx, y + r); c.lineTo(cx, y + r * 2); c.stroke(); c.fillStyle = t.dark ? "#ff9a4d" : "#c2412c"; c.beginPath(); c.ellipse(cx, y, r, r * 0.86, 0, 0, 7); c.fill();
  c.strokeStyle = ink(t.gold, 0.7); c.lineWidth = 0.5; c.beginPath(); c.ellipse(cx, y, r * 0.45, r * 0.86, 0, 0, 7); c.stroke(); c.fillStyle = t.gold; c.fillRect(cx - r * 0.4, y - r * 0.95, r * 0.8, r * 0.18); c.fillRect(cx - r * 0.4, y + r * 0.78, r * 0.8, r * 0.18);
}
/** Somebody far off, two strokes and a dot. */
export function person(x: Ctx, px: number, y: number, s: number, hat = false): void {
  const { c, t, k } = x, col = k.pick([t.roof, t.near, mix(t.glow, t.line, 0.45), t.trunk]); shape(x, [[px - s * 0.2, y], [px - s * 0.12, y - s * 0.72], [px + s * 0.12, y - s * 0.72], [px + s * 0.22, y]], col); c.fillStyle = mix(t.wall, "#d9b08c", 0.6); c.beginPath(); c.arc(px, y - s * 0.84, s * 0.13, 0, 7); c.fill();
  if (hat) shape(x, [[px - s * 0.3, y - s * 0.86], [px, y - s * 1.12], [px + s * 0.3, y - s * 0.86]], t.foot, ink(t.line, 0.5), 0.5); else { c.fillStyle = t.line; c.beginPath(); c.arc(px, y - s * 0.93, s * 0.1, 0, 7); c.fill(); }
}

// ---------- water ----------
export function water(x: Ctx, y: number, h: number, sea = false): void {
  const { c, w, t, k } = x, G = c.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, ink(mix(t.water, t.sky[2], 0.35), 0.95)); G.addColorStop(0.45, ink(t.water, 0.9)); G.addColorStop(1, ink(t.water, 0)); c.fillStyle = G; c.fillRect(0, y, w, h);
  for (let i = 0; i < (sea ? 60 : 34); i++) { const p = Math.pow(k.r(), 1.4), yy = y + 3 + p * h * 0.8, l = (sea ? 16 : 26) * (0.4 + p) * k.in(0.6, 1.5), sx = k.in(-10, w); stroke(x, sea ? Array.from({ length: 9 }, (_, j): [number, number] => [sx + (l * j) / 8, yy - Math.abs(Math.sin((j / 8) * Math.PI * 2)) * (1 + p * 3)]) : curve([sx, yy], [sx + l, yy], k.in(-0.03, 0.03), 4), 0.6 + p * 0.7, ink(i % 3 ? t.line : (t.dark ? t.gold : "#ffffff"), (i % 3 ? 0.24 : 0.5) * (1 - p * 0.6)), 0.05); }
}
export function boat(x: Ctx, cx: number, y: number, s: number, sail: boolean): void {
  const { c, t } = x; c.beginPath(); c.moveTo(cx - s, y - s * 0.16); c.quadraticCurveTo(cx, y + s * 0.26, cx + s, y - s * 0.2); c.quadraticCurveTo(cx, y + s * 0.02, cx - s, y - s * 0.16); c.fillStyle = t.trunk; c.fill();
  if (sail) { shape(x, [[cx - s * 0.05, y - s * 0.05], [cx + s * 0.02, y - s * 1.5], [cx + s * 0.62, y - s * 1.28], [cx + s * 0.55, y - s * 0.14]], mix(t.wall, t.foot, 0.4), ink(t.line, 0.5), 0.6); c.strokeStyle = ink(t.line, 0.3); c.lineWidth = 0.5; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(cx, y - s * 1.5 * i / 6); c.lineTo(cx + s * 0.58, y - s * 1.3 * i / 6 - 1); } c.stroke(); }
  else { c.beginPath(); c.moveTo(cx - s * 0.42, y - s * 0.06); c.quadraticCurveTo(cx - s * 0.05, y - s * 0.62, cx + s * 0.32, y - s * 0.06); c.fillStyle = mix(t.foot, t.trunk, 0.4); c.fill(); person(x, cx + s * 0.6, y - s * 0.08, s * 0.62, true); stroke(x, [[cx + s * 0.66, y - s * 0.4], [cx + s * 1.15, y + s * 0.3]], 1, t.trunk, 0.5); if (t.dark) lantern(x, cx - s * 0.55, y - s * 0.4, s * 0.1); }
}
export function reeds(x: Ctx, bx: number, y: number, s: number, n = 12): void { for (let i = 0; i < n; i++) { const p = bx + x.k.in(-0.6, 0.6) * s, l = s * x.k.in(0.5, 1), d = x.k.in(-0.25, 0.4) * s; stroke(x, curve([p, y], [p + d, y - l], 0.12, 6), 1.2, ink(x.t.leaf, 0.75), 0.2); if (i % 3 === 0) stroke(x, [[p + d, y - l], [p + d * 1.3, y - l * 1.16]], 2.4, ink(x.t.foot, 0.9), 0.3); } }
export function arch(x: Ctx, cx: number, y: number, half: number): void {
  const { c, t } = x, hi = half * 0.4; c.beginPath(); c.moveTo(cx - half, y); c.quadraticCurveTo(cx, y - hi * 2, cx + half, y); c.lineTo(cx + half * 0.72, y); c.arc(cx, y + half * 0.12, half * 0.44, -0.25, Math.PI + 0.25, true); c.lineTo(cx - half, y); c.fillStyle = mix(t.wall, t.roof, 0.34); c.fill(); c.strokeStyle = ink(t.line, 0.5); c.lineWidth = 0.8; c.stroke();
  c.strokeStyle = ink(t.wall, 0.95); c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx - half, y - 4); c.quadraticCurveTo(cx, y - hi * 2 - 5, cx + half, y - 4); c.stroke(); for (let i = -4; i <= 4; i++) { const p = (i / 4.6 + 1) / 2, yy = y - hi * 4 * p * (1 - p); c.beginPath(); c.moveTo(cx + (p * 2 - 1) * half, yy); c.lineTo(cx + (p * 2 - 1) * half, yy - 6); c.stroke(); } person(x, cx + half * 0.12, y - hi * 0.98, 12, true);
}

// ---------- ground ----------
export function ground(x: Ctx, y: number, col: string, rough = 3): void {
  const { c, w, h, t } = x, nz = wave(Math.floor(x.k.r() * 1e9)); c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= w; i += 6) c.lineTo(i, y + nz(i / 60) * rough); c.lineTo(w, h); c.closePath(); const G = c.createLinearGradient(0, y - 3, 0, y + 46); G.addColorStop(0, ink(col, 0.95)); G.addColorStop(1, ink(mix(col, t.paper, 0.8), 0)); c.fillStyle = G; c.fill();
}
export function rock(x: Ctx, cx: number, y: number, s: number): void { const { k, t } = x, n = 9, p: [number, number][] = []; for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; p.push([cx + Math.cos(a) * s * k.in(0.8, 1.1), y + Math.sin(a) * s * k.in(0.55, 0.95)]); } const G = x.c.createLinearGradient(0, y - s, 0, y); G.addColorStop(0, mix(t.mid, t.near, 0.3)); G.addColorStop(1, mix(t.foot, t.roof, 0.3)); shape(x, p, G, ink(t.line, 0.5)); for (let i = 0; i < 6; i++) { const q = p[Math.floor(k.in(2, n - 1))]; stroke(x, curve(q, [q[0] + k.in(-4, 4), q[1] + s * k.in(0.2, 0.5)], 0.1, 4), 1, ink(t.line, 0.3)); } }
function path(x: Ctx, from: number, y: number, to: number, y2: number, wide: number): void { const L: [number, number][] = [], R: [number, number][] = []; for (let i = 0; i <= 20; i++) { const p = i / 20, cx = from + (to - from) * p + Math.sin(p * 5) * 26 * (1 - p * 0.5) * (1 - p), w = wide * Math.pow(1 - p, 1.7) + 1; L.push([cx - w, y + (y2 - y) * p]); R.unshift([cx + w, y + (y2 - y) * p]); } shape(x, [...L, ...R], ink(mix(x.t.wall, x.t.paper, 0.3), x.t.dark ? 0.35 : 0.8)); }

// ---------- the sky ----------
function heaven(x: Ctx, dull: boolean): void {
  const { c, w, g, t, k, sky } = x, G = c.createLinearGradient(0, 0, 0, g); t.sky.forEach((s, i) => G.addColorStop(i / 2, dull ? mix(s, t.dark ? t.far : t.paper, t.dark ? 0.16 : 0.45) : s)); c.fillStyle = G; c.fillRect(0, 0, w, g + 2);
  const cx = w * (sky === "dawn" ? 0.7 : sky === "dusk" ? (x.top ? 0.62 : 0.24) : 0.8), T = x.top ?? 0, cy = T + (g - T) * (sky === "dawn" || sky === "dusk" ? (T ? 0.36 : 0.5) : T ? 0.2 : 0.27), r = sky === "night" ? 15 : 13;
  if (sky === "night" && !dull) for (let i = 0; i < 60; i++) { c.fillStyle = ink("#ffffff", k.in(0.12, 0.75)); c.beginPath(); c.arc(k.r() * w, k.r() * g * 0.75, k.in(0.3, 0.95), 0, 7); c.fill(); }
  const H = c.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 6), hc = sky === "night" ? "#dfe9e4" : sky === "day" ? "#fff6dc" : "#ffcf9a"; H.addColorStop(0, ink(hc, dull ? 0.2 : 0.5)); H.addColorStop(1, ink(hc, 0)); c.fillStyle = H; c.fillRect(0, 0, w, g);
  c.fillStyle = sky === "night" ? ink("#f1f0dd", dull ? 0.4 : 1) : sky === "day" ? ink("#cf4b32", dull ? 0.25 : 0.88) : ink("#e2553a", dull ? 0.3 : 0.95); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
  if (sky === "night") { c.fillStyle = ink("#b9bda9", 0.35); for (const [a, b, q] of [[-4, -3, 4], [5, 3, 3], [-1, 6, 2.4]]) { c.beginPath(); c.arc(cx + a, cy + b, q, 0, 7); c.fill(); } }
}
/** The curled clouds of old scrolls, in long flat bands. */
export function cloud(x: Ctx, cx: number, y: number, s: number, a: number): void {
  const { c, t } = x, col = t.dark ? mix(t.sky[2], "#ffffff", 0.16) : "#fbf8ea"; c.fillStyle = ink(col, a); c.beginPath(); for (const [dx, dy, rx, ry] of [[-1, 0, 0.9, 0.09], [0.4, -0.05, 1.1, 0.1], [-0.2, -0.14, 0.6, 0.1], [0.7, 0.07, 1.2, 0.07]]) { c.moveTo(cx + (dx + rx) * s, y + dy * s); c.ellipse(cx + dx * s, y + dy * s, rx * s, ry * s, 0, 0, 7); } c.fill();
  c.strokeStyle = ink(t.dark ? t.gold : t.mid, a * 0.35); c.lineWidth = 0.7; for (const [dx, dy, r] of [[-0.35, -0.12, 0.09], [0.35, -0.1, 0.07]]) { c.beginPath(); c.arc(cx + dx * s, y + dy * s, r * s, 2.6, 7.4); c.arc(cx + dx * s - r * s * 0.2, y + dy * s, r * s * 0.5, 1.2, 5.6); c.stroke(); }
}
export function birds(x: Ctx, cx: number, y: number, n: number): void { const { c, k, t } = x; c.strokeStyle = ink(t.dark ? t.gold : t.line, 0.6); c.lineWidth = 0.9; for (let i = 0; i < n; i++) { const a = cx + i * 9 + k.in(-3, 3), b = y + Math.abs(i - n / 2) * 3.5 + k.in(-1.5, 1.5), s = k.in(2.4, 3.8); c.beginPath(); c.moveTo(a - s, b - s * 0.5); c.quadraticCurveTo(a - s * 0.3, b - s * 0.6, a, b); c.quadraticCurveTo(a + s * 0.3, b - s * 0.6, a + s, b - s * 0.5); c.stroke(); } }

// ---------- inside ----------
function room(x: Ctx, tavern: boolean): void {
  const { c, w, h, g, t, k } = x, wall = t.dark ? "#2a2321" : "#d3c19c", wood = t.dark ? "#120e0d" : "#4a3626", G = c.createLinearGradient(0, -90, 0, g + 40); G.addColorStop(0, mix(wall, t.dark ? "#000000" : "#fff6dc", t.dark ? 0.35 : 0.3)); G.addColorStop(0.6, wall); G.addColorStop(1, ink(wall, 0)); c.fillStyle = G; c.fillRect(0, -200, w, h + 200);
  // the round window, and the world in it
  const cx = w * 0.655, r = Math.min(g * 0.46, w * 0.25), cy = g * 0.5; c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); c.translate(cx - r, cy - r); const v: Ctx = { ...x, w: r * 2, g: r * 1.75, h: r * 2 }; heaven({ ...v, k: new Hand(7) }, false); range(v, r * 1.9, r * 1.25, 3, 0); range(v, r * 2.1, r * 0.8, 3, 1); mist(v, r * 1.8, r * 0.3, 0.7); c.restore();
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip(); if (tavern) { bamboo(x, cx + r * 0.62, cy + r, r * 1.8); bamboo(x, cx + r * 0.82, cy + r, r * 1.4); } else k.r() < 0.5 ? blossom(x, cx + r * 0.6, cy + r, r * 1.6) : pine(x, cx + r * 0.6, cy + r, r * 1.6); c.restore();
  c.strokeStyle = wood; c.lineWidth = 6; c.beginPath(); c.arc(cx, cy, r + 2, 0, 7); c.stroke(); c.strokeStyle = ink(t.gold, 0.6); c.lineWidth = 0.8; c.beginPath(); c.arc(cx, cy, r - 1.6, 0, 7); c.stroke();
  // lamplight, a wainscot, a post
  if (t.dark) { const L = c.createRadialGradient(w * 0.9, g * 0.3, 0, w * 0.9, g * 0.3, g); L.addColorStop(0, ink(t.glow, 0.34)); L.addColorStop(1, ink(t.glow, 0)); c.fillStyle = L; c.fillRect(0, -100, w, h + 100); }
  c.fillStyle = ink(wood, t.dark ? 0.5 : 0.13); c.fillRect(0, g * 0.8, w, g * 0.3); c.fillStyle = ink(wood, 0.6); c.fillRect(0, g * 0.8, cx - r - 3, 2.4); c.fillRect(cx + r + 3, g * 0.8, w, 2.4);
  lantern(x, w * 0.95, g * 0.34, 10);
  // a table, a pot and cups (or a scroll and a brush stand)
  const ty = g * 0.99, a = w * 0.4, b = w * 0.92; c.fillStyle = wood; c.fillRect(a, ty, b - a, 5); c.fillRect(a + 16, ty + 5, 5, 30); c.fillRect(b - 21, ty + 5, 5, 30); const pot = tavern ? (t.dark ? "#5f7f80" : "#4f8792") : t.dark ? "#a89a7c" : "#f3ead2"; c.fillStyle = pot; const px = w * 0.62;
  if (tavern) { c.beginPath(); c.ellipse(px, ty - 7.5, 11, 8, 0, 0, 7); c.fill(); stroke(x, curve([px + 9, ty - 7], [px + 20, ty - 14], -0.2, 5), 3, pot, 0.5); c.strokeStyle = wood; c.lineWidth = 1.5; c.beginPath(); c.arc(px, ty - 15, 5.5, Math.PI, 0); c.stroke(); for (const p of [38, 54]) { c.beginPath(); c.arc(px + p, ty - 5, 4.6, 0, Math.PI); c.fill(); } }
  else { c.fillRect(px - 30, ty - 5, 46, 5); c.beginPath(); c.arc(px - 30, ty - 3, 4, 0, 7); c.arc(px + 16, ty - 3, 4, 0, 7); c.fill(); c.fillStyle = t.dark ? "#5f7f80" : "#4f8792"; c.fillRect(px + 38, ty - 11, 11, 11); for (let i = 0; i < 3; i++) stroke(x, [[px + 41 + i * 2.6, ty - 9], [px + 38 + i * 6, ty - 27]], 2, wood, 0.7); }
}
function cave(x: Ctx): void {
  const { c, w, h, g, t, k } = x; range(x, g * 1.05, g * 0.7, 4, 0); range(x, g * 1.1, g * 0.4, 4, 1); mist(x, g, 30, 0.8); const d = t.dark ? "#06090d" : "#26302f", mouth: [number, number][] = [], nz = wave(Math.floor(k.r() * 1e9)); for (let i = 0; i <= 40; i++) { const a = Math.PI * 1.04 + (i / 40) * Math.PI * 0.92, r = 1 + nz(i / 3) * 0.13; mouth.push([w * 0.5 + Math.cos(a) * w * 0.33 * r, g * 1.02 + Math.sin(a) * g * 0.78 * r]); }
  const G = c.createLinearGradient(0, 0, 0, g + 50); G.addColorStop(0, d); G.addColorStop(0.75, mix(d, t.near, 0.3)); G.addColorStop(1, ink(mix(d, t.near, 0.3), 0)); c.beginPath(); c.rect(0, -200, w, h + 200); mouth.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.lineTo(w * 0.86, h); c.lineTo(w * 0.14, h); c.closePath(); c.fillStyle = G; c.fill("evenodd");
  for (let i = 0; i < 46; i++) { const p = mouth[Math.floor(k.in(0, 40))], o = k.in(1.05, 1.7), X = w * 0.5 + (p[0] - w * 0.5) * o, Y = g + (p[1] - g) * o; stroke(x, curve([X, Y], [X + k.in(-14, 14), Y + k.in(8, 30)], k.in(-0.2, 0.2), 5), k.in(0.8, 2.2), ink(t.mid, k.in(0.12, 0.4))); }
  for (let i = 0; i < 7; i++) { const p = mouth[Math.floor(k.in(8, 33))]; stroke(x, [[p[0], p[1] - 4], [p[0], p[1] + k.in(8, 26)]], 5, d, 0.1); } if (t.dark) { lantern(x, w * 0.2, g * 0.72, 6); } person(x, w * 0.44, g * 1.03, 15, true);
}
function deep(x: Ctx): void {
  const { c, w, h, g, t, k } = x, a = t.dark ? "#0a2a35" : "#3f8a92", b = t.dark ? "#0b1a22" : "#a9cfc8", G = c.createLinearGradient(0, 0, 0, g + 40); G.addColorStop(0, b); G.addColorStop(0.7, a); G.addColorStop(1, ink(a, 0)); c.fillStyle = G; c.fillRect(0, -200, w, h + 200); for (let i = 0; i < 7; i++) { const p = k.in(0, w), L = c.createLinearGradient(p, 0, p - 40, g); L.addColorStop(0, ink("#ffffff", 0.24)); L.addColorStop(1, ink("#ffffff", 0)); shape(x, [[p, -120], [p + 16, -120], [p - 20, g], [p - 66, g]], L); }
  range(x, g * 1.12, g * 0.4, 5, 1, 1.6); hall(x, w * 0.5, g * 1.02, g * 0.42, 2, true); for (let i = 0; i < 8; i++) { const p = k.in(0, w); for (let j = 0; j < 3; j++) stroke(x, Array.from({ length: 12 }, (_, q): [number, number] => [p + j * 5 + Math.sin(q * 0.8 + j) * 4, g * 1.05 - q * k.in(2.4, 4.6)]), 3, ink(j ? t.leaf : "#a5523f", 0.7), 0.3); }
  for (let i = 0; i < 9; i++) { const X = k.in(20, w - 20), Y = k.in(g * 0.2, g * 0.7), s = k.in(4, 8), d = k.r() < 0.5 ? -1 : 1; c.fillStyle = ink(k.pick(["#d9603c", "#e8c37a", "#f1ead8"]), 0.85); c.beginPath(); c.ellipse(X, Y, s, s * 0.4, 0, 0, 7); c.moveTo(X - d * s * 0.8, Y); c.lineTo(X - d * s * 1.6, Y - s * 0.5); c.lineTo(X - d * s * 1.6, Y + s * 0.5); c.fill(); } for (let i = 0; i < 26; i++) { c.strokeStyle = ink("#ffffff", 0.4); c.lineWidth = 0.7; c.beginPath(); c.arc(k.in(0, w), k.in(0, g), k.in(0.8, 3), 0, 7); c.stroke(); }
}

// ---------- one picture ----------
/** Paints the place `name` on `canvas` (CSS size w × h); the subject stands on the line `g`, and below it the mist begins. The first `top` pixels hold the
 *  bars of the page: only sky (or a plain wall) goes there. */
export function paint(canvas: HTMLCanvasElement, name: string, s: Scenery, sky: Sky, weather: string, w: number, h: number, g: number, top = 0, name0 = 0): void {
  const u = Math.min(2, globalThis.devicePixelRatio || 1); canvas.width = Math.round(w * u); canvas.height = Math.round(h * u);
  const c = canvas.getContext("2d")!; c.scale(u, u); const t = TONES[sky], k = new Hand(hash(name)), x: Ctx = { c, w, h, g, t, k, n: 0, sky, u, top }, dull = ["cloudy", "drizzle", "storm", "fog", "snow"].includes(weather), snow = !!s.snow || weather === "snow";
  c.fillStyle = t.paper; c.fillRect(0, 0, w, h);
  const inside = s.main === "room" || s.main === "tavern" || s.main === "underwater"; if (!inside) { const z = new Hand(hash("sky" + name)); heaven({ ...x, k: z }, dull); /* a hand of its own: stars and clouds must not move the hills */ for (let i = 0; i < (dull ? 5 : 2); i++) cloud(x, z.in(0, w), top + (g - top) * z.in(0.02, 0.36), z.in(26, 62), dull ? 0.55 : 0.4); }
  c.translate(0, top); x.g = g -= top; h -= top;
  const earth = snow ? (t.dark ? "#8fa9b5" : "#f4f6f3") : mix(t.foot, t.near, 0.28), line = (n: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) f(i); };
  const trees = (n: number, y: number, z: number) => line(n, () => { const X = k.in(-0.02, 1.02) * w, S = z * k.in(0.7, 1.2); s.bamboo ? bamboo(x, X, y, S * 1.3) : s.pines || snow ? pine(x, X, y, S) : s.willow && k.r() < 0.6 ? willow(x, X, y, S) : s.blossom && k.r() < 0.5 ? blossom(x, X, y, S) : broad(x, X, y, S, s.red ? "#a8492f" : t.leaf); });
  const backdrop = (hi: number, st = 1.1) => { range(x, g * 0.98, g * hi, 4, 0, st, snow); mist(x, g * 0.9, g * 0.16, 0.7); range(x, g * 1.04, g * hi * 0.6, 4, 1, st, snow); mist(x, g * 1.0, g * 0.12, 0.75); };
  // half of the places are seen from the other side
  c.save(); if (!inside && s.main !== "bare" && k.r() < 0.5) { c.translate(w, 0); c.scale(-1, 1); }
  if (!landmark(x, s, earth, backdrop, snow)) switch (s.main) {
    case "peak": range(x, g * 0.95, g * 0.74, 5, 0, 1.9, snow); mist(x, g * 0.78, g * 0.2, 0.75); range(x, g * 1.02, g * 0.86, 3, 1, 1.8, snow); mist(x, g * 0.92, g * 0.15, 0.85); range(x, g * 1.12, g * 0.4, 3, 2, 1.3, snow); s.pines = true; trees(4, g * 1.02, g * 0.24); if (s.pagoda) pagoda(x, w * k.in(0.2, 0.36), g * 0.8, g * 0.3); birds(x, w * 0.42, g * 0.28, 5); break;
    case "sea": { water(x, g * 0.66, g * 0.7, true); const sd = k.r() < 0.5; mountain(x, sd ? w * 0.1 : w * 0.92, g * 0.72, g * 0.32, w * 0.24, t.mid, t.foot, 0.8, 1.2, snow); boat(x, w * k.in(0.42, 0.58), g * 0.8, 17, true); boat(x, w * k.in(0.66, 0.76), g * 0.7, 8, true); birds(x, w * 0.3, g * 0.38, 6); line(3, () => rock(x, (sd ? k.in(0.75, 1) : k.in(0, 0.25)) * w, g * 1.04, k.in(9, 20))); break; }
    case "river": case "lake": backdrop(0.58); water(x, g * 0.84, g * 0.5); if (s.main === "river") { ground(x, g * 1.06, earth, 5); } s.willow ? willow(x, w * k.in(0.08, 0.2), g * 1.08, g * 0.62) : trees(2, g * 1.08, g * 0.34); boat(x, w * k.in(0.5, 0.72), g * 0.95, 19, false); reeds(x, w * 0.9, g * 1.1, 30); reeds(x, w * 0.06, g * 1.12, 24); birds(x, w * 0.5, g * 0.3, 4); break;
    case "bridge": backdrop(0.5); water(x, g * 0.84, g * 0.5); arch(x, w * 0.5, g * 1.0, w * 0.27); willow(x, w * 0.12, g * 1.06, g * 0.6); boat(x, w * 0.83, g * 1.02, 13, false); break;
    case "gate": range(x, g * 0.8, g * 0.4, 4, 0); gate(x, g, g * 0.5, w * k.in(0.42, 0.6)); ground(x, g, earth); for (const p of [0.07, 0.93, 0.84]) broad(x, w * p, g * 1.03, g * k.in(0.3, 0.42), t.leaf); line(4, () => person(x, w * k.in(0.2, 0.8), g * k.in(1.01, 1.07), 11, k.r() < 0.4)); break;
    case "street": case "square": { range(x, g * 0.72, g * 0.36, 4, 0); if (s.pagoda) pagoda(x, w * k.in(0.62, 0.78), g * 0.86, g * 0.56); const row = (y: number, z: number, n: number) => line(n, (i) => { const X = ((i + k.in(0.3, 0.7)) / n) * w * 1.1 - w * 0.05, H = z * k.in(0.85, 1.2); house(x, X, y, H, H * k.in(0.5, 0.72), 3); roof(x, X, y - H * 0.55, H * 1.06, H * 0.42); }); row(g * 0.86, g * 0.17, 6); mist(x, g * 0.86, g * 0.08, 0.6);
      if (s.main === "street") { row(g * 1.0, g * 0.27, 4); } else { row(g * 0.96, g * 0.2, 5); } ground(x, g, mix(t.wall, t.roof, 0.24), 1); if (s.main === "square") broad(x, w * 0.5, g * 1.06, g * 0.72, t.leaf); { const L = curve([-10, g * 0.6], [w + 10, g * 0.57], 0.06, 24); c.strokeStyle = ink(t.line, 0.55); c.lineWidth = 0.7; c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke(); for (let i = 2; i < 24; i += 4) lantern(x, L[i][0], L[i][1] + 10, 4.6); } line(7, () => person(x, w * k.in(0.05, 0.95), g * k.in(1.0, 1.1), 13, k.r() < 0.3)); break; }
    case "hall": backdrop(0.5); hall(x, w * 0.5, g * 1.02, w * 0.27, 1, !!s.red); ground(x, g * 1.02, earth, 1); for (const p of [0.08, 0.17, 0.9]) s.pines ? pine(x, w * p, g * 1.05, g * k.in(0.36, 0.5)) : broad(x, w * p, g * 1.05, g * k.in(0.36, 0.5), s.red ? "#a8492f" : t.leaf); person(x, w * 0.44, g * 1.08, 13); break;
    case "palace": range(x, g * 0.8, g * 0.4, 4, 0); for (const a of [0.12, 0.88]) hall(x, w * a, g * 0.98, w * 0.15, 1, true); cloud(x, w * 0.3, g * 0.86, 50, 0.7); hall(x, w * 0.5, g * 1.02, w * 0.3, 2, true); cloud(x, w * 0.75, g * 0.95, 60, 0.7); ground(x, g * 1.02, mix(t.wall, t.paper, 0.3), 1); break;
    case "temple": range(x, g * 0.95, g * 0.66, 4, 0, 1.5, snow); mist(x, g * 0.84, g * 0.16, 0.8); range(x, g * 1.05, g * 0.5, 3, 1, 1.2, snow); mist(x, g * 0.98, g * 0.1, 0.7); if (s.pagoda !== false) pagoda(x, w * 0.76, g * 0.92, g * 0.5); hall(x, w * 0.44, g * 1.0, w * 0.2, 2, true); ground(x, g, earth, 2); for (const p of [0.05, 0.14, 0.9]) pine(x, w * p, g * 1.05, g * k.in(0.36, 0.5)); line(3, (i) => stroke(x, Array.from({ length: 14 }, (_, q): [number, number] => [w * 0.44 + i * 4 + Math.sin(q * 0.7 + i) * q * 0.5, g * 1.0 - q * 6]), 2.4, ink("#ffffff", 0.22), 0.1)); break;
    case "forest": range(x, g * 0.9, g * 0.5, 4, 0); mist(x, g * 0.75, g * 0.25, 0.8); c.globalAlpha = 0.35; trees(12, g * 0.9, g * 0.46); c.globalAlpha = 0.65; mist(x, g * 0.9, g * 0.16, 0.7); trees(9, g * 0.98, g * 0.6); c.globalAlpha = 1; mist(x, g * 1.0, g * 0.1, 0.6); ground(x, g * 1.02, earth); trees(6, g * 1.08, g * 0.8); break;
    case "bare": break;
    case "cave": cave(x); break;
    case "room": s.trade ? shop(x, s.trade) : room(x, false); break;
    case "tavern": room(x, true); break;
    case "underwater": deep(x); break;
    case "camp": backdrop(0.5); ground(x, g * 0.94, earth); line(6, (i) => { const X = ((i + k.in(0.2, 0.8)) / 6) * w, z = k.in(18, 30), Y = g * k.in(0.96, 1.04); shape(x, [[X - z, Y], [X - z * 0.8, Y - z * 0.4], [X, Y - z], [X + z * 0.8, Y - z * 0.4], [X + z, Y]], mix(t.wall, t.foot, k.in(0.1, 0.5)), ink(t.line, 0.5)); shape(x, [[X - z * 0.16, Y], [X, Y - z * 0.55], [X + z * 0.16, Y]], t.dark ? t.glow : ink(t.line, 0.7)); }); line(6, (i) => { const X = ((i + 0.5) / 6) * w + k.in(-9, 9), Y = g * k.in(0.9, 1), H = k.in(36, 56); stroke(x, [[X, Y], [X, Y - H]], 1.6, t.trunk, 0.8); shape(x, [[X, Y - H], [X + 16, Y - H + 3], [X + 13, Y - H + 8], [X + 18, Y - H + 14], [X, Y - H + 13]], i % 2 ? "#b33f2a" : mix(t.mid, t.line, 0.2)); }); break;
    case "village": backdrop(0.52); ground(x, g * 0.96, earth, 4); line(4, (i) => { const X = ((i + k.in(0.25, 0.75)) / 4) * w, z = k.in(20, 30), Y = g * k.in(0.97, 1.05); house(x, X, Y, z, z * 0.6, 2); shape(x, [[X - z * 0.95, Y - z * 0.5], [X - z * 0.45, Y - z * 1.12], [X + z * 0.45, Y - z * 1.12], [X + z * 0.95, Y - z * 0.5]], snow ? "#f3f5f2" : mix(t.foot, t.trunk, 0.35), ink(t.line, 0.4)); if (i % 2) stroke(x, Array.from({ length: 12 }, (_, q): [number, number] => [X + 6 + Math.sin(q * 0.6) * q * 0.6, Y - z * 1.1 - q * 4]), 3, ink("#ffffff", 0.3), 0.1); }); trees(4, g * 1.07, g * 0.36); c.strokeStyle = ink(t.trunk, 0.7); c.lineWidth = 1; c.beginPath(); for (let i = 0; i < w * 0.4; i += 6) { c.moveTo(i, g * 1.08); c.lineTo(i, g * 1.08 - 9); } c.moveTo(0, g * 1.08 - 6); c.lineTo(w * 0.4, g * 1.08 - 6); c.stroke(); break;
    case "desert": for (const [y, a] of [[0.72, 0.5], [0.86, 0.75], [1, 1]]) { const nz = wave(Math.floor(k.r() * 1e9)), p: [number, number][] = [[0, h]]; for (let i = 0; i <= w; i += 6) p.push([i, g * y - Math.abs(nz(i / 90)) * g * 0.24]); p.push([w, h]); const G = c.createLinearGradient(0, g * (y - 0.24), 0, g * (y + 0.2)); G.addColorStop(0, ink(t.dark ? t.mid : "#d9a860", a)); G.addColorStop(1, ink(t.dark ? t.foot : "#ecd3a0", 0)); shape(x, p, G); c.beginPath(); p.slice(1, -1).forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); c.strokeStyle = ink(t.gold, 0.6); c.lineWidth = 0.8; c.stroke(); } line(5, (i) => person(x, w * (0.3 + i * 0.075), g * (0.98 - i * 0.008), 13, true)); birds(x, w * 0.6, g * 0.3, 3); break;
    case "garden": range(x, g * 0.85, g * 0.34, 4, 0); mist(x, g * 0.84, g * 0.14, 0.8); c.fillStyle = mix(t.wall, "#ffffff", t.dark ? 0 : 0.3); c.fillRect(0, g * 0.6, w, g * 0.44); c.fillStyle = t.roof; for (let i = -6; i < w; i += 10) { c.beginPath(); c.arc(i + 5, g * 0.6, 5.4, Math.PI, 0); c.fill(); } c.fillRect(0, g * 0.6 - 1, w, 4); c.save(); c.beginPath(); c.arc(w * 0.5, g * 0.85, g * 0.19, 0, 7); c.clip(); c.fillStyle = t.sky[1]; c.fillRect(0, 0, w, h); range(x, g * 1.05, g * 0.3, 5, 1); c.restore(); c.strokeStyle = t.roof; c.lineWidth = 3; c.beginPath(); c.arc(w * 0.5, g * 0.85, g * 0.19, 0, 7); c.stroke(); water(x, g * 1.02, g * 0.4); line(4, () => rock(x, k.in(0.04, 0.96) * w, g * 1.08, k.in(12, 26))); blossom(x, w * 0.18, g * 1.08, g * 0.74); willow(x, w * 0.86, g * 1.06, g * 0.7); break;
    case "fire": { const old = { ...t }; x.t = { ...t, far: "#c9714a", mid: "#b8452a", near: "#7d2a1d", foot: "#e39a4e" }; range(x, g * 0.95, g * 0.7, 4, 0, 1.6); range(x, g * 1.06, g * 0.7, 4, 1, 1.5); line(22, () => { const X = k.in(0, w), Y = g * k.in(0.7, 1.05), H = k.in(14, 40); for (const [q, col] of [[1, "#d9471f"], [0.6, "#f4a33c"], [0.3, "#fff0b8"]] as [number, string][]) stroke(x, Array.from({ length: 8 }, (_, i): [number, number] => [X + Math.sin(i * 0.9 + X) * i * 0.7, Y - (H * q * i) / 7]), 9 * q, ink(col, 0.75), 0.25); }); x.t = old; break; }
    case "graves": backdrop(0.44); ground(x, g * 0.96, earth, 5); line(7, (i) => { const X = ((i + k.in(0.2, 0.8)) / 7) * w, z = k.in(9, 15), Y = g * k.in(0.99, 1.07); c.fillStyle = mix(t.foot, t.leaf, 0.4); c.beginPath(); c.ellipse(X + z, Y, z * 1.5, z * 0.8, 0, Math.PI, 0); c.fill(); c.fillStyle = mix(t.wall, t.roof, 0.35); c.beginPath(); c.moveTo(X - z * 0.4, Y); c.lineTo(X - z * 0.4, Y - z * 1.5); c.arc(X, Y - z * 1.5, z * 0.4, Math.PI, 0); c.lineTo(X + z * 0.4, Y); c.fill(); }); s.pines = true; trees(3, g * 1.05, g * 0.5); birds(x, w * 0.3, g * 0.3, 5); break;
    case "cloud": range(x, g * 0.9, g * 0.5, 3, 0, 2, false); line(9, () => cloud(x, k.in(0, w), g * k.in(0.5, 1), k.in(50, 90), 0.7)); hall(x, w * 0.5, g * 0.84, w * 0.2, 2, true); line(8, () => cloud(x, k.in(0, w), g * k.in(0.86, 1.05), k.in(50, 100), 0.85)); birds(x, w * 0.2, g * 0.3, 4); break;
    case "terrace": range(x, g * 0.95, g * 0.6, 4, 0, 1.6, snow); mist(x, g * 0.84, g * 0.2, 0.85); range(x, g * 1.05, g * 0.4, 4, 1, 1.3, snow); mist(x, g * 0.98, g * 0.12, 0.8); shape(x, [[w * 0.12, g * 1.12], [w * 0.2, g * 0.98], [w * 0.8, g * 0.98], [w * 0.88, g * 1.12]], mix(t.wall, t.roof, 0.24), ink(t.line, 0.4)); roof(x, w * 0.5, g * 0.7, g * 0.36, g * 0.2); c.fillStyle = "#8c3a2a"; for (const p of [-0.19, -0.07, 0.07, 0.19]) c.fillRect(w * 0.5 + p * g - 1.4, g * 0.7, 2.8, g * 0.29); person(x, w * 0.5, g * 1.0, 15); s.pines = true; trees(2, g * 1.05, g * 0.5); break;
    case "road": backdrop(0.56); ground(x, g * 0.95, earth, 4); path(x, w * 0.42, g * 1.35, w * k.in(0.55, 0.7), g * 0.95, 30); trees(5, g * 1.03, g * 0.4); line(3, (i) => person(x, w * (0.5 + i * 0.05), g * (1.05 - i * 0.02), 12, i !== 1)); birds(x, w * 0.35, g * 0.3, 4); break;
    default: backdrop(0.62); ground(x, g * 0.98, earth, 4); trees(6, g * 1.04, g * 0.36); line(3, () => rock(x, k.in(0, 1) * w, g * 1.05, k.in(6, 13))); birds(x, w * 0.35, g * 0.3, 5);
  }
  c.restore();
  // a breath of mist behind the place's name
  if (name0) { const N = c.createRadialGradient(0, 0, 0, 0, 0, 1); N.addColorStop(0, ink(mix(t.paper, t.sky[1], 0.5), 0.72)); N.addColorStop(0.55, ink(mix(t.paper, t.sky[1], 0.5), 0.45)); N.addColorStop(1, ink(mix(t.paper, t.sky[1], 0.5), 0)); c.save(); c.translate(w * 0.2, name0 - top); c.scale(w * 0.42, 58); c.fillStyle = N; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }
  // the weave of the silk
  const q = 64, silk = document.createElement("canvas"); silk.width = silk.height = q; const d = silk.getContext("2d")!, im = d.createImageData(q, q); for (let i = 0; i < q * q; i++) { const v = k.r() * 26 + ((i % q) % 2) * 6 + (Math.floor(i / q) % 2) * 6; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = t.dark ? 255 : 60; im.data[i * 4 + 3] = v * (t.dark ? 0.35 : 0.55); } d.putImageData(im, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = c.createPattern(silk, "repeat")!; c.fillRect(0, 0, canvas.width, canvas.height); c.restore();
  // the mist the words stand in
  const M = c.createLinearGradient(0, g * 0.96, 0, Math.min(h, g * 1.3)); M.addColorStop(0, ink(t.paper, 0)); M.addColorStop(0.55, ink(t.paper, 0.86)); M.addColorStop(1, t.paper); c.fillStyle = M; c.fillRect(0, g * 0.96, w, h);
  if (weather === "fog") { mist(x, g * 0.6, g * 0.3, 0.75); mist(x, g * 0.85, g * 0.25, 0.8); }
}

/** What a place is made of, read off its own (Chinese) name and words and the ground it stands on. */
export function sceneryOf(name: string, desc: string, place: string, kind: string): Scenery {
  const all = name + desc, n = (r: RegExp) => r.test(name), a = (r: RegExp) => r.test(all), s: Scenery = { main: "hills" };
  if (a(/雪|冰/)) s.snow = true; if (a(/松|柏/)) s.pines = true; if (a(/竹/)) s.bamboo = true; if (a(/柳|堤/)) s.willow = true; if (a(/塔/)) s.pagoda = true; if (a(/桃花|梅花|杏花|梨花|花樹|海棠/)) s.blossom = true; if (a(/楓|紅葉/)) s.red = true;
  if (n(/鐵匠|兵器|鑄劍|冶|鍘/)) s.trade = "forge"; else if (n(/藥|丹房|丹舖|醫/)) s.trade = "herbs"; else if (n(/錢莊|當舖|當鋪|兌換|舖|鋪|商店/)) s.trade = "counter"; else if (n(/書|藏經|齋|號舍/)) s.trade = "books"; else if (n(/牢|獄/)) s.trade = "bars"; else if (n(/廚|膳/)) s.trade = "kitchen"; else if (n(/繡房|臥|閨|寢|廂|河房|值房/)) s.trade = "bed";
  const m = ((): Subject => {
    if (n(/南天門|一天門|二天門|三天門/)) return "heavengate"; if (n(/凌雲渡/)) return "bottomless"; if (n(/五行山/)) return "fingers"; if (n(/鬼門關|奈何/)) return "ghostgate"; if (n(/瀑布|水簾/)) return "falls"; if (n(/釣台|釣臺/)) return "angler"; if (n(/雷音寺/)) return "radiance"; if (n(/楓橋/)) return "maple";
    if (n(/蟠桃園|桃園|桃林|瑤池/)) return "peach"; if (n(/封神臺|鹿臺|七星壇|鳳臺|金臺|八卦臺/)) return "altar"; if (n(/草地|草坡/)) return "hills"; if (n(/藏經/)) return "room"; if (n(/牢/)) return "room";
    if (n(/龍宮|水府|水晶宮|海底|水底/)) return "underwater"; if (n(/火焰|火雲|熔|炎/)) return "fire"; if (n(/洞庭/)) return /村|莊|鎮/.test(name) ? "village" : "lake"; if (n(/月洞門/)) return "garden"; if (n(/台山|臺山/)) return "peak"; if (n(/洞|窟|穴|地宮|墓道|密室|地牢/) || kind === "cave") return "cave";
    if (n(/天宮|南天門|靈霄|雲|仙界|瑤池|天界/) && !n(/莊|鎮|村|棧|樓|寺|觀|山|峰/)) return "cloud";
    if (n(/酒|茶|客店|客棧|飯|食|肆|棧$/)) return "tavern"; if (n(/房|室|鋪|舖|店|油坊|繡坊|錢莊|書齋|齋|內院|後堂|廚|帳中|閨|廂|屋裡|牢|艙|窯/)) return "room";
    if (n(/墳|墓|塚|古陵|皇陵|義莊|亂葬/)) return "graves"; if (n(/寺|廟|觀|庵|祠|殿|禪|道場|神壇|壇|佛/)) return n(/殿/) && a(/皇|帝|王|朝|宮/) ? "palace" : "temple"; if (n(/宮|皇|朝堂|金鑾|御/)) return "palace";
    if (n(/橋/)) return "bridge"; if (n(/營|寨|帳|陣|校場|戰場|轅門/)) return "camp"; if (n(/城門|城牆|城樓|關|門$|東門|西門|南門|北門/) || kind === "gate") return "gate"; if (n(/渡口|碼頭|渡$|津$|跳板|棧橋|的船|船$/)) return "ferry";
    if (n(/街|市|巷|集|坊|瓦|石板路/)) return "street"; if (n(/廣場/)) return "square"; if (n(/花園|園|亭|池|圃|苑/)) return n(/亭/) ? "terrace" : "garden"; if (n(/臺|台|樓|閣|頂|崖/) && !n(/村|鎮/)) return n(/樓|閣/) ? "tower" : "terrace";
    if (n(/海|島|洋|礁/)) return "sea"; if (n(/湖|澤|泊|潭|蕩|塘/)) return "lake"; if (n(/河|江|溪|水|渡|灘|岸|津|浦|磯|港|碼頭|船|舟/)) return "river";
    if (n(/沙漠|大漠|戈壁|熱沙|沙丘/)) return "desert"; if (n(/竹|林|森/)) return "forest"; if (n(/峰|嶺|山|崗|岡|坡|谷|石壁|峽|岩|亂石/)) return "peak"; if (n(/堂|廳|府|衙|宅|莊院|正廳|大廳|武館|館/)) return "hall"; if (n(/村|莊|家|寨|田|場|戶|集|鎮/)) return "village"; if (n(/道|路|徑|驛/)) return "road"; if (n(/城外|城郊|郊|野|草/)) return "hills";
    const by: Record<string, Subject> = { mountain: "peak", water: "river", town: "street", hall: "hall", temple: "temple", shop: "room", forest: "forest", square: "square", street: "street", lane: "street", road: "road", outskirts: "road", pass: "peak", woodpath: "forest", riverroad: "river", bridge: "bridge", field: "hills" };
    if (/海/.test(desc)) return "sea"; if (/江|河/.test(desc) && kind === "field") return "river"; return by[kind] ?? "hills"; })();
  s.main = m; if (m === "peak" && /寺|塔/.test(all)) s.pagoda = true; if ((m === "street" || m === "square") && /京|州|安|府|城/.test(place)) s.pagoda = true; if (m === "river" && !s.pines) s.willow = true; if (m === "hall") s.red = /府|衙|王/.test(all); return s;
}
