// 觀戰 (data/watch.ts): the stage of a fight (arena.ts) lent to a page of its own, where one only watches: they fight by themselves, and the story runs under it (owner 2026-12-30: 「他們自己打就行，不必玩家控制」).
import { blowSeen, closeArena, drawArena, joinSeen, openArena, type One, type Side } from "./arena.js";
import { gearOfNpc, type Gear } from "./soul.js";
import type { Form } from "../shared/forms.js";
import type { Fighter_, Watch } from "../shared/data/watch.js";
import type { NpcDef } from "../shared/npcs.js";
import { t as tr } from "../shared/i18n.js";

const ORDER: Form[] = ["gang", "kuai", "qiao"], TONES: Side[] = ["me", "x2", "x4"];
let shut: (() => void) | undefined;
export const watching = (): boolean => !!shut;
/** Away with it, wherever it stands (a real fight has come, or the page is left). */
export function closeWatch(): void { shut?.(); }

function gear(f: Fighter_): Gear { const g = gearOfNpc({ id: f.id, name: f.name, desc: "", ids: [], tags: [] } as unknown as NpcDef, f.weapon); return { ...g, plate: f.plate ?? g.plate, head: f.head ?? g.head, boots: true, charm: false }; }
const div = (cls: string, text = "", tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

/** How long a line is left to be read, in ms. */
const readFor = (t: string): number => 1300 + t.length * (/[\u4e00-\u9fff]/.test(t) ? 105 : 40);
/** Watches it through to the end. A tap anywhere brings the next line at once. */
export function watchBout(w: Watch, done: () => void, leave: () => void): void {
  closeWatch(); const arena = document.getElementById("arena")!, home = arena.parentElement!, next = arena.nextSibling;
  const page = div("watch"), top = div("watchtop"), dots = div("dots"), text = div("watchsay"), row = div("watchrow"), out = div("watchout", tr("‹ 醒來"), "button") as HTMLButtonElement; page.setAttribute("role", "dialog"); text.setAttribute("aria-live", "polite");
  const skip = div("watchbtn", tr("跳到最後"), "button") as HTMLButtonElement; row.append(skip);
  top.append(out, dots); page.append(top, arena, text, row); document.body.append(page); document.body.classList.add("watching");
  const timers: number[] = [], later = (ms: number, f: () => void): void => { timers.push(window.setTimeout(f, ms)); }, hush = (): void => { for (const t of timers.splice(0)) window.clearTimeout(t); };
  const man = new Map(w.folk.map((f) => [f.id, f])), left: Record<string, number> = {}, down = new Set<string>(); let first = "";
  shut = () => { shut = undefined; hush(); closeArena(); home.insertBefore(arena, next); page.remove(); document.body.classList.remove("watching"); };
  let step = (): void => undefined; const go = (ms: number, f: () => void): void => { step = f; later(ms, f); };
  out.onclick = (e) => { e.stopPropagation(); closeWatch(); leave(); }; skip.onclick = (e) => { e.stopPropagation(); closeWatch(); done(); }; page.onclick = () => step();
  const say = (t: string, cls = ""): void => { for (const p of text.children) p.classList.add("past"); const p = div(cls, t, "p"); text.append(p); text.scrollTo({ top: text.scrollHeight, behavior: "smooth" }); };
  const marks = w.turns.map(() => { const d = div("dot"); dots.append(d); return d; });
  /** Everybody on the line as they are now; `way`: how he stands, while one is to tell. */
  const draw = (against: string[], way?: Form): void => {
    const lead = against[0]!; if (lead !== first) { first = lead; openArena(); }
    const idOf = (x: string): string => (x === lead ? "me" : x), one = (x: string, side: Side, tone: Side): One => { const f = man.get(x)!; return { id: idOf(x), name: tr(f.name), side, tone, share: left[x] ?? 1, at: side === "foe" ? "me" : w.foe, down: down.has(x), windup: x === w.foe && !!way, gear: gear(f), ...(x === w.foe && way ? { way } : {}), wayWord: "", light: false, ...(f.horse ? { mount: "horse" as const } : {}) }; };
    const l = man.get(lead)!, h = man.get(w.foe)!;
    drawArena({ name: tr(l.name), pic: `p-${l.pic}`, share: left[lead] ?? 1, word: "", down: down.has(lead), ...(against.length > 1 ? { more: against.length - 1 } : {}) }, { name: tr(h.name), pic: `p-${h.pic}`, share: left[w.foe] ?? 1, word: "" }, [...against.map((x, i) => one(x, "me", TONES[i % 3]!)), one(w.foe, "foe", "foe")], w.foe);
  };
  const blow = (from: string, on: string, how: Form, end: "hit" | "block" | "dodge", name = ""): void => blowSeen({ from: from === first ? "me" : from, to: on === first ? "me" : on, how, end, big: end === "hit", name, by: "" });
  /** They go on trading blows that decide nothing, as long as the line is read. */
  const spar = (who: string[], ms: number, k = 0): void => { for (let t = 350, n = k; t < ms - 1500; t += 1750, n++) { const x = who[n % who.length]!, f = ORDER[(n * 2 + k) % 3]!; later(t, () => blow(x, w.foe, f, n % 2 ? "dodge" : "block")); later(t + 750, () => blow(w.foe, x, ORDER[(n + k) % 3]!, n % 2 ? "block" : "dodge")); } };
  const turn = (i: number): void => {
    const t = w.turns[i]!, was = i ? w.turns[i - 1]!.against : []; hush(); draw(t.against); marks.forEach((d, k) => { d.classList.toggle("now", k === i); d.classList.toggle("yes", k < i); });
    for (const x of t.against) if (i && !was.includes(x) && was[0] === t.against[0]) joinSeen({ name: tr(man.get(x)!.name), what: "", line: "", side: "me", tone: TONES[t.against.indexOf(x) % 3]! });
    const line = tr(t.tell), ms = readFor(line); say(line); spar(t.against, ms, i); later(ms - 1100, () => draw(t.against, t.way)); go(ms, () => strike(i));
  };
  const strike = (i: number): void => {
    const t = w.turns[i]!, on = [...t.against, ...(t.comes ? [t.comes.id] : [])]; hush(); draw(t.comes ? on : t.against, t.way);
    if (t.comes) joinSeen({ name: tr(man.get(t.comes.id)!.name), what: "", line: tr(t.comes.line), side: "me", tone: TONES[on.length - 1]! });
    later(t.comes ? 650 : 100, () => { for (const b of t.blows) blow(b.from ?? w.foe, b.on, t.way, b.end); });
    later(t.comes ? 1500 : 1000, () => { Object.assign(left, t.left ?? {}); if (t.down) down.add(t.down); draw(on); });
    const line = tr(t.why), ms = readFor(line); say(line); if (!t.down && i + 1 < w.turns.length) later(1700, () => spar(t.comes ? [t.comes.id] : t.against, ms - 1700, i + 1));
    if (i + 1 < w.turns.length) go(ms, () => turn(i + 1)); else { marks[i]!.classList.add("yes"); step = () => undefined; skip.textContent = tr("看完了"); skip.classList.add("on"); }
  };
  turn(0);
}
