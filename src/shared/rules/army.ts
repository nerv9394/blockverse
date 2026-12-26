// 兵馬 (owner 2026-12-13: with a post, raise and lead troops; sieges from 三國 / 水滸). Troops are a number, with 士氣
// (morale) and 糧草 (any item with `grain`, carried, burnt in battle). People who raise troops have `NpcDef.recruit`;
// how many you may lead comes from your posts (`DegreeDef.troops`) or the recruiter's own `cap`. A quest goal `siege`
// is fought from its room with `siege` (攻): each heartbeat both sides lose men by the other's strength (yours grows
// with 兵法, any skill with `command`), morale falls when you lose more than you kill, and without grain; below
// ROUT_MORALE the troops break. Leaving the room or `retreat` (撤兵) ends it; the defenders stay as they were. A `hold`
// goal is a defence in `waves`, with `wall` on your side; giving it up or breaking starts the waves over.
import { C } from "../content.js";
import { artLevel, useArt } from "../skills.js";
import { actives } from "../quests.js";
import { aloof, formatMoney } from "../martial.js";
import type { Action, Game, Player, Result } from "../game.js";
import { ARRAYS, ARRAY_EDGE, ARRAY_NAME, DISORDER, DRILLED, ROUND_CALM, ROUND_HEART, arrayAgainst, arrayClash, arrayTold, isArray_, type Array_ } from "../array.js";
import { t as tr } from "../i18n.js";

/** Men lost per heartbeat for every hundred points of the other side's strength. */
export const BATTLE_RATE = 4;
/** Troops break below this morale. */
export const ROUT_MORALE = 30;
/** Every this many heartbeats of battle the troops eat; one 擔 of grain feeds GRAIN_MEN men. */
export const GRAIN_TICKS = 6;
export const GRAIN_MEN = 250;
/** A third of the men are lost in a rout. */
export const ROUT_LOSS = 3;

/** Most men p may lead with this recruiter. */
export function troopCap(p: Player, cap?: number): number {
  if (cap) return cap;
  const m = p.martial!;
  return Math.max(0, ...Object.values(m.degrees ?? {}).map((id) => C.degrees.get(id)?.troops ?? 0));
}

/** The 兵法 level that counts. */
export function commandLevel(p: Player): number {
  const m = p.martial!;
  return Math.max(0, ...C.skills.filter((s) => !!s.command).map((s) => artLevel(m, s.id)));
}

