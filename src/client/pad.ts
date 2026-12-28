// The sheet of yellow paper one draws a 符紋 on with a finger (owner 2026-12-28: 「什麼屬性要自己畫」): over the lower half of the page, so that a fight goes on above it. To practise, the mark is shown faintly and a drop of
// cinnabar goes along it; in earnest nothing is shown but the small ones one has seen. What the drawing is, the shared rule reads (rules/sigil.ts); here it is only told at once.
import { MARKS, type MarkDef } from "../shared/data/sigils.js";
import { LIKE_MIN, packed, readSigil, readStroke, type Pt } from "../shared/rules/sigil.js";
import { t as tr } from "../shared/i18n.js";
import { lay } from "./drops.js";

export interface PadWish {
  /** To practise: the mark to follow. */
  mark?: MarkDef; title: string; note: string; seen: MarkDef[];
  /** In earnest: sent when it is one; returns what to say when it will not do. */
  send?: (path: string) => void }
const box = document.getElementById("fupad")!, sheet = box.querySelector("canvas")!, title = box.querySelector("b")!, say = box.querySelector("p")!, small = box.querySelector<HTMLElement>(".padseen")!, still = matchMedia("(prefers-reduced-motion: reduce)");
const RED = "#b3301c", FAINT = "#8a6a2c", HUE = { fire: "#c4501c", water: "#2f6f9e", wind: "#4f6a60" };
let wish: PadWish | undefined, strokes: Pt[][] = [], on: Pt[] | undefined, timer = 0, frame = 0, began = 0, glow = 0, lit: string[] = [RED];
export const padOpen = (): boolean => !!wish;
export function closePad(): void { wish = undefined; window.clearTimeout(timer); cancelAnimationFrame(frame); frame = 0; box.hidden = true; document.body.classList.remove("drawing"); }
export function openPad(w: PadWish): void {
  closePad(); wish = w; strokes = []; on = undefined; glow = 0; lit = [RED]; title.textContent = w.title; say.textContent = w.note; box.classList.toggle("follow", !!w.mark); say.style.height = ""; box.hidden = false; say.style.height = `${Math.max(w.mark ? 0 : 44, say.offsetHeight)}px`; document.body.classList.add("drawing"); // (the sheet keeps its size whatever is said under it) began = performance.now();
  small.replaceChildren(...(w.mark ? [] : w.seen).map((m) => { const c = document.createElement("canvas"), f = document.createElement("span"), n = document.createElement("i"); c.width = 104; c.height = 80; const g = c.getContext("2d")!; g.strokeStyle = HUE[m.id]; g.lineWidth = 6; g.lineCap = g.lineJoin = "round"; g.beginPath(); place(m.line, 104, 80, 0.66).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); n.textContent = tr(m.name); f.append(c, n); return f; }));
  frame = requestAnimationFrame(draw);
}
/** A mark in the middle of a sheet w by h, taking up `k` of it. */
function place(line: Pt[], w: number, h: number, k: number): Pt[] {
  const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), s = Math.min((w * k) / (b - a), (h * k) / (d - c)); return line.map(([x, y]) => [w / 2 + (x - (a + b) / 2) * s, h / 2 + (y - (c + d) / 2) * s]);
}
/** One stroke of a full brush: thick where the finger went slowly, thin where it flew, and there bare paper shows between the hairs. */
function brush(g: CanvasRenderingContext2D, p: Pt[], hue: string, alpha: number, wide = 10): void {
  if (p.length < 2) { if (p[0]) lay(g, "wet", 1, hue, p[0][0], p[0][1], wide, 0, alpha); return; }
  const q: [number, number, number][] = []; let w = wide * 0.7, x = p[0]![0], y = p[0]![1];
  for (let i = 1; i < p.length; i++) { const [bx, by] = p[i]!, d = Math.hypot(bx - x, by - y), n = Math.max(1, Math.ceil(d / 3)), want = Math.max(wide * 0.42, wide * 1.25 - d * 0.32), ax = x, ay = y; for (let k = 1; k <= n; k++) { w += (want - w) * 0.1; q.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, w * (1 + 0.07 * Math.sin(q.length * 0.9))]); } x = bx; y = by; }
  g.save(); g.lineCap = g.lineJoin = "round"; g.strokeStyle = hue; g.globalAlpha = alpha; const off = document.createElement("canvas"), k = g.getTransform().a; off.width = g.canvas.width; off.height = g.canvas.height; const o = off.getContext("2d")!; o.setTransform(k, 0, 0, k, 0, 0); o.lineCap = o.lineJoin = "round"; o.strokeStyle = hue; // on a leaf of its own, so that where it crosses itself it is not darker
  for (let i = 1; i < q.length; i++) { o.lineWidth = q[i]![2] * 1.8; o.beginPath(); o.moveTo(q[i - 1]![0], q[i - 1]![1]); o.lineTo(q[i]![0], q[i]![1]); o.stroke(); }
  if (wide < 15) { o.globalCompositeOperation = "destination-out"; for (let h = 0; h < 5; h++) for (let i = 2; i < q.length; i++) { const [ax, ay] = q[i - 1]!, [bx, by, bw] = q[i]!, thin = 1 - bw / (wide * 1.1), l = Math.hypot(bx - ax, by - ay) || 1, off2 = (h / 4 - 0.5) * bw * 1.5, on2 = Math.sin(i * 0.21 + h * 2.3); if (thin < 0.12 || on2 < 0.1) continue; o.globalAlpha = Math.min(0.75, thin * 1.5); o.lineWidth = 0.9; o.beginPath(); o.moveTo(ax - ((by - ay) / l) * off2, ay + ((bx - ax) / l) * off2); o.lineTo(bx - ((by - ay) / l) * off2, by + ((bx - ax) / l) * off2); o.stroke(); } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(off, 0, 0); g.restore(); if (wide < 15) lay(g, "wet", 3, hue, p[0]![0], p[0]![1], wide * 1.15, 0.6, alpha * 0.9);
}
function draw(now: number): void {
  if (!wish) return; const w = sheet.clientWidth, h = sheet.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (sheet.width !== Math.round(w * dpr) || sheet.height !== Math.round(h * dpr)) { sheet.width = Math.round(w * dpr); sheet.height = Math.round(h * dpr); }
  const g = sheet.getContext("2d")!; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  if (wish.mark) { // the way it goes, and a drop that shows it
    const line = place(wish.mark.line, w, h, 0.66), at = (u: number): Pt => { const q = u * (line.length - 1), i = Math.min(line.length - 2, Math.floor(q)), f = q - i; return [line[i]![0] + (line[i + 1]![0] - line[i]![0]) * f, line[i]![1] + (line[i + 1]![1] - line[i]![1]) * f]; };
    g.strokeStyle = FAINT; g.globalAlpha = 0.3; g.lineWidth = 12; g.lineCap = g.lineJoin = "round"; g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.globalAlpha = 1;
    if (!on && !strokes.length) { const u = still.matches ? 0 : Math.min(1, ((now - began) % 2600) / 1900), [x, y] = at(u); lay(g, "wet", 2, RED, x, y, 11, 0, 0.9); }
  }
  const all = on ? [...strokes, on] : strokes, fade = glow ? Math.max(0, 1 - (now - glow) / 700) : 1; all.forEach((s, i) => { const hue = lit[i] ?? lit[0]!; if (glow) brush(g, s, hue, 0.25 * fade, 22); brush(g, s, glow ? hue : RED, 0.95 * Math.min(1, fade * 1.6)); });
  if (glow && fade <= 0) { glow = 0; lit = [RED]; strokes = []; if (!wish.mark) { closePad(); return; } began = now; }
  frame = requestAnimationFrame(draw);
}
const at = (e: PointerEvent): Pt => { const r = sheet.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
/** In hundredths of the sheet, both ways alike. */
const hundred = (): Pt[][] => { const k = 99 / Math.max(sheet.clientWidth, sheet.clientHeight); return strokes.map((s) => s.map(([x, y]): Pt => [x * k, y * k])); };
sheet.addEventListener("pointerdown", (e) => { if (!wish || glow || on || strokes.length > 1) return; e.preventDefault(); window.clearTimeout(timer); try { sheet.setPointerCapture(e.pointerId); } catch { /* ignore */ } on = [at(e)]; });
sheet.addEventListener("pointermove", (e) => { if (!on) return; e.preventDefault(); for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = at(x), l = on.at(-1)!; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 1.5) on.push(p); } });
const lift = (): void => {
  if (!on || !wish) return; if (on.length < 4) { on = undefined; return; } strokes.push(on); on = undefined; const got = hundred(), last = readStroke(got.at(-1)!), pc = Math.round((last?.like ?? 0) * 100), good = !!last && last.like >= LIKE_MIN;
  if (wish.mark) { const right = good && last!.mark.id === wish.mark.id; say.textContent = right ? tr("{0}，像 {1}%。{2}", tr(wish.mark.name), pc, pc >= 90 ? tr("好得很！") : pc >= 80 ? tr("有樣子了。") : tr("再穩一點。")) : tr("還不像。跟著那點硃砂，一筆到底。"); lit = [right ? HUE[wish.mark.id] : RED]; glow = performance.now(); return; }
  if (!good) { say.textContent = last && last.like > 0.45 ? tr("有點像{0}，還差一些。再畫。", tr(last.mark.name)) : tr("一團亂線，什麼也不是。再畫。"); strokes = []; return; }
  say.textContent = strokes.length < 2 ? tr("{0} {1}%。再加一筆，或等一等就成。", tr(last!.mark.name), pc) : tr("{0} {1}%。", tr(last!.mark.name), pc); lit = [...(strokes.length > 1 ? lit : []), HUE[last!.mark.id]]; timer = window.setTimeout(done, strokes.length < 2 ? 1000 : 250);
};
sheet.addEventListener("pointerup", lift); sheet.addEventListener("pointercancel", () => { on = undefined; });
function done(): void { if (!wish?.send) return; const got = hundred(); if (!readSigil(got).sigil) { strokes = []; return; } glow = performance.now(); wish.send(packed(got)); }
box.querySelector("button")!.addEventListener("click", closePad);
export const markOf = (id: string): MarkDef | undefined => MARKS.find((m) => m.id === id);
