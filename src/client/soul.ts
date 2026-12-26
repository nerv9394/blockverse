// One soul in a fight: a drop of wet ink with what its owner carries about it, so that one sees who fights with what and how (owner 2026-12-26: 「想睇敵我如何變招，最好顯示到武功同裝備在魂，可知道怎麼攻防」).
// The way he fights now (剛 快 巧) stands written in it, and the weapon is held accordingly: 剛 over the shoulder, 快 straight at the foe, 巧 low and weaving.
import { lay } from "./drops.js";
import { whoOf } from "./sights.js";
import type { ItemDef } from "../shared/content.js";
import type { NpcDef } from "../shared/npcs.js";

export type Head = "band" | "helmet" | "plume" | "straw" | "cap" | "bald" | "crown" | "ears" | "horns" | "leaf";
/** What is seen of his gear: the weapon and how great it is, armour 0 to 2, what is on the head and the feet, a thing at the belt; feathers and tails of the peoples and the beasts. */
export interface Gear { arm?: string; great: number; plate: 0 | 1 | 2; head?: Head; boots?: boolean; charm?: boolean; wings?: boolean; tail?: boolean; beast?: boolean }
export interface Hues { me: string; foe: string; x1: string; x2: string; x3: string; x4: string; x5: string; x6: string; ink: string; paper: string; /** Weapons, armour and the line: ink by day, pale by night. */ steel: string }
const PEOPLE: Record<string, Partial<Gear>> = { yumin: { wings: true }, qingqiu: { head: "ears", tail: true }, jiuli: { head: "horns" }, sylvan: { head: "leaf" }, jiaoren: { tail: true } };
const great = (damage = 0): number => Math.min(1, damage / 90);
export function gearOfPlayer(race: string, weapon: { kind: string; damage: number } | undefined, worn: ItemDef[]): Gear {
  const at = (s: string) => worn.find((x) => (x.slot ?? "body") === s), body = at("body")?.armor ?? 0, h = at("head"), own = PEOPLE[race] ?? {}, head: Head | undefined = own.head ?? (!h ? "band" : /笠|帽|straw|hat/i.test(h.name) ? "straw" : /冠|crown/i.test(h.name) ? "crown" : /箍|巾|band/i.test(h.name) ? "band" : (h.armor ?? 0) >= 5 ? "plume" : "helmet");
  return { ...own, arm: weapon?.kind, great: great(weapon?.damage), plate: body >= 8 ? 2 : body > 0 ? 1 : 0, head, boots: !!at("feet"), charm: !!at("charm") };
}
export function gearOfNpc(def: NpcDef, weapon: { kind: string; damage: number } | undefined): Gear {
  const w = whoOf(def), beast = ["shou", "she", "qin", "yu"].includes(w), head: Record<string, Head> = { bing: "helmet", jiang: "plume", seng: "bald", zhou: "straw", nong: "straw", ke: "straw", guan: "cap", shusheng: "cap", daoshi: "crown", xian: "crown", shou: "ears" };
  return { arm: weapon?.kind, great: great(weapon?.damage), plate: w === "jiang" ? 2 : w === "bing" ? 1 : 0, head: head[w] ?? (beast ? undefined : "band"), boots: w === "jiang", charm: w === "seng" || w === "xian", ...(beast ? { beast: true, tail: w === "shou", wings: w === "qin" } : {}) };
}

