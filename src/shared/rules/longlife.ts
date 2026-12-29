// 《長生錄》 at work: a line noted when one of its stories is done, and a line told when one rises (data/longlife.ts).
import { C } from "../content.js";
import { RANK_LINES } from "../data/longlife.js";
import type { Game, Player } from "../game.js";
import { RANKS } from "../martial.js";
import { t as tr } from "../i18n.js";
import { mainTick } from "./mainline.js";

/** The note a story leaves, if it is one of them. */
export function noteOf(quest: string): { id: string; volume: string; line: string } | undefined {
  for (const v of C.longlife.list()) { const n = v.notes.find((x) => x.quest === quest); if (n) return { id: v.id, volume: v.name, line: n.line }; }
  return undefined;
}
/** Where 《長生問》, and after it 《後來的人》 (`hou`), may go on from here: chapters not done whose forerunner is, and whether one is far enough along for them. */
export function threadNext(p: Player): { id: string; sign: string; hou?: true; minExp: number; ready: boolean }[] {
  const done = p.martial?.quests?.done ?? {}, exp = p.martial?.exp ?? 0;
  return C.thread.filter((x) => { const q = C.quests.get(x.id); return !!q && !done[x.id] && (!q.needs || !!done[q.needs]); })
    .map((x) => { const min = C.quests.get(x.id)!.minExp ?? 0; return { id: x.id, sign: x.sign, hou: x.hou, minExp: min, ready: exp >= min }; });
}
/** Told once, when the time has come for the next chapter: a place, never a name. The first is left to be found. */
function threadTick(g: Game, p: Player): void {
  const m = p.martial!, next = threadNext(p).find((x) => x.ready && !!C.quests.get(x.id)!.needs && !m.threadTold?.includes(x.id));
  if (!next || m.fight || m.quests?.list?.some((x) => x.id === next.id)) return;
  (m.threadTold ??= []).push(next.id);
  g.emit({ to: p.id, text: next.hou ? tr("（路上有人數著步子走過去：「一、二、三、四、六。」{0}）", next.sign) : tr("（你忽然想起那半首曲子。{0}）", next.sign), scene: true });
}
/** Each heartbeat: a 武者 who has risen since the last is told what he notices, once for each rank. A 修士 goes by realm. */
export function rankTick(g: Game, p: Player): void {
  const m = p.martial;
  if (!m) return;
  mainTick(g, p);
  threadTick(g, p);
  let at = 0;
  RANKS.forEach(([min], i) => { if (m.exp >= min) at = i; });
  if (m.rankTold === undefined) { m.rankTold = at; return; }
  if (at <= m.rankTold) return;
  m.rankTold = at;
  const line = RANK_LINES[at];
  if (line && !m.cultivator) g.emit({ to: p.id, text: tr("（你已是{0}）", tr(RANKS[at][1])) + "\n" + tr(line), scene: true });
}
