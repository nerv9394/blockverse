// The squares around one, painted in ink with a little colour (owner 2026-12-25 chose 乙, 淡彩): water, roads and rock run together over the squares they cover, and what stands on
// a square is drawn, not written. Letters (signs, people, oneself) are elements laid over it by `fillMap` (main.ts), so that every square can still be pressed.
// A tile says how it is painted in its own record (`TileDef.paint`); the colours are variables of theme.css (`--map-…`) and follow the hour.
import { C, type TilePaint } from "../shared/content.js";
import { hash2 } from "../shared/noise.js";
import type { World } from "../shared/world.js";

/** What lies under it, and what is drawn on it. */
const LAYS: Record<TilePaint, { on: "none" | "grass" | "sand" | "water" | "rock" | "road" | "wood" | "wall" | "snow" | "desert" | "paddy" | "field"; figure?: string }> = {
  none: { on: "none" }, grass: { on: "grass", figure: "blades" }, sand: { on: "sand", figure: "grains" }, dirt: { on: "road" }, road: { on: "road" }, water: { on: "water", figure: "ripple" }, tree: { on: "grass", figure: "tree" },
  rock: { on: "rock", figure: "peak" }, ore: { on: "rock", figure: "ore" }, wood: { on: "wood", figure: "boards" }, wall: { on: "wall", figure: "teeth" }, house: { on: "grass", figure: "house" }, fence: { on: "grass", figure: "fence" },
  glass: { on: "road", figure: "pane" }, trap: { on: "grass", figure: "trap" }, ring: { on: "grass", figure: "ring" },
  snow: { on: "snow", figure: "drift" }, desert: { on: "desert", figure: "grains" }, paddy: { on: "paddy", figure: "rice" }, field: { on: "field", figure: "furrows" }, bamboo: { on: "grass", figure: "bamboo" }, reed: { on: "sand", figure: "reeds" },
};
type Lay = (typeof LAYS)[TilePaint];
const layOf = (tile: string): Lay => LAYS[C.tiles.get(tile)?.paint ?? "road"];
/** What grows or lies about has the ground of the squares beside it: a tree in the snow stands on snow. */
const ROOTED = new Set(["tree", "bamboo", "fence", "trap", "ring"]), GROUNDS = new Set(["snow", "desert", "field", "paddy", "sand"]);

