// 同行 (owner 2026-12-16: 名、利、權, three ways to bring a strong NPC along to fight for you, each dearer than training
// yourself): an NPC with `NpcDef.ally` walks beside you (`NpcState.ally`, `Martial.ally`) and joins your fights.
//   名 (fame): a 俠客 comes for a day of play if your 正邪 is high enough, and it costs that much of it (a debt of honour);
//   turn 邪 and he leaves.
//   利 (money): a 邪 hand fights for a great sum paid at once, then asks again every hour of play, and stays as long as it is paid.
//   權 (power): one holding an office calls its men; using them for your own fights adds `taint` (the 御史 may hear).
// He can be struck down (owner 2026-12-27: 「代打可能要考慮到會唔會被殺」): badly hurt he steps out of the fight by himself and comes in again when he is well enough, a 俠客 later than a
// hired hand, men under orders not at all; one can call him back at any time. Struck down he does not die, but is carried off and long away, and it costs his employer.
// Whatever it kills counts for your errands, but the experience is its own: you learn nothing from a fight it wins.
import { C } from "../content.js";
import { formatMoney, holdsDegree } from "../martial.js";
import { mateFell } from "./beasts.js";
import type { Action, Game, NpcState, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";

/** Heartbeats a companion stays unless its record says otherwise: a whole day of play (owner 2026-12-16: 跟耐啲，一日). */
export const ALLY_TICKS = 43_200;
/** A hired hand (利) asks for its `fee` again every this many heartbeats: an hour of play (owner 2026-12-16: 每小時問你收錢). */
export const FEE_TICKS = 1_800;

/** He steps back at this share of his 氣, and is ready again at the other. */
const YIELD = { beast: 0.25, fame: 0.25, money: 0.4, power: 0 }, READY = 0.65;
/** How many times as long he is away as one who was simply beaten. */
export const ALLY_HEALS = 4;
/** What it costs the one he fought for. */
const DEBT = { virtue: 30, share: 0.5 };

function here(g: Game, p: Player, name: string): NpcState | undefined {
  const want = name.trim();
  return g.npcsAt(p.x, p.y).find((n) => n.def.name === want || n.def.ids?.includes(want.toLowerCase()) || n.def.name.includes(want))?.s;
}

export function allyRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type === "unhire") {
    const m = p.martial!;
    if (!m.ally) return { ok: false, message: tr("沒有人跟著你。") };
    if (m.ally.mate) { const n = C.npcs.get(m.ally.npc)!.name; part(g, p); return { ok: true, message: tr("你拍拍{0}，牠自己找地方歇著去了。", n) }; }
    part(g, p, "你拱手道別，{0}點點頭，轉身走了。");
    return { ok: true };
  }
  if (a.type === "allyfight") {
    const m = p.martial!, s = m.ally && g.npcs.get(m.ally.npc), def = s && C.npcs.get(s.id);
    if (!m.ally || !s || !def) return { ok: false, message: tr("沒有人跟著你。") };
    if (a.how === "back" && m.ally.mate) { stepOut(g, p, s, "told"); return { ok: true, message: tr("你打個呼哨，{0}一轉身，跑回你腳邊。", def.name) }; }
    if (a.how === "back") { stepOut(g, p, s, "told"); return { ok: true, message: tr("你喝道：「退下，讓我來！」{0}應聲收手，退到你身後。", def.name) }; }
    if (m.ally.out === "hurt" && s.m && s.m.qi.cur < s.m.qi.max * YIELD[def.ally!.way]) return { ok: false, message: tr("{0}按著傷口搖搖頭，現在還動不了手。", def.name) };
    if (m.ally.mate) { delete m.ally.out; return { ok: true, message: tr("你往前一指，{0}豎起了毛。", def.name) }; }
    delete m.ally.out; return { ok: true, message: tr("{0}點點頭，又握緊了手裡的兵器。", def.name) };
  }
  if (a.type !== "hire") return undefined;
  const m = p.martial!;
  const s = here(g, p, a.target);
  const def = s && C.npcs.get(s.id);
  if (!s || !def) return { ok: false, message: tr("這裡沒有這個人。") };
  const al = def.ally;
  if (!al || al.way === "beast") return { ok: false, message: tr("{0}搖搖頭：「我不跟人同行。」", def.name) };
  if (m.ally) return { ok: false, message: tr("已經有人跟著你了，先請他回去吧。") };
  if (s.ally) return { ok: false, message: tr("{0}已經跟著別人了。", def.name) };
  if (s.m?.fight || m.fight) return { ok: false, message: tr("正在打鬥，這時候說什麼都沒用。") };
  if (al.way === "fame") {
    const need = al.virtue ?? 100;
    if ((m.virtue ?? 0) < need) return { ok: false, message: tr("{0}打量了你一眼：「江湖上沒聽過閣下的名號。等你做了些俠義之事再說吧。」", def.name) };
    m.virtue = (m.virtue ?? 0) - need;
    g.emit({ to: p.id, text: tr("（這份人情，記在你的俠名上了。正邪 −{0}）", need) });
  } else if (al.way === "money") {
    const price = al.price ?? 10_000;
    if (m.money < price) return { ok: false, message: tr("{0}冷笑：「沒有 {1}，休想請得動我。」", def.name, formatMoney(price)) };
    m.money -= price;
  } else {
    const deg = al.degree && C.degrees.get(al.degree);
    if (!deg || !holdsDegree(m, deg.id)) return { ok: false, message: tr("{0}道：「小的只聽{1}以上的差遣。」", def.name, deg ? deg.name : tr("官府")) };
    m.taint = (m.taint ?? 0) + 1;
    g.emit({ to: p.id, text: tr("（公器私用，難免落人口實。）") });
  }
  m.ally = { npc: s.id, left: al.ticks ?? ALLY_TICKS, ...(al.way === "money" ? { paid: FEE_TICKS } : {}) };
  s.ally = p.id;
  g.room(p, tr("{0}和{1}結伴同行。", def.name, p.name));
  const word = al.way === "fame" ? tr("{0}抱拳道：「久仰大名！這一路，我陪你走。」", def.name)
    : al.way === "money" ? tr("{0}把錢揣進懷裡：「有錢好辦事。要打誰，你說一聲。」", def.name)
    : tr("{0}躬身道：「謹遵差遣！」", def.name);
  const risk = al.way === "power" ? tr("他只聽命令，受了傷也不會自己退。") : tr("傷重了他會自己退下，養好些再上。"), pay = al.way === "money" ? tr("每過一陣子他會再向你要 {0}，付不出他就走。", formatMoney(al.fee ?? Math.ceil((al.price ?? 10_000) / 3))) : "";
  return { ok: true, message: tr("{0}\n（{1}會跟著你，你打鬥時出手相助；他打倒的對頭算你的任務，經驗卻是他的。{2}{3}打 散夥 讓他回去。）", word, def.name, pay, risk) };
}

