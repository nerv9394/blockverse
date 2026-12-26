// A fight takes the whole screen (owner 2026-12-26: 「打鬥還是要全 screen，分清敵我」). Left and right the two of it, as ink pictures that stand still; under them one long line on which small men of a few strokes fight it out,
// mine jade, the others red and no third colour (「可以再小……火柴人打鬥，左右一人物圖，一條大直線上游鬥，只有兩色，可能多人共鬥 or 隊戰」); then the blows in words, mine from the left, his from the right; at the foot the buttons.
// Everything else (the hour, the tabs, the map, the four doors) is away until it is over.
import { begin, drawActor, drawTrail, newActor, paper, type Actor, type Look } from "./fighter.js";
import { portraitOf, type Dress } from "./portrait.js";
import { figure } from "./scene.js";
import type { Picture } from "./sights.js";
import { t as tr } from "../shared/i18n.js";

export interface Fighting { name: string; look: Look; pic?: Picture; dress?: Dress; share: number; word: string; form?: string; beats?: boolean; windup?: boolean; down?: boolean; more?: number;
  /** 行動力 now and what the next heartbeat adds, of 100; none in a battle of armies. */
  ap?: number; pace?: number }
/** Somebody else in it: on whose side, and whom he is at ("me", "foe" or another's id). */
export interface Extra { id: string; side: "me" | "foe"; look: Look; at: string; down?: boolean }
export type How = "gang" | "kuai" | "qiao"; export type End = "hit" | "block" | "dodge";
const box = document.getElementById("arena")!, still = matchMedia("(prefers-reduced-motion: reduce)");
const el = (cls: string, up: HTMLElement, tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; up.append(e); return e; };
const stage = el("ring2", box);
/** One of the two: his picture, his name, his 氣 and 行動力, and how he looks. */
function side(which: "me" | "foe") {
  const pic = el(`pic ${which}`, stage), card = el(`card ${which}`, box, which === "foe" ? "button" : "div"), top = el("nm", card), seal = el("seal", top, "i"), name = el("n", top, "b"), bar = el("bar", card), fill = el("fill", bar, "b"), ap = el("ap", card), apfill = el("fill", ap, "b"), foot = el("ft", card), word = el("w", foot, "span"), form = el("fm", foot, "span");
  return { pic, card, seal, name, fill, bar, ap, apfill, word, form, shown: "", apWas: "", down: false, windup: false };
}
const S = { me: side("me"), foe: side("foe") }, field = el("field", stage, "canvas") as HTMLCanvasElement, layer = document.createElement("canvas"), call = el("call", stage), end = el("end", stage);
export const foeCard = S.foe.card as HTMLButtonElement;
export const moreBtn = el("arenamore", box, "button") as HTMLButtonElement; moreBtn.type = "button"; moreBtn.textContent = "⋯"; foeCard.type = "button";
type Side = "me" | "foe";

