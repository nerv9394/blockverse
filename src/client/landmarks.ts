// The famous places, each with a picture of its own, and rooms by their trade (owner 2026-12-24: 「再 review」). The brushes are painter.ts's.
import { arch, birds, blossom, boat, broad, cloud, curve, gate, ground, hall, house, ink, lantern, mist, mix, mountain, pagoda, person, pine, range, reeds, rock, roof, shape, stroke, water, willow, type Ctx, type Scenery } from "./painter.js";

export type Landmark = "tower" | "ferry" | "falls" | "heavengate" | "bottomless" | "fingers" | "ghostgate" | "peach" | "altar" | "angler" | "maple" | "radiance";
/** What stands in a room, by its trade. */
export type Trade = "forge" | "herbs" | "counter" | "books" | "bars" | "kitchen" | "bed";

const glow = (x: Ctx, X: number, Y: number, r: number, col: string, a: number): void => { const q = x.c.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, ink(col, a)); q.addColorStop(1, ink(col, 0)); x.c.fillStyle = q; x.c.fillRect(X - r, Y - r, r * 2, r * 2); };
const times = (n: number, f: (i: number) => void): void => { for (let i = 0; i < n; i++) f(i); };
function petals(x: Ctx, n: number, cols: string[]): void { const { c, k, w, g } = x; times(n, () => { c.fillStyle = ink(k.pick(cols), 0.8); c.beginPath(); c.ellipse(k.in(0, w), g * k.in(0.4, 1.12), 1.7, 1, k.in(0, 3), 0, 7); c.fill(); }); }

