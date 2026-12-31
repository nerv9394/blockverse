// 主線 at work (data/mainline.ts): which step one is at, what it still wants, and who can carry it on.
import { gainPot } from "../combat.js";
import { C } from "../content.js";
import { WORTH } from "../data/worthit.js";
import type { MainPart, MainStep } from "../data/mainline.js";
import type { Game, Player } from "../game.js";
import { t as tr } from "../i18n.js";
import { earnExp } from "../martial.js";
import { QUEST_MAX, actives, type QuestDef } from "../quests.js";
import { clockAt } from "../time.js";
import { gapOf } from "./party.js";
import { rumours, type Rumour } from "./rumour.js";
import { teachersOf } from "./school.js";

/** So many people one has asked in their last hour. */
const askedOf = (p: Player): number => (p.martial?.lives ?? []).length;
const linesOf = (p: Player, volume: string): number => { const done = p.martial?.quests?.done ?? {}; return C.longlife.get(volume)?.notes.filter((n) => !!done[n.quest]).length ?? 0; };
export function mainMet(p: Player, s: MainStep): boolean {
  const m = p.martial, w = s.want; if (!m) return false;
  if (s.until && m.quests?.done[s.until]) return true;
  if ("quest" in w) return !!m.quests?.done[w.quest];
  if ("master" in w) return teachersOf(m).length > 0;
  if ("saga" in w) return Object.values(m.sagas ?? {}).some((n) => n > 0);
  if ("lives" in w) return askedOf(p) >= w.lives;
  return linesOf(p, w.volume) >= w.count;
}
export interface MainNow { step: MainStep; part: MainPart; /** The errand it asks for, whether it is in hand, and the 經驗 still wanting. */ quest?: QuestDef; held?: boolean; short?: number; /** So many of so many asked. */ have?: number; of?: number }
/** The step one is at; none when all is done (or one is not born). It is worked out from what one has done, so an old character finds his place. */
export function mainNow(p: Player): MainNow | undefined {
  const m = p.martial, step = m && C.main.list().find((s) => !mainMet(p, s)); if (!m || !step) return undefined;
  const part = C.parts.get(step.part)!, w = step.want;
  if ("quest" in w) { const quest = C.quests.get(w.quest); return { step, part, quest, held: actives(m.quests).some((x) => x.id === w.quest), ...(quest && m.exp < (quest.minExp ?? 0) ? { short: quest.minExp } : {}) }; }
  if ("lives" in w) return { step, part, have: askedOf(p), of: w.lives };
  return "volume" in w ? { step, part, have: linesOf(p, w.volume), of: w.count } : { step, part };
}
/** The level an art may reach with so much 經驗 (martial.ts, `canRaise`): what a player means by 「我 30 級」. */
export const levelAt = (exp: number): number => { let l = Math.floor(Math.cbrt(exp * 10)); while (Math.floor((l + 1) ** 3 / 10) <= exp) l++; while (l > 0 && Math.floor(l ** 3 / 10) > exp) l--; return l; };
const foesOf = (q: QuestDef): string[] => "kill" in q.goal ? [q.goal.kill.npc] : "tale" in q.goal ? q.goal.tale.stages.flatMap((s) => s.choices.flatMap((c) => (c.fight ? [c.fight] : []))) : [];
/** From which level the main line speaks of the one whose story this is: as his record says, or as the errand wants, and well above that where it comes to blows. */
export function levelOf(quest: string): number {
  const own = WORTH[quest]?.lv; if (own) return own;
  let need = 0; for (let q = C.quests.get(quest), i = 0; q && i < 12; q = q.needs ? C.quests.get(q.needs) : undefined, i++) need = Math.max(need, (q.minExp ?? 0) * (foesOf(q).length ? 1.6 : 1));
  return Math.max(1, levelAt(Math.ceil(need)));
}
/** The next one to be asked, when it is too early for all that are left: his errand's giver, and the level. */
export function mainNext(p: Player): { npc: string; lv: number } | undefined {
  const now = mainNow(p), m = p.martial; if (!m || !now || !("volume" in now.step.want)) return undefined; const done = m.quests?.done ?? {};
  return C.longlife.get(now.step.want.volume)!.notes.filter((n) => !done[n.quest]).map((n) => ({ npc: C.quests.get(n.quest)!.giver, lv: levelOf(n.quest) })).filter((x) => x.lv > levelAt(m.exp)).sort((a, b) => a.lv - b.lv)[0];
}
/** Who can carry it on now, the nearest first: the one of the chapter; or those whose story leaves a line in the volume asked for (in any, while one is not far enough along for the chapter), and, when none of these is within one's strength, those one hears of. */
export function mainWays(g: Game, p: Player, count = 3): (Rumour & { ask?: string; of?: string })[] {
  const m = p.martial, now = mainNow(p); if (!m || !now || "master" in now.step.want || "saga" in now.step.want || "lives" in now.step.want || now.held) return [];
  const mine = g.world.places.outside(p.x, p.y), self = g.fighter(p.id), done = m.quests?.done ?? {}, held = new Set(actives(m.quests).map((x) => x.id)), { night } = clockAt(g.time);
  const way = (q: QuestDef | undefined): Rumour | undefined => {
    const s = q && g.npcs.get(q.giver); if (!q || !s || s.dead || held.has(q.id) || m.exp < (q.minExp ?? 0) || !g.questOpen(p, q)) return undefined;
    const foe = "kill" in q.goal ? g.fighter(q.goal.kill.npc) : undefined; if (self && foe && gapOf(self, foe) > 1.5) return undefined;
    const at = g.world.places.outside(s.x, s.y); return { quest: q, npc: q.giver, x: at.x, y: at.y };
  };
  if (now.quest && !now.short) { const w = way(now.quest), x = WORTH[now.quest.id]; return w ? [{ ...w, ...(x ? { ask: x.ask, of: now.quest.giver } : {}) }] : []; }
  const volume = "volume" in now.step.want ? now.step.want.volume : undefined, who = new Set<string>(), far = (r: Rumour) => Math.abs(r.x - mine.x) + Math.abs(r.y - mine.y);
  const asleep = (r: Rumour) => { const n = C.npcs.get(r.npc)?.night; return n !== undefined && n !== night ? 1 : 0; };
  const out = C.longlife.list().filter((v) => !volume || v.id === volume).flatMap((v) => v.notes).flatMap((n) => {
    if (done[n.quest]) return [];
    // the story that leaves the line may be the last of several: the first of them not yet lived
    let q = C.quests.get(n.quest); for (let i = 0; q?.needs && !done[q.needs] && i < 12; i++) q = C.quests.get(q.needs);
    if (levelOf(n.quest) > levelAt(m.exp)) return [];
    const w = way(q), x = WORTH[n.quest]; return w ? [{ ...w, ...(x ? { ask: x.ask, of: C.quests.get(n.quest)!.giver } : {}) }] : [];
  }).sort((a, b) => asleep(a) - asleep(b) || far(a) - far(b)).filter((r) => !who.has(r.npc) && !!who.add(r.npc)).slice(0, count);
  return out.length ? out : rumours(g, p, count);
}
/** What is told on coming to a step: why, and, for a chapter, the sign of where it is. */
export function mainSay(s: MainStep): string {
  const w = s.want, sign = "quest" in w ? C.thread.get(w.quest)?.sign : undefined;
  return tr(s.say) + (sign && s.id !== "wake" ? "\n" + tr(sign) : "");
}
/** Each heartbeat: one who has come a step further is told what comes next, and paid if the step was no errand. Whoever was here before the main line was finds his place in silence. */
export function mainTick(g: Game, p: Player): void {
  const m = p.martial; if (!m || p.dream) return;
  const all = C.main.list(), now = mainNow(p), id = now?.step.id ?? "end";
  if (m.mainStep === id) return;
  if (m.mainStep !== undefined && m.fight) return;
  const from = m.mainStep === undefined ? -1 : all.findIndex((s) => s.id === m.mainStep), to = now ? all.indexOf(now.step) : all.length;
  m.mainStep = id;
  if (from < 0 || to <= from) return;
  let exp = 0, pot = 0;
  for (const s of all.slice(from, to)) if (s.reward) { exp += earnExp(m, s.reward.exp); pot += gainPot(m, s.reward.pot); }
  const paid = exp || pot ? "\n" + tr("（主線往前一步：經驗 {0}，潛能 {1}）", exp, pot) : "";
  g.emit({ to: p.id, text: now ? tr("〔主線　{0}　{1}〕", tr(now.part.name), tr(now.step.name)) + "\n" + mainSay(now.step) + paid : tr("〔主線〕") + "\n" + tr(C.parts.get("done")?.aim ?? ""), scene: true });
  // (the chapter's sign has been told with it: no need to be reminded of it again)
  if (now?.quest && !now.short && !m.threadTold?.includes(now.quest.id)) (m.threadTold ??= []).push(now.quest.id);
}
/** Said when one who dies in a dream has been asked. */
export function mainAsked(p: Player): string { const now = mainNow(p); return now && "lives" in now.step.want ? "\n" + tr("（主線・{0}：{1}/{2}）", tr(now.step.name), now.have, now.of) : ""; }
/** Said when a story just lived through was one of those asked for. */
export function mainCount(p: Player, volume: string): string {
  const now = mainNow(p); return now?.of && "volume" in now.step.want && now.step.want.volume === volume ? tr("（主線・{0}：{1}/{2}）", tr(now.step.name), now.have, now.of) : "";
}
/** The word by which an errand is asked for: as its giver has it among his topics. */
export const askWord = (q: QuestDef): string => (Object.keys(C.npcs.get(q.giver)?.ask ?? {}).map((k) => k.replace(/^~/, "")).find((k) => k.split("|").some((w) => q.askTopic?.split("|").includes(w))) ?? q.askTopic ?? "").split("|")[0];
/** How this person stands to the step one is at, told as one speaks to him, so that nobody has to guess whether he has to do with it (owner 2026-12-31: 「所以老婆婆我要問咩？」, 「好似同任務無關 or 已完成」): his errand is still to be taken, by `word` or by the button; or is in hand; or he has been asked. */
export function mainWith(g: Game, p: Player, npc: string): { now: MainNow; is: "open" | "held" | "done" | "early"; quest: QuestDef; word?: string; ask?: string; of?: string; lv?: number } | undefined {
  const m = p.martial, now = mainNow(p); if (!m || !now || p.dream) return undefined;
  const notes = "volume" in now.step.want ? C.longlife.get(now.step.want.volume)!.notes : [], mine = (id: string) => (now.quest ? id === now.quest.id : notes.some((n) => { for (let q = C.quests.get(n.quest), i = 0; q && i < 12; q = q.needs ? C.quests.get(q.needs) : undefined, i++) if (q.id === id) return true; return false; }));
  const held = actives(m.quests).map((x) => C.quests.get(x.id)).find((q) => q?.giver === npc && mine(q.id)); if (held) return { now, is: "held", quest: held };
  const w = mainWays(g, p, 8).find((r) => r.npc === npc && mine(r.quest.id)); if (w) return { now, is: "open", quest: w.quest, ...(w.quest.askTopic ? { word: askWord(w.quest) } : {}), ...(w.ask ? { ask: w.ask, of: w.of } : {}) };
  const done = notes.map((n) => C.quests.get(n.quest)).find((q) => q?.giver === npc && m.quests?.done[q.id]);
  const early = notes.filter((n) => !m.quests?.done[n.quest] && C.quests.get(n.quest)!.giver === npc && levelOf(n.quest) > levelAt(m.exp)).sort((a, b) => levelOf(a.quest) - levelOf(b.quest))[0];
  if (early && !done) return { now, is: "early", quest: C.quests.get(early.quest)!, lv: levelOf(early.quest), ...(WORTH[early.quest] ? { ask: WORTH[early.quest]!.ask, of: npc } : {}) };
  return done && { now, is: "done", quest: done };
}
export function mainAsk(g: Game, p: Player, npc: string): string | undefined {
  return actives(p.martial?.quests).length >= QUEST_MAX ? undefined : mainWith(g, p, npc)?.word;
}
