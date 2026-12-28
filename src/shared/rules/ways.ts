// Finding out beforehand how someone fights (owner 2026-12-28: 「玩家要戰前找相克」): who can tell it is whoever sent you after him, whoever teaches, and his enemies.
import { C } from "../content.js";
import { movesOf } from "../combat.js";
import { FORM_NAME, counterOf, habitOf, waysOf } from "../forms.js";
import type { Game, Player } from "../game.js";
import { t as tr } from "../i18n.js";
import type { Martial } from "../martial.js";
import type { NpcDef } from "../npcs.js";
import { actives } from "../quests.js";
import { relation } from "./ties.js";

const SIZED_MAX = 60;
/** From now on he knows what this one is used to. */
export function learnWay(m: Martial, id: string): void { if (m.sized?.at(-1) !== id) m.sized = [...(m.sized ?? []).filter((x) => x !== id), id].slice(-SIZED_MAX); }
/** The foes of one's errands in hand whose way one cannot tell by oneself. */
export function unsized(g: Game, p: Player): { foe: NpcDef; giver: string }[] {
  const m = p.martial; if (!m) return [];
  return actives(m.quests).flatMap((a) => { const q = C.quests.get(a.id); if (!q || !("kill" in q.goal) || g.questReady(p, a)) return []; const foe = C.npcs.get(q.goal.kill.npc), him = foe && g.fighter(foe.id); return foe && him && !m.sized?.includes(foe.id) && m.exp * 2 < him.m.exp ? [{ foe, giver: q.giver }] : []; });
}
const teaches = (n: NpcDef): boolean => !!n.teachesAnyone || !!n.master;
export const canTell = (n: NpcDef, x: { foe: NpcDef; giver: string }): boolean => !n.beast && n.id !== x.foe.id && (x.giver === n.id || teaches(n) || relation(n.id, x.foe.id)?.as === "foe");
export const wayTopic = (foe: NpcDef): string => tr("{0}的路數", tr(foe.name));
/** Asked how someone fights; undefined when it is not that that was asked. */
export function askWay(g: Game, p: Player, n: NpcDef, topic: string): string | undefined {
  if (!/路數|路数|打法|\bway\b/i.test(topic)) return undefined;
  const foe = [...unsized(g, p).map((x) => x.foe), ...actives(p.martial!.quests).flatMap((a) => { const q = C.quests.get(a.id); return q && "kill" in q.goal ? [C.npcs.get(q.goal.kill.npc)!] : []; }), ...C.npcs.list()].find((x) => x && x.id !== n.id && !!g.npcs.get(x.id) && (topic.includes(x.name) || topic.toLowerCase().includes(tr(x.name).toLowerCase())));
  const him = foe && g.fighter(foe.id); if (!foe || !him) return undefined;
  const giver = actives(p.martial!.quests).map((a) => C.quests.get(a.id)).find((q) => q && "kill" in q.goal && q.goal.kill.npc === foe.id && q.giver === n.id) ? n.id : "";
  if (!canTell(n, { foe, giver })) return tr("「{0}怎麼打？這我可說不上來。你去問教武功的人。」", tr(foe.name));
  learnWay(p.martial!, foe.id); const h = habitOf(foe.id, waysOf(movesOf(him)));
  return tr("「{0}？他慣用「{1}」，怕「{2}」。招式會變，十次裡倒有六七次還是老樣子。」", tr(foe.name), tr(FORM_NAME[h]), tr(FORM_NAME[counterOf(h)]));
}
