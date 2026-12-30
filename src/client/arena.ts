// A fight takes the whole screen (owner 2026-12-26: 「打鬥還是要全 screen，分清敵我」). Left and right the two of it, as ink pictures that stand still; before them one long line, on which souls of wet ink fight it out with their weapons and in their armour (soul.ts), each side one colour
// (「水墨人在打，不會要太有線條」, 「有時會打出水墨」, 「或者考慮兩個魂球在打」, 「最好還是一條線上，才看到飛與地上的分別，還有同時多敵人」, 「三方互攻」, 「可以再多到五個」, 「多人後要可以按人數增加」: past five the line grows beyond the screen, which goes along with me): a shadow on the line tells who is in the air. Two armies are seen from above, every few men a drop, drawn up in their 陣形.
// Then the blows in words, mine from the left, his from the right; at the foot the buttons. Everything else (the hour, the tabs, the map, the four doors) is away until it is over.
import { lay } from "./drops.js";
import { figure, hero, type Hero } from "./scene.js";
import type { Picture } from "./sights.js";
import { drawFlare } from "./flare.js";
import { isForm } from "../shared/forms.js";
import { markRing, wayRing, waySign } from "./ways.js";
import type { Fx } from "../shared/data/looks.js";
import { STANDS, crest, drawFlock, drawSoulOf, flocks, poled, mixStand, type Stand, type Gear, type Hues, HUES, TINT, edge, huesNow, pinHue, type Pose, type Tint } from "./soul.js";
import type { Array_ } from "../shared/array.js";
import { t as tr } from "../shared/i18n.js";

export interface Fighting { name: string; pic?: Picture | Hero; share: number; word: string; form?: string; beats?: boolean; windup?: boolean; down?: boolean; more?: number;
  /** 行動力 now and what the next heartbeat adds, of 100; none in a battle of armies. */
  ap?: number; pace?: number;
  /** The arts he strikes, blocks and steps aside by; whose colour he has. */
  arts?: string; side?: Side }
/** One on the line: whose side ("me", "foe", and in a fight of more sides x1 to x6), whom he is at, what he carries, the way he fights now, and whether he is light on his feet (輕功). */
export interface One { id: string; name: string; side: Side; /** His own colour, whichever side he is on (owner 2026-12-28: 「多人混戰有很多敵」). */ tone: Side; share: number; at: string; down?: boolean; windup?: boolean; gear: Gear; way?: How; wayWord: string; light: boolean;
  /** Aloft: on a flying sword, on a cloud, or by his own wings; what he rides on the ground; held fast (定身). */
  air?: "sword" | "cloud" | "wings"; mount?: Mount; stuck?: boolean }
export type Mount = "horse" | "tiger" | "donkey" | "camel" | "ox";
/** What goes across in his stead: an arrow, the sword itself, 劍氣, a spell. */
export type Far = "arrow" | "sword" | "qi" | "spell" | "flock";
/** An army: how many, how drawn up, and whether it has a wall at its back. */
export interface Host extends Fighting { men: number; array: Array_; wall: boolean }
export type How = "gang" | "kuai" | "qiao"; export type End = "hit" | "block" | "dodge";
export type Side = "me" | "foe" | "x1" | "x2" | "x3" | "x4" | "x5" | "x6" | "x7" | "x8" | "x9" | "x10";
/** The two whose cards and pictures stand at the sides; the two hosts. */
type Pair = "me" | "foe";
const box = document.getElementById("arena")!, still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (cls: string, up: HTMLElement, tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; up.append(e); return e; };
const stage = el("ring2", box);
/** One of the two: his picture, his name, his 氣 and 行動力, and how he looks. */
function side(which: "me" | "foe") {
  const pic = el(`pic ${which}`, stage), card = el(`card ${which}`, box, which === "foe" ? "button" : "div"), top = el("nm", card), seal = el("seal", top, "i"), name = el("n", top, "b"), bar = el("bar", card), fill = el("fill", bar, "b"), ap = el("ap", card), apfill = el("fill", ap, "b"), foot = el("ft", card), arts = el("arts", card), word = el("w", foot, "span"), form = el("fm", foot, "span");
  return { pic, card, arts, seal, name, fill, bar, ap, apfill, word, form, shown: "", formWas: "", apWas: "", down: false, windup: false };
}
const S = { me: side("me"), foe: side("foe") }, field = el("field", stage, "canvas") as HTMLCanvasElement, call = el("call", stage), end = el("end", stage);
export const foeCard = S.foe.card as HTMLButtonElement;
export const moreBtn = el("arenamore", box, "button") as HTMLButtonElement; moreBtn.type = "button"; moreBtn.textContent = "⋯"; foeCard.type = "button";
/** 畫符, under the ring: only for one who has learnt it (main.ts). */
export const paperBtn = el("arenafu", box, "button") as HTMLButtonElement; paperBtn.type = "button"; paperBtn.hidden = true;
/** 剛快巧相剋, in the corner: tapped, it says it in words. */
export const ring = wayRing(); stage.append(ring);

/** The clock of the stage: it all but stands for a moment when a blow lands, so that one feels it. */
let clock = 0, before = 0, held = 0, W = 390, H = 200, army = false, over: Pair | "" = "";
let hues: Hues = HUES, huesAt = "", drawing = 0;
const any = (n: number) => Math.random() * n, ease = (t: number): number => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); }, bump = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2)), wide = (s: Side): 1 | -1 => (s === "me" ? -1 : 1);
function portrait(s: Pair, pic: Fighting["pic"]): void {
  const x = S[s], key = pic ?? ""; if (x.shown === key) return; x.shown = key; x.pic.replaceChildren(); x.pic.classList.toggle("own", key.startsWith("h-")); x.pic.style.marginLeft = key.startsWith("h-dream") && s === "me" ? "20px" : ""; /* (the cloak reaches far back) */ if (!key) return;
  void (key.startsWith("h-") ? hero(key as Hero) : figure(key as Picture)).then((c) => { if (x.shown !== key) return; const o = document.createElement("canvas"); o.width = c.width; o.height = c.height; o.getContext("2d")!.drawImage(c, 0, 0); x.pic.replaceChildren(o); }, () => undefined);
}
/** Blows still to be seen that this one is to take. What they did to him is not shown before them (owner 2026-12-27: 「攻擊好像死了才攻擊」: his bar fell and he burst, and only then came the blow). */
const owed = (id: string): number => waiting.filter((b) => b.to === id).length + lands.filter((b) => b.to === id && b.last).length;
interface Bar { share: number; want: number; word: string; down: boolean }
const bars: Record<Pair, Bar> = { me: { share: 1, want: 1, word: "", down: false }, foe: { share: 1, want: 1, word: "", down: false } };
/** All of it, or, with other blows yet to come, his part of it. */
function showBar(k: Pair, left = 0): void {
  const s = S[k], b = bars[k]; b.share = b.want > b.share || !left ? b.want : b.share + (b.want - b.share) / (left + 1);
  s.fill.style.width = `${(b.share * 100).toFixed(1)}%`; s.bar.classList.toggle("low", b.share < 0.3); if (!left) { if (s.word.textContent !== b.word) s.word.textContent = b.word; s.pic.classList.toggle("down", b.down); }
}
function cards(me: Fighting, foe: Fighting): void {
  S.me.seal.textContent = document.documentElement.lang === "en" ? "You" : "我"; S.foe.seal.textContent = tr("敵");
  for (const [k, f] of [["me", me], ["foe", foe]] as const) {
    const s = S[k], r = Math.max(0, Math.min(1, f.share)); portrait(k, f.pic);
    const name = f.name + (!f.more ? "" : document.documentElement.lang === "en" ? ` +${f.more}` : tr("等{0}人", f.more + 1)); if (s.name.textContent !== name) { s.name.textContent = name; s.name.classList.toggle("long", f.name.length > (document.documentElement.lang === "en" ? 12 : 5)); }
    Object.assign(bars[k], { want: r, word: f.word, down: !!f.down }); if (!owed(k === "me" ? "me" : focus)) showBar(k); s.arts.textContent = f.arts ?? ""; if (army || k === "me") s.card.dataset.side = f.side ?? k; if (s.formWas !== (f.form ?? "")) { s.formWas = f.form ?? ""; if (isForm(f.form)) s.form.replaceChildren(waySign(f.form)); else s.form.textContent = f.form ?? ""; } s.form.classList.toggle("beats", !!f.beats);
    // 行動力 runs up to where it will be when the next heartbeat comes; full, he strikes
    s.ap.hidden = f.ap === undefined; const w = `${f.ap}`; if (f.ap !== undefined && (s.apWas !== w || ticked)) { s.apWas = w; const b = s.apfill, a = Math.max(0, Math.min(1, f.ap / 100)), z = Math.max(0, Math.min(1, (f.ap + (f.pace ?? 100)) / 100)); b.style.transition = "none"; b.style.width = `${a * 100}%`; if (ticked && !still.matches) { void b.offsetWidth; b.style.transition = `width ${f.ap + (f.pace ?? 100) > 100 ? Math.round((2000 * (100 - f.ap)) / (f.pace ?? 100)) : 2000}ms linear`; b.style.width = `${z * 100}%`; } }
  }
  ticked = false; call.textContent = foe.windup && !foe.down ? tr("他要出絕招了！") : ""; call.hidden = !call.textContent;
}
let ticked = false;
/** A heartbeat has gone by. */
export function beat(): void { ticked = true; }

// ---------- souls ----------
interface Soul extends One { haste?: number; flock?: number; X: number; Z: number; vx: number; vz: number; ox: number; oz: number; swell: number; act: How | End | "big" | ""; since: number; long: number; to: string; far?: Far; over: boolean; near: number; past: number; aimX: number; aimY: number; stopped: boolean; turn: number; face: number; walk: number; gap: number; gapAt: number; A: number; busy: number; gone?: number; leaves?: boolean; shed: number; seed: number; dir: number; w: number; reach: number; fist: number; guard: number; stamp: number; run: number; want?: number; /** How he stands, on its way to how his way wants it. */ stand?: Stand; /** The light his blade leaves behind it. */ trail?: { q: [number, number, number, number]; at: number }[]; doom?: "lies" | "gone" }
/** What a soul leaves behind it: ink going off in water. */
interface Puff { x: number; y: number; vx: number; vy: number; r: number; grow: number; at: number; life: number; a: number; k: number; hue: Side | Tint }
/** Ink thrown on the page. */
interface Stain { kind: "blot" | "fling" | "sweep" | "wet" | "soft"; x: number; y: number; r: number; turn: number; at: number; life: number; a: number; k: number; hue: Side; pop: number }
const souls = new Map<string, Soul>(), puffs: Puff[] = [], stains: Stain[] = [];
/** What the weapons of their own kind let loose (flare.ts): on whom, from where. */
const flares: { fx: Fx | undefined; pin: number; to: Soul; x0: number; y0: number; at: number; life: number; size: number; seed: number }[] = [];
/** How long the line is, and how far along it the screen has gone. */
let L = 390, cam = 0;
/** Whom I am at; where on the line the two of us range; how large a soul is, and how many there are. */
let focus = "", R = 15, crowd = 2;
const FOOT = 30, floor = () => H - FOOT, /** How high he is drawn: near the names above, the higher he is thrown the less it shows, so that nobody leaves the picture. */
  rise = (h: number) => { const most = Math.max(60, floor() - R * 1.12 - 112), k = most * 0.55; return h <= k ? h : k + (most - k) * (1 - Math.exp(-(h - k) / (most - k))); }, sy = (s: Soul) => floor() - R * 1.12 - rise(s.A + s.Z + s.oz), sx = (s: Soul) => s.X + s.ox;
