// People live by the same rules as players (owner 2026-12-23: 「npc 要同玩家一樣，玩家離線可以成為 npc」).
//  - An NPC remembers who did what to him, likes or dislikes one for it, may be examined in his arts and taught new ones, and practises by himself.
//  - A player whose link is gone lives on as one of the people: he can be spoken to, sparred with and given things, never killed or robbed, and
//    hears on coming back what happened meanwhile. Whoever would rather not turns it off (`stand`).
// All of it is state of this world (`Game.lives`, `Player.stand`); the written records of people (C.npcs) are never changed.
import { wareRate } from "./stuff.js";
import { forHim } from "./trade.js";
import { C } from "../content.js";
import type { Action, Game, NpcState, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";
import { canRaise, neiliCap, effLevel, skillLevel, rankOf, type Martial } from "../martial.js";
import type { Fighter } from "../combat.js";
import type { NpcDef } from "../npcs.js";
import { improve, skillName, type PerformDef, type SkillDef } from "../skills.js";
import { clockAt } from "../time.js";
import { hearers, relation } from "./ties.js";

export type Deed = "gift" | "won" | "lost" | "killed" | "errand" | "taught" | "exam" | "pupil" | "talk" | "heard";
/** Something a player did, as the person remembers it; `n` times. `what`: an item, an errand or a skill id. */
export interface Memory { who: string; name: string; deed: Deed; what?: string; n: number; t: number }
/** What a person has been through in this world. `exp`: experience won since; `arts`: what players taught. */
export interface Life { mem: Memory[]; likes: Record<string, number>; exp?: number; arts?: { skill: string; lv: number; by: string }[]; day?: number }
/** An offline player among the people: since when, and what to tell when back. */
export interface Stand { since: number; day: number; x: number; y: number; news: Memory[] }

export const MEM_MAX = 8, LIKES_MAX = 40, ARTS_MAX = 2, NEWS_MAX = 12;
/** Offline characters stay this many days at most, and no more than so many at once: the square must not fill with sleepers. */
export const STAND_DAYS = 7, STAND_MAX = 20;
const WARMTH: Record<Deed, number> = { gift: 4, won: 1, lost: 1, killed: -40, errand: 6, taught: 10, exam: 1, pupil: 15, talk: 0, heard: 0 };
const own = <T>(o: Record<string, T>, k: string): T | undefined => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined);
const levelCap = (exp: number) => { let lv = 0; while (canRaise(lv + 1, exp)) lv++; return lv; };

function note(list: Memory[], p: Player, deed: Deed, what: string | undefined, t: number, max: number): void {
  const old = list.find((x) => x.who === p.id && x.deed === deed && x.what === what);
  if (old) { old.n++; old.t = t; old.name = p.name; list.push(...list.splice(list.indexOf(old), 1)); return; }
  list.push({ who: p.id, name: p.name, deed, ...(what ? { what } : {}), n: 1, t });
  if (list.length > max) list.shift();
}
/** Person `id` (an NPC, or a player away from the screen) will remember that. */
export function remember(g: Game, id: string, p: Player, deed: Deed, what?: string): void {
  const away = g.players.get(id);
  if (away) { if (away.stand && away !== p) note(away.stand.news, p, deed, what, g.time, NEWS_MAX); return; }
  const def = C.npcs.get(id);
  if (!def || def.beast || def.arena || def.tale) return;
  const l = (g.lives[id] ??= { mem: [], likes: {} }), was = own(l.likes, p.id) ?? 0;
  // the same kindness over and over warms less
  const again = l.mem.find((x) => x.who === p.id && x.deed === deed)?.n ?? 0, w = WARMTH[deed], d = w > 0 ? Math.max(again > 5 ? 0 : 1, w - again) : w;
  like(l, p.id, was + d);
  note(l.mem, p, deed, what, g.time, MEM_MAX);
  if (Math.abs(d) >= 4) spread(g, id, p, d);
}
export function like(l: Life, uid: string, n: number): void {
  l.likes[uid] = Math.max(-100, Math.min(100, n));
  const ids = Object.keys(l.likes);
  if (ids.length > LIKES_MAX) delete l.likes[ids.reduce((a, b) => (Math.abs(l.likes[b]) < Math.abs(l.likes[a]) ? b : a))];
}
/** Word gets round (owner 2026-12-23: 「可以一對多，或者某種關係連繫？」): those bound to him take a share of it to heart, his enemies the other way about. One step and no
 *  further; hearsay alone makes a friend up to 30 and an enemy down to -60. */