const rad = Math.PI / 180;
export interface Pose { x: number; y: number; r: number; dir: number; /** The weapon: its angle up from the line at the foe, how far it is thrust, and how bent (a whip). */ w: number; reach: number; bend: number; fist: number; t: number; seed: number; way: string; stamp: number; run: number; guard: number }
/** What he strikes with, in ink; its head has a touch of his side's colour. */
function arm(c: CanvasRenderingContext2D, g: Gear, p: Pose, hue: string, ink: string): void {
  const k = p.r / 15 * (0.92 + 0.34 * g.great); c.save(); c.translate(p.x + p.dir * p.r * (0.55 + p.reach), p.y + p.r * 0.1); c.scale(p.dir, 1); c.rotate(-p.w * rad); c.scale(k, k); c.fillStyle = c.strokeStyle = ink; c.lineCap = "round"; c.lineJoin = "round"; c.globalAlpha = 0.92;
  const shape = (...q: number[]): void => { c.beginPath(); c.moveTo(q[0]!, q[1]!); for (let i = 2; i < q.length; i += 4) c.quadraticCurveTo(q[i]!, q[i + 1]!, q[i + 2]!, q[i + 3]!); c.closePath(); c.fill(); }, bar = (a: number, b: number, w: number): void => { c.lineWidth = w; c.beginPath(); c.moveTo(a, 0); c.lineTo(b, 0); c.stroke(); }, tassel = (x: number, n = 5): void => { c.save(); c.fillStyle = hue; c.translate(x, 0); for (let i = 0; i < n; i++) { const s = Math.sin(p.t / 180 + i) * 2; c.beginPath(); c.moveTo(0, -1); c.quadraticCurveTo(-5, 3 + i, -8 + s + i * 1.6, 8 + i * 0.6); c.quadraticCurveTo(-3, 4, 1.4, 1); c.fill(); } c.restore(); };
  switch (g.arm) {
    case "sword": bar(-6, 2, 2.6); shape(3, -4.4, 4.6, 0, 3, 4.4, 1.6, 0, 3, -4.4); shape(4, -2.2, 24, -2.4, 38, 0, 24, 2.4, 4, 2.2); tassel(-6); break;
    case "blade": bar(-7, 2, 3); shape(3, -3, 22, -5, 37, -7.6, 28, 3.6, 3, 2.6); c.fillRect(1.6, -4, 2, 8); tassel(-7, 3); break;
    case "spear": bar(-24, 34, 2.3); shape(33, -3.4, 40, -2.4, 47, 0, 40, 2.4, 33, 3.4); tassel(33, 6); break;
    case "staff": bar(-25, 32, 3.6); c.fillStyle = hue; c.fillRect(24, -2.2, 4, 4.4); c.fillRect(-20, -2.2, 4, 4.4); break;
    case "hammer": bar(-8, 24, 3); shape(20, -9.6, 34, -12, 35, 0, 34, 12, 20, 9.6, 17, 0, 20, -9.6); break;
    case "whip": c.lineWidth = 3; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.stroke(); for (const [w, a] of [[2.8, 1], [1.5, 1.02]] as const) { c.lineWidth = w; c.beginPath(); c.moveTo(4, 0); c.bezierCurveTo(16, -13 * p.bend * a, 28, 15 * p.bend * a, 43, -3 * p.bend); c.stroke(); } break;
    case "archery": c.lineWidth = 3; c.beginPath(); c.arc(-3, 0, 17, -1.15, 1.15); c.stroke(); c.lineWidth = 0.8; c.beginPath(); c.moveTo(4, -15.5); c.lineTo(4 - 9 * p.fist, 0); c.lineTo(4, 15.5); c.stroke(); break;
  }
  c.restore();
  if (!g.arm) for (const i of [0, 1]) { // bare hands, or claws: two small drops before him
    const f = i ? Math.max(0, -p.fist) : Math.max(0, p.fist), up = p.guard * (i ? -0.5 : 0.3), a = (p.w * 0.5 + (i ? 26 : -20)) * rad, d = p.r * (1.18 + p.reach * 0.7 + 1.1 * f), x = p.x + p.dir * Math.cos(a) * d, y = p.y - Math.sin(a) * d * 0.8 + up * p.r + p.r * 0.15, q = p.r * (0.42 + 0.2 * f + 0.1 * p.guard);
    if (g.beast) { c.save(); c.translate(x, y); c.scale(p.dir, 1); c.fillStyle = ink; c.globalAlpha = 0.9; for (const j of [-1, 0, 1]) { c.beginPath(); c.moveTo(-4, j * 3 - 1.6); c.quadraticCurveTo(4, j * 4 - 2.4, 9 + 4 * f, j * 4.4 + 2.6); c.quadraticCurveTo(3, j * 4, -4, j * 3 + 1.6); c.fill(); } c.restore(); }
    else { lay(c, "wet", p.seed + i, ink, x, y, q, i, 0.92); lay(c, "soft", p.seed + i, hue, x, y, q * 1.3, i, 0.6); }
  }
}
export function drawSoulOf(c: CanvasRenderingContext2D, g: Gear, p: Pose, hue: string, h: Hues): void {
  const { x, y, r, dir, t } = p, pulse = 0.5 + 0.5 * Math.sin(t / 300 + p.seed), ink = h.steel;
  // behind him: wings, a tail
  if (g.wings) for (let i = 0; i < 6; i++) { const a = (118 + i * 13 + Math.sin(t / 170) * 8) * rad, l = r * (2.5 - i * 0.2), bx = x + dir * Math.cos(a) * l, by = y - Math.sin(a) * l; c.globalAlpha = 0.8 - i * 0.07; c.fillStyle = ink; c.beginPath(); c.moveTo(x - dir * r * 0.4, y - r * 0.2); c.quadraticCurveTo((x + bx) / 2 - dir * 3, (y + by) / 2 - 5, bx, by); c.quadraticCurveTo((x + bx) / 2, (y + by) / 2 + 3, x - dir * r * 0.4, y + r * 0.2); c.fill(); }
  if (g.tail) for (let i = 0; i < 5; i++) lay(c, "soft", p.seed + i, hue, x - dir * r * (1 + i * 0.32), y + r * (0.5 - i * 0.2 + 0.18 * Math.sin(t / 240 - i * 0.7)), r * (0.62 - i * 0.06), i, 0.75);
  lay(c, "soft", p.seed, hue, x, y, r * (1.85 + 0.1 * pulse), t / 2600 + p.seed, 0.46); lay(c, "wet", p.seed + 1, hue, x, y, r * 1.12, t / 1700, 0.95); lay(c, "soft", p.seed + 3, h.ink, x + r * 0.1, y + r * 0.2, r * 1.05, -t / 1100, 0.42);
  // armour: scales round the lower half; heavy, a second row and a shoulder
  if (g.plate) for (let row = 0; row < g.plate; row++) for (let i = 0; i < 5; i++) { const a = (18 + i * 36) * rad, R = r * (1.14 + row * 0.24); c.save(); c.translate(x + Math.cos(a) * R, y + Math.sin(a) * R); c.rotate(a); c.globalAlpha = 0.9; c.fillStyle = ink; c.beginPath(); c.moveTo(-r * 0.14, -r * 0.3); c.quadraticCurveTo(r * 0.26, -r * 0.2, r * 0.18, 0); c.quadraticCurveTo(r * 0.26, r * 0.2, -r * 0.14, r * 0.3); c.fill(); c.globalAlpha = 0.8; c.fillStyle = h.paper; c.fillRect(r * 0.02, -0.7, r * 0.09, 1.4); c.restore(); }
  // the head
  const top = y - r * 0.92; c.fillStyle = ink; c.globalAlpha = 0.93; const lump = (...q: number[]): void => { c.beginPath(); c.moveTo(x + dir * q[0]! * r, top + q[1]! * r); for (let i = 2; i < q.length; i += 4) c.quadraticCurveTo(x + dir * q[i]! * r, top + q[i + 1]! * r, x + dir * q[i + 2]! * r, top + q[i + 3]! * r); c.fill(); };
  switch (g.head) {
    case "helmet": case "plume": lump(-0.86, 0.5, -0.8, -0.42, 0, -0.44, 0.8, -0.42, 0.86, 0.5, 0, 0.14, -0.86, 0.5); lump(-0.1, -0.4, 0, -0.9, 0.1, -0.4); if (g.head === "plume") { c.fillStyle = hue; for (let i = 0; i < 3; i++) lump(0.04, -0.72, -0.5, -1.4 - i * 0.12, -1.15 - i * 0.1, -0.7 + i * 0.24 + 0.1 * Math.sin(t / 200 + i), -0.5, -0.95, -0.06, -0.6); } break;
    case "straw": lump(-1.35, 0.42, -0.5, -0.2, 0, -0.72, 0.5, -0.2, 1.35, 0.42, 0, 0.16, -1.35, 0.42); break;
    case "crown": lump(-0.3, 0.02, -0.36, -0.5, -0.1, -0.62, 0.3, -0.6, 0.26, 0.02); c.fillRect(x - r * 0.62, top - r * 0.3, r * 1.24, 1.4); break;
    case "cap": lump(-0.58, 0.16, -0.62, -0.56, -0.3, -0.56, 0.5, -0.66, 0.56, 0.16); lump(-0.5, -0.1, -1.1, 0.1, -1.3, 0.7 + 0.08 * Math.sin(t / 240), -1, 0.1, -0.5, 0.06); break;
    case "band": c.fillStyle = hue; lump(-0.76, 0.42, 0, 0.12, 0.8, 0.34, 0, 0.32, -0.76, 0.6); c.fillStyle = ink; for (const i of [0, 1]) lump(-0.74, 0.44, -1.3, 0.2 + i * 0.3, -1.75, 0.5 + i * 0.35 + 0.16 * Math.sin(t / 190 + i), -1.2, 0.5 + i * 0.2, -0.74, 0.62); break;
    case "ears": for (const i of [-1, 1]) lump(i * 0.24, 0.12, i * 0.3, -0.5, i * 0.62, -0.72, i * 0.78, -0.2, i * 0.72, 0.3); break;
    case "horns": for (const i of [-1, 1]) lump(i * 0.34, 0.12, i * 1.3, 0.1, i * 1.02, -0.92, i * 0.9, -0.1, i * 0.42, -0.14); break;
    case "leaf": c.fillStyle = hue; for (const i of [-1, 0, 1]) lump(i * 0.12, 0.08, i * 0.7 - 0.24, -0.4, i * 0.74, -0.86, i * 0.7 + 0.26, -0.3, i * 0.12 + 0.05, 0.08); break;
    case "bald": break;
  }
  if (g.charm) for (let i = 0; i < 6; i++) { const a = (35 + i * 22) * rad; c.globalAlpha = 0.95; c.fillStyle = ink; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86, r * 0.13, 0, 7); c.fill(); }
  if (g.boots || p.run > 0.02) for (const i of [0, 1]) { const s = Math.sin(p.run * 6.283 + i * 3.1416); c.globalAlpha = g.boots ? 0.95 : 0.5; c.fillStyle = ink; c.beginPath(); c.ellipse(x + dir * r * (0.1 + 0.55 * s), y + r * 1.12 - Math.max(0, Math.cos(p.run * 6.283 + i * 3.1416)) * r * 0.3, r * 0.34, r * 0.17, 0, 0, 7); c.fill(); }
  arm(c, g, p, hue, ink);
  // his way, written in him; as it changes, it is stamped large
  if (p.way) { const s = p.stamp < 1 ? 1 + 1.5 * (1 - p.stamp) ** 2 : 1; c.globalAlpha = 1; c.fillStyle = h.steel === h.ink ? h.paper : h.ink; c.font = `700 ${Math.round(r * 1.08 * s)}px ${/[a-z]/i.test(p.way) ? "Georgia, serif" : getComputedStyle(document.body).fontFamily}`; c.textAlign = "center"; c.textBaseline = "middle"; if (s > 1.05) { c.strokeStyle = hue; c.lineWidth = 3; c.strokeText(p.way, x, y + r * 0.05); } c.fillText(p.way, x, y + r * 0.05); }
  c.globalAlpha = 1;
}