/** Out of the fight and behind his employer; whoever was at him turns on the employer, if he fights at all. */
function stepOut(g: Game, p: Player, s: NpcState, why: "hurt" | "told"): void {
  const m = p.martial!, foe = s.m?.fight && g.fighter(s.m.fight.target); m.ally!.out = why; if (s.m) delete s.m.fight;
  for (const f of [foe, m.fight && g.fighter(m.fight.target)]) if (f && f.m.fight?.target === s.id) { if (m.fight) f.m.fight = { target: p.id, kill: f.m.fight.kill }; else delete f.m.fight; }
}
/** He was struck down at your side: carried off to be healed, and on your account. */
export function allyFell(g: Game, npc: string, player: string): void {
  const s = g.npcs.get(npc), p = g.players.get(player), m = p?.martial, def = C.npcs.get(npc); if (s) delete s.ally; if (!p || !m || m.ally?.npc !== npc || !def) return; const mate = m.ally.mate; delete m.ally; if (mate) { mateFell(g, p, mate); return; }
  const al = def.ally!; let cost = "";
  if (al.way === "fame") { m.virtue = (m.virtue ?? 0) - DEBT.virtue; cost = tr("江湖上都說，他是替你擋的這一刀。（正邪 −{0}）", DEBT.virtue); }
  else if (al.way === "money") { const pay = Math.min(m.money, Math.ceil((al.fee ?? (al.price ?? 10_000) / 3) * DEBT.share)); m.money -= pay; cost = tr("你給他留下 {0} 的湯藥錢。", formatMoney(pay)); }
  else { m.taint = (m.taint ?? 0) + 1; cost = tr("官差為你的私事倒下，衙門裡少不了閒話。"); }
  g.emit({ to: p.id, text: tr("{0}傷得很重，被人抬走了，要養上好一陣子才能再見到他。{1}", def.name, cost) });
}