// ---------- those on the line ----------
interface Man { id: string; side: Side; look: Look; body: Actor; at: string; slot: number; busy: number; down: boolean; windup: boolean; gone?: number; next: number }
const men = new Map<string, Man>();
/** The clock of the stage: it all but stands for a moment when a blow lands, so that one feels it. */
let clock = 0, before = 0, held = 0, width = 700, army = false;
/** The middle of the bout between the two, and which of them is left of it: they range up and down the line. */
let mid = 350, left: Side = "me", stir = 0;
const APART = 92, EDGE = 58;
const armed = (m: Man) => !!m.look.arms;
function enter(id: string, s: Side, look: Look, at: string, X: number): Man {
  const m: Man = { id, side: s, look, at, slot: 0, busy: 0, down: false, windup: false, next: 0, body: newActor(X, s === "me" ? 1 : -1) }; men.set(id, m); return m;
}
/** One goes down, and stays there; or gets up. */
function fall(m: Man | undefined, yes: boolean): void { if (!m || yes === m.down) return; m.down = yes; begin(m.body, yes ? "down" : "stand", clock, yes ? 1300 : 700, armed(m)); }
function portrait(s: Side, f: Fighting): void {
  const x = S[s], key = f.dress ? JSON.stringify(f.dress) : f.pic ?? ""; if (x.shown === key) return; x.shown = key; x.pic.replaceChildren(); if (!key) return;
  const put = (c: HTMLCanvasElement) => { if (x.shown === key) x.pic.replaceChildren(c); }; if (f.dress) put(portraitOf(f.dress)); else void figure(f.pic!).then(put, () => undefined);
}
function cards(me: Fighting, foe: Fighting): void {
  S.me.seal.textContent = document.documentElement.lang === "en" ? "You" : "我"; S.foe.seal.textContent = tr("敵");
  for (const [k, f] of [["me", me], ["foe", foe]] as const) {
    const s = S[k], r = Math.max(0, Math.min(1, f.share)); portrait(k, f);
    const name = f.name + (f.more ? ` +${f.more}` : ""); if (s.name.textContent !== name) { s.name.textContent = name; s.name.classList.toggle("long", f.name.length > (document.documentElement.lang === "en" ? 12 : 5)); }
    s.fill.style.width = `${(r * 100).toFixed(1)}%`; s.bar.classList.toggle("low", r < 0.3); s.word.textContent = f.word; s.form.textContent = f.form ?? ""; s.form.classList.toggle("beats", !!f.beats); s.pic.classList.toggle("down", !!f.down);
    // 行動力 runs up to where it will be when the next heartbeat comes; full, he strikes
    s.ap.hidden = f.ap === undefined; const w = `${f.ap}`; if (f.ap !== undefined && (s.apWas !== w || ticked)) { s.apWas = w; const b = s.apfill, a = Math.max(0, Math.min(1, f.ap / 100)), z = Math.max(0, Math.min(1, (f.ap + (f.pace ?? 100)) / 100)); b.style.transition = "none"; b.style.width = `${a * 100}%`; if (ticked && !still.matches) { void b.offsetWidth; b.style.transition = `width ${f.ap + (f.pace ?? 100) > 100 ? Math.round((2000 * (100 - f.ap)) / (f.pace ?? 100)) : 2000}ms linear`; b.style.width = `${z * 100}%`; } }
  }
  ticked = false; call.textContent = foe.windup && !foe.down ? tr("他要出絕招了！") : ""; call.hidden = !call.textContent;
}
let ticked = false;
/** A heartbeat has gone by. */
export function beat(): void { ticked = true; }
export function drawArena(me: Fighting, foe: Fighting, more: Extra[] = []): void {
  cards(me, foe); if (army) { men.clear(); army = false; }
  for (const [k, f] of [["me", me], ["foe", foe]] as const) { let m = men.get(k); if (!m) m = enter(k, k, f.look, k === "me" ? "foe" : "me", k === "me" ? EDGE - 90 : width + 40); if (m.look !== f.look && JSON.stringify(m.look) !== JSON.stringify(f.look)) m.look = f.look; m.windup = !!f.windup; fall(m, !!f.down); }
  for (const x of more) { let m = men.get(x.id); if (!m) { const back = x.side === "me" ? -60 : width + 60; m = enter(x.id, x.side, x.look, x.at, x.side === "foe" && men.size % 2 ? -60 : back); } m.at = x.at; fall(m, !!x.down); }
  const now = new Set(["me", "foe", ...more.map((x) => x.id)]); for (const m of men.values()) if (!now.has(m.id) && m.gone === undefined) { fall(m, true); m.gone = clock + 1900; }
}
/** Two armies (rules/army.ts): so many men of so many, a dozen of them to be seen on either side. */
export function drawArmies(me: Fighting & { men: number; of: number }, foe: Fighting & { men: number; of: number }): void {
  cards(me, foe); if (!army) { men.clear(); army = true; }
  for (const [s, f] of [["me", me], ["foe", foe]] as const) {
    const mine = [...men.values()].filter((m) => m.side === s && m.gone === undefined), want = f.men <= 0 ? 0 : Math.max(1, Math.round((f.men / Math.max(1, f.of)) * 12));
    for (let i = mine.length; i < want; i++) { const k = Math.floor(Math.random() * 1e6), m = enter(`${s}-${k}`, s, { ...f.look, arms: ["spear", "blade", "spear", "sword", "staff"][k % 5], h: 0.86 + (k % 7) / 40, hair: k % 6 === 0 ? "plume" : "helm" }, "", s === "me" ? -40 - i * 40 : width + 40 + i * 40); m.slot = i; }
    for (let i = want; i < mine.length; i++) { const m = mine.sort((a, b) => Math.abs(a.body.X - mid) - Math.abs(b.body.X - mid))[0]!; mine.splice(mine.indexOf(m), 1); fall(m, true); m.gone = clock + 1700; }
    [...men.values()].filter((m) => m.side === s && m.gone === undefined).forEach((m, i) => { m.slot = i; });
  }
  const t = me.men + foe.men; mid += ((width * (0.32 + 0.36 * (me.men / Math.max(1, t)))) - mid) * 0.4;
}