/** Paint the squares from (cx − rx, cy − ry) to (cx + rx, cy + ry) over the whole of `el`. */
export function paintSquares(el: HTMLCanvasElement, w: World, cx: number, cy: number, rx: number, ry: number): void {
  const W = el.clientWidth, H = el.clientHeight, nx = rx * 2 + 1, ny = ry * 2 + 1;
  if (!W || !H) return;
  const r = Math.min(3, devicePixelRatio || 1), css = getComputedStyle(document.body), tone = (n: string) => css.getPropertyValue(`--map-${n}`).trim();
  if (el.width !== Math.round(W * r) || el.height !== Math.round(H * r)) { el.width = Math.round(W * r); el.height = Math.round(H * r); }
  const c = el.getContext("2d")!, U = 28, ink = tone("ink"), leaf = tone("leaf");
  // drawn on squares of 28, whatever their size on the page
  c.setTransform(r * W / nx / U, 0, 0, r * H / ny / U, 0, 0); c.clearRect(0, 0, nx * U, ny * U); c.lineCap = c.lineJoin = "round"; c.globalAlpha = 1;
  const lays = Array.from({ length: (nx + 2) * (ny + 2) }, (_, k) => layOf(w.get(cx - rx - 1 + k % (nx + 2), cy - ry - 1 + Math.floor(k / (nx + 2))))), at = (i: number, j: number) => lays[(j + 1) * (nx + 2) + i + 1];
  const n2 = nx + 2, flat = lays.slice();
  lays.forEach((l, k) => {
    if (!l.figure || !ROOTED.has(l.figure)) return;
    const near = [-n2 - 1, -n2, -n2 + 1, -1, 1, n2 - 1, n2, n2 + 1].filter((d) => Math.abs((k + d + n2) % n2 - k % n2) < 2).map((d) => flat[k + d]).filter((x) => x && !ROOTED.has(x.figure ?? "")).map((x) => x.on);
    const on = [...new Set(near)].filter((g) => GROUNDS.has(g)).sort((a, b) => near.filter((x) => x === b).length - near.filter((x) => x === a).length)[0];
    if (on && near.filter((x) => x === on).length > near.filter((x) => x === "grass").length) lays[k] = { ...l, on };
  });
  const each = (f: (i: number, j: number, X: number, Y: number) => void) => { for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) f(i, j, i * U, j * U); };
  // grass is the ground of it all, save where there is nothing
  c.fillStyle = tone("grass"); each((i, j, X, Y) => { if (at(i, j).on !== "none") c.fillRect(X, Y, U, U); });
  const wash = (on: Lay["on"], bank?: string) => {
    const path = new Path2D(), R = 11;
    each((i, j, X, Y) => {
      if (at(i, j).on !== on) return;
      const s = (a: number, b: number) => i + a < -1 || j + b < -1 || i + a > nx || j + b > ny || at(i + a, j + b).on === on, n = s(0, -1), e = s(1, 0), o = s(0, 1), v = s(-1, 0);
      path.roundRect(X, Y, U, U, [!v && !n ? R : 0, !e && !n ? R : 0, !e && !o ? R : 0, !v && !o ? R : 0]);
    });
    c.fillStyle = tone(on); c.fill(path);
    if (!bank) return;
    // the brush goes along the bank, and lifts here and there
    c.strokeStyle = bank; c.lineWidth = 1.3; c.globalAlpha = 0.6;
    each((i, j, X, Y) => {
      if (at(i, j).on !== on) return;
      for (const [k, a, b, x1, y1, x2, y2] of [[0, 0, -1, 4, 1.5, 24, 1.5], [1, 0, 1, 4, 26.5, 24, 26.5], [2, -1, 0, 1.5, 4, 1.5, 24], [3, 1, 0, 26.5, 4, 26.5, 24]]) {
        const other = i + a < -1 || j + b < -1 || i + a > nx || j + b > ny ? on : at(i + a, j + b).on, h = (n: number) => hash2(w.seed, cx - rx + i, cy - ry + j, 700 + k * 9 + n);
        if (other === on || other === "wood" || h(0) < 0.14) continue;
        c.beginPath(); c.moveTo(X + x1, Y + y1); c.quadraticCurveTo(X + (x1 + x2) / 2 + (h(1) - 0.5) * 3, Y + (y1 + y2) / 2 + (h(2) - 0.5) * 3, X + x2, Y + y2); c.stroke();
      }
    });
    c.globalAlpha = 1;
  };
  wash("snow"); wash("desert"); wash("field"); wash("paddy"); wash("sand"); wash("road"); wash("water", tone("bank")); wash("rock"); wash("wood", ink); wash("wall");
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const lay = at(i, j); if (!lay.figure) continue;
    const X = i * U, Y = j * U, h = (n: number) => hash2(w.seed, cx - rx + i, cy - ry + j, 800 + n), stroke = (alpha: number, width = 1) => { c.strokeStyle = ink; c.globalAlpha = alpha; c.lineWidth = width; c.beginPath(); };
    switch (lay.figure) {
      case "ripple": if (h(1) < 0.5) { const y = Y + 9 + h(2) * 10; stroke(0.3); c.moveTo(X + 5, y); c.quadraticCurveTo(X + 10, y - 3, X + 14, y); c.quadraticCurveTo(X + 18, y + 3, X + 23, y); c.stroke(); } break;
      case "blades": if (h(1) < 0.34) { const a = X + 6 + h(2) * 14, b = Y + 21; stroke(0.34); for (const d of [-3, 0, 3]) { c.moveTo(a, b); c.quadraticCurveTo(a + d * 0.3, b - 4, a + d, b - 6 - h(3) * 2); } c.stroke(); } break;
      case "rice": stroke(0.3); c.moveTo(X, Y + 27.5); c.lineTo(X + 28, Y + 27.5); for (const [u, v] of [[6, 11], [14, 11], [22, 11], [6, 21], [14, 21], [22, 21]]) { c.moveTo(X + u, Y + v); c.lineTo(X + u - 2, Y + v - 4); c.moveTo(X + u, Y + v); c.lineTo(X + u + 2, Y + v - 4); } c.stroke(); break;
      case "furrows": stroke(0.2); for (const v of [5, 12, 19, 26]) { c.moveTo(X + 1, Y + v + h(v) * 1.5); c.lineTo(X + 27, Y + v - h(v + 40) * 1.5); } c.stroke(); break;
      case "bamboo": c.strokeStyle = leaf; c.globalAlpha = 0.75; c.lineWidth = 1.5; c.beginPath(); for (let n = 0; n < 4; n++) { const a = X + 4 + n * 6.5 + h(n) * 2, t = Y + 2 + h(n + 5) * 6; c.moveTo(a, Y + 26); c.lineTo(a + 1, t); c.moveTo(a + 0.5, t + 5); c.lineTo(a + 5, t + 8); c.moveTo(a + 0.5, t + 10); c.lineTo(a - 4, t + 13); } c.stroke(); break;
      case "reeds": stroke(0.45, 1.1); for (let n = 0; n < 4; n++) { const a = X + 5 + n * 6 + h(n) * 2, t = Y + 5 + h(n + 6) * 5; c.moveTo(a, Y + 25); c.quadraticCurveTo(a, Y + 14, a + 3, t); c.moveTo(a + 3, t); c.lineTo(a + 4.5, t + 4); } c.stroke(); break;
      case "drift": if (h(1) < 0.4) { const a = X + 3 + h(2) * 6, b = Y + 8 + h(3) * 13; stroke(0.2, 1.1); c.moveTo(a, b); c.quadraticCurveTo(a + 9, b - 5 - h(4) * 3, a + 18, b + 1); c.stroke(); } break;
      case "grains": c.fillStyle = ink; c.globalAlpha = 0.28; for (let n = 0; n < 3; n++) { c.beginPath(); c.arc(X + 5 + h(n + 4) * 18, Y + 6 + h(n + 9) * 17, 0.9, 0, 7); c.fill(); } break;
      case "tree": {
        stroke(0.62, 1.5); c.moveTo(X + 14, Y + 26); c.quadraticCurveTo(X + 13, Y + 20, X + 14 + (h(1) - 0.5) * 3, Y + 14); c.stroke();
        c.fillStyle = leaf; for (let n = 0; n < 6; n++) { c.globalAlpha = 0.28 + h(n + 2) * 0.32; c.beginPath(); c.ellipse(X + 14 + (h(n + 10) - 0.5) * 15, Y + 10 + (h(n + 20) - 0.5) * 11, 5 + h(n + 30) * 2, 3.4 + h(n + 5) * 1.4, 0, 0, 7); c.fill(); }
        break;
      }
      case "peak": case "ore": {
        const a = X + 11 + h(1) * 6, b = Y + 5 + h(2) * 5;
        stroke(0.66, 1.5); c.moveTo(X + 3, Y + 24); c.quadraticCurveTo(X + 8, Y + 14, a, b); c.stroke(); stroke(0.36); c.moveTo(a, b); c.quadraticCurveTo(X + 20, Y + 13, X + 25, Y + 23);
        for (let n = 1; n < 3; n++) { c.moveTo(a + n * 1.6, b + n * 4); c.lineTo(a + n * 1.1 - 1, b + n * 4 + 5); } c.stroke();
        if (lay.figure === "ore") { c.fillStyle = tone("ore"); c.globalAlpha = 1; for (const [u, v] of [[13, 17], [18, 20], [9, 21]]) { c.beginPath(); c.moveTo(X + u, Y + v - 2.6); c.lineTo(X + u + 2.4, Y + v); c.lineTo(X + u, Y + v + 2.6); c.lineTo(X + u - 2.4, Y + v); c.fill(); } }
        break;
      }
      case "house": {
        c.fillStyle = tone("roof"); c.globalAlpha = 1; c.beginPath(); c.moveTo(X + 2, Y + 15); c.quadraticCurveTo(X + 7, Y + 13, X + 9, Y + 7); c.lineTo(X + 19, Y + 7); c.quadraticCurveTo(X + 21, Y + 13, X + 26, Y + 15); c.closePath(); c.fill();
        c.strokeStyle = ink; c.globalAlpha = 0.5; c.lineWidth = 1.3; c.stroke(); c.globalAlpha = 0.28; c.lineWidth = 1; c.strokeRect(X + 6, Y + 15.5, 16, 8.5);
        break;
      }
      case "boards": stroke(0.3); for (let n = 0; n < 3; n++) { c.moveTo(X + 5, Y + 6 + n * 8); c.lineTo(X + 23, Y + 6 + n * 8); } c.stroke(); break;
      case "teeth": if (at(i, j - 1).on !== "wall") { c.fillStyle = tone("grass0"); c.globalAlpha = 1; for (let n = 0; n < 3; n++) c.fillRect(X + 3 + n * 9.4, Y - 0.5, 4.4, 5); } break;
      case "fence": stroke(0.6, 1.3); for (const u of [5, 14, 23]) { c.moveTo(X + u, Y + 7); c.lineTo(X + u, Y + 23); } c.moveTo(X, Y + 12); c.lineTo(X + 28, Y + 12); c.moveTo(X, Y + 18); c.lineTo(X + 28, Y + 18); c.stroke(); break;
      case "pane": stroke(0.5, 1.2); c.rect(X + 4, Y + 4, 20, 20); c.moveTo(X + 14, Y + 4); c.lineTo(X + 14, Y + 24); c.moveTo(X + 4, Y + 14); c.lineTo(X + 24, Y + 14); c.stroke(); break;
      case "trap": stroke(0.8, 1.6); c.arc(X + 14, Y + 15, 8, Math.PI, 0); c.moveTo(X + 5, Y + 17); for (let n = 1; n < 7; n++) c.lineTo(X + 5 + n * 3, Y + (n % 2 ? 13 : 17)); c.stroke(); break;
      case "ring": stroke(0.65, 1.2); c.arc(X + 14, Y + 14, 9, 0, 6.6); c.moveTo(X + 19, Y + 14); c.arc(X + 14, Y + 14, 5, 0, 5.6); c.stroke(); break;
    }
  }
  c.globalAlpha = 1;
}
