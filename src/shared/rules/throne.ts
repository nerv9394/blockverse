// 帝位 (owner 2026-12-16): three ways onto the throne and what each costs.
//   禪讓 (`shan`, a quest): the rightful way, for the cleanest 清官 at the end of the 包公 road. Peace, unless taxes anger the people.
//   謀反 (`cuan`, a quest): taken by force. Every day the realm sends an army against you, each stronger than the last.
//   收買 (`mai`, `buythrone` at the 太監總管): the court bought with silver; every day it must be bought again, dearer each day,
//   and when the silver runs out the people rise.
// On the throne: `tax` sets the rate (每日歲入 = rate × TAX_UNIT into the bank); above TAX_SAFE the people grow restless each
// day, and at UNREST_REVOLT they rise too. A rising is a 討伐大將 (an NPC record with `NpcDef.punisher`) sent at you, stronger
// with every wave. Die on the throne and you lose it; `abdicate` (退位) gives it up.
import { C } from "../content.js";
import { formatMoney } from "../martial.js";
import type { Action, Game, Player, Result } from "../game.js";
import { npcMartial } from "../game.js";
import { t as tr } from "../i18n.js";

export const TAX_UNIT = 2_000;
export const TAX_SAFE = 20;
export const TAX_MAX = 60;
export const UNREST_REVOLT = 100;
/** 收買: the court's price at the start, and each day's upkeep before it grows (a quarter more a day). */
export const BUY_PRICE = 2_000_000;
export const BUY_UPKEEP = 50_000;
/** Each wave of 討伐 comes this much stronger than the last (skills and 氣). */
export const WAVE_GROWTH = 0.3;

function crown(m: NonNullable<Player["martial"]>, how: "shan" | "cuan" | "mai"): void {
  const d = C.degrees.list().find((x) => x.track === "帝位");
  if (d) (m.degrees ??= {})[d.track] = d.id;
  m.throne = { how, days: 0, tax: 10, unrest: how === "cuan" ? UNREST_REVOLT : 0, wave: 0 };
}

/** A quest reward `throne`. */
export function takeThrone(m: NonNullable<Player["martial"]>, how: "shan" | "cuan"): void { crown(m, how); }

/** Off the throne (abdication or death). */
export function loseThrone(m: NonNullable<Player["martial"]>): void {
  const d = C.degrees.list().find((x) => x.track === "帝位");
  if (d && m.degrees) delete m.degrees[d.track];
  delete m.throne;
}

export function throneRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  if (a.type === "buythrone") {
    if (m.throne) return { ok: false, message: tr("你已經坐在龍椅上了。") };
    const eunuch = g.npcsAt(p.x, p.y).find((n) => n.def.sellsThrone);
    if (!eunuch) return { ok: false, message: tr("這裡沒有人能替你打點宮中。") };
    if (!m.degrees || !Object.values(m.degrees).some((id) => (C.degrees.get(id)?.track === "官職"))) return { ok: false, message: tr("{0}尖著嗓子笑：「白身也想坐龍椅？先弄個一官半職再來。」", eunuch.def.name) };
    const have = m.money + m.bank;
    if (have < BUY_PRICE) return { ok: false, message: tr("{0}伸出兩根手指：「滿朝文武，少說也要這個數：{1}。」", eunuch.def.name, formatMoney(BUY_PRICE)) };
    const fromPurse = Math.min(m.money, BUY_PRICE);
    m.money -= fromPurse; m.bank -= BUY_PRICE - fromPurse;
    crown(m, "mai");
    g.emit({ at: [p.x, p.y], text: tr("一夜之間，滿朝文武都改了口，三呼萬歲。{0}登上了龍椅。", p.name) });
    return { ok: true, message: tr("你花了 {0}，買通了滿朝文武。從今天起你是皇帝了。只是人心是買來的，每天都要再買一次，而且一天比一天貴。（稅率：tax <數>，退位：abdicate）", formatMoney(BUY_PRICE)) };
  }
  if (a.type === "tax") {
    if (!m.throne) return { ok: false, message: tr("你又不是皇帝，收什麼稅？") };
    const rate = Math.max(0, Math.min(TAX_MAX, Math.floor(a.rate)));
    m.throne.tax = rate;
    return { ok: true, message: rate > TAX_SAFE ? tr("聖旨下：天下賦稅改為十抽 {0} 分。百姓怨聲載道。", (rate / 10).toFixed(1)) : tr("聖旨下：天下賦稅改為十抽 {0} 分。", (rate / 10).toFixed(1)) };
  }
  if (a.type === "abdicate") {
    if (!m.throne) return { ok: false, message: tr("你不是皇帝。") };
    loseThrone(m);
    g.emit({ at: [p.x, p.y], text: tr("{0}脫下龍袍，走下了龍椅。", p.name) });
    return { ok: true, message: tr("你下詔退位，脫下龍袍，從此又是江湖中人。") };
  }
  return undefined;
}