/** The companion goes home. */
export function part(g: Game, p: Player, line?: string): void {
  const m = p.martial!;
  const s = m.ally && g.npcs.get(m.ally.npc);
  delete m.ally;
  if (!s) return;
  const def = C.npcs.get(s.id);
  delete s.ally;
  if (s.m) delete s.m.fight;
  if (line && def) g.emit({ to: p.id, text: tr(line, def.name) });
  const home = def && g.homeOf(def);
  if (home && !s.dead) { s.x = home.x; s.y = home.y; }
}

/** A heartbeat beside the player: keep up, join the fight, and leave when the time is up. */
export function allyTick(g: Game, p: Player): void {
  const m = p.martial!;
  const s = g.npcs.get(m.ally!.npc);
  const def = s && C.npcs.get(s.id);
  if (!s || !def || s.dead || s.ally !== p.id) { delete m.ally; if (s?.ally === p.id) delete s.ally; return; }
  if (def.ally?.way === "fame" && (m.virtue ?? 0) < 0) { part(g, p, "{0}皺眉道：「道不同，不相為謀。」說完拂袖而去。"); return; }
  // a 俠客 (or an officer's men) keeps company for the day it promised and then goes; a hired hand stays while it is paid
  if (!m.ally!.mate && m.ally!.paid === undefined && --m.ally!.left <= 0) { part(g, p, "{0}拱手道：「送君千里，終須一別。我該走了。」"); return; }
  // a hired hand wants paying again every hour; no money, no more fighting
  if (m.ally!.paid !== undefined && --m.ally!.paid <= 0) {
    const fee = def.ally?.fee ?? Math.ceil((def.ally?.price ?? 10_000) / 3);
    if (m.money < fee) { part(g, p, "{0}伸出手來，見你掏不出錢，冷笑一聲：「沒錢還想使喚人？告辭！」"); return; }
    m.money -= fee;
    m.ally!.paid = FEE_TICKS;
    g.emit({ to: p.id, text: tr("{0}伸出手來：「又一個時辰了，該結賬了。」你付了 {1}。", def.name, formatMoney(fee)) });
  }
  const sm = s.m;
  if (!sm || sm.faint) return;
  const low = YIELD[def.ally!.way];
  if (sm.fight && low && sm.qi.cur < sm.qi.max * low) { stepOut(g, p, s, "hurt"); g.emit({ at: [p.x, p.y], text: tr("{0}傷得不輕，虛晃一招，退出了戰圈。", def.name) }); }
  if (m.ally!.out === "hurt" && !sm.fight && sm.qi.cur >= sm.qi.max * READY) { delete m.ally!.out; if (m.fight) g.emit({ to: p.id, text: tr("{0}緩過氣來，又站到了你身邊。", def.name) }); }
  if (m.ally!.out === "told" && !m.fight) delete m.ally!.out; // told only for the one fight
  if (!sm.fight && (s.x !== p.x || s.y !== p.y)) { s.x = p.x; s.y = p.y; }
  if (!m.ally!.out && m.fight && !sm.fight && s.x === p.x && s.y === p.y && g.fighter(m.fight.target)) {
    sm.fight = { target: m.fight.target, kill: m.fight.kill };
    const foe = g.fighter(m.fight.target)!;
    g.fightText(g.fighter(s.id)!, foe, m.ally!.mate ? tr("$N低吼一聲，搶到前面，向$n撲去！") : tr("$N喝道：「看招！」搶上前來助陣，向$n攻去！"));
  }
}
