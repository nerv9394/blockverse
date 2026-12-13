// 修士 (劍仙篇): climbing the realms with 突破 (breakthrough). The realms are records (C.realms, data/realms.ts).
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";

/** 最大真元 kept after a failed 天劫, in percent. */
export const TRIBULATION_KEEP = 80;
/** A 天劫 is this many strikes of lightning, one each heartbeat. */
export const TRIBULATION_STRIKES = 9;
/** Each strike hurts this share of 氣 max (in percent), lessened by 神 and 真元 (護體). */
export const TRIBULATION_HIT = 18;

export function xianRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  if (a.type !== "breakthrough") return undefined;
  if (!m.cultivator) return { ok: false, message: tr("你是凡人，沒有境界可以突破。") };
  if (m.fight) return { ok: false, message: tr("正在打鬥，怎麼突破！") };
  if (m.tribulation) return { ok: false, message: tr("天劫還沒過去！") };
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
  if (next.tribulation) {
    // 天劫: nine strikes, one each heartbeat; 真元 shields you (護體), so it is kept, and you can eat or 運氣 in between
    m.tribulation = { left: TRIBULATION_STRIKES, to: now + 1 };
    m.busy = undefined;
    g.room(p, tr("{0}運轉真元，衝擊關隘……天上忽然烏雲翻滾，雷聲隆隆，天劫來了！", p.name));
    return { ok: true, message: tr("你衝擊{0}的關隘，天地為之變色：天劫來了！一共要挨過 {1} 道天雷，撐住！", tr(next.name), TRIBULATION_STRIKES) };
  }
  m.neili = 0;
  rise(g, p, now + 1);
  return { ok: true, message: tr("你運轉真元，衝開關隘，一舉突破到{0}！精、氣、神都長了 {1}。", tr(next.name), next.bonus) };
}

/** Reach realm `to`: 精氣神 grow by its bonus and are filled. */
function rise(g: Game, p: Player, to: number): void {
  const m = p.martial!;
  const next = C.realms.list()[to];
  m.realm = to;
  for (const pool of [m.jing, m.qi, m.shen]) { pool.max += next.bonus; pool.cur = pool.eff = pool.max; }
  g.room(p, tr("{0}周身一陣光華流轉，氣息大不相同了。", p.name));
}

/** One heartbeat of a 天劫: a strike of lightning, softened by 神 and burning 真元; the last one opens the realm,
 *  and falling to nothing ends it in failure. */
export function tribulationTick(g: Game, p: Player): void {
  const m = p.martial;
  const t = m?.tribulation;
  if (!m || !t) return;
  const next = C.realms.list()[t.to];
  if (!next) { delete m.tribulation; return; }
  const n = TRIBULATION_STRIKES - t.left + 1;
  // later strikes are heavier; 神 steadies, 真元 shields (and is burnt doing it)
  let hurt = Math.floor(m.qi.max * TRIBULATION_HIT / 100 * (1 + n / TRIBULATION_STRIKES) * (0.8 + g.rand() * 0.4));
  hurt = Math.floor(hurt * 100 / (100 + Math.floor(m.shen.cur / 20)));
  const shield = Math.min(m.neili, Math.floor(hurt / 2));
  m.neili -= shield;
  hurt -= shield;
  m.qi.cur -= hurt;
  m.qi.eff = Math.min(m.qi.eff, Math.max(m.qi.cur, 1));
  g.emit({ to: p.id, text: tr("第 {0} 道天雷劈了下來！{1}你被劈得渾身焦黑（氣 -{2}）。", n, shield ? tr("真元護體擋去了一些，") : "", hurt) });
  g.room(p, tr("一道天雷劈在{0}身上，雷光刺眼！", p.name));
  if (m.qi.cur <= 0) {
    delete m.tribulation;
    m.qi.cur = 1;
    m.neili = 0;
    m.maxNeili = Math.floor(m.maxNeili * TRIBULATION_KEEP / 100);
    g.emit({ to: p.id, text: tr("你終於支撐不住，倒在地上，真元散了大半……天劫沒有渡過。") });
    return;
  }
  if (--t.left > 0) return;
  delete m.tribulation;
  m.neili = 0;
  rise(g, p, t.to);
  g.emit({ to: p.id, text: tr("雷聲漸漸遠去，烏雲散開，一道金光照在你身上：你渡過了天劫，突破到{0}！", tr(next.name)) });
}
