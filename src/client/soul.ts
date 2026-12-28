// One soul in a fight: a drop of wet ink with what its owner carries about it, so that one sees who fights with what and how (owner 2026-12-26: 「想睇敵我如何變招，最好顯示到武功同裝備在魂，可知道怎麼攻防」).
// The way he fights now (剛 快 巧) stands written in it, and the weapon is held accordingly: 剛 over the shoulder, 快 straight at the foe, 巧 low and weaving.
import { blend, lay, washed } from "./drops.js";
import { round } from "./flare.js";
import { whoOf } from "./sights.js";
import { C as Content, type ItemDef } from "../shared/content.js";
import { LOOKS_BY_NAME, type Fx } from "../shared/data/looks.js";
import { isForm, type Form } from "../shared/forms.js";
import { drawWay } from "./ways.js";
import { pinOfItem } from "../shared/data/pin.js";
import type { NpcDef } from "../shared/npcs.js";

export type Head = "band" | "helmet" | "plume" | "straw" | "cap" | "bald" | "crown" | "ears" | "horns" | "leaf" | "phoenix" | "trident";
/** What is seen of his gear: the weapon and how great it is, armour 0 to 2, what is on the head and the feet, a thing at the belt; feathers and tails of the peoples and the beasts. */
export interface Gear { arm?: string; great: number; plate: 0 | 1 | 2; head?: Head; boots?: boolean; charm?: boolean; wings?: boolean; tail?: boolean; beast?: boolean;
  /** What is seen of each thing besides its shape (data/looks.ts): the weapon's, the coat's, that at the belt; shoes one is quick in; three such things or more. */
  fx?: Fx; coat?: Fx; token?: Fx; swift?: boolean; splendid?: boolean;
  /** 齊天大聖: a red cloak and a long tail, as nobody else has. */
  sage?: boolean;
  /** The grades (品階, 0 to 8) of what he strikes with and of what he wears on the body. */
  pin?: number; mail?: number }
export type Tint = "fire" | "ice" | "thunder" | "dragon" | "gold" | "blood" | "wind";
/** The colours of the grades (品階, data/pin.ts), 白 to 黑. */
export type PinHue = "p1" | "p2" | "p3" | "p4" | "p5" | "p6" | "p7" | "p8";
export const pinHue = (n: number | undefined): PinHue | undefined => (n && n > 0 ? `p${Math.min(8, n)}` as PinHue : undefined);
export interface Hues extends Record<Tint | PinHue | `w-${Form}`, string> { me: string; foe: string; x1: string; x2: string; x3: string; x4: string; x5: string; x6: string; x7: string; x8: string; x9: string; x10: string; ink: string; paper: string; /** Weapons, armour and the line: ink by day, pale by night. */ steel: string }
const PEOPLE: Record<string, Partial<Gear>> = { yumin: { wings: true }, qingqiu: { head: "ears", tail: true }, jiuli: { head: "horns" }, sylvan: { head: "leaf" }, jiaoren: { tail: true } };
/** The colours, as the hour has them (theme.css). */
export const HUES: Hues = { me: "#1d6a57", foe: "#b0321c", x1: "#3a3a3a", x2: "#2f5a96", x3: "#8a6420", x4: "#6a3f8e", x5: "#a8386f", x6: "#5f4630", x7: "#0f7486", x8: "#6f7a14", x9: "#c0581c", x10: "#3d4296", ink: "#1b1b1a", paper: "#f4f2ec", steel: "#14100e", fire: "#c4622a", ice: "#4f8bb0", thunder: "#6f5fb0", dragon: "#2c7d68", gold: "#b08428", blood: "#8f2a22", wind: "#73858a", p1: "#ffffff", p2: "#e0b41e", p3: "#3f78cc", p4: "#2f9a62", p5: "#9350bd", p6: "#ec7f22", p7: "#d3352a", p8: "#0b0b0b", "w-gang": "#b5541c", "w-kuai": "#1f6fb2", "w-qiao": "#7a3fa0" };
const NAMES: Record<keyof Hues, string> = { me: "--mine", foe: "--his", x1: "--third", x2: "--fourth", x3: "--fifth", x4: "--sixth", x5: "--seventh", x6: "--eighth", x7: "--ninth", x8: "--tenth", x9: "--eleventh", x10: "--twelfth", ink: "--soul", paper: "--spark", steel: "--steel", fire: "--fx-fire", ice: "--fx-ice", thunder: "--fx-thunder", dragon: "--fx-dragon", gold: "--fx-gold", blood: "--fx-blood", wind: "--fx-wind", p1: "--bead1", p2: "--bead2", p3: "--bead3", p4: "--bead4", p5: "--bead5", p6: "--bead6", p7: "--bead7", p8: "--bead8", "w-gang": "--way-gang", "w-kuai": "--way-kuai", "w-qiao": "--way-qiao" };
export function huesNow(): Hues { const v = getComputedStyle(document.body); return Object.fromEntries(Object.entries(NAMES).map(([k, n]) => [k, v.getPropertyValue(n).trim() || HUES[k as keyof Hues]])) as unknown as Hues; }
export const TINT: Partial<Record<Fx, Tint>> = { fire: "fire", ice: "ice", thunder: "thunder", dragon: "dragon", snake: "dragon", swords: "gold", gold: "gold", blood: "blood", water: "ice", wind: "wind", quake: "wind", silk: "wind" };
/** A thing's own look, or what its wounds are like. */
const fxOf = (i: ItemDef | undefined): Fx | undefined => i?.fx ?? (!i?.leaves ? undefined : i.leaves.id === "bleed" ? "blood" : i.leaves.id === "tangled" ? "silk" : "quake");
const armsByName = new Map<string, { fx?: Fx; pin: number }>();
const great = (damage = 0): number => Math.min(1, damage / 90);
export function gearOfPlayer(race: string, weapon: { kind: string; damage: number } | undefined, worn: ItemDef[], held?: ItemDef, sigil?: Fx): Gear {
  const at = (s: string) => worn.find((x) => (x.slot ?? "body") === s), body = at("body")?.armor ?? 0, h = at("head"), own = PEOPLE[race] ?? {}, head: Head | undefined = own.head ?? (!h ? "band" : /笠|帽|straw|hat/i.test(h.name) ? "straw" : /三叉|金冠|trident/i.test(h.name) ? "trident" : /冠|crown/i.test(h.name) ? "crown" : /箍|巾|band/i.test(h.name) ? "band" : (h.armor ?? 0) >= 5 ? "plume" : "helmet");
  return { ...own, arm: weapon?.kind, great: great(weapon?.damage), plate: body >= 8 ? 2 : body > 0 ? 1 : 0, head, boots: !!at("feet"), charm: !!at("charm"), fx: sigil ?? (weapon ? fxOf(held) : undefined), pin: weapon && held ? pinOfItem(held) : 0, mail: at("body") ? pinOfItem(at("body")!) : 0, coat: at("body")?.fx, token: at("charm")?.fx, swift: (at("feet")?.gives?.dodge ?? 0) >= 5, splendid: [fxOf(held), at("body")?.fx, at("charm")?.fx, (h?.armor ?? 0) >= 4, (at("feet")?.gives?.dodge ?? 0) >= 8].filter(Boolean).length >= 4 };
}
/** 齊天大聖, dressed by the old novel's words: a crown with two long plumes, gold mail, shoes for walking on clouds (owner 2026-12-28: 「大聖應有大聖特殊裝束，一看就知」). */
export const SAGE: Partial<Gear> = { sage: true, head: "phoenix", plate: 2, coat: "gold", boots: true, charm: false };
export function gearOfNpc(def: NpcDef, weapon: { kind: string; damage: number; name?: string } | undefined): Gear {
  const n = weapon?.name ?? ""; if (n && !armsByName.has(n)) { const i = Content.items.find((x) => !!x.weapon && x.name === n); armsByName.set(n, { fx: fxOf(i) ?? LOOKS_BY_NAME.find(([re]) => re.test(n))?.[1], pin: i ? pinOfItem(i) : pinOfItem({ id: "", name: n, places: null, weapon: weapon as ItemDef["weapon"] }) }); }
  const w = whoOf(def), beast = ["shou", "she", "qin", "yu"].includes(w), head: Record<string, Head> = { bing: "helmet", jiang: "plume", seng: "bald", zhou: "straw", nong: "straw", ke: "straw", guan: "cap", shusheng: "cap", daoshi: "crown", xian: "crown", shou: "ears" };
  return { arm: weapon?.kind, great: great(weapon?.damage), fx: armsByName.get(n)?.fx, pin: armsByName.get(n)?.pin, plate: w === "jiang" ? 2 : w === "bing" ? 1 : 0, head: head[w] ?? (beast ? undefined : "band"), boots: w === "jiang", charm: w === "seng" || w === "xian", ...(beast ? { beast: true, tail: w === "shou", wings: w === "qin" } : {}) };
}

