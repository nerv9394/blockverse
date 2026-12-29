// Straight help with an errand (owner 2026-12-27: 「任務的提示可以直接點，就去問誰，或者上網找」): who can tell one more, by which word, and which chapter of which old book it is from, to be looked up outside. Read off the records, so that every errand
// has it as soon as it is written. The answer itself is still his to say, or not: only where it lies is told.
import { growsWhere } from "./forage.js";
import { C } from "../content.js";
import type { Game, Player } from "../game.js";
import { closerOf, type ActiveQuest, type QuestDef } from "../quests.js";
import { BEFORE } from "../data/before.js";
import type { NpcDef } from "../npcs.js";

export interface Whom { npc: NpcDef; topic?: string; x: number; y: number; for: "word" | "foe" | "ware" | "drop" | "done" | "art"; art?: { id: string; lv: number } }
/** What a thing is dug out of, and whether it can be made. */
export function wayTo(item: string): { dig?: string; make?: boolean; grows?: string } { const t = C.tiles.list().find((x) => x.drop === item && !!x.hardness); return { ...(t ? { dig: t.name } : {}), ...(C.recipes.list().some((x) => x.output.item === item) ? { make: true } : {}), ...(growsWhere(item)?.region ? { grows: growsWhere(item)!.region! } : {}) }; }
const has = (text: string, word: string): boolean => word.split("+").every((w) => text.toLowerCase().includes(w.toLowerCase()));
/** In how many people's answers a word stands: 「回來」 is said by everyone and tells nothing. */
const spread = new Map<string, number>(); let counted: unknown;
function common(w: string): boolean { const all = C.npcs.list(); if (counted !== all[0]?.ask) { counted = all[0]?.ask; spread.clear(); } let n = spread.get(w); if (n === undefined) spread.set(w, (n = all.filter((x) => x.ask && Object.values(x.ask).some((v) => typeof v === "string" && has(v, w))).length)); return n > 6; }
/** What the errand waits to hear where it stands now. */
export function wordsOf(q: QuestDef, act?: ActiveQuest): { words: string[]; room?: string } | undefined {
  if ("secret" in q.goal) return q.goal.secret.words ? { words: q.goal.secret.words, room: q.goal.secret.room } : undefined;
  if (!("tale" in q.goal)) return undefined;
  const st = q.goal.tale.stages[act?.stage ?? 0], c = st?.choices.find((x) => x.says); return c ? { words: c.says!, room: c.room ?? st.room } : undefined;
}
export function whomToAsk(g: Game, p: Player, q: QuestDef, act: ActiveQuest): Whom[] {
  const at = (n: NpcDef | undefined): { x: number; y: number } | undefined => { const s = n && g.npcs.get(n.id); return s && !n!.tale ? { x: s.x, y: s.y } : undefined; }, far = (o: { x: number; y: number }, b: { x: number; y: number }) => Math.abs(o.x - b.x) + Math.abs(o.y - b.y);
  if (g.questReady(p, act) || act.progress && !("kill" in q.goal)) { const n = C.npcs.get(closerOf(q)), o = at(n); return o ? [{ npc: n!, ...o, for: "done" }] : []; }
  if (q.seek) { const m = p.martial, out = q.seek.filter((s) => (m?.skills[s.art]?.lv ?? 0) < s.lv && !!at(C.npcs.get(s.npc))).map((s): Whom => ({ npc: C.npcs.get(s.npc)!, ...at(C.npcs.get(s.npc))!, for: "art", art: { id: s.art, lv: s.lv } })).sort((a, b) => far(a, p) - far(b, p)); if (out.length === q.seek.length) return out; }
  if ("kill" in q.goal) { const id = q.goal.kill.npc, near = [...g.npcs.values()].filter((s) => !s.dead && (s.id === id || C.npcs.get(s.id)?.countsAs === id)).sort((a, b) => far(a, p) - far(b, p))[0]; return near ? [{ npc: C.npcs.get(near.id)!, x: near.x, y: near.y, for: "foe" }] : []; }
  if ("bring" in q.goal) { const it = q.goal.bring.item; const of = (f: (n: NpcDef) => boolean, as: "ware" | "drop"): Whom[] => C.npcs.filter((n) => f(n) && !!at(n)).map((n) => ({ npc: n, ...at(n)!, for: as })).sort((a, b) => far(a, p) - far(b, p)).slice(0, 1), sold = of((n) => !!n.sells?.includes(it), "ware"); return sold.length ? sold : of((n) => !!n.drops?.some((d) => d.item === it), "drop"); }
  const w = wordsOf(q, act); if (!w) return [];
  // whoever has the word in what he answers: the longer the word the surer; the one who gave the errand first, then the nearest to where it is wanted
  const room = w.room ? g.world.places.findRoom(w.room) : null, words = w.words.filter((x) => [...x].length > 1 && !common(x)), home = room && g.world.placeAt(room.x, room.y)?.place, ch = C.sagas.list().flatMap((s) => s.chapters).find((c) => c.quests?.includes(q.id)), cast = new Set([...(ch?.people ?? []), ...(ch?.quests ?? []).map((x) => C.quests.get(x)?.giver ?? "")]), said = `${q.name}${q.askTopic ?? ""}${q.intro}${"secret" in q.goal ? q.goal.secret.hint : ""}`, out: (Whom & { sure: number })[] = [];
  for (const n of C.npcs.list()) {
    if (!n.ask || n.beast) continue; const o = at(n); if (!o) continue; const near = n.id === q.giver ? 3 : cast.has(n.id) ? 2 : home && g.world.placeAt(o.x, o.y)?.place === home || said.includes(n.name) ? 1 : 0; let best: { topic: string; sure: number } | undefined;
    for (const [k, v] of Object.entries(n.ask)) { const hit = words.filter((x) => typeof v === "string" && has(v, x)).sort((a, b) => b.length - a.length)[0], topic = k.replace(/^~/, "").split("|")[0]!; if (!hit || !near && !said.includes(topic) || words.some((x) => has(topic, x))) continue; const sure = Math.min(6, [...hit].length) + (hit === w.words[0] ? 2 : 0) + (k.startsWith("~") ? 0 : 1); if (!best || sure > best.sure) best = { topic, sure }; } // (not a topic that is the answer itself; and he must have something to do with it)
    if (best) out.push({ npc: n, topic: best.topic, ...o, for: "word", sure: best.sure + near - (room ? Math.min(4, far(o, room) / 60) : 0) });
  }
  if (!out.length && !chapterOf(q)) { const n = C.npcs.get(q.giver), o = at(n); return o ? [{ npc: n!, ...o, for: "word" }] : []; } // nobody knows and it is in no book: back to who sent him
  return out.sort((a, b) => b.sure - a.sure).slice(0, 2);
}
/** The book and the chapter it is from. (Those of no book are the game's own, and nowhere to be found.) */
export function chapterOf(q: QuestDef): { book: string; title: string } | undefined { for (const s of C.sagas.list()) for (const c of s.chapters) if (c.quests?.includes(q.id)) return { book: s.name, title: c.title }; return undefined; }
/** How it came to this, before one says yes: what the one done before came to, and what he answers when asked about the matter. Nothing that is not already in the records. */
export function storySoFar(q: QuestDef): { before?: string; after?: string; told?: string } {
  const n = C.npcs.get(q.giver), words = q.askTopic?.split("|") ?? [], told = Object.entries(n?.ask ?? {}).find(([k]) => k.replace(/^~/, "").split("|").some((x) => words.includes(x)))?.[1], was = q.needs ? C.quests.get(q.needs) : undefined;
  return { ...(BEFORE[q.id] ? { before: BEFORE[q.id] } : {}), ...(was ? { after: was.name } : {}), ...(typeof told === "string" && told !== q.intro ? { told } : {}) };
}