function spread(g: Game, id: string, p: Player, d: number): void {
  const good: string[] = [], bad: string[] = [];
  for (const { who, share } of hearers(id)) {
    const n = Math.trunc(d * share);
    if (!n || who.arena || who.tale) continue;
    const l = (g.lives[who.id] ??= { mem: [], likes: {} }), was = own(l.likes, p.id) ?? 0, now = n > 0 ? Math.max(was, Math.min(30, was + n)) : Math.min(was, Math.max(-60, was + n));
    if (now === was) continue;
    like(l, p.id, now);
    // `what`: whom it was done to, and whether it was a kindness
    if (Math.abs(n) >= 2) { note(l.mem, p, "heard", `${id}${d > 0 ? "+" : "-"}`, g.time, MEM_MAX); (n > 0 ? good : bad).push(tr(who.name)); }
  }
  const few = (x: string[]) => x.slice(0, 3).join(tr("、")) + (x.length > 3 ? tr("等人") : "");
  const line = [good.length ? tr("{0}聽說了，對你添了幾分好感。", few(good)) : "", bad.length ? tr("{0}聽說了，對你添了幾分惡感。", few(bad)) : ""].filter(Boolean).join("");
  if (line) g.emit({ to: p.id, text: tr("（{0}）", line) });
}
/** Whom a "heard" memory is of, how it stands to the one who heard, and whether it was a kindness. */
function heardOf(id: string, x: Memory): { name: string; foe: boolean; kind: boolean } {
  const whom = (x.what ?? "").slice(0, -1);
  return { name: tr(C.npcs.get(whom)?.name ?? "有人"), foe: relation(id, whom)?.as === "foe", kind: (x.what ?? "").endsWith("+") };
}
/** A talk went well or badly: words alone make no friend beyond 15, though they can make an enemy. */
export function warm(g: Game, id: string, uid: string, mood: number): void {
  const def = C.npcs.get(id);
  if (!def || def.beast || def.arena || def.tale) return;
  const l = (g.lives[id] ??= { mem: [], likes: {} }), was = own(l.likes, uid) ?? 0;
  if (mood > 0 ? was < 15 : was > -30) l.likes[uid] = mood > 0 ? Math.min(15, was + mood) : Math.max(-30, was + mood * 2);
}
export const likes = (g: Game, id: string, uid: string): number => own(own(g.lives, id)?.likes ?? {}, uid) ?? 0;
/** How he feels about this player: "+" a friend, "-" a grudge, "" neither. */
export const feeling = (g: Game, id: string, uid: string): "+" | "-" | "" => { const n = likes(g, id, uid); return n >= 20 ? "+" : n <= -20 ? "-" : ""; };
/** What a thing costs you from him: a friend takes a tenth off, one with a grudge asks a fifth more. */
export function priceTo(g: Game, id: string, uid: string, price: number, item?: string): number {
  // (a friend's tenth and a full market's are not both to be had: a thing must never be cheaper than what a pawnbroker gives for it)
  const f = feeling(g, id, uid), full = item ? wareRate(g, id, item) : 1, p = f === "+" ? price * (full < 1 ? 0.9 : 0.9 * full) : f === "-" ? price * 1.2 * full : price * full, m = g.players.get(uid)?.martial;
  return p <= 0 ? 0 : m ? forHim(g, m, id, p, true) : Math.max(1, Math.ceil(p)); // and what one who can fight is squeezed by, and what was agreed on today (rules/trade.ts)
}
/** He bears you such a grudge that he will not teach you, till you have made it up to him. */
export const spurned = (g: Game, id: string, uid: string): boolean => likes(g, id, uid) <= -40;
/** One memory in words (for the AI, and for the news a player hears). */
export function deedText(x: Memory, me = false): string {
  const thing = x.deed === "errand" ? C.quests.get(x.what ?? "")?.name : x.deed === "taught" || x.deed === "exam" ? skillName(x.what ?? "") : x.what === "money" ? tr("錢") : C.items.get((x.what ?? "").split("~")[0])?.name;
  const n = x.n > 1 ? tr("（{0} 次）", x.n) : "", to = me ? tr("你") : tr("他");
  switch (x.deed) {
    case "gift": return tr("{0}送了{1}{2}", x.name, to, thing ?? tr("東西")) + n;
    case "won": return tr("{0}和{1}比試，贏了", x.name, to) + n;
    case "lost": return tr("{0}和{1}比試，輸了", x.name, to) + n;
    case "killed": return tr("{0}對{1}下過毒手", x.name, to) + n;
    case "errand": return tr("{0}替{1}辦成了「{2}」", x.name, to, thing ?? "") + n;
    case "taught": return tr("{0}教過{1}{2}", x.name, to, thing ?? "") + n;
    case "exam": return tr("{0}考過{1}{2}", x.name, to, thing ?? "") + n;
    case "pupil": return tr("{0}拜了{1}為師", x.name, to);
    case "heard": { const h = heardOf("", x); return h.kind ? tr("聽說{0}幫過{1}", x.name, h.name) : tr("聽說{0}對{1}下過毒手", x.name, h.name); }
    default: return tr("{0}找{1}說過話", x.name, to) + n;
  }
}
export const memoriesOf = (g: Game, id: string, uid: string): Memory[] => (own(g.lives, id)?.mem ?? []).filter((x) => x.who === uid);

