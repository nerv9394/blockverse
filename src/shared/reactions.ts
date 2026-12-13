// How NPCs react to what happens around them (C.reactions records). A record picks who reacts (one NPC, or any
// NPC with one of the tags), to what (`on`), under which conditions, and says a line and/or does something.
import type { Rec } from "./registry.js";

export type ReactionTrigger = "enter" | "say" | "emote" | "fight" | "death" | "idle" | "give";

export interface ReactionDef extends Rec {
  /** Who reacts: this NPC, or any NPC carrying one of these tags. */
  npc?: string;
  tags?: string[];
  on: ReactionTrigger;
  /** say / emote / give: the words (for give, the item's name) must contain one of these. */
  words?: string[];
  /** Only at night (true) or only by day (false). */
  night?: boolean;
  /** Only in one of these weathers (C.weathers ids). */
  weather?: string[];
  /** Another NPC (id) must be in the room too. */
  with?: string;
  /** The player's experience is at least this. */
  minExp?: number;
  /** The player's 氣 is below half. */
  hurt?: boolean;
  /** The player holds a weapon. */
  armed?: boolean;
  /** The player is the disciple of this NPC ("self") or of the NPC with this id. */
  disciple?: string;
  /** The player carries at least this much money (文). */
  minMoney?: number;
  /** death: the one killed has one of these tags. */
  victimTags?: string[];
  /** Chance it happens when everything else fits (default 1; idle reactions want small numbers). */
  chance?: number;
  /** Ticks before the same NPC uses it again (default 0; idle and enter reactions want some). */
  cooldown?: number;
  /** Only for players with this trait (visible or hidden, C.traits). */
  trait?: string;
  /** Only for players born with this 天命 (C.destinies). */
  destiny?: string;
  /** Only for players whose 正邪 is at least / at most this. */
  virtueMin?: number;
  virtueMax?: number;
  /** Only for players holding this degree (功名, or higher in its track). */
  degree?: string;
  /** Only once for each player. */
  once?: boolean;
  /** One is picked. $N the NPC, $P the player, $V the one who died. */
  lines: string[];
  /** And then: start a fight to the death, a friendly bout, mend the player, or give money. */
  effect?: "attack" | "spar" | "heal" | "gift";
  gift?: number;
  /** Hands the player this (with or without an effect): a token, a clue, a story's reward. */
  item?: { id: string; count: number };
}