// ---------- the blows ----------
/** Blows come together from the rules; here each waits until the one who strikes and the one who is struck are free, so that one sees who strikes and what the other does. */
const waiting: { from: string; to: string; how: How; end: End; big: boolean }[] = [], lands: { at: number; on: string; from: string; end: End; big: boolean }[] = [], splash: { at: number; X: number; y: number; dir: number; hit: boolean; big: boolean; k: number; hue: string }[] = [];
export function blowSeen(from: string, to: string, how: How, end: End, big = false): void { if (!document.body.classList.contains("duel") || army) return; waiting.push({ from, to, how, end, big }); while (waiting.length > 9) waiting.shift(); }
function strike(b: (typeof waiting)[number], long: number): void {
  const a = men.get(b.from), d = men.get(b.to); if (!a || !d) return; if (!a.down) { begin(a.body, b.how, clock, long, armed(a), 1); a.body.dir = d.body.X >= a.body.X ? 1 : -1; } a.busy = clock + long; a.at = b.to;
  if (!d.down) { const big = b.big && b.end === "hit"; begin(d.body, b.end !== "hit" ? b.end : big ? "felled" : "hurt", clock, big ? 1650 : long, armed(d)); d.busy = clock + (big ? 1500 : long * 0.8); if (big) a.busy = d.busy; if (d.id !== "me" && d.id !== "foe" || !army && d.body.act !== "leap") d.body.dir = a.body.X >= d.body.X ? 1 : -1; }
  lands.push({ at: clock + long * (b.big && b.end === "hit" ? 0.52 : 0.49), on: b.to, from: b.from, end: b.end, big: b.big });
}
function land(b: (typeof lands)[number]): void {
  const d = men.get(b.on), a = men.get(b.from); if (!d || !a) return; const dir = Math.sign(d.body.X - a.body.X) || 1;
  if (!army) {
    const w = document.createElement("span"); w.className = `struckword ${b.end === "hit" ? "yes" : "no"} on-${d.side}${b.big ? " big" : ""}`; w.textContent = b.end === "hit" ? tr("中") : b.end === "block" ? tr("擋") : tr("避"); w.dataset.on = b.on; w.style.left = `${Math.max(26, Math.min(stage.clientWidth - 26, (d.body.X * stage.clientWidth) / width))}px`;
    stage.querySelectorAll<HTMLElement>(".struckword").forEach((x) => { if (x.dataset.on === b.on) x.remove(); }); stage.append(w); window.setTimeout(() => w.remove(), 900);
    if (["me", "foe"].includes(b.on) && ["me", "foe"].includes(b.from)) mid += dir * (b.end === "hit" ? (b.big ? 90 : 34) : 16); // whoever is struck gives ground
  }
  if (b.end === "dodge") return; splash.push({ at: clock, X: d.body.X, y: 58 * (d.look.h ?? 1), dir, hit: b.end === "hit", big: b.big, k: Math.random() * 7, hue: hues[b.end === "hit" ? d.side : a.side] }); if (!still.matches && !army) held = b.big ? 140 : b.end === "hit" ? 70 : 40;
}
const smooth = (t: number): number => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); }, any = (n: number) => Math.random() * n;
/** Where everyone wants to be, and his going there. */
function range(gone: number): void {
  const me = men.get("me"), foe = men.get("foe");
  if (army) {
    for (const m of men.values()) { if (m.down) continue; const s = m.side === "me" ? -1 : 1, others = [...men.values()].filter((x) => x.side !== m.side && !x.down), near = others.reduce<Man | undefined>((a, b) => (!a || Math.abs(b.body.X - m.body.X) < Math.abs(a.body.X - m.body.X) ? b : a), undefined); go(m, mid + s * (36 + Math.floor(m.slot / 2) * 46 + (m.slot % 2) * 20) + Math.sin(clock / 700 + m.slot * 2) * 9, gone); if (!near) continue; m.at = near.id; m.body.dir = near.body.X >= m.body.X ? 1 : -1;
      if (clock > m.next && clock > m.busy && clock > near.busy - 300 && Math.abs(near.body.X - m.body.X) < 150) { m.next = clock + 900 + any(1900); strike({ from: m.id, to: near.id, how: (["gang", "kuai", "qiao"] as const)[Math.floor(any(3))]!, end: any(1) < 0.3 ? "hit" : any(1) < 0.55 ? "block" : "dodge", big: false }, 760 + any(200)); } }
    return;
  }
  if (!me || !foe) return; const free = clock > me.busy && clock > foe.busy && !waiting.length && !me.down && !foe.down;
  if (free && clock > stir) { stir = clock + 900 + any(1600); if (any(1) < 0.7) mid += (any(1) < 0.5 + (mid - width / 2) / width ? -1 : 1) * (90 + any(220)); } // between blows they range up and down
  const lo = EDGE + APART / 2, hi = width - lo, L = left === "me" ? me : foe, R = left === "me" ? foe : me;
  // with his back to the end of the line one goes over the other's head
  if (free && (mid < lo - 26 || mid > hi + 26)) { const j = mid < lo ? L : R, o = mid < lo ? R : L; if (j.body.act !== "leap" && !j.look.beast) { begin(j.body, "leap", clock, 900, armed(j)); j.busy = clock + 900; o.busy = Math.max(o.busy, clock + 760); left = left === "me" ? "foe" : "me"; j.body.goes = 0; } }
  mid = Math.max(lo - 60, Math.min(hi + 60, mid)); const c = Math.max(lo, Math.min(hi, mid)); if (free) mid += (c - mid) * 0.02;
  for (const m of [me, foe]) { const s = (m === me) === (left === "me") ? -1 : 1, o = m === me ? foe : me; if (!m.down) { go(m, c + (s * APART) / 2, gone, m.body.act === "leap" ? 1.7 : 1); if (clock > m.busy && Math.abs(o.body.X - m.body.X) > 14) m.body.dir = o.body.X >= m.body.X ? 1 : -1; } }
  const rank: Record<string, number> = {};
  for (const m of men.values()) if (m !== me && m !== foe && !m.down) { const t = men.get(m.at) ?? (m.side === "me" ? foe : me), taken = t === me || t === foe ? ((t === me) === (left === "me") ? 1 : -1) : 0; const l = `${t.id}-1`, r = `${t.id}1`; rank[l] ??= taken === -1 ? 1 : 0; rank[r] ??= taken === 1 ? 1 : 0; if (!m.slot) m.slot = rank[l]! <= rank[r]! ? -1 : 1; const k = `${t.id}${m.slot}`, n = rank[k]!; rank[k] = n + 1; let X = t.body.X + m.slot * (APART + n * 62); if (X < 24 || X > width - 24) { m.slot = -m.slot; X = t.body.X + m.slot * (APART + 62); } go(m, X + Math.sin(clock / 900 + n) * 8, gone); if (clock > m.busy) m.body.dir = t.body.X >= m.body.X ? 1 : -1; }
}
function go(m: Man, X: number, gone: number, haste = 1): void {
  const b = m.body, dt = Math.min(gone, 40), act = clock < m.busy && b.act !== "leap" && b.act !== "stand"; b.v += ((X - b.X) * 0.000055 * haste * (act ? 0.35 : 1) - b.v * 0.0125) * dt; b.v = Math.max(-0.62 * haste, Math.min(0.62 * haste, b.v)); b.X += b.v * dt; b.face += (b.dir - b.face) * (1 - Math.exp(-dt / 55));
}