/** What he says of it to your face: written lines, no AI. Null if you never crossed his path. */
function recollect(g: Game, def: NpcDef, p: Player): string | null {
  const x = memoriesOf(g, def.id, p.id).at(-1);
  if (!x) return null;
  const thing = x.deed === "errand" ? C.quests.get(x.what ?? "")?.name ?? "" : x.deed === "taught" || x.deed === "exam" ? skillName(x.what ?? "") : x.what === "money" ? tr("銀錢") : C.items.get((x.what ?? "").split("~")[0])?.name ?? tr("東西");
  switch (x.deed) {
    case "gift": return tr("{0}看見{1}，眼睛一亮：「你送的{2}，我還記著呢。」", def.name, p.name, thing);
    case "won": return tr("{0}朝{1}抱了抱拳：「上回輸給你，我心服口服。改天再討教。」", def.name, p.name);
    case "lost": return tr("{0}打量{1}一眼：「上回那一場，你的根基還差一點。練得怎麼樣了？」", def.name, p.name);
    case "killed": return tr("{0}一見{1}，臉色就變了，往後退了兩步：「是你……你還敢來！」", def.name, p.name);
    case "errand": return tr("{0}向{1}點點頭：「「{2}」那件事，多虧有你。」", def.name, p.name, thing);
    case "taught": return tr("{0}見了{1}，恭恭敬敬行了一禮：「你教的{2}，我每天都在練。」", def.name, p.name, thing);
    case "exam": return tr("{0}看見{1}，不由得站直了些：「又來考我的{2}？」", def.name, p.name, thing);
    case "pupil": return tr("{0}看著{1}：「功夫不要擱下。」", def.name, p.name);
    case "heard": {
      const h = heardOf(def.id, x);
      return h.foe ? (h.kind ? tr("{0}瞟了{1}一眼：「聽說你跟{2}走得很近？哼。」", def.name, p.name, h.name) : tr("{0}看見{1}，咧嘴一笑：「聽說你教訓了{2}？痛快！」", def.name, p.name, h.name))
        : h.kind ? tr("{0}向{1}拱拱手：「你幫過{2}，我都聽說了。{2}的朋友，就是我的朋友。」", def.name, p.name, h.name) : tr("{0}瞪著{1}：「你對{2}下的毒手，這筆帳我記著！」", def.name, p.name, h.name);
    }
    default: return null;
  }
}
/** p walks in: now and then someone who knows him speaks up. */
export function greetAgain(g: Game, p: Player, busy: Set<string>): void {
  for (const n of g.npcsAt(p.x, p.y)) {
    if (busy.has(n.s.id) || n.s.m?.fight || n.s.m?.faint || !memoriesOf(g, n.def.id, p.id).length) continue;
    const k = `kin:${p.id}`;
    if ((n.s.cool?.[k] ?? 0) > g.time || g.rand() >= 0.4) continue;
    (n.s.cool ??= {})[k] = g.time + 300;
    const line = recollect(g, n.def, p);
    if (line) { g.emit({ at: [p.x, p.y], text: line }); return; }
  }
}
export const REMEMBER_WORDS = /記得|認得|記唔記得|識唔識我|remember|recognis|recogniz|know me/i;
/** 「你記得我嗎」, answered from memory. */
export function remembers(g: Game, def: NpcDef, p: Player): string {
  return recollect(g, def, p) ?? tr("{0}端詳了{1}半天，搖搖頭：「面生得很，我們見過嗎？」", def.name, p.name);
}

