// 修士 (劍仙篇): climbing the realms with 突破 (breakthrough). The realms are records (C.realms, data/realms.ts).
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";

/** 最大真元 kept after a failed 天劫, in percent. */
export const TRIBULATION_KEEP = 80;
/** Chance that a 天劫 is weathered, in percent, before 神 counts. */
export const TRIBULATION_BASE = 50;

export function xianRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  if (a.type !== "breakthrough") return undefined;
  if (!m.cultivator) return { ok: false, message: tr("你是凡人，沒有境界可以突破。") };
  if (m.fight) return { ok: false, message: tr("正在打鬥，怎麼突破！") };
  const all = C.realms.list();
  const now = m.realm ?? 0;
  const next = all[now + 1];
  if (!next) return { ok: false, message: tr("你已經到了盡頭，再沒有可以突破的境界了。") };
  if (m.maxNeili < next.need) return { ok: false, message: tr("你的真元還不夠深厚（{0} / {1}），突破不了{2}。多打坐吧。", m.maxNeili, next.need, tr(next.name)) };
  if (m.neili < m.maxNeili) return { ok: false, message: tr("突破要真元充盈，先打坐把真元補滿。") };
  if (next.pill) {
    if (!p.inventory[next.pill]) return { ok: false, message: tr("要突破到{0}，非服一顆{1}不可。", tr(next.name), C.items.get(next.pill)?.name ?? next.pill) };
    p.inventory[next.pill] -= 1;
    if (!p.inventory[next.pill]) delete p.inventory[next.pill];
  }
  m.neili = 0;
  if (next.tribulation) {
    // 天劫: a steady mind (神) weathers it more often
    const chance = TRIBULATION_BASE + Math.min(40, Math.floor(m.shen.max / 50));
    g.room(p, tr("天上烏雲翻滾，雷聲隆隆，一道道天雷朝{0}劈了下來！", p.name));
    if (g.rand() * 100 >= chance) {
      m.maxNeili = Math.floor(m.maxNeili * TRIBULATION_KEEP / 100);
      m.qi.cur = Math.max(1, Math.floor(m.qi.cur / 4));
      return { ok: true, message: tr("天雷一道接一道劈下，你終於支撐不住，真元散了大半……天劫沒有渡過。") };
    }
  }
  m.realm = now + 1;
  for (const pool of [m.jing, m.qi, m.shen]) { pool.max += next.bonus; pool.cur = pool.eff = pool.max; }
  g.room(p, tr("{0}周身一陣光華流轉，氣息大不相同了。", p.name));
  return { ok: true, message: tr("你運轉真元，衝開關隘，一舉突破到{0}！精、氣、神都長了 {1}。", tr(next.name), next.bonus) };
}
