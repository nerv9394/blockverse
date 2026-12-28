// 夢 (data/dream.ts): the body of a master is lent for one bout. What one is, and has, is laid aside whole and put back on waking, so nothing of the dream stays, however it ends (woken, the
// line dropped, the page closed). Two of the old man's 絕招 come at set heartbeats, so that everybody meets the answering of them at least twice.
import { C } from "../content.js";
import { DREAM_AS, DREAM_COACH, DREAM_ENDS, DREAM_KITS, DREAM_OPENS, DREAM_ROOM, DREAM_SIGHTS, DREAM_WAKES, DREAM_WINDUP, type DreamKit } from "../data/dream.js";
import type { Action, Game, Player, Result } from "../game.js";
import { newMartial, type Martial } from "../martial.js";
import { t as tr } from "../i18n.js";
import { dress } from "./arena.js";
import { answerOf } from "./body.js";

export interface Dream { was: Martial; inv: Record<string, number>; x: number; y: number; /** -1 face to face, 0 the bout, then the sights. */ page: number; since: number }
/** From here on one may walk up by oneself (`QuestDef.dream`). */
export const DREAM_UP = 300_000;
export const DREAM_EXP = 3_000_000, DREAM_BEATS = 26;
/** His 氣: enough that the bout lasts until his third trick, however well one hits. */
const HIS = 26_000;
/** When he gathers himself, and for which of his moves. */
const WINDUPS: Record<number, [skill: string, i: number]> = { 4: ["longdanqiang", 0], 13: ["spear", 1], 20: ["spear", 2] };
/** What one may do in a dream; everything else waits until one is awake. */
const MAY = new Set(["dream", "perform", "answer", "stance", "tick", "presence", "create", "admit", "restore", "stand"]);

