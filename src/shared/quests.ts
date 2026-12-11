// Quests: what one is (C.quests records) and how a character's quest log is kept.
import type { Rec } from "./registry.js";

import { t as tr } from "./i18n.js";
export interface QuestDef extends Rec {
  name: string;
  /** NPC id of who gives it and takes the report. */
  giver: string;
  /** What the giver says when handing it out, and when it is done. */
  intro: string;
  done: string;
  goal: { kill: { npc: string; count: number } } | { bring: { item: string; count: number } } | { visit: { room: string; name: string } };
  reward: { exp?: number; pot?: number; money?: number; item?: { id: string; count: number } };
  /** May be taken again after it is done. */
  repeat?: boolean;
  /** Another quest that must be done first. */
  needs?: string;
  /** Experience needed before it is offered. */
  minExp?: number;
}

/** A character's quests: the one in hand (with progress), and how many times each was done. */
export interface QuestLog {
  active?: { id: string; progress: number };
  done: Record<string, number>;
}

/** How far a quest is, in words. */
export function goalText(q: QuestDef, progress: number, itemName: (id: string) => string, npcName: (id: string) => string): string {
  const g = q.goal;
  if ("kill" in g) return tr("殺{0}（{1}/{2}）", npcName(g.kill.npc), Math.min(progress, g.kill.count), g.kill.count);
  if ("bring" in g) return tr("帶{0}件{1}回來", g.bring.count, itemName(g.bring.item));
  return tr("去{0}{1}", g.visit.name, progress ? tr("（去過了）") : "");
}