// ---------- arts: what a person knows, grown the way a player's are ----------

/** Experience he may still win here: small folk up to 3,000, the seasoned a tenth of what they have. */
const expRoom = (def: NpcDef): number => Math.max(3_000, Math.floor((def.exp ?? 0) / 10));
/** His strength as the record has it, plus what he has learnt in this world. */
export function grownUp(g: Game, def: NpcDef, m: Martial): Martial {
  const l = own(g.lives, def.id);
  if (!l) return m;
  m.exp += Math.min(expRoom(def), l.exp ?? 0);
  for (const a of l.arts ?? []) {
    const sk = C.skills.get(a.skill);
    if (!sk || (m.skills[a.skill]?.lv ?? 0) >= a.lv) continue;
    m.skills[a.skill] = { lv: a.lv, pts: 0 };
    for (const b of sk.basic ?? []) if (m.skills[b] && !m.enabled[b]) m.enabled[b] = a.skill;
  }
  return m;
}
const foeOfErrands = new Set<string>();
const teachable = (def: NpcDef): boolean => {
  if (!foeOfErrands.size) for (const q of C.quests.list()) if ("kill" in q.goal) foeOfErrands.add(q.goal.kill.npc);
  return !def.beast && !def.arena && !def.tale && !def.aggressive && !def.punisher && !foeOfErrands.has(def.id);
};
/** The arts p could pass on to him now. */
export function teachList(g: Game, p: Player, def: NpcDef): string[] {
  const m = p.martial;
  if (!m || !teachable(def)) return [];
  const has = own(g.lives, def.id)?.arts ?? [];
  return Object.keys(m.skills).filter((id) => {
    const sk = C.skills.get(id), lv = m.skills[id].lv;
    if (!sk || sk.art || sk.cultivator || lv < 20 || (def.skills?.[id] ?? 0) >= lv / 2) return false;
    return has.some((a) => a.skill === id) || has.length < ARTS_MAX;
  });
}
/** The arts he can be examined in. */
export const examList = (g: Game, def: NpcDef): string[] => (def.beast || def.arena || def.tale ? [] : [...new Set([...Object.keys(def.skills ?? {}), ...(own(g.lives, def.id)?.arts ?? []).map((a) => a.skill)])]);

