// 《長生錄》 at work: a line noted when one of its stories is done, and a line told when one rises (data/longlife.ts).
import { C } from "../content.js";
import { RANK_LINES } from "../data/longlife.js";
import type { Game, Player } from "../game.js";
import { RANKS } from "../martial.js";
import { t as tr } from "../i18n.js";

/** The note a story leaves, if it is one of them. */
export function noteOf(quest: string): { volume: string; line: string } | undefined {
  for (const v of C.longlife.list()) { const n = v.notes.find((x) => x.quest === quest); if (n) return { volume: v.name, line: n.line }; }
  return undefined;
}
/** Each heartbeat: a 武者 who has risen since the last is told what he notices, once for each rank. A 修士 goes by realm. */
export function rankTick(g: Game, p: Player): void {
  const m = p.martial;
  if (!m) return;
  let at = 0;
  RANKS.forEach(([min], i) => { if (m.exp >= min) at = i; });
  if (m.rankTold === undefined) { m.rankTold = at; return; }
  if (at <= m.rankTold) return;
  m.rankTold = at;
  const line = RANK_LINES[at];
  if (line && !m.cultivator) g.emit({ to: p.id, text: tr("（你已是{0}）", tr(RANKS[at][1])) + "\n" + tr(line), scene: true });
}
