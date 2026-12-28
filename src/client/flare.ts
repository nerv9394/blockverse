// What a weapon of its own kind lets loose as its blow lands (owner 2026-12-28: 「夢回武器沒特效？」: what played along the blade was too small to be seen in a fight; and of the first try,
// 「整體欠水墨味」: so nothing here is a ruled line or a clean circle, only washes, wet drops and dry strokes of the brush out of drops.ts). About half a second, no fixed colours.
import type { Fx } from "../shared/data/looks.js";
import { lay } from "./drops.js";
import { TINT, pinHue, type Hues } from "./soul.js";

/** A round struck with a dry brush: three strokes that do not quite meet. */
export function round(c: CanvasRenderingContext2D, hue: string, x: number, y: number, radius: number, turn: number, a: number, k = 0, strokes = 3): void {
  const s = radius / 1.05; for (let i = 0; i < strokes; i++) { const v = turn + i * 2.15; lay(c, "sweep", k + i, hue, x + Math.cos(v) * 0.55 * s, y + Math.sin(v) * 0.55 * s, s, v, a * (1 - i * 0.16)); }
}
/** u: 0 to 1 of its life; from (x0, y0), him who strikes, to (x, y), the one struck; `s` its size; `pin` the grade of the weapon, whose colour it bears. */
export function drawFlare(c: CanvasRenderingContext2D, fx: Fx | undefined, pin: number, u: number, x0: number, y0: number, x: number, y: number, floor: number, s: number, seed: number, h: Hues): void {
  const q = Math.sign(x - x0) || 1, tint = h[(fx && TINT[fx]) ?? "gold"], open = 1 - (1 - Math.min(1, u / 0.35)) ** 3, fade = u < 0.4 ? 1 : (1 - (u - 0.4) / 0.6) ** 1.3, r = (i: number): number => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
  /** One dab, pointed at the end it was drawn to. */
  const leaf = (px: number, py: number, turn: number, long: number, wide: number, col: string, a: number): void => { c.save(); c.translate(px, py); c.rotate(turn); c.globalAlpha = a * fade; c.fillStyle = col; c.beginPath(); c.moveTo(-long * 0.35, wide * 0.3); c.quadraticCurveTo(-long * 0.1, -wide * 1.2, long * 0.65, 0); c.quadraticCurveTo(0, wide * 0.9, -long * 0.35, wide * 0.3); c.fill(); c.restore(); };
  /** A line of ink that thickens and thins. */
  const ink = (n: number, f: (v: number) => [number, number], w: number, col: string, a: number): void => { c.strokeStyle = col; for (let i = 0; i < n; i++) { const p = f(i / n), z = f((i + 1) / n); c.globalAlpha = a * fade * (0.65 + 0.35 * r(i + 3)); c.lineWidth = Math.max(0.5, w * (0.45 + 0.9 * r(i)) * (1 - 0.6 * Math.abs(i / n - 0.45))); c.beginPath(); c.moveTo(...p); c.lineTo(...z); c.stroke(); } };
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  // the colour of its grade (品階), from 黃 up: a wash that spreads, and a dry stroke or more round it; 黑 is ink with gold in it
  const g = pin > 1 ? pinHue(pin) : undefined; if (g) { const col = h[g], turn = r(1) * 6.283 + u * 0.7 * q;
    if (pin >= 8) lay(c, "soft", seed + 1, h.gold, x, y, s * 1.9 * open, r(2) * 6, 0.6 * fade); lay(c, "soft", seed, col, x, y, s * (1.1 + pin * 0.09) * open, r(3) * 6, (0.24 + pin * 0.06) * fade);
    if (pin >= 3) round(c, col, x, y, s * (0.75 + 0.06 * pin) * (0.55 + 0.6 * open), turn, (0.4 + pin * 0.07) * fade, seed, pin >= 6 ? 3 : pin >= 5 ? 2 : 1);
    if (pin >= 7) round(c, pin >= 8 ? h.gold : col, x, y, s * 1.65 * open, -turn, 0.7 * fade, seed + 1, 2);
    if (pin >= 5) lay(c, "fling", seed, col, x, y, s * (0.7 + 0.12 * pin) * open, q > 0 ? -0.5 : 3.6, 0.5 * fade); }
  switch (fx) {
    case "fire": // washes of it run up, and the tips curl over
      lay(c, "soft", seed + 2, h.gold, x, y + s * 0.1, s * 1.25 * open, 0, 0.75 * fade); for (let i = 0; i < 7; i++) { const k = (i / 6 - 0.5) * 2, tall = s * (1.75 - Math.abs(k) * 0.95) * (0.75 + 0.45 * r(i)) * open, bx = x + k * s * 0.8, w = s * (0.3 + 0.12 * r(i + 9)), base = Math.min(floor, y + s * 0.55); for (let j = 0; j < 4; j++) { const v = j / 3, sway = Math.sin(u * 11 + i * 1.7 + v * 2) * s * 0.2 * v; lay(c, j < 2 ? "soft" : "wet", seed + i + j, j === 1 && i % 2 ? h.gold : h.fire, bx + sway, base - tall * v, w * (1.35 - 0.95 * v), 0, (0.85 - 0.25 * v) * fade, 1.5); } leaf(bx + Math.sin(u * 11 + i * 1.7 + 2) * s * 0.2, base - tall * 1.1, -1.57 + 0.5 * Math.sin(u * 9 + i), s * 0.5, s * 0.07, h.fire, 0.85); }
      break;
    case "water": // a wave breaks on him: two dry crests one after the other, and drops thrown up
      lay(c, "soft", seed + 2, h.ice, x, y + s * 0.2, s * 1.5 * open, 0, 0.7 * fade, 0.8); for (const j of [0, 1, 2]) lay(c, "sweep", seed + j, j === 1 ? h.steel : h.ice, x - q * s * (0.9 - 0.8 * open - 0.25 * j), y + s * (0.35 - 0.3 * j), s * (0.85 + 0.2 * j) * open, (q > 0 ? -0.55 : 3.7) + j * 0.25 * q, (j === 1 ? 0.4 : 0.85) * fade);
      for (let i = 0; i < 9; i++) { const a = -1.57 + (r(i) - 0.5) * 2.2, d = s * (0.5 + 1.5 * r(i + 5)) * open; lay(c, "wet", seed + i, h.ice, x + Math.cos(a) * d, y + Math.sin(a) * d + u * u * s * 1.4, s * (0.07 + 0.09 * r(i + 2)), i, 0.9 * fade); }
      break;
    case "ice": // a cold wash, and needles standing out of it
      lay(c, "soft", seed + 2, h.ice, x, y, s * 1.35 * open, r(5) * 6, 0.85 * fade); for (let i = 0; i < 13; i++) { const a = (i / 13) * 6.283 + r(i) * 0.5, d = s * (0.3 + 0.5 * open); leaf(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, a, s * (0.5 + 0.8 * r(i + 9)) * open, s * (0.05 + 0.06 * r(i + 4)), i % 4 ? h.ice : h.steel, 0.55 + 0.4 * r(i)); }
      break;
    case "thunder": { // it comes down from above as one stroke, forks, and is there again in another place
      const n = Math.floor(u * 6); lay(c, "soft", seed + 2, h.thunder, x, y, s * 1.4 * open, 0, 0.8 * fade); for (const j of [0, 1, 2]) { const bx = x + (j - 1) * s * 0.6 * (r(n + j) + 0.3), top = Math.max(-8, y - s * 4.2); ink(11, (v) => [bx + (x - bx) * v + (v > 0 && v < 1 ? (r(n * 13 + j * 7 + Math.round(v * 11)) - 0.5) * s * 0.7 : 0), top + (y - top) * v], j === 1 ? s * 0.24 : s * 0.09, j === 1 ? h.thunder : h.steel, j === 1 ? 0.95 : 0.6); }
      break; }
    case "dragon": case "snake": { // wet ink running from the blade to him and round him, thick in the middle, then the head
      const big = fx === "dragon", len = Math.min(1, u / 0.5), at = (v: number): [number, number] => { if (v < 0.5) { const k = v / 0.5; return [x0 + (x - q * s * 0.9 - x0) * k, y0 + (y - y0) * k + Math.sin(k * 9) * s * 0.36]; } const k = (v - 0.5) / 0.5, a = Math.PI - k * 7.4; return [x + q * Math.cos(a) * s * (0.9 + 0.25 * k), y - Math.sin(a) * s * (0.62 + 0.3 * k) - k * s * 0.35]; };
      const tail = Math.max(0, len - 0.7), n = 30; for (let i = 0; i <= n; i++) { const v = tail + (len - tail) * (i / n), [px, py] = at(v), w = s * (big ? 0.3 : 0.15) * Math.sin(Math.PI * (0.08 + 0.84 * (i / n))) * (0.85 + 0.3 * r(i)); if (i % 3 === 0) lay(c, "soft", seed + i, h.dragon, px, py, w * 2.1, i, 0.5 * fade); lay(c, "wet", seed + i, i % 5 === 2 ? h.steel : h.dragon, px, py, w, i * 1.3, (i % 5 === 2 ? 0.45 : 0.85) * fade); }
      const [hx, hy] = at(len), [bx, by] = at(Math.max(0, len - 0.03)), turn = Math.atan2(hy - by, hx - bx); leaf(hx, hy, turn, s * (big ? 0.85 : 0.42), s * (big ? 0.26 : 0.13), h.steel, 0.9); if (big) for (const k of [-1, 1]) for (const [ex, ey] of [[-0.75, 0.42], [0.5, 0.62]] as const) { const a = turn + k * ey, l = s * Math.abs(ex) * 1.1; ink(6, (v) => { const w2 = a + (ex < 0 ? Math.PI - 2 * k * ey : 0) + k * v * 0.7; return [hx + Math.cos(w2) * l * v, hy + Math.sin(w2) * l * v]; }, s * 0.09, h.dragon, 0.9); }
      break; }
    case "swords": // swords of ink fall on him one after another, each with its wash behind it
      for (let i = 0; i < 6; i++) { const from = -1.57 + (i - 2.5) * 0.42, go = Math.max(0, Math.min(1, (u - i * 0.05) / 0.28)), d = s * (3 - 2.5 * go * go), a = from + Math.PI; if (go <= 0) continue; const px = x + Math.cos(from) * d, py = y + Math.sin(from) * d; for (let k = 1; k < 5; k++) lay(c, "soft", seed + k, i % 2 ? h.gold : h.ice, px + Math.cos(from) * s * 0.42 * k, py + Math.sin(from) * s * 0.42 * k, s * (0.34 - 0.05 * k), 0, (0.7 - 0.13 * k) * fade); leaf(px, py, a, s * 1.5, s * 0.11, h.steel, 0.92); leaf(px - Math.cos(a) * s * 0.36, py - Math.sin(a) * s * 0.36, a + 1.45, s * 0.34, s * 0.06, h.steel, 0.9); }
      break;
    case "blood": lay(c, "fling", seed + 1, h.blood, x, y, s * 1.7 * open, q > 0 ? -0.5 : 3.6, 0.9 * fade); leaf(x - q * s * 0.3, y + s * 0.2, q > 0 ? -0.6 : 3.74, s * 2.8 * open, s * 0.17, h.blood, 0.9); break;
    case "wind": for (let j = 0; j < 4; j++) round(c, j % 2 ? h.wind : h.steel, x, y - (j - 1.5) * s * 0.3, s * (0.7 + 0.28 * j) * open, u * 7 + j * 1.9, (j % 2 ? 0.8 : 0.35) * fade, seed + j, 2); break;
    case "quake": // the line itself cracks, and earth flies
      for (let j = 0; j < 7; j++) { const a = (j - 3) * 0.36, far = s * (0.9 + r(j)) * open; ink(6, (v) => [x + Math.sin(a) * far * v * 1.6 + (v > 0 && v < 1 ? (r(j * 5 + Math.round(v * 6)) - 0.5) * s * 0.25 : 0), floor + Math.cos(a) * far * v * 0.42], s * 0.13, h.steel, 0.85); }
      lay(c, "fling", seed, h.wind, x, floor, s * 1.5 * open, -1.57, 0.85 * fade); lay(c, "soft", seed, h.wind, x, floor - s * 0.2, s * 1.5 * open, 0, 0.7 * fade, 0.55); break;
    case "silk": for (let j = 0; j < 4; j++) round(c, j % 2 ? h.wind : h.gold, x, y + (j - 1.5) * s * 0.3, s * (1.05 - 0.1 * j) * open, u * 5 + j * 1.3, 0.75 * fade, seed + j, 2); break;
    case "gold": lay(c, "soft", seed + 2, tint, x, y, s * 1.5 * open, 0, 0.9 * fade); round(c, tint, x, y, s * 1.15 * open, u, 0.85 * fade, seed, 3); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + r(i) * 0.3; leaf(x + Math.cos(a) * s * 1.4 * open, y + Math.sin(a) * s * 1.4 * open, a, s * (0.4 + 0.5 * r(i + 2)), s * 0.07, tint, 0.85); } break;
  }
  c.restore(); c.globalAlpha = 1;
}
