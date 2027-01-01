// 話本 (owner 2026-12-21: 「玩家可以當睇小說咁追蹤整個主劇情發生…劇情解謎不影響發展，任務不接不做沒影響」): follow a book
// at the storyteller (`NpcDef.sagas`), then walk to the room of each chapter in turn to read it (`Martial.sagas`: book ->
// chapters read). Reading changes nothing else: no experience, no money, no quests.
import { LATER, WITNESS } from "../data/witness.js";
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { asWritten, said, t as tr } from "../i18n.js";
import { loreOf, loreTeller, tellLore } from "./lore.js";
import { gainPot } from "../combat.js";
import { aloof, type Martial } from "../martial.js";
import { ofFamily } from "./school.js";
import { VERSES, WALL_POT } from "../data/verses.js";
import { LIVES } from "../data/lives.js";
import { mainAsked } from "./mainline.js";
import { OLD_SELF, OLD_SELF_ART, OLD_SELF_EXP, OLD_SELF_LEAST, OLD_SELF_QI, OLD_SELF_YIELDS, OLD_SELVES, type OldSelf } from "../data/oldself.js";
import { arts, dress, unfit } from "./arena.js";
import { hash2 } from "../noise.js";
import { artLevel4, expAt } from "./level.js";
import type { SagaChapter, SagaDef } from "../data/sagas.js";

/** The first chapter from `i` on whose room this world has (others are passed over), or the end. */
export function nextChapter(g: Game, s: SagaDef, i: number): number {
  while (i < s.chapters.length && !g.world.places.findRoom(s.chapters[i].room)) i++;
  return i;
}

/** How far one has got with a chapter (owner 2026-12-29: 「每一回都有相關任務，完成話本才會標完整完成，否則只是已讀」): it is complete when its errands are done. Counted are those he has done and those
 *  he may still do: not one lost, or closed by its opposite, or meant for another race, fate, school or side; of two opposed ones either will do. A chapter with nothing (left) for him to do is complete when it was dreamed. */
export function chapterMark(g: Game, p: Player, s: SagaDef, i: number): { full: boolean; dreamed: boolean; done: number; of: number } {
  const c = s.chapters[i]!, m = p.martial, log = m?.quests, did = (id: string): boolean => !!log?.done?.[id], dreamed = !!m?.acts?.includes(actKey(s, i));
  const facing = (a: string, b: string): boolean => !!C.quests.get(a)?.against?.includes(b) || !!C.quests.get(b)?.against?.includes(a);
  const mine = (c.quests ?? []).filter((id) => {
    const q = C.quests.get(id); if (!q) return false; if (did(id)) return true;
    if (!g.npcs.has(q.giver) || log?.failed?.includes(id) || (q.race && !q.race.includes(p.character?.race ?? "")) || (q.destiny && !q.destiny.includes(p.character?.destiny ?? "")) || (q.mortal && aloof(m))) return false;
    if (q.family && !ofFamily(m, q.family)) return false;
    return !C.quests.list().some((x) => did(x.id) && facing(x.id, id));
  });
  const want = mine.filter((id, k) => did(id) || !mine.slice(0, k).some((o) => facing(o, id))), done = want.filter(did).length;
  return { full: want.length ? done === want.length : dreamed, dreamed, done, of: want.length };
}

/** Is there somebody between him and those who die in this chapter? Not for one who has done something for its people, nor who has asked one of them already, nor who got past himself there or has done so often enough (data/oldself.ts). */
export function lifeShut(p: Player, s: SagaDef, i: number): boolean {
  const m = p.martial, k = actKey(s, i); if (!m || !Object.hasOwn(LIVES, k)) return false;
  return (m.lives?.length ?? 0) < OLD_SELF_YIELDS && !m.past?.includes(k) && !m.lives?.some((x) => x.startsWith(`${k}/`)) && !(s.chapters[i]!.quests ?? []).some((q) => m.quests?.done[q]);
}
export const oldSelf = (m: Martial): OldSelf => OLD_SELVES.find((x) => (m.lives?.length ?? 0) < x.under) ?? OLD_SELVES.at(-1)!;
/** The bout with him is over (rules/arena.ts sees it). */
export function pastBout(g: Game, p: Player, id: string, i: number, won: boolean): void {
  const m = p.martial!, s = C.sagas.get(id), x = oldSelf(m); if (!s?.chapters[i]) return; const k = actKey(s, i);
  if (won && !m.past?.includes(k)) (m.past ??= []).push(k);
  g.emit({ to: p.id, text: tr(won ? x.won : x.lost) + (won ? "" : "\n" + tr("（養好了傷，在這裡打開話本的這一回，按「問他」，可以再來。）")), ...(won ? { life: { id, ch: i } } : { scene: true, told: id }) });
}
/** `read` chapters of a book as it was in generation `gen`: how many that is now, with the ones written since put in between. One who had
 *  read it all has read it all, but for what was added after its end. */
