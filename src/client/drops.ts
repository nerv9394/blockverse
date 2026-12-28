// Ink as it falls: blots, flung ink and dry sweeps of the brush, made once and dyed in the colour of a side (arena.ts). Nothing here has an outline (owner 2026-12-26: 「水墨人在打，不會要太有線條」, 「有時會打出水墨」).
const mix = (a: number, b: number, t: number) => a + (b - a) * t, ease = (t: number) => t * t * (3 - 2 * t), clamp = (t: number) => Math.max(0, Math.min(1, t));
const rnd = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x: number, y: number, seed: number): number => { const a = Math.floor(x), b = Math.floor(y), p = ease(x - a), q = ease(y - b), f = (i: number, j: number) => rnd(a + i + seed * 17, b + j + seed * 7); return mix(mix(f(0, 0), f(1, 0), p), mix(f(0, 1), f(1, 1), p), q); };
const r9 = (x: number, y: number): number => Math.hypot(x, y) * 3;
const cloudy = (x: number, y: number, s: number) => 0.55 * noise(x, y, s) + 0.3 * noise(x * 2.1, y * 2.1, s + 3) + 0.15 * noise(x * 4.3, y * 4.3, s + 5);
function plate(n: number, cover: (x: number, y: number) => number): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d")!, d = g.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d.data[(j * n + i) * 4 + 3] = 255 * clamp(cover((i / n) * 2 - 1, (j / n) * 2 - 1)); g.putImageData(d, 0, 0); return c;
}
export type Kind = "wet" | "soft" | "fling" | "sweep" | "enso" | "spray" | "tone";
/** wet: a drop that has run, dark at its rim. soft: ink going off in water. fling: thrown to the right, with drops. sweep: a bent stroke of a wide dry brush, its belly to the right. */
const MAKE: Record<Kind, (seed: number) => HTMLCanvasElement> = {
  wet: (s) => plate(112, (x, y) => { const r = Math.hypot(x, y) / (0.7 + 0.3 * cloudy(x * 1.7 + 4, y * 1.7 + 4, s)), e = ease(clamp((0.98 - r) / 0.16)), rim = Math.exp(-(((r - 0.82) / 0.11) ** 2)); return e * (0.68 + 0.2 * rim + 0.36 * (cloudy(x * 2.4, y * 2.4, s + 9) - 0.4)); }),
  // one turn of a full brush (owner 2026-12-28, with two pictures: a great wet ring of ink, and ink dashed on paper: 「裝備可以多啲呢類感覺，人物都係」): it begins at the upper right, is fullest below and behind, runs dry
  // over the top and leaves the paper behind his head; black where the ink settled along the rim, grey as water between; the middle is bare paper
  enso: (s) => plate(280, (x, y) => {
    const n0 = cloudy(x * 1.3 + 3, y * 1.3 + 9, s), a = Math.atan2(y, x), t = (((a + 0.75) % 6.2832) + 6.2832) % 6.2832 / 5.75, r = Math.hypot(x, y) + 0.05 * (n0 - 0.5) + 0.02 * (noise(a * 9, r9(x, y), s + 2) - 0.5); if (t > 1.02) return 0;
    const full = Math.sin(Math.PI * clamp(0.1 + t * 0.86)) ** 0.75, w = 0.045 + 0.2 * full, mid = 0.5 + 0.17 * t * t, d = (r - mid) / w, e = ease(clamp((1 - Math.abs(d)) / 0.2)); if (e <= 0) return 0;
    const late = clamp((t - 0.62) / 0.38), hair = noise(d * 9 + 20, t * 7, s + 5) * 0.65 + noise(d * 21 + 5, t * 11, s + 6) * 0.35, dry = late > 0 ? ease(clamp((hair - 0.62 * late + 0.08) / 0.16)) : 1, wet = cloudy(x * 2.6, y * 2.6, s + 1), rim = Math.exp(-(((Math.abs(d) - 0.86) / 0.13) ** 2)), low = clamp((Math.sin(a) * 0.6 - Math.cos(a) * 0.5 + 0.5));
    return e * dry * clamp(0.1 + 0.62 * ease(clamp((wet - 0.28) / 0.44)) * (0.45 + 0.75 * low) + 0.34 * rim * (0.5 + 0.5 * wet) + 0.4 * low * low * wet + 0.16 * (hair - 0.5)) * (1 - clamp((t - 0.96) / 0.06));
  }),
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
  sweep: (s) => plate(256, (x, y) => { const X = x + 0.55, r = Math.hypot(X, y * 1.02), a = Math.atan2(y, X), along = clamp((a + 1.15) / 2.3), belly = Math.sin(Math.PI * along) ** 0.7, in0 = 1.2 - 0.5 * belly, u = (r - in0) / (1.22 - in0 + 0.001); if (Math.abs(a) > 1.15 || u < 0 || u > 1) return 0; const hair = noise(r * 46, a * 1.2, s), dry = 0.18 + 0.75 * along; return ease(clamp((hair - dry * 0.62) / 0.2)) * ease(clamp(u / 0.14)) * ease(clamp((1 - u) / 0.1)) * (0.5 + 0.5 * noise(x * 4, y * 4, s + 1)); }),
};
const COUNT: Record<Kind, number> = { wet: 6, soft: 5, fling: 5, sweep: 3, enso: 6, spray: 6, tone: 4 }, plates = new Map<string, HTMLCanvasElement>(), dyed = new Map<string, HTMLCanvasElement>();
/** One of them in a colour. */
export function drop(kind: Kind, k: number, hue: string): HTMLCanvasElement {
  const i = Math.abs(Math.floor(k)) % COUNT[kind], key = kind + i, had = dyed.get(key + hue); if (had) return had;
  let m = plates.get(key); if (!m) plates.set(key, (m = MAKE[kind](i + 1))); const c = document.createElement("canvas"); c.width = m.width; c.height = m.height; const g = c.getContext("2d")!; g.drawImage(m, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = hue; g.fillRect(0, 0, c.width, c.height); if (dyed.size > 240) dyed.clear(); dyed.set(key + hue, c); return c;
}
/** Laid on the page, `r` half its width, turned by `a`. */
export function lay(c: CanvasRenderingContext2D, kind: Kind, k: number, hue: string, x: number, y: number, r: number, a: number, alpha: number, flat = 1): void {
  if (alpha <= 0.01) return; const d = drop(kind, k, hue); c.save(); c.globalAlpha = Math.min(1, alpha); c.translate(x, y); c.rotate(a); if (kind === "fling") c.drawImage(d, -r * 0.75, -r, r * 2, r * 2 * flat); else c.drawImage(d, -r, -r * flat, r * 2, r * 2 * flat); c.restore();
}
/** The path just laid, filled as a brush would: a wash of clouds and hairs, darker where the ink ran to the rim. `cx, cy, r`: a square that holds it. */
export function washed(c: CanvasRenderingContext2D, k: number, hue: string, cx: number, cy: number, r: number, alpha = 1, rim = 0.09, edge = hue): void {
  c.save(); c.globalAlpha = 0.3 * alpha; c.fillStyle = hue; c.fill(); c.clip(); c.globalAlpha = alpha; c.drawImage(drop("tone", k, hue), cx - r, cy - r, r * 2, r * 2); if (rim) { c.strokeStyle = edge; c.lineJoin = "round"; for (const [w, a] of [[4.4, 0.13], [3, 0.14], [1.7, 0.17], [0.8, 0.18]] as const) { c.globalAlpha = a * alpha; c.lineWidth = r * rim * w; c.stroke(); } } /* (it darkens towards the rim, and there is no line) */ c.restore();
}
const hex = (v: string): number[] => { const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim()); if (m) { const q = m[1]!.length === 3 ? [...m[1]!].map((x) => x + x).join("") : m[1]!; return [0, 2, 4].map((i) => parseInt(q.slice(i, i + 2), 16)); } return (v.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number); }, mixed = new Map<string, string>();
/** One colour thinned into another: ink with a little of his side's in it. */
export function blend(a: string, b: string, t: number): string { const key = a + b + t, had = mixed.get(key); if (had) return had; const p = hex(a), q = hex(b), o = `rgb(${p.map((x, i) => Math.round(x + (q[i]! - x) * t)).join(",")})`; mixed.set(key, o); return o; }
