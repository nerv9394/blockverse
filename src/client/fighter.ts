// The two little figures of a fight (owner 2026-12-26: 「可否有明顯小人在攻守，小人要分種族」): drawn in ink from a skeleton, so that they strike, ward off, slip away, are hit and fall.
// What makes a people is on the outline: wings, ears, a tail, horns, how tall and how broad. Pure drawing: it knows no rules.
export type Act = "stand" | "gang" | "kuai" | "qiao" | "block" | "dodge" | "hurt" | "gather" | "down";
export interface Look {
  female?: boolean; h?: number; w?: number; skin?: string; cloth: string; under?: string; sash: string;
  hair?: "knot" | "long" | "white" | "bald" | "helm" | "plume" | "scholar" | "taoist" | "straw" | "scarf" | "horns" | "buns" | "wild"; beard?: boolean; robe?: "short" | "long" | "mail"; cape?: boolean;
  wings?: boolean; ears?: "fox" | "fin" | "leaf"; tail?: "fox" | "fish"; ghost?: boolean; arms?: string; beast?: "four" | "snake" | "bird";
}
interface Pose { x: number; y: number; lean: number; head: number; af: [number, number]; ab: [number, number]; lf: [number, number]; lb: [number, number]; w: number; turn?: number }
const P = (x: number, y: number, lean: number, head: number, af: [number, number], ab: [number, number], lf: [number, number], lb: [number, number], w = 40, turn = 0): Pose => ({ x, y, lean, head, af, ab, lf, lb, w, turn });
// limbs in degrees: 0 hangs down, 90 points at the foe; the second number bends the elbow up or the knee back
const POSE: Record<string, Pose> = {
  stand: P(0, 40, 7, 0, [44, 62], [22, 92], [24, -18], [-24, -14], 48),
  gang0: P(-7, 37, -14, 4, [-62, 96], [66, 40], [30, -30], [-30, -26], 118), gang1: P(15, 33, 27, -8, [86, 2], [-46, 50], [60, -62], [-46, -4], 2),
  kuai0: P(5, 39, 12, -3, [90, 0], [52, 100], [32, -30], [-34, -10], 0), kuai1: P(9, 38, 18, -5, [50, 104], [92, 0], [38, -36], [-38, -8], 60),
  qiao0: P(-2, 34, 20, -10, [70, 40], [-40, 60], [40, -60], [-36, -40], 100), qiao1: P(6, 43, -24, 10, [24, 84], [-52, 40], [98, -6], [-4, -8], 150),
  block: P(-6, 35, -4, 2, [72, 96], [56, 104], [36, -44], [-32, -28], 92), dodge: P(-16, 33, -36, 14, [30, 40], [-44, 36], [52, -30], [-10, -56], 70),
  hurt: P(-12, 37, -24, -22, [58, 14], [-58, 24], [16, -8], [-30, -30], 20), gather: P(-3, 31, 16, -8, [-34, 62], [-52, 70], [44, -62], [-34, -46], 128),
  down: P(-10, 9, 0, -14, [120, 20], [150, 10], [10, -20], [-8, -30], 60, -86),
};
/** The poses an act goes through, each with the moment (0 to 1) it is reached. */
const PLAY: Record<Act, [number, string][]> = {
  stand: [[0, "stand"]], gather: [[0, "stand"], [0.4, "gather"]], down: [[0, "hurt"], [1, "down"]],
  gang: [[0, "stand"], [0.32, "gang0"], [0.5, "gang1"], [0.72, "gang1"], [1, "stand"]], kuai: [[0, "stand"], [0.2, "kuai0"], [0.36, "kuai1"], [0.52, "kuai0"], [0.68, "kuai1"], [1, "stand"]],
  qiao: [[0, "stand"], [0.3, "qiao0"], [0.52, "qiao1"], [0.7, "qiao1"], [1, "stand"]], block: [[0, "stand"], [0.4, "block"], [0.75, "block"], [1, "stand"]],
  dodge: [[0, "stand"], [0.42, "dodge"], [0.7, "dodge"], [1, "stand"]], hurt: [[0, "stand"], [0.46, "stand"], [0.56, "hurt"], [0.78, "hurt"], [1, "stand"]],
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t, rad = (d: number) => (d * Math.PI) / 180, ease = (t: number) => t * t * (3 - 2 * t);
function poseAt(act: Act, t: number): Pose {
  const l = PLAY[act]; let i = 0; while (i < l.length - 1 && l[i + 1]![0] <= t) i++;
  const a = l[i]!, b = l[Math.min(i + 1, l.length - 1)]!, k = b === a ? 0 : ease(Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))), p = POSE[a[1]]!, q = POSE[b[1]]!, two = (m: [number, number], n: [number, number]): [number, number] => [mix(m[0], n[0], k), mix(m[1], n[1], k)];
  return { x: mix(p.x, q.x, k), y: mix(p.y, q.y, k), lean: mix(p.lean, q.lean, k), head: mix(p.head, q.head, k), af: two(p.af, q.af), ab: two(p.ab, q.ab), lf: two(p.lf, q.lf), lb: two(p.lb, q.lb), w: mix(p.w, q.w, k), turn: mix(p.turn ?? 0, q.turn ?? 0, k) };
}
type Pt = [number, number];
const add = (p: Pt, ang: number, len: number): Pt => [p[0] + Math.sin(rad(ang)) * len, p[1] - Math.cos(rad(ang)) * len];
/** One stroke of the brush: through the points, as thick at each as said, dark where it is pressed. */
function stroke(c: CanvasRenderingContext2D, pts: Pt[], ws: number[], fill: string | CanvasGradient, alpha = 1): void {
  const n = 8 * (pts.length - 1) + 6, L: Pt[] = [], W: number[] = [], m = pts.length - 1;
  for (let i = 0; i <= n; i++) { const u = (i / n) * m, k = Math.min(m - 1, Math.floor(u)), t = u - k, g = (j: number): Pt => pts[Math.max(0, Math.min(m, j))]!, a = g(k - 1), b = g(k), d = g(k + 1), e = g(k + 2);
    const cr = (x: 0 | 1) => 0.5 * (2 * b[x] + (d[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * d[x] - e[x]) * t * t + (3 * b[x] - a[x] - 3 * d[x] + e[x]) * t * t * t); L.push([cr(0), cr(1)]); W.push(mix(ws[k]!, ws[k + 1]!, ease(t))); }
  const side = (s: number): Pt[] => L.map((p, i) => { const a = L[Math.max(0, i - 1)]!, b = L[Math.min(n, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1; return [p[0] - (dy / q) * W[i]! * s, p[1] + (dx / q) * W[i]! * s]; });
  const A = side(0.5), B = side(-0.5).reverse(); c.globalAlpha = alpha; c.fillStyle = fill; c.beginPath(); c.moveTo(...A[0]!); for (const p of A) c.lineTo(...p); for (const p of B) c.lineTo(...p); c.closePath(); c.fill();
  if (alpha === 1) for (const k of [0, n]) { c.beginPath(); c.arc(...L[k]!, W[k]! / 2, 0, 7); c.fill(); } c.globalAlpha = 1;
}
function shape(c: CanvasRenderingContext2D, pts: Pt[], fill: string | CanvasGradient, alpha = 1): void { // smooth, closed
  const n = pts.length, mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.globalAlpha = alpha; c.fillStyle = fill; c.beginPath(); c.moveTo(...mid(pts[n - 1]!, pts[0]!)); for (let i = 0; i < n; i++) c.quadraticCurveTo(...pts[i]!, ...mid(pts[i]!, pts[(i + 1) % n]!)); c.fill(); c.globalAlpha = 1;
}
const INK = "#1d1f22", SKIN = "#dcb893";
/** Draws one, facing right, his feet at (0, 0), y upwards, a grown man 100 high. `t` runs through the act, `beat` through his breathing. */
export function drawFighter(c: CanvasRenderingContext2D, k: Look, act: Act, t: number, beat: number): void {
  if (k.beast) { drawBeast(c, k, act, t, beat); return; }
  const p = poseAt(act, t), breath = act === "down" ? 0 : Math.sin(beat * 6.283), S = (k.h ?? 1), B = (k.w ?? 1) * (k.female ? 0.86 : 1), skin = k.skin ?? SKIN, robe = k.robe ?? "short";
  c.save(); c.scale(S, S); c.translate(p.x, 0); if (p.turn) { c.translate(0, 6); c.rotate(rad(-p.turn)); c.translate(0, -2); }
  const hip: Pt = [0, p.y + breath * 0.5], up = (q: Pt, a: number, l: number): Pt => [q[0] + Math.sin(rad(a)) * l, q[1] + Math.cos(rad(a)) * l], lean = p.lean + breath * 0.8, neck = up(hip, lean, 31 + breath * 0.4), ha = lean * 0.4 + p.head, head = up(up(neck, lean, 3.5), ha, 7), sh: Pt = up(hip, lean, 28);
  const arm = (a: [number, number], o: number): [Pt, Pt, Pt] => { const s: Pt = [sh[0] + o, sh[1]], e = add(s, a[0] + lean * 0.3, 13.5 * (k.female ? 0.95 : 1)); return [s, e, add(e, a[0] + a[1] + lean * 0.3, 13)]; };
  const leg = (a: [number, number], o: number): [Pt, Pt, Pt] => { const s: Pt = [hip[0] + o, hip[1]], e = add(s, a[0], 21); return [s, e, add(e, a[0] + a[1], 21)]; };
  const AF = arm(p.af, 2.5), AB = arm(p.ab, -2.5), LF = leg(p.lf, 1.5), LB = leg(p.lb, -1.5), drift = -p.x * 0.5 - lean * 0.24 + Math.sin(beat * 6.283 + 1) * 1.2;
  const g = c.createLinearGradient(0, 74, 0, 6); g.addColorStop(0, k.cloth); g.addColorStop(0.55, k.cloth); g.addColorStop(1, INK); const dark = k.under ?? "#2b2d31";
  const foot = (f: Pt, l: [number, number], col: string, a: number) => { const up2 = Math.max(0, (l[0] + l[1]) - 40); stroke(c, [f, [f[0] + (up2 > 30 ? 1 : 5.5), f[1] + (up2 > 30 ? 6 : -0.4)]], [5, 3], col, a); };
  // behind him
  if (k.cape) shape(c, [[sh[0] - 3, sh[1] + 2], [sh[0] - 12 + drift, sh[1] - 16], [hip[0] - 22 + drift * 1.8, 16], [hip[0] - 13 + drift, 9], [hip[0] - 2, hip[1]]], k.sash, 0.82);
  if (k.wings) for (const [o, al] of [[-4, 0.5], [0, 0.9]] as const) for (let i = 0; i < 6; i++) { const flap = (act === "dodge" || act === "qiao" ? 24 : 5) * Math.sin(beat * 6.283 + i * 0.2), a = -64 - i * 19 + flap + o * 3, r = 42 - i * 4.4, s = up(hip, lean, 26); stroke(c, [s, [s[0] + Math.sin(rad(a)) * r * 0.55, s[1] - Math.cos(rad(a)) * r * 0.55 + 8], [s[0] + Math.sin(rad(a)) * r, s[1] - Math.cos(rad(a)) * r]], [2, 6.2, 0.7], i % 2 ? "#4d5560" : "#767f8a", al); }
  if (k.tail === "fox") for (const [d, al] of [[0, 1], [16, 0.75], [-15, 0.75]] as const) { const sw = Math.sin(beat * 6.283 + d) * 5; stroke(c, [[hip[0] - 3, hip[1] - 2], [hip[0] - 18 + drift, hip[1] - 8 + d * 0.5], [hip[0] - 32 + drift, hip[1] + 8 + d + sw], [hip[0] - 33 + drift, hip[1] + 24 + d + sw]], [3, 10, 11, 1], "#b9683a", al); stroke(c, [[hip[0] - 32.5 + drift, hip[1] + 13 + d + sw], [hip[0] - 33 + drift, hip[1] + 25 + d + sw]], [8, 0.8], "#f0e2cc", al); }
  if (k.tail === "fish") { const sw = Math.sin(beat * 6.283) * 4; stroke(c, [[hip[0] - 2, hip[1] - 4], [hip[0] - 15 + drift, 22], [hip[0] - 27 + drift, 12 + sw]], [8, 6, 2.5], "#3f7f88"); for (const a of [-8, 10]) stroke(c, [[hip[0] - 26 + drift, 12 + sw], [hip[0] - 38 + drift, 12 + sw + a]], [2, 6], "#5ea3a8", 0.85); }
  const hairBack = k.hair === "long" || k.hair === "white" || k.hair === "wild" || k.female && !["bald", "buns"].includes(k.hair ?? ""), hc = k.hair === "white" ? "#cfd0cd" : INK;
  if (hairBack) stroke(c, [[head[0] - 3, head[1] + 3], [head[0] - 10 + drift * 0.6, head[1] - 8], [head[0] - 13 + drift * 1.5, head[1] - (k.female ? 30 : 20)]], [9, k.hair === "wild" ? 10 : 7, 1], hc);
  // the far arm and leg
  stroke(c, AB, [6.5 * B, 5.6 * B, 3.6], dark); stroke(c, [AB[1], AB[2]], [6 * B, robe === "mail" ? 5 : 8], k.cloth, 0.8); c.fillStyle = skin; c.beginPath(); c.arc(...AB[2], 2.7, 0, 7); c.fill();
  if (!k.ghost) { stroke(c, LB, [10 * B, 7.4 * B, 4.6], dark); foot(LB[2], p.lb, "#121315", 1); }
  const hem = robe === "long" ? 9 : robe === "mail" ? 24 : k.female ? 15 : 22;
  if (k.ghost) shape(c, [[hip[0] - 8, hip[1] + 4], [hip[0] + 8, hip[1] + 4], [hip[0] + 9 + drift, 18], [hip[0] - 4 + drift * 2, 3], [hip[0] - 16 + drift * 3, 10], [hip[0] - 10, 24]], g, 0.6);
  else { stroke(c, LF, [10.5 * B, 8 * B, 4.8], dark); foot(LF[2], p.lf, "#121315", 1); }
  // robe: its skirt follows the knees and lags behind them
  const kf = LF[1], kb = LB[1], low = (q: Pt, f: Pt, y: number): Pt => { const s = Math.min(1, Math.max(0, (q[1] - y) / Math.max(1, q[1] - f[1]))); return [mix(q[0], f[0], s), Math.max(f[1] + 1, Math.min(q[1], y))]; }, hf = kf[1] < hem ? kf : low(kf, LF[2], hem), hb = kb[1] < hem ? kb : low(kb, LB[2], hem);
  if (!k.ghost) shape(c, [[hip[0] - 7 * B, hip[1] + 5], [hip[0] + 7 * B, hip[1] + 5], [mix(hip[0] + 8 * B, kf[0] + 4, 0.6), mix(hip[1], kf[1], 0.6)], [hf[0] + 5, hf[1] + 1], [hf[0] - 2, hf[1] - 2], [(hf[0] + hb[0]) / 2 + drift * 0.4, Math.max(hf[1], hb[1]) + 5], [hb[0] - 4 + drift * 0.7, hb[1] - 1], [hb[0] - 7 + drift, hb[1] + 5], [mix(hip[0] - 8 * B, kb[0] - 3, 0.6), mix(hip[1], kb[1], 0.6)]], g);
  // the body
  const wide = 9.4 * B, q = (a: Pt, s: number, u: number): Pt => { const r = rad(lean); return [a[0] + Math.cos(r) * s + Math.sin(r) * u, a[1] - Math.sin(r) * s + Math.cos(r) * u]; };
  shape(c, [q(neck, -3, 0), q(neck, 3, 0), q(sh, wide, 1), q(sh, wide * 0.92, -9), q(hip, 6.4 * B, 4), q(hip, 7.2 * B, -3), q(hip, -7.2 * B, -3), q(hip, -6.4 * B, 4), q(sh, -wide * 0.92, -9), q(sh, -wide, 1)], g);
  if (robe === "mail") for (let i = 0; i < 4; i++) stroke(c, [q(hip, -6.5 * B, 8 + i * 5), q(hip, 6.5 * B, 7 + i * 5)], [1, 1.4], "#c9a25e", 0.55); else { stroke(c, [q(neck, 2.6, 0.5), q(hip, -2, 8)], [2.2, 1], "#efe8d8", 0.9); stroke(c, [q(neck, -2.4, 0), q(sh, 1.5, -8)], [2, 1], "#efe8d8", 0.7); }
  stroke(c, [q(hip, -6.8 * B, 5), q(hip, 6.8 * B, 4.5)], [4.2, 4.2], k.sash); stroke(c, [q(hip, -4 * B, 4), [hip[0] - 12 + drift * 1.3, hip[1] - 7], [hip[0] - 17 + drift * 2.2, hip[1] - 17]], [3, 2.6, 0.8], k.sash);
  // the head
  stroke(c, [neck, head], [4.6, 5], skin); const hd = (x: number, y: number): Pt => { const r = rad(ha); return [head[0] + Math.cos(r) * x + Math.sin(r) * y, head[1] - Math.sin(r) * x + Math.cos(r) * y]; };
  if (k.ears === "leaf") stroke(c, [hd(-2, 0), hd(-10, 4)], [4, 0.6], skin); c.fillStyle = skin; c.beginPath(); c.ellipse(...head, 5.9, 7, rad(-ha), 0, 7); c.fill(); c.beginPath(); c.arc(...hd(5.6, -0.6), 1.2, 0, 7); c.fill();
  if (k.hair !== "bald") shape(c, [hd(-6.4, -4), hd(-7.4, 3), hd(-4, 8.6), hd(2, 8.8), hd(6.4, 5), hd(4.4, 3.2), hd(0, 3.6), hd(-2, 0), hd(-2.6, -4.5)], hc);
  switch (k.hair ?? (k.female ? "long" : "knot")) {
    case "knot": stroke(c, [hd(-2, 7), hd(-3.4, 12)], [4.4, 5], hc); stroke(c, [hd(-7, 9.6), hd(1.6, 10)], [0.9, 0.9], k.sash); break;
    case "long": if (k.female) { stroke(c, [hd(-3, 7), hd(-5, 12), hd(-9, 10)], [5, 5.6, 2], hc); stroke(c, [hd(-8, 13), hd(2, 10)], [1, 1.4], "#d9b45c"); c.fillStyle = k.sash; c.beginPath(); c.arc(...hd(1.6, 9.6), 2, 0, 7); c.fill(); } else stroke(c, [hd(-6, 5), hd(6, 4)], [2, 2], k.sash); break;
    case "white": stroke(c, [hd(-2, 7), hd(-3, 11)], [4, 4.6], hc); break;
    case "bald": c.fillStyle = "rgba(60,50,44,.18)"; c.beginPath(); c.ellipse(...hd(-1.4, 3), 5, 4, rad(-ha), 0, 7); c.fill(); break;
    case "helm": case "plume": shape(c, [hd(-7.6, 0), hd(-7, 7), hd(0, 11.5), hd(6.6, 7), hd(7.6, 3.4), hd(0, 4)], "#4b4f55"); stroke(c, [hd(-7.4, 2.4), hd(7.6, 3.6)], [2, 2], "#c9a25e"); stroke(c, [hd(-5, 1), hd(-6.4, -5)], [4, 5], "#4b4f55"); stroke(c, k.hair === "plume" ? [hd(0, 10), hd(-7, 21), hd(-18, 22 + breath)] : [hd(0, 10), hd(-1, 15)], k.hair === "plume" ? [1.6, 3, 0.6] : [2, 1], k.sash); break;
    case "scholar": shape(c, [hd(-6.6, 4), hd(-6.4, 13), hd(4.6, 12.6), hd(6.2, 4.6)], INK); stroke(c, [hd(-6, 8), [hd(-14, 4)[0] + drift * 0.6, hd(-14, 4)[1]], [hd(-17, -4)[0] + drift, hd(-17, -4)[1]]], [2, 2.4, 1], INK); break;
    case "taoist": shape(c, [hd(-5.6, 6), hd(-5, 13), hd(3.6, 13), hd(4.6, 6.6)], "#2f3b46"); stroke(c, [hd(-7, 10), hd(6, 9.6)], [1, 1.2], "#d9b45c"); break;
    case "straw": shape(c, [hd(-15, 4), hd(-2, 15), hd(2, 15), hd(14, 4.6), hd(0, 7)], "#a98650"); break;
    case "scarf": shape(c, [hd(-7, 3), hd(-6, 8.6), hd(1, 9.8), hd(6.8, 5.4), hd(6.4, 2.8), hd(-2, 4)], k.sash); stroke(c, [hd(-6, 4), [hd(-13, 3)[0] + drift * 0.5, hd(-13, 3)[1]], [hd(-19, -2)[0] + drift, hd(-19, -2)[1]]], [2.4, 2.8, 0.8], k.sash); break;
    case "horns": shape(c, [hd(-7, 2), hd(-6, 9), hd(2, 10.6), hd(7, 5)], "#6d4b2d"); for (const s of [-1, 1]) stroke(c, [hd(s * 4.4, 8), hd(s * 11, 11), hd(s * 11.5, 19)], [3.4, 2.8, 0.6], "#e4d6b4"); break;
    case "buns": for (const s of [-1, 1]) { c.fillStyle = hc; c.beginPath(); c.arc(...hd(s * 5 - 1, 8.6), 3.4, 0, 7); c.fill(); stroke(c, [hd(s * 5 - 3, 6.6), hd(s * 5 + 1.6, 6.6)], [1.2, 1.2], k.sash); } break;
    case "wild": for (let i = 0; i < 6; i++) stroke(c, [hd(-6 + i * 1.6, 5 + i * 0.4), hd(-14 + i * 4.6, 11 + (i % 2) * 4)], [3.4, 0.6], hc); break;
  }
  if (k.ears === "fox") for (const s of [-1, 1]) { shape(c, [hd(s * 3 - 3.4, 6.5), hd(s * 4.4 - 1, 16.5), hd(s * 3 + 2.6, 7)], "#b9683a"); shape(c, [hd(s * 3 - 1.6, 8), hd(s * 4.2 - 0.8, 13.4), hd(s * 3 + 1.4, 8)], "#f0e2cc"); }
  if (k.ears === "fin") for (const a of [4, 0, -4]) stroke(c, [hd(-3, 0), hd(-13, a * 1.8 + 2)], [2.6, 0.8], "#5ea3a8", 0.9);
  if (k.ears === "leaf") for (const [x, y] of [[-7, 10], [-1, 13], [5, 10]] as const) stroke(c, [hd(x * 0.5, 7), hd(x, y)], [3.4, 0.5], "#4e7d4a");
  if (k.beard) stroke(c, [hd(3, -4.6), hd(3.4, -10), hd(1 + drift * 0.3, -18)], [4.4, 4.6, 0.6], hc === INK ? "#3a3634" : "#dedfdb");
  // what he holds, and the near arm over it
  const hand = AF[2], wa = p.w + lean * 0.4, tip = (l: number): Pt => [hand[0] + Math.cos(rad(wa)) * l, hand[1] + Math.sin(rad(wa)) * l];
  switch (k.arms) {
    case "sword": stroke(c, [tip(-6), tip(3)], [2, 2], "#5a3a22"); stroke(c, [tip(3), tip(5)], [6, 6], "#c9a25e"); stroke(c, [tip(5), tip(24), tip(43)], [2.7, 2.4, 0.5], "#a9b6bd"); stroke(c, [tip(6), tip(42)], [0.7, 0.3], "#f4f7f8"); break;
    case "blade": { const n: Pt = [-Math.sin(rad(wa)), Math.cos(rad(wa))], o = (l: number, s: number): Pt => { const a = tip(l); return [a[0] + n[0] * s, a[1] + n[1] * s]; }; stroke(c, [tip(-7), tip(3)], [2.4, 2.4], "#5a3a22"); stroke(c, [tip(3), tip(4.6)], [7, 7], "#c9a25e"); shape(c, [o(5, 1.4), o(20, 1.8), o(39, 6.5), o(35, -1.4), o(22, -3.4), o(5, -1.6)], "#99a7ae"); stroke(c, [o(6, -1), o(36, 1)], [0.7, 0.4], "#f4f7f8"); break; }
    case "staff": case "spear": stroke(c, [tip(-32), tip(k.arms === "spear" ? 46 : 40)], [2.6, 2.6], "#6d4b2d"); if (k.arms === "spear") { shape(c, [tip(45), [tip(50)[0] - Math.sin(rad(wa)) * 2.6, tip(50)[1] + Math.cos(rad(wa)) * 2.6], tip(60), [tip(50)[0] + Math.sin(rad(wa)) * 2.6, tip(50)[1] - Math.cos(rad(wa)) * 2.6]], "#a9b6bd"); stroke(c, [tip(45), [tip(40)[0] - 2, tip(40)[1] - 7]], [4, 1], k.sash); } else for (const l of [-31, 39]) stroke(c, [tip(l), tip(l + 3)], [3.6, 3.6], "#c9a25e"); break;
    case "hammer": stroke(c, [tip(-8), tip(30)], [2.4, 2.4], "#6d4b2d"); stroke(c, [tip(28), tip(38)], [13, 13], "#4b4f55"); break;
    case "whip": stroke(c, [hand, tip(16), [tip(34)[0], tip(34)[1] - 7], [tip(52)[0], tip(52)[1] + 3 + breath * 3]], [2.6, 2.2, 1.6, 0.6], "#5a3a22"); break;
    case "bow": { c.strokeStyle = "#6d4b2d"; c.lineWidth = 2.2; c.beginPath(); c.arc(hand[0] - 8, hand[1], 20, -1.15, 1.15); c.stroke(); c.strokeStyle = "#d8d2c2"; c.lineWidth = 0.6; c.beginPath(); c.moveTo(hand[0] - 8 + 20 * Math.cos(1.15), hand[1] + 20 * Math.sin(1.15)); c.lineTo(hand[0] - 8 + 20 * Math.cos(1.15), hand[1] - 20 * Math.sin(1.15)); c.stroke(); break; }
  }
  stroke(c, [AF[0], AF[1]], [8 * B, 6.6 * B], k.cloth); stroke(c, [AF[1], AF[2]], robe === "mail" ? [6 * B, 4] : [6.6 * B, robe === "long" || k.female ? 9.5 : 7], k.cloth); stroke(c, [AF[1], [mix(AF[1][0], AF[2][0], 0.8), mix(AF[1][1], AF[2][1], 0.8)]], [1.4, 0.6], INK, 0.5);
  c.fillStyle = skin; c.beginPath(); c.arc(hand[0], hand[1], 3, 0, 7); c.fill(); c.restore();
}
function drawBeast(c: CanvasRenderingContext2D, k: Look, act: Act, t: number, beat: number): void {
  const p = poseAt(act, t), w = Math.sin(beat * 6.283), hit = act === "gang" || act === "kuai" || act === "qiao" ? Math.sin(Math.min(1, t * 1.5) * Math.PI) : 0, back = act === "dodge" || act === "hurt" || act === "block" ? Math.sin(t * Math.PI) : 0, S = k.h ?? 1; c.save(); c.scale(S, S); c.translate(hit * 20 - back * 14, act === "dodge" ? back * 12 : 0); if (act === "down") { c.translate(0, 4); c.rotate(rad(-Math.min(1, t) * 10)); c.scale(1, 1 - 0.45 * t); }
  const g = c.createLinearGradient(0, 60, 0, 0); g.addColorStop(0, k.cloth); g.addColorStop(1, INK); void p;
  if (k.beast === "snake") { const r = 34 + hit * 6 + w * 2; stroke(c, [[-44, 5], [-24, 9], [-2, 5], [20, 9], [6, 19], [-16, 18], [-10, 30], [4, 42], [6 + hit * 12, 58], [20 + hit * 16, r + 32 - hit * 16]], [1, 7, 10, 12, 13, 13, 13, 12, 10, 8], g); stroke(c, [[18 + hit * 16, r + 32 - hit * 16], [31 + hit * 18, r + 30 - hit * 18]], [11, 6], g); stroke(c, [[33 + hit * 18, r + 30 - hit * 18], [42 + hit * 18, r + 28 - hit * 18 + w]], [1.2, 0.6], k.sash); c.fillStyle = "#e8b23c"; c.beginPath(); c.arc(25 + hit * 17, r + 34 - hit * 17, 1.6, 0, 7); c.fill(); }
  else if (k.beast === "bird") { const y = 46 + w * 4 - hit * 12; for (const s of [0, 1]) for (let i = 0; i < 7; i++) { const a = rad(118 + i * 13 + w * 16 + hit * 30 - s * 12), r = 48 - i * 3.6; stroke(c, [[-2, y + 6], [-2 + Math.cos(a) * r * 0.5, y + 10 + Math.sin(a) * r * 0.55], [-2 + Math.cos(a) * r, y + Math.sin(a) * r]], [3, 7, 0.8], i % 2 ? "#4b525b" : "#6e7680", s ? 1 : 0.55); } stroke(c, [[-36, y - 8], [-12, y], [8, y + 4], [20, y + 13]], [1, 13, 14, 8], g); stroke(c, [[21, y + 14], [31, y + 11]], [6, 0.8], "#d9a441"); c.fillStyle = "#e8b23c"; c.beginPath(); c.arc(20, y + 16, 1.6, 0, 7); c.fill(); stroke(c, [[2, y - 5], [6 + hit * 8, y - 18 + hit * 4]], [3, 1], "#8a6420"); }
  else { const y = 30 + w, up = hit * 14, L = (x: number, bend: number, a: number, f: number) => stroke(c, [[x, y - 2 + (x > 0 ? up * 0.7 : 0)], [x + bend, 15 + (x > 0 ? up : 0)], [x + bend * 0.2 + f, 2 + (x > 0 ? up * 1.4 : 0)]], [11, 6.4, 5], x > 0 ? k.cloth : g, a);
    if (k.tail === "fox") for (let i = 0; i < 5; i++) { const s = Math.sin(beat * 6.283 + i) * 3; stroke(c, [[-26, y + 2], [-40 - i * 2, y + 2 + i * 9 + s], [-50 + i * 7, y + 16 + i * 10 + s]], [5, 10, 1.5], i % 2 ? "#c89a5a" : k.cloth, 0.95); stroke(c, [[-47 + i * 5.4, y + 11 + i * 9.4 + s], [-50 + i * 7, y + 17 + i * 10 + s]], [6, 0.8], "#f0e2cc", 0.95); }
    L(-19, -7, 0.65, 2); L(20, 5, 0.65, hit * 16); if (k.tail !== "fox") stroke(c, [[-26, y + 4], [-42, y + 10 + w * 2], [-50, y + 24 + w * 4]], [5, 4, 1], g); stroke(c, [[-26, y + 1], [-6, y + 7], [16, y + 6 + up * 0.5], [28, y + 14 + up]], [20, 21, 23, 17], g); for (let i = 0; i < 9; i++) stroke(c, [[-22 + i * 6, y + 13 + (i > 5 ? up * 0.6 : 0)], [-28 + i * 6, y + 21 + (i % 3) * 2 + (i > 5 ? up * 0.6 : 0)]], [3.4, 0.5], INK, 0.8);
    stroke(c, [[29, y + 17 + up], [43, y + 11 + up]], [17, 9], g); for (const s of [0, 6]) stroke(c, [[27 + s, y + 23 + up], [25 + s, y + 33 + up]], [5, 0.8], INK); stroke(c, [[38, y + 7 + up], [47, y + 6 + up - hit * 4]], [4, 2], "#7d2a1c", hit > 0.1 ? 1 : 0.4); for (const x of [41, 45]) stroke(c, [[x, y + 9 + up], [x + 0.6, y + 5 + up]], [1.4, 0.3], "#f4ecd8"); c.fillStyle = "#e8b23c"; c.beginPath(); c.arc(35, y + 19 + up, 1.7, 0, 7); c.fill(); L(-24, -6, 1, 1); L(24, 6, 1, hit * 18); }
  c.restore();
}

/** The grain of the paper, which takes some of the ink back. */
let grain: HTMLCanvasElement | undefined;
function paper(): HTMLCanvasElement {
  if (grain) return grain; const n = 256, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d")!, r = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
  const at = (u: number, v: number, s: number) => { const g = n / s, a = Math.floor(u / s), b = Math.floor(v / s), p = ease((u % s) / s), q = ease((v % s) / s), f = (i: number, j: number) => r(((a + i) % g) + s, (b + j) % g); return mix(mix(f(0, 0), f(1, 0), p), mix(f(0, 1), f(1, 1), p), q); };
  const d = x.createImageData(n, n); for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const w = 0.5 * at(u, v, 32) + 0.3 * at(u, v, 8) + 0.2 * at(u, v, 2), dry = at(u, v, 4) > 0.8 ? 0.16 : 0; d.data[(v * n + u) * 4 + 3] = 255 * Math.min(0.62, Math.max(0, (w - 0.38) * 1.15) + dry * w); } x.putImageData(d, 0, 0); return (grain = c);
}
let sheet: HTMLCanvasElement | undefined;
/** The same, washed: thinner here and there, with a soft edge where the paper has drunk. `at` where his feet are, `px` how many points high a man is; facing left if `turned`. */
export function paintFighter(c: CanvasRenderingContext2D, k: Look, act: Act, t: number, beat: number, at: [number, number], px: number, turned: boolean, dpr: number): void {
  const R = Math.ceil(px * 1.55 * (k.h ?? 1)), w = Math.ceil(R * 2 * dpr), h = Math.ceil(R * 1.35 * dpr); sheet ??= document.createElement("canvas"); if (sheet.width !== w || sheet.height !== h) { sheet.width = w; sheet.height = h; }
  const x = sheet.getContext("2d")!, z = (px / 100) * dpr; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); x.setTransform(turned ? -z : z, 0, 0, -z, w / 2, h - 14 * dpr); drawFighter(x, k, act, t, beat);
  x.setTransform(dpr * 0.8, 0, 0, dpr * 0.8, 0, 0); x.globalCompositeOperation = "destination-out"; x.fillStyle = x.createPattern(paper(), "repeat")!; x.fillRect(0, 0, w, h); x.globalCompositeOperation = "source-over"; x.setTransform(1, 0, 0, 1, 0, 0);
  c.save(); c.shadowColor = "rgba(40,44,50,.55)"; c.shadowBlur = 5 * dpr; c.drawImage(sheet, at[0] - R, at[1] - h / dpr + 14, w / dpr, h / dpr); c.restore();
}