export function dreamRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "dream") return !p.dream || MAY.has(a.type) ? undefined : a.type === "halt" ? wake(g, p) : { ok: false, message: tr("你在夢裡，手腳不太聽話。（按「醒來」就回去了。）") };
  const m = p.martial;
  if (!m) return { ok: false, message: tr("做不到。") };
  if (a.op === "wake") return p.dream ? wake(g, p) : { ok: false, message: tr("你醒著。") };
  if (a.op === "next") {
    if (p.dream?.page === -1) {
      const s = g.npcs.get(m.trial?.npc ?? "");
      if (!s?.m) return wake(g, p);
      const kit = DREAM_KITS.find((k) => k.id === a.id);
      if (kit) take(p, kit);
      p.dream.page = 0; p.dream.since = g.time;
      m.fight = { target: s.id, kill: false }; s.m.fight = { target: p.id, kill: false };
      return { ok: true, message: (kit?.looks ? tr(kit.looks) + "\n" : "") + tr("你往前走了一步。雪停在半空。") };
    }
    if (!p.dream || p.dream.page < 1) return { ok: false, message: tr("做不到。") };
    if (p.dream.page >= DREAM_SIGHTS.length) return wake(g, p);
    turn(g, p); return { ok: true };
  }
  if (p.dream) return { ok: false, message: tr("你已經在夢裡了。") };
  if (m.fight || m.night || m.trial || m.busy || m.journey || m.faint || m.battle) return { ok: false, message: tr("現在不是做夢的時候。") };
  const at = g.world.places.findRoom(DREAM_ROOM), s = [...g.npcs.values()].find((x) => x.id.startsWith("mengren-") && !x.m?.fight && ![...g.players.values()].some((o) => o.martial?.trial?.npc === x.id));
  if (!at || !s) return { ok: false, message: tr("今晚做夢的人太多了，等一會再睡。") };
  p.dream = { was: m, inv: p.inventory, x: p.x, y: p.y, page: -1, since: g.time };
  const d = p.martial = newMartial(p.character!.attrs), lv = 420;
  d.exp = DREAM_EXP; d.cultivator = true; d.realm = C.realms.size - 2; d.rankTold = 99; d.threadTold = [...(m.threadTold ?? [])]; d.quests = { done: {} };
  d.skills = Object.fromEntries(["unarmed", "dodge", "parry", "force", "wuleifa"].map((id) => [id, { lv, pts: 0 }]));
  d.maxNeili = d.neili = 6000; d.jiali = 0;
  for (const k of ["qi", "jing", "shen"] as const) d[k].max = d[k].eff = d[k].cur = k === "qi" ? 9000 : 2500;
  take(p, DREAM_KITS[0]!);
  p.x = at.x; p.y = at.y;
  dress(s, C.npcs.get(s.id)!, DREAM_EXP, C.skills.get("longdanqiang")!, tr(DREAM_AS));
  s.x = p.x; s.y = p.y; delete s.dead; s.m!.qi.max = s.m!.qi.eff = s.m!.qi.cur = HIS; s.m!.pfCool = 999;
  d.trial = { kind: "dream", npc: s.id, n: 0 };
  return { ok: true, message: tr(DREAM_OPENS) };
}
/** Armed with this, and dressed; the two arts that go with it, and the thunder. */
function take(p: Player, k: DreamKit): void {
  const d = p.martial!, basic = C.items.get(k.weapon)!.weapon!.kind, lv = d.skills.force!.lv;
  for (const id of [basic, ...k.arts]) d.skills[id] = { lv, pts: 0 };
  d.enabled = { [basic]: k.arts[0]!, parry: k.arts[1]!, force: "wuleifa" };
  p.inventory = Object.fromEntries([k.weapon, k.wear, ...Object.values(k.worn)].map((id) => [id, 1])); d.wield = k.weapon; d.wear = k.wear; d.worn = { ...k.worn };
}
/** The next sight. */
function turn(g: Game, p: Player): void {
  const d = p.dream!, view = DREAM_SIGHTS[d.page++], at = g.world.places.findRoom(view.room);
  d.since = g.time;
  if (at) { p.x = at.x; p.y = at.y; }
  g.emit({ to: p.id, text: `${tr(view.text)}\n${tr(view.how)}`, scene: true });
}
/** The old man goes back to where dreams are kept. */
function rest(g: Game, p: Player): void {
  const id = p.martial?.trial?.kind === "dream" ? p.martial.trial.npc : undefined, s = id ? g.npcs.get(id) : undefined;
  if (s) { delete s.m; delete s.as; delete s.arms; const h = g.homeOf(C.npcs.get(s.id)!); if (h) { s.x = h.x; s.y = h.y; } }
}
/** Awake: what one was is put back, whole. */
export function laidBack(p: Player): void {
  const d = p.dream!;
  p.martial = d.was; p.inventory = d.inv; p.x = d.x; p.y = d.y;
  delete p.dream;
}
export function wake(g: Game, p: Player): Result {
  rest(g, p); laidBack(p);
  // he promised to keep the bout for one who walks up: whoever is able to is told where
  const up = p.martial!.exp >= DREAM_UP && !Object.keys(p.martial!.quests?.done ?? {}).some((id) => C.quests.get(id)?.dream);
  return { ok: true, message: tr(DREAM_WAKES) + (up ? "\n" + tr("（你已經走得上去了。華山雲臺峰，丹房門口。）") : "") };
}
/** Each heartbeat. */
export function dreamBeat(g: Game, p: Player): void {
  const d = p.dream, m = p.martial;
  if (!d || !m) return;
  if (p.away || g.time - d.since > (d.page ? 300 : 120)) { g.emit({ to: p.id, text: wake(g, p).message!, scene: true }); return; }
  if (d.page) return;
  const t = m.trial, foe = t ? g.npcs.get(t.npc) : undefined, n = g.time - d.since;
  const him = foe?.m, over = !t || !him || m.fight?.target !== t.npc || n >= DREAM_BEATS || m.qi.cur < m.qi.max * 0.15 || him.qi.cur < him.qi.max * 0.15;
  if (over) {
    rest(g, p); delete m.trial; delete m.fight; delete m.faint; delete m.stun; delete m.conditions;
    g.emit({ to: p.id, text: tr(DREAM_ENDS), scene: true });
    turn(g, p);
    return;
  }
  m.neili = Math.max(m.neili, 1500);
  if (DREAM_COACH[n]) g.emit({ to: p.id, text: tr(DREAM_COACH[n]) });
  const w = WINDUPS[n], move = w && C.skills.get(w[0])?.performs?.[w[1]];
  if (w && move && him && !him.windup) { delete him.stun; him.windup = { skill: w[0], i: w[1], left: 4 }; g.emit({ to: p.id, text: tr(DREAM_WINDUP[answerOf(move)]) }); }
}
