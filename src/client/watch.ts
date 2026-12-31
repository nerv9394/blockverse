// 觀戰 (data/watch.ts): the stage of a fight (arena.ts) lent to a page of its own, where one only watches: they fight by themselves, and the story runs under it (owner 2026-12-30: 「他們自己打就行，不必玩家控制」).
import { blowSeen, closeArena, drawArena, drawArmies, joinSeen, openArena, type One, type Side } from "./arena.js";
import { SAGE, gearOfNpc, type Gear } from "./soul.js";
import type { Form } from "../shared/forms.js";
import type { Fighter_, Watch } from "../shared/data/watch.js";
import type { NpcDef } from "../shared/npcs.js";
import { t as tr } from "../shared/i18n.js";
import { dreamLight } from "./daylight.js";
import { greatOf } from "./sights.js";

const ORDER: Form[] = ["gang", "kuai", "qiao"], TONES: Side[] = ["me", "x2", "x4"];
let shut: (() => void) | undefined;
export const watching = (): boolean => !!shut;
/** Away with it, wherever it stands (a real fight has come, or the page is left). */
export function closeWatch(): void { shut?.(); }

function gear(f: Fighter_): Gear {
  const g = gearOfNpc({ id: f.id, name: f.name, desc: "", ids: [], tags: [] } as unknown as NpcDef, f.weapon);
  if (f.ball) return { arm: undefined, great: 0, plate: 2, beast: true, fish: true, ink: "#2a2624" };
  if (f.beast) return { arm: undefined, great: g.great, plate: 0, beast: true, wings: !!f.wings, tail: !!f.tail || f.pic === "shou", ...(f.pic === "yu" ? { fish: true } : {}) };
  return { ...g, plate: f.plate ?? g.plate, head: f.head ?? g.head, boots: true, charm: !!f.charm, ...(f.sage ? SAGE : {}) };
}
const div = (cls: string, text = "", tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

/** How long a line is left to be read, in ms. */
const readFor = (t: string): number => 1300 + t.length * (/[\u4e00-\u9fff]/.test(t) ? 135 : 50);
/** Watches it through to the end. A tap anywhere brings the next line at once. */
export function watchBout(w: Watch, done: () => void, leave: () => void): void {
  closeWatch(); const arena = document.getElementById("arena")!, home = arena.parentElement!, next = arena.nextSibling;
  const page = div("watch"), top = div("watchtop"), dots = div("dots"), text = div("watchsay"), row = div("watchrow"), out = div("watchout", tr("‹ 醒來"), "button") as HTMLButtonElement; page.setAttribute("role", "dialog"); text.setAttribute("aria-live", "polite");
  const skip = div("watchbtn", tr("跳到最後"), "button") as HTMLButtonElement; row.append(skip);
  top.append(out, dots); page.append(top, arena, text, row); document.body.append(page); document.body.classList.add("watching");
  const timers: number[] = [], later = (ms: number, f: () => void): void => { timers.push(window.setTimeout(f, ms)); }, hush = (): void => { for (const t of timers.splice(0)) window.clearTimeout(t); };
  const man = new Map(w.folk.map((f) => [f.id, f])), left: Record<string, number> = {}, down = new Set<string>(); let first = "", foe = w.foe; if (w.shade) page.classList.add("shade"); if (w.at) page.dataset.at = w.at;
  shut = () => { shut = undefined; hush(); closeArena(); arena.classList.remove("shaken"); dreamLight(); home.insertBefore(arena, next); page.remove(); document.body.classList.remove("watching"); };
  let step = (): void => undefined; const go = (ms: number, f: () => void): void => { step = f; later(ms, f); };
  out.onclick = (e) => { e.stopPropagation(); closeWatch(); leave(); }; skip.onclick = (e) => { e.stopPropagation(); closeWatch(); done(); }; page.onclick = () => step();
  const say = (t: string, cls = ""): void => { for (const p of text.children) p.classList.add("past"); const p = div(cls, t, "p"); text.append(p); text.scrollTo({ top: text.scrollHeight, behavior: "smooth" }); };
  const marks = w.turns.map(() => { const d = div("dot"); dots.append(d); return d; });
  let hour = w.hour ?? 600, was = ""; /** Who gathers himself: he who is to strike first. */ let by = foe;
  /** Everybody on the line as they are now; `way`: how he stands, while one is to tell. */
  const draw = (against: string[], way?: Form): void => {
    const lead = against[0]!; if (lead !== first || foe !== was) { first = lead; was = foe; openArena(); }
    const idOf = (x: string): string => (x === lead ? "me" : x), one = (x: string, side: Side, tone: Side): One => { const f = man.get(x)!; return { id: idOf(x), name: tr(f.name), side, tone, share: left[x] ?? 1, at: side === "foe" ? "me" : foe, down: down.has(x), windup: x === by && !!way, gear: gear(f), ...(x === by && way ? { way } : {}), wayWord: "", light: false, ...(f.horse ? { mount: "horse" as const } : {}) }; };
    const l = man.get(lead)!, h = man.get(foe)!;
    drawArena({ name: tr(l.name), pic: l.sage ? "h-dasheng-m" : greatOf(l.name) ?? (l.pic && `p-${l.pic}`), share: left[lead] ?? 1, word: "", down: down.has(lead), ...(against.length > 1 ? { more: against.length - 1 } : {}) }, { name: tr(h.name), pic: h.sage ? "h-dasheng-m" : greatOf(h.name) ?? (h.pic && `p-${h.pic}`), share: left[foe] ?? 1, word: "", down: down.has(foe) }, [...against.map((x, i) => one(x, "me", TONES[i % 3]!)), one(foe, "foe", "foe")], foe);
  };
  /** Two armies, seen from the masthead or the wall. */
  const host = (t: Watch["turns"][number], struck: boolean): void => {
    if (first !== "war") { first = "war"; openArena(true); } const v = t.war!, side = (x: string, n: number, array: typeof v.me[1]) => ({ name: tr(man.get(x)!.name), share: n > 0 && n < 0.01 ? 1 : n, word: "", men: n > 0 && n < 0.01 ? 1 : Math.round(n * 1000), array, wall: false });
    drawArmies(side(t.against[0]!, struck ? v.after[0] : v.me[0], v.me[1]), side(t.foe ?? w.foe, struck ? v.after[1] : v.foe[0], v.foe[1]), struck);
  };
  const drum = (): void => { const d = div("drumbeat", tr("咚"), "span"); arena.append(d); window.setTimeout(() => d.remove(), 900); arena.classList.remove("shaken"); void arena.offsetWidth; arena.classList.add("shaken"); later(1050, drum); };
  const blow = (from: string, on: string, how: Form, end: "hit" | "block" | "dodge", far?: "arrow" | "spell"): void => blowSeen({ from: from === first ? "me" : from, to: on === first ? "me" : on, how, end, big: end === "hit", name: "", by: "", ...(far ? { far } : {}) });
  /** They go on trading blows that decide nothing, as long as the line is read. */
  const spar = (who: string[], ms: number, k = 0): void => { for (let t = 350, n = k; t < ms - 1500; t += 1750, n++) { const x = who[n % who.length]!, f = ORDER[(n * 2 + k) % 3]!; later(t, () => blow(x, foe, f, n % 2 ? "dodge" : "block")); later(t + 750, () => blow(foe, x, ORDER[(n + k) % 3]!, n % 2 ? "block" : "dodge")); } };
  const turn = (i: number): void => {
    const t = w.turns[i]!, before = i ? w.turns[i - 1]!.against : []; hush(); foe = t.foe ?? w.foe; by = t.blows[0]?.from ?? foe; hour = t.hour ?? hour; for (const x of [...t.against, foe]) if (down.delete(x)) delete left[x]; /* who comes on again has got up */ dreamLight(hour, !i); if (t.war) host(t, false); else draw(t.against); if (t.drum) later(500, drum); marks.forEach((d, k) => { d.classList.toggle("now", k === i); d.classList.toggle("yes", k < i); });
    for (const x of t.against) if (i && !before.includes(x) && before[0] === t.against[0]) joinSeen({ name: tr(man.get(x)!.name), what: "", line: "", side: "me", tone: TONES[t.against.indexOf(x) % 3]! });
    const line = tr(t.tell), ms = readFor(line); say(line); if (t.war) for (let x = 1600; x < ms; x += 1900) later(x, () => host(t, false)); else { if (!t.still) spar(t.against, ms, i); later(ms - 1100, () => draw(t.against, t.way)); } go(ms, () => strike(i));
  };
  const strike = (i: number): void => {
    const t = w.turns[i]!, on = [...t.against, ...(t.comes ? [t.comes.id] : [])]; hush(); if (t.drum) drum(); if (t.war) host(t, true); else draw(t.comes ? on : t.against, t.way);
    if (t.comes) joinSeen({ name: tr(man.get(t.comes.id)!.name), what: "", line: tr(t.comes.line), side: "me", tone: TONES[on.length - 1]! });
    later(t.comes ? 650 : 100, () => { for (const b of t.blows) blow(b.from ?? foe, b.on, t.way, b.end, b.far); });
    if (!t.war) later(t.comes ? 1500 : 1000, () => { Object.assign(left, t.left ?? {}); if (t.down) down.add(t.down); draw(on); });
    const line = tr(t.why), ms = readFor(line); say(line); if (!t.war && !t.down && !t.still && !w.turns[i + 1]?.still && i + 1 < w.turns.length && (w.turns[i + 1]!.foe ?? w.foe) === foe && w.turns[i + 1]!.against[0] === (t.comes?.id ?? t.against[0])) later(1700, () => spar(t.comes ? [t.comes.id] : t.against, ms - 1700, i + 1));
    if (i + 1 < w.turns.length) go(ms, () => turn(i + 1)); else { marks[i]!.classList.add("yes"); step = () => undefined; skip.textContent = tr("看完了"); skip.classList.add("on"); }
  };
  turn(0);
}
