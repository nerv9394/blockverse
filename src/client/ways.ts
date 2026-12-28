// The three ways as signs and not words (owner 2026-12-28: 「快巧剛用圖示，不用寫快破什麼，一只圓圖在左上角表示相剋即可」): 剛 a mountain, 快 three strokes let fly, 巧 a coil. The same drawing for the page and for a canvas.
import { FORMS, FORM_NAME, type Form } from "../shared/forms.js";
import { t as tr } from "../shared/i18n.js";

/** In a square of 24; `line`: struck with a brush this wide, and not filled. */
const SIGN: Record<Form, { d: string; line?: number }> = {
  gang: { d: "M1.6 21.2 Q5.6 14.6 8.8 6.2 Q11.6 0.8 14.6 6 Q17.6 13.6 22.4 20.6 Q12 22.8 1.6 21.2Z" },
  kuai: { d: "M1.4 19.6 Q5 10 11 3.2 Q8.4 12.4 3 20.6Z M8 21 Q11.6 11 17.2 4 Q15 13.4 10 21.8Z M15 21.4 Q18 13.6 22.8 7.4 Q21 15.6 17 22Z" },
  qiao: { d: "M12.4 12.6 C11.4 9.4 16 8.6 16.4 12.4 C16.8 17.4 8.4 18.4 7.4 12.6 C6.4 5.8 15.4 2.6 19.6 7.2 C21.6 9.4 21.8 12.4 21 15", line: 3 },
};
const paths = new Map<Form, Path2D>();
/** On a canvas, `size` its whole width, about (x, y). */
export function drawWay(c: CanvasRenderingContext2D, way: Form, x: number, y: number, size: number, hue: string): void {
  const s = SIGN[way], k = size / 24; let p = paths.get(way); if (!p) paths.set(way, (p = new Path2D(s.d))); c.save(); c.translate(x - size / 2, y - size / 2); c.scale(k, k);
  if (s.line) { c.strokeStyle = hue; c.lineWidth = s.line; c.lineCap = c.lineJoin = "round"; c.stroke(p); } else { c.fillStyle = hue; c.fill(p); } c.restore();
}
const art = (way: Form): string => { const s = SIGN[way]; return `<path d="${s.d}" ${s.line ? `fill="none" stroke="currentColor" stroke-width="${s.line}" stroke-linecap="round"` : 'fill="currentColor"'}/>`; };
/** On the page. */
export function waySign(way: Form): HTMLElement { const i = document.createElement("i"); i.className = `way ${way}`; i.setAttribute("role", "img"); i.setAttribute("aria-label", tr(FORM_NAME[way])); i.innerHTML = `<svg viewBox="0 0 24 24">${art(way)}</svg>`; return i; }
/** Round the ring, each pointing at the one it beats: 快 → 剛 → 巧 → 快. */
export const ROUND: Form[] = ["kuai", "gang", "qiao"];
const at = (i: number): [number, number] => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3; return [Math.cos(a), Math.sin(a)]; };
/** The ring for the page, 100 wide: signs in three corners, and between them arrows. */
export function wayRing(): HTMLButtonElement {
  const b = document.createElement("button"); b.type = "button"; b.className = "wayring"; b.setAttribute("aria-label", tr("剛快巧相剋"));
  b.innerHTML = `<svg viewBox="0 0 100 100">${ROUND.map((w, i) => { const [x, y] = at(i); return `<g data-way="${w}" style="color: var(--way-${w})" transform="translate(${50 + 33 * x - 14} ${52 + 33 * y - 14}) scale(${28 / 24})">${art(w)}</g>`; }).join("")}${ROUND.map((w, i) => `<g data-from="${w}">${arrow(i)}</g>`).join("")}</svg>`; return b;
}
function arrow(i: number): string {
  const from = -90 + i * 120 + 36, to = -90 + (i + 1) * 120 - 38, p = (deg: number, r: number): string => { const a = (deg * Math.PI) / 180; return `${(50 + r * Math.cos(a)).toFixed(1)} ${(52 + r * Math.sin(a)).toFixed(1)}`; };
  return `<path d="M${p(from, 36)} A36 36 0 0 1 ${p(to, 36)}" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><path d="M${p(to + 13, 36)} L${p(to - 6, 44)} L${p(to - 5, 28)}Z" fill="currentColor"/>`;
}
/** Whose way is which now: his and mine take their colours, and the arrow between them, if there is one, is lit. */
export function markRing(ring: HTMLElement, mine?: Form, his?: Form): void {
  for (const f of FORMS) { const g = ring.querySelector<SVGGElement>(`[data-way="${f}"]`)!, a = ring.querySelector<SVGGElement>(`[data-from="${f}"]`)!, next = ROUND[(ROUND.indexOf(f) + 1) % 3]; g.setAttribute("class", mine === f && his === f ? "both" : mine === f ? "mine" : his === f ? "his" : ""); a.setAttribute("class", mine === f && his === next ? "mine" : his === f && mine === next ? "his" : ""); }
}
/** On a canvas, with the words beside the signs: where there is room to learn them. */
export function drawRing(c: CanvasRenderingContext2D, of: (way: Form) => string, x: number, y: number, r: number, hue: string, lit: Form | undefined, litHue: string, words: string): void {
  c.save(); c.textAlign = "center"; c.textBaseline = "middle"; ROUND.forEach((w, i) => { const [u, v] = at(i), on = w === lit; c.globalAlpha = on || !lit ? 1 : 0.5; drawWay(c, w, x + u * r, y + v * r, r * 0.66, of(w)); c.fillStyle = on ? litHue : hue; c.font = words; c.fillText(tr(FORM_NAME[w]), x + u * r * 1.62, y + v * r * (i ? 1.05 : 1.6) + (i ? r * 0.42 : 0));
    const a0 = ((-90 + i * 120 + 34) * Math.PI) / 180, a1 = ((-90 + (i + 1) * 120 - 40) * Math.PI) / 180; c.strokeStyle = c.fillStyle; c.lineWidth = Math.max(1.2, r * 0.07); c.beginPath(); c.arc(x, y, r, a0, a1); c.stroke(); const p = (a: number, q: number): [number, number] => [x + Math.cos(a) * q, y + Math.sin(a) * q]; c.beginPath(); c.moveTo(...p(a1 + 0.26, r)); c.lineTo(...p(a1 - 0.08, r * 1.2)); c.lineTo(...p(a1 - 0.08, r * 0.8)); c.fill(); });
  c.restore();
}
