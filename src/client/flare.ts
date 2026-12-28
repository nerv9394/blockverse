// What a weapon of its own kind lets loose as its blow lands (owner 2026-12-28: 「夢回武器沒特效？」: what played along the blade was too small to be seen in a fight; and of the first try,
// 「整體欠水墨味」: so nothing here is a ruled line or a clean circle, only washes, wet drops and dry strokes of the brush out of drops.ts). About half a second, no fixed colours.
import type { Fx } from "../shared/data/looks.js";
import { lay, word } from "./drops.js";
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
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  // the colour of its grade (品階), from 黃 up: a wash that spreads, and a dry stroke or more round it; 黑 is ink with gold in it
  const g = pin > 1 ? pinHue(pin) : undefined; if (g) { const col = h[g], turn = r(1) * 6.283 + u * 0.7 * q;
    if (pin >= 8) lay(c, "soft", seed + 1, h.gold, x, y, s * 1.9 * open, r(2) * 6, 0.6 * fade); lay(c, "soft", seed, col, x, y, s * (1.1 + pin * 0.09) * open, r(3) * 6, (0.24 + pin * 0.06) * fade);
    if (pin >= 3) round(c, col, x, y, s * (0.75 + 0.06 * pin) * (0.55 + 0.6 * open), turn, (0.4 + pin * 0.07) * fade, seed, pin >= 6 ? 3 : pin >= 5 ? 2 : 1);
    if (pin >= 7) round(c, pin >= 8 ? h.gold : col, x, y, s * 1.65 * open, -turn, 0.7 * fade, seed + 1, 2);
    if (pin >= 5) lay(c, "fling", seed, col, x, y, s * (0.7 + 0.12 * pin) * open, q > 0 ? -0.5 : 3.6, 0.5 * fade); }
  switch (fx) {
    case "swords": // swords of ink fall on him one after another, each with its wash behind it
      for (let i = 0; i < 6; i++) { const from = -1.57 + (i - 2.5) * 0.42, go = Math.max(0, Math.min(1, (u - i * 0.05) / 0.28)), d = s * (3 - 2.5 * go * go), a = from + Math.PI; if (go <= 0) continue; const px = x + Math.cos(from) * d, py = y + Math.sin(from) * d; for (let k = 1; k < 5; k++) lay(c, "soft", seed + k, i % 2 ? h.gold : h.ice, px + Math.cos(from) * s * 0.42 * k, py + Math.sin(from) * s * 0.42 * k, s * (0.34 - 0.05 * k), 0, (0.7 - 0.13 * k) * fade); leaf(px, py, a, s * 1.5, s * 0.11, h.steel, 0.92); leaf(px - Math.cos(a) * s * 0.36, py - Math.sin(a) * s * 0.36, a + 1.45, s * 0.34, s * 0.06, h.steel, 0.9); }
      break;
    case undefined: break;
    default: // the word itself is stamped on him, and its colour runs (owner 2026-12-28, of things drawn stroke by stroke: 「太初學者」)
      lay(c, "soft", seed + 2, tint, x, y, s * 1.7 * open, r(5) * 6, 0.6 * fade); lay(c, "blot", seed, tint, x + q * s * 0.3, y, s * 1.7 * open, q > 0 ? 0 : Math.PI, 0.35 * fade); if (TINT[fx]) word(c, fx, tint, x, y - s * 0.35, s * (1.5 + 0.5 * open), 0.95 * fade, (r(4) - 0.5) * 0.25);
  }
  c.restore(); c.globalAlpha = 1;
}