function teach(g: Game, p: Player, s: NpcState, def: NpcDef, skill: string): Result {
  const m = p.martial!, sk = C.skills.get(skill);
  if (!sk || !m.skills[skill]) return { ok: false, message: tr("你自己都不會這門功夫。") };
  if (!teachable(def)) return { ok: false, message: tr("{0}沒有要跟你學的意思。", def.name) };
  if (s.m?.fight || m.fight) return { ok: false, message: tr("正在打鬥，還教什麼！") };
  if (feeling(g, def.id, p.id) === "-") return { ok: false, message: tr("{0}冷冷地說：「你教的，我可不敢學。」", def.name) };
  if (!teachList(g, p, def).includes(skill)) {
    const l = own(g.lives, def.id);
    return { ok: false, message: m.skills[skill].lv < 20 ? tr("你的{0}還不到家（要 20 級），教人會誤人子弟。", sk.name) : (l?.arts?.length ?? 0) >= ARTS_MAX ? tr("{0}苦笑：「我這點記性，兩門已經學不過來了。」", def.name) : tr("{0}的{1}已經不用你教。", def.name, sk.name) };
  }
  if (m.pot < 5) return { ok: false, message: tr("教人要花心思（5 點潛能），你的潛能不夠。") };
  if (m.jing.cur < 20) return { ok: false, message: tr("你精神不夠，先休息一下吧。") };
  m.pot -= 5; m.jing.cur -= 20;
  const l = (g.lives[def.id] ??= { mem: [], likes: {} }), arts = (l.arts ??= []);
  let a = arts.find((x) => x.skill === skill);
  if (!a) arts.push(a = { skill, lv: Math.max(1, def.skills?.[skill] ?? 0), by: p.name });
  l.exp = Math.min(expRoom(def), (l.exp ?? 0) + 40);
  const cap = Math.min(Math.floor(m.skills[skill].lv / 2), levelCap((def.exp ?? 0) + l.exp)), up = a.lv < cap;
  if (up) a.lv++;
  if (s.m) s.m = refresh(g, def, s.m);
  // to teach is to learn: a little
  improve(m, skill, 5);
  remember(g, def.id, p, "taught", skill);
  g.room(p, tr("{0}一招一式地教{1}{2}。", p.name, def.name, sk.name));
  return { ok: true, message: tr("你一招一式地教{0}{1}。", def.name, sk.name) + (up ? tr("他學會了一點（{0} 級）。往後他自己也會練。", a.lv) : tr("他已經練到現在能到的地步（{0} 級），要慢慢磨。", a.lv)) };
}
/** Same wounds and 氣, new skills. */
function refresh(g: Game, def: NpcDef, old: Martial): Martial {
  const n = g.martialOf(def);
  for (const k of ["qi", "jing", "shen"] as const) n[k] = { ...n[k], cur: Math.min(old[k].cur, n[k].max), eff: Math.min(old[k].eff, n[k].max) };
  return { ...n, ...(old.fight ? { fight: old.fight } : {}), ...(old.faint ? { faint: old.faint } : {}), ...(old.conditions ? { conditions: old.conditions } : {}) };
}
function exam(g: Game, p: Player, s: NpcState, def: NpcDef, skill: string): Result {
  const m = p.martial!, sk = C.skills.get(skill), his = g.martialOf(def).skills[skill]?.lv ?? 0, mine = m.skills[skill]?.lv ?? 0;
  if (!sk) return { ok: false, message: tr("沒有這門功夫。") };
  if (def.beast || def.arena || def.tale) return { ok: false, message: tr("這考不了。") };
  if (s.m?.fight || s.m?.faint || m.fight) return { ok: false, message: tr("現在不是考武功的時候。") };
  if (feeling(g, def.id, p.id) === "-") return { ok: false, message: tr("{0}冷笑：「憑你也來考我？」", def.name) };
  g.room(p, tr("{0}出題，考一考{1}的{2}。", p.name, def.name, sk.name));
  remember(g, def.id, p, "exam", skill);
  const head = tr("你出題考{0}的{1}。\n", def.name, sk.name);
  if (!his) return { ok: true, message: head + tr("{0}比劃了兩下，自己先笑了：「這個我真的不會。你肯教，我就肯學。」", def.name) };
  if (!mine) return { ok: true, message: head + tr("{0}從頭使了一遍。你沒學過這門功夫，只覺得好看，說不出好在哪裡。", def.name) };
  if (his > mine) return { ok: true, message: head + tr("{0}隨手一使，處處都在你料想之外（{1} 級，在你之上）。與其考他，不如請教他。", def.name, his) };
  const pass = g.rand() < 0.35 + his / Math.max(1, mine) / 2, a = own(g.lives, def.id)?.arts?.find((x) => x.skill === skill);
  if (pass && a && a.lv < Math.min(Math.floor(mine / 2), levelCap((def.exp ?? 0) + (own(g.lives, def.id)?.exp ?? 0)))) { a.lv++; if (s.m) s.m = refresh(g, def, s.m); }
  return { ok: true, message: head + (pass ? tr("{0}一口氣使完，收勢站定，只有額頭見汗。你挑不出大毛病（{1} 級）。", def.name, his) : tr("{0}使到一半，腳下一亂，紅著臉停了下來。你指點了他幾處（{1} 級）。", def.name, his)) };
}
/** Once a day in the world, whoever was taught something practises it. */
export function practiseAll(g: Game): void {
  const day = clockAt(g.time).day;
  for (const [id, l] of Object.entries(g.lives)) {
    const def = C.npcs.get(id);
    if (!def || !l.arts?.length || l.day === day) continue;
    l.day = day;
    l.exp = Math.min(expRoom(def), (l.exp ?? 0) + 60);
    const cap = levelCap((def.exp ?? 0) + l.exp);
    for (const a of l.arts) if (a.lv < Math.min(60, cap)) a.lv++;
  }
}