const rad = Math.PI / 180;
/** Ink is black at any hour (owner 2026-12-24: 「晚上黑白太鬼異」): by night, when lines and blades are pale, he and what he wears stay dark, with a little moonlight behind them. */
const sumi = (h: Hues): string => (/^#[89a-f]/i.test(h.steel) ? "#141a24" : h.steel);
export interface Pose { x: number; y: number; r: number; dir: number; /** The weapon: its angle up from the line at the foe, how far it is thrust, and how bent (a whip). */ w: number; reach: number; bend: number; fist: number; t: number; seed: number; way: string; stamp: number; run: number; guard: number; /** 弓步 as he strikes, 0 to 1, and feet drawn up off the ground. */ lunge?: number; air?: number;
  /** 架式: how he stands while he waits (`STANDS`); as he strikes and as he guards it goes over into the stances for that. */ stand?: Stand }
/** 架式 (owner 2026-12-28: 「小人還是要擺一下架式，如果不明顯，可能要修改一下小人」: a ball on two feet could not take one, so he has short arms and legs now). All in his own sizes from his middle, the foe on the right:
 *  the feet, how far the front one is lifted, how low he sits, how he leans and stands off, where the hand with the weapon is, and where the other. */
export interface Stand { front: number; back: number; lift: number; sink: number; lean: number; off: number; hx: number; hy: number; ox: number; oy: number }
const stand = (front: number, back: number, lift: number, sink: number, lean: number, off: number, hx: number, hy: number, ox: number, oy: number): Stand => ({ front, back, lift, sink, lean, off, hx, hy, ox, oy });
export const STANDS: Record<Form | "free" | "strike" | "guard", Stand> = {
  // (the four small souls keep close to him: owner 2026-12-28, 「手腳可以再貼身一點」)
  free: stand(0.36, -0.36, 0, 0, 0, 0, 0.94, 0.16, -0.94, 0.22),
  gang: stand(0.58, -0.58, 0, 0.06, 0, 0, 0.88, -0.32, 0.92, 0.42), // 馬步: planted wide and low, the weapon at the shoulder, a palm before him
  kuai: stand(0.64, -0.68, 0, 0.03, 0.2, 0.08, 1, 0.06, -1.02, -0.2), // 弓步: all of him one line at the foe, the other hand drawn out behind
  qiao: stand(0.46, -0.12, 0.26, -0.06, -0.2, -0.08, 0.92, 0.28, -0.72, -0.86), // 虛步提膝: on one foot, leaning away, the weapon low and a hand up behind his head
  strike: stand(0.7, -0.74, 0, 0.03, 0.18, 0.08, 0.98, 0, -1, -0.1),
  guard: stand(0.4, -0.58, 0, 0.03, -0.16, -0.08, 0.88, -0.32, 0.9, 0.2),
};
export function mixStand(a: Stand, b: Stand, k: number): Stand { if (k <= 0) return a; const v = Math.min(1, k), o = { ...a }; for (const n of Object.keys(a) as (keyof Stand)[]) o[n] = a[n] + (b[n] - a[n]) * v; return o; }
/** How he stands at this moment, all told. */
const standing = (p: Pose): Stand => mixStand(mixStand(p.stand ?? STANDS.free, STANDS.strike, p.lunge ?? 0), STANDS.guard, p.guard);
/** Where the hand with the weapon is. */
const handAt = (g: Gear, p: Pose): [number, number] => { if (g.beast) return [p.x + p.dir * p.r * (0.55 + p.reach), p.y + p.r * 0.1]; const s = standing(p); return [p.x + p.dir * p.r * (s.off + s.hx + p.reach), p.y + p.r * (s.hy + s.sink)]; };
/** A hand or a foot: a small soul like himself, that goes with him; what would join it to him is not seen (owner 2026-12-28: 「手腳你當四個細魂處理，當魂是手掌、腳掌，肢節當隱形」; limbs drawn as limbs
 *  were refused four times: too long, too odd, too solid). */
function mote(c: CanvasRenderingContext2D, x: number, y: number, r: number, hue: string, h: Hues, seed: number, t: number, flat = 1, turn = 0): void {
  const own = blend(hue, sumi(h), 0.42); lay(c, "soft", seed, own, x, y, r * 1.6, turn || t / 2600 + seed, 0.4, flat); lay(c, "wet", seed + 1, own, x, y, r * 1.12, turn || seed, 1, flat); lay(c, "wet", seed + 2, sumi(h), x - r * 0.12, y + r * 0.16, r * 0.8, seed, 0.6, flat);
}
/** How long each kind is, drawn, and how large it is for a soul of this size. */
const LONG: Record<string, number> = { sword: 34, blade: 37, spear: 47, staff: 32, hammer: 34, whip: 43, archery: 17 };
const scaleOf = (g: Gear, r: number): number => r / 15 * (0.92 + 0.34 * g.great);
/** Where the middle of the blade and its point are, for the light it leaves behind it. */
export function edge(g: Gear, p: Pose): [number, number, number, number] | undefined {
  if (!g.arm || g.arm === "archery") return undefined; const k = scaleOf(g, p.r) * LONG[g.arm]!, [x, y] = handAt(g, p), a = p.w * rad, C = Math.cos(a) * p.dir * k, Sn = Math.sin(a) * k;
  return [x + C * 0.45, y - Sn * 0.45, x + C, y - Sn];
}
/** The look of a famous weapon, along it: drawn where it lies, point to the right. */
function shine(c: CanvasRenderingContext2D, fx: Fx, long: number, p: Pose, h: Hues): void {
  const t = p.t, of = (i: number, every: number): number => (t / every + i * 0.618 + p.seed) % 1, at = (i: number): number => long * (0.25 + 0.75 * ((i * 0.381966 + 0.1) % 1)), line = (w: number, col: string, a: number, f: (u: number) => number, from = 0.1): void => { c.strokeStyle = col; c.globalAlpha = a; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 14; i++) { const u = i / 14, x = long * (from + (1.02 - from) * u); if (i) c.lineTo(x, f(u)); else c.moveTo(x, f(u)); } c.stroke(); };
  const up = Math.cos(p.w * rad) >= 0 ? -1 : 1; // flames go up, drops down, however it is held
  switch (fx) {
    case "fire": for (let i = 0; i < 9; i++) { const u = of(i, 620), x = at(i), s = 5.4 * (1 - u), y = up * (1 + 13 * u); c.globalAlpha = 0.75 * (1 - u); c.fillStyle = i % 3 ? h.fire : h.gold; c.beginPath(); c.moveTo(x - s * 0.55, y); c.quadraticCurveTo(x - s * 0.6, y + up * s, x + Math.sin(t / 90 + i) * 2, y + up * s * 2.3); c.quadraticCurveTo(x + s * 0.7, y + up * s, x + s * 0.55, y); c.fill(); } line(1.6, h.fire, 0.6, () => 0); break;
    case "ice": line(1.5, h.ice, 0.75, () => up * 1.6); for (let i = 0; i < 6; i++) { const u = of(i, 1500), x = at(i), y = Math.sin(i * 5) * 7 - up * 7 * u, s = 2.7 * Math.sin(Math.PI * u); c.globalAlpha = 0.85 * Math.sin(Math.PI * u); c.fillStyle = h.ice; c.beginPath(); c.moveTo(x, y - s * 1.6); c.lineTo(x + s, y); c.lineTo(x, y + s * 1.6); c.lineTo(x - s, y); c.fill(); } break;
    case "thunder": { const n = Math.floor(t / 85); for (const j of [0, 1]) { const f = (i: number) => (((Math.sin((n + j * 7) * 12.9 + i * 78.2) * 43758.5) % 1) - 0) * 7; c.strokeStyle = j ? h.thunder : h.gold; c.globalAlpha = (n + j) % 3 ? 0.85 : 0.25; c.lineWidth = j ? 1.7 : 1; c.beginPath(); c.moveTo(long * 0.2, 0); for (let i = 1; i <= 6; i++) c.lineTo(long * (0.2 + 0.15 * i), i === 6 ? 0 : f(i)); c.stroke(); } break; }
    case "dragon": { // one coil of wet ink along the blade, thick in the middle, a gold line on its back, and a head: brow, jaw, two whiskers that stream back
      const f = (u: number): number => (5.4 - 2.4 * u) * Math.sin(u * 10.5 - t / 230), n = 26; for (let i = 0; i < n; i++) { const u = i / n, x = long * (0.12 + 0.84 * u), w = 3.1 * Math.sin(Math.PI * (0.12 + 0.72 * u)); lay(c, "wet", i, h.dragon, x, f(u), w, i, 0.9); if (i % 2) lay(c, "soft", i, h.ink, x, f(u) + w * 0.45, w * 0.7, 0, 0.45); }
      line(0.9, h.gold, 0.8, (u) => f((u - 0.1) / 0.92) - 1.5, 0.14);
      c.save(); c.translate(long * 0.97, f(1)); c.scale(0.78, 0.78); c.rotate(-0.12 + 0.12 * Math.sin(t / 230)); c.globalAlpha = 0.95; c.fillStyle = h.dragon; c.beginPath(); c.moveTo(-5, -2.6); c.quadraticCurveTo(-1, -6, 3, -3.4); c.quadraticCurveTo(8, -3.4, 11, -0.6); c.lineTo(5.5, 0.2); c.quadraticCurveTo(8, 1.6, 9, 3); c.quadraticCurveTo(3, 4, -4.5, 2.8); c.closePath(); c.fill();
      c.fillStyle = h.gold; c.beginPath(); c.arc(2.4, -1.7, 0.95, 0, 7); c.fill(); c.strokeStyle = h.dragon; c.lineCap = "round"; for (const [w, y0, x1, y1, x2, y2] of [[1.6, -3, -4, -9, -11, -9.5], [1.4, -3.4, -1, -8.4, -7, -11.5], [0.8, 0, 6, 6, -5, 8 + Math.sin(t / 200)]] as const) { c.lineWidth = w; c.beginPath(); c.moveTo(y0 === 0 ? 8 : -1, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.stroke(); }
      c.restore(); break; }
    case "water": for (const j of [0, 1, 2]) line(1.7 - j * 0.4, j === 1 ? h.wind : h.ice, 0.85 - j * 0.2, (u) => (3.4 + j) * Math.sin(u * 9 - t / 190 + j * 1.5) * (0.4 + u * 0.6)); for (let i = 0; i < 4; i++) { const u = of(i, 900); c.globalAlpha = 0.85 * (1 - u); c.fillStyle = h.ice; c.beginPath(); c.arc(at(i), -up * (3 + 13 * u * u), 1.7, 0, 7); c.fill(); } break;
    case "snake": line(2, h.dragon, 0.8, (u) => 3 * Math.sin(u * 14 - t / 160) * u, 0.4); break;
    case "swords": for (const [i, a] of [-0.42, -0.21, 0.21, 0.42].entries()) { const q = 0.75 + 0.25 * Math.sin(t / 240 + i); c.save(); c.rotate(a * (0.8 + 0.2 * Math.sin(t / 700))); c.globalAlpha = 0.42 * q; c.fillStyle = i % 2 ? h.gold : h.ice; c.beginPath(); c.moveTo(long * 0.2, -1.5); c.lineTo(long * 0.95, -1); c.lineTo(long * 1.08, 0); c.lineTo(long * 0.95, 1); c.lineTo(long * 0.2, 1.5); c.fill(); c.restore(); } line(1.2, h.gold, 0.7, () => 0); break;
    case "blood": line(1.3, h.blood, 0.75, () => -up * 1.8, 0.3); for (let i = 0; i < 3; i++) { const u = of(i, 1100); c.globalAlpha = 0.8 * (1 - u); c.fillStyle = h.blood; c.beginPath(); c.arc(at(i + 1), -up * (3 + 12 * u * u), 1.5, 0, 7); c.fill(); } break;
    case "wind": for (let i = 0; i < 4; i++) { const u = of(i, 780), x = long * (1.1 - 1.1 * u), y = (i % 2 ? 1 : -1) * (4 + 3 * Math.sin(i)); c.globalAlpha = 0.7 * Math.sin(Math.PI * u); c.strokeStyle = h.wind; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x + 7, y * 0.5); c.quadraticCurveTo(x, y * 1.4, x - 9, y); c.stroke(); } break;
    case "quake": for (let i = 0; i < 3; i++) { const u = of(i, 900); c.globalAlpha = 0.6 * (1 - u); c.strokeStyle = h.wind; c.lineWidth = 1.5; c.beginPath(); c.arc(long * 0.9, 0, 6 + 10 * u, -0.9, 0.9); c.stroke(); } break;
    case "silk": for (let i = 0; i < 4; i++) line(0.7, h.wind, 0.7, (u) => 7 * u * Math.sin(u * 5 + t / 260 + i * 1.6), 0.3); break;
    case "gold": line(1.1, h.gold, 0.75, () => 0); for (let i = 0; i < 3; i++) { const u = of(i, 1300), s = 3.4 * Math.sin(Math.PI * u), x = at(i + 2); c.globalAlpha = 0.9; c.strokeStyle = h.gold; c.lineWidth = 1; c.beginPath(); c.moveTo(x - s, -2); c.lineTo(x + s, -2); c.moveTo(x, -2 - s); c.lineTo(x, -2 + s); c.stroke(); } break;
  }
  c.globalAlpha = 1;
}
/** 飛白: where the brush ran dry, along the shape just filled. */
function dry(c: CanvasRenderingContext2D, from: number, long: number, wide: number, seed: number): void {
  const a = c.globalAlpha; c.save(); c.clip(); c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 7; i++) { const v = Math.abs(Math.sin(seed * 3.1 + i * 12.9)), y = (i / 6 - 0.5) * wide * 1.1; c.globalAlpha = 0.16 + 0.34 * v; c.lineWidth = 0.35 + 0.5 * v; c.beginPath(); c.moveTo(from + long * (0.2 + 0.4 * v), y); c.lineTo(from + long * (0.65 + 0.5 * Math.abs(Math.sin(i * 7.7))), y * 0.7); c.stroke(); } c.restore(); c.globalAlpha = a;
}
/** What he strikes with, in ink; its head has a touch of his side's colour. */
function arm(c: CanvasRenderingContext2D, g: Gear, p: Pose, hue: string, ink: string, h: Hues): void {
  const k = scaleOf(g, p.r); c.save(); c.translate(...handAt(g, p)); c.scale(p.dir, 1); c.rotate(-p.w * rad); c.scale(k, k); c.fillStyle = c.strokeStyle = ink; c.lineCap = "round"; c.lineJoin = "round"; c.globalAlpha = 0.92;
  const shape = (...q: number[]): void => { c.beginPath(); c.moveTo(q[0]!, q[1]!); for (let i = 2; i < q.length; i += 4) c.quadraticCurveTo(q[i]!, q[i + 1]!, q[i + 2]!, q[i + 3]!); c.closePath(); c.fill(); dry(c, q[0]!, 30, 7, p.seed + q.length); }, bar = (a: number, b: number, w: number): void => { c.lineWidth = w; c.beginPath(); c.moveTo(a, 0); c.lineTo(b, 0); c.stroke(); if (b - a > 14) { const m = c.globalAlpha; for (let i = 0; i < 5; i++) { const v = a + (b - a) * (0.1 + 0.17 * i); c.globalAlpha = 0.5; c.lineWidth = w * (0.6 + 0.5 * Math.abs(Math.sin(i * 5.1))); c.beginPath(); c.moveTo(v, w * 0.32 * Math.sin(i * 3)); c.lineTo(v + (b - a) * 0.13, w * 0.32 * Math.sin(i * 3 + 1)); c.stroke(); } c.globalAlpha = m; } }, gleam = (q: number[]): void => { c.save(); c.globalAlpha = 0.62; c.fillStyle = "#dfe3e4"; c.beginPath(); c.moveTo(q[0]!, q[1]!); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i]!, q[i + 1]!); c.closePath(); c.fill(); c.globalAlpha = 0.5; c.strokeStyle = ink; c.lineWidth = 0.35; c.stroke(); c.restore(); }, // the side that has the light
  wrap = (a: number, b: number, w: number): void => { c.save(); c.strokeStyle = h.gold; c.globalAlpha = 0.85; c.lineWidth = 0.55; for (let v = a; v < b; v += 1.5) { c.beginPath(); c.moveTo(v, -w / 2); c.lineTo(v + 0.9, w / 2); c.stroke(); } c.restore(); }, tassel = (x: number, n = 5): void => { c.save(); c.fillStyle = "#b3301c"; c.translate(x, 0); for (let i = 0; i < n; i++) { const s = Math.sin(p.t / 180 + i) * 2; c.beginPath(); c.moveTo(0, -1); c.quadraticCurveTo(-5, 3 + i, -8 + s + i * 1.6, 8 + i * 0.6); c.quadraticCurveTo(-3, 4, 1.4, 1); c.fill(); } c.restore(); };
  switch (g.arm) {
    case "sword": bar(-7, 2, 2.5); wrap(-6.4, 1.6, 2.5); shape(3, -4.2, 4.8, 0, 3, 4.2, 1.4, 0, 3, -4.2); shape(4, -2, 21, -2.1, 29, -1.7, 31, -1, 34, 0, 31, 1, 29, 1.7, 21, 2.1, 4, 2); gleam([4, -1.7, 21, -1.8, 29, -1.4, 33, -0.1, 4, -0.1]); c.fillRect(1.9, -1.5, 1.6, 3); tassel(-7); break;
    case "blade": bar(-7, 2, 3); wrap(-6.4, 1.4, 3); shape(3, -3, 22, -5, 37, -7.6, 28, 3.6, 3, 2.6); gleam([4, 0.2, 20, -0.4, 33, -4.2, 27.4, 2.8, 4, 1.9]); c.fillRect(1.6, -4, 2, 8); tassel(-7, 3); break;
    case "spear": bar(-24, 34, 2.3); wrap(-4, 5, 2.6); shape(33, -3.4, 40, -2.4, 47, 0, 40, 2.4, 33, 3.4); gleam([34, -2.6, 40, -1.9, 46, -0.1, 34, -0.2]); tassel(33, 6); break;
    case "staff": bar(-25, 32, 3.6); c.fillStyle = hue; c.fillRect(24, -2.2, 4, 4.4); c.fillRect(-20, -2.2, 4, 4.4); break;
    case "hammer": bar(-8, 24, 3); shape(20, -9.6, 34, -12, 35, 0, 34, 12, 20, 9.6, 17, 0, 20, -9.6); break;
    case "whip": c.lineWidth = 3; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.stroke(); for (const [w, a] of [[2.8, 1], [1.5, 1.02]] as const) { c.lineWidth = w; c.beginPath(); c.moveTo(4, 0); c.bezierCurveTo(16, -13 * p.bend * a, 28, 15 * p.bend * a, 43, -3 * p.bend); c.stroke(); } break;
    case "archery": c.lineWidth = 3; c.beginPath(); c.arc(-3, 0, 17, -1.15, 1.15); c.stroke(); c.lineWidth = 0.8; c.beginPath(); c.moveTo(4, -15.5); c.lineTo(4 - 9 * p.fist, 0); c.lineTo(4, 15.5); c.stroke(); break;
  }
  if (g.arm) { // its light: washes in the colour of its grade, wider and deeper the higher (owner 2026-12-28: 「色彩要按品給更強特效色彩」), and over it what is its own
    const long = LONG[g.arm] ?? 34, n = g.pin ?? 0, col = pinHue(n), breath = 0.85 + 0.15 * Math.sin(p.t / 260), wash = (hue2: string, w: number, a: number): void => { for (let i = 0; i < 5; i++) lay(c, "soft", p.seed + i, hue2, long * (0.3 + 0.17 * i), Math.sin(p.t / 330 + i * 2) * 1.2, w * (1.05 - 0.09 * i), i + p.t / 1900, a * breath, 0.72); };
    if (col && n > 1) { if (n >= 8) wash(h.gold, 13, 0.65); wash(h[col], 5 + n * 0.8, 0.12 + n * 0.035); } else if (g.fx) wash(h[TINT[g.fx]!], 7, 0.35);
    if (col && n >= 5) for (let i = 0; i < n - 3; i++) { const u = (p.t / 1500 + i * 0.618 + p.seed) % 1, x = long * (0.3 + 0.75 * ((i * 0.381966) % 1)), y = (Math.cos(p.w * rad) >= 0 ? -1 : 1) * (3 + 17 * u); lay(c, "soft", i, n >= 8 ? h.gold : h[col], x + 3 * Math.sin(u * 5 + i), y, 3.2 * (1 - u * 0.4), i, 0.9 * Math.sin(Math.PI * u)); }
    if (g.fx) shine(c, g.fx, long, p, h); c.globalAlpha = 1;
  }
  c.restore();
  if (!g.arm && g.beast) for (const i of [0, 1]) { // claws
    const f = i ? Math.max(0, -p.fist) : Math.max(0, p.fist), up = p.guard * (i ? -0.5 : 0.3), a = (p.w * 0.5 + (i ? 26 : -20)) * rad, d = p.r * (1.18 + p.reach * 0.7 + 1.1 * f), x = p.x + p.dir * Math.cos(a) * d, y = p.y - Math.sin(a) * d * 0.8 + up * p.r + p.r * 0.15;
    { c.save(); c.translate(x, y); c.scale(p.dir, 1); c.fillStyle = ink; c.globalAlpha = 0.9; for (const j of [-1, 0, 1]) { c.beginPath(); c.moveTo(-4, j * 3 - 1.6); c.quadraticCurveTo(4, j * 4 - 2.4, 9 + 4 * f, j * 4.4 + 2.6); c.quadraticCurveTo(3, j * 4, -4, j * 3 + 1.6); c.fill(); } c.restore(); }
  }
}
export function drawSoulOf(c: CanvasRenderingContext2D, g: Gear, p: Pose, hue: string, h: Hues): void {
  const { dir, t } = p, man = !g.beast, st = standing(p), S = p.r, r = man ? S * 0.92 : S, x = p.x + (man ? dir * S * st.off : 0), y = p.y - (man ? S * (0.08 - st.sink) : 0), pulse = 0.5 + 0.5 * Math.sin(t / 300 + p.seed), dark = sumi(h), ink = dark;
  const L = p.lunge ?? 0, A = p.air ?? 0, go = p.run > 0.02 ? 1 : 0, feet = [0, 1].map((i) => { const o = i ? st.back : st.front, step = 0.3 * Math.sin(p.run * 6.283 + i * 3.1416) * go, up = 0.16 * Math.max(0, Math.cos(p.run * 6.283 + i * 3.1416)) * go; return [p.x + dir * S * ((o * (go ? 0.6 : 1) + step) * (1 - 0.45 * A)), p.y + S * (1.13 - (up + (i ? 0 : st.lift)) * (1 - A) - A * (i ? 0.12 : 0.5))] as const; });
  const lean = st.lean * (dir < 0 ? -1 : 1);
  const hand = handAt(g, p), k0 = scaleOf(g, S), both = g.arm === "spear" || g.arm === "staff" ? 15 : g.arm === "hammer" || g.arm === "blade" && g.great > 0.5 ? 6 : 0, f = Math.max(0, p.fist), f2 = Math.max(0, -p.fist), ang = p.w * rad;
  const main: [number, number] = g.arm ? hand : [hand[0] + dir * S * 0.95 * f, hand[1] - S * 0.1 * f], other: [number, number] = both ? [hand[0] - Math.cos(ang) * dir * both * k0, hand[1] + Math.sin(ang) * both * k0] : g.arm === "archery" ? [hand[0] + dir * (4 - 9 * p.fist) * k0, hand[1]] : [x + dir * S * (st.ox + (1.6 - st.ox) * f2), y + S * (st.oy + (-0.1 - st.oy) * f2)];
  const hold = ([px, py]: readonly [number, number], i: number): void => mote(c, px, py + S * 0.05 * Math.sin(t / 340 + i * 2), S * 0.3, hue, h, p.seed + i, t);
  if (man) { // feet and the far hand first, so that his body lies over them
    for (const i of [1, 0]) { const [fx, fy] = feet[i]!, up = i ? 0 : -dir * 0.7 * st.lift; mote(c, fx + dir * S * 0.08, fy - S * 0.11, S * 0.35, hue, h, p.seed + i, t, 0.68, up || 0.001); if (g.boots) lay(c, "wet", p.seed + i, ink, fx + dir * S * 0.08, fy - S * 0.04, S * 0.3, up, 0.85, 0.5); if (g.swift && (go || L > 0.3)) lay(c, "sweep", i, h.wind, fx - dir * S * 0.7, fy - S * 0.1, S * 0.6, dir > 0 ? Math.PI : 0, 0.6, 0.4); }
    if (!both && g.arm !== "archery" && f2 < 0.2) hold(other, 2);
    c.save(); c.translate(x, y + r * 0.6); c.rotate(lean); c.translate(-x, -(y + r * 0.6));
  }
  // behind him: wings, a tail
  if (g.wings) for (let i = 0; i < 6; i++) { const a = (118 + i * 13 + Math.sin(t / 170) * 8) * rad, l = r * (2.5 - i * 0.2), bx = x + dir * Math.cos(a) * l, by = y - Math.sin(a) * l; c.globalAlpha = 0.8 - i * 0.07; c.fillStyle = ink; c.beginPath(); c.moveTo(x - dir * r * 0.4, y - r * 0.2); c.quadraticCurveTo((x + bx) / 2 - dir * 3, (y + by) / 2 - 5, bx, by); c.quadraticCurveTo((x + bx) / 2, (y + by) / 2 + 3, x - dir * r * 0.4, y + r * 0.2); c.fill(); }
  if (g.tail) for (let i = 0; i < 5; i++) lay(c, "soft", p.seed + i, hue, x - dir * r * (1 + i * 0.32), y + r * (0.5 - i * 0.2 + 0.18 * Math.sin(t / 240 - i * 0.7)), r * (0.62 - i * 0.06), i, 0.75);
  const own = man ? blend(hue, dark, 0.42) : hue; // ink with his side's colour in it
  if (man) { // he is one turn of a full brush, and the sign of how he fights stands on the paper left bare in it. A few drops lie where they fell behind him, more as he strikes
    const k = Math.floor(p.seed), turn = -0.12 * L; c.save(); c.translate(x, y); c.scale(dir < 0 ? -1 : 1, 1); if (L > 0.05 || A > 0.05) lay(c, "spray", k, dark, -r * 0.1, 0, r * (1.5 + 0.5 * L), 0.1, 0.75 * Math.min(1, L + A)); else lay(c, "spray", k, dark, r * 0.1, 0, r * 1.32, 0, 0.5);
    if (dark !== h.steel) { lay(c, "soft", k, "#c9d6e6", 0, 0, r * 2.3, 0, 0.42); lay(c, "soft", k + 1, "#c9d6e6", 0, 0, r * 1.5, 0, 0.5); } // moonlight behind him
    c.fillStyle = h.paper; c.globalAlpha = 0.82; c.beginPath(); c.arc(0, 0, r * 0.86, 0, 7); c.fill(); lay(c, "soft", k, own, -r * 0.2, r * 0.2, r * 1.45, 0, 0.34); lay(c, "enso", k, hue, 0, 0, r * (1.55 + 0.02 * pulse), turn, 0.95); lay(c, "enso", k, dark, 0, 0, r * 1.55, turn, 0.62); lay(c, "enso", k, dark, 0, 0, r * 1.52, turn + 0.05, 0.3); c.restore(); }
  else { lay(c, "soft", p.seed, hue, x, y, r * (1.85 + 0.1 * pulse), t / 2600 + p.seed, 0.46); lay(c, "wet", p.seed + 1, hue, x, y, r * 1.12, t / 1700, 0.95); lay(c, "soft", p.seed + 3, h.ink, x + r * 0.1, y + r * 0.2, r * 1.05, -t / 1100, 0.42); }
  { const n = g.mail ?? 0, col = pinHue(n); if (col && n > 1) { // the light of what he wears, by its grade
    if (n >= 8) lay(c, "soft", p.seed + 5, h.gold, x, y, r * 2.5, -t / 2000, 0.5); lay(c, "soft", p.seed + 4, h[col], x, y, r * (1.8 + n * 0.09 + 0.08 * pulse), t / 2100, 0.07 + n * 0.022);
    } }
  if (g.splendid) { lay(c, "soft", p.seed + 6, h.gold, x, y, r * (2.15 + 0.08 * pulse), 0, 0.34); round(c, h.gold, x, y - r * 0.05, r * 1.85, -2.2 + 0.12 * Math.sin(t / 900), 0.4, p.seed, 1); }
  if (g.coat === "halo") { lay(c, "soft", p.seed + 6, h.gold, x, y - r * 0.6, r * 1.7, 0, 0.55); round(c, h.gold, x, y - r * 0.6, r * (1.35 + 0.03 * pulse), t / 4000, 0.8, p.seed, 3); }
  if (g.sage) { // the tail in one curl, and over it the cloak, thrown back
    const f = 0.12 * Math.sin(t / 250), q = (k: number, l: number): [number, number] => [x + dir * r * k, y + r * l]; c.strokeStyle = h.x3; c.lineCap = "round"; c.globalAlpha = 0.95; c.lineWidth = r * 0.17; c.beginPath(); c.moveTo(...q(-0.6, 0.6)); c.bezierCurveTo(...q(-1.5, 1.2), ...q(-2.7 - f, 1), ...q(-2.5, 0.2 + f)); c.quadraticCurveTo(...q(-2.35, -0.35 + f), ...q(-2.02, -0.02 + f)); c.stroke();
    c.fillStyle = h.blood; c.globalAlpha = 0.9; c.beginPath(); c.moveTo(...q(0.1, -0.86)); c.quadraticCurveTo(...q(-1.2, -1 - f), ...q(-2.15 - f, -0.2 + f)); c.quadraticCurveTo(...q(-1.75, 0.1), ...q(-1.95 - f, 0.62 + f)); c.quadraticCurveTo(...q(-1.5, 0.5), ...q(-1.3, 1.02 + f)); c.quadraticCurveTo(...q(-0.9, 0.6), ...q(-0.5, 0.7)); c.closePath(); washed(c, p.seed, h.blood, ...q(-1, 0), r * 1.4, 1, 0.05, blend(h.blood, dark, 0.55)); lay(c, "soft", p.seed + 2, h.ink, ...q(-1.1, 0.1), r * 0.8, 0.4, 0.35); }
  if (g.coat === "cloak") { // a white cloak: bare paper shaped by the ink in its folds, long, and lifted by the wind
    const w = Math.sin(t / 260), v = Math.sin(t / 210 + 1), q = (k: number, l: number): [number, number] => [x + dir * r * k, y + r * l], shape = (): void => { c.beginPath(); c.moveTo(...q(0.3, -0.95)); c.bezierCurveTo(...q(-0.8, -1.32), ...q(-1.7, -0.78 - 0.1 * w), ...q(-3.05 - 0.12 * w, -0.72 + 0.2 * v)); c.bezierCurveTo(...q(-2.5, -0.3), ...q(-2.75, 0.02 + 0.1 * w), ...q(-2.5 - 0.1 * v, 0.5 + 0.12 * w)); c.bezierCurveTo(...q(-2.1, 0.5), ...q(-1.7, 0.98 + 0.06 * v), ...q(-1.05, 0.94)); c.quadraticCurveTo(...q(-0.7, 0.96), ...q(-0.45, 0.78)); c.closePath(); };
    lay(c, "soft", p.seed + 1, h.ink, ...q(-1.45, 0.05), r * 1.7, 0.2, 0.4, 0.75); shape(); c.fillStyle = h.paper; c.globalAlpha = 0.97; c.fill(); washed(c, p.seed + 1, dark, ...q(-1.3, -0.1), r * 1.85, 0.2, 0.05); c.save(); shape(); c.clip(); for (const [i, [k, l, a]] of ([[-0.85, 0.3, 0.42], [-1.55, 0.62, 0.3]] as const).entries()) lay(c, "soft", p.seed + i, h.ink, ...q(k, l), r * 0.95, 0.2, a, 0.7);
    c.strokeStyle = dark; c.lineCap = "round"; for (const [i, l] of [-0.55, -0.15, 0.3].entries()) { c.globalAlpha = 0.4; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(...q(-0.6, l * 0.8)); c.quadraticCurveTo(...q(-1.5, l - 0.16 + 0.05 * w), ...q(-2.2 + 0.2 * i, l + 0.08 + 0.1 * v)); c.stroke(); } c.restore(); c.strokeStyle = h.blood; c.globalAlpha = 0.9; c.lineWidth = r * 0.11; c.beginPath(); c.moveTo(...q(0.42, -0.84)); c.quadraticCurveTo(...q(-0.1, -1.12), ...q(-0.62, -0.92)); c.stroke(); }
  if (g.coat === "fur") for (let i = 0; i < 13; i++) { const v = (150 + i * 20) * rad, q = r * (1.42 + 0.12 * Math.sin(i * 7 + t / 300)); c.globalAlpha = 0.8; c.fillStyle = ink; c.beginPath(); c.moveTo(x + Math.cos(v - 0.13) * r, y - Math.sin(v - 0.13) * r); c.lineTo(x + Math.cos(v) * q, y - Math.sin(v) * q); c.lineTo(x + Math.cos(v + 0.13) * r, y - Math.sin(v + 0.13) * r); c.fill(); }
  if (g.coat === "fire") for (let i = 0; i < 8; i++) { const u = (t / 700 + i * 0.618) % 1, X = x + Math.sin(i * 2.4) * r * 1.05, Y = y + r * (0.9 - 1.5 * u), q = r * 0.34 * (1 - u); c.globalAlpha = 0.7 * (1 - u); c.fillStyle = i % 3 ? h.fire : h.gold; c.beginPath(); c.moveTo(X - q * 0.6, Y); c.quadraticCurveTo(X, Y - q * 3.4, X + q * 0.6, Y); c.fill(); }
  // armour: scales round the lower half; heavy, a second row and a shoulder
  if (g.plate) { // a coat of mail that follows the drop he is (owner 2026-12-28, of dabs hung about him: 「夢回的裝備太差，外觀不好看」): rows of small scales over the lower half, a sash with its knot, and on heavy ones a collar over the shoulders
    const gold = g.coat === "gold", col = gold ? h.gold : dark, e = (g.mail ?? 0) > 1 ? h[pinHue(g.mail)!] : undefined, trim = gold ? h.blood : g.mail && g.mail >= 3 ? h.gold : dark, R0 = r * 0.99, arcAt = (v: number): number => Math.sqrt(Math.max(0, 1 - v * v)) * R0;
    c.save(); c.beginPath(); c.arc(x, y, R0, 0, 7); c.clip(); c.globalAlpha = 0.95; c.fillStyle = gold ? h.gold : "#a9aba8"; c.beginPath(); c.moveTo(x - R0, y + r * 0.16); c.quadraticCurveTo(x, y + r * 0.5, x + R0, y + r * 0.16); c.lineTo(x + R0, y + R0); c.lineTo(x - R0, y + R0); c.closePath(); c.fill(); washed(c, p.seed, dark, x, y + r * 0.5, r * 1.05, gold ? 0.26 : 0.6, 0); lay(c, "soft", p.seed, dark, x - dir * r * 0.55, y + r * 0.75, r * 1, 0, 0.75, 0.7);
    for (let row = 0; row < 5; row++) { const v = 0.38 + row * 0.14, half = arcAt(v), n = 9; for (let i = -1; i <= n; i++) { const X = x - half + ((i + (row % 2) * 0.5) / n) * half * 2, sag = r * 0.2 * (1 - ((X - x) / R0) ** 2), Y = y + r * (v - 0.16) + sag, w = (half / n) * 1.05; c.strokeStyle = dark; c.globalAlpha = 0.55 + 0.25 * Math.abs(Math.sin(i * 3.1 + row)); c.lineWidth = r * 0.045; c.beginPath(); c.arc(X, Y, w, 0.15, Math.PI - 0.15); c.stroke(); } } c.restore();
    c.strokeStyle = trim; c.lineCap = "round"; c.globalAlpha = 0.95; c.lineWidth = r * 0.12; c.beginPath(); c.moveTo(x - arcAt(0.18), y + r * 0.18); c.quadraticCurveTo(x, y + r * 0.56, x + arcAt(0.18), y + r * 0.18); c.stroke(); c.strokeStyle = dark; c.globalAlpha = 0.45; c.lineWidth = r * 0.035; c.beginPath(); c.moveTo(x - arcAt(0.18), y + r * 0.24); c.quadraticCurveTo(x, y + r * 0.62, x + arcAt(0.18), y + r * 0.24); c.stroke();
    if (g.plate > 1) for (const k of [-1, 1]) { const X = x + k * r * 0.82, Y = y - r * 0.4; c.save(); c.translate(X, Y); c.scale(k, 1); c.fillStyle = col; c.globalAlpha = 0.95; c.beginPath(); c.moveTo(-r * 0.42, -r * 0.22); c.quadraticCurveTo(r * 0.1, -r * 0.5, r * 0.38, r * 0.02); c.quadraticCurveTo(r * 0.46, r * 0.2, r * 0.34, r * 0.36); c.quadraticCurveTo(r * 0.02, r * 0.02, -r * 0.42, -r * 0.02); c.closePath(); if (gold) { c.fill(); washed(c, p.seed, dark, 0, 0, r * 0.6, 0.3); } else { c.save(); c.fillStyle = "#c9cac5"; c.fill(); c.restore(); washed(c, p.seed, dark, 0, 0, r * 0.6, 0.8); } c.strokeStyle = trim; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(r * 0.34, r * 0.36); c.quadraticCurveTo(r * 0.02, r * 0.02, -r * 0.42, -r * 0.02); c.stroke(); c.strokeStyle = dark; c.globalAlpha = 0.5; c.lineWidth = r * 0.04; c.beginPath(); c.moveTo(-r * 0.3, -r * 0.14); c.quadraticCurveTo(r * 0.12, -r * 0.24, r * 0.34, r * 0.14); c.stroke(); c.restore(); }
    if (e) lay(c, "soft", p.seed + 1, g.mail! >= 8 ? h.gold : e, x, y + r * 0.95, r * 0.8, 0, 0.4, 0.35);
  }
  if (g.coat === "weave") { c.strokeStyle = h.paper; c.lineWidth = 1; c.globalAlpha = 0.8; for (let i = -2; i <= 2; i++) for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x + i * r * 0.36 - q * r * 0.4, y + r * 0.1); c.lineTo(x + i * r * 0.36 + q * r * 0.4, y + r * 0.95); c.stroke(); } }
  // the head
  const top = y - r * 0.92; c.fillStyle = ink; c.globalAlpha = 0.93; const lump = (...q: number[]): void => { c.beginPath(); c.moveTo(x + dir * q[0]! * r, top + q[1]! * r); for (let i = 2; i < q.length; i += 4) c.quadraticCurveTo(x + dir * q[i]! * r, top + q[i + 1]! * r, x + dir * q[i + 2]! * r, top + q[i + 3]! * r); c.fill(); c.save(); c.clip(); c.globalCompositeOperation = "destination-out"; lay(c, "soft", p.seed + q.length, h.ink, x + r * 0.3 * Math.sin(q[0]! * 9), top - r * 0.1, r * 0.75, q[1]!, 0.32); c.restore(); };
  switch (g.head) {
    case "helmet": case "plume": { // a cap of iron, a gold rim and a brow-piece; and out of its point a long plume, drawn with one full brush
      const high = g.head === "plume", w = Math.sin(t / 200), pt = (k: number, l: number): [number, number] => [x + dir * r * k, top + r * l]; if (high) { c.fillStyle = h.blood; c.globalAlpha = 0.92; for (const [i, m] of [1, 0.78, 0.56].entries()) { c.beginPath(); c.moveTo(...pt(0.04, -0.6)); c.bezierCurveTo(...pt(-0.2 * m, -1.55 * m - 0.1), ...pt(-1.3 * m, -1.75 * m + 0.08 * w), ...pt(-1.95 * m, -0.75 + 0.3 * i + 0.14 * w)); c.bezierCurveTo(...pt(-1.25 * m, -1.15 * m), ...pt(-0.5 * m, -1.1 * m), ...pt(-0.1, -0.56)); c.closePath(); c.fillStyle = h.blood; c.globalAlpha = 0.5; c.fill(); washed(c, p.seed + i, h.blood, x - dir * r * 0.8, top - r * 0.8, r * 1.4, 1.25 - 0.15 * i, 0.05, blend(h.blood, dark, 0.4)); } c.fillStyle = ink; }
      c.globalAlpha = 0.95; c.beginPath(); c.moveTo(...pt(-0.86, 0.36)); c.bezierCurveTo(...pt(-0.9, -0.36), ...pt(-0.4, -0.6), ...pt(0.02, -0.6)); c.bezierCurveTo(...pt(0.44, -0.6), ...pt(0.9, -0.36), ...pt(0.86, 0.36)); c.quadraticCurveTo(...pt(0, 0.06), ...pt(-0.86, 0.36)); c.save(); c.fillStyle = "#c4c5c0"; c.fill(); c.restore(); washed(c, p.seed + 1, dark, x, top - r * 0.1, r * 0.95, 0.85, 0.12); lay(c, "soft", p.seed + 2, dark, ...pt(-0.45, 0), r * 0.7, 0, 0.8); lay(c, "soft", p.seed, h.paper, ...pt(0.36, -0.24), r * 0.36, 0.5, 0.7, 0.6); c.fillStyle = ink; c.globalAlpha = 0.95; lump(-0.12, -0.46, -0.02, -0.78, 0.04, -0.86, 0.1, -0.78, 0.14, -0.46); c.strokeStyle = high ? h.gold : dark; c.lineCap = "round"; c.globalAlpha = 0.95; c.lineWidth = r * 0.13; c.beginPath(); c.moveTo(...pt(-0.9, 0.38)); c.quadraticCurveTo(...pt(0, 0.06), ...pt(0.9, 0.38)); c.stroke();
      if (high) { c.fillStyle = h.gold; c.beginPath(); c.moveTo(...pt(0.36, 0.2)); c.quadraticCurveTo(...pt(0.3, -0.24), ...pt(0.48, -0.4)); c.quadraticCurveTo(...pt(0.62, -0.2), ...pt(0.56, 0.24)); c.closePath(); c.fill(); } break; }
    case "trident": { // 三叉束髮冠: hair bound up, a gold band, three points, a red stone; two ribbons behind
      const w = Math.sin(t / 220), pt = (k: number, l: number): [number, number] => [x + dir * r * k * 0.8, top + 0.06 * r + r * l * 0.78]; c.fillStyle = h.blood; for (const i of [0, 1]) { c.globalAlpha = 0.9 - i * 0.2; c.beginPath(); c.moveTo(...pt(-0.45, -0.02)); c.bezierCurveTo(...pt(-1.1, -0.5 + i * 0.2), ...pt(-1.5, 0.1 + i * 0.25), ...pt(-2.15 + i * 0.35, -0.2 + i * 0.5 + 0.16 * w)); c.bezierCurveTo(...pt(-1.5, 0.35 + i * 0.25), ...pt(-1, -0.1 + i * 0.25), ...pt(-0.45, 0.16)); c.closePath(); washed(c, p.seed + i, h.blood, x - dir * r, top, r * 1.2, 1, 0.03, blend(h.blood, dark, 0.5)); }
      c.fillStyle = ink; c.globalAlpha = 0.93; lump(-0.62, 0.32, -0.5, -0.32, 0, -0.36, 0.5, -0.32, 0.62, 0.32, 0, 0.14, -0.62, 0.32); c.fillStyle = h.gold; c.globalAlpha = 0.97; c.beginPath(); c.moveTo(...pt(-0.6, 0.1)); c.lineTo(...pt(-0.82, -0.74)); c.quadraticCurveTo(...pt(-0.5, -0.5), ...pt(-0.3, -0.16)); c.quadraticCurveTo(...pt(-0.2, -0.75), ...pt(0.02, -1.22)); c.quadraticCurveTo(...pt(0.24, -0.75), ...pt(0.32, -0.16)); c.quadraticCurveTo(...pt(0.52, -0.5), ...pt(0.86, -0.74)); c.lineTo(...pt(0.62, 0.1)); c.quadraticCurveTo(...pt(0, -0.1), ...pt(-0.6, 0.1)); c.closePath(); c.fill(); washed(c, p.seed, dark, x, top - r * 0.35, r * 0.85, 0.22, 0.08);
      c.strokeStyle = dark; c.globalAlpha = 0.6; c.lineWidth = r * 0.045; c.beginPath(); c.moveTo(...pt(0.02, -1.02)); c.lineTo(...pt(0.01, -0.34)); c.moveTo(...pt(-0.56, 0.02)); c.quadraticCurveTo(...pt(0, -0.18), ...pt(0.58, 0.02)); c.stroke(); c.fillStyle = h.blood; c.globalAlpha = 1; c.beginPath(); c.arc(...pt(0.03, -0.14), r * 0.12, 0, 7); c.fill(); break; }
    case "straw": lump(-1.35, 0.42, -0.5, -0.2, 0, -0.72, 0.5, -0.2, 1.35, 0.42, 0, 0.16, -1.35, 0.42); break;
    case "crown": lump(-0.3, 0.02, -0.36, -0.5, -0.1, -0.62, 0.3, -0.6, 0.26, 0.02); c.fillRect(x - r * 0.62, top - r * 0.3, r * 1.24, 1.4); break;
    case "cap": lump(-0.58, 0.16, -0.62, -0.56, -0.3, -0.56, 0.5, -0.66, 0.56, 0.16); lump(-0.5, -0.1, -1.1, 0.1, -1.3, 0.7 + 0.08 * Math.sin(t / 240), -1, 0.1, -0.5, 0.06); break;
    case "band": c.fillStyle = hue; lump(-0.76, 0.42, 0, 0.12, 0.8, 0.34, 0, 0.32, -0.76, 0.6); c.fillStyle = ink; for (const i of [0, 1]) lump(-0.74, 0.44, -1.3, 0.2 + i * 0.3, -1.75, 0.5 + i * 0.35 + 0.16 * Math.sin(t / 190 + i), -1.2, 0.5 + i * 0.2, -0.74, 0.62); break;
    case "ears": for (const i of [-1, 1]) lump(i * 0.24, 0.12, i * 0.3, -0.5, i * 0.62, -0.72, i * 0.78, -0.2, i * 0.72, 0.3); break;
    case "horns": for (const i of [-1, 1]) lump(i * 0.34, 0.12, i * 1.3, 0.1, i * 1.02, -0.92, i * 0.9, -0.1, i * 0.42, -0.14); break;
    case "leaf": c.fillStyle = hue; for (const i of [-1, 0, 1]) lump(i * 0.12, 0.08, i * 0.7 - 0.24, -0.4, i * 0.74, -0.86, i * 0.7 + 0.26, -0.3, i * 0.12 + 0.05, 0.08); break;
    case "phoenix": { c.lineCap = "round"; for (const i of [0, 1]) { const sw = 0.12 * Math.sin(t / 230 + i), q = (k: number, l: number): [number, number] => [x + dir * r * k, top + r * l], tip = q(-2.5 + i * 0.5, -0.9 + i * 0.12 + sw); // two plumes over his head and down behind
        c.strokeStyle = h.blood; c.globalAlpha = 0.95; for (const [w, a] of [[0.15, 0.6], [0.09, 1]] as const) { c.lineWidth = r * w; c.beginPath(); c.moveTo(...q(0.06 + i * 0.16, -0.3)); const e = 1 - (1 - a) * 0.9; c.bezierCurveTo(...q(0.05 + i * 0.1, -1.9 * e), ...q(-1.2 * e + i * 0.2, -2.5 * e), ...(a === 1 ? tip : q(-1.05 + i * 0.25, -1.75))); c.stroke(); } }
      c.fillStyle = h.gold; lump(-0.8, 0.5, -0.86, 0.02, -0.98, -0.62, -0.5, -0.4, -0.34, -0.06, -0.2, -0.5, 0.06, -0.92, 0.3, -0.5, 0.42, -0.06, 0.6, -0.4, 1, -0.6, 0.9, 0.02, 0.84, 0.5, 0, 0.16, -0.8, 0.5); break; }
    case "bald": break;
  }
  if (g.token === "mirror") { lay(c, "wet", p.seed, h.gold, x + dir * r * 0.5, y + r * 0.62, r * 0.24, t / 2000, 1); if (p.guard > 0.3) for (const q of [1.6, 2.1]) lay(c, "sweep", p.seed + q * 10, h.gold, x + dir * r * q * 0.5, y, r * q * 0.95, dir > 0 ? 0 : Math.PI, 0.85 * p.guard); }
  else if (g.token && TINT[g.token] || g.charm) { const hueOf = g.token && TINT[g.token] ? h[TINT[g.token]!] : h.dragon, sway = 0.08 * Math.sin(t / 260), X = x - dir * r * 0.62, Y = y + r * 0.62; c.strokeStyle = h.blood; c.lineCap = "round"; c.globalAlpha = 0.9; for (const k of [-0.06, 0, 0.06]) { c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(X, Y + r * 0.12); c.quadraticCurveTo(X + r * k, Y + r * 0.35, X + r * (k * 2 + sway), Y + r * 0.56); c.stroke(); } lay(c, "wet", p.seed, hueOf, X, Y, r * 0.17, 0, 1); c.fillStyle = h.paper; c.globalAlpha = 0.9; c.beginPath(); c.arc(X, Y, r * 0.045, 0, 7); c.fill(); } // one pendant with its tassel (a ring of dots round him said nothing)
  if (man) c.restore();
  else for (const [fx, fy] of feet) lay(c, "wet", p.seed, ink, fx, fy, S * 0.34, 0, g.boots ? 0.95 : 0.7, 0.5); // They never kick about (owner 2026-12-28: 「打鬥腳唔好亂踢，唔好睇」)
  if (man && (both || g.arm === "archery" || f2 >= 0.2)) hold(other, 2);
  arm(c, g, p, hue, h.steel, h); if (man) hold(main, 3);
  // his way, written in him; as it changes, it is stamped large
  if (isForm(p.way)) { const s = p.stamp < 1 ? 1 + 1.5 * (1 - p.stamp) ** 2 : 1, col = h[`w-${p.way}`]; lay(c, "wet", p.seed, h.paper, x, y - r * 0.02, r * (man ? 0.54 : 0.66) * Math.min(1.4, s), 0, man && s <= 1.02 ? 0.85 : 0.97); c.globalAlpha = 1; drawWay(c, p.way, x, y - r * 0.02, r * 0.84 * s, col); }
  c.globalAlpha = 1;
}
