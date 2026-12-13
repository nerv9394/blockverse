// 鬥蟲 (《聊齋志異·促織》; owner 2026-12-13: things to do every day, not only stories): a cricket is any item with
// `ItemDef.cricket` (its strength). People who keep one (`NpcDef.cricket`) take a bet: your strongest cricket against
// theirs, the stake in 文 within their limits. The odds follow strength; a beaten cricket may die.
import { C } from "../content.js";
import { formatMoney } from "../martial.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";

/** Chance that a beaten cricket dies. */
export const CRICKET_DEATH = 0.3;

/** p's strongest cricket, if any. */
export function bestCricket(p: Player): { id: string; name: string; power: number } | undefined {
  let best: { id: string; name: string; power: number } | undefined;
  for (const [id, n] of Object.entries(p.inventory)) {
    const d = C.items.get(id);
    if (n > 0 && d?.cricket && (!best || d.cricket > best.power)) best = { id, name: d.name, power: d.cricket };
  }
  return best;
}

export function cricketRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "cricket") return undefined;
  const m = p.martial!;
  const n = g.findNpc(p, a.target);
  const theirs = n?.def.cricket;
  if (!n || !theirs) return { ok: false, message: tr("這裡沒有人跟你鬥蟲。") };
  const mine = bestCricket(p);
  if (!mine) return { ok: false, message: tr("你身上沒有蟋蟀，拿什麼去鬥？") };
  const stake = Math.max(theirs.min, Math.min(theirs.max, Math.floor(a.stake ?? theirs.min)));
  if (m.money < stake) return { ok: false, message: tr("賭注{0}，你身上的錢不夠。", formatMoney(stake)) };
  const win = g.rand() < mine.power / (mine.power + theirs.power);
  const lines = [tr("你和{0}各把蟋蟀放進盆裡。你的{1}振翅長鳴，{2}的{3}也鼓起翅膀。", n.def.name, mine.name, n.def.name, theirs.name)];
  if (win) {
    m.money += stake;
    lines.push(tr("兩隻蟲撲咬了幾個回合，你的{0}一口咬住對方的脖子，把{1}掀出了盆外！你贏了{2}。", mine.name, theirs.name, formatMoney(stake)));
  } else {
    m.money -= stake;
    lines.push(tr("兩隻蟲撲咬了幾個回合，你的{0}漸漸支持不住，跳出盆外逃了。你輸了{1}。", mine.name, formatMoney(stake)));
    if (g.rand() < CRICKET_DEATH) {
      p.inventory[mine.id] -= 1;
      if (p.inventory[mine.id] <= 0) delete p.inventory[mine.id];
      lines.push(tr("你的{0}腿都斷了，不久就死了。", mine.name));
    }
  }
  g.room(p, tr("{0}和{1}鬥了一場蟋蟀，圍觀的人叫好不絕。", p.name, n.def.name));
  return { ok: true, message: lines.join("\n") };
}
