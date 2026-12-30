// 觀戰 (data/watch.ts): the stage of a fight (arena.ts) lent to a page of its own, where one only watches, and says what is coming before it comes.
import { blowSeen, closeArena, drawArena, joinSeen, openArena, type One, type Side } from "./arena.js";
import { gearOfNpc, type Gear } from "./soul.js";
import { FORM_NAME, type Form } from "../shared/forms.js";
import type { Fighter_, Watch } from "../shared/data/watch.js";
import type { NpcDef } from "../shared/npcs.js";
import { t as tr } from "../shared/i18n.js";
import { waySign } from "./ways.js";

const ORDER: Form[] = ["gang", "kuai", "qiao"], TONES: Side[] = ["me", "x2", "x4"];
let shut: (() => void) | undefined;
export const watching = (): boolean => !!shut;
/** Away with it, wherever it stands (a real fight has come, or the page is left). */
export function closeWatch(): void { shut?.(); }

function gear(f: Fighter_): Gear { const g = gearOfNpc({ id: f.id, name: f.name, desc: "", ids: [], tags: [] } as unknown as NpcDef, f.weapon); return { ...g, plate: f.plate ?? g.plate, head: f.head ?? g.head, boots: true, charm: false }; }
const div = (cls: string, text = "", tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

/** Watches it through: `done` gets what one said each time. */
export function watchBout(w: Watch, done: (said: Form[]) => void, leave: () => void): void {
  closeWatch(); const arena = document.getElementById("arena")!, home = arena.parentElement!, next = arena.nextSibling;
  const page = div("watch"), top = div("watchtop"), dots = div("dots"), text = div("watchsay"), row = div("watchrow"), out = div("watchout", tr("‹ 醒來"), "button") as HTMLButtonElement; page.setAttribute("role", "dialog");
  top.append(out, dots); page.append(top, arena, text, row); document.body.append(page); document.body.classList.add("watching");
  const said: Form[] = [], timers: number[] = [], later = (ms: number, f: () => void): void => { timers.push(window.setTimeout(f, ms)); }, hush = (): void => { for (const t of timers.splice(0)) window.clearTimeout(t); };
  const man = new Map(w.folk.map((f) => [f.id, f])), left: Record<string, number> = {}, down = new Set<string>(); let first = "";
  shut = () => { shut = undefined; hush(); closeArena(); home.insertBefore(arena, next); page.remove(); document.body.classList.remove("watching"); };
  out.onclick = () => { closeWatch(); leave(); };
  const marks = w.turns.map(() => { const d = div("dot"); dots.append(d); return d; });
  /** Everybody on the line as they are now; `way`: how he stands, while one is to tell. */
  const draw = (against: string[], way?: Form): void => {
    const lead = against[0]!; if (lead !== first) { first = lead; openArena(); }
    const idOf = (x: string): string => (x === lead ? "me" : x), one = (x: string, side: Side, tone: Side): One => { const f = man.get(x)!; return { id: idOf(x), name: tr(f.name), side, tone, share: left[x] ?? 1, at: side === "foe" ? "me" : w.foe, down: down.has(x), windup: x === w.foe && !!way, gear: gear(f), ...(x === w.foe && way ? { way } : {}), wayWord: "", light: false, ...(f.horse ? { mount: "horse" as const } : {}) }; };
    const l = man.get(lead)!, h = man.get(w.foe)!;
    drawArena({ name: tr(l.name), pic: `p-${l.pic}`, share: left[lead] ?? 1, word: "", down: down.has(lead), ...(against.length > 1 ? { more: against.length - 1 } : {}) }, { name: tr(h.name), pic: `p-${h.pic}`, share: left[w.foe] ?? 1, word: "" }, [...against.map((x, i) => one(x, "me", TONES[i % 3]!)), one(w.foe, "foe", "foe")], w.foe);
  };
  const blow = (from: string, on: string, how: Form, end: "hit" | "block" | "dodge", name = ""): void => blowSeen({ from: from === first ? "me" : from, to: on === first ? "me" : on, how, end, big: end === "hit", name, by: "" });
  const turn = (i: number): void => {
    const t = w.turns[i]!; hush(); const was = i ? w.turns[i - 1]!.against : []; draw(t.against); marks.forEach((d, k) => d.classList.toggle("now", k === i));
    for (const x of t.against) if (i && !was.includes(x) && was.length && x !== t.against[0]) joinSeen({ name: tr(man.get(x)!.name), what: "", line: "", side: "me", tone: TONES[t.against.indexOf(x) % 3]! });
    // a few passes first, that say nothing; then he gathers himself
    later(450, () => { blow(t.against[t.against.length - 1]!, w.foe, ORDER[i % 3]!, "block"); blow(w.foe, t.against[0]!, ORDER[(i + 1) % 3]!, "dodge"); }); later(2300, () => draw(t.against, t.way));
    text.replaceChildren(div("tell", tr(t.tell), "p"), div("ask", tr("下一招，他要怎麼打？"), "p")); text.scrollTop = 0;
    row.replaceChildren(...ORDER.map((f) => { const b = div("watchbtn", "", "button") as HTMLButtonElement; b.type = "button"; b.append(waySign(f), div("", tr(FORM_NAME[f]), "span")); b.onclick = () => answer(i, f); return b; }));
  };
  const answer = (i: number, f: Form): void => {
    const t = w.turns[i]!, right = f === t.way; hush(); said.push(f); marks[i]!.classList.add(right ? "yes" : "no"); draw(t.against, t.way);
    const on = [...t.against, ...(t.comes ? [t.comes.id] : [])];
    if (t.comes) { draw(on); joinSeen({ name: tr(man.get(t.comes.id)!.name), what: "", line: tr(t.comes.line), side: "me", tone: TONES[on.length - 1]! }); }
    later(t.comes ? 650 : 150, () => { for (const b of t.blows) blow(b.from ?? w.foe, b.on, t.way, b.end, tr(FORM_NAME[t.way])); });
    later(t.comes ? 1500 : 1000, () => { Object.assign(left, t.left ?? {}); if (t.down) down.add(t.down); draw(on); });
    const say = div("verdict" + (right ? " yes" : ""), "", "p"); say.append(waySign(t.way), div("", right ? tr("看準了，是{0}。", tr(FORM_NAME[t.way])) : tr("是{0}，不是{1}。", tr(FORM_NAME[t.way]), tr(FORM_NAME[f])), "span"));
    text.replaceChildren(say, div("why", tr(t.why), "p"), ...(t.comes ? [div("why", tr("「{0}」", tr(t.comes.line)), "p")] : [])); text.scrollTop = 0;
    const on2 = div("watchbtn on", i + 1 < w.turns.length ? tr("接著看") : tr("看完了"), "button") as HTMLButtonElement; on2.type = "button"; on2.onclick = () => { if (i + 1 < w.turns.length) turn(i + 1); else { closeWatch(); done(said); } }; row.replaceChildren(on2);
  };
  turn(0);
}