// ---------- players away from the screen ----------

/** An offline player as one of the people, for whoever needs a person's record (mindtalk.ts). What he wrote of himself is his looks. */
export function asPerson(p: Player): NpcDef {
  const c = p.character!, m = p.martial;
  return { id: `@${p.id}`, name: p.name, ...(p.nick ? { title: p.nick } : {}), ids: [], gender: c.gender === "female" ? "female" : "male", desc: c.desc || tr("一位行走江湖的人。"), home: { tile: "" }, ask: {},
    tags: [m ? rankOf(m.exp, m) : "", m?.master ? tr("{0}的弟子", C.npcs.get(m.master)?.name ?? "") : "", C.races.get(c.race)?.name ?? ""].filter(Boolean) };
}
/** The offline player of that name on p's tile. */
export function standIn(g: Game, p: Player, word: string): Player | undefined {
  const w = word.trim();
  return [...g.players.values()].find((o) => o !== p && !!o.stand && !!o.character && !o.gone && o.x === p.x && o.y === p.y && (o.name === w || o.id === w));
}
/** The link has been gone a while: he takes up his place among the people, or fades if he would rather. */
export function takePlace(g: Game, p: Player): boolean {
  if (p.noStand || !p.martial || !p.character) return false;
  const others = [...g.players.values()].filter((o) => o.stand && !o.gone);
  if (others.length >= STAND_MAX) { const old = others.reduce((a, b) => (b.stand!.since < a.stand!.since ? b : a)); old.gone = true; }
  const m = p.martial;
  delete m.fight; delete m.busy; delete m.journey; delete m.faint; delete p.team; delete p.teamAsk; delete p.follow; delete p.offer;
  for (const q of [m.jing, m.qi, m.shen]) { q.eff = q.max; q.cur = q.max; }
  // out in the wilds or in a cellar is no place to be left standing
  if (g.world.placeAt(p.x, p.y)?.place !== g.world.placeAt(g.world.places.spawnSpot()?.x ?? 0, g.world.places.spawnSpot()?.y ?? 0)?.place) {
    const spot = g.world.places.respawnSpot(); if (spot) { p.x = spot.x; p.y = spot.y; }
  }
  p.stand = { since: g.time, day: g.mindDay, x: p.x, y: p.y, news: [] };
  g.emit({ at: [p.x, p.y], not: [p.id], text: tr("{0}找了個地方坐下，像鎮上的人一樣過起日子來。（離線）", p.name) });
  return true;
}
/** Each beat: those who stay stroll about the town, practise a little, and leave after so many days. */
export function standBeat(g: Game): void {
  for (const p of g.players.values()) {
    if (!p.stand || p.gone || !p.martial) continue;
    if (g.mindDay && p.stand.day && g.mindDay - p.stand.day > STAND_DAYS) { p.gone = true; g.emit({ at: [p.x, p.y], not: [p.id], text: tr("{0}收拾行裝，出遠門去了。", p.name) }); continue; }
    const m = p.martial;
    if (m.fight || m.faint) continue;
    if (g.time % 150 === 0) { const cap = neiliCap(Math.max(effLevel(m, "force"), skillLevel(m, "force")), m); if (m.maxNeili < cap) m.maxNeili = Math.min(cap, m.maxNeili + Math.max(1, Math.floor(cap / 200))); m.neili = m.maxNeili; }
    if (g.rand() < 0.01) {
      const d = ([[0, 1], [0, -1], [1, 0], [-1, 0]] as const)[Math.floor(g.rand() * 4)], x = p.x + d[0], y = p.y + d[1];
      if (Math.abs(x - p.stand.x) + Math.abs(y - p.stand.y) <= 2 && g.world.isTown(x, y) && C.tiles.get(g.world.get(x, y))?.walkable) {
        g.emit({ at: [p.x, p.y], text: tr("{0}踱著步子走開了。", p.name) }); p.x = x; p.y = y; g.emit({ at: [x, y], not: [p.id], text: tr("{0}踱著步子走了過來。", p.name) });
      }
    }
  }
}
/** Back at the screen: what there is to tell waits in `news` until he does something. */
export function comeBack(p: Player): void {
  if (p.stand) { if (p.stand.news.length) p.news = p.stand.news; if (p.martial) delete p.martial.fight; }
  delete p.stand;
}
const LETHAL = new Set<Action["type"]>(["kill", "backstab", "charge", "berserk", "steal", "perform", "team", "follow", "guard", "offer", "deal"]);

