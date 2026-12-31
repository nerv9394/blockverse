// 江湖傳聞 (2026-12-23, owner: 「先改善任務」): of the stories one has not lived yet, a few that suit one's strength and could be
// taken up now. It says who and where, and only a word that person offers of himself; a word one must find out stays unsaid.
import { C } from "../content.js";
import type { Game, Player } from "../game.js";
import { hash2 } from "../noise.js";
import { actives, type QuestDef } from "../quests.js";
import { clockAt } from "../time.js";
import { fitLevel, levelAt } from "./level.js";
import { gapOf } from "./party.js";

export interface Rumour { quest: QuestDef; npc: string; x: number; y: number; topic?: string }

export function rumours(g: Game, p: Player, count = 3): Rumour[] {
  const m = p.martial;
  if (!m) return []; const lv = levelAt(m.exp);
  // no talk of a fight one could only die in
  const me = g.fighter(p.id), hopeless = (q: QuestDef) => { const foe = "kill" in q.goal ? g.fighter(q.goal.kill.npc) : undefined; return !!me && !!foe && gapOf(me, foe) > 4; };
  const held = new Set(actives(m.quests).map((x) => x.id)), { day, night } = clockAt(g.time);
  // nobody who sleeps at this hour (walked 2026-12-27: led to 紅線 by day, forty taps upon an empty bench)
  const up = (q: QuestDef) => { const n = C.npcs.get(q.giver)?.night; return n === undefined || n === night; };
  const fit = C.quests.list().map((q, i) => ({ q, i })).filter(({ q }) => !q.repeat && q.guide === undefined && !held.has(q.id) && !m.quests?.done?.[q.id]
    && m.exp >= (q.minExp ?? 0) && fitLevel(q) <= Math.max(lv, 10) && g.npcs.has(q.giver) && up(q) && g.questOpen(p, q) && !hopeless(q));
  // those asked of one's own strength come first, then those with choices; among equals a new handful every day
  const grade = (q: QuestDef) => (q.minExp ?? 0) >= m.exp / 8 && (q.minExp ?? 0) >= 2_000 ? 0 : "tale" in q.goal ? 1 : 2;
  // of those, the dozen nearest before the rest (walked 2026-12-27: the two named were 80 and 243 steps away, with others a street off)
  const mine = g.world.places.outside(p.x, p.y), far = (q: QuestDef): number => { const s = g.npcs.get(q.giver)!, at = g.world.places.outside(s.x, s.y); return Math.abs(at.x - mine.x) + Math.abs(at.y - mine.y); };
  const near = new Set(fit.filter((x) => grade(x.q) === 0).map((x) => ({ i: x.i, d: far(x.q) })).sort((x, y) => x.d - y.d || x.i - y.i).slice(0, 12).map((x) => x.i));
  const sorted = fit.map((x) => ({ ...x, a: grade(x.q), n: near.has(x.i) ? 0 : 1, b: hash2(day, x.i, 5) })).sort((x, y) => x.a - y.a || x.n - y.n || x.b - y.b);
  const out: Rumour[] = [], who = new Set<string>();
  // not all of one sort: at most two of the first
  const pick = [...sorted.filter((x) => x.a === 0).slice(0, 2), ...sorted.filter((x) => x.a === 1).slice(0, 1), ...sorted];
  for (const { q } of pick) {
    if (out.length >= count) break;
    if (who.has(q.giver)) continue;
    const s = g.npcs.get(q.giver)!, at = g.world.places.outside(s.x, s.y);
    who.add(q.giver);
    const word = q.askTopic && Object.keys(C.npcs.get(q.giver)?.ask ?? {}).find((k) => !k.startsWith("~") && k.split("|").some((w) => q.askTopic!.split("|").includes(w)));
    out.push({ quest: q, npc: q.giver, x: at.x, y: at.y, ...(word ? { topic: word.split("|")[0] } : {}) });
  }
  // one of them a fight, and one that can be won, if there is any (a whole life by tools/life.mjs had four fights in twelve hours)
  if (count >= 3 && me && !out.some((r) => "kill" in r.quest.goal)) {
    const can = sorted.find(({ q }) => { const foe = "kill" in q.goal && !who.has(q.giver) ? g.fighter(q.goal.kill.npc) : undefined; if (!foe) return false; const r = gapOf(me, foe); return r >= 0.3 && r <= 1.3; })?.q, s = can && g.npcs.get(can.giver);
    if (can && s) { const at = g.world.places.outside(s.x, s.y), word = can.askTopic && Object.keys(C.npcs.get(can.giver)?.ask ?? {}).find((k) => !k.startsWith("~") && k.split("|").some((w) => can.askTopic!.split("|").includes(w))); if (out.length >= count) out.pop(); out.push({ quest: can, npc: can.giver, x: at.x, y: at.y, ...(word ? { topic: word.split("|")[0] } : {}) }); }
  }
  return out;
}