export function armyRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  if (a.type === "recruit") {
    const n = g.findNpc(p, a.target);
    const r = n?.def.recruit;
    if (!n || !r) return { ok: false, message: tr("這裡沒有人替你募兵。") };
    if (aloof(m)) return { ok: false, message: tr("你已是修道之人，不再過問凡間的兵戈之事。") };
    if (r.needQuest && !m.quests?.done[r.needQuest]) return { ok: false, message: `${n.def.name}${r.refuse ?? tr("搖搖頭：「你還不是自己人。」")}` };
    const cap = troopCap(p, r.cap);
    if (!cap) return { ok: false, message: tr("{0}說：「沒有官職，私自募兵可是要殺頭的！」", n.def.name) };
    const have = m.army?.men ?? 0;
    const want = Math.min(Math.max(1, Math.floor(a.count ?? cap - have)), cap - have);
    if (want <= 0) return { ok: false, message: tr("你最多只能帶 {0} 人，已經帶滿了。", cap) };
    const afford = r.price ? Math.min(want, Math.floor(m.money / r.price)) : want;
    if (afford <= 0) return { ok: false, message: tr("募一個兵要{0}，你的錢不夠。", formatMoney(r.price)) };
    m.money -= afford * r.price;
    m.army = { men: have + afford, morale: m.army?.morale ?? 100 };
    g.room(p, tr("{0}在{1}那裡點起了一隊人馬。", p.name, n.def.name));
    return { ok: true, message: tr("{0}\n你募了 {1} 名兵丁（花了{2}），現在帶著 {3} 人。", r.text ?? "", afford, formatMoney(afford * r.price), m.army.men).trim() };
  }
  if (a.type === "dismiss") {
    if (!m.army?.men) return { ok: false, message: tr("你手下沒有兵。") };
    if (m.battle) return { ok: false, message: tr("正在打仗，怎能散兵？") };
    const n = m.army.men;
    delete m.army;
    return { ok: true, message: tr("你把 {0} 名兵丁都遣散回家了。", n) };
  }
  if (a.type === "siege") {
    if (m.battle) return { ok: false, message: tr("已經在攻打了。") };
    if (!m.army?.men) return { ok: false, message: tr("你手下沒有兵，拿什麼去打？") };
    const here = g.world.placeAt(p.x, p.y)?.room;
    const act = actives(m.quests).find((x) => { const q = C.quests.get(x.id); return !!q && "siege" in q.goal && q.goal.siege.room === here && !x.progress; });
    if (!act) return { ok: false, message: tr("這裡沒有要攻打或守住的地方。") };
    const q = C.quests.get(act.id)!;
    if (!("siege" in q.goal)) return undefined;
    const s = q.goal.siege;
    act.foe ??= s.men; act.arr ??= { f: pickArray(g), left: ARRAY_KEPT, next: pickArray(g) }; m.army.kept = 0;
    m.battle = act.id;
    if (s.hold) {
      g.room(p, tr("{0}帶著{1}名兵丁守住了{2}！", p.name, m.army.men, s.name));
      return { ok: true, message: tr("你帶兵佈防，死守{0}！（敵軍第 {1} 波約 {2} 人，共 {3} 波；你帶著 {4} 人，士氣 {5}）", s.name, act.wave ?? 1, act.foe, s.waves ?? 1, m.army.men, m.army.morale) };
    }
    g.room(p, tr("{0}一聲令下，{1}名兵丁吶喊著殺向{2}！", p.name, m.army.men, s.name));
    return { ok: true, message: tr("你揮旗下令，攻打{0}！（守軍約 {1} 人；你帶著 {2} 人，士氣 {3}）", s.name, act.foe, m.army.men, m.army.morale) };
  }
  if (a.type === "array") {
    if (!isArray_(a.form)) return { ok: false, message: tr("陣形有四種：錐形破方陣，雁行破錐形，方陣破雁行，圓陣守得住。例如 變陣 雁行") };
    if (!m.army?.men) return { ok: false, message: tr("你手下沒有兵。") };
    if ((m.army.form ?? "fang") === a.form) return { ok: false, message: tr("隊伍正是這樣排著。") };
    const quick = !m.battle || commandLevel(p) >= DRILLED; m.army.form = a.form; m.army.kept = 0; if (quick) delete m.army.turn; else m.army.turn = true;
    return { ok: true, message: (a.form === "zhui" ? tr("你令旗向前一指，精兵頂在最前，隊伍收成一個尖錐。") : a.form === "yan" ? tr("你令旗左右一分，兩翼往前張開，像一行大雁。") : a.form === "fang" ? tr("你令旗一頓，盾牌靠著盾牌，排成一個方陣。") : tr("你令旗畫了個圈，隊伍首尾相接，矛頭朝外。")) + (quick ? "" : tr("（變陣時陣腳有些亂。兵法到 {0} 級就不亂了）", DRILLED)) };
  }
  if (a.type === "retreat") {
    if (!m.battle) return { ok: false, message: tr("你沒有在打仗。") };
    giveUpHold(m);
    delete m.battle;
    return { ok: true, message: tr("你鳴金收兵，帶著 {0} 名兵丁退了下來。", m.army?.men ?? 0) };
  }
  return undefined;
}

/** Leaving a defence lets the place fall: the waves start over next time. */
function giveUpHold(m: NonNullable<Player["martial"]>): void {
  const act = actives(m.quests).find((x) => x.id === m.battle);
  const q = act ? C.quests.get(act.id) : undefined;
  if (act && q && "siege" in q.goal && q.goal.siege.hold) { delete act.foe; delete act.wave; }
}

/** How many heartbeats at least the other side keeps its 陣形. */
const ARRAY_KEPT = 5;
const pickArray = (g: Game, not?: Array_): Array_ => { const all = ARRAYS.filter((x) => x !== "yuan" && x !== not); return all[Math.floor(g.rand() * all.length)]!; };