/** Tapped: whom one would rather fight. */
let onPick: (id: string) => void = () => undefined; export const picked = (f: (id: string) => void): void => { onPick = f; };
function enter(o: One, i: number): Soul { const left = o.id === "me" || o.id !== focus && (o.side === "me" || i % 2 === 0), s: Soul = { ...o, X: left ? -30 - i * 8 : L + 30 + i * 8, Z: 0, vx: 0, vz: 0, ox: 0, oz: 0, swell: 1, act: "", since: 0, long: 1, to: "", over: false, near: 0, past: 0, aimX: 0, aimY: 0, stopped: false, turn: 0, face: left ? 1 : -1, walk: 0, gap: 84, gapAt: 0, A: 0, busy: 0, shed: 0, seed: Math.floor(any(60)), dir: left ? 1 : -1, w: 40, reach: 0, fist: 0, guard: 0, stamp: clock - 900, run: 0, down: false }; souls.set(o.id, s); return s; }
const stain = (kind: Stain["kind"], x: number, y: number, r: number, turn: number, life: number, a: number, hue: Side, pop = 110): void => { stains.push({ kind, x, y, r, turn, at: clock, life, a, k: Math.floor(any(60)), hue, pop }); if (stains.length > 260) stains.shift(); };
const puff = (x: number, y: number, vx: number, vy: number, r: number, life: number, a: number, hue: Side | Tint, grow = 1.1): void => { if (puffs.length < 520) puffs.push({ x, y, vx, vy, r, grow, at: clock, life, a, k: Math.floor(any(60)), hue }); };
function fall(s: Soul | undefined, yes: boolean): void {
  if (!s || !!s.down === yes) return; settle(s); s.down = yes; s.act = ""; if (!yes) return; const x = sx(s), y = sy(s); // he bursts, and lies on the line as a blot
  for (let i = 0; i < 24; i++) { const a = any(6.28), v = 0.02 + any(0.09); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, R * (0.4 + any(0.6)), 900 + any(900), 0.5, s.tone); } stain("blot", x, y, R * 4.4, -1.57 + any(1) - 0.5, 4200, 0.85, s.tone); stain("wet", x, floor() - 3, R * 1.5, any(6), 7000, 0.75, s.tone, 500);
}
export function drawArena(me: Fighting, foe: Fighting, all: One[], at: string, stands: (id: string) => boolean = () => false): void {
  cards(me, foe); ring.hidden = army; if (army) return; markRing(ring, isForm(me.form) ? me.form : undefined, isForm(foe.form) ? foe.form : undefined); focus = at; crowd = all.length;
  all.forEach((o, i) => { const s = souls.get(o.id) ?? enter(o, i), was = s.wayWord, down = s.down, seen = s.share; Object.assign(s, o); s.down = down; s.want = o.share; if (owed(o.id) && o.share < seen) s.share = seen; if (o.wayWord && o.wayWord !== was) { s.stamp = clock; for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28; puff(sx(s), sy(s), Math.cos(a) * 0.09, Math.sin(a) * 0.09, 5, 420, 0.5, s.tone); } } if (o.down && !s.down && owed(o.id)) s.doom = "lies"; else { s.doom = undefined; fall(s, !!o.down); } }); // another way of fighting: stamped on him
  { const his = souls.get(focus)?.tone ?? "foe"; S.foe.card.dataset.side = ring.dataset.side = his; }
  const now = new Set(all.map((x) => x.id)); for (const s of souls.values()) if (!now.has(s.id)) { if (s.gone === undefined && !s.down && stands(s.id)) { s.gone = clock + 1500; s.dir = s.X < L / 2 ? -1 : 1; s.leaves = true; } else if (s.gone === undefined) { if (owed(s.id)) s.doom = "gone"; else { fall(s, true); s.gone = clock + 900; } } } else if (s.leaves) { s.leaves = false; s.gone = undefined; } // one who steps out of the fight walks off; one who is felled bursts
}
/** Blows come together from the rules; here each waits until the one who strikes and the one who is struck are free, so that one sees who strikes and what the other does. */
interface Seen { from: string; to: string; how: How; end: End; big: boolean; name: string; by: string; far?: Far;
  /** Called when it begins, and when it lands: the words for it come with it. */
  begin?: () => void; tell?: () => void }
