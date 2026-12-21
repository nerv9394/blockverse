// 脫困 (owner 2026-12-21: 「有無 recall 防止角色卡死後不能動？」): back to the 城隍廟 from anywhere, out of a fight. Free and
// at once when you are walled in (no open cell beside you); otherwise once an hour of play, so it is a way out, not a coach.
import type { Action, Game, Player, Result } from "../game.js";
import { canStep } from "../game.js";
import { t as tr } from "../i18n.js";

/** Heartbeats between two 脫困 (an hour of play) unless you are walled in. */
export const RECALL_COOL = 1800;

const AROUND: [number, number][] = [[0, -1], [0, 1], [1, 0], [-1, 0]];

/** No cell beside p that p can step onto. */
export function walledIn(g: Game, p: Player): boolean {
  return !AROUND.some(([dx, dy]) => canStep(p, g.world.get(p.x + dx, p.y + dy)));
}

export function recallRules(g: Game, p: Player, a: Action): Result | null {
  if (a.type !== "recall") return null;
  const m = p.martial;
  if (!m) return { ok: false, message: tr("你還沒有角色。") };
  if (m.fight || m.battle) return { ok: false, message: tr("打鬥中走不開。") };
  if (m.journey) return { ok: false, message: tr("你正在路上。") };
  if (m.tribulation) return { ok: false, message: tr("天劫當頭，哪裡也去不了。") };
  const stuck = walledIn(g, p);
  if (!stuck && m.recallAt !== undefined && g.time < m.recallAt) {
    const mins = Math.ceil((m.recallAt - g.time) / 30);
    return { ok: false, message: tr("你剛脫困過，要再等大約 {0} 分鐘。被困住動不了的話，隨時都可以。", mins) };
  }
  const home = g.world.places.respawnSpot() ?? g.world.findSpawn((t) => canStep(p, t));
  if (home.x === p.x && home.y === p.y) return { ok: false, message: tr("你已經在這裡了。") };
  g.room(p, tr("{0}一轉身，就不見了。", p.name));
  p.x = home.x; p.y = home.y;
  if (!stuck) m.recallAt = g.time + RECALL_COOL;
  g.room(p, tr("{0}風塵僕僕地走了進來。", p.name));
  g.visited(p);
  return { ok: true, message: tr("你定一定神，抄小路繞了出來，回到了城隍廟。") };
}
