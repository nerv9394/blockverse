// Ink as it falls: blots, flung ink and dry sweeps of the brush, made once and dyed in the colour of a side (arena.ts). Nothing here has an outline (owner 2026-12-26: 「水墨人在打，不會要太有線條」, 「有時會打出水墨」).
const mix = (a: number, b: number, t: number) => a + (b - a) * t, ease = (t: number) => t * t * (3 - 2 * t), clamp = (t: number) => Math.max(0, Math.min(1, t));
const rnd = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x: number, y: number, seed: number): number => { const a = Math.floor(x), b = Math.floor(y), p = ease(x - a), q = ease(y - b), f = (i: number, j: number) => rnd(a + i + seed * 17, b + j + seed * 7); return mix(mix(f(0, 0), f(1, 0), p), mix(f(0, 1), f(1, 1), p), q); };
const cloudy = (x: number, y: number, s: number) => 0.55 * noise(x, y, s) + 0.3 * noise(x * 2.1, y * 2.1, s + 3) + 0.15 * noise(x * 4.3, y * 4.3, s + 5);
function plate(n: number, cover: (x: number, y: number) => number): HTMLCanvasElement {
  const c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d")!, d = g.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d.data[(j * n + i) * 4 + 3] = 255 * clamp(cover((i / n) * 2 - 1, (j / n) * 2 - 1)); g.putImageData(d, 0, 0); return c;
}
export type Kind = "wet" | "soft" | "fling" | "sweep" | "splash" | "pool";
/** wet: a drop that has run, dark at its rim. soft: ink going off in water. fling: thrown to the right, with drops. sweep: a bent stroke of a wide dry brush, its belly to the right. */
const MAKE: Record<Kind, (seed: number) => HTMLCanvasElement> = {
  wet: (s) => plate(112, (x, y) => { const r = Math.hypot(x, y) / (0.7 + 0.3 * cloudy(x * 1.7 + 4, y * 1.7 + 4, s)), e = ease(clamp((0.98 - r) / 0.16)), rim = Math.exp(-(((r - 0.82) / 0.11) ** 2)); return e * (0.68 + 0.2 * rim + 0.36 * (cloudy(x * 2.4, y * 2.4, s + 9) - 0.4)); }),
  // 潑墨 for a body: one splash, firm in front (to the right) and running off into the paper behind and below, pale where the water was, dark where the ink settled; and by itself, `pool`, only that dark
  splash: (s) => plate(200, (x, y) => { const a = Math.atan2(y, x), back = clamp(0.5 - 0.5 * Math.cos(a - 2.55)), n = cloudy(x * 1.6 + 7, y * 1.6 + 3, s), f = noise(x * 7 + 2, y * 7 + 5, s + 9), r = Math.hypot(x, y), away = 1 - back, edge = 0.6 + 0.1 * (n - 0.5) + away * (0.16 * n + 0.1 * (f - 0.5)), soft = 0.05 + 0.24 * away * n, body = ease(clamp((edge + soft * 0.5 - r) / soft)), rim = Math.exp(-(((r - edge + 0.05) / 0.045) ** 2)) * (1 - away * 0.8); return body * (0.52 + 0.3 * n + 0.22 * rim + 0.18 * away + 0.12 * (f - 0.5)); }),
  pool: (s) => plate(160, (x, y) => { const n = cloudy(x * 1.8 + 1, y * 1.8 + 6, s + 4), d = Math.hypot(x + 0.2, y - 0.16), e = ease(clamp((0.62 * (0.7 + 0.6 * n) - d) / 0.34)), r = Math.hypot(x, y); return e * ease(clamp((0.66 - r) / 0.12)) * (0.35 + 0.8 * cloudy(x * 3, y * 3, s + 1)); }),
  soft: (s) => plate(96, (x, y) => { const r = Math.hypot(x, y) / (0.55 + 0.45 * cloudy(x * 2 + 4, y * 2 + 4, s)); return ease(clamp((1 - r) / 0.75)) * (0.35 + 0.75 * cloudy(x * 3, y * 3, s + 2)); }),
  fling: (s) => {
    const c = document.createElement("canvas"); c.width = c.height = 320; const g = c.getContext("2d")!; g.translate(120, 160); g.fillStyle = "#000"; let k = s * 31; const r = () => rnd(k++, s + 2);
    for (let i = 0; i < 44; i++) { const a = (r() + r() + r() - 1.5) * 1.15, l = (24 + 150 * r() ** 1.6) * (1 - Math.abs(a) * 0.35), w = 1 + 8 * r() ** 2.2, x = Math.cos(a), y = Math.sin(a), f = l * (0.25 + 0.6 * r()); g.globalAlpha = 0.45 + 0.55 * r(); g.beginPath(); g.moveTo(x * f, y * f); g.quadraticCurveTo(x * l - y * w * 0.9, y * l + x * w * 0.9, x * (l + w), y * (l + w)); g.quadraticCurveTo(x * l + y * w * 0.9, y * l - x * w * 0.9, x * f, y * f); g.fill(); g.beginPath(); g.arc(x * l, y * l, w * 0.85, 0, 7); g.fill(); }
    g.globalAlpha = 0.95; g.drawImage(MAKE.wet(s + 40), -46, -44, 100, 88); g.globalAlpha = 0.5; g.drawImage(MAKE.soft(s + 50), -70, -66, 170, 132); return c;
  },
  sweep: (s) => plate(256, (x, y) => { const X = x + 0.55, r = Math.hypot(X, y * 1.02), a = Math.atan2(y, X), along = clamp((a + 1.15) / 2.3), belly = Math.sin(Math.PI * along) ** 0.7, in0 = 1.2 - 0.5 * belly, u = (r - in0) / (1.22 - in0 + 0.001); if (Math.abs(a) > 1.15 || u < 0 || u > 1) return 0; const hair = noise(r * 46, a * 1.2, s), dry = 0.18 + 0.75 * along; return ease(clamp((hair - dry * 0.62) / 0.2)) * ease(clamp(u / 0.14)) * ease(clamp((1 - u) / 0.1)) * (0.5 + 0.5 * noise(x * 4, y * 4, s + 1)); }),
};
const COUNT: Record<Kind, number> = { wet: 6, soft: 5, fling: 5, sweep: 3, splash: 6, pool: 6 }, plates = new Map<string, HTMLCanvasElement>(), dyed = new Map<string, HTMLCanvasElement>();
/** One of them in a colour. */
export function drop(kind: Kind, k: number, hue: string): HTMLCanvasElement {
  const i = Math.abs(Math.floor(k)) % COUNT[kind], key = kind + i, had = dyed.get(key + hue); if (had) return had;
  let m = plates.get(key); if (!m) plates.set(key, (m = MAKE[kind](i + 1))); const c = document.createElement("canvas"); c.width = m.width; c.height = m.height; const g = c.getContext("2d")!; g.drawImage(m, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = hue; g.fillRect(0, 0, c.width, c.height); if (dyed.size > 240) dyed.clear(); dyed.set(key + hue, c); return c;
}
/** Laid on the page, `r` half its width, turned by `a`. */
export function lay(c: CanvasRenderingContext2D, kind: Kind, k: number, hue: string, x: number, y: number, r: number, a: number, alpha: number, flat = 1): void {
  if (alpha <= 0.01) return; const d = drop(kind, k, hue); c.save(); c.globalAlpha = Math.min(1, alpha); c.translate(x, y); c.rotate(a); if (kind === "fling") c.drawImage(d, -r * 0.75, -r, r * 2, r * 2 * flat); else c.drawImage(d, -r, -r * flat, r * 2, r * 2 * flat); c.restore();
}