/** All that one heartbeat (2000 ms) brought is seen well before the next, so that what one sees is what has just happened (owner 2026-12-27: 「攻防與實際有出入？」: it lagged by up to four seconds, and showed 快 when one was at 剛 already). */
const BEAT_SHOWN = 1250;
const waiting: Seen[] = [], lands: (Seen & { at: number; last: boolean; pre?: boolean })[] = [];
const words = (b: Seen | undefined): void => { b?.begin?.(); b?.tell?.(); };
export function blowSeen(b: Seen): void { if (box.hidden || army || document.hidden || over) { words(b); return; } waiting.push(b); while (waiting.length > 12) words(waiting.shift()); }
/** What is said after the blows waits for them too, though not for long. */
const said: { f: () => void; till: number }[] = [];
export function afterBlows(f: () => void): void { if (box.hidden || army || document.hidden || !said.length && !waiting.length && !lands.some((b) => b.last)) f(); else said.push({ f, till: performance.now() + 2600 }); }
function sayOn(all = false): void { const now = performance.now(), idle = !waiting.length && !lands.some((b) => b.last); while (said.length && (all || idle || said[0]!.till < now)) said.shift()!.f(); }
/** The page is left, or a new fight begins: whatever is still to be told is told. */
function tellAll(): void { for (const b of lands) if (b.last) b.tell?.(); lands.length = 0; for (const b of waiting) words(b); waiting.length = 0; sayOn(true); }
document.addEventListener("visibilitychange", () => { if (document.hidden) tellAll(); });
function word(cls: string, side: Side, on: string, text: string, x: number, y: number, life = 950): void {
  const w = document.createElement("span"); w.className = `struckword ${cls}`; w.textContent = text; w.dataset.on = on; if (cls === "art") w.style.setProperty("--of", hues[side]); else w.style.color = hues[side]; w.style.left = `${Math.max(50, Math.min(W - 50, x - cam))}px`; w.style.top = `${Math.max(cls === "art" ? 30 : 2, y)}px`; stage.querySelectorAll<HTMLElement>(".struckword").forEach((e) => { if (e.dataset.on === on) e.remove(); }); stage.append(w); window.setTimeout(() => w.remove(), life);
}
/** His name and his colour, for the great names over the page. */
export function whose(id: string): { name: string; hue: string } | undefined { const s = souls.get(id); return s && { name: s.name, hue: hues[s.tone] }; }
/** Whose turn it is: his name lights up while he strikes (owner 2026-12-28: 「出招不太知道是哪一方」). */
function lit(a: Soul, long: number): void { for (const [k, on] of [["me", a.id === "me"], ["foe", a.id === focus]] as const) { const e = S[k].card; e.classList.toggle("striking", on); if (on) { const n = `${clock}`; e.dataset.lit = n; window.setTimeout(() => { if (e.dataset.lit === n) e.classList.remove("striking"); }, long); } } }
/** In a crowd only what touches me is put in words. */
const mine = (b: Seen): boolean => crowd <= 2 || b.from === "me" || b.to === "me";
/** What he did has taken him to another place, and there he stays: nobody glides back to where he was (owner 2026-12-27: 「攻擊不要飄來飄去，應該是慢走位、快攻擊，可以攻到別人身後，要回身，敵人攻才大動作迴避」). */
function settle(s: Soul): void { s.X = Math.max(16, Math.min(L - 16, s.X + s.ox)); s.ox = 0; s.act = ""; s.far = undefined; }
/** How far from him one stops to strike, in souls. */
const REACH: Record<string, number> = { sword: 3.2, spear: 3.6, staff: 3.3, whip: 3.8 };
/** What cuts rather than runs through: its three quick ones are cuts, and he stays before his man. A sword is laid on and thrust from the arm (owner 2026-12-28: 「中式劍是劈、刺，不是長槍衝」): 剛 劈, 快 two 點 and a 刺, 巧 撩 and 抹. */
const CUTS = new Set(["sword", "blade", "hammer", "whip"]);
function strike(b: Seen, long: number): void {
  const a = souls.get(b.from), d = souls.get(b.to); if (!a || !d || a.down) { words(b); return; } b.begin?.(); settle(a); const dx = sx(d) - a.X, ux = Math.sign(dx) || a.dir, edge0 = d.X + ux * R * (a.mount ? 5 : 3.6);
  a.act = b.how; a.since = clock; a.long = long; a.to = b.to; a.far = flocks(a.gear) && (b.far === "sword" || !b.far && Math.abs(dx) > R * (b.how === "gang" ? 5.5 : 2.6)) ? "flock" : b.far ?? (a.gear.arm === "archery" ? "arrow" : undefined); /* (five swords: from afar they fly; near, all strike with the one in his hand) */ a.dir = ux; a.turn = clock + long + 90; a.busy = clock + long; d.busy = Math.max(d.busy, clock + long * 0.8); a.aimX = d.X + d.ox; a.aimY = sy(d); a.stopped = b.end === "block";
  // through him and out behind his back, if he does not stop it: often for 快 and 巧, for 剛 only where the other is gone from under it; a rider always
  a.over = !a.far && !a.stopped && edge0 > 24 && edge0 < L - 24 && !(b.how === "kuai" && CUTS.has(a.gear.arm ?? "") && !a.mount) && (!!a.mount || any(1) < ((ux > 0 ? a.X < L * 0.24 : a.X > L * 0.76) ? 0.9 : b.how === "gang" ? (b.end === "dodge" ? 0.6 : 0) : 0.55)); a.near = ux * Math.max(0, Math.abs(dx) - R * (poled(a.gear) ? 3.6 : a.gear.arm ? REACH[a.gear.arm] ?? 2.7 : 2.2)); a.past = a.over ? edge0 - a.X : a.near;
  if (mine(b) && b.name) word("art", a.tone, `${a.id}art`, b.name, a.X, sy(a) - R * 2.75, long + 250); lit(a, long + 150);
  const hitAt = b.how === "kuai" && !a.far ? 0.58 : 0.5; if (b.how === "kuai" && !a.far) for (const t of [0.3, 0.44]) lands.push({ ...b, at: clock + long * t, end: "dodge", last: false }); // two feints before the one that counts: they touch nobody
  if (b.end === "dodge") lands.push({ ...b, at: clock + long * hitAt - 130, last: false, pre: true });
  lands.push({ ...b, at: clock + long * hitAt, last: true });
}
/** It comes at him, and only now he moves, with all he has: back with a somersault, up over the one who rushes through, or, without 輕功, flat aside. */
function evade(d: Soul, a: Soul): void {
  if (d.act === "gang" || d.act === "kuai" || d.act === "qiao") return; settle(d); const ux = Math.sign(d.X - a.X - (a.over ? 0 : a.ox)) || a.dir, free = (x: number) => x > 40 && x < L - 40, back = d.X + ux * (d.light ? 80 : 46), over = a.X + a.ox - ux * R * 4;
  d.act = "dodge"; d.since = clock; d.long = d.light ? 560 : 440; d.over = a.over; d.near = 0; d.past = a.over ? 0 : free(back) ? back - d.X : d.light && !a.far && free(over) ? over - d.X : ux * 8; d.turn = Math.max(d.turn, clock + d.long * 0.7); d.vx = 0; d.walk = 0;
}
/** A 法寶 or a 符 goes up: over the head of the one it is for, or round oneself. */
interface Cast { from: string; to: string; glyph: string; how: "strike" | "bind" | "self" | "paper"; at: number; long: number }
const casts: Cast[] = [];
export function castSeen(b: { from: string; to?: string; name: string; glyph: string; how: Cast["how"]; hurts: boolean }): void {
  if (!document.body.classList.contains("duel") || army) return; const a = souls.get(b.from); if (!a) return; const long = b.how === "paper" ? 900 : 1350, to = b.to ?? b.from; casts.push({ from: b.from, to, glyph: b.glyph, how: b.how, at: clock, long }); a.busy = Math.max(a.busy, clock + long * 0.6);
  word("art", a.tone, `${a.id}art`, b.name, a.X, sy(a) - R * 2.75, long + 250); lit(a, long + 150); if (to !== b.from) lands.push({ from: b.from, to, how: "gang", end: b.hurts ? "hit" : "block", big: b.hurts && b.how !== "paper", name: "", by: "", far: "spell", at: clock + long * 0.62, last: true });
}
function land(b: (typeof lands)[number]): void {
  const d = souls.get(b.to), a = souls.get(b.from); if (b.last) b.tell?.(); if (!d || !a || d.down) return; if (b.last && b.end === "hit") { const n = owed(b.to); if (d.want !== undefined) d.share += (d.want - d.share) / (n + 1); if (b.to === "me" || b.to === focus) showBar(b.to === "me" ? "me" : "foe", n); } const x = sx(d), y = sy(d), ux = Math.sign(x - a.X) || a.dir, high = b.how === "qiao" && !b.far && !a.far, way = high ? (ux > 0 ? 0.9 : 2.24) : ux > 0 ? -0.12 : 3.26;
  if (b.pre) { evade(d, a); return; }
  if ((a.gear.fx || (a.gear.pin ?? 0) > 1) && b.end !== "dodge" && !still.matches && (b.last || b.big)) { flares.push({ fx: a.gear.fx, pin: a.gear.pin ?? 0, to: d, x0: sx(a), y0: sy(a), at: clock, life: b.big ? 780 : 520, size: R * (b.big ? 2.7 : b.end === "block" ? 1.35 : 1.9) * (0.72 + 0.055 * (a.gear.pin ?? 0)), seed: Math.floor(any(999)) }); if (flares.length > 8) flares.shift(); }
  if (!b.last) { if (b.end === "hit") for (let i = 0; i < 4; i++) puff(x, y, ux * any(0.12), any(0.08) - 0.05, 6, 420, 0.5, d.tone); return; }
  if (mine(b)) word(b.end === "hit" ? `yes${b.big ? " big" : ""}` : "no", b.end === "hit" ? a.tone : d.tone, d.id, b.end === "hit" ? tr("中") : (b.end === "block" ? tr("擋") : tr("避")) + (b.by ? ` ${b.by}` : ""), x, y - R * 2.7);
  if (a.over && a.act) d.turn = Math.max(d.turn, clock + 330); // he is behind him now, and must be turned to
  const heavy = b.big ? 1.5 : b.how === "gang" ? 1.15 : b.how === "kuai" ? 0.8 : 0.95, far = !!(b.far ?? a.far); if (b.end !== "dodge") { settle(d); d.since = clock; d.walk = 0; }
  if (b.end === "hit") { // ink flies off him, and now and then a great deal of it; a great blow throws him into the air
    d.act = b.big ? "big" : "hit"; d.long = b.big ? 900 : 420; d.vx += ux * 0.3 * heavy * ((ux < 0 ? d.X : L - d.X) < 50 ? 0.25 : 1); if (b.big) d.vz = 0.34; else if (b.how === "gang") d.vz = Math.max(d.vz, 0.1); d.swell = 0.72;
    for (let i = 0; i < 13 * heavy; i++) { const t = way + (any(1) - 0.5) * 1.7, v = 0.03 + any(0.17) * heavy; puff(x, y, Math.cos(t) * v, Math.sin(t) * v - 0.03, 4 + any(R * 0.6), 420 + any(600), 0.62, d.tone); }
    if (b.big || any(1) < (crowd > 3 ? 0.22 : 0.45)) { stain("blot", x + ux * 6, y, b.big ? 112 : 58 + any(24), way + any(0.5) - 0.25, b.big ? 4200 : 2400, 0.88, d.tone); if (b.big) { stain("sweep", x - ux * 10, y, 84, way, 900, 0.9, a.tone, 60); stain("fling", x, y, 70, way - ux * 0.9, 3600, 0.7, d.tone); } } else stain("blot", x, y, 36 * heavy, way + any(0.6) - 0.3, 1000, 0.8, d.tone, 60);
    const own = a.gear.fx ? TINT[a.gear.fx] : undefined; if (own) for (let i = 0; i < (b.big ? 22 : 11); i++) { const t = way + (any(1) - 0.5) * 2.2, v = 0.05 + any(0.16); puff(x, y, Math.cos(t) * v, Math.sin(t) * v - (own === "fire" ? 0.05 : 0.01), 2.5 + any(4.5), 360 + any(480), 0.85, own, own === "ice" || own === "thunder" ? 0.2 : 0.7); }
    if (b.how !== "kuai" && !b.big && !far) stain("sweep", x - ux * 8, y, 36 * heavy, way, 420, 0.8, a.tone, 50);
  } else if (b.end === "block") { // his feet plough the line
    if (d.gear.token === "mirror") for (let i = 0; i < 10; i++) { const t = way + Math.PI + (any(1) - 0.5) * 1.8, v = 0.1 + any(0.12); puff(x - ux * R, y, Math.cos(t) * v, Math.sin(t) * v, 2.5, 420, 0.95, "gold", 0.2); }
    d.act = "block"; d.long = 460; d.vx += ux * 0.13; if (!far) a.vx -= ux * 0.16; stain("sweep", x - ux * 4, y, 32, way + Math.PI, 520, 0.95, d.tone, 40);
    for (let i = 0; i < 9; i++) { const t = way + Math.PI + (any(1) - 0.5) * 2.4, v = 0.06 + any(0.12); puff(x - ux * R * 1.4, y, Math.cos(t) * v, Math.sin(t) * v, 3 + any(4), 380, 0.6, i % 2 ? a.tone : d.tone); } for (let i = 0; i < 5; i++) puff(x + any(10) - 5, floor(), ux * (0.04 + any(0.06)), -any(0.02), 4, 460, 0.35, d.tone);
  } else { for (let i = 0; i < 6; i++) puff(x + any(8) - 4, y + any(8) - 4, 0, -0.004, R * 0.9, 620, 0.22, d.tone, 0.7); if (d.light) for (let i = 0; i < 6; i++) puff(x, floor() - 2, any(0.12) - 0.06, -0.01, 5, 420, 0.4, d.tone); } // what he struck was only the shade left behind
  if (!still.matches && b.end !== "dodge" && mine(b)) held = b.big ? 130 : waiting.length ? 24 : b.end === "hit" ? 60 : 36;
}
/** 0 to 1 between two moments, at a rush. */
const rush = (t: number, a: number, b: number): number => { const v = Math.max(0, Math.min(1, (t - a) / (b - a))); return 1 - (1 - v) ** 2.2; };
/** Where one is, off his place on the line and above it, in the midst of what he does; and how he holds what he fights with. */
function gesture(s: Soul, dt: number): void {
  if (s.act && clock - s.since >= s.long) settle(s);
  const t = (clock - s.since) / s.long, wave = Math.sin(clock / 330 + s.seed); let ox = 0, oz = 0, swell = 1, reach = 0, fist = 0, guard = 0, quick = 0.012;
  // at rest he stands on his ground and only the weapon says how he fights: 剛 over the shoulder, 快 straight at the foe, 巧 low and weaving
  let w = s.gear.arm === "sword" ? (s.way === "gang" ? 98 + 4 * wave : s.way === "kuai" ? 34 + 5 * wave : s.way === "qiao" ? -34 + 12 * Math.sin(clock / 620 + s.seed) : 44 + 6 * wave) : s.way === "gang" ? 116 + 5 * wave : s.way === "kuai" ? 6 + 6 * wave : s.way === "qiao" ? -26 + 38 * Math.sin(clock / 520 + s.seed) : 44 + 8 * wave;
  if (s.air) oz = 3 * Math.sin(clock / 620 + s.seed);
  const on = s.act === "gang" || s.act === "kuai" || s.act === "qiao", d = on ? souls.get(s.to) : undefined;
  if (on) {
    const ux = s.dir, up = Math.min(H * 0.4, 66), meet = floor() - R * 1.12 - s.A - s.aimY; // how much higher the other is
    if (s.far) { // he stands, and what he sends goes
      if (s.far === "arrow") { w = 0; fist = ease(t / 0.36) * (t < 0.4 ? 1 : 0); ox = -ux * 5 * bump(t, 0.42, 0.06); }
      else if (s.far === "qi") { w = t < 0.34 ? 60 + 100 * ease(t / 0.3) : 160 - 210 * rush(t, 0.34, 0.44) + 60 * ease((t - 0.7) / 0.3); reach = 0.4 * bump(t, 0.42, 0.1); swell = 1 + 0.25 * bump(t, 0.3, 0.14); ox = ux * 7 * rush(t, 0.34, 0.42); }
      else { w = 70; fist = 0.9 * ease(t / 0.25) * (1 - ease((t - 0.85) / 0.15)); swell = 1 + 0.14 * bump(t, 0.3, 0.2); }
    } else if (s.act === "gang") { // a slow step in with the weapon drawn back; then all at once
      const close = 0.22 * ease(t / 0.36) + 0.78 * rush(t, 0.39, 0.5); ox = s.near * close + (s.past - s.near) * rush(t, 0.49, 0.6); oz = Math.max(0, meet) * ease((t - 0.36) / 0.13) * (1 - ease((t - 0.62) / 0.28)) + Math.min(0, meet) * bump(t, 0.52, 0.13);
      swell = 1 + 0.26 * bump(t, 0.36, 0.13); w = t < 0.39 ? 116 + 46 * ease(t / 0.34) : 162 - 206 * rush(t, 0.39, 0.52) + 80 * ease((t - 0.74) / 0.26); reach = 0.5 * bump(t, 0.52, 0.14); fist = 1.25 * bump(t, 0.51, 0.1); if (t > 0.39 && t < 0.56 && !s.air) puff(s.X + ox, floor() - 1, -ux * any(0.08), -any(0.03), 5 + any(4), 420, 0.42, s.tone);
    } else if (s.act === "kuai" && CUTS.has(s.gear.arm ?? "") && !s.mount) { // a quick step in, and then the arm does it
      const sword = s.gear.arm === "sword", j = bump(t, 0.585, sword ? 0.075 : 0.06); ox = s.near * (0.12 * ease(t / 0.18) + 0.72 * rush(t, 0.19, 0.29) + 0.16 * rush(t, 0.53, 0.58)); oz = meet * ease((t - 0.18) / 0.1) * (1 - ease((t - 0.7) / 0.25));
      if (sword) { // 點, 點, and the point goes home from the shoulder: drawn back first, and back again after
        w = t < 0.26 ? 44 : t < 0.37 ? 44 - 58 * bump(t, 0.31, 0.04) : t < 0.47 ? 20 - 40 * bump(t, 0.44, 0.04) : t < 0.68 ? 1 : 44 * ease((t - 0.68) / 0.2);
        reach = t < 0.47 ? 0.4 * Math.max(bump(t, 0.31, 0.04), bump(t, 0.44, 0.04)) : t < 0.545 ? -0.5 * ease((t - 0.46) / 0.07) : -0.5 * (1 - rush(t, 0.545, 0.585)) + 1.25 * rush(t, 0.545, 0.585) * (1 - ease((t - 0.63) / 0.16));
      } else { w = t < 0.25 ? 116 : t < 0.38 ? 116 - 146 * rush(t, 0.26, 0.31) : t < 0.51 ? -30 + 140 * rush(t, 0.39, 0.45) : 110 - 156 * rush(t, 0.53, 0.59) + 90 * ease((t - 0.72) / 0.26); reach = 0.35 * Math.max(bump(t, 0.3, 0.05), bump(t, 0.44, 0.05), j); }
      swell = 0.96; fist = j;
    } else if (s.act === "qiao" && s.gear.arm === "sword" && !s.mount) { // 撩, from low to high as he steps through, and 抹, laid across on the way down
      const v = Math.max(0, Math.min(1, (t - 0.2) / 0.5)), k = (s.aimX - s.X) / (s.past || 1); ox = s.over ? s.past * (t < 0.5 ? rush(t, 0.2, 0.5) * k : k + (1 - k) * rush(t, 0.5, 0.72)) : s.near * rush(t, 0.2, 0.48);
      oz = (s.over ? up * 0.8 : up * 0.16) * Math.sin(Math.PI * v) + meet * ease((t - 0.2) / 0.28) * (1 - ease((t - 0.6) / 0.3)); swell = t < 0.2 ? 1 - 0.1 * ease(t / 0.16) : 1;
      w = t < 0.36 ? 40 - 100 * ease(t / 0.28) : t < 0.58 ? -60 + 196 * rush(t, 0.38, 0.52) : 136 - 150 * rush(t, 0.6, 0.74) + 50 * ease((t - 0.8) / 0.2); reach = 0.45 * Math.max(bump(t, 0.47, 0.07), bump(t, 0.67, 0.07));
    } else if (s.act === "kuai") { // in at a bound, two stabs, and with the third past him
      const j = Math.max(bump(t, 0.3, 0.045), bump(t, 0.44, 0.045), bump(t, 0.585, 0.07)); ox = s.near * (0.12 * ease(t / 0.18) + 0.76 * rush(t, 0.19, 0.28) + 0.12 * j * (t < 0.55 ? 1 : 0) + 0.12 * rush(t, 0.53, 0.58)) + (s.past - s.near) * rush(t, 0.56, 0.66);
      oz = meet * ease((t - 0.18) / 0.1) * (1 - ease((t - 0.7) / 0.25)); swell = 0.92; w = t < 0.37 ? 4 : t < 0.51 ? -10 : 3; reach = 0.95 * j; fist = t < 0.37 || t >= 0.51 ? j : -j;
    } else { // crouched, then through the air and down on him; as like as not over his head to the other side
      const v = Math.max(0, Math.min(1, (t - 0.2) / (s.over ? 0.52 : 0.4))), hop = Math.sin(Math.PI * v); ox = s.over ? s.past * (t < 0.5 ? rush(t, 0.2, 0.5) * ((s.aimX - s.X) / (s.past || 1)) : (s.aimX - s.X) / (s.past || 1) + (1 - (s.aimX - s.X) / (s.past || 1)) * rush(t, 0.5, 0.72)) : s.near * rush(t, 0.2, 0.5);
      oz = up * hop + meet * ease((t - 0.2) / 0.28) * (1 - ease((t - 0.6) / 0.3)); swell = t < 0.2 ? 1 - 0.14 * ease(t / 0.16) : 1; w = t > 0.56 ? -300 + 360 * ease((t - 0.56) / 0.4) : 60 - 360 * ease((t - 0.12) / 0.4); reach = 0.4 * bump(t, 0.5, 0.12); fist = Math.sin(t * 16) * 0.7;
    }
  } else if (s.act === "dodge") { const v = rush(t, 0, 0.72); ox = s.past * v; quick = 0.05;
    if (s.light) { oz = (s.over ? 74 : 40) * Math.sin(Math.PI * Math.min(1, t / 0.9)); w = 150 - 360 * t; } else { oz = 0; swell = 1 - 0.3 * Math.sin(Math.PI * Math.min(1, t)); w = 130; } }
  else if (s.act === "block") { w = 90 - 14 * bump(t, 0.1, 0.12); reach = 0.45; guard = 1; quick = 0.09; oz = 0; }
  else if (s.act === "hit" || s.act === "big") { swell = 1 - 0.2 * bump(t, 0.1, 0.2) + 0.1 * Math.sin(t * 22) * (1 - t); w = -60 * (1 - t) + w * t; quick = 0.03; }
  if (s.windup) { w = 128 + 6 * Math.sin(clock / 50); swell = 1.12 + 0.06 * Math.sin(clock / 60); }
  const f = 1 - Math.exp(-dt * quick), g = 1 - Math.exp(-dt * 0.03);
  if (d && s.far !== "arrow" || s.act === "dodge" && s.light) { s.w = w; s.reach = reach; s.fist = fist; s.ox = ox; s.oz += (oz - s.oz) * Math.min(1, dt * 0.05); }
  else { s.w = ((s.w % 360) + 540) % 360 - 180; const e = ((w - s.w) % 360 + 540) % 360 - 180; s.w += e * f; s.reach += (reach - s.reach) * f; s.fist += (fist - s.fist) * f; s.ox += (ox - s.ox) * g; s.oz += (oz - s.oz) * g; }
  s.guard += (guard - s.guard) * f; s.swell += (swell - s.swell) * 0.35; s.A += ((s.air && !s.down ? Math.min(H * 0.3, 48) : s.mount ? 21 : 0) - s.A) * (1 - Math.exp(-dt / 420));
  s.face += (s.dir - s.face) * (1 - Math.exp(-dt / 60)); // turning takes a moment, and one sees it
}
/** Where everyone stands on the line. Between blows they walk, slowly, and take each other's measure: a step nearer, a step back. */
function range(gone: number): void {
  const me = souls.get("me"), foe = souls.get(focus), all = [...souls.values()].filter((s) => !s.down && !s.leaves); if (!me) return; const dt = Math.min(gone, 40), long = W * (crowd > 5 ? 1 + (crowd - 5) * 0.15 : 1); L += (long - L) * (1 - Math.exp(-dt / 700)); R = crowd > 5 ? 12.5 : crowd > 3 ? 13 : 15;
  const want = new Map<Soul, number>(); for (const s of all) if (clock > s.gapAt) { s.gapAt = clock + 1500 + any(2200); s.gap = crowd > 3 ? 54 + any(20) : still.matches ? 84 : 70 + any(40); }
  if (foe && !foe.down) { const o = me.X <= foe.X ? -1 : 1, c = (me.X + foe.X) / 2, m = Math.max(L * 0.33, Math.min(L * 0.67, c)); want.set(me, m + o * me.gap / 2); want.set(foe, m - o * me.gap / 2); } else want.set(me, Math.max(L * 0.3, Math.min(L * 0.7, me.X)));
  for (const s of all) if (!want.has(s)) { const t = souls.get(s.at) ?? me, o = s.X >= t.X ? 1 : -1; want.set(s, t.X + o * s.gap); }
  // nobody stands in another's place
  for (let k = 0; k < 3; k++) for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i]!, b = all[j]!, A = want.get(a), B = want.get(b); if (A === undefined || B === undefined) continue; const need = Math.min(R * 3.6, (L - 44) / all.length), e = need - Math.abs(A - B); if (e <= 0) continue; const o = A === B ? (a.X < b.X ? -1 : 1) : Math.sign(A - B); want.set(a, A + o * e * 0.5); want.set(b, B - o * e * 0.5); }
  for (const s of souls.values()) if (s.leaves) { if (s.act) settle(s); s.X += s.dir * 0.15 * dt; s.run = (s.run + 0.15 * dt / 26) % 1 + 0.03; }
  for (const s of all) {
    const e = Math.max(24, Math.min(L - 24, want.get(s) ?? s.X)) - s.X, off = Math.abs(e), was = s.X, still1 = s.act !== "" || !!s.windup || !!s.stuck || s.ox > 3 || s.ox < -3;
    // a walk; a run only for one who has been left far behind or has just come
    const top = (off > 130 ? 0.15 : off > 60 ? 0.06 : 0.03) * (s.mount || s.air ? 1.4 : 1), go = still1 || off < 6 ? 0 : Math.sign(e) * Math.min(top, off * 0.004); s.walk += (go - s.walk) * (1 - Math.exp(-dt / 90)); s.vx *= Math.exp(-dt * 0.0105);
    const t = souls.get(s.at); if (t && s.act !== "gang" && s.act !== "kuai" && s.act !== "qiao" && s.act !== "dodge" && clock > s.turn && Math.abs(sx(t) - s.X) > 8) s.dir = sx(t) > s.X ? 1 : -1;
    s.X = Math.max(-40, Math.min(L + 40, s.X + (s.walk + s.vx) * dt)); if (off < 60) s.X = Math.max(16, Math.min(L - 16, s.X)); if (s.Z > 0 || s.vz > 0) { s.vz -= 0.00115 * dt; s.Z += s.vz * dt; if (s.Z <= 0) { if (s.vz < -0.12 && !s.air) for (let i = 0; i < 8; i++) puff(s.X, floor() - 1, any(0.16) - 0.08, -any(0.03), 6, 480, 0.45, s.tone); s.Z = 0; s.vz = 0; } } const step = Math.abs(s.X - was); s.run = step > 0.12 ? (s.run + step / 26) % 1 + 0.03 : 0;
  }
}
/** What goes from hand to foe: the sword that flies by itself and comes round again, 劍氣, a spell, an arrow. */
function drawSent(c: CanvasRenderingContext2D, s: Soul, x: number, y: number, t: number): void {
  const o = souls.get(s.to); if (!o || !s.far) return; const q = Math.sign(s.aimX - x) || s.dir, X = o.act === "dodge" ? s.aimX : sx(o), Y = o.act === "dodge" ? s.aimY : sy(o);
  if (s.far === "arrow") { if (t <= 0.36 || t >= 0.52) return; const u = (t - 0.36) / 0.15, ax = x + (X - x) * u, ay = y + (Y - y) * u - 12 * Math.sin(Math.PI * u); c.fillStyle = hues.steel; c.fillRect(Math.min(ax, ax - q * 20), ay - 0.9, 20, 1.8); puff(ax, ay, 0, 0, 3, 200, 0.5, s.tone); return; }
  if (s.far === "sword") {
    if (t < 0.22 || t > 0.94) return; const at = (v: number): [number, number] => { if (v < 0.5) { const u = rush(v, 0.22, 0.5) ** 1.6; return [x + q * R + (X - x - q * R) * u, y - 6 + (Y - y + 6) * u - 34 * Math.sin(Math.PI * u)]; } const u = ease((v - 0.5) / 0.44), b = s.stopped ? -20 : 74, k = 1 - u; return [k * k * X + 2 * k * u * (X + q * b) + u * u * (x + q * R), k * k * Y + 2 * k * u * (Y - 92) + u * u * (y - 6)]; };
    const [ax, ay] = at(t), [bx, by] = at(t - 0.012), g = Math.atan2(ay - by, ax - bx); puff(ax, ay, 0, 0, 5, 300, 0.5, s.tone, 0.4); blade(c, ax, ay, g, R * 1.5, hues[s.tone]); return;
  }
  if (s.far === "flock") return; // (drawn with him)
  if (s.far === "qi") { if (t < 0.38 || t > 0.6) return; const u = (t - 0.38) / 0.12, ax = x + q * R * 1.4 + (X - x - q * R * 1.4) * Math.min(1.25, u), ay = y + (Y - y) * Math.min(1, u), r = R * (1.1 + 0.8 * Math.min(1, u)), a = u < 1 ? 1 : Math.max(0, 1 - (u - 1) / 0.8); c.save(); c.translate(ax, ay); c.scale(q, 1); for (const [k, h, b] of [[1.25, hues[s.tone], 0.5], [1, hues.steel, 0.9]] as const) { c.globalAlpha = a * b; c.fillStyle = h; c.beginPath(); c.moveTo(-r * 0.5, -r * 1.25 * k); c.quadraticCurveTo(r * 1.05 * k, 0, -r * 0.5, r * 1.25 * k); c.quadraticCurveTo(r * 0.42, 0, -r * 0.5, -r * 1.25 * k); c.fill(); } c.restore(); puff(ax - q * r * 0.6, ay + any(r) - r / 2, -q * 0.03, 0, 5, 300, 0.45, s.tone); return; }
  const u = ease((t - 0.34) / 0.16); if (t > 0.52) return; const r = R * (0.25 + 0.6 * ease(t / 0.32)), hx = x + q * R * 0.6, hy = y - R * 2.1, ax = hx + (X - hx) * u, ay = hy + (Y - hy) * u; lay(c, "soft", s.seed, hues[s.tone], ax, ay, r * 2, clock / 200, 0.8); lay(c, "wet", s.seed + 2, hues.steel, ax, ay, r, clock / 140, 0.95); if (u > 0) puff(ax, ay, 0, 0, r * 0.8, 260, 0.5, s.tone);
}
/** A sword by itself, point first. */
function blade(c: CanvasRenderingContext2D, x: number, y: number, turn: number, r: number, hue: string): void { c.save(); c.translate(x, y); c.rotate(turn); c.globalAlpha = 0.95; c.fillStyle = hues.steel; c.beginPath(); c.moveTo(r * 1.3, 0); c.quadraticCurveTo(r * 0.7, -r * 0.13, -r * 0.6, -r * 0.1); c.lineTo(-r * 0.6, r * 0.1); c.quadraticCurveTo(r * 0.7, r * 0.13, r * 1.3, 0); c.fill(); c.fillRect(-r * 0.66, -r * 0.24, r * 0.09, r * 0.48); c.fillRect(-r, -r * 0.05, r * 0.4, r * 0.1); c.fillStyle = hue; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * 1.4, -r * 0.2, -r * 1.7, r * 0.12); c.quadraticCurveTo(-r * 1.35, r * 0.12, -r, r * 0.04); c.fill(); c.restore(); }
/** What bears him: a sword or a cloud under his feet, or a beast. */
function drawUnder(c: CanvasRenderingContext2D, s: Soul, x: number, y: number, r: number): void {
  const f = s.face || 1, hue = hues[s.tone];
  if (s.air === "sword") { blade(c, x + f * r * 0.1, y + r * 1.32, (f < 0 ? Math.PI : 0) + 0.05 * Math.sin(clock / 400), R * 1.75, hue); return; }
  if (s.air === "cloud") { for (let i = 0; i < 5; i++) lay(c, "soft", s.seed + i, i % 2 ? hue : hues.ink, x + (i - 2) * r * 0.62, y + r * (1.35 + 0.12 * Math.sin(clock / 380 + i)), r * (0.95 - Math.abs(i - 2) * 0.16), i + clock / 3000, 0.42); return; }
  if (!s.mount) return; const ground = Math.min(floor(), y + r * 1.12 + 21), by = ground - 19, go = s.run * 6.283 + (s.act && s.ox ? clock / 38 : 0), k = R / 15; c.save(); c.translate(x, by); c.scale((Math.abs(f) < 0.2 ? 0.2 * Math.sign(f) : f) * k, k); lay(c, "soft", s.seed, hue, 0, 2, 27, 0, 0.42); c.fillStyle = c.strokeStyle = hues.steel; c.globalAlpha = 0.93; c.lineCap = "round";
  for (const [i, X] of [-15, -10, 11, 16].entries()) { const a = s.run || s.ox ? Math.sin(go + i * 1.9) * 7 : i % 2 ? 1.5 : -1.5; c.lineWidth = s.mount === "tiger" || s.mount === "ox" ? 4.6 : 3.1; c.beginPath(); c.moveTo(X, 4); c.quadraticCurveTo(X + a * 0.2, 11, X + a, 18); c.stroke(); }
  c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-18, -9, -4, -6); c.quadraticCurveTo(12, -9, 20, -3); c.quadraticCurveTo(22, 7, 10, 7); c.quadraticCurveTo(-4, 10, -16, 8); c.quadraticCurveTo(-22, 6, -20, 0); c.fill(); const wag = Math.sin(clock / 260) * 3;
  if (s.mount === "tiger") { c.beginPath(); c.ellipse(25, -5, 8, 6.6, 0.15, 0, 7); c.fill(); c.beginPath(); c.arc(20, -11, 2.6, 0, 7); c.arc(27, -12, 2.6, 0, 7); c.fill(); c.lineWidth = 3; c.beginPath(); c.moveTo(-19, 0); c.bezierCurveTo(-30, 2, -28, -12, -36, -12 + wag); c.stroke(); c.strokeStyle = hue; c.lineWidth = 1.5; for (const X of [-12, -6, 6, 12]) { c.beginPath(); c.moveTo(X, -6); c.quadraticCurveTo(X + 3, 0, X + 1, 5); c.stroke(); } }
  else if (s.mount === "ox") { c.beginPath(); c.ellipse(24, -1, 9, 7, 0.35, 0, 7); c.fill(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(26, -7); c.quadraticCurveTo(32, -10, 34, -19); c.stroke(); c.lineWidth = 1.8; c.beginPath(); c.moveTo(-20, -2); c.quadraticCurveTo(-26, 2, -25 + wag * 0.5, 12); c.stroke(); }
  else { const d = s.mount === "donkey" || s.mount === "camel"; if (s.mount === "camel") { c.beginPath(); c.moveTo(-17, -4); c.quadraticCurveTo(-11, -20, -5, -5); c.fill(); c.beginPath(); c.moveTo(3, -5); c.quadraticCurveTo(9, -20, 15, -4); c.fill(); } c.beginPath(); c.moveTo(12, -4); c.quadraticCurveTo(18, -16, 24, d ? -17 : -22); c.quadraticCurveTo(30, d ? -18 : -23, 37, d ? -8 : -13); c.quadraticCurveTo(35, -6, 28, -11); c.quadraticCurveTo(24, -4, 20, 4); c.fill(); c.lineWidth = d ? 2.6 : 2; for (const e of [0, 3]) { c.beginPath(); c.moveTo(24 + e, d ? -17 : -21); c.lineTo(23 + e, d ? -27 : -26); c.stroke(); } c.lineWidth = d ? 1.8 : 4; c.beginPath(); c.moveTo(-19, -2); c.quadraticCurveTo(-28, 0, -29 + wag * 0.5, 12); c.stroke(); if (!d) { c.fillStyle = hue; c.beginPath(); c.moveTo(24, -23); c.quadraticCurveTo(12, -18, 6 - wag, -10); c.quadraticCurveTo(14, -10, 17, -7); c.fill(); } }
  c.restore(); c.globalAlpha = 1;
}
function drawCasts(c: CanvasRenderingContext2D): void {
  for (let i = casts.length - 1; i >= 0; i--) {
    const k = casts[i]!, t = (clock - k.at) / k.long, a = souls.get(k.from), d = souls.get(k.to); if (t >= 1 || !a || !d) { casts.splice(i, 1); continue; } const hue = hues[a.tone], ax = sx(a), ay = sy(a), dx = sx(d), dy = sy(d), q = Math.sign(dx - ax) || a.dir;
    let x = ax, y = ay, r = R, turn = 0, alpha = 1; const high = Math.max(R * 1.6, Math.min(ay, dy) - 74);
    if (k.how === "self") { y = ay - R * 2.9 * rush(t, 0, 0.3); r = R * (0.5 + 0.6 * ease(t / 0.3)); alpha = 1 - ease((t - 0.75) / 0.25); if (t > 0.25) { c.strokeStyle = hue; c.lineWidth = 1.8; for (const e of [0, 0.33, 0.66]) { const u = (t * 1.6 + e) % 1; c.globalAlpha = 0.5 * (1 - u) * alpha; c.beginPath(); c.ellipse(ax, ay + R * (1.6 - 3.4 * u), R * (1.3 + 0.7 * u), R * 0.5, 0, 0, 7); c.stroke(); } } }
    else if (k.how === "paper") { const u = ease((t - 0.18) / 0.44); x = ax + q * R + (dx - ax - q * R) * u; y = ay - 10 + (dy - ay + 10) * u - 20 * Math.sin(Math.PI * u); turn = 0.3 * Math.sin(clock / 60); r = R * 0.8; if (t > 0.64) continue; puff(x, y, 0, -0.03, 7, 380, 0.6, a.tone); }
    else { // up out of his sleeve, great over the other's head, and down
      const u = ease((t - 0.3) / 0.22), v = k.how === "bind" ? 0.7 * rush(t, 0.55, 0.62) : rush(t, 0.55, 0.62); x = ax + (dx - ax) * u; y = ay + (high - ay) * rush(t, 0, 0.28); y += (dy - R - y) * v; r = R * (0.45 + 1.15 * ease((t - 0.1) / 0.42)); turn = t < 0.55 ? 0.25 * Math.sin(clock / 90) : 0; alpha = 1 - ease((t - 0.74) / 0.26);
      if (t > 0.24 && t < 0.56) for (let j = 0; j < 7; j++) { const g = clock / 900 + (j / 7) * 6.283; c.strokeStyle = hue; c.globalAlpha = 0.5; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + Math.cos(g) * r * 1.35, y + Math.sin(g) * r * 1.35); c.lineTo(x + Math.cos(g) * r * 1.8, y + Math.sin(g) * r * 1.8); c.stroke(); } puff(x, y + r * 0.5, any(0.04) - 0.02, 0.02, r * 0.5, 360, 0.35, a.tone);
    }
    lay(c, "soft", i + 3, hue, x, y, r * 1.7, clock / 800, 0.6 * alpha); c.save(); c.translate(x, y); c.rotate(turn);
    if (k.how === "paper") { c.globalAlpha = 0.95; c.fillStyle = hues.paper; c.fillRect(-r * 0.42, -r * 0.8, r * 0.84, r * 1.6); c.strokeStyle = hue; c.lineWidth = 1.6; c.strokeRect(-r * 0.42, -r * 0.8, r * 0.84, r * 1.6); c.beginPath(); c.moveTo(0, -r * 0.55); c.bezierCurveTo(r * 0.4, -r * 0.2, -r * 0.4, r * 0.1, 0, r * 0.55); c.stroke(); }
    else { lay(c, "wet", 5, hues.steel, 0, 0, r, 0, alpha); c.globalAlpha = alpha; c.fillStyle = hues.paper; c.font = `700 ${Math.round(r * 1.1)}px ${getComputedStyle(document.body).fontFamily}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(k.glyph, 0, r * 0.05); }
    c.restore(); c.globalAlpha = 1;
  }
}
function drawLine(c: CanvasRenderingContext2D): void { const y = floor(); c.fillStyle = hues.steel; c.globalAlpha = 0.8; c.beginPath(); c.moveTo(5, y); for (let i = 0; i <= 40; i++) c.lineTo(5 + ((L - 10) * i) / 40, y - 0.5 * Math.abs(Math.sin(i * 12.9))); for (let i = 40; i >= 0; i--) c.lineTo(5 + ((L - 10) * i) / 40, y + 0.7 + 1.7 * Math.abs(Math.sin(i * 7.3)) * Math.min(1, i / 3, (40 - i) / 5)); c.closePath(); c.fill(); c.globalAlpha = 1; }
/** The places of a blade between two pictures of it, round the hand and not straight across. */
function sweep(a: readonly number[], b: readonly number[]): number[][] {
  const at = Math.atan2(a[3]! - a[1]!, a[2]! - a[0]!), to = Math.atan2(b[3]! - b[1]!, b[2]! - b[0]!), la = Math.hypot(a[2]! - a[0]!, a[3]! - a[1]!), lb = Math.hypot(b[2]! - b[0]!, b[3]! - b[1]!), by = Math.atan2(Math.sin(to - at), Math.cos(to - at)), n = Math.max(1, Math.ceil(Math.abs(by) / 0.16));
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n, x = a[0]! + (b[0]! - a[0]!) * u, y = a[1]! + (b[1]! - a[1]!) * u, l = la + (lb - la) * u; return [x, y, x + Math.cos(at + by * u) * l, y + Math.sin(at + by * u) * l]; });
}
function drawSoul(c: CanvasRenderingContext2D, s: Soul, gone: number, was: [number, number]): void {
  if (s.down) return; const x = sx(s), y = sy(s), r = R * (0.8 + 0.2 * s.share) * s.swell, hue = hues[s.tone], dx = x - was[0], dy = y - was[1], d = Math.hypot(dx, dy), high = Math.max(0, floor() - R * 1.12 - y);
  c.fillStyle = hues.ink; c.globalAlpha = 0.34 / (1 + high * 0.03); c.beginPath(); c.ellipse(x, floor() + 1.5, r * (1.25 - Math.min(0.75, high * 0.009)), 2.6, 0, 0, 7); c.fill(); c.globalAlpha = 1; // the higher, the smaller and fainter his shadow
  if (high > 26) { c.fillStyle = hue; for (let v = 8; v < high - r; v += 7) { c.globalAlpha = 0.22; c.fillRect(x - 0.6, floor() - v, 1.2, 3); } c.globalAlpha = 1; }
  s.shed += d + gone * 0.04; const every = Math.max(3, r * 0.3), k = Math.min(12, Math.floor(s.shed / every)); s.shed %= every;
  for (let i = 0; i < k; i++) { const u = i / k; puff(x - dx * u + any(5) - 2.5, y - dy * u - r * 0.1, any(0.02) - 0.01 - dx * 0.0015, -0.016 - any(0.02), r * (0.55 + any(0.35)), 300 + any(380), 0.3, s.tone, 0.3); } // still, it rises like a flame; flying, it streams behind
  if (s.windup) { for (let i = 0; i < 2; i++) { const a = any(6.28), q = r * (3 + any(1.6)); puff(x + Math.cos(a) * q, y + Math.sin(a) * q, -Math.cos(a) * q / 560, -Math.sin(a) * q / 560, 3 + any(5), 540, 0.7, s.tone, 0.1); } lay(c, "sweep", 0, hue, x, y, r * 2.6, clock / 260, 0.55); lay(c, "sweep", 1, hue, x, y, r * 2.2, clock / 260 + 3.14, 0.45); } // it draws the ink of the whole page to it
  drawUnder(c, s, x, y, r);
  s.stand = mixStand(s.stand ?? STANDS.free, STANDS[s.down || !s.wayWord || !isForm(s.wayWord) ? "free" : s.wayWord], 1 - Math.exp(-gone / 120));
  { const v = gone > 0 ? dx / gone : 0, to = s.mount || v * s.face < 0 ? 0 : Math.sign(v) * ease((Math.abs(v) - 0.05) / 0.16); s.haste = (s.haste ?? 0) + (to - (s.haste ?? 0)) * (1 - Math.exp(-gone / (Math.abs(to) > Math.abs(s.haste ?? 0) ? 50 : 170))); }
  const sent = s.far === "flock" && !!s.act; s.flock = sent ? -1 : Math.max(0, s.flock ?? 0) + ((s.act === "gang" || s.act === "kuai" || s.act === "qiao" ? 1 : 0) - Math.max(0, s.flock ?? 0)) * (1 - Math.exp(-gone / 90));
  const t = (clock - s.since) / s.long, away = s.far === "sword" && t > 0.22 && t < 0.94, pose: Pose = { x, y, r, dir: Math.abs(s.face) < 0.18 ? 0.18 * (Math.sign(s.face) || 1) : s.face, w: s.w, reach: s.reach, bend: 0.5 + 0.5 * Math.sin(clock / 160 + s.seed), fist: s.fist, t: clock, seed: s.seed, way: s.wayWord, stand: s.stand, stamp: (clock - s.stamp) / 620, run: s.air || s.mount ? 0 : s.run, guard: s.guard , lunge: s.act && !high ? (s.act === "dodge" ? 0.3 : 1) : 0, air: Math.min(1, high / 14), haste: s.haste, flock: s.flock };
  const on = (s.act === "gang" || s.act === "kuai" || s.act === "qiao") && (!s.far || s.far === "qi"), q = on ? edge(s.gear, pose) : undefined, tr0 = (s.trail ??= []); while (tr0.length && clock - tr0[0]!.at > 150) tr0.shift(); if (q) tr0.push({ q, at: clock });
  if (tr0.length > 1) { const grade = (s.gear.pin ?? 0) > 1 ? pinHue(s.gear.pin) : undefined, tint = grade ? hues[grade] : s.gear.fx && TINT[s.gear.fx] ? hues[TINT[s.gear.fx]!] : hue; for (let i = 1; i < tr0.length; i++) { const a = tr0[i - 1]!, b = tr0[i]!, k = 1 - (clock - b.at) / 150; if (Math.hypot(b.q[2] - a.q[2], b.q[3] - a.q[3]) < 1.2) continue; const arc = sweep(a.q, b.q); for (let m = 0; m < 9; m++) { const f = 0.34 + 0.66 * (m / 8), hair = Math.sin(s.seed * 7 + m * 41.7) * 0.5 + 0.5, k2 = k - hair * 0.45; if (k2 <= 0) continue; c.strokeStyle = m > 6 ? hues.steel : tint; c.globalAlpha = Math.min(0.85, k2 * (m > 6 ? 0.5 : 0.3 + 0.045 * (s.gear.pin ?? 0))); c.lineWidth = (0.8 + 2.6 * hair) * (R / 15); c.beginPath(); arc.forEach((q, j) => { const X = q[0]! + (q[2]! - q[0]!) * f, Y = q[1]! + (q[3]! - q[1]!) * f; if (j) c.lineTo(X, Y); else c.moveTo(X, Y); }); c.stroke(); } } c.globalAlpha = 1; } // the light of the blade
  if (s.gear.swift && d > 3 && s.act) for (const k of [1, 2]) lay(c, "soft", s.seed + k, hue, x - dx * k * 1.7, y - dy * k * 1.7, r * 1.15, 0, 0.3 / k); // quick shoes leave him behind twice
  if (sent) { const o = souls.get(s.to); if (o) drawFlock(c, pose, o.act === "dodge" ? s.aimX : sx(o), o.act === "dodge" ? s.aimY : sy(o), t, hues); }
  drawSoulOf(c, away ? { ...s.gear, arm: undefined } : s.gear, pose, hue, hues);
  if (s.stuck) { c.strokeStyle = hue; c.lineWidth = 2.2; for (const k of [-0.5, 0.05, 0.6]) { c.globalAlpha = 0.75; c.beginPath(); c.ellipse(x, y + r * k, r * (1.35 - Math.abs(k) * 0.3), r * 0.36, -0.12, 0, 7); c.stroke(); } c.globalAlpha = 1; } // held fast
  if (s.far && s.act) drawSent(c, s, x, y, t);
}
/** Those beyond the edge of the screen: a drop of each at the side he is on. */
function drawAway(c: CanvasRenderingContext2D): void { const n = { l: 0, r: 0 }; for (const s of souls.values()) { if (s.down) continue; const x = sx(s) - cam, k = x < -4 ? "l" : x > W + 4 ? "r" : ""; if (!k) continue; const o = k === "l" ? 1 : -1, X = k === "l" ? 9 : W - 9, Y = floor() - 14 - n[k]++ * 17; lay(c, "wet", s.seed, hues[s.tone], X, Y, 6.5, s.seed, 0.95); c.fillStyle = hues[s.tone]; c.beginPath(); c.moveTo(X - o * 8, Y); c.lineTo(X - o * 3, Y - 4); c.lineTo(X - o * 3, Y + 4); c.fill(); } }
/** Under the line: who is who, and what 氣 is left him; over the one I am at, a mark. */
function drawNames(c: CanvasRenderingContext2D): void {
  if (crowd < 3) return; const y = floor(), en = document.documentElement.lang === "en", taken: [number, number][] = [], fam = getComputedStyle(document.body).fontFamily, rank = (s: Soul) => (s.id === "me" ? 2 : s.id === focus ? 1 : 0); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.font = `600 11.5px ${fam}`;
  for (const s of [...souls.values()].filter((x) => !x.down).sort((a, b) => rank(b) - rank(a))) {
    const x = Math.max(22, Math.min(L - 22, s.X)); c.globalAlpha = 0.2; c.fillStyle = hues.ink; c.fillRect(x - 16, y + 7, 32, 3.4); c.globalAlpha = 1; c.fillStyle = hues[s.tone]; c.fillRect(x - 16, y + 7, 32 * Math.max(0, s.share), 3.4);
    if (s.id === focus) { const t = sy(s) - R * (crest(s.gear) + 0.75) - 2 * Math.sin(clock / 200); c.beginPath(); c.moveTo(sx(s) - 5, t - 6); c.lineTo(sx(s) + 5, t - 6); c.lineTo(sx(s), t); c.fill(); }
    let n = s.id === "me" ? (document.body.classList.contains("watching") ? s.name : tr("我")) : s.name; if (en && n.length > 11) n = n.split(" ").at(-1)!.slice(0, 11); else if (!en && n.length > 5) n = n.slice(-4); const w = c.measureText(n).width / 2 + 2; if (taken.some(([a, b]) => x - w < b && x + w > a)) continue; taken.push([x - w, x + w]); c.fillText(n, x, y + 22);
  }
}
field.addEventListener("click", (e) => { if (army || crowd < 3 || over) return; const at = e.clientX - field.getBoundingClientRect().left, x = at + cam, beyond = at < 24 ? -1 : at > W - 24 ? 1 : 0; let best: Soul | undefined; for (const s of souls.values()) if (s.side !== "me" && !s.down && (Math.abs(s.X - x) < 30 || beyond && (s.X - cam < 0 ? -1 : s.X - cam > W ? 1 : 0) === beyond) && (!best || Math.abs(s.X - x) < Math.abs(best.X - x))) best = s; if (best && best.id !== focus) onPick(best.id); });

// ---------- two armies from above ----------
interface Man { side: Pair; X: number; Y: number; vx: number; vy: number; hx: number; hy: number; seed: number; flee?: number }
const hosts: Record<Pair, { men: Man[]; array: Array_ | ""; share: number; wall: boolean }> = { me: { men: [], array: "", share: 1, wall: false }, foe: { men: [], array: "", share: 1, wall: false } };
const FULL = 54; let front = 195, clash = 0, ahead: Pair | "" = "";
/** Places in a 陣形: how far behind the front, and how far to the side, in paces. */
function places(a: Array_, n: number): [number, number][] {
  const o: [number, number][] = [];
  if (a === "fang") { const deep = Math.max(2, Math.round(Math.sqrt(n / 1.5))), rows = Math.ceil(n / deep); for (let d = 0; d < deep; d++) for (let r = 0; r < rows && o.length < n; r++) o.push([d, r - (Math.min(rows, n - d * rows) - 1) / 2]); }
  else if (a === "zhui") for (let d = 0; o.length < n; d++) { const w = Math.min(d + 1, 9), k = Math.min(w, n - o.length); for (let i = 0; i < k; i++) o.push([d * 0.86, (i - (k - 1) / 2) * 1.02]); }
  else if (a === "yan") { const l = Math.max(3, Math.ceil(n / 3)); for (let i = 0; i < n; i++) { const k = i % l, y = (k - (l - 1) / 2) * 0.96; o.push([((l - 1) / 2 - Math.abs(k - (l - 1) / 2)) * 0.62 + Math.floor(i / l) * 1.05, y]); } }
  else { let left = n; const R = Math.max(1.2, n / 15); for (let r = R; left > 0; r = Math.max(0.01, r - 1.15)) { const k = Math.min(left, Math.max(1, Math.round((6.283 * r) / 1.02))); for (let i = 0; i < k; i++) { const t = (i / k) * 6.283; o.push([R + Math.cos(t) * r, Math.sin(t) * r]); } left -= k; } }
  return o;
}
function drawUp(s: Pair): void { // everyone to the nearest place, so that one sees them wheel
  const h = hosts[s], free = h.men.filter((m) => m.flee === undefined), n = free.length; if (!n) return; const w = wide(s), pace = Math.min(15.5, (H - 30) / 16.5), my = H / 2 + 2;
  for (const [d, y] of places(h.array || "fang", n)) { const X = w * d * pace, Y = my + y * pace; let best = 0, q = 1e9; free.forEach((m, i) => { const e = (m.X - front - X) ** 2 + (m.Y - Y) ** 2; if (e < q) { q = e; best = i; } }); const m = free.splice(best, 1)[0]!; m.hx = X; m.hy = Y; }
}
export function drawArmies(me: Host, foe: Host, struck: boolean): void {
  cards(me, foe); army = true; ring.hidden = true; ahead = me.beats ? "me" : foe.beats ? "foe" : ""; if (struck) clash = clock;
  for (const [s, f] of [["me", me], ["foe", foe]] as const) {
    const h = hosts[s], stand = h.men.filter((m) => m.flee === undefined), want = f.men <= 0 ? 0 : f.men === 1 ? 1 : Math.max(3, Math.round(f.share * FULL)); let moved = h.array !== f.array; h.array = f.array; h.wall = f.wall; h.share = f.share;
    if (want > stand.length) { moved = true; for (let i = stand.length; i < want; i++) h.men.push({ side: s, X: s === "me" ? -20 - any(90) : W + 20 + any(90), Y: 20 + any(H - 40), vx: 0, vy: 0, hx: 0, hy: 0, seed: Math.floor(any(60)) }); }
    if (want < stand.length) { moved = true; stand.sort((a, b) => wide(s) * (a.X - b.X) + any(24) - 12).slice(0, stand.length - want).forEach((m) => { h.men.splice(h.men.indexOf(m), 1); stain("wet", m.X, m.Y, 7 + any(3), any(6), 9000, 0.34, s, 200); if (any(1) < 0.5) stain("fling", m.X, m.Y, 15 + any(12), s === "me" ? Math.PI + any(1) - 0.5 : any(1) - 0.5, 2600, 0.6, s); }); }
    if (moved) drawUp(s);
  }
}
function drawField(c: CanvasRenderingContext2D, gone: number): void {
  const dt = Math.min(gone, 40), all = [...hosts.me.men, ...hosts.foe.men], a = hosts.me.share, b = hosts.foe.share, want = W * (0.5 + 0.16 * (a - b) / Math.max(0.2, a + b)), t = clock - clash, surge = Math.exp(-(((t - 260) / 190) ** 2)); front += (want - front) * (1 - Math.exp(-dt / 900));
  // the ground: a few pale washes, and the wall of whoever has one
  for (let i = 0; i < 9; i++) lay(c, "soft", i, hues.ink, ((i * 0.381) % 1) * W, ((i * 0.618 + 0.1) % 1) * H, 46 + ((i * 37) % 50), i, 0.055, 0.6);
  for (const s of ["me", "foe"] as const) if (hosts[s].wall) { const x = s === "me" ? 15 : W - 15; const o = wide(s); c.fillStyle = hues.ink; for (let y = 2, i = 0; y < H; y += 7, i++) { if (Math.abs(y + 3 - H / 2) < 18) continue; const j = Math.sin(i * 12.9) * 0.8; c.globalAlpha = 0.3 + 0.14 * Math.abs(Math.sin(i * 7.7)); c.fillRect(x - 5 + j, y, 11, 6.6); c.globalAlpha = 0.72; if (i % 2) c.fillRect(x - o * 6 - 2.5 + j, y, 5, 6.2); } c.globalAlpha = 1; for (const y of [H / 2 - 23, H / 2 + 23]) { lay(c, "soft", 3, hues.ink, x, y, 21, 1, 0.8); c.globalAlpha = 0.8; c.fillRect(x - 8, y - 7, 16, 14); c.globalAlpha = 1; } }
  drawStains(c);
  for (const m of all) {
    const w = wide(m.side); if (m.flee !== undefined) { m.vx += w * 0.0007 * dt; m.X += m.vx * dt; m.Y += m.vy * dt; } else {
      const push = (ahead === m.side ? 15 : ahead ? -3 : 3) + surge * (ahead === m.side ? 15 : 9), X = front + w * 8 + m.hx - w * push + Math.sin(clock / 500 + m.seed) * 1.2, Y = m.hy + Math.cos(clock / 620 + m.seed * 3) * 1.2; m.vx += ((X - m.X) * 0.00005 - m.vx * 0.0115) * dt; m.vy += ((Y - m.Y) * 0.00005 - m.vy * 0.0115) * dt; m.X += m.vx * dt; m.Y += m.vy * dt; }
  }
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const p = all[i]!, q = all[j]!, dx = q.X - p.X, dy = q.Y - p.Y, d2 = dx * dx + dy * dy, near = p.side === q.side ? 10.5 : 13; if (d2 >= near * near || d2 < 0.01) continue; const d = Math.sqrt(d2), f = ((near - d) / d) * 0.3; p.X -= dx * f; p.Y -= dy * f; q.X += dx * f; q.Y += dy * f; if (p.side !== q.side && any(1) < 0.022 && held <= 0) { const x = (p.X + q.X) / 2, y = (p.Y + q.Y) / 2; puff(x, y, any(0.05) - 0.025, any(0.05) - 0.025, 4 + any(5), 420, 0.6, any(1) < 0.5 ? "me" : "foe"); if (any(1) < 0.1) stain("sweep", x, y, 11, any(6.28), 260, 0.8, any(1) < 0.5 ? "me" : "foe", 40); } }
  drawPuffs(c);
  for (const m of all) { const v = Math.hypot(m.vx, m.vy), n = Math.min(3, Math.floor(v * 26)); for (let i = n; i > 0; i--) lay(c, "soft", m.seed + i, hues[m.side], m.X - m.vx * i * 46, m.Y - m.vy * i * 46, 9 - i, i, 0.3); lay(c, "soft", m.seed, hues[m.side], m.X, m.Y, 10.5, m.seed + clock / 3000, 0.62); lay(c, "wet", m.seed, hues[m.side], m.X, m.Y, 5.2 + (m.seed % 4) * 0.5, m.seed, 0.72 + (m.seed % 5) * 0.06); }
  for (const s of ["me", "foe"] as const) { const st = hosts[s].men.filter((m) => m.flee === undefined); if (!st.length) continue; const back = st.reduce((x, m) => x + m.X, 0) / st.length + (st.length > 1 ? wide(s) * 14 : 0), r = 10; lay(c, "soft", 1, hues[s], back, H / 2 + 2, r * 1.8, clock / 1800, 0.55); lay(c, "wet", 2, hues[s], back, H / 2 + 2, r, clock / 1500, 1); lay(c, "soft", 4, hues.ink, back, H / 2 + 2, r * 1.1, -clock / 1200, 0.6); lay(c, "soft", 2, hues.paper, back, H / 2 + 1, r * 0.7, clock / 900, 0.7); } // whoever leads
}

// ---------- drawing ----------
function drawStains(c: CanvasRenderingContext2D): void { for (let i = stains.length - 1; i >= 0; i--) { const p = stains[i]!, t = clock - p.at; if (t > p.life) { stains.splice(i, 1); continue; } const u = t / p.life, g = 0.45 + 0.55 * ease(t / p.pop) + 0.08 * u; lay(c, p.kind, p.k, hues[p.hue], p.x, p.y, p.r * g, p.turn, p.a * (1 - ease((u - 0.25) / 0.75)) * Math.min(1, t / 40 + 0.3)); } }
function drawFlares(c: CanvasRenderingContext2D): void { for (let i = flares.length - 1; i >= 0; i--) { const f = flares[i]!, u = (clock - f.at) / f.life; if (u >= 1) { flares.splice(i, 1); continue; } drawFlare(c, f.fx, f.pin, u, f.x0, f.y0, sx(f.to), sy(f.to), floor(), f.size, f.seed, hues); } }
function drawPuffs(c: CanvasRenderingContext2D): void { for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]!, t = clock - p.at, u = t / p.life; if (u >= 1) { puffs[i] = puffs[puffs.length - 1]!; puffs.pop(); continue; } const far = (1 - Math.exp(-t * 0.0045)) / 0.0045; lay(c, "soft", p.k, hues[p.hue], p.x + p.vx * far, p.y + p.vy * far, p.r * (1 + p.grow * u), p.k + u, p.a * (1 - u) ** 1.4); } }
function draw(now: number): void {
  drawing = 0; if (box.hidden) return; const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(w * dpr), ph = Math.round(h * dpr); if (field.width !== pw || field.height !== ph) { field.width = pw; field.height = ph; if (army) window.setTimeout(() => { drawUp("me"); drawUp("foe"); }, 0); } W = w; H = h;
  const sky = document.body.dataset.sky ?? ""; if (sky !== huesAt) { huesAt = sky; hues = huesNow(); }
  const gone = Math.max(0, Math.min(60, now - before)); before = now; if (held > 0) { held -= gone; clock += gone * 0.07; } else clock += gone; const dt = held > 0 ? gone * 0.07 : gone;
  const c = field.getContext("2d")!; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
  if (army) drawField(c, dt);
  else {
    for (let i = 0; i < waiting.length; i++) { const b = waiting[i]!, a = souls.get(b.from), d = souls.get(b.to); if (!a || !d) { words(waiting.splice(i--, 1)[0]); continue; } if (clock < a.busy || clock < d.busy - (crowd > 3 ? 420 : b.from === "me" || b.to === "me" ? 0 : 260)) continue; waiting.splice(i--, 1); const left = waiting.filter((x) => [x.from, x.to].some((y) => y === b.from || y === b.to)).length; strike(b, ending ? 560 : Math.max(left > 2 ? 260 : 380, Math.min(b.how === "gang" ? 900 : b.how === "kuai" ? 680 : 860, BEAT_SHOWN / (left + 1)))); }
    const was = new Map([...souls.values()].map((s) => [s.id, [sx(s), sy(s)] as [number, number]])); range(dt); for (const s of souls.values()) { gesture(s, dt); if (s.gone !== undefined && clock > s.gone) souls.delete(s.id); }
    for (let i = lands.length - 1; i >= 0; i--) if (lands[i]!.at <= clock) land(lands.splice(i, 1)[0]!);
    for (const s of souls.values()) if (!owed(s.id)) { if (s.want !== undefined) s.share = s.want; if (s.doom) { const go = s.doom === "gone"; s.doom = undefined; fall(s, true); if (go) s.gone = clock + 900; } }
    for (const k of ["me", "foe"] as const) if (!over && (bars[k].share !== bars[k].want || S[k].word.textContent !== bars[k].word) && !owed(k === "me" ? "me" : focus)) showBar(k);
    sayOn();
    if (ending && now > ending.from && (now > ending.till || !waiting.length && !lands.some((b) => b.last))) finish();
    { const m = souls.get("me"), f = souls.get(focus), to = Math.max(0, Math.min(L - W, m ? (f && !f.down ? m.X * 0.6 + f.X * 0.4 : m.X) - W / 2 : 0)); cam += (to - cam) * (1 - Math.exp(-gone / 380)); if (L - W < 1) cam = 0; }
    c.save(); c.translate(-cam, 0); drawLine(c); drawStains(c); drawPuffs(c); drawFlares(c); for (const s of [...souls.values()].sort((a, b) => (a.act ? 1 : 0) - (b.act ? 1 : 0))) drawSoul(c, s, dt, was.get(s.id) ?? [sx(s), sy(s)]);
    drawCasts(c); drawNames(c); c.restore(); drawAway(c);
  }
  drawing = requestAnimationFrame(draw);
}
export function openArena(war = false): void {
  tellAll(); souls.clear(); puffs.length = stains.length = flares.length = 0; hosts.me.men = []; hosts.foe.men = []; hosts.me.array = hosts.foe.array = ""; army = war; over = ""; L = W; cam = 0; casts.length = 0; focus = ""; ending = undefined; front = W / 2; before = performance.now(); S.me.shown = S.foe.shown = "?"; huesAt = "?"; if (!drawing) drawing = requestAnimationFrame(draw);
  end.hidden = true; end.textContent = ""; box.hidden = false; document.body.classList.remove("duelover", "dueldock"); document.body.classList.add("duel"); document.body.classList.toggle("war", war);
}
/** It is over, but the last blows are still to be seen: first they fall, then he does. */
let ending: { how: "won" | "lost" | ""; felled: boolean; from: number; till: number } | undefined;
export const ENDING = 2300;
export function endArena(how: "won" | "lost" | "", felled = true): void {
  const now = performance.now(); ending = { how, felled, from: now + 90, till: now + ENDING }; if (army || !how || document.hidden) { finish(); return; }
  // of those that wait only the last two, and what the loser takes at the end is the very last
  const loses = (id: string) => (how === "won" ? souls.get(id)?.side !== "me" : id === "me"), last = waiting.map((b) => b.end === "hit" && loses(b.to)).lastIndexOf(true); if (last >= 0) { for (const b of waiting.splice(last + 1)) b.begin = undefined, words(b); for (const b of waiting.splice(0, Math.max(0, waiting.length - 2))) words(b); } else for (const b of waiting.splice(0, Math.max(0, waiting.length - 1))) words(b);
}
/** How it went, in one great character, until the page comes back. */
function finish(): void {
  if (!ending) return; const { how, felled } = ending; ending = undefined;
  document.body.classList.add("duelover"); call.hidden = true; end.textContent = how === "won" ? tr("勝") : how === "lost" ? tr("敗") : ""; end.className = `end ${how}`; end.hidden = !how; tellAll(); for (const s of souls.values()) s.windup = false; if (!how) return;
  over = how === "won" ? "foe" : "me"; showBar("me"); showBar("foe"); if (felled) S[over].fill.style.width = "0"; S[over].pic.classList.add("down"); for (const s of souls.values()) if (over === "me" ? s.id === "me" : s.side !== "me") fall(s, true); for (const m of hosts[over].men) { m.flee = clock; m.vy = any(0.08) - 0.04; m.vx = 0; }
}
/** Who has just come in (owner 2026-12-28: 「打鬥插入其他人要有通知，最好有一句對白彈出」): one after another, on the side he takes, in his own colour. */
interface Comer { name: string; what: string; line: string; side: "me" | "foe" | "none"; tone: Side }
const comers: Comer[] = []; let greets = 0;
export function joinSeen(j: Comer): void { if (box.hidden || army) return; comers.push(j); if (comers.length > 4) comers.shift(); if (!greets) nextComer(); }
function nextComer(): void {
  greets = 0; box.querySelector(".comer")?.remove(); const j = comers.shift(); if (!j || box.hidden) return;
  const e = document.createElement("div"), who = document.createElement("b"), what = document.createElement("small"), line = document.createElement("p"); e.className = `comer ${j.side}`; e.style.setProperty("--of", hues[j.tone]); who.textContent = j.name; what.textContent = j.what; line.textContent = j.line; e.append(who, what); if (j.line) e.append(line);
  box.append(e); greets = window.setTimeout(nextComer, comers.length ? 1900 : 3200);
}
export function closeArena(): void { comers.length = 0; window.clearTimeout(greets); greets = 0; box.querySelector(".comer")?.remove(); ending = undefined; tellAll(); box.hidden = true; document.body.classList.remove("duel", "duelover", "dueldock", "war"); stage.querySelectorAll(".struckword").forEach((x) => x.remove()); }