export function movedOn(s: SagaDef, read: number, gen: number, ordered = true): number {
  const l = ordered || !s.was ? s.chapters : s.was.map((i) => s.chapters[i]!);
  let left = read, i = 0;
  while (i < l.length && left > 0) if ((l[i++]!.since ?? 0) <= gen) left--;
  return i;
}
/** `read` chapters in the order the book once had: his place in it now, the first one he has not read. */
export function reordered(s: SagaDef, read: number): number {
  if (!s.was || read >= s.chapters.length) return read;
  const had = new Set(s.was.slice(0, read)); let i = 0; while (had.has(i)) i++; return i;
}
/** The books of a player from an older save, brought up to now (`Game.load`, and `Game.upgrade` with the generation it comes from). */
export function booksNow(m: Martial | undefined, gen?: number): void {
  if (!m) return;
  for (const [id, n] of Object.entries(m.sagas ?? {})) { const s = C.sagas.get(id); if (!s) continue; let r = gen === undefined ? n : movedOn(s, n, gen, !!m.ordered); if (!m.ordered) r = reordered(s, r); m.sagas![id] = r; }
  m.ordered = true;
}

/** A storyteller in the player's room, if any. */
function tellerHere(g: Game, p: Player): boolean {
  const room = g.world.placeAt(p.x, p.y)?.room;
  return [...g.npcs.values()].some((n) => C.npcs.get(n.id)?.sagas && !n.dead
    && ((n.x === p.x && n.y === p.y) || (!!room && g.world.placeAt(n.x, n.y)?.room === room)));
}

/** p stands somewhere: is it the next chapter of a book they follow? (called from `Game.visited`) */
export function sagaStep(g: Game, p: Player): void {
  const m = p.martial;
  if (!m?.sagas) return;
  const room = g.world.placeAt(p.x, p.y)?.room;
  if (!room) return;
  for (const [id, read] of Object.entries(m.sagas)) {
    const s = C.sagas.get(id);
    if (!s) continue;
    // several chapters may happen in one place: all that come next here are read together
    const first = nextChapter(g, s, read);
    let i = first;
    while (i < s.chapters.length && s.chapters[i].room === room) i = nextChapter(g, s, i + 1);
    if (i === first) continue;
    m.sagas[id] = i;
    const n = s.chapters.slice(first, i).filter((c) => c.room === room).length;
    g.emit({ to: p.id, text: n > 1
      ? tr("〔話本〕《{0}》第 {1} 回起的 {2} 回都在這裡發生：「{3}」……", s.name, first + 1, n, s.chapters[first].title)
      : tr("〔話本〕《{0}》第 {1} 回「{2}」：你來到了故事發生的地方。", s.name, first + 1, s.chapters[first].title), saga: { id, ch: first } });
  }
}

/** Come for the story: p follows a book whose next chapter, or the one just read, happened in this very place. The aggressive ones
 *  there leave them be (2026-12-22: a reader at the 侯府 met guards far too strong for them); whoever starts a fight gets one. */
export function sagaGuest(g: Game, p: Player): boolean {
  const here = p.martial?.sagas && g.world.placeAt(p.x, p.y)?.place;
  if (!here) return false;
  return Object.entries(p.martial!.sagas!).some(([id, read]) => {
    const s = C.sagas.get(id);
    return !!s && [s.chapters[read - 1], s.chapters[nextChapter(g, s, read)]].some((c) => {
      const f = c && g.world.places.findRoom(c.room);
      return !!f && g.world.placeAt(f.x, f.y)?.place === here;
    });
  });
}

/** The first time a chapter's small thing is done (`SagaChapter.act`) teaches a little. */
export const ACT_POT = 20, LIFE_POT = 60;
/** Kept in `Martial.acts` by book and title as written, whatever language this copy speaks. */
export function actKey(s: SagaDef, i: number): string { return `${s.id}:${asWritten("sagas", s).chapters[i].title}`; }

/** What the storyteller gives away beforehand of a chapter, and what is left for the place itself (owner 2026-12-28: 「故事說書說了，去到又重複就沒意義」): he tells the first half, never the end. `text` in the language it is
 *  shown in. One that is a single sentence, or as good as one, is not told at all beforehand. */
