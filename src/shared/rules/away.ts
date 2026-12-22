// 靜修 (market survey 2026-12-23; owner: 「靜修 改為升 內力」): what a character does while his world stands still. In other text games of the
// kind players curse a night away that brings nothing or does harm; ours simply stopped. Time in the world does not move: he heals, and
// sits, and his 內力 grows towards what his 內功 can hold, never past it. No 經驗, no 潛能: those are for playing. `n` is minutes of real
// time, told by the client (a world of one's own only: a room's clock runs on by itself).
import type { Action, Game, Player, Result } from "../game.js";
import { effLevel, neiliCap, skillLevel } from "../martial.js";
import { t as tr } from "../i18n.js";

/** Shortest absence that counts, and the longest that is paid, in minutes. */
export const AWAY_MIN = 10, AWAY_MAX = 480;
/** Share of the most one's 內功 can hold that an hour adds. 打坐 at the screen fills half of it in less than an hour. */
export const AWAY_SHARE = 0.05;

export function awayRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "away") return undefined;
  const m = p.martial;
  if (!m || !p.character || m.fight || m.tribulation || m.journey || m.battle) return { ok: false };
  const n = Math.min(AWAY_MAX, Math.floor(a.n));
  if (!(n >= AWAY_MIN)) return { ok: false };
  for (const q of [m.jing, m.qi, m.shen]) { q.eff = Math.max(q.eff, q.max); q.cur = Math.max(q.cur, q.max); }
  delete m.faint;
  const cap = neiliCap(Math.max(effLevel(m, "force"), skillLevel(m, "force")), m);
  const more = Math.max(0, Math.min(cap - m.maxNeili, Math.ceil(cap * AWAY_SHARE * n / 60)));
  m.maxNeili += more;
  m.neili = Math.max(m.neili, m.maxNeili);
  const what = m.cultivator ? tr("真元") : tr("內力");
  return { ok: true, message: tr("你離開的時候，找了個安靜的地方靜修，精神氣力都養足了。") + (more ? tr("最大{0}多了 {1} 點，現在是 {2}。", what, more, m.maxNeili)
    : cap > 0 ? tr("{0}已經到了內功的瓶頸，要先把內功練高，才會再長。", what) : tr("學會了內功，靜修時內力也會增長。")) };
}
