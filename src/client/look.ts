// 外形 (owner 2026-12-28: 「裝備時可唔可以看外形」): one's own soul, large, with all one has on, on the 裝備 page; on the page of a single thing, how one is now and how one would be with it.
import { drawSoulOf, huesNow, type Gear } from "./soul.js";

const canvas = document.getElementById("look") as HTMLCanvasElement;
let shown: { gear: Gear; label: string }[] = [], on = 0, hues = huesNow(), sky = "";
const still = matchMedia("(prefers-reduced-motion: reduce)");
export function showLook(list: { gear: Gear; label: string }[]): void {
  shown = list; canvas.hidden = !list.length; cancelAnimationFrame(on); on = 0; sky = "";
  if (list.length) on = requestAnimationFrame(paint);
}
function paint(now: number): void {
  on = 0; if (canvas.hidden || !canvas.isConnected) return;
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) { if (!document.getElementById("popup")!.hidden) on = requestAnimationFrame(paint); return; }
  const dpr = Math.min(2, window.devicePixelRatio || 1); if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  if ((document.body.dataset.sky ?? "-") !== sky) { sky = document.body.dataset.sky ?? "-"; hues = huesNow(); }
  const c = canvas.getContext("2d")!, t = still.matches ? 900 : now, floor = h - 26; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  shown.forEach((s, i) => {
    const x = w * (i + 0.5) / shown.length - 14, r = 24, wave = Math.sin(t / 420 + i);
    c.globalAlpha = 0.3; c.fillStyle = hues.ink; c.beginPath(); c.ellipse(x, floor + 1, r * 1.3, 3.4, 0, 0, 7); c.fill();
    drawSoulOf(c, s.gear, { x, y: floor - r * 1.16, r, dir: 1, w: 48 + 7 * wave, reach: 0, bend: 0.5 + 0.5 * wave, fist: 0, t, seed: 3, way: "", stamp: 1, run: 0, guard: 0 }, hues.me, hues);
    c.globalAlpha = 1; c.fillStyle = getComputedStyle(canvas).color; c.font = `14px ${getComputedStyle(document.body).fontFamily}`; c.textAlign = "center"; c.textBaseline = "alphabetic"; if (s.label) c.fillText(s.label, x, h - 5);
  });
  if (shown.length === 2) { c.globalAlpha = 0.5; c.strokeStyle = hues.steel; c.lineWidth = 1.4; const y = h / 2; c.beginPath(); c.moveTo(w / 2 - 6, y - 7); c.lineTo(w / 2 + 2, y); c.lineTo(w / 2 - 6, y + 7); c.stroke(); c.globalAlpha = 1; }
  if (!still.matches) on = requestAnimationFrame(paint);
}