export function kinRules(g: Game, p: Player, a: Action): Result | undefined {
  if (p.news && a.type !== "presence") delete p.news;
  if (a.type === "stand") { if (a.on) delete p.noStand; else p.noStand = true; return { ok: true, message: a.on ? tr("你離線以後，角色會留在鎮上，像其他人一樣過日子。") : tr("你離線以後，角色會消失，等你回來。") }; }
  if (a.type === "teach" || a.type === "exam") {
    const n = g.findNpc(p, a.target);
    if (!n) return { ok: false, message: tr("這裡沒有這個人。") };
    return a.type === "teach" ? teach(g, p, n.s, n.def, a.skill) : exam(g, p, n.s, n.def, a.skill);
  }
  if (LETHAL.has(a.type) && "target" in a && typeof a.target === "string" && !g.findNpc(p, a.target)) {
    const o = standIn(g, p, a.target);
    if (o) return { ok: false, message: tr("{0}離線了，只能說話、比試和送東西。", o.name) };
  }
  return undefined;
}

// ---------- for one's life (owner 2026-12-23: 「npc 如有面對殺會組最強招式」) ----------

/** What a special move is worth, roughly: its blows, their weight, and a foe who cannot strike back. */
export const moveWorth = (p: PerformDef): number => (p.hits ?? 1) * (1 + (p.dmg ?? 0) / 100 + (p.hit ?? 0) / 300) + (p.stun ? 0.6 : 0) + (p.condition ? 0.3 : 0);
/** Someone means to kill him: he puts together the best he knows (the strongest art on each basic, more 內力 behind each blow). A friendly bout he
 *  fights as he always does. */
export function lastStand(g: Game, a: Fighter, foe: Fighter): void {
  const m = a.m, def = C.npcs.get(a.id);
  if (m.ready || !def || def.beast) return;
  m.ready = { enabled: { ...m.enabled }, jiali: m.jiali };
  const kind = a.weapon?.kind ?? null, best = (basic: string, fits: (s: SkillDef) => boolean) => {
    const own = Object.keys(m.skills).map((id) => C.skills.get(id)).filter((s): s is SkillDef => !!s?.basic?.includes(basic) && !s.art && fits(s))
      .sort((x, y) => m.skills[y.id].lv - m.skills[x.id].lv || Math.max(0, ...(y.performs ?? []).map(moveWorth)) - Math.max(0, ...(x.performs ?? []).map(moveWorth)))[0];
    if (own && m.skills[own.id].lv >= (m.skills[m.enabled[basic]]?.lv ?? 0)) m.enabled[basic] = own.id;
  };
  const attack = C.skills.find((s) => !s.basic && !!s.moves?.length && (s.weapon ?? null) === kind);
  if (attack) best(attack.id, (s) => (s.weapon ?? null) === kind && !!s.moves?.length);
  for (const b of ["dodge", "parry", "force"]) best(b, (s) => b !== "parry" || !s.weapon || s.weapon === kind);
  m.jiali = Math.max(m.jiali, Math.floor(effLevel(m, "force") / 3));
  if (Object.keys(m.enabled).length && m.exp >= 20_000) g.fightText(a, foe, tr("$N臉色一沉，凝神運勁，把看家本領都使了出來！"));
}
/** The danger over, he stands as before. */
export function atEase(m: Martial): void {
  if (!m.ready || m.fight) return;
  m.enabled = m.ready.enabled; m.jiali = m.ready.jiali;
  delete m.ready;
}
/** Once in such a fight, badly hurt, he catches his breath on his 內力. */
export function catchBreath(g: Game, a: Fighter, foe: Fighter): void {
  const m = a.m;
  if (!m.ready || m.ready.breath || m.qi.cur > m.qi.max * 0.35 || m.neili < 40 || effLevel(m, "force") < 20) return;
  m.ready.breath = true; m.neili -= 40;
  m.qi.cur = Math.min(m.qi.eff, m.qi.cur + 20 + effLevel(m, "force"));
  g.fightText(a, foe, tr("$N深深吸了一口氣，臉色好了些。"));
}