/** One heartbeat of a battle (and morale coming back when there is none). */
export function armyTick(g: Game, p: Player): void {
  const m = p.martial!;
  const army = m.army;
  if (!army) { delete m.battle; return; }
  if (!m.battle) { if (army.morale < 100) army.morale = Math.min(100, army.morale + 1); return; }
  const act = actives(m.quests).find((x) => x.id === m.battle);
  const q = act ? C.quests.get(act.id) : undefined;
  if (!act || !q || !("siege" in q.goal) || g.world.placeAt(p.x, p.y)?.room !== q.goal.siege.room) {
    giveUpHold(m);
    delete m.battle;
    g.emit({ to: p.id, text: tr("你離開了戰場，兵馬也跟著退了下來。") });
    return;
  }
  const s = q.goal.siege;
  const lv = commandLevel(p);
  const mine = army.men * army.morale / 100 * (1 + lv / 100) * (s.hold ? s.wall ?? 1 : 1);
  const theirs = (act.foe ?? s.men) * (s.hold ? 1 : s.wall ?? 1);
  // 陣形: who has the better of it, and the other side forming up anew (one who keeps to one way against a clever general is met by what beats it)
  const own = army.form ?? "fang", arr = (act.arr ??= { f: pickArray(g), left: ARRAY_KEPT, next: pickArray(g) }), edge = arrayClash(own, arr.f), calm = own === "yuan" ? ROUND_CALM : 1;
  const lose = Math.max(1, Math.round(theirs * BATTLE_RATE / 100 * (0.8 + 0.4 * g.rand()) * calm * (edge < 0 ? 1 + ARRAY_EDGE : 1)));
  const kill = Math.max(1, Math.round(mine * BATTLE_RATE / 100 * (0.8 + 0.4 * g.rand()) * calm * (edge > 0 ? 1 + ARRAY_EDGE : 1) * (army.turn ? DISORDER : 1)));
  delete army.turn; army.kept = (army.kept ?? 0) + 1;
  army.men = Math.max(0, army.men - lose);
  act.foe = Math.max(0, (act.foe ?? s.men) - kill);
  if (own === "yuan") army.morale = Math.min(100, army.morale + ROUND_HEART); else if (lose > kill) army.morale = Math.max(0, army.morale - 3);
  // the troops eat
  act.fed = (act.fed ?? 0) + 1;
  if (act.fed >= GRAIN_TICKS) {
    act.fed = 0;
    const need = Math.ceil(army.men / GRAIN_MEN);
    const grain = Object.keys(p.inventory).find((id) => C.items.get(id)?.grain && p.inventory[id] > 0);
    const have = grain ? p.inventory[grain] : 0;
    if (grain) { p.inventory[grain] -= Math.min(have, need); if (p.inventory[grain] <= 0) delete p.inventory[grain]; }
    if (have < need) { army.morale = Math.max(0, army.morale - 10); g.emit({ to: p.id, text: tr("軍中斷了糧，兵丁們餓著肚子，士氣低落。") }); }
  }
  for (const sk of C.skills.filter((x) => !!x.command && (m.skills[x.id]?.lv ?? 0) > 0)) for (const note of useArt(m, sk.id, 1, p.character)) g.emit({ to: p.id, text: note });
  if (act.foe <= 0 && (act.wave ?? 1) < (s.waves ?? 1)) {
    // 守城: the next wave comes on; holding heartens the men
    act.wave = (act.wave ?? 1) + 1;
    act.foe = s.men;
    army.morale = Math.min(100, army.morale + 10);
    g.emit({ to: p.id, text: tr("打退了一波！可是敵軍又湧上來了——第 {0} 波（共 {1} 波），約 {2} 人。", act.wave, s.waves ?? 1, act.foe) });
    return;
  }
  if (act.foe <= 0) {
    delete m.battle;
    act.progress = 1;
    if (s.moveTo) { const to = g.world.places.findRoom(s.moveTo); if (to) { p.x = to.x; p.y = to.y; } }
    g.emit({ to: p.id, text: `${s.text}\n${s.hold ? tr("（任務「{0}」：守住了！剩下 {1} 名兵丁。可以回去交差了）", q.name, army.men) : tr("（任務「{0}」：攻下來了！剩下 {1} 名兵丁。可以回去交差了）", q.name, army.men)}` });
    return;
  }
  if (army.men <= 0 || army.morale < ROUT_MORALE) {
    delete m.battle;
    army.men = Math.floor(army.men * (ROUT_LOSS - 1) / ROUT_LOSS);
    if (!army.men) delete m.army;
    // a lost defence starts over from the first wave next time; an attack leaves the defenders as they were
    if (s.hold) { delete act.foe; delete act.wave; }
    g.emit({ to: p.id, text: s.hold ? tr("兵敗如山倒！你的人馬潰散了，只收攏回 {0} 人，{1}失守了。", army.men, s.name)
      : tr("兵敗如山倒！你的人馬潰散了，只收攏回 {0} 人。{1}還剩約 {2} 名守軍。", army.men, s.name, act.foe) });
    return;
  }
  const how = edge > 0 ? tr("你的{0}剋住了敵軍的{1}！", tr(ARRAY_NAME[own]), tr(ARRAY_NAME[arr.f])) : edge < 0 ? tr("你的{0}被敵軍的{1}剋住了。", tr(ARRAY_NAME[own]), tr(ARRAY_NAME[arr.f])) : "";
  g.emit({ to: p.id, text: how + tr("兩軍廝殺：你折了 {0} 人，殺傷敵軍 {1} 人。（你 {2} 人，士氣 {3}；{4}約 {5} 人）", lose, kill, army.men, army.morale, s.hold ? tr("敵軍") : tr("守軍"), act.foe) });
  if (--arr.left <= 0) { arr.f = arr.next; arr.left = ARRAY_KEPT + Math.floor(g.rand() * 3); arr.next = (army.kept ?? 0) >= 4 && g.rand() < 0.45 && arrayAgainst(own) !== arr.f && own !== "yuan" ? arrayAgainst(own) : pickArray(g, arr.f); g.emit({ to: p.id, text: arrayTold(arr.f) }); }
  else if (arr.left === 1 && lv >= DRILLED) g.emit({ to: p.id, text: tr("◇ 你看見敵陣後隊的旗先動了：下一陣是{0}。", tr(ARRAY_NAME[arr.next])) });
}
