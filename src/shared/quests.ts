// Quests: what one is (C.quests records) and how a character's quest log is kept.
import type { Rec } from "./registry.js";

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
  if ("kill" in g) return `殺${npcName(g.kill.npc)}（${Math.min(progress, g.kill.count)}/${g.kill.count}）`;
  if ("bring" in g) return `帶${g.bring.count}件${itemName(g.bring.item)}返嚟`;
  return `去${g.visit.name}${progress ? "（去過喇）" : ""}`;
}