export function halves(text: string, en = false): [string, string] {
  const parts = text.split(en ? /(?<=[.!?]["'”’]?) (?=["'“‘A-Z])/ : /(?<=[。！？][」』]?)(?![」』])/).filter(Boolean), join = (l: string[]) => l.join(en ? " " : ""); let i = 0, n = 0; const all = text.length;
  while (i < parts.length - 1 && (i === 0 || n + parts[i]!.length <= all * 0.5)) n += parts[i++]!.length; return parts.length < 2 || n > all * 0.8 ? ["", text] : [join(parts.slice(0, i)), join(parts.slice(i))];
}
/** Those of a chapter who are in this world and can tell of it (one who lies dead just now may be waited for no longer than that). */
export const witnesses = (g: Game, c: SagaChapter): string[] => (c.people ?? []).filter((id) => C.npcs.has(id) && !!g.npcs.get(id) && !g.npcs.get(id)!.dead);
export const heardOf = (p: Player, s: SagaDef, i: number): boolean => !!p.martial?.heard?.includes(actKey(s, i)) || !!p.martial?.acts?.includes(actKey(s, i));
/** One who lives a few doors off is asked to come over: nobody need go looking for him, and find the page shut when he comes back (all the books walked, 2026-12-28: of 486 chapters 61 had nobody in the very room). */
export function canCome(g: Game, p: Player, c: SagaChapter, n: { x: number; y: number }): boolean { const a = g.world.placeAt(p.x, p.y); return !!a && a.room === c.room && g.world.placeAt(n.x, n.y)?.place === a.place; }
/** Those who tell how things stood before it happened (data/witness.ts), to be heard before the day is lived through. All the others look back: they are heard afterwards, or the end would be given away (ten chapters read word by word, 2026-12-28). */
export const heralds = (g: Game, s: SagaDef, i: number): string[] => witnesses(g, s.chapters[i]!).filter((id) => `${actKey(s, i)}/${id}` in WITNESS);
/** What one of them has to say of it, and what one asked him: of all his answers the one nearest to what this chapter tells, by the words the two share. One only: two answers on different matters, one under the other,
 *  read as two stories run together, and the second told what comes later (owner 2026-12-27: 「是不是兩篇混在一起了？」). */
export function witnessSays(c: SagaChapter, id: string, after = false): { asked: string; told: string; near: number } {
  const n = C.npcs.get(id)!, all = Object.entries(n.ask ?? {}).filter(([k]) => !k.startsWith("~")), low = (t: string): string => t.toLowerCase(), has = (t: string, w: string): boolean => low(t).includes(low(w));
  const at = C.sagas.list().find((s) => s.chapters.includes(c)), key = at && `${actKey(at, at.chapters.indexOf(c))}/${id}`, kept = key && (after ? LATER[key] : WITNESS[key] ?? LATER[key]); // (`after`: he told how it stood before; now what he makes of it)
  if (kept) return { asked: "", told: tr(kept), near: 9 };
  if (!all.length) return { asked: "", told: n.chat?.[0] ?? n.greet ?? "", near: 0 };
  const book = C.sagas.list().find((s) => s.chapters.includes(c)), text = c.title + "。" + c.text, others = (book?.chapters ?? []).filter((x) => x !== c).map((x) => bits(x.title + "。" + x.text)), here = bits(text);
  // a word only this chapter has weighs most, one that half the book has next to nothing
  const worth = (b: string): number => 1 / (1 + others.filter((o) => o.has(b)).length);
  const rank = ([k, a]: [string, string]): number => { const own = bits(a); let hit = 0; for (const b of own) if (here.has(b)) hit += worth(b); for (const w of k.split("|")) hit += has(c.title, w) ? 3 : has(c.text, w) ? 2 / (1 + (book?.chapters ?? []).filter((x) => x !== c && has(x.title + x.text, w)).length) : 0; return hit / Math.sqrt(own.size + 6); };
  const [k, a] = all.reduce((x, y) => rank(y) > rank(x) ? y : x);
  return { asked: k.split("|").find((w) => has(text, w)) ?? k.split("|")[0]!, told: a, near: rank([k, a]) };
}
/** The words of a text: pairs of characters, or in English whole words. */
function bits(t: string): Set<string> {
  const o = new Set<string>(); if (!/[\u4e00-\u9fff]/.test(t)) for (const w of t.toLowerCase().match(/[a-z']{4,}/g) ?? []) o.add(w); else for (const run of t.match(/[\u4e00-\u9fff]+/g) ?? []) for (let i = 0; i + 1 < run.length; i++) o.add(run.slice(i, i + 2)); return o;
}
/** p has talked with someone: the chapters he follows and has come to, and which this one can tell of, he now knows of. */
export function sagaHeard(p: Player, id: string): void {
  const m = p.martial; for (const [b, read] of Object.entries(m?.sagas ?? {})) { const s = C.sagas.get(b); s?.chapters.slice(0, read).forEach((c, i) => { if (c.people?.includes(id) && !heardOf(p, s, i)) (m!.heard ??= []).push(actKey(s, i)); }); }
}

function doAct(g: Game, p: Player, s: SagaDef, i: number, c: SagaChapter): void {
  const m = p.martial!, k = actKey(s, i);
  const first = !m.acts?.includes(k);
  if (first) { (m.acts ??= []).push(k); gainPot(m, ACT_POT); }
  g.emit({ to: p.id, text: c.act!.text + (first ? "\n" + tr("（《{0}》第 {1} 回・{2}：你跟著做了一遍，潛能 +{3}）", s.name, i + 1, c.title, ACT_POT) : ""), scene: true });
}

/** p said or did something: is it the small thing of a chapter that happened here? */
export function sagaAct(g: Game, p: Player, text: string): void {
  const room = g.world.placeAt(p.x, p.y)?.room;
  if (!room || !p.martial) return;
  for (const s of C.sagas.list()) for (let i = 0; i < s.chapters.length; i++) {
    const c = s.chapters[i];
    if (c.act && c.room === room && [c.act.do, ...c.act.words].some((w) => said(text, w))) return doAct(g, p, s, i, c);
  }
}

/** 看牆 (owner 2026-12-28: 「看牆上的字要用 cmd，沒有 hints，玩家不打就不知道那詩」「當一種 quest」): what stands on the walls of the old stories is for him to find who thinks of looking. Nothing on the screen
 *  says that there is any; the first look at each teaches something, and the errands page keeps those found. */
function readWall(g: Game, p: Player, m: Martial): Result {
  const room = g.world.placeAt(p.x, p.y)?.room;
  if (!room) return { ok: false, message: tr("這裡沒有牆。") };
  if (!VERSES.some((v) => v.room === room)) return { ok: false, message: tr("你四面看了看，牆上什麼也沒有寫。") };
  if (m.fight) return { ok: false, message: tr("先把眼前的架打完吧。") };
  const all = new Set(VERSES.map((v) => v.room)).size, fresh = !m.walls?.includes(room);
  if (fresh) { (m.walls ??= []).push(room); const pot = m.walls.length === all ? WALL_POT * 10 : WALL_POT; gainPot(m, pot); g.emit({ to: p.id, text: (m.walls.length === all ? tr("故事裡寫過字的牆，你全都看過了。") : tr("你找到了一面寫著字的牆。")) + tr("（潛能 +{0}）", pot) }); }
  g.emit({ to: p.id, text: "", wall: room });
  return { ok: true };
}

export function sagaRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "saga") return undefined;
  const m = p.martial;
  if (!m) return { ok: false };
  if (a.op === "wall") return readWall(g, p, m);
  const s = typeof a.id === "string" ? C.sagas.get(a.id) : undefined;
  if (!s) return { ok: false, message: tr("沒有這部書。") };
  if (a.op === "hear") {
    const c = typeof a.ch === "number" ? s.chapters[a.ch] : undefined, id = String(a.target ?? ""), n = g.npcs.get(id), at = n && g.world.placeAt(n.x, n.y)?.room;
    if (!c || !witnesses(g, c).includes(id) || !n || !((n.x === p.x && n.y === p.y) || (!!at && at === g.world.placeAt(p.x, p.y)?.room) || canCome(g, p, c, n))) return { ok: false, message: tr("這裡沒有這個人。") };
    if (!heardOf(p, s, a.ch!)) (m.heard ??= []).push(actKey(s, a.ch!));
    return { ok: true };
  }
  if (a.op === "lore") {
    const i = typeof a.ch === "number" && s.chapters[a.ch] ? a.ch : -1;
    if (i < 0 || !loreOf(s, i).length) return { ok: false, message: tr("沒有人說起這一回。") };
    const who = loreTeller(g, p, s, i);
    if (!who) return { ok: false, message: tr("要到了故事發生的地方，才聽得見。") };
    g.emit({ to: p.id, text: tellLore(p, who, s, i) });
    return { ok: true };
  }
  // the last thing in a dream: one question to him who dies there (data/lives.ts)
  if (a.op === "life") {
    const i = typeof a.ch === "number" && s.chapters[a.ch] ? a.ch : -1, k = i < 0 ? "" : actKey(s, i), n = typeof a.n === "number" ? a.n : -1, him = Object.hasOwn(LIVES, k) ? LIVES[k]![n] : undefined;
    if (!him) return { ok: false, message: tr("這裡沒有這個人。") };
    if (!m.acts?.includes(k) || g.world.placeAt(p.x, p.y)?.room !== s.chapters[i]!.room) return { ok: false, message: tr("要在夢裡走完這一回，才問得到他。") };
    if (lifeShut(p, s, i)) return { ok: false, message: tr("有人站在中間，不讓你過去。替這一回的人辦成一件事，或者打贏他。") };
    if (!m.lives?.includes(`${k}/${n}`)) { (m.lives ??= []).push(`${k}/${n}`); g.emit({ to: p.id, text: tr("（你記下了{0}的答案，潛能 +{1}）", tr(him.who), gainPot(m, LIFE_POT)) + mainAsked(p) }); }
    return { ok: true };
  }
  if (a.op === "past") {
    const i = typeof a.ch === "number" && s.chapters[a.ch] ? a.ch : -1, k = i < 0 ? "" : actKey(s, i);
    if (!Object.hasOwn(LIVES, k) || !m.acts?.includes(k) || g.world.placeAt(p.x, p.y)?.room !== s.chapters[i]!.room || !lifeShut(p, s, i)) return { ok: false, message: tr("這裡沒有人攔著你。") };
    const no = unfit(m); if (no) return { ok: false, message: no }; if (m.busy || m.journey || m.faint || m.night || m.trial) return { ok: false, message: tr("現在不是做夢的時候。") };
    const x = [...g.npcs.values()].find((n) => n.id.startsWith("jiuwo-") && !n.m?.fight && ![...g.players.values()].some((o) => o.martial?.trial?.npc === n.id)); if (!x) return { ok: false, message: tr("今晚做夢的人太多了，等一會再睡。") };
    const all = arts(); dress(x, C.npcs.get(x.id)!, Math.max(OLD_SELF_LEAST, Math.floor(Math.min(m.exp * OLD_SELF_EXP, expAt(artLevel4(m) * OLD_SELF_ART)))), all[Math.floor(hash2(i, k.length + (m.lives?.length ?? 0), 31) * all.length)]!, tr(OLD_SELF));
    { const q = x.m!.qi; q.max = q.eff = q.cur = Math.floor(q.max * OLD_SELF_QI); }
    x.x = p.x; x.y = p.y; delete x.dead; m.trial = { kind: "past", npc: x.id, n: i, quest: s.id }; m.fight = { target: x.id, kill: false }; x.m!.fight = { target: p.id, kill: false };
    return { ok: true, message: tr("從前的你轉過身來，看著你的手，沒有看你的臉。") };
  }
  if (a.op === "act") {
    const c = typeof a.ch === "number" ? s.chapters[a.ch] : undefined;
    if (!c?.act || g.world.placeAt(p.x, p.y)?.room !== c.room) return { ok: false, message: tr("要到了故事發生的地方才行。") };
    // (said in words it comes true all the same: he knows the story)
    { const first = heralds(g, s, a.ch!)[0]; if (first && !heardOf(p, s, a.ch!)) return { ok: false, message: tr("你還不知道這裡發生過什麼。先聽{0}說說。", C.npcs.get(first)!.name) }; }
    doAct(g, p, s, a.ch!, c);
    return { ok: true, message: tr("你試著{0}。", c.act.do) };
  }
  m.sagas ??= {};
  if (a.op === "drop") {
    if (!(s.id in m.sagas)) return { ok: false, message: tr("你沒有在追讀《{0}》。", s.name) };
    delete m.sagas[s.id];
    return { ok: true, message: tr("你放下了《{0}》，讀過的還記得。", s.name) };
  }
  if (s.id in m.sagas) return { ok: false, message: tr("你已經在追讀《{0}》了。", s.name) };
  if (!tellerHere(g, p)) return { ok: false, message: tr("要在說書先生那裡，才能開始追讀一部書。") };
  m.sagas[s.id] = 0; m.ordered = true;
  g.emit({ to: p.id, text: tr("說書先生醒木一拍：「好，今天就從《{0}》說起！」", s.name), saga: { id: s.id, ch: -1 } });
  return { ok: true };
}
