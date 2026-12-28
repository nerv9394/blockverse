// Ink as it falls: blots, flung ink and dry sweeps of the brush, made once and dyed in the colour of a side (arena.ts). Nothing here has an outline (owner 2026-12-26: 「水墨人在打，不會要太有線條」, 「有時會打出水墨」).
import { INK } from "./ink.js";
const mix = (a: number, b: number, t: number) => a + (b - a) * t, ease = (t: number) => t * t * (3 - 2 * t), clamp = (t: number) => Math.max(0, Math.min(1, t));
const rnd = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x: number, y: number, seed: number): number => { const a = Math.floor(x), b = Math.floor(y), p = ease(x - a), q = ease(y - b), f = (i: number, j: number) => rnd(a + i + seed * 17, b + j + seed * 7); return mix(mix(f(0, 0), f(1, 0), p), mix(f(0, 1), f(1, 1), p), q); };
const cloudy = (x: number, y: number, s: number) => 0.55 * noise(x, y, s) + 0.3 * noise(x * 2.1, y * 2.1, s + 3) + 0.15 * noise(x * 4.3, y * 4.3, s + 5);
function plate(n: number, cover: (x: number, y: number) => number): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d")!, d = g.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d.data[(j * n + i) * 4 + 3] = 255 * clamp(cover((i / n) * 2 - 1, (j / n) * 2 - 1)); g.putImageData(d, 0, 0); return c;
}
export type Kind = "wet" | "soft" | "fling" | "sweep" | "spray" | "tone" | "blot" | "splash" | Daub;
export type Daub = "dab" | "fish" | "fox" | "horn" | "leaf" | "shag" | "old";
/** wet: a drop that has run, dark at its rim. soft: ink going off in water. fling: thrown to the right, with drops. sweep: a bent stroke of a wide dry brush, its belly to the right. */
const MAKE: Record<Kind, (seed: number) => HTMLCanvasElement> = {
  wet: (s) => plate(112, (x, y) => { const r = Math.hypot(x, y) / (0.7 + 0.3 * cloudy(x * 1.7 + 4, y * 1.7 + 4, s)), e = ease(clamp((0.98 - r) / 0.16)), rim = Math.exp(-(((r - 0.82) / 0.11) ** 2)); return e * (0.68 + 0.2 * rim + 0.36 * (cloudy(x * 2.4, y * 2.4, s + 9) - 0.4)); }),
  // ink dashed on the paper: drops large and small along a bow, each as it fell, the larger with a tail; no rays
  spray: (s) => {
    const c = document.createElement("canvas"); c.width = c.height = 320; const g = c.getContext("2d")!; g.translate(160, 160); g.fillStyle = "#000"; let k = s * 53; const r = () => rnd(k++, s + 11);
    for (let i = 0; i < 74; i++) { const u = r(), a = 2.1 + (u - 0.5) * 2.3 + (r() - 0.5) * 0.25, d = 74 + 60 * r() ** 0.8 + 16 * Math.sin(u * 5), z = 0.8 + 7.5 * r() ** 4.2, x = Math.cos(a) * d, y = Math.sin(a) * d, turn = a + 1.35 + (r() - 0.5) * 0.7, long = z > 3 ? 1.1 + r() * 1.5 : 1 + r() * 0.8; g.save(); g.translate(x, y); g.rotate(turn); g.globalAlpha = 0.72 + 0.28 * r(); g.beginPath(); for (let q = 0; q <= 14; q++) { const v = (q / 14) * 6.2832, w = z * (0.86 + 0.28 * r()); const X = Math.cos(v) * w * long, Y = Math.sin(v) * w * (Math.cos(v) > 0 ? 1 : 0.62); if (q) g.lineTo(X, Y); else g.moveTo(X, Y); } g.closePath(); g.fill(); g.restore(); } return c;
  },
  // a wash that covers everything: clouds of ink, and the hairs of the brush going one way. What is worn is filled with it (`washed`)
  tone: (s) => plate(256, (x, y) => clamp(0.36 + 0.62 * cloudy(x * 2.2 + 5, y * 2.2 + 2, s) + 0.3 * (noise(x * 3 + y * 1.2, (y - x * 0.35) * 26, s + 3) - 0.5) + 0.16 * y)),
  soft: (s) => plate(96, (x, y) => { const r = Math.hypot(x, y) / (0.55 + 0.45 * cloudy(x * 2 + 4, y * 2 + 4, s)); return ease(clamp((1 - r) / 0.75)) * (0.35 + 0.75 * cloudy(x * 3, y * 3, s + 2)); }),
  fling: (s) => {
    const c = document.createElement("canvas"); c.width = c.height = 320; const g = c.getContext("2d")!; g.translate(120, 160); g.fillStyle = "#000"; let k = s * 31; const r = () => rnd(k++, s + 2);
    for (let i = 0; i < 44; i++) { const a = (r() + r() + r() - 1.5) * 1.15, l = (24 + 150 * r() ** 1.6) * (1 - Math.abs(a) * 0.35), w = 1 + 8 * r() ** 2.2, x = Math.cos(a), y = Math.sin(a), f = l * (0.25 + 0.6 * r()); g.globalAlpha = 0.45 + 0.55 * r(); g.beginPath(); g.moveTo(x * f, y * f); g.quadraticCurveTo(x * l - y * w * 0.9, y * l + x * w * 0.9, x * (l + w), y * (l + w)); g.quadraticCurveTo(x * l + y * w * 0.9, y * l - x * w * 0.9, x * f, y * f); g.fill(); g.beginPath(); g.arc(x * l, y * l, w * 0.85, 0, 7); g.fill(); }
    g.globalAlpha = 0.95; g.drawImage(MAKE.wet(s + 40), -46, -44, 100, 88); g.globalAlpha = 0.5; g.drawImage(MAKE.soft(s + 50), -70, -66, 170, 132); return c;
  },
  // he himself: the brush set down full, turned, and drawn away behind him in one go (owner 2026-12-28, with a dot of a brush and a bent dry stroke: 「小人可以似呢個，同上面一排最後的混之」; the manner, not the shape).
  // What his people have (ears, a brush, a fish's tail, horns) is pulled out of the same ink in the same go and never set on him (owner: 「不是裝組件咁合上去」), and a pull ends dry, its hairs parting (he circled that one: 「一般收尾，我比較中意呢種」)
  dab: (s) => daub(s, "dab"), fish: (s) => daub(s, "fish"), fox: (s) => daub(s, "fox"), horn: (s) => daub(s, "horn"), leaf: (s) => daub(s, "leaf"), shag: (s) => daub(s, "shag"), old: (s) => daub(s, "old"),
  // 羽民: no feathers but ink dashed backwards from his back (「翼可以係向後潑墨」): long throws that fan out, thin and gather again, and what flew off them. Its root is in the middle, on the right
  splash: (s) => { let k = s * 71; const r = () => rnd(k++, s + 31), L: Pull[] = [], D: [number, number, number, number, number][] = []; for (let i = 0; i < 15; i++) { const u = i / 14, a = 2.02 + u * 1.5 + (r() - 0.5) * 0.16, l = (0.75 + 0.95 * r() ** 0.8) * (0.72 + 0.42 * Math.sin(Math.PI * Math.min(1, u * 0.8 + 0.22))), z = 0.05 + 0.1 * r() ** 1.5, bend = 0.1 + 0.16 * r(), x = 0.75 + Math.cos(a) * l, y = 0.3 - Math.sin(a) * l; L.push(pull([0.8, 0.3], [0.75 + Math.cos(a) * l * 0.55 - bend * 0.4, 0.3 - Math.sin(a) * l * 0.55 - bend], [x, y], (t) => z * (2.1 * (1 - t) ** 1.6 + 0.16 + 0.75 * clamp((t - 0.88) / 0.12) * r()), 0.8));
      for (let q = 0; q < 5; q++) { const d = 0.05 + 0.5 * r() ** 1.4, b = a + (r() - 0.5) * 0.24; D.push([x + Math.cos(b) * d, y - Math.sin(b) * d, z * (0.12 + 0.5 * r() ** 2.2), b, 1 + 1.4 * r()]); } }
    return plate(320, (px, py) => { const x = (px - 0.66) * 1.42 + 0.75, y = (py - 0.3) * 1.42 + 0.3; let e = inked(L, x, y, s); e = Math.max(e, 0.94 * ease(clamp((0.36 + 0.09 * noise(x * 9, y * 9, s) - Math.hypot((x - 0.72) * 0.8, y - 0.2)) / 0.05))); for (const [a, b, z, t, f] of D) { const X = x - a, Y = y - b, far = z * f + 0.02; if (X > far || X < -far || Y > far || Y < -far) continue; const U = (X * Math.cos(t) - Y * Math.sin(t)) / f, V = X * Math.sin(t) + Y * Math.cos(t); e = Math.max(e, ease(clamp((z - Math.hypot(U, V)) / 0.014 + 0.35))); } return e * (0.72 + 0.4 * cloudy(x * 2.6, y * 2.6, s)); }); },
  // a drop that has struck the paper (owner 2026-12-28, with a sheet of ink blots from a picture library, for the manner only: every one here is grown from its number, none is traced). It lies heaviest at the middle and
  // was going to the right: arms run out of it, thin, and gather to a bead at the end; some beads break off; a dust of small ones round it. Three tempers: one that bursts all round, one flung, one that has run together
  blot: (s) => {
    const c = document.createElement("canvas"); c.width = c.height = 320; const g = c.getContext("2d")!; g.translate(160, 160); g.fillStyle = "#000"; let k = s * 97; const r = () => rnd(k++, s + 23), temper = s % 3;
    const bead = (x: number, y: number, z: number, turn: number, long: number): void => { g.save(); g.translate(x, y); g.rotate(turn); g.beginPath(); const u = 0.75 + 0.35 * r(); g.moveTo(z * long, 0); g.bezierCurveTo(z * long, z * u, -z * 0.2, z, -z * (0.6 + long * 0.45), 0); g.bezierCurveTo(-z * 0.2, -z * 0.9, z * long, -z, z * long, 0); g.fill(); g.restore(); };
    const w = Array.from({ length: 5 }, (_, i) => [i + 2, r() * 6.283, (0.16 - 0.022 * i) * (temper === 2 ? 1.5 : 0.8) * (0.5 + r())] as const), size = temper === 1 ? 40 : temper === 2 ? 50 : 45, rim = (a: number): number => size * (1 + w.reduce((v, [n, p, m]) => v + m * Math.sin(a * n + p), 0) + 0.035 * Math.sin(a * 23 + s) * r()) * (1 + 0.12 * Math.cos(a));
    g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, q = i === 90 ? rim(0) : rim(a); if (i) g.lineTo(Math.cos(a) * q, Math.sin(a) * q); else g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill();
    const arms = temper === 0 ? 11 : temper === 1 ? 19 : 6; for (let i = 0; i < arms; i++) { let a = (i + 0.75 * (r() - 0.5)) / arms * 6.283; if (temper === 1) a = Math.sin(a) * 1.25 + (r() - 0.5) * 0.4; const on = 0.65 + 0.35 * Math.cos(a), base = rim(a) * 0.84, l = base + (14 + 84 * r() ** 1.5) * on * (temper === 2 ? 0.7 : 1), b = (temper === 1 ? 3 : 5.5) + 6 * r(), z = 1.4 + (temper === 1 ? 3.4 : 6) * r() ** 1.6, bend = (r() - 0.5) * 0.16, C = Math.cos(a), S = Math.sin(a), X = Math.cos(a + bend) * l, Y = Math.sin(a + bend) * l, thin = z * (0.25 + 0.3 * r()), M = base + (l - base) * 0.42;
      g.beginPath(); g.moveTo(C * base - S * b, S * base + C * b); g.quadraticCurveTo(C * M - S * thin, S * M + C * thin, X - S * thin, Y + C * thin); g.lineTo(X + S * thin, Y - C * thin); g.quadraticCurveTo(C * M + S * thin, S * M - C * thin, C * base + S * b, S * base - C * b); g.closePath(); g.fill(); bead(X, Y, z, a + bend, 1 + 0.9 * r()); if (r() < 0.55) bead(Math.cos(a + bend) * (l + z * 3 + 14 * r()), Math.sin(a + bend) * (l + z * 3 + 14 * r()), z * (0.3 + 0.45 * r()), a + bend, 1 + r()); }
    for (let i = 0; i < 46; i++) { const a = temper === 1 ? (r() + r() - 1) * 1.9 : r() * 6.283, d = size * 1.25 + 88 * r() ** 1.3 * (0.72 + 0.28 * Math.cos(a)); bead(Math.cos(a) * d, Math.sin(a) * d, 0.5 + 3.4 * r() ** 3.2, a, 1 + 0.8 * r()); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-out"; g.globalAlpha = 0.42; g.drawImage(plate(160, (x, y) => ease(clamp((0.62 - Math.hypot(x, y)) / 0.4)) * clamp(1.5 * cloudy(x * 2.6 + 3, y * 2.6 + 8, s + 4) - 0.42)), 0, 0, 320, 320); return c; // (wet ink, and not cut out of black card)
  },
  sweep: (s) => plate(256, (x, y) => { const X = x + 0.55, r = Math.hypot(X, y * 1.02), a = Math.atan2(y, X), along = clamp((a + 1.15) / 2.3), belly = Math.sin(Math.PI * along) ** 0.7, in0 = 1.2 - 0.5 * belly, u = (r - in0) / (1.22 - in0 + 0.001); if (Math.abs(a) > 1.15 || u < 0 || u > 1) return 0; const hair = noise(r * 46, a * 1.2, s), dry = 0.18 + 0.75 * along; return ease(clamp((hair - dry * 0.62) / 0.2)) * ease(clamp(u / 0.14)) * ease(clamp((1 - u) / 0.1)) * (0.5 + 0.5 * noise(x * 4, y * 4, s + 1)); }),
};
/** One pull of the brush: where it went and how wide it was there; `dry`, whether its hairs parted; `pale`, how thin its ink. */
interface Pull { p: (readonly [number, number, number])[]; dry: number; pale: number; box: [number, number, number, number] }
type At = readonly [number, number];
function pull(a: At, b: At, d: At, w: (t: number) => number, dry = 0, pale = 1): Pull {
  const p = Array.from({ length: 49 }, (_, i) => { const t = i / 48, k = 1 - t; return [k * k * a[0] + 2 * k * t * b[0] + t * t * d[0], k * k * a[1] + 2 * k * t * b[1] + t * t * d[1], w(t)] as const; }), m = Math.max(...p.map((q) => q[2])) + 0.05;
  return { p, dry, pale, box: [Math.min(...p.map((q) => q[0])) - m, Math.min(...p.map((q) => q[1])) - m, Math.max(...p.map((q) => q[0])) + m, Math.max(...p.map((q) => q[1])) + m] };
}
/** How much ink of these pulls lies here. Each point of a pull is a round dot as wide as the brush was. */
function inked(L: Pull[], x: number, y: number, s: number): number {
  let e = 0; for (const [n, l] of L.entries()) { if (x < l.box[0] || y < l.box[1] || x > l.box[2] || y > l.box[3]) continue; const M = l.p.length - 1; let best = -9, at = 0; for (let i = 0; i <= M; i++) { const q = l.p[i]!, dx = x - q[0], dy = y - q[1], d = q[2] - Math.sqrt(dx * dx + dy * dy); if (d > best) { best = d; at = i; } } if (best < -0.03) continue;
    let v = ease(clamp((best + 0.016 * (noise(x * 26, y * 26, s + n) - 0.5)) / 0.02 + 0.4)); if (l.dry) { const t = at / M, o = l.p[Math.min(M, at + 1)]!, q = l.p[Math.max(0, at - 1)]!, a = Math.atan2(o[1] - q[1], o[0] - q[0]), u = (-(x - l.p[at]![0]) * Math.sin(a) + (y - l.p[at]![1]) * Math.cos(a)) / l.p[at]![2], late = clamp((t - 0.38) / 0.62), hair = noise(u * 9 + 30 + n * 7, t * 1.1 * M / 48, s + 5) * 0.55 + noise(u * 21 + 9 + n * 5, t * 1.7 * M / 48, s + 6) * 0.45; v *= ease(clamp((hair - 0.8 * l.dry * late ** 1.2 + 0.16 - 0.1 * u) / 0.2)); if (at === M) v *= ease(clamp(1 - ((x - l.p[M]![0]) * Math.cos(a) + (y - l.p[M]![1]) * Math.sin(a)) / 0.05)); } // (dry: its hairs part towards the end, and each lets go at its own place)
    e = Math.max(e, v * l.pale); }
  return e;
}
/** How much wider than the head's own square a daub is, for what is drawn out of it. */
export const DAUB = 1.6;
/** The head about (0.1, -0.32), half as wide as his square; the pull goes round under it to the lower left. */
function daub(s: number, form: Daub): HTMLCanvasElement {
  const v = rnd(s, 7) - 0.5, L: Pull[] = [], end = (t: number): number => 0.27 - 0.13 * t ** 1.3;
  if (form === "fish") L.push(pull([0.36, -0.16], [0.62, 0.62], [-0.72, 0.6], (t) => 0.27 - 0.17 * t), pull([-0.68, 0.6], [-1.06, 0.56], [-1.2, 0.06], (t) => 0.09 + 0.1 * t, 0.9), pull([-0.68, 0.6], [-1.04, 0.54], [-1.42, 0.74], (t) => 0.09 + 0.06 * t, 0.9));
  else L.push(pull([0.36, -0.16], [0.62, 0.36 + 0.06 * v], [-0.94, 0.58 + 0.06 * v], end, 1));
  if (form === "fox") L.push(pull([0.1, 0.36], [-1.5, 0.72], [-1.16, -0.42], (t) => 0.1 + 0.17 * Math.sin(Math.PI * Math.min(1, t * 0.88)) ** 0.8, 0.62), pull([-0.24, -0.56], [-0.3, -0.8], [-0.34, -1.0], (t) => 0.15 - 0.105 * t), pull([0.36, -0.62], [0.42, -0.84], [0.46, -1.02], (t) => 0.14 - 0.1 * t));
  if (form === "horn") L.push(pull([-0.2, -0.62], [-0.74, -0.72], [-0.6, -1.2], (t) => 0.1 - 0.06 * t), pull([0.4, -0.64], [0.92, -0.76], [0.78, -1.22], (t) => 0.095 - 0.055 * t));
  if (form === "leaf") for (const [x, a] of [[0.0, -0.34], [0.1, 0.02], [0.2, 0.4]] as const) L.push(pull([x, -0.72], [x + a * 0.2, -1.0], [x + a, -1.24 + Math.abs(a) * 0.3], (t) => 0.03 + 0.055 * Math.sin(Math.PI * Math.min(1, t * 0.86))));
  if (form === "shag") for (let i = 0; i < 9; i++) { const a = 2.0 + i * 0.27; L.push(pull([0.1 + Math.cos(a) * 0.38, -0.32 - Math.sin(a) * 0.38], [0.1 + Math.cos(a) * 0.62, -0.32 - Math.sin(a) * 0.6], [0.02 + Math.cos(a) * 0.78, -0.14 - Math.sin(a) * 0.62], (t) => 0.066 - 0.03 * t, 0.7)); }
  if (form === "old") for (let i = 0; i < 4; i++) L.push(pull([-0.1, -0.7 + i * 0.12], [-0.8, -0.86 + i * 0.2], [-1.34 + i * 0.1, 0.02 + i * 0.16], (t) => 0.075 - 0.03 * t, 0.7, 0.36));
  return plate(400, (px, py) => {
    const x = px * DAUB, y = py * DAUB, X = x - 0.1, Y = y + 0.32, a = Math.atan2(Y, X), far = Math.hypot(X, Y * 1.03), tooth = 0.022 * (noise(a * 15 + 40, 3, s) - 0.5) + 0.012 * (noise(x * 34, y * 34, s + 1) - 0.5), lump = 0.03 * Math.sin(a * 2 + s) + 0.022 * Math.sin(a * 3 + s * 2.1), e = Math.max(ease(clamp((0.485 + lump + tooth - far) / 0.022)), inked(L, x, y, s)); if (e <= 0) return 0;
    const wet = cloudy(x * 2.3 + 2, y * 2.3 + 6, s + 2), light = Math.exp(-(((X + 0.12) / 0.17) ** 2) - (((Y + 0.17) / 0.12) ** 2)), tip = form === "fox" ? 0.72 * ease(clamp((0.34 - Math.hypot(x + 1.18, y + 0.42)) / 0.24)) : 0; return e * clamp(0.99 - 0.26 * clamp((wet - 0.5) / 0.3) - 0.3 * light - tip); // (nearly solid: settled ink, and where the light lies on it still wet)
  });
}
const COUNT: Record<Kind, number> = { wet: 6, soft: 5, fling: 5, sweep: 3, spray: 6, tone: 4, blot: 12, splash: 3, dab: 2, fish: 2, fox: 2, horn: 2, leaf: 2, shag: 2, old: 2 }, plates = new Map<string, HTMLCanvasElement>(), dyed = new Map<string, HTMLCanvasElement>();
/** One of them in a colour. */
export function drop(kind: Kind, k: number, hue: string): HTMLCanvasElement {
  const i = Math.abs(Math.floor(k)) % COUNT[kind], key = kind + i, had = dyed.get(key + hue); if (had) return had;
  let m = plates.get(key); if (!m) plates.set(key, (m = MAKE[kind](i + 1))); const c = document.createElement("canvas"); c.width = m.width; c.height = m.height; const g = c.getContext("2d")!; g.drawImage(m, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = hue; g.fillRect(0, 0, c.width, c.height); if (dyed.size > 240) dyed.clear(); dyed.set(key + hue, c); return c;
}
/** Laid on the page, `r` half its width, turned by `a`. */
export function lay(c: CanvasRenderingContext2D, kind: Kind, k: number, hue: string, x: number, y: number, r: number, a: number, alpha: number, flat = 1): void {
  if (alpha <= 0.01) return; const d = drop(kind, k, hue); c.save(); c.globalAlpha = Math.min(1, alpha); c.translate(x, y); c.rotate(a); if (kind === "fling") c.drawImage(d, -r * 0.75, -r, r * 2, r * 2 * flat); else c.drawImage(d, -r, -r * flat, r * 2, r * 2 * flat); c.restore();
}
/** What a famous weapon has in it, as one word in wild grass script (tools/ink/words.py: a calligrapher's hand, not a program's). Fetched when first wanted; till then there is nothing. */
const words = new Map<string, HTMLImageElement>();
export function word(c: CanvasRenderingContext2D, what: string, hue: string, x: number, y: number, r: number, alpha: number, turn = 0): void {
  let m = words.get(what); if (!m) { words.set(what, (m = new Image())); m.src = `ink/s-${what}.webp?v=${INK}`; } if (!m.complete || !m.naturalWidth || alpha <= 0.01) return; const key = `${what}|${hue}`; let d = dyed.get(key);
  if (!d) { d = document.createElement("canvas"); d.width = d.height = m.naturalWidth; const g = d.getContext("2d")!; g.drawImage(m, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = hue; g.fillRect(0, 0, d.width, d.height); dyed.set(key, d); }
  c.save(); c.globalAlpha = Math.min(1, alpha); c.translate(x, y); c.rotate(turn); c.drawImage(d, -r, -r, r * 2, r * 2); c.restore();
}
/** The path just laid, filled as a brush would: a wash of clouds and hairs, darker where the ink ran to the rim. `cx, cy, r`: a square that holds it. */
export function washed(c: CanvasRenderingContext2D, k: number, hue: string, cx: number, cy: number, r: number, alpha = 1, rim = 0.09, edge = hue): void {
  c.save(); c.globalAlpha = 0.3 * alpha; c.fillStyle = hue; c.fill(); c.clip(); c.globalAlpha = alpha; c.drawImage(drop("tone", k, hue), cx - r, cy - r, r * 2, r * 2); if (rim) { c.strokeStyle = edge; c.lineJoin = "round"; for (const [w, a] of [[4.4, 0.13], [3, 0.14], [1.7, 0.17], [0.8, 0.18]] as const) { c.globalAlpha = a * alpha; c.lineWidth = r * rim * w; c.stroke(); } } /* (it darkens towards the rim, and there is no line) */ c.restore();
}
const hex = (v: string): number[] => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim()); if (m) { const q = m[1]!.length === 3 ? [...m[1]!].map((x) => x + x).join("") : m[1]!; return [0, 2, 4].map((i) => parseInt(q.slice(i, i + 2), 16)); } return (v.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number); }, mixed = new Map<string, string>();
/** One colour thinned into another: ink with a little of his side's in it. */
export function blend(a: string, b: string, t: number): string { const key = a + b + t, had = mixed.get(key); if (had) return had; const p = hex(a), q = hex(b), o = `rgb(${p.map((x, i) => Math.round(x + (q[i]! - x) * t)).join(",")})`; mixed.set(key, o); return o; }
