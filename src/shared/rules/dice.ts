// 賭坊 (owner 2026-12-13: things to do every day): `NpcDef.dice` keeps a table of 大小; `gamble` bets on 大 (11–18) or
// 小 (3–10) with three dice; a triple is the house's. Stakes within the table's limits.
import { formatMoney } from "../martial.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";

const FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

export function diceRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "gamble") return undefined;
  const m = p.martial!;
  const n = g.findNpc(p, a.target);
  const t = n?.def.dice;
  if (!n || !t) return { ok: false, message: tr("這裡沒有人坐莊。") };
  const stake = Math.max(t.min, Math.min(t.max, Math.floor(a.stake ?? t.min)));
  if (m.money < stake) return { ok: false, message: tr("賭注{0}，你身上的錢不夠。", formatMoney(stake)) };
  const d = [0, 1, 2].map(() => 1 + Math.floor(g.rand() * 6));
  const sum = d[0] + d[1] + d[2];
  const triple = d[0] === d[1] && d[1] === d[2];
  const big = sum >= 11;
  const win = !triple && big === (a.big !== false);
  m.money += win ? stake : -stake;
  const shown = d.map((x) => FACES[x - 1]).join("");
  return { ok: true, message: tr("{0}搖了搖骰盅，往桌上一扣：「買定離手！」……開！{1} 共 {2} 點，{3}。\n{4}", n.def.name, shown, sum,
    triple ? tr("圍骰，莊家通吃") : big ? tr("大") : tr("小"), win ? tr("你押中了，贏了{0}！", formatMoney(stake)) : tr("你押錯了，輸了{0}。", formatMoney(stake))) };
}
