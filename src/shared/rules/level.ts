// 等級: what a player means by 「我 30 級」, and from which level an errand means anything to him (owner 2026-12-31: 「任務太早出現，對只有 30 級的玩家沒意義」).
import { C } from "../content.js";
import { WORTH } from "../data/worthit.js";
import type { Player } from "../game.js";
import { effLevel, type Martial } from "../martial.js";
import { t as tr } from "../i18n.js";
import type { QuestDef } from "../quests.js";
import { LAST_LIVES } from "../data/laststep.js";
import { lastShort } from "./laststep.js";

/** The level an art may reach with so much 經驗 (martial.ts, `canRaise`): what a player means by 「我 30 級」. */
export const levelAt = (exp: number): number => { let l = Math.floor(Math.cbrt(exp * 10)); while (Math.floor((l + 1) ** 3 / 10) <= exp) l++; while (l > 0 && Math.floor(l ** 3 / 10) > exp) l--; return l; };
export const foesOf = (q: QuestDef): string[] => "kill" in q.goal ? [q.goal.kill.npc] : "tale" in q.goal ? q.goal.tale.stages.flatMap((s) => s.choices.flatMap((c) => (c.fight ? [c.fight] : []))) : [];
/** From which level the main line speaks of the one whose story this is: as his record says, or as the errand wants, and well above that where it comes to blows. */
export function levelOf(quest: string): number {
  const own = WORTH[quest]?.lv; if (own) return own;
  let need = 0; for (let q = C.quests.get(quest), i = 0; q && i < 12; q = q.needs ? C.quests.get(q.needs) : undefined, i++) need = Math.max(need, (q.minExp ?? 0) * (foesOf(q).length ? 1.6 : 1));
  return Math.max(1, levelAt(Math.ceil(need)));
}
/** The least 經驗 of a level. */
export const expAt = (lv: number): number => Math.ceil(lv ** 3 / 10);
let floors: Map<string, number> | undefined;
/** The level an errand is spoken of from: its own, or that of the book it belongs to (`SagaDef.lv`: tales of immortals are not for one who has just learnt to stand). It may be taken earlier by whoever finds it himself. */
export function fitLevel(q: QuestDef): number {
  if (!floors) { floors = new Map(); for (const s of C.sagas.list()) if (s.lv) for (const c of s.chapters) for (const id of c.quests ?? []) floors.set(id, Math.min(s.lv, floors.get(id) ?? s.lv)); }
  return Math.max(levelOf(q.id), floors.get(q.id) ?? 1);
}
/** So many levels between are nothing to speak of; from so many on it is far too much. */
export const NEAR = 5, FAR = 20;
/** The level his arts are really at: the mean of the four a fight is made of, each with the special art laid on it. 經驗 only says how far they may go. */
export function artLevel4(m: Martial): number {
  const hit = Math.max(...C.skills.filter((s) => !s.basic && !s.art && (!!s.weapon || s.id === "unarmed")).map((s) => effLevel(m, s.id)), 0);
  return Math.round((hit + effLevel(m, "dodge") + effLevel(m, "parry") + effLevel(m, "force")) / 6);
}
/** Told to one whose arts are far behind his level (owner 2026-12-31: 「我 30 級，又打唔贏」; tools/life.mjs: most of whom the main line led were). "" when they are not. */
export function lagWord(m: Martial, short = LAG): string {
  const lv = levelAt(m.exp), art = artLevel4(m); return lv < 20 || art >= lv * short ? "" : tr("（你的等級是 {0}，功夫卻只有約 {1} 級。潛能還有 {2}，去找師父學、自己練，落後越多，學得越快。）", lv, art, m.pot);
}
/** Below this part of his level they lag. */
export const LAG = 0.7;
/** Nobody is kept from anything for his level (owner 2026-12-31: 「甚至一出生去挑戰最後都可以，但要提醒差距太大」): he is told how far beyond him it is. "" when it is not. */
export function gapWarn(p: Player, q: QuestDef): string {
  const m = p.martial; if (!m) return ""; const lv = levelAt(m.exp), fit = fitLevel(q), d = fit - lv, asked = (m.lives ?? []).length;
  const gap = d < NEAR ? "" : tr("（差距：這件事約 {0} 級的人去才合適，你現在約 {1} 級。{2}）", fit, lv, d >= FAR ? tr("差得太遠，多半要吃大虧。要去也可以。") : tr("會有點吃力。要去也可以。"));
  const lag = foesOf(q).length || q.dream ? lagWord(m, 0.85) : "", sum = [gap, lag].filter(Boolean).join("\n");
  return sum + (q.dream && lastShort(p) ? (sum ? "\n" : "") + tr("（你問過 {0} 個人「這一生，為的是什麼」。不到 {1} 個，最後那一戰，他們會一齊上，一定打不過。）", asked, LAST_LIVES + 1) : "");
}
/** What makes one somebody else (a 修士, an office, the throne) is a matter of standing, not of order, and keeps its threshold: else a birth with 仙緣 would be worth nothing. How much is wanted, if one has not got it. */
export function wants(p: Player, q: QuestDef): number | undefined {
  const r = q.reward, need = q.minExp ?? 0; if ((p.martial?.exp ?? 0) >= need) return undefined;
  return r.cultivator || r.degree || r.throne ? need : undefined;
}