// ---------- drawing ----------
let drawing = 0, hues = { me: "#1d6a57", foe: "#b0321c", ink: "#1b1b1a" }, huesAt = "", rule: number[] = [];
function draw(now: number): void {
  drawing = 0; if (box.hidden) return; const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(w * dpr), H = Math.round(h * dpr); if (field.width !== W || field.height !== H) { field.width = layer.width = W; field.height = layer.height = H; }
  const sky = document.body.dataset.sky ?? ""; if (sky !== huesAt) { huesAt = sky; const v = getComputedStyle(document.body), g = (n: string, d: string) => v.getPropertyValue(n).trim() || d; hues = { me: g("--mine", hues.me), foe: g("--his", hues.foe), ink: g("--ink", hues.ink) }; }
  const gone = Math.max(0, Math.min(60, now - before)); before = now; if (held > 0) { held -= gone; clock += gone * 0.07; } else clock += gone;
  const tall = Math.max(40, Math.min(58, h * 0.29)), u = tall / 100, floor = h - 13, z = u * dpr; const was = width; width = w / u; if (Math.abs(was - width) > 1) mid *= width / was;
  for (let i = 0; i < waiting.length; i++) { const b = waiting[i]!, a = men.get(b.from), d = men.get(b.to); if (!a || !d) { waiting.splice(i--, 1); continue; } if (clock < a.busy || clock < d.busy - (a.id === "me" || a.id === "foe" ? 0 : 260)) continue; waiting.splice(i--, 1); const left = waiting.filter((x) => [x.from, x.to].some((y) => y === b.from || y === b.to)).length; strike(b, Math.max(500, Math.min(940, 1960 / (left + 1)))); }
  for (let i = lands.length - 1; i >= 0; i--) if (lands[i]!.at <= clock) land(lands.splice(i, 1)[0]!);
  range(gone); for (const m of men.values()) if (m.gone !== undefined && clock > m.gone) men.delete(m.id);
  const c = field.getContext("2d")!, L = layer.getContext("2d")!; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, W, H);
  // the line: one stroke of a dry brush, from end to end
  if (rule.length !== 41) rule = Array.from({ length: 41 }, (_, i) => 0.7 + Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = hues.ink; c.globalAlpha = 0.82; c.beginPath(); c.moveTo(6, floor); rule.forEach((r, i) => c.lineTo(6 + ((w - 12) * i) / 40, floor + 0.4 - r * 0.5)); for (let i = 40; i >= 0; i--) c.lineTo(6 + ((w - 12) * i) / 40, floor + 0.6 + rule[(i * 7) % 41]! * 1.5 * Math.min(1, i / 3, (40 - i) / 6)); c.closePath(); c.fill(); c.globalAlpha = 1;
  L.setTransform(z, 0, 0, -z, 0, floor * dpr); const all = [...men.values()].sort((a, b) => a.body.goes - b.body.goes);
  for (const m of all) {
    const b = m.body, t = (clock - b.since) / b.long, tgt = men.get(m.at)?.body, reach = m.look.beast ? 58 : b.move.by === "foot" ? 52 : { sword: 74, blade: 70, staff: 72, spear: 90, hammer: 68, whip: 84, bow: 0 }[m.look.arms ?? ""] ?? 42;
    if (t >= 1 && !m.down && b.act !== "win") { if (m.windup && b.act !== "gather") begin(b, "gather", clock, 900, armed(m)); else if (m.windup) b.since = clock - b.long; else if (b.act !== "stand") begin(b, "stand", clock, 240, armed(m)); }
    const step = b.goes && tgt ? Math.max(-14, Math.abs(tgt.X - b.X) - reach - 24) * smooth((t - 0.08) / 0.34) * (1 - smooth((t - 0.66) / 0.34)) : 0; b.way += (step - b.way) * (1 - Math.exp(-gone / 32)); if (!b.goes) b.way *= Math.exp(-gone / 90);
    L.globalAlpha = 1; if (m.gone !== undefined) L.filter = "none"; drawActor(L, b, { ...m.look, hue: hues[m.side], sash: hues[m.side] }, clock, still.matches);
  }
  L.setTransform(dpr * 0.5, 0, 0, dpr * 0.5, 0, 0); L.globalCompositeOperation = "destination-out"; L.fillStyle = L.createPattern(paper(), "repeat")!; L.globalAlpha = 0.5; L.fillRect(0, 0, w / 0.5, h / 0.5); L.globalAlpha = 1; L.globalCompositeOperation = "source-over";
  c.setTransform(z, 0, 0, -z, 0, floor * dpr); for (const m of all) drawTrail(c, m.body, hues[m.side], clock); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const m of all) if (m.windup && !m.down) { const x = m.body.X * u, p = 0.5 + 0.5 * Math.sin(now / 130), y = floor - tall * 0.5; c.strokeStyle = hues.foe; c.lineWidth = 1.3; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + now / 900, r = tall * (0.95 - 0.35 * ((now / 700 + i / 9) % 1)); c.globalAlpha = 0.25 + 0.5 * p; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)); c.stroke(); } c.globalAlpha = 1; }
  for (let i = splash.length - 1; i >= 0; i--) { const p = splash[i]!, v = (clock - p.at) / 460; if (v >= 1) { splash.splice(i, 1); continue; } const x = p.X * u, y = floor - p.y * u, n = p.big ? 24 : army ? 6 : 12; c.fillStyle = c.strokeStyle = p.hue;
    for (let j = 0; j < n; j++) { const q = Math.abs(Math.sin((j + p.k) * 127.1) * 43.7) % 1, a = p.hit ? -1.2 + (j / n) * 2.4 : (j / n) * 6.283, R = tall * (p.big ? 1.15 : 0.7) * (1 - (1 - v) ** 3) * (0.25 + q); c.globalAlpha = (1 - v) ** 0.7; if (p.hit) { const rr = (1 - v * 0.6) * (0.7 + ((j * 7) % 5) * 0.5) * (p.big ? 1.3 : 1); c.beginPath(); c.ellipse(x + p.dir * Math.cos(a) * R, Math.min(floor, y + Math.sin(a) * R * 0.8 + v * v * tall * 0.5), rr * 1.6, rr, a * p.dir, 0, 7); c.fill(); } else { c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5); c.lineTo(x + Math.cos(a) * R * 0.85, y + Math.sin(a) * R * 0.85); c.stroke(); } } c.globalAlpha = 1; }
  drawing = requestAnimationFrame(draw);
}
export function openArena(): void {
  men.clear(); waiting.length = splash.length = lands.length = 0; army = false; left = "me"; mid = width / 2; stir = clock + 2600; before = performance.now(); S.me.shown = S.foe.shown = ""; huesAt = "?"; if (!drawing) drawing = requestAnimationFrame(draw);
  end.hidden = true; end.textContent = ""; box.hidden = false; document.body.classList.remove("duelover", "dueldock"); document.body.classList.add("duel");
}
/** It is over: how, in one great character, until the page comes back. */
export function endArena(how: "won" | "lost" | "", felled = true): void {
  document.body.classList.add("duelover"); call.hidden = true; end.textContent = how === "won" ? tr("勝") : how === "lost" ? tr("敗") : ""; end.className = `end ${how}`; end.hidden = !how; for (const m of men.values()) m.windup = false; waiting.length = 0; if (!how) return;
  const w: Side = how === "won" ? "me" : "foe", l: Side = w === "me" ? "foe" : "me"; if (felled) S[l].fill.style.width = "0"; S[l].pic.classList.add("down"); for (const m of men.values()) if (m.side === l) fall(m, true);
  window.setTimeout(() => { if (box.hidden || !document.body.classList.contains("duelover")) return; for (const m of men.values()) if (m.side === w && !m.down) begin(m.body, "win", clock, 900, armed(m)); }, 900);
}
export function closeArena(): void { box.hidden = true; document.body.classList.remove("duel", "duelover", "dueldock"); stage.querySelectorAll(".struckword").forEach((x) => x.remove()); }
