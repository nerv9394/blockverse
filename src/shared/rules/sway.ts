// What an errand does to one's 正邪, said before it is taken (owner 2026-12-29: 「任務有影響正邪，先標明」): its pay, its endings, what its choices weigh, and those it bids one kill.
import { C } from "../content.js";
import { karmaOf } from "../martial.js";
import type { QuestDef } from "../quests.js";
import { t as tr } from "../i18n.js";
import type { TaleChoice, TaleStage } from "./tale.js";

const paid = (q: QuestDef, end?: string): number => (end ? q.endings?.[end]?.reward ?? q.reward : q.reward).virtue ?? 0;
/** What one choice of a tale moves: its own weight, and that of the ending it leads to. */
export const swayOf = (q: QuestDef, c: TaleChoice): number => (c.virtue ?? 0) + (typeof c.to === "string" && c.to.length > 1 && c.to[0] === "=" && Object.values(q.endings ?? {}).some((e) => e.reward?.virtue !== undefined) ? paid(q, c.to.slice(1)) : 0);
/** The least and the most an errand may move it, by any way through it. */
export function sway(q: QuestDef): { lo: number; hi: number } {
  const g = q.goal, dead = "kill" in g && C.npcs.has(g.kill.npc) ? karmaOf(C.npcs.get(g.kill.npc)!) * g.kill.count : 0;
  if (!("tale" in g)) return { lo: paid(q) + dead, hi: paid(q) + dead };
  const stages = g.tale.stages as TaleStage[], seen = new Map<number, { lo: number; hi: number }>();
  const from = (i: number, on: Set<number>): { lo: number; hi: number } => {
    const kept = seen.get(i); if (kept) return kept; if (on.has(i) || !stages[i]) return { lo: Infinity, hi: -Infinity };
    let lo = Infinity, hi = -Infinity; const next = new Set(on).add(i);
    const way = (to: number | string | undefined, own: number): void => {
      if (to === undefined || to === "!" && !own) return; // (stays, or is lost)
      if (to === "!") { lo = Math.min(lo, own); hi = Math.max(hi, own); return; } // (one draws back from it: no pay, and that is all it moves)
      const r = typeof to === "number" ? from(to, next) : { lo: paid(q, to.slice(1)), hi: paid(q, to.slice(1)) };
      lo = Math.min(lo, r.lo + own); hi = Math.max(hi, r.hi + own);
    };
    for (const c of stages[i]!.choices) way(c.to, c.virtue ?? 0);
    way(stages[i]!.late, 0);
    const r = { lo, hi }; if (!on.size || Number.isFinite(lo)) seen.set(i, r); return r;
  };
  const r = from(0, new Set()); return Number.isFinite(r.lo) ? r : { lo: paid(q), hi: paid(q) };
}
/** 「正氣 +20」, 「邪氣 +40」, or that it lies with one's choices; nothing when it moves nothing. */
export function swayWords(q: QuestDef): string {
  const { lo, hi } = sway(q), one = (v: number): string => (v > 0 ? tr("正氣 +{0}", v) : tr("邪氣 +{0}", -v));
  if (!lo && !hi) return "";
  if (lo === hi) return one(lo);
  if (lo < 0 && hi > 0) return tr("看你怎麼選：{0}，或{1}", one(hi), one(lo));
  return hi > 0 ? tr("看你怎麼選：最多{0}", one(hi)) : tr("看你怎麼選：最多{0}", one(lo));
}
/** The errands that stand against this one: with one done, the other is closed. */
export const facing = (q: QuestDef): QuestDef[] => C.quests.list().filter((x) => x.id !== q.id && (!!q.against?.includes(x.id) || !!x.against?.includes(q.id)));