const DRAW: Record<Landmark, (x: Ctx, s: Scenery, earth: string, backdrop: (h: number) => void, snow: boolean) => void> = {
  tower(x, s, earth, _b, snow) {
    const { c, w, g, t, k } = x; range(x, g * 0.9, g * 0.5, 4, 0, 1.3, snow); mist(x, g * 0.86, g * 0.14, 0.8); const X = w * k.in(0.56, 0.7); let b = g, hw = g * 0.3;
    times(4, (i) => { const bd = hw * 0.36; house(x, X, b, hw, bd, 3, true); c.strokeStyle = ink(t.gold, 0.7); c.lineWidth = 0.8; c.beginPath(); c.moveTo(X - hw * 0.8, b - bd * 0.28); c.lineTo(X + hw * 0.8, b - bd * 0.28); c.stroke(); roof(x, X, b - bd, hw, hw * (i === 3 ? 0.42 : 0.2)); b -= bd + hw * 0.18; hw *= 0.84; });
    ground(x, g, earth, 2); for (const p of [0.06, 0.2, 0.93]) broad(x, w * p, g * 1.04, g * k.in(0.28, 0.44), s.red ? "#a8492f" : t.leaf); birds(x, X - 90, g * 0.4, 4);
  },
  ferry(x, _s, _e, backdrop) {
    const { w, g, t, k } = x, Y = g * 0.99; backdrop(0.5); water(x, g * 0.8, g * 0.55); times(9, (i) => stroke(x, [[w * 0.02 + i * 17, Y], [w * 0.02 + i * 17, Y + 20]], 3, t.trunk, 0.8));
    shape(x, [[-4, Y], [w * 0.42, Y - 4], [w * 0.43, Y], [-4, Y + 6]], mix(t.foot, t.trunk, 0.45), ink(t.line, 0.5)); stroke(x, [[w * 0.4, Y], [w * 0.4, Y - 34]], 2.4, t.trunk, 0.8); stroke(x, [[w * 0.4, Y - 33], [w * 0.44, Y - 33]], 1.6, t.trunk, 0.8); lantern(x, w * 0.44, Y - 22, 5);
    boat(x, w * 0.6, g * 0.97, 24, false); boat(x, w * k.in(0.78, 0.9), g * 0.85, 9, true); person(x, w * 0.2, Y - 1, 15, true); person(x, w * 0.26, Y - 1, 14); reeds(x, w * 0.95, g * 1.1, 34); birds(x, w * 0.6, g * 0.36, 4);
  },
  falls(x) {
    const { w, g, t, k } = x, X = w * 0.6, T = g * 0.2; range(x, g * 0.95, g * 0.8, 3, 0, 1.7); mountain(x, w * 0.3, g * 1.1, g, w * 0.34, t.mid, t.foot, 1, 0.8); mountain(x, w * 0.88, g * 1.1, g * 0.94, w * 0.3, t.near, t.foot, 1, 0.8);
    times(46, (i) => { const d = k.in(-1, 1), a = X + d * 13; stroke(x, Array.from({ length: 10 }, (_, q): [number, number] => [a + d * q * 1.1 + Math.sin(q + i) * 0.8, T + (g * 0.86 * q) / 9]), k.in(1, 3.4), ink(i % 5 ? (t.dark ? "#a9c9d6" : "#ffffff") : t.water, k.in(0.35, 0.8)), 0.4); });
    times(16, () => cloud(x, X + k.in(-50, 50), g * k.in(0.96, 1.08), k.in(12, 34), 0.5)); water(x, g * 1.02, g * 0.3); pine(x, w * 0.42, g * 0.66, g * 0.3); pine(x, w * 0.8, g * 0.6, g * 0.26); times(4, () => rock(x, X + k.in(-80, 80), g * 1.1, k.in(8, 16)));
  },
  heavengate(x) {
    const { c, w, g, t, k } = x, X = w * 0.56, H = g * 0.62, gold = t.dark ? "#c99a55" : "#c9973f"; times(6, () => cloud(x, k.in(0, w), g * k.in(0.3, 0.7), k.in(40, 80), 0.6));
    for (const p of [-0.36, -0.15, 0.15, 0.36]) { const a = X + p * g * 1.2, hh = Math.abs(p) > 0.2 ? H * 0.74 : H; c.fillStyle = t.dark ? "#6b2f28" : "#a8402c"; c.fillRect(a - 4.5, g - hh, 9, hh); c.fillStyle = gold; for (const q of [0.06, 0.94]) c.fillRect(a - 5.5, g - hh * q - 2, 11, 3); }
    for (const [p, hh, hw] of [[-0.255, 0.74, 0.17], [0.255, 0.74, 0.17], [0, 1, 0.24]]) { const a = X + p * g * 1.2, y = g - H * hh; c.fillStyle = mix(t.mid, gold, 0.25); c.fillRect(a - hw * g, y, hw * g * 2, 9); c.fillStyle = gold; c.fillRect(a - hw * g, y + 9, hw * g * 2, 1.4); roof(x, a, y, hw * g * 1.16, g * 0.13, mix(t.roof, t.mid, 0.4)); }
    person(x, X - 9, g * 0.99, 14); person(x, X + 9, g * 0.99, 14); times(14, () => cloud(x, k.in(0, w), g * k.in(0.93, 1.1), k.in(40, 90), 0.85)); birds(x, w * 0.16, g * 0.42, 5);
  },
  /** 凌雲渡: a boat with no bottom, shoes left on the bank, and light on the other side. */
  bottomless(x, _s, earth) {
    const { c, w, g, t } = x, X = w * 0.84, bx = w * 0.5, by = g * 0.96, z = 34; glow(x, X, g * 0.72, g * (t.dark ? 0.7 : 1), "#ffeab0", t.dark ? 0.6 : 0.95); mountain(x, X, g * 0.8, g * 0.34, 66, mix(t.gold, t.far, 0.5), t.foot, 0.6, 1.3); water(x, g * 0.76, g * 0.6);
    c.strokeStyle = t.trunk; c.lineWidth = 3; c.beginPath(); for (const d of [-1, 1]) { c.moveTo(bx + d * z, by - 10); c.quadraticCurveTo(bx + d * z * 0.6, by + 6, bx + d * z * 0.34, by + 5); } c.moveTo(bx - z, by - 10); c.quadraticCurveTo(bx, by - 1, bx + z, by - 10); c.stroke(); person(x, bx + z * 0.72, by - 4, 21, true); stroke(x, [[bx + z * 0.86, by - 30], [bx + z * 1.3, by + 12]], 1.4, t.trunk, 0.6);
    ground(x, g * 1.06, earth, 3); times(9, (i) => { for (const d of [0, 5]) { c.fillStyle = i % 4 ? mix(t.trunk, t.foot, 0.3) : t.leaf; c.beginPath(); c.ellipse(w * 0.08 + i * 15 + d, g * 1.07 + (i % 3) * 3, 2, 4.2, 0.1, 0, 7); c.fill(); } });
  },
  fingers(x, _s, earth, _b, snow) {
    const { w, g, t, k } = x; range(x, g * 0.95, g * 0.4, 5, 0); [[0.32, 0.56], [0.44, 0.86], [0.56, 0.98], [0.68, 0.88], [0.81, 0.6]].forEach(([p, hh], i) => mountain(x, w * p, g * 1.08, g * hh, w * 0.094, i % 2 ? t.near : t.mid, t.foot, 1, 0.42, snow));
    mist(x, g * 0.98, g * 0.14, 0.8); ground(x, g * 1.02, earth, 4); times(4, () => pine(x, w * k.r(), g * 1.07, g * k.in(0.18, 0.28))); person(x, w * 0.24, g * 1.06, 12, true);
  },
  ghostgate(x) {
    const { c, w, g, t, k } = x, G = c.createLinearGradient(0, -150, 0, g); G.addColorStop(0, t.dark ? "#0a1512" : "#8fa39e"); G.addColorStop(1, t.dark ? "#1d3a33" : "#c3cbb8"); c.fillStyle = G; c.fillRect(0, -200, w, g + 200); range(x, g * 0.95, g * 0.7, 6, 0, 2.2); mist(x, g * 0.8, g * 0.2, 0.7); gate(x, g, g * 0.52, w * 0.55);
    times(9, () => glow(x, k.in(0, w), g * k.in(0.4, 1), 15, "#78f0be", 0.8)); for (const p of [0.1, 0.22, 0.9]) { const go = (a: [number, number], an: number, l: number, d: number): void => { const q: [number, number] = [a[0] + Math.cos(an) * l, a[1] + Math.sin(an) * l]; stroke(x, curve(a, q, k.in(-0.2, 0.2), 5), d * 1.6, t.dark ? "#06100d" : "#2d3432", 0.5); if (d > 1) times(3, () => go(q, an + k.in(-0.9, 0.9), l * 0.66, d - 1)); }; go([w * p, g * 1.05], -1.57, g * 0.2, 4); }
  },
  peach(x, _s, earth) {
    const { w, g, k } = x; range(x, g * 0.9, g * 0.45, 4, 0); mist(x, g * 0.84, g * 0.16, 0.8); ground(x, g * 0.98, mix(earth, "#d9a9a0", 0.25), 4); times(6, (i) => blossom(x, w * ((i + k.in(0.2, 0.8)) / 6), g * 0.98, g * k.in(0.4, 0.52))); mist(x, g * 0.98, g * 0.06, 0.4); times(3, (i) => blossom(x, w * (0.1 + i * 0.4), g * 1.08, g * k.in(0.66, 0.8))); petals(x, 40, ["#e8a9a6", "#f3d6d3", "#d9706a"]); person(x, w * 0.42, g * 1.05, 14);
  },
  altar(x, _s, earth, _b, snow) {
    const { c, w, g, t } = x, X = w * 0.56; range(x, g * 0.92, g * 0.55, 4, 0, 1.2, snow); mist(x, g * 0.86, g * 0.14, 0.8); ground(x, g, earth, 2);
    times(4, (i) => { const a = g * (0.62 - i * 0.12), y = g * (1 - i * 0.12); shape(x, [[X - a, y], [X - a * 0.94, y - g * 0.12], [X + a * 0.94, y - g * 0.12], [X + a, y]], mix(t.wall, t.roof, 0.18 + i * 0.05), ink(t.line, 0.45)); c.strokeStyle = ink(t.line, 0.2); c.beginPath(); for (let q = -7; q <= 7; q++) { c.moveTo(X + q * a * 0.13, y); c.lineTo(X + q * a * 0.13, y - g * 0.12); } c.stroke(); });
    times(10, (i) => { c.fillStyle = ink(t.line, 0.28); c.fillRect(X - 14 + i * 0.6, g * (0.985 - i * 0.048), 28 - i * 1.2, 2); }); for (const d of [-1, 1]) for (const q of [0.24, 0.52]) { const a = X + d * q * g, y = g * (q > 0.4 ? 0.88 : 0.55); stroke(x, [[a, y], [a, y - g * 0.34]], 1.8, t.trunk, 0.8); shape(x, [[a, y - g * 0.34], [a + 17, y - g * 0.32], [a + 13, y - g * 0.25], [a + 18, y - g * 0.17], [a, y - g * 0.18]], q > 0.4 ? "#b33f2a" : t.gold); } person(x, X, g * 0.525, 17);
  },
  angler(x, _s, _e, backdrop) {
    const { c, w, g, t } = x; backdrop(0.6); water(x, g * 0.82, g * 0.5); willow(x, w * 0.04, g * 1.02, g * 0.66); rock(x, w * 0.14, g * 1.08, 46); rock(x, w * 0.3, g * 1.08, 24); person(x, w * 0.2, g * 0.9, 20, true); stroke(x, curve([w * 0.22, g * 0.84], [w * 0.5, g * 0.62], 0.12, 10), 1.6, t.trunk, 0.4); c.strokeStyle = ink(t.line, 0.6); c.lineWidth = 0.6; c.beginPath(); c.moveTo(w * 0.5, g * 0.62); c.lineTo(w * 0.51, g * 0.97); c.stroke(); reeds(x, w * 0.92, g * 1.1, 34); birds(x, w * 0.66, g * 0.34, 3);
  },
  maple(x, _s, _e, backdrop) {
    const { w, g } = x; backdrop(0.5); pagoda(x, w * 0.76, g * 0.84, g * 0.34, 5); water(x, g * 0.86, g * 0.45); arch(x, w * 0.52, g, w * 0.22); for (const [p, z] of [[0.06, 0.62], [0.2, 0.44], [0.84, 0.5], [0.96, 0.66]]) broad(x, w * p, g * 1.06, g * z, "#b8492c"); boat(x, w * 0.36, g * 1.04, 17, false); petals(x, 18, ["#c2522f"]);
  },
  radiance(x, _s, earth) {
    const { c, w, g, t, k } = x, X = w * 0.58, Y = g * 0.52; glow(x, X, Y, g * 0.66, "#ffe6a3", 0.95); times(5, (i) => { c.strokeStyle = ink(t.dark ? "#ffd98a" : "#c98d24", 0.6 - i * 0.06); c.lineWidth = 1.2; c.beginPath(); c.arc(X, Y, g * (0.5 - i * 0.07), 0, 7); c.stroke(); });
    c.strokeStyle = ink(t.dark ? "#ffd98a" : "#c98d24", 0.45); c.lineWidth = 0.9; c.beginPath(); times(40, (i) => { const a = (i / 40) * 6.283, o = 0.56 + (i % 2) * 0.06; c.moveTo(X + Math.cos(a) * g * 0.5, Y + Math.sin(a) * g * 0.5); c.lineTo(X + Math.cos(a) * g * o, Y + Math.sin(a) * g * o); }); c.stroke();
    range(x, g * 1.02, g * 0.4, 5, 1, 1.4); hall(x, X, g, w * 0.27, 2, true); ground(x, g, earth, 1); for (const p of [0.05, 0.16, 0.95]) pine(x, w * p, g * 1.05, g * k.in(0.36, 0.52)); times(6, () => cloud(x, k.in(0, w), g * k.in(0.96, 1.06), k.in(30, 60), 0.7));
  },
};
export function landmark(x: Ctx, s: Scenery, earth: string, backdrop: (h: number) => void, snow: boolean): boolean { const f = DRAW[s.main as Landmark]; if (f) f(x, s, earth, backdrop, snow); return !!f; }

