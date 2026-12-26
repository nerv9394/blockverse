// Those who fight, as men of a few strokes of ink, each side of one colour (owner 2026-12-26: 「可否有明顯小人在攻守，小人要分種族」, then 「圖不用動，一個類火柴人的水墨人在打，可以更多變化又流暢」). A skeleton goes through
// its poses on a curve without corners; sash, hair and tails hang on it like cloth and come after; what strikes leaves a sweep of ink behind. Pure drawing: it knows no rules.
export interface Look {
  female?: boolean; h?: number; w?: number; hue: string; sash: string;
  hair?: "knot" | "long" | "white" | "bald" | "helm" | "plume" | "scholar" | "taoist" | "straw" | "scarf" | "horns" | "buns" | "wild"; beard?: boolean; skirt?: boolean; cape?: boolean; mail?: boolean;
  wings?: boolean; ears?: "fox" | "fin" | "leaf"; tail?: "fox" | "fish"; ghost?: boolean; arms?: string; beast?: "four" | "snake" | "bird"; pale?: boolean;
}
/** x forward, rise off the ground, lean and head from upright; the front and the back arm and leg (0 hangs down, 90 points at the foe, then how the elbow or the knee goes on); w the weapon; turn over; face 1 to -1 and back is a whirl. */
interface Pose { x: number; rise: number; lean: number; head: number; af: number; ae: number; ab: number; be: number; lf: number; fk: number; lb: number; bk: number; w: number; turn: number; face: number }
type Key = [number, Partial<Pose>];
const STAND: Pose = { x: 0, rise: 0, lean: 8, head: 0, af: 44, ae: 62, ab: 20, be: 88, lf: 27, fk: -24, lb: -27, bk: -17, w: 48, turn: 0, face: 1 };
const NAMES = Object.keys(STAND) as (keyof Pose)[];
const low = { lf: 62, fk: -60, lb: -48, bk: -5 }, crouch = { lf: 58, fk: -92, lb: -4, bk: -92 };
/** What may be done, for each act several ways; `armed` ones want something in the hand, `bare` ones nothing. Between 0 and 1 in time; the blow lands at 0.5. */
interface Move { k: Key[]; armed?: boolean; bare?: boolean; by?: "foot" }
const MOVES = {
  gang: [
    { armed: true, k: [[0.27, { x: -7, lean: -17, af: 152, ae: 32, ab: 118, be: 62, lf: 36, fk: -44, w: 142 }], [0.46, { x: 13, lean: 31, head: -8, af: 72, ae: 4, ab: 38, be: 52, ...low, w: -14 }], [0.62, { x: 14, lean: 34, head: -10, af: 62, ae: 0, ab: 30, be: 50, ...low, w: -40 }]] },
    { armed: true, k: [[0.18, { ...crouch, lean: 20, af: -28, ae: 30, ab: -30, be: 40, w: 160 }], [0.36, { x: 7, rise: 34, lean: -15, af: 168, ae: 18, ab: 150, be: 26, lf: 56, fk: -84, lb: -12, bk: -84, w: 146 }], [0.5, { x: 21, rise: 3, lean: 34, head: -12, af: 68, ae: 0, ab: 50, be: 26, ...low, w: -26 }], [0.66, { x: 21, lean: 38, head: -14, af: 58, ae: 0, ab: 40, be: 30, lf: 70, fk: -84, lb: -50, bk: -14, w: -42 }]] },
    { armed: true, k: [[0.24, { x: -4, lean: 4, face: -0.2, af: 10, ae: 20, ab: 40, w: 170 }], [0.36, { x: 4, face: -1, lean: 8, af: 86, ae: 4, ab: -40, lf: 34, fk: -40, w: 4 }], [0.5, { x: 15, face: 1, lean: 22, af: 92, ae: 0, ab: -58, be: 30, ...low, w: 2 }], [0.66, { x: 15, lean: 25, af: 60, ae: -10, ab: -60, be: 30, ...low, w: -46 }]] },
    { bare: true, k: [[0.28, { x: -7, lean: -13, af: -66, ae: 98, ab: 72, be: 36, lf: 34, fk: -40 }], [0.46, { x: 17, lean: 29, head: -8, af: 90, ae: 0, ab: -52, be: 62, ...low }], [0.63, { x: 18, lean: 30, head: -8, af: 88, ae: 2, ab: -50, be: 62, ...low }]] },
    { bare: true, k: [[0.3, { x: -5, lean: -9, af: 18, ae: 132, ab: 8, be: 134, lf: 42, fk: -64, lb: -20, bk: -52 }], [0.48, { x: 15, lean: 24, af: 87, ae: 4, ab: 82, be: 8, ...low }], [0.66, { x: 15, lean: 26, af: 90, ae: 0, ab: 86, be: 2, ...low }]] },
    { by: "foot", k: [[0.2, { lean: 10, face: 0.1, af: 60, ae: 80 }], [0.32, { x: 4, face: -1, lean: -8, lf: 26, fk: -76, ab: -30 }], [0.5, { x: 11, face: 1, lean: -30, head: 16, lf: 106, fk: -2, lb: -3, bk: -8, af: -34, ae: 50, ab: -58, be: 40, rise: 2 }], [0.64, { x: 11, lean: -26, head: 14, lf: 98, fk: -8, lb: -3, bk: -10, af: -20, ae: 60, ab: -50, be: 44 }]] },
  ],
  kuai: [
    { armed: true, k: [[0.12, { lean: 2, af: 40, ae: 96, w: 14 }], [0.24, { x: 9, lean: 18, af: 91, ae: 0, ab: -36, lf: 48, fk: -44, lb: -40, w: 1 }], [0.33, { x: 7, lean: 8, af: 48, ae: 92, w: 16 }], [0.44, { x: 14, lean: 24, af: 98, ae: 0, ab: -46, ...low, w: 6 }], [0.53, { x: 12, lean: 12, af: 50, ae: 88, w: 12 }], [0.64, { x: 19, lean: 30, af: 84, ae: 0, ab: -56, ...low, w: -5 }]] },
    { armed: true, k: [[0.14, { x: 2, lean: -4, af: 124, ae: 24, w: 120 }], [0.27, { x: 9, lean: 20, af: 60, ae: 4, lf: 46, fk: -40, w: -34 }], [0.4, { x: 12, lean: 2, af: 128, ae: 14, w: 104 }], [0.52, { x: 17, lean: 26, af: 82, ae: 0, ab: -40, ...low, w: -10 }], [0.66, { x: 17, lean: 18, af: 30, ae: 10, ab: -40, ...low, w: -50 }]] },
    { bare: true, k: [[0.13, { x: 4, lean: 14, af: 91, ae: 0, ab: 44, be: 104, lf: 36 }], [0.26, { x: 7, lean: 20, af: 44, ae: 106, ab: 93, be: 0, lf: 42, fk: -36 }], [0.38, { x: 10, lean: 16, af: 92, ae: 0, ab: 44, be: 106, lf: 44, fk: -40 }], [0.5, { x: 14, lean: 25, af: 40, ae: 108, ab: 95, be: 0, ...low }], [0.64, { x: 15, lean: 22, af: 100, ae: 0, ab: 34, be: 104, ...low }]] },
    { by: "foot", k: [[0.15, { lean: -12, lf: 92, fk: -98, lb: -5, bk: -8, af: 24, ae: 90 }], [0.26, { x: 5, lean: -20, lf: 84, fk: -4, lb: -5, bk: -8, af: 10, ae: 90 }], [0.36, { x: 6, lean: -14, lf: 100, fk: -100, lb: -5, bk: -8 }], [0.5, { x: 10, lean: -30, head: 12, lf: 112, fk: -4, lb: -5, bk: -8, af: -20, ae: 70, ab: -40 }], [0.62, { x: 10, lean: -10, lf: 70, fk: -80, lb: -8, bk: -10 }]] },
    { bare: true, k: [[0.18, { x: 5, lean: 16, af: 92, ae: 0, ab: 40, be: 100 }], [0.34, { x: 9, lean: 6, lf: 96, fk: -84, lb: -6, bk: -12, af: 70, ae: 70 }], [0.5, { x: 17, lean: 26, af: 74, ae: 116, ab: -30, be: 60, ...low }], [0.64, { x: 17, lean: 22, af: 80, ae: 110, ab: -30, be: 60, ...low }]] },
  ],
  qiao: [
    { armed: true, k: [[0.26, { x: -2, lean: 28, head: 10, af: -6, ae: 14, ab: 30, ...crouch, w: -78 }], [0.47, { x: 12, rise: 9, lean: -8, head: 14, af: 142, ae: 6, ab: -36, lf: 22, fk: -20, lb: -30, bk: -20, w: 112 }], [0.63, { x: 13, rise: 4, lean: -10, af: 160, ae: 8, ab: -40, lf: 24, fk: -30, w: 146 }]] },
    { armed: true, k: [[0.17, { face: 0, lean: 10, af: 70, ae: 6, w: 10 }], [0.27, { x: 5, face: -1, lean: 12, af: 90, ae: 0, w: 0, lf: 40, fk: -56 }], [0.37, { x: 9, face: 0.2, lean: 12, af: 90, ae: 0, w: 0, rise: 5 }], [0.5, { x: 14, face: 1, lean: 12, af: 96, ae: 0, ab: -80, be: 10, ...low, w: 10 }], [0.66, { x: 14, lean: 14, af: 120, ae: 20, ab: -70, ...low, w: 60 }]] },
    { by: "foot", k: [[0.24, { lean: 30, ...crouch, af: 20, ae: 30 }], [0.36, { x: 4, face: -1, lean: 40, lf: 70, fk: -10, lb: 10, bk: -138, af: -10, ae: 10 }], [0.5, { x: 10, face: 1, lean: 34, head: -20, lf: 82, fk: 0, lb: 14, bk: -142, af: -40, ae: 10, ab: -10, be: 6 }], [0.64, { x: 10, lean: 30, lf: 74, fk: -8, lb: 12, bk: -138, af: -20, ae: 30 }]] },
    { by: "foot", k: [[0.2, { lean: 18, ...crouch, af: -40, ae: 30, ab: -50, be: 30 }], [0.36, { x: 8, rise: 27, lean: -14, lf: 78, fk: -96, lb: -16, bk: -80, af: 60, ae: 60 }], [0.5, { x: 20, rise: 25, lean: -46, head: 24, lf: 93, fk: 0, lb: 46, bk: -118, af: -30, ae: 40, ab: -60, be: 30 }], [0.68, { x: 17, rise: 2, lean: 18, ...crouch, af: 30, ae: 60 }]] },
    { bare: true, k: [[0.25, { x: 2, lean: 30, head: -6, af: -8, ae: 96, ab: 40, be: 90, ...crouch }], [0.47, { x: 13, rise: 8, lean: -6, head: 10, af: 132, ae: 44, ab: 0, be: 60, lf: 20, fk: -30, lb: -30, bk: -14 }], [0.62, { x: 13, rise: 3, lean: -4, af: 146, ae: 40, ab: -6, be: 60 }]] },
    { bare: true, k: [[0.18, { face: 0, lean: 6, af: 60, ae: 90 }], [0.3, { x: 6, face: -1, lean: 6, af: 40, ae: 100, ab: 30 }], [0.48, { x: 13, face: 1, lean: 10, af: 60, ae: 90, ab: 94, be: 2, ...low }], [0.64, { x: 13, lean: 14, af: 40, ae: 90, ab: 110, be: 6, ...low }]] },
  ],
  block: [
    { armed: true, k: [[0.38, { x: -5, lean: -5, af: 84, ae: 66, ab: 70, be: 84, lf: 38, fk: -46, lb: -34, bk: -26, w: 96 }], [0.52, { x: -9, lean: -10, af: 78, ae: 74, ab: 66, be: 88, lf: 40, fk: -50, lb: -36, bk: -26, w: 104 }], [0.68, { x: -8, lean: -4, af: 84, ae: 50, ab: 50, lf: 40, fk: -48, lb: -34, w: 80 }]] },
    { armed: true, k: [[0.36, { x: -3, lean: 6, af: 60, ae: 30, w: 120 }], [0.5, { x: -7, lean: -2, af: 70, ae: 20, ab: -30, lf: 40, fk: -44, lb: -36, w: -58 }], [0.66, { x: -5, lean: 4, af: 84, ae: 14, ab: -20, lf: 38, fk: -40, w: 20 }]] },
    { bare: true, k: [[0.38, { x: -5, lean: -6, af: 74, ae: 98, ab: 60, be: 106, lf: 38, fk: -46, lb: -34, bk: -28 }], [0.52, { x: -10, lean: -12, head: 6, af: 78, ae: 94, ab: 66, be: 102, lf: 40, fk: -50, lb: -36, bk: -28 }], [0.68, { x: -8, lean: -4, af: 70, ae: 92, ab: 54, be: 100, lf: 38, fk: -44 }]] },
    { bare: true, k: [[0.36, { x: -3, lean: 12, af: 20, ae: 80, ab: 90, be: 30, lf: 36, fk: -40 }], [0.5, { x: -7, lean: 4, af: 124, ae: 50, ab: 20, be: 90, lf: 40, fk: -50, lb: -36 }], [0.66, { x: -5, lean: 6, af: 100, ae: 50, ab: 30, be: 90, lf: 36, fk: -40 }]] },
  ],
  dodge: [
    { k: [[0.36, { x: -7, lean: -18, head: 6 }], [0.5, { x: -15, lean: -46, head: 20, lf: 56, fk: -36, lb: -6, bk: -66, af: 6, ae: 40, ab: -50, be: 30, w: 80 }], [0.66, { x: -14, lean: -40, head: 18, lf: 52, fk: -34, lb: -8, bk: -62, af: 14, ae: 44, ab: -44, be: 30, w: 76 }]] },
    { k: [[0.36, { lean: 20, ...crouch }], [0.5, { x: -3, lean: 52, head: -36, lf: 70, fk: -122, lb: 6, bk: -128, af: 40, ae: 60, ab: 10, be: 60, w: 20 }], [0.66, { x: -2, lean: 46, head: -30, lf: 66, fk: -112, lb: 2, bk: -116, af: 44, ae: 60, w: 26 }]] },
    { k: [[0.3, { lean: 16, ...crouch, af: -30, ae: 20, ab: -40, be: 20 }], [0.48, { x: -15, rise: 22, lean: 12, lf: 60, fk: -96, lb: 26, bk: -100, af: 70, ae: 40, ab: -60, be: 20, w: 100 }], [0.66, { x: -26, rise: 1, lean: 20, ...crouch, af: 30, ae: 50, w: 60 }]] },
    { k: [[0.24, { lean: 14, ...crouch, af: -40, ae: 10, ab: -50, be: 10 }], [0.36, { x: -8, rise: 22, turn: 70, lean: -20, lf: 60, fk: -80, lb: 30, bk: -90, af: 160, ae: 6, ab: 166, be: 4, w: 150 }], [0.5, { x: -17, rise: 34, turn: 200, lean: -24, lf: 70, fk: -96, lb: 50, bk: -100, af: 164, ae: 6, ab: 170, be: 4, w: 170 }], [0.64, { x: -26, rise: 12, turn: 325, lean: 0, lf: 50, fk: -80, lb: 10, bk: -84, af: 80, ae: 20 }], [0.74, { x: -28, rise: 0, turn: 360, lean: 24, ...crouch, af: 30, ae: 50 }], [1, { x: 0, turn: 360 }]] },
    { k: [[0.34, { face: 0.3, lean: 10 }], [0.44, { x: -6, face: -1, lean: 6, lf: 34, fk: -44, af: 20, ae: 40 }], [0.58, { x: -12, face: 0.2, lean: 4, lf: 30, fk: -40 }], [0.7, { x: -12, face: 1, lean: 10 }]] },
  ],
  hurt: [
    { k: [[0.44, {}], [0.55, { x: -10, lean: -26, head: -30, af: 66, ae: 10, ab: -60, be: 20, lf: 18, fk: -8, lb: -32, bk: -32, w: 10 }], [0.7, { x: -14, lean: -16, head: -10, af: 40, ae: 40, ab: -40, be: 40, lf: 24, fk: -24, lb: -36, bk: -30, w: 24 }]] },
    { k: [[0.44, {}], [0.55, { x: -9, rise: 3, lean: 44, head: 14, af: 64, ae: 12, ab: 50, be: 10, lf: 32, fk: -10, lb: 6, bk: -20, w: -30 }], [0.7, { x: -13, lean: 34, head: 10, af: 30, ae: 60, ab: 10, be: 70, lf: 40, fk: -54, lb: -20, bk: -36, w: 0 }]] },
    { k: [[0.44, {}], [0.54, { x: -7, face: 0, lean: -14, head: -20, af: 80, ae: 10, ab: -80, be: 10, w: 20 }], [0.62, { x: -12, face: -1, lean: 16, head: 10, af: 50, ae: 20, ab: -40, lf: 34, fk: -30 }], [0.74, { x: -15, face: 0.2, lean: 18, lf: 32, fk: -36 }], [0.84, { x: -11, face: 1, lean: 14 }]] },
  ],
  felled: [ // a great blow: off his feet, and up again
    { k: [[0.28, {}], [0.36, { x: -14, rise: 20, turn: -40, lean: -16, head: -20, af: 110, ae: 0, ab: 80, be: 0, lf: 50, fk: -10, lb: 30, bk: -14, w: 60 }], [0.46, { x: -28, rise: 5, turn: -84, lean: -6, head: -16, af: 130, ae: 10, ab: 150, be: 0, lf: 40, fk: -50, lb: 10, bk: -30, w: 90 }], [0.54, { x: -31, turn: -88, lean: 0, af: 150, ae: 10, ab: 160, be: 0, lf: 12, fk: -30, lb: -4, bk: -20, w: 100 }], [0.66, { x: -31, turn: -78, lean: 20, af: 160, ae: 30, ab: 150, be: 30, lf: 110, fk: -80, lb: 100, bk: -90 }], [0.78, { x: -24, rise: 9, turn: -24, lean: 20, af: 60, ae: 40, lf: 60, fk: -90, lb: 20, bk: -90 }], [0.88, { x: -16, turn: 0, lean: 26, ...crouch }]] },
  ],
  leap: [ // over the other's head, when his back is to the wall
    { k: [[0.18, { ...crouch, lean: 24, af: -40, ae: 20, ab: -50, be: 20 }], [0.4, { rise: 74, turn: 110, lean: 20, lf: 60, fk: -110, lb: 40, bk: -110, af: 60, ae: 80, ab: 40, be: 80 }], [0.6, { rise: 84, turn: 250, lean: 20, lf: 60, fk: -110, lb: 40, bk: -110, af: 60, ae: 80, ab: 40, be: 80 }], [0.84, { rise: 3, turn: 360, lean: 26, ...crouch, af: 30, ae: 40, ab: -30 }], [1, { turn: 360 }]] },
    { k: [[0.18, { ...crouch, lean: 20, af: 160, ae: 10, ab: 170, be: 10 }], [0.42, { rise: 62, turn: -40, lean: -10, lf: 70, fk: -40, lb: -30, bk: -60, af: 150, ae: 10, ab: 120, be: 10 }], [0.62, { rise: 66, turn: 0, lean: 16, lf: 90, fk: -30, lb: -50, bk: -50, af: 100, ae: 20, ab: -80, be: 10 }], [0.84, { rise: 2, lean: 26, ...crouch }]] },
  ],
  gather: [{ k: [[0.2, { x: -4, lean: 14, head: -8, af: -30, ae: 60, ab: -48, be: 70, ...low, w: 128 }], [0.6, { x: -5, lean: 18, head: -10, af: -40, ae: 66, ab: -56, be: 74, lf: 60, fk: -72, lb: -44, bk: -20, w: 134 }], [1, { x: -4, lean: 14, head: -8, af: -30, ae: 60, ab: -48, be: 70, ...low, w: 128 }]] }],
  down: [{ k: [[0.12, { x: -7, lean: -22, head: -26, af: 60, ae: 10, ab: -50, w: 10 }], [0.34, { x: -9, lean: 20, head: 16, lf: 40, fk: -112, lb: 4, bk: -96, af: 10, ae: 20, ab: 0, be: 10, w: -30 }], [0.62, { x: -14, turn: -50, lean: 4, head: -10, lf: 30, fk: -60, lb: 0, bk: -40, af: 90, ae: 10, ab: 60, be: 10, w: 20 }], [0.8, { x: -20, turn: -89, lean: 0, head: -8, lf: 16, fk: -34, lb: -4, bk: -10, af: 140, ae: 14, ab: 156, be: 6, w: 100 }], [1, { x: -20, turn: -89, lean: 0, head: -10, lf: 14, fk: -30, lb: -6, bk: -8, af: 144, ae: 12, ab: 160, be: 4, w: 104 }]] }],
  win: [{ k: [[0.4, { x: 0, lean: -4, head: 2, af: 120, ae: 20, ab: -16, be: 20, lf: 10, fk: -6, lb: -12, bk: -4, w: 100 }], [1, { x: 0, lean: -5, head: 5, af: -14, ae: 24, ab: -26, be: 40, lf: 9, fk: -4, lb: -11, bk: -3, w: -118 }]] }],
} satisfies Record<string, Move[]>;
export type Act = keyof typeof MOVES | "stand";
/** Those that stay in their last pose. */
const STAYS = new Set<Act>(["down", "win", "gather"]);
type Pt = [number, number];
const mix = (a: number, b: number, t: number) => a + (b - a) * t, rad = (d: number) => (d * Math.PI) / 180;
const add = (p: Pt, ang: number, len: number): Pt => [p[0] + Math.sin(rad(ang)) * len, p[1] - Math.cos(rad(ang)) * len], up = (p: Pt, a: number, l: number): Pt => [p[0] + Math.sin(rad(a)) * l, p[1] + Math.cos(rad(a)) * l];
interface Cloth { p: Pt[]; q: Pt[] }
/** One of the two through the whole fight: what he does now, where he came from, and what flutters about him. */
export interface Actor { act: Act; move: Move; since: number; long: number; from: Pose; now: Pose; goes: number; way: number; cloth: Record<string, Cloth>; trail: { at: number; a: Pt; b: Pt }[]; nth: number; last: number;
  /** Where he stands on the line, how fast he goes (a man is 100 high; per millisecond), which way he faces, and that as it turns; his step. */
  X: number; v: number; dir: 1 | -1; face: number; step: number }
