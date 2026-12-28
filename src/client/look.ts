// 外形 (owner 2026-12-28: 「裝備時可唔可以看外形」, 「可以做一些攻擊動作，與木人對練」): one's own soul with all one has on, at practice with a wooden man, on the 裝備 page; on the page of a
// single thing, how one is now and how one would be with it. He goes through the ways of the art that weapon is used with, one after another; what the weapon lets loose is seen as in a fight.
import type { Form } from "../shared/forms.js";
import { lay } from "./drops.js";
import { drawFlare } from "./flare.js";
import { drawRing, drawWay } from "./ways.js";
import { STANDS, drawFlock, drawSoulOf, flocks, longOf, poled, huesNow, mixStand, type Gear, type Hues, type Pose } from "./soul.js";

/** `ways`: what his art can strike, with the name of a move of each; without them he only stands. */
export interface Look { gear: Gear; label: string; ways?: { way: Form; name: string }[] }
const page = document.getElementById("look") as HTMLCanvasElement, still = matchMedia("(prefers-reduced-motion: reduce)");
let canvas = page, shown: Look[] = [], on = 0, hues = huesNow(), sky = "", begun = 0;
/** `where`: another sheet to draw on, as where a character is made; the menus, which clear their own, leave that one alone. */
export function showLook(list: Look[], where = page): void {
  if (where === page && !list.length && canvas !== page && canvas.isConnected) { page.hidden = true; return; }
  canvas = where; shown = list; canvas.hidden = !list.length; cancelAnimationFrame(on); on = 0; sky = ""; begun = 0;
  if (list.length) on = requestAnimationFrame(paint);
}
const ease = (t: number): number => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); }, rush = (t: number, a: number, b: number): number => { const v = Math.max(0, Math.min(1, (t - a) / (b - a))); return 1 - (1 - v) ** 2.2; }, bump = (t: number, at: number, w: number): number => Math.exp(-(((t - at) / w) ** 2));
/** One blow at the wooden man takes this long, and one breath between two. */
const BLOW = 1150, REST = 1300;
const CUTS = new Set(["blade", "hammer", "whip", "staff"]);
/** How he holds himself in the midst of a blow (t 0 to 1), as in arena.ts but on the spot, and when it lands. */
const HELD: Record<Form, number> = { gang: 104, kuai: 4, qiao: -34 };
const heldAt = (kind: string | undefined, way: Form): number => (kind === "archery" ? 0 : CUTS.has(kind ?? "") && way === "kuai" ? 60 : HELD[way]);
function drill(kind: string | undefined, way: Form, t: number): { w: number; reach: number; fist: number; ox: number; oz: number; hits: number[] } {
  if (kind === "archery") return { w: 0, reach: 0, fist: ease(t / 0.36) * (t < 0.4 ? 1 : 0), ox: -4 * bump(t, 0.42, 0.06), oz: 0, hits: [0.52] };
  const step = rush(t, 0.2, 0.32) * (1 - ease((t - 0.74) / 0.24));
  if (way === "gang") return { w: t < 0.39 ? 104 + 56 * ease(t / 0.32) : 160 - 200 * rush(t, 0.39, 0.5) + 144 * ease((t - 0.74) / 0.26), reach: 0.5 * bump(t, 0.5, 0.12), fist: 1.25 * bump(t, 0.5, 0.1), ox: step, oz: 0.5 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 0.24) / 0.26))), hits: [0.47] };
  if (way === "qiao") return { w: t < 0.36 ? -34 - 30 * ease(t / 0.28) : t < 0.6 ? -64 + 194 * rush(t, 0.38, 0.52) : 130 - 164 * ease((t - 0.66) / 0.3), reach: 0.45 * bump(t, 0.46, 0.08), fist: -1.1 * bump(t, 0.46, 0.09), ox: step, oz: 0.9 * Math.sin(Math.PI * Math.max(0, Math.min(1, (t - 0.34) / 0.44))), hits: [0.45] };
  if (CUTS.has(kind ?? "")) return { w: t < 0.25 ? 60 + 56 * ease(t / 0.2) : t < 0.38 ? 116 - 146 * rush(t, 0.26, 0.31) : t < 0.51 ? -30 + 140 * rush(t, 0.39, 0.45) : 110 - 156 * rush(t, 0.53, 0.59) + 106 * ease((t - 0.72) / 0.26), reach: 0.35 * Math.max(bump(t, 0.3, 0.05), bump(t, 0.44, 0.05), bump(t, 0.58, 0.06)), fist: 0, ox: step, oz: 0, hits: [0.3, 0.44, 0.58] };
  const j = Math.max(bump(t, 0.3, 0.045), bump(t, 0.44, 0.045)), last = rush(t, 0.545, 0.585) * (1 - ease((t - 0.63) / 0.16));
  return { w: 4, reach: 0.55 * j - (t > 0.46 && t < 0.56 ? 0.45 * ease((t - 0.46) / 0.07) * (1 - rush(t, 0.545, 0.58)) : 0) + 0.95 * last, fist: bump(t, 0.3, 0.045) - bump(t, 0.44, 0.045) + bump(t, 0.585, 0.06), ox: step, oz: 0, hits: [0.3, 0.44, 0.58] };
}
/** 木人: a cross of wood, all of ink; it leans away when it is struck, and shivers back. */
function woodenMan(c: CanvasRenderingContext2D, x: number, floor: number, r: number, lean: number, h: Hues): void {
  c.save(); c.translate(x, floor); c.rotate(lean); const tall = r * 3.5, wob = (v: number, k: number): number => r * 0.05 * Math.sin(v * 9 + k);
  /** One stroke of a full brush, a little uneven, dry where it ends. */
  const stroke = (pts: [number, number][], from: number, to: number, a: number): void => {
    const n = 14, at = (v: number): [number, number] => { const q = v * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i; return [pts[i]![0] + (pts[i + 1]![0] - pts[i]![0]) * f, pts[i]![1] + (pts[i + 1]![1] - pts[i]![1]) * f]; }, dx = pts.at(-1)![0] - pts[0]![0], dy = pts.at(-1)![1] - pts[0]![1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, up: [number, number][] = [], down: [number, number][] = [];
    for (let i = 0; i <= n; i++) { const v = i / n, [px, py] = at(v), w = (from + (to - from) * v) * (1 + 0.1 * Math.sin(i * 5.3)); up.push([px + nx * w, py + ny * w]); down.unshift([px - nx * w, py - ny * w]); }
    c.globalAlpha = a; c.fillStyle = h.steel; c.beginPath(); [...up, ...down].forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py))); c.closePath(); c.fill();
    c.save(); c.clip(); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 6; i++) { const e = (i / 5 - 0.5) * 1.7 * Math.max(from, to), b = Math.abs(Math.sin(i * 12.9)); c.globalAlpha = 0.14 + 0.3 * b; c.lineWidth = 0.5 + 0.9 * b; c.beginPath(); for (let k = 0; k <= 6; k++) { const [px, py] = at(0.1 + 0.3 * b + (k / 6) * (0.55 - 0.1 * b)); const X = px + nx * e + wob(k, i), Y = py + ny * e; if (k) c.lineTo(X, Y); else c.moveTo(X, Y); } c.stroke(); } c.restore(); };
  lay(c, "soft", 2, h.steel, r * 0.1, -tall * 0.5, tall * 0.62, 0, 0.3, 0.75);
  // a post and a bar across it, no more (owner 2026-12-28: 「木人，十字即可」); straw bound on its head and its middle and a foot to stand on, so that it is a thing to practise on and not a crucifix
  stroke([[-r * 0.85, -r * 0.06], [0, -r * 0.1], [r * 0.85, -r * 0.05]], r * 0.13, r * 0.12, 0.92); stroke([[0, 0], [r * 0.03, -tall * 0.4], [0, -tall * 0.8]], r * 0.2, r * 0.18, 0.92); stroke([[-r * 1.25, -tall * 0.6], [0, -tall * 0.615], [r * 1.25, -tall * 0.6]], r * 0.14, r * 0.13, 0.92);
  for (const [py, wide, high] of [[-tall * 0.87, 0.56, 0.58], [-tall * 0.5, 0.52, 0.84]] as const) { lay(c, "soft", 1, h.gold, 0, py, r * wide * 1.35, 0, 0.8, high / wide); lay(c, "wet", 3, h.gold, 0, py, r * wide, 0, 0.92, high / wide);
    for (let i = 0; i < 9; i++) { const k = (i / 8 - 0.5) * 2, e = Math.sin(i * 5.7); c.globalAlpha = 0.35 + 0.25 * Math.abs(e); c.strokeStyle = h.steel; c.lineWidth = 0.6 + 0.7 * Math.abs(e); c.beginPath(); c.moveTo(k * r * wide * 0.62, py - r * high * (0.8 - 0.25 * k * k)); c.quadraticCurveTo(k * r * wide * 0.95, py, k * r * wide * 0.7 + e * r * 0.05, py + r * high * (0.84 - 0.2 * k * k)); c.stroke(); }
    for (const v of high > 0.7 ? [-0.42, 0.42] : [0.5]) { c.globalAlpha = 0.85; c.strokeStyle = h.steel; c.lineWidth = r * 0.075; c.beginPath(); c.moveTo(-r * wide * 0.82, py + r * high * v); c.quadraticCurveTo(0, py + r * high * v + r * 0.1, r * wide * 0.82, py + r * high * v - r * 0.02); c.stroke(); } }
  c.restore();
}
function paint(now: number): void {
  on = 0; if (canvas.hidden || !canvas.isConnected) return;
  const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) { if (canvas !== page || !document.getElementById("popup")!.hidden) on = requestAnimationFrame(paint); return; }
  const dpr = Math.min(2, window.devicePixelRatio || 1); if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  if ((document.body.dataset.sky ?? "-") !== sky) { sky = document.body.dataset.sky ?? "-"; hues = huesNow(); }
  begun ||= now; const c = canvas.getContext("2d")!, t = still.matches ? 900 : now, fam = getComputedStyle(document.body).fontFamily, word = getComputedStyle(canvas).color; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  const tall = h / shown.length, size = Math.min(tall * 0.155, w * 0.108);
  shown.forEach((s, i) => {
    const r = size * (longOf(s.gear) > 40 ? 1 - 0.36 * s.gear.great : 1 - 0.2 * s.gear.great); // (so that the point of a long weapon stays in the picture)
    const floor = tall * i + Math.min(tall - 30, tall * 0.56 + r * 2), act = !!s.ways?.length && !still.matches, x0 = act ? w * 0.26 : w * 0.45, post = w * 0.72;
    // a wash behind, and the ground: one dry stroke
    lay(c, "soft", 3 + i, hues.steel, w * 0.5, floor - r * 1.6, w * 0.52, 0, 0.12, 0.34); c.fillStyle = hues.steel; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(w * 0.04, floor); for (let k = 0; k <= 40; k++) c.lineTo(w * (0.04 + 0.92 * k / 40), floor - 0.6 * Math.abs(Math.sin(k * 12.9))); for (let k = 40; k >= 0; k--) c.lineTo(w * (0.04 + 0.92 * k / 40), floor + 0.6 + 1.9 * Math.abs(Math.sin(k * 7.3)) * Math.min(1, k / 4, (40 - k) / 7)); c.fill();
    const since = now - begun + 500, turn = Math.floor(since / (BLOW + REST)), u = act ? (since % (BLOW + REST) - REST) / BLOW : -1, move = act ? s.ways![turn % s.ways!.length]! : undefined, wave = Math.sin(t / 420 + i);
    // between two blows he goes over into the stance of the next, and holds it a moment
    const prev = act ? s.ways![(turn - 1 + s.ways!.length) % s.ways!.length]! : undefined, k = Math.min(1, Math.max(0, ((since % (BLOW + REST)) / REST) / 0.45)), over = ease(k), held = move && prev ? heldAt(s.gear.arm, prev.way) + (heldAt(s.gear.arm, move.way) - heldAt(s.gear.arm, prev.way)) * over : 48;
    const fly = !!move && u >= 0 && flocks(s.gear) && move.way !== "gang", d = fly ? { ...drill(s.gear.arm, move.way, u), w: 48 + 24 * Math.sin(Math.PI * u), reach: 0, fist: 0, ox: 0, oz: 0, hits: [0.41, 0.46, 0.5, 0.55, 0.59] } : move && u >= 0 ? drill(s.gear.arm, move.way, u) : { w: move ? held + 3 * wave : 48 + 6 * wave, reach: 0, fist: 0, ox: 0, oz: 0, hits: [] }, room = s.gear.arm === "archery" ? 0 : Math.max(0, post - x0 - r * (poled(s.gear) || s.gear.arm === "whip" && !s.gear.make ? 3.7 : s.gear.arm ? 3 : 1.9)), x = x0 + room * d.ox, y = floor - r * 1.16 - d.oz * r;
    if (act) { // struck: how long ago the last blow landed
      const ago = d.hits.filter((v) => u >= v).map((v) => (u - v) * BLOW).at(-1), lean = ago === undefined ? 0 : 0.17 * Math.exp(-ago / 210) * Math.cos(ago / 46); woodenMan(c, post, floor, r, lean, hues);
      const main = d.hits.at(-1); if (main !== undefined && u >= main) drawFlare(c, s.gear.fx, s.gear.pin ?? 0, Math.min(1, ((u - main) * BLOW) / 520), x, y, post - r * 0.3, floor - r * 1.9, floor, r * (0.95 + 0.055 * (s.gear.pin ?? 0)), turn * 7 + i, hues);
      if (ago !== undefined && ago < 420) lay(c, "fling", turn + i, hues.steel, post - r * 0.2, floor - r * 1.9, r * (1 + ago / 300), -0.3, 0.6 * (1 - ago / 420));
      if (s.gear.arm === "archery" && u > 0.4 && u < 0.53) { const v = (u - 0.4) / 0.13, ax = x + r * 2 + (post - x - r * 2) * v; lay(c, "wet", 1, hues.steel, ax, y, r * 0.9, 0, 0.95, 0.09); }
    }
    lay(c, "soft", 1, hues.ink, x, floor + 1, r * 1.6, 0, 0.6, 0.2);
    const near = move && u >= 0.012 && room ? drill(s.gear.arm, move.way, u - 0.012).ox : d.ox, hurry = Math.max(0, Math.min(1, ((d.ox - near) * room) / (r * 0.12)));
    const pose: Pose = { x, y, r, dir: 1, w: d.w, reach: d.reach, bend: 0.5 + 0.5 * wave, fist: d.fist, t, seed: 3, way: move ? move.way : "", stand: move && prev ? mixStand(STANDS[prev.way], STANDS[move.way], over) : STANDS.free, stamp: 1, run: 0, guard: 0, lunge: u >= 0 ? d.ox : 0, air: Math.min(1, d.oz), haste: hurry, flock: fly ? -1 : flocks(s.gear) && u >= 0 ? Math.min(1, u / 0.2, (1 - u) / 0.16) : 0 };
    if (fly) drawFlock(c, pose, post, floor - r * 1.9, u, hues);
    drawSoulOf(c, s.gear, pose, hues.me, hues);
    c.globalAlpha = 1; c.fillStyle = word; c.font = `14px ${fam}`; c.textAlign = "center"; c.textBaseline = "alphabetic"; if (s.label) { c.textAlign = "left"; c.fillText(s.label, w * 0.04, floor + 20); c.textAlign = "center"; } if (move) { c.fillText(move.name, w * 0.5 + 10, floor + 20); drawWay(c, move.way, w * 0.5 - c.measureText(move.name).width / 2 - 4, floor + 15, 16, hues[`w-${move.way}`]); if (!i) drawRing(c, (v) => hues[`w-${v}`], w - 40, 40, 19, word, u >= 0 ? move.way : undefined, hues.me, `12px ${fam}`); }
  });
  if (!still.matches) on = requestAnimationFrame(paint);
}