/** A new day on the throne: taxes in, the court's price out, the people's mood, and the armies. */
export function throneDay(g: Game, p: Player): void {
  const m = p.martial!, t = m.throne!;
  t.days++;
  const income = t.tax * TAX_UNIT;
  m.bank += income;
  const lines = [tr("（登基第 {0} 天。歲入 {1} 存進了錢莊。）", t.days, formatMoney(income))];
  // the people: heavy taxes anger them, light ones calm them
  if (t.tax > TAX_SAFE) t.unrest += t.tax - TAX_SAFE;
  else t.unrest = Math.max(t.how === "cuan" ? UNREST_REVOLT : 0, t.unrest - 5);
  // a bought court must be bought again
  if (t.how === "mai") {
    const upkeep = Math.floor(BUY_UPKEEP * (1 + t.days * 0.25));
    if (m.money + m.bank >= upkeep) {
      const fromPurse = Math.min(m.money, upkeep);
      m.money -= fromPurse; m.bank -= upkeep - fromPurse;
      lines.push(tr("（打點滿朝文武，又花了 {0}。）", formatMoney(upkeep)));
    } else {
      t.unrest = Math.max(t.unrest, UNREST_REVOLT);
      lines.push(tr("銀子不夠打點了！大臣們一個個變了臉色，京城裡流言四起。"));
    }
  }
  if (t.unrest >= UNREST_REVOLT) lines.push(t.how === "cuan" ? tr("四方都說你是篡位的逆賊，又一路兵馬殺奔京城而來！") : tr("天下民變四起，一路義軍殺奔京城而來！"));
  g.emit({ to: p.id, text: lines.join("\n") });
  if (t.unrest >= UNREST_REVOLT) sendArmy(g, p);
}

/** A 討伐大將, stronger with every wave, comes for the one on the throne. */
function sendArmy(g: Game, p: Player): void {
  const m = p.martial!, t = m.throne!;
  const s = [...g.npcs.values()].find((n) => C.npcs.get(n.id)?.punisher);
  const def = s && C.npcs.get(s.id);
  if (!s || !def) return;
  t.wave++;
  const k = 1 + (t.wave - 1) * WAVE_GROWTH;
  const sm = npcMartial(def);
  for (const sk of Object.values(sm.skills)) sk.lv = Math.floor(sk.lv * k);
  for (const pool of [sm.qi, sm.jing, sm.shen]) { pool.max = pool.eff = pool.cur = Math.floor(pool.max * k); }
  sm.maxNeili = sm.neili = Math.floor(sm.maxNeili * k);
  delete s.dead;
  s.m = sm;
  s.x = p.x; s.y = p.y;
  sm.fight = { target: p.id, kill: true };
  if (m.busy) delete m.busy;
  m.fight ??= { target: s.id, kill: true };
  g.emit({ at: [p.x, p.y], text: tr("第 {0} 路討伐大軍殺到！{1}橫刀立馬，大喝：「逆賊，拿命來！」", t.wave, def.name) });
}