export const newActor = (X = 0, dir: 1 | -1 = 1): Actor => ({ ...fresh(), X, dir, face: dir });
const fresh = (): Actor => ({ act: "stand", move: { k: [] }, since: 0, long: 1, from: { ...STAND }, now: { ...STAND }, goes: 0, way: 0, cloth: {}, trail: [], nth: Math.floor(Math.random() * 7), last: 0, X: 0, v: 0, dir: 1, face: 1, step: 0 });
/** Begins an act: one of its ways, never the same twice running; from however he stands at this moment, so nothing jumps. */
export function begin(a: Actor, act: Act, at: number, long: number, armed: boolean, goes = 0): void {
  const all: Move[] = act === "stand" ? [{ k: [[1, {}]] }] : MOVES[act].filter((m: Move) => (armed ? !m.bare : !m.armed)); let m = all[(a.nth = a.nth * 5 + 3 + Math.floor(Math.random() * 4)) % all.length]!; if (m === a.move && all.length > 1) m = all[(all.indexOf(m) + 1) % all.length]!; a.nth %= 997;
  a.from = { ...a.now, turn: ((a.now.turn % 360) + 540) % 360 - 180, face: a.now.face }; a.act = act; a.move = m; a.since = at; a.long = long; a.goes = goes;
}
/** His pose at a moment: on a curve through the keys (Catmull-Rom over uneven times), so speed too goes on without a break. */
function poseOf(a: Actor, at: number): Pose {
  const t = Math.max(0, Math.min(1, (at - a.since) / a.long)), end: Key[] = STAYS.has(a.act) || a.move.k[a.move.k.length - 1]?.[0] === 1 ? [] : [[1, {}]], K: { t: number; p: Pose }[] = [{ t: 0, p: a.from }, ...[...a.move.k, ...end].map(([u, p]) => ({ t: u, p: { ...STAND, ...p } }))];
  let i = 0; while (i < K.length - 2 && K[i + 1]!.t <= t) i++;
  const k0 = K[i]!, k1 = K[i + 1]!, kp = K[Math.max(0, i - 1)]!, kn = K[Math.min(K.length - 1, i + 2)]!, d = k1.t - k0.t || 1, u = (t - k0.t) / d, u2 = u * u, u3 = u2 * u, out = {} as Pose;
  for (const n of NAMES) { const p0 = k0.p[n], p1 = k1.p[n], m0 = i ? ((p1 - kp.p[n]) / (k1.t - kp.t)) * d : 0, m1 = kn === k1 ? 0 : ((kn.p[n] - p0) / (kn.t - k0.t)) * d, flat = (p1 - p0) * m0 < 0 ? 0 : m0, flat1 = (p1 - p0) * m1 < 0 ? 0 : m1; out[n] = (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * flat * 0.8 + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * flat1 * 0.8; }
  if (out.rise < 0) out.rise = 0; return out;
}
/** One stroke of the brush through the points, as thick at each as said. */
function stroke(c: CanvasRenderingContext2D, pts: Pt[], ws: number[], fill: string | CanvasGradient, alpha = 1): void {
  const m = pts.length - 1, n = 7 * m + 4, L: Pt[] = [], W: number[] = [];
  for (let i = 0; i <= n; i++) { const u = (i / n) * m, k = Math.min(m - 1, Math.floor(u)), t = u - k, g = (j: number): Pt => pts[Math.max(0, Math.min(m, j))]!, a = g(k - 1), b = g(k), d = g(k + 1), e = g(k + 2);
    const cr = (x: 0 | 1) => 0.5 * (2 * b[x] + (d[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * d[x] - e[x]) * t * t + (3 * b[x] - a[x] - 3 * d[x] + e[x]) * t * t * t); L.push([cr(0), cr(1)]); W.push(mix(ws[k]!, ws[k + 1]!, t * t * (3 - 2 * t))); }
  const side = (s: number): Pt[] => L.map((p, i) => { const a = L[Math.max(0, i - 1)]!, b = L[Math.min(n, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1; return [p[0] - (dy / q) * W[i]! * s, p[1] + (dx / q) * W[i]! * s]; });
  c.globalAlpha = alpha; c.fillStyle = fill; c.beginPath(); side(0.5).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); for (const p of side(-0.5).reverse()) c.lineTo(...p); c.closePath(); c.fill();
  if (alpha === 1) for (const k of [0, n]) if (W[k]! > 1) { c.beginPath(); c.arc(...L[k]!, W[k]! / 2, 0, 7); c.fill(); } c.globalAlpha = 1;
}
/** A strip of cloth or hair hung at `top`: it falls, drags behind, and is `len` long. */
function hang(a: Actor, name: string, top: Pt, len: number, n: number, dt: number, wind: number, fall = 1, lift = 0): Pt[] {
  const c = (a.cloth[name] ??= { p: Array.from({ length: n }, (_, i): Pt => [top[0] + wind * i, top[1] - i * (len / n)]), q: [] }), seg = len / (n - 1); if (c.q.length !== n) c.q = c.p.map((p): Pt => [...p]);
  if (Math.hypot(c.p[0]![0] - top[0], c.p[0]![1] - top[1]) > 90) { const dx = top[0] - c.p[0]![0], dy = top[1] - c.p[0]![1]; for (const l of [c.p, c.q]) for (const p of l) { p[0] += dx; p[1] += dy; } }
  const steps = Math.max(1, Math.min(4, Math.round(dt / 8))), h = Math.min(1.4, dt / steps / 8);
  for (let s = 0; s < steps; s++) { for (let i = 1; i < n; i++) { const p = c.p[i]!, q = c.q[i]!, vx = (p[0] - q[0]) * 0.93, vy = (p[1] - q[1]) * 0.93; q[0] = p[0]; q[1] = p[1]; p[0] += vx + wind * 0.05 * h; p[1] += vy - 0.13 * fall * h * h + lift * 0.05; }
    c.p[0]![0] = top[0]; c.p[0]![1] = top[1]; for (let r = 0; r < 4; r++) for (let i = 1; i < n; i++) { const A = c.p[i - 1]!, B = c.p[i]!, dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1, e = (d - seg) / d; if (i > 1) { A[0] += dx * e * 0.5; A[1] += dy * e * 0.5; B[0] -= dx * e * 0.5; B[1] -= dy * e * 0.5; } else { B[0] -= dx * e; B[1] -= dy * e; } } for (const p of c.p) if (p[1] < 1) p[1] = 1; }
  return c.p;
}
/** Draws one where he is now. `X` where he stands and `dir` which way he faces, in units of which a man is 100 high; y upwards from the ground. */
export function drawActor(c: CanvasRenderingContext2D, a: Actor, k: Look, at: number, still: boolean): void {
  const { X, dir } = a;
  const dt = Math.max(1, Math.min(60, at - (a.last || at - 16))); a.last = at; const p = still && a.act !== "down" ? { ...STAND } : poseOf(a, at); a.now = p; const b = still ? 0 : at / 2400 + (dir > 0 ? 0 : 0.43), br = Math.sin(b * 6.283), S = k.h ?? 1, B = k.w ?? 1, resting = a.act === "stand";
  if (resting) { p.lean += br * 1.6; p.af += Math.sin(b * 6.283 + 0.8) * 6; p.ae += Math.sin(b * 12.566) * 5; p.ab += Math.sin(b * 6.283 + 2) * 6; p.lf += br * 2.4; p.fk -= Math.abs(br) * 5; p.bk -= Math.abs(br) * 5; p.w += Math.sin(b * 6.283 + 1.4) * 7; p.x += Math.sin(b * 3.14) * 3; }
  a.step += Math.abs(a.v) * dt * 0.062; const go = Math.min(1, Math.max(0, (Math.abs(a.v) - 0.05) / 0.12)) * (p.rise > 3 || a.act === "down" || a.goes && (at - a.since) / a.long > 0.42 && (at - a.since) / a.long < 0.72 ? 0 : 1);
  if (go && !k.beast) { const w = Math.sin(a.step), z = Math.cos(a.step), fwd = a.v * dir > 0 ? 1 : -0.6; p.lf = mix(p.lf, 8 + 50 * w, go); p.fk = mix(p.fk, -42 + 40 * z, go); p.lb = mix(p.lb, 8 - 50 * w, go); p.bk = mix(p.bk, -42 - 40 * z, go); p.lean += 13 * go * fwd; p.rise += go * Math.abs(w) * 3; p.ab = mix(p.ab, 10 + 50 * w, go * 0.7); if (!k.arms) p.af = mix(p.af, 20 - 50 * w, go * 0.6); }
  if (k.beast) { drawBeast(c, a, k, at, X, dir, dt, br); return; }
  const flat = Math.cos(rad(p.turn)), face = p.face * a.face, ink = k.hue;
  // the skeleton, hip at the origin, then set down so that what is lowest touches the ground
  const hip: Pt = [0, 0], neck = up(hip, p.lean, 31), ha = p.lean * 0.4 + p.head, head = up(up(neck, p.lean, 3), ha, 8.4), sh = up(hip, p.lean, 28.5), al = 14.5, AF1 = add(sh, p.af + p.lean * 0.3, al), AF2 = add(AF1, p.af + p.ae + p.lean * 0.3, al), AB1 = add(sh, p.ab + p.lean * 0.3, al), AB2 = add(AB1, p.ab + p.be + p.lean * 0.3, al), LF1 = add(hip, p.lf, 22), LF2 = add(LF1, p.lf + p.fk, 22), LB1 = add(hip, p.lb, 22), LB2 = add(LB1, p.lb + p.bk, 22);
  const turned = (q: Pt): Pt => { if (!p.turn) return q; const r = rad(-p.turn), o: Pt = [q[0], q[1] - 12]; return [o[0] * Math.cos(r) - o[1] * Math.sin(r), o[0] * Math.sin(r) + o[1] * Math.cos(r) + 12]; };
  const lowest = Math.min(...[LF2, LB2, LF1, LB1, ...(Math.abs(p.turn) > 20 ? [head, neck, hip, AF2, AB2] : [])].map((q) => turned(q)[1])), base = -lowest + 2.6 + p.rise + (k.ghost ? 7 + br * 2 : 0), cx = X + dir * (p.x + a.way) * S;
  const M = (q: Pt): Pt => { const v = turned(q); return [cx + v[0] * face * S, (v[1] + base) * S]; }, s = S, st = (q: Pt[], w: number[], f: string | CanvasGradient = ink, alp = 1) => stroke(c, q.map(M), w.map((x) => x * s), f, alp), behind = -dir * (face * dir >= 0 ? 1 : -1), wind = behind * (0.8 + br * 0.4) * s;
  const hd = (x: number, y: number): Pt => { const r = rad(ha); return [head[0] + Math.cos(r) * x + Math.sin(r) * y, head[1] - Math.sin(r) * x + Math.cos(r) * y]; }, strip = (name: string, top: Pt, len: number, n: number, ws: number[], f: string, fall = 1, lift = 0, alp = 1, blow = 1) => stroke(c, hang(a, name, M(top), len * s, n, dt, wind * blow, fall, lift), ws.map((x) => x * s), f, alp);
  // the shadow the ground keeps of him
  c.globalAlpha = 0.16 / (1 + p.rise * 0.05); c.fillStyle = "#000"; c.beginPath(); c.ellipse(cx, 1, 20 * s * (Math.abs(flat) < 0.5 ? 1.7 : 1), 2.6 * s, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  // what is behind him
  if (k.wings) for (const o of [0, 1]) for (let i = 0; i < 6; i++) { const flap = (p.rise > 4 ? 30 : a.goes ? 16 : 7) * Math.sin(b * (p.rise > 4 ? 40 : 6.283) + i * 0.16), g = -58 - i * 20 + flap + o * 9, r = 44 - i * 4.8, z = up(hip, p.lean, 25); st([z, [z[0] + Math.sin(rad(g)) * r * 0.55, z[1] - Math.cos(rad(g)) * r * 0.55 + 7], [z[0] + Math.sin(rad(g)) * r, z[1] - Math.cos(rad(g)) * r]], [1.6, 5, 0.5], ink, o ? 0.75 : 0.32); }
  if (k.cape) { const q = hang(a, "cape", M([sh[0] - 2, sh[1]]), 46 * s, 6, dt, wind * 1.6); stroke(c, q, [7, 11, 14, 15, 14, 9].map((x) => x * s), ink, 0.8); }
  if (k.tail === "fox") for (let i = 0; i < 3; i++) strip(`tail${i}`, [-2, 1], 40, 6, [3, 7, 10, 10, 7, 0.8], ink, 0.2, 1.2 + i * 1.3 + br * 0.6, i === 1 ? 0.95 : 0.7, 7);
  if (k.tail === "fish") { strip("tail", [-1, -1], 38, 6, [6, 6, 5, 3.4, 4, 9], ink, 0.5, 1 + br, 0.9, 5); }
  if (!["bald", "buns"].includes(k.hair ?? "") && (k.female || ["long", "white", "wild"].includes(k.hair ?? ""))) strip("hair", hd(-5, 4), k.female ? 38 : 25, 6, k.hair === "wild" ? [8, 9, 8, 7, 4, 0.8] : [6, 6, 5, 4, 2.6, 0.5], ink);
  // limbs: the far ones thinner and washed out
  const limb = 5.4 * Math.sqrt(B);
  st([sh, AB1, AB2], [limb * 0.95, limb * 0.72, limb * 0.5], ink, 0.62); if (!k.ghost) st([hip, LB1, LB2, [LB2[0] + (p.lb + p.bk > 30 ? 1 : 5), LB2[1] + (p.lb + p.bk > 30 ? 5 : -0.4)]], [limb * 1.25, limb * 0.95, limb * 0.6, 1.4], ink, 0.62);
  if (k.skirt || k.ghost) { const f = hang(a, "hemF", M([2.5 * B, 1]), 30 * s, 5, dt, wind * 0.3), g = hang(a, "hemB", M([-2.5 * B, 1]), 32 * s, 5, dt, wind); c.globalAlpha = k.ghost ? 0.5 : 0.82; c.fillStyle = ink; c.beginPath(); c.moveTo(...f[0]!); const kf = M(LF1), kb = M(LB1); c.lineTo(...f[0]!); c.quadraticCurveTo(...kf, (f[4]![0] + kf[0] * 1.4) / 2.4, (f[4]![1] + kf[1] * 0.4) / 1.4); c.quadraticCurveTo((kf[0] + kb[0]) / 2, Math.min(kf[1], kb[1]) - 6 * s, (g[4]![0] + kb[0]) / 2, g[4]![1]); c.quadraticCurveTo(...kb, ...g[0]!); c.closePath(); c.fill(); c.globalAlpha = 1; }
  if (!k.ghost) st([hip, LF1, LF2, [LF2[0] + (p.lf + p.fk > 30 ? 1 : 6), LF2[1] + (p.lf + p.fk > 30 ? 6 : -0.4)]], [limb * 1.4, limb * 1.05, limb * 0.66, 1.6]);
  // the body: one full stroke, wide at the shoulders
  st([up(neck, p.lean, 1), sh, up(hip, p.lean, 13), hip, add(hip, 0, 2.5)], [3.4, 9.4 * B, 7.4 * B, 7.4 * B, 6.4 * B]); if (k.mail) for (let i = 0; i < 3; i++) { const y = 10 + i * 6, q = up(hip, p.lean, y), r = rad(p.lean); st([[q[0] - Math.cos(r) * 5 * B, q[1] + Math.sin(r) * 5 * B], [q[0] + Math.cos(r) * 5 * B, q[1] - Math.sin(r) * 5 * B]], [1.1, 1.1], ink, 0.8); }
  { const q = up(hip, p.lean, 4), r = rad(p.lean); st([[q[0] - Math.cos(r) * 5.4 * B, q[1] + Math.sin(r) * 5.4 * B], [q[0] + Math.cos(r) * 5.4 * B, q[1] - Math.sin(r) * 5.4 * B]], [4, 4], ink); strip("sash", [q[0] - 3, q[1]], 36, 7, [3.4, 3.8, 4, 3.6, 3, 2, 0.5], ink); strip("sash2", [q[0] - 3, q[1]], 26, 6, [2.4, 3, 3, 2.4, 1.6, 0.4], ink, 1, 0.3, 0.75); }
  // the head: a round drop of ink with a little light in it
  st([neck, head], [3.4, 3.4]); if (k.ears === "leaf") st([hd(-2, 0), hd(-13, 5)], [4, 0.5]);
  c.fillStyle = ink; c.beginPath(); c.arc(...M(head), 7.4 * s, 0, 7); c.fill(); 
  switch (k.hair ?? (k.female ? "long" : "knot")) {
    case "knot": st([hd(-2, 7), hd(-3.6, 13)], [3.4, 5], ink); strip("band", hd(-6, 3), 20, 5, [2.2, 2.6, 2.4, 1.6, 0.4], ink); st([hd(-7, 2.8), hd(6.6, 3.6)], [1.9, 1.9], ink); break;
    case "long": if (k.female) { st([hd(-2, 7), hd(-5, 13), hd(-9, 11)], [4.6, 5.4, 1.4], ink); st([hd(-9, 14), hd(3, 10)], [0.9, 1.4], ink); } st([hd(-7, 2.8), hd(6.6, 3.8)], [1.9, 1.9], ink); strip("band", hd(-6, 3), 24, 5, [2, 2.6, 2.4, 1.6, 0.4], ink); break;
    case "white": st([hd(-6, 2), hd(-3, 8), hd(3, 7.4), hd(6, 4)], [3.4, 4.4, 3.6, 1.6], ink); st([hd(-2, 8), hd(-3, 13)], [3, 4.4], ink); break;
    case "bald": c.fillStyle = ink; c.beginPath(); c.arc(...M(head), 7.2 * s, 0, 7); c.fill(); st([hd(-7, 1), hd(-6, 6)], [1, 1], ink, 0.5); break;
    case "helm": case "plume": st([hd(-8, -3), hd(-7, 5), hd(0, 9), hd(7, 5), hd(8, 2)], [3, 5, 6.4, 5, 2], ink); st([hd(-8, 2.6), hd(8, 3.4)], [1.6, 1.6], ink); if (k.hair === "plume") { strip("plume", hd(0, 10), 30, 6, [2, 4, 4.4, 3.6, 2.4, 0.5], ink, 0.5, 2.6); } else st([hd(0, 9), hd(-1, 16)], [2.4, 0.8], ink); break;
    case "scholar": st([hd(-1, 5), hd(-1, 13)], [12, 10], ink); strip("ribbon", hd(-6, 9), 24, 5, [1.8, 2.4, 2.4, 1.8, 0.5], ink); strip("ribbon2", hd(-6, 9), 19, 5, [1.6, 2, 2, 1.4, 0.4], ink); break;
    case "taoist": st([hd(-1, 6), hd(-1, 13)], [9, 7], ink); st([hd(-9, 10), hd(7, 9.6)], [0.8, 1.1], ink); strip("ribbon", hd(-5, 7), 22, 5, [1.6, 2.2, 2.2, 1.6, 0.4], ink); break;
    case "straw": st([hd(-16, 3), hd(0, 11), hd(15, 3.6)], [0.8, 8, 0.8], ink); break;
    case "scarf": st([hd(-7, 3), hd(0, 7.4), hd(7, 3.6)], [3, 6, 2.6], ink); strip("band", hd(-6.5, 3), 24, 5, [2.6, 3.4, 3, 2, 0.5], ink); break;
    case "horns": st([hd(-7, 3), hd(0, 7.4), hd(7, 3.6)], [3, 6, 2.4], ink); for (const x of [-1, 1]) st([hd(x * 4.5, 7), hd(x * 11.5, 11), hd(x * 11.5, 20)], [3.6, 2.8, 0.5], ink); break;
    case "buns": for (const x of [-1, 1]) { c.fillStyle = ink; c.beginPath(); c.arc(...M(hd(x * 5 - 1, 8)), 3.6 * s, 0, 7); c.fill(); strip(`bun${x}`, hd(x * 5 - 1, 6), 12, 4, [1.6, 1.8, 1.4, 0.4], ink); } break;
    case "wild": for (let i = 0; i < 6; i++) st([hd(-6 + i * 1.6, 4 + i * 0.4), hd(-15 + i * 4.8, 11 + (i % 2) * 4 + br)], [3.6, 0.5], ink); break;
  }
  if (k.ears === "fox") for (const x of [-1, 1]) st([hd(x * 3.6 - 0.6, 5), hd(x * 5 - 1, 16)], [5.4, 0.5], ink); if (k.ears === "fin") for (const y of [5, 0, -4]) st([hd(-4, 0), hd(-15, y * 1.8 + 2)], [2.4, 0.5], ink, 0.9); if (k.ears === "leaf") for (const [x, y] of [[-8, 11], [-1, 15], [6, 11]] as const) st([hd(x * 0.5, 6), hd(x, y)], [3.4, 0.5], ink);
  if (k.beard) strip("beard", hd(4, -4), 17, 4, [3.4, 3.6, 2.2, 0.4], ink);
  // the weapon, then the near arm over it
  const wa = p.w + p.lean * 0.4, tip = (l: number, o = 0): Pt => [AF2[0] + Math.cos(rad(wa)) * l - Math.sin(rad(wa)) * o, AF2[1] + Math.sin(rad(wa)) * l + Math.cos(rad(wa)) * o], long: Record<string, number> = { sword: 45, blade: 41, staff: 42, spear: 62, hammer: 38, whip: 50, bow: 14 };
  switch (k.arms) {
    case "sword": st([tip(-7), tip(3)], [2, 2.2], ink); st([tip(2.6, -3.4), tip(2.6, 3.4)], [1.6, 1.6], ink); st([tip(4), tip(24), tip(45)], [2.9, 2.5, 0.4], ink); st([tip(5), tip(43)], [0.8, 0.2], ink); strip("tassel", tip(-7), 13, 4, [1.4, 1.8, 1.6, 0.5], ink); break;
    case "blade": st([tip(-8), tip(3)], [2.4, 2.4], ink); st([tip(3, -3.6), tip(3, 3.6)], [1.6, 1.6], ink); st([tip(4), tip(18, -1), tip(32, 0.6), tip(41, 5)], [3.4, 5.4, 6.2, 0.4], ink); st([tip(6, -1.8), tip(20, -3.2), tip(34, -1.4), tip(41, 4.6)], [0.5, 0.9, 0.9, 0.2], ink); strip("tassel", tip(-8), 12, 4, [1.6, 2.2, 2, 0.5], ink); break;
    case "staff": st([tip(-36), tip(42)], [2.8, 2.8], ink); for (const l of [-36, 38]) st([tip(l), tip(l + 4)], [3.6, 3.6], ink); break;
    case "spear": st([tip(-36), tip(46)], [2.4, 2.4], ink); st([tip(45), tip(51), tip(62)], [2, 5, 0.4], ink); for (const i of [0, 1, 2]) strip(`tuft${i}`, tip(45), 11 + i * 2, 4, [2.4, 2.4, 1.8, 0.4], ink); break;
    case "hammer": st([tip(-9), tip(30)], [2.6, 2.6], ink); st([tip(33, -7), tip(33, 7)], [12, 12], ink); break;
    case "whip": { const q = hang(a, "whip", M(tip(4)), 58 * s, 9, dt, Math.cos(rad(wa)) * face * 3, 0.5); st([tip(-6), tip(5)], [2.6, 2.6], ink); stroke(c, q, [2.4, 2.4, 2.2, 2, 1.8, 1.5, 1.2, 0.9, 0.3].map((x) => x * s), ink); break; }
    case "bow": { const q = (o: number, l: number) => tip(l, o); st([q(-22, -5), q(-13, 5), q(0, 8), q(13, 5), q(22, -5)], [0.8, 2.6, 3, 2.6, 0.8], ink); st([q(-22, -5), [mix(AB2[0], q(0, -5)[0], a.goes ? 0.2 : 0.9), mix(AB2[1], q(0, -5)[1], a.goes ? 0.2 : 0.9)], q(22, -5)], [0.5, 0.5, 0.5], ink); break; }
  }
  st([sh, AF1, AF2], [limb * 1.1, limb * 0.84, limb * 0.56]); if (k.skirt) strip("sleeve", [mix(AF1[0], AF2[0], 0.7), mix(AF1[1], AF2[1], 0.7)], 15, 4, [4, 5, 4.4, 1], ink, 1, 0, 0.85);
  c.fillStyle = ink; c.beginPath(); c.arc(...M(AF2), 2.3 * s, 0, 7); c.fill();
  // the sweep of what strikes
  const u = (at - a.since) / a.long, foot = a.move.by === "foot"; if (a.goes && u > 0.2 && u < 0.72) a.trail.push(foot ? { at, a: M(LF2), b: M([mix(LF1[0], LF2[0], 0.55), mix(LF1[1], LF2[1], 0.55)]) } : k.arms && k.arms !== "bow" ? { at, a: M(tip(long[k.arms] ?? 40)), b: M(tip((long[k.arms] ?? 40) * 0.45)) } : { at, a: M(AF2), b: M([mix(AF1[0], AF2[0], 0.7), mix(AF1[1], AF2[1], 0.7)]) });
}
/** The sweeps, laid over the paper itself so that the grain does not break them. */
export function drawTrail(c: CanvasRenderingContext2D, a: Actor, hue: string, at: number): void {
  const LIFE = 210; while (a.trail.length && at - a.trail[0]!.at > LIFE) a.trail.shift(); const T = a.trail; c.fillStyle = hue;
  for (let i = 1; i < T.length; i++) { const p = T[i - 1]!, q = T[i]!, f = 1 - (at - q.at) / LIFE; if (f <= 0 || Math.hypot(p.a[0] - q.a[0], p.a[1] - q.a[1]) < 0.6) continue; const inn = (z: { a: Pt; b: Pt }, g: number): Pt => [mix(z.a[0], z.b[0], g), mix(z.a[1], z.b[1], g)]; c.globalAlpha = 0.42 * f * f; c.beginPath(); c.moveTo(...p.a); c.lineTo(...q.a); c.lineTo(...inn(q, f)); c.lineTo(...inn(p, Math.max(0, f - 0.08))); c.closePath(); c.fill(); }
  c.globalAlpha = 1;
}
function drawBeast(c: CanvasRenderingContext2D, a: Actor, k: Look, at: number, X: number, dir: 1 | -1, dt: number, br: number): void {
  const ink = k.hue, t = Math.max(0, Math.min(1, (at - a.since) / a.long)), bell = (m: number, w: number) => Math.exp(-(((t - m) / w) ** 2)), kind = a.nth % 3, hit = a.goes ? bell(0.5, 0.16) : 0, wind = a.goes ? bell(0.24, 0.1) : 0, off = ["dodge", "hurt", "block", "felled"].includes(a.act) ? bell(0.55, 0.17) : 0, jump = a.goes && kind !== 1 ? bell(0.4, 0.13) * 26 : a.act === "dodge" ? off * 20 : a.act === "felled" ? off * 12 : 0, S = k.h ?? 1, dead = a.act === "down" ? Math.min(1, t * 1.5) : 0, run = Math.min(1, Math.abs(a.v) / 0.12);
  const cx = X + dir * (a.way + hit * 14 - wind * 10 - off * 15) * S, tilt = rad((jump * 0.7 - hit * 10 - wind * 8 + (a.act === "hurt" ? -off * 14 : 0)) * (1 - dead)), M = (q: Pt): Pt => { const y = q[1] * (1 - dead * 0.6); return [cx + dir * (q[0] * Math.cos(tilt) - (y - 24) * Math.sin(tilt)) * S, Math.max(1.5, (q[0] * Math.sin(tilt) + (y - 24) * Math.cos(tilt) + 24) * S + jump * S)]; };
  const st = (q: Pt[], w: number[], f: string = ink, alp = 1) => stroke(c, q.map(M), w.map((x) => x * S), f, alp), strip = (n: string, top: Pt, len: number, m: number, w: number[], f: string, fall: number, lift: number, alp = 1) => stroke(c, hang(a, n, M(top), len * S, m, dt, -dir * 3, fall, lift), w.map((x) => x * S), f, alp), eye = (q: Pt) => { if (dead > 0.6) return; c.fillStyle = ink; c.beginPath(); c.arc(...M(q), 1.8 * S, 0, 7); c.fill(); };
  c.globalAlpha = 0.16; c.fillStyle = "#000"; c.beginPath(); c.ellipse(cx, 1, 32 * S, 2.8 * S, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  if (k.beast === "snake") { const w = br * 3, r = hit * 34 - wind * 14 - off * 10; st([[-40, 4], [-20, 7 + w * 0.4], [4, 4], [18, 8], [4, 17], [-14, 15], [-12 + r * 0.2, 28], [2 + r * 0.4, 41 - hit * 6], [6 + r * 0.8, 57 - hit * 18 + w], [22 + r, 60 - hit * 24 + w], [33 + r, 56 - hit * 24 + w]], [0.8, 5, 8, 10, 11, 11, 11, 10, 9, 10, 3]); st([[35 + r, 56 - hit * 24 + w], [45 + r, 53 - hit * 24 + w * 2]], [1.2, 0.4], ink); st([[2 + r * 0.4, 44 - hit * 6], [7 + r * 0.8, 57 - hit * 18 + w]], [2.4, 2], ink, 0.9); eye([26 + r, 62 - hit * 24 + w]); if (hit > 0.3) a.trail.push({ at, a: M([33 + r, 56 - hit * 24]), b: M([20 + r, 60 - hit * 24]) }); return; }
  if (k.beast === "bird") { const y = 46 + br * 4 - hit * 18 + wind * 14, f = Math.sin(at / (hit > 0.2 ? 60 : 150)) * 26; for (const o of [1, 0]) for (let i = 0; i < 7; i++) { const g = rad(112 + i * 13 + f + hit * 26 - o * 14), r = 50 - i * 3.6; st([[-2, y + 5], [-2 + Math.cos(g) * r * 0.5, y + 9 + Math.sin(g) * r * 0.55], [-2 + Math.cos(g) * r, y + Math.sin(g) * r]], [2.6, 6, 0.6], ink, o ? 0.4 : 0.85); } for (let i = 0; i < 3; i++) strip(`t${i}`, [-22, y - 2], 26 + i * 5, 5, [2.4, 4, 4, 3, 0.6], ink, 0.4, 1 - i); st([[-26, y - 3], [-8, y], [8, y + 4], [19 + hit * 4, y + 13 - hit * 6]], [3, 12, 12, 7]); st([[20 + hit * 4, y + 14 - hit * 6], [31 + hit * 5, y + 10 - hit * 8]], [5, 0.6], ink); eye([20 + hit * 4, y + 16 - hit * 6]); for (const x of [0, 6]) st([[x, y - 5], [x + 4 + hit * 14, y - 18 + hit * 8]], [2.4, 0.8], ink); if (hit > 0.3) a.trail.push({ at, a: M([31, y + 8]), b: M([10, y]) }); return; }
  const y = 31 + br - wind * 7, open = Math.max(hit, 0.12), claw = kind === 1 ? hit : jump / 26;
  const leg = (x: number, far: number, ph: number) => { const fw = x > 0, r = run * Math.sin(at / 70 + ph) * 9, u2 = fw ? claw * 22 : jump * 0.1; st([[x, y - 1], [x + (fw ? 4 : -7) + r * 0.5 + (fw ? claw * 14 : -jump * 0.3), 16 + u2], [x + (fw ? 1 : 2) + r + (fw ? claw * 26 : -jump * 0.7), 2.4 + u2 * 1.1], [x + (fw ? 6 : 7) + r + (fw ? claw * 28 : -jump * 0.7), 1.8 + u2 * 1.05]], [9, 5.4, 3.8, 1.4], ink, far); };
  leg(-17, 0.5, 2); leg(21, 0.5, 0.6); if (k.tail === "fox") for (let i = 0; i < 6; i++) strip(`tail${i}`, [-24, y + 2], 42, 6, [3, 6, 8.6, 8.6, 6, 0.6], ink, 0.15, 0.6 + i * 1.1 + br * 0.5, 0.85); else strip("tail", [-26, y + 4], 32, 6, [4, 3.4, 3, 2.6, 2.2, 0.6], ink, 0.3, 1.4 + br);
  st([[-25, y + 1], [-8, y + 5 - wind * 4], [12, y + 5], [25, y + 12]], [15, 16.5, 18.5, 13]); for (let i = 0; i < 9; i++) st([[-20 + i * 5.4, y + 10 + (i > 6 ? 4 : 0)], [-27 + i * 5.4, y + 18 + (i % 3) * 2.4 + (i > 6 ? 4 : 0) + br]], [3.2, 0.4], ink, 0.9);
  st([[25, y + 14], [33, y + 16], [45 + hit * 4, y + 12 + hit * 3]], [13, 12.5, 4.4]); st([[31, y + 11], [43 + hit * 3, y + 7 - open * 9]], [6, 2]); if (open > 0.2) st([[36, y + 11], [43 + hit * 3, y + 9]], [2, 3], ink, Math.min(1, open)); for (const x of [40, 44]) st([[x, y + 11], [x + 0.6, y + 7 - open * 2]], [1.5, 0.2], ink); for (const x of [0, 5]) st([[27 + x, y + 19], [24 + x, y + 30]], [4.4, 0.5]); st([[20, y + 16], [27, y + 9]], [3, 3], ink, 0.9); eye([34, y + 18]); leg(-22, 1, 0); leg(25, 1, 3.4);
  if (hit > 0.3) a.trail.push(kind === 1 ? { at, a: M([52, 26 + claw * 12]), b: M([40, 20]) } : { at, a: M([47, y + 14]), b: M([33, y + 6]) });
}
/** The grain of the paper, which takes some of the ink back: long dry streaks and a cloudy wash. */
let grain: HTMLCanvasElement | undefined;
export function paper(): HTMLCanvasElement {
  if (grain) return grain; const n = 256, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d")!, r = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, e = (t: number) => t * t * (3 - 2 * t);
  const at = (u: number, v: number, s: number, z: number) => { const g = n / s, h = n / z, a = Math.floor(u / s), b = Math.floor(v / z), p = e((u % s) / s), q = e((v % z) / z), f = (i: number, j: number) => r(((a + i) % g) + s, ((b + j) % h) + z); return mix(mix(f(0, 0), f(1, 0), p), mix(f(0, 1), f(1, 1), p), q); };
  const d = x.createImageData(n, n); for (let v = 0; v < n; v++) for (let u = 0; u < n; u++) { const w = 0.55 * at(u, v, 32, 32) + 0.3 * at(u, v, 8, 8) + 0.15 * at(u, v, 2, 2), dry = Math.max(0, at(u, v, 16, 2) - 0.7) * 1.7; d.data[(v * n + u) * 4 + 3] = 255 * Math.min(0.72, Math.max(0, (w - 0.42) * 0.9) + dry * w); } x.putImageData(d, 0, 0); return (grain = c);
}