/** A room of a trade: a quiet wall on the left for the name, the work on the right. */
export function shop(x: Ctx, trade: Trade): void {
  const { c, w, h, g, t, k } = x, D = t.dark, paper = D ? "#d8c49a" : t.wall, wall = D ? "#3a2f29" : "#d3c19c", wood = D ? "#1a1310" : "#4a3626", mid = D ? "#664a33" : "#8a6a48", G = c.createLinearGradient(0, -90, 0, g + 40); G.addColorStop(0, mix(wall, D ? "#000000" : "#fff6dc", D ? 0.35 : 0.3)); G.addColorStop(0.6, wall); G.addColorStop(1, ink(wall, 0)); c.fillStyle = G; c.fillRect(0, -200, w, h + 200);
  const L = w * 0.46, E = w * 0.97, T = g * 0.12; c.fillStyle = ink(wood, D ? 0.22 : 0.13); c.fillRect(0, g * 0.8, w, g * 0.3); c.fillStyle = ink(wood, 0.6); c.fillRect(0, g * 0.8, w, 2.4);
  if (trade === "herbs" || trade === "books") {
    c.fillStyle = mid; c.fillRect(L, T, E - L, g * 0.88); c.strokeStyle = wood; c.lineWidth = 4; c.strokeRect(L, T, E - L, g * 0.88); const herbs = trade === "herbs", nx = Math.max(6, Math.round((E - L) / 26)), ny = herbs ? 6 : 5, cw = (E - L - 6) / nx, ch = (g * 0.88 - 6) / ny;
    times(ny, (j) => {
      if (herbs) return times(nx, (i) => { const X = L + 3 + i * cw, Y = T + 3 + j * ch; c.fillStyle = mix(mid, wood, k.in(0.05, 0.25)); c.fillRect(X + 1.2, Y + 1.2, cw - 2.4, ch - 2.4); c.fillStyle = ink(paper, 0.75); c.fillRect(X + cw * 0.3, Y + ch * 0.18, cw * 0.4, ch * 0.3); c.fillStyle = D ? "#d9a95a" : t.gold; c.beginPath(); c.arc(X + cw / 2, Y + ch * 0.74, 1.7, 0, 7); c.fill(); });
      const Y = T + 3 + (j + 1) * ch; c.fillStyle = wood; c.fillRect(L, Y - 3, E - L, 3);
      for (let X = L + 6; X < E - 34;) { const bw = k.in(5, 15); if (k.r() < 0.55) { times(Math.floor(k.in(2, 5)), (q) => { c.fillStyle = mix(k.pick(["#3d6f82", "#8a6d3c", "#6b5a4a", "#4c7f6c"]), wood, D ? 0.22 : 0.1); c.fillRect(X, Y - 7 - q * 4.6, bw + 12, 4); c.fillStyle = ink(paper, 0.8); c.fillRect(X + bw + 10, Y - 6.4 - q * 4.6, 2, 2.8); }); X += bw + 18; } else { times(3, (q) => { c.fillStyle = mix(paper, mid, 0.2 * q); c.beginPath(); c.arc(X + 4 + q * 7, Y - 7, 3.6, 0, 7); c.fill(); c.fillStyle = wood; c.beginPath(); c.arc(X + 4 + q * 7, Y - 7, 1.1, 0, 7); c.fill(); }); X += 26; } }
    });
  } else if (trade === "forge") {
    shape(x, [[L + 10, g], [L + 22, g * 0.42], [L + 74, g * 0.42], [L + 86, g]], mix(t.roof, mid, 0.3), ink(t.line, 0.6)); c.fillStyle = mix(t.roof, mid, 0.2); c.fillRect(L + 34, -200, 28, g * 0.42 + 200); c.fillStyle = "#3a1208"; c.beginPath(); c.arc(L + 48, g * 0.8, 19, Math.PI, 0); c.lineTo(L + 67, g * 0.92); c.lineTo(L + 29, g * 0.92); c.fill();
    for (const [q, col] of [[1, "#d9471f"], [0.66, "#f4a33c"], [0.34, "#fff0b8"]] as [number, string][]) times(5, (i) => stroke(x, Array.from({ length: 7 }, (_, j): [number, number] => [L + 48 + (i - 2) * 6 * q + Math.sin(j + i) * 1.4, g * 0.92 - j * 4.4 * q]), 8 * q, ink(col, 0.9), 0.25)); glow(x, L + 48, g * 0.82, 120, "#ff8a3c", D ? 0.55 : 0.4);
    const A = w * 0.82; shape(x, [[A - 26, g * 0.86], [A - 12, g * 0.9], [A - 10, g * 1.02], [A + 14, g * 1.02], [A + 11, g * 0.9], [A + 22, g * 0.84], [A - 14, g * 0.84]], mix(t.roof, "#8b979a", 0.25), ink(t.line, 0.6)); times(4, (i) => { const X = w * (0.74 + i * 0.062); stroke(x, [[X, g * 0.16], [X, g * (0.44 + (i % 2) * 0.1)]], 4.5, D ? "#6c7a80" : "#8d9a9c", 0.5); c.fillStyle = D ? "#d9a95a" : t.gold; c.fillRect(X - 5, g * 0.19, 10, 2.4); c.fillStyle = "#8c3a2a"; c.fillRect(X - 1.6, g * 0.1, 3.2, g * 0.09); }); c.fillStyle = wood; c.fillRect(w * 0.71, g * 0.08, w * 0.25, 4);
  } else if (trade === "counter") {
    c.fillStyle = mid; c.fillRect(L, g * 0.66, w - L, g * 0.36); c.fillStyle = wood; c.fillRect(L - 5, g * 0.64, w, 5); c.strokeStyle = wood; c.lineWidth = 2.6; c.beginPath(); for (let X = L + 6; X < w; X += 13) { c.moveTo(X, g * 0.1); c.lineTo(X, g * 0.64); } for (const q of [0.12, 0.36]) { c.moveTo(L, g * q); c.lineTo(w, g * q); } c.stroke(); c.lineWidth = 1; times(Math.ceil((w - L) / 42), (i) => c.strokeRect(L + 10 + i * 42, g * 0.73, 34, g * 0.2));
    const X = w * 0.6, Y = g * 0.6; c.fillStyle = D ? "#3a2c20" : "#efe2c2"; c.fillRect(X, Y - 14, 52, 20); c.strokeStyle = wood; c.lineWidth = 2; c.strokeRect(X, Y - 14, 52, 20); c.fillStyle = "#8c3a2a"; times(8, (i) => { for (const q of [-9, i % 3 ? -1 : -4, 3]) { c.beginPath(); c.ellipse(X + 5 + i * 6, Y + q, 2.3, 1.6, 0, 0, 7); c.fill(); } }); c.fillStyle = D ? "#d9a95a" : t.gold; times(3, (i) => { c.beginPath(); c.ellipse(w * 0.84 + i * 12, Y + 3, 7, 3.6, 0, 0, 7); c.fill(); });
  } else if (trade === "bars") {
    c.fillStyle = D ? "#0c0f12" : "#5d5a50"; c.fillRect(L, g * 0.08, w - L, g * 0.94); glow(x, w * 0.78, g * 0.26, 90, D ? "#7fa7bb" : "#fff6dc", 0.4); c.fillStyle = D ? "#3f6478" : "#dfe6d8"; c.fillRect(w * 0.74, g * 0.18, 34, 20); c.fillStyle = mix(t.foot, "#c9a75a", 0.5); times(60, () => c.fillRect(L + k.in(0, w - L), g * k.in(0.92, 1.02), k.in(6, 16), 1)); c.strokeStyle = wood; c.lineWidth = 6; c.beginPath(); for (let X = L; X < w + 8; X += 21) { c.moveTo(X, g * 0.06); c.lineTo(X, g * 1.02); } for (const q of [0.08, 0.56]) { c.moveTo(L, g * q); c.lineTo(w, g * q); } c.stroke();
  } else if (trade === "kitchen") {
    c.fillStyle = (D ? "#5b4c41" : mix(t.wall, t.roof, 0.3)); c.fillRect(L, g * 0.7, w - L, g * 0.32); for (const X of [L + 46, L + 138]) { c.fillStyle = t.roof; c.beginPath(); c.ellipse(X, g * 0.7, 28, 9, 0, 0, 7); c.fill(); c.fillStyle = "#e0662c"; c.beginPath(); c.arc(X, g * 0.94, 10, Math.PI, 0); c.fill(); glow(x, X, g * 0.9, 50, "#ff8a3c", 0.45); times(3, (i) => stroke(x, Array.from({ length: 12 }, (_, q): [number, number] => [X + (i - 1) * 9 + Math.sin(q * 0.7 + i) * 4, g * 0.66 - q * 7]), 5, ink("#ffffff", 0.28), 0.1)); }
    c.fillStyle = wood; c.fillRect(L, g * 0.12, w - L, 4); times(6, (i) => { const X = L + 18 + i * 34; stroke(x, [[X, g * 0.12], [X, g * 0.2]], 1, wood, 1); c.fillStyle = k.pick(["#a8432c", "#6f7f4e", "#c39a55", "#8a5a3a"]); c.beginPath(); c.ellipse(X, g * 0.27, 6, 11, 0, 0, 7); c.fill(); });
  } else {
    c.fillStyle = mid; c.fillRect(L + 8, g * 0.78, w - L, g * 0.24); c.fillStyle = D ? "#46606a" : "#6f9aa0"; c.beginPath(); c.ellipse((L + w) / 2 + 8, g * 0.78, (w - L) / 2 - 34, g * 0.13, 0, Math.PI, 0); c.fill(); c.fillStyle = mix(paper, "#ffffff", 0.2); c.beginPath(); c.ellipse(L + 62, g * 0.73, 18, 8, 0, 0, 7); c.fill();
    c.fillStyle = D ? "#4a323a" : "#c98d80"; for (const X of [L + 8, w - 34]) { c.fillRect(X, g * 0.16, 30, g * 0.76); c.strokeStyle = ink(t.line, 0.2); c.lineWidth = 1; c.beginPath(); times(5, (i) => { c.moveTo(X + 4 + i * 6, g * 0.16); c.lineTo(X + 4 + i * 6, g * 0.92); }); c.stroke(); } c.strokeStyle = wood; c.lineWidth = 5; c.strokeRect(L + 6, g * 0.12, w, g * 0.9); c.fillStyle = wood; c.fillRect(L, g * 0.1, w, 9); c.fillStyle = ink(t.gold, 0.6); c.fillRect(L, g * 0.1 + 9, w, 1);
  }
  if (trade !== "bars") lantern(x, w * 0.39, g * 0.6, 7); if (D) glow(x, w * 0.39, g * 0.6, g * 0.9, t.glow, 0.34);
}
