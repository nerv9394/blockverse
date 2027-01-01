// 有頭有尾的任務 (`goal.tale`): an errand told in stages, where one looks about for clues, follows or sees someone through, and
// chooses; what is chosen decides how it ends (`QuestDef.endings`). Everything is done by tapping what can be done here.
import { lastBegin } from "./laststep.js";
import type { Game, Player, Result } from "../game.js";
import { C } from "../content.js";
import { actives, dropActive, type ActiveQuest, type QuestDef } from "../quests.js";
import { artLevel } from "../skills.js";
import { npcMartial } from "../game.js";
import { unfit } from "./arena.js";
import { formatMoney } from "../martial.js";
import { foundOut } from "./riddle.js";
import { clockAt } from "../time.js";
import { said, t as tr } from "../i18n.js";

export interface TaleChoice {
  /** On the button, and what is told when it is tapped. */
  do: string;
  text: string;
  /** Where (default the stage's room; a stage with `walk` allows it wherever one has got to). */
  room?: string;
  /** A clue: noted down once, the stage goes on. */
  clue?: string;
  /** The stage it leads to; "=x" ends the errand with ending x ("=" the plain one); "!" loses it (it may be taken again). Missing: stay. */
  to?: number | string;
  /** Only once this many clues of the stage are found. */
  clues?: number;
  skill?: { id: string; level: number };
  item?: string;
  /** Costs this much 文. */
  money?: number;
  virtue?: number;
  /** Hurts, in percent of the whole 氣. */
  hurt?: number;
  /** Only with clean hands (no 貪名). */
  clean?: boolean;
  /** It comes to blows with this one (an NPC with `tale`): a bout, not to the death. Won: `text` is told and `to` follows. Lost: `lost`
   *  is told and one may try again. */
  fight?: string;
  /** The last bout of all (rules/laststep.ts): said first (`own`: in one's own words), then `open`, then the four, one after another. */
  last?: boolean; own?: boolean; open?: string;
  /** The bout is fought with empty hands and without armour, from the first blow to the last (charms and shoes do not count). */
  bare?: boolean;
  /** Lying down to sleep here does it too (the pillow of 黃粱一夢). */
  bed?: boolean;
  /** Only in a borrowed shape (變化). */
  guise?: boolean;
  /** It takes one to this room (through the waterfall). */
  moveTo?: string;
  /** No button: it is done by saying one of these words there (a riddle, answered in one's own words; `do` is only its name for the tools). Clues are never asked for. */
  says?: string[];
  /** Only for one who ended an earlier tale this way. */
  ended?: { quest: string; end: string };
  lost?: string;
}
export interface TaleStage {
  /** What the errand page says now. */
  hint: string;
  room?: string;
  /** On the road: it happens after this many steps from the last stage. */
  walk?: number;
  /** Only by night. */
  night?: boolean;
  /** Told when one gets there. */
  text?: string;
  /** Must be over within this many heartbeats, else stage / ending `late`. */
  within?: number;
  late?: number | string;
  lateText?: string;
  /** Told when something else is said there than what its `says` wait for. */
  wrong?: string;
  choices: TaleChoice[];
}
type TaleGoal = { tale: { stages: TaleStage[] } };
const taleOf = (q: QuestDef | undefined): TaleStage[] | undefined => q && "tale" in q.goal ? (q.goal as TaleGoal).tale.stages : undefined;

/** Clues of the stage one is in, found so far. */
const found = (act: ActiveQuest) => act.clues ?? [];

/** What can be done here and now, over every tale in hand. */
export function taleChoices(g: Game, p: Player): { quest: string; n: number; c: TaleChoice }[] {
  const out: { quest: string; n: number; c: TaleChoice }[] = [];
  const room = g.world.placeAt(p.x, p.y)?.room;
  for (const act of actives(p.martial?.quests)) {
    const st = taleOf(C.quests.get(act.id))?.[act.stage ?? 0];
    if (!st || act.progress) continue;
    const road = st.walk !== undefined;
    if (road && (act.walked ?? 0) < st.walk!) continue;
    if (st.night && !clockAt(g.time).night) continue;
    st.choices.forEach((c, n) => {
      const at = c.room ?? st.room;
      if (c.says || (at ? at !== room : !road)) return;
      if (c.clue && found(act).includes(n)) return;
      if (c.clues && found(act).length < c.clues) return;
      if (c.item && !p.inventory[c.item]) return;
      if (c.ended && p.martial?.quests?.ends?.[c.ended.quest] !== c.ended.end) return;
      out.push({ quest: act.id, n, c });
    });
  }
  return out;
}

/** The stage in hand that waits here for a word, if there is one. */
export function taleAsks(g: Game, p: Player): { act: ActiveQuest; st: TaleStage } | undefined {
  const room = g.world.placeAt(p.x, p.y)?.room;
  for (const act of actives(p.martial?.quests)) {
    const st = taleOf(C.quests.get(act.id))?.[act.stage ?? 0];
    if (st && !act.progress && (!st.night || clockAt(g.time).night) && st.choices.some((c) => c.says && (c.room ?? st.room) === room)) return { act, st };
  }
  return undefined;
}
/** Something is said aloud: does it answer a tale? */
export function taleSay(g: Game, p: Player, words: string): void {
  const x = p.martial?.fight ? undefined : taleAsks(g, p);
  if (!x) return;
  const room = g.world.placeAt(p.x, p.y)?.room;
  const c = x.st.choices.find((c) => c.says?.some((w) => said(words, w)) && (c.room ?? x.st.room) === room);
  if (!c) x.act.tries = (x.act.tries ?? 0) + 1;
  if (!c) { if (x.st.wrong) g.emit({ to: p.id, text: x.st.wrong, scene: true }); return; }
  const after = c.to !== undefined ? goTo(g, p, x.act, c.to) : "";
  g.emit({ to: p.id, text: [c.text, after, foundOut(x.act)].filter(Boolean).join("\n"), scene: true });
}
/** Heartbeats left to what is in hand and held against the clock (the soonest), a tale's stage or a whole errand; undefined without one. */
export function timeLeft(g: Game, p: Player): number | undefined {
  let left: number | undefined;
  for (const act of actives(p.martial?.quests)) {
    const q = C.quests.get(act.id), n = act.progress && !(q && "kill" in q.goal) || act.since === undefined ? undefined : taleOf(q)?.[act.stage ?? 0]?.within ?? q?.within;
    if (n !== undefined) left = Math.min(left ?? Infinity, Math.max(0, n - (g.time - act.since!)));
  }
  return left;
}

/** Heartbeats until night, when one stands by day where a tale goes on only after dark, or where an errand that says so itself wants one by night; undefined otherwise. */
export function untilNight(g: Game, p: Player): number | undefined {
  if (clockAt(g.time).night) return undefined;
  const room = g.world.placeAt(p.x, p.y)?.room;
  if (!actives(p.martial?.quests).some((act) => {
    const q = C.quests.get(act.id), st = taleOf(q)?.[act.stage ?? 0], s = q && "secret" in q.goal ? q.goal.secret : undefined;
    // (a hint that does not speak of the night keeps it to itself)
    return !act.progress && ((!!st?.night && st.room === room) || (!!s?.night && s.room === room && /夜|天黑|night|dark/i.test(s.hint)));
  })) return undefined;
  let n = 1;
  while (n < 300 && !clockAt(g.time + n).night) n++;
  return n;
}

/** The rooms where a stage has something left for him: first where it goes on (once he has clues enough), then where there is something to find out. A stage that names no room of its own keeps quiet. */
export function taleRooms(q: QuestDef, act?: ActiveQuest): string[] {
  const st = taleOf(q)?.[act?.stage ?? 0]; if (!st?.room || act?.progress) return [];
  const have = act ? found(act) : [], on = st.choices.filter((c) => !c.clue && have.length >= (c.clues ?? 0)), look = st.choices.filter((c, n) => c.clue && !have.includes(n));
  const all = [...new Set([...on, ...look].map((c) => c.room ?? st.room!))]; return all.length ? all : [st.room];
}

/** How a tale stands, for the errand page: what to do now, and the clues noted. */
export function taleHint(q: QuestDef, act?: ActiveQuest): string {
  const all = taleOf(q)!;
  if (act?.progress) return tr("{0}（辦成了）", all[act.stage ?? 0]?.hint ?? "");
  const st = all[act?.stage ?? 0];
  const notes = act ? found(act).map((n) => st.choices[n]?.clue).filter(Boolean) : [];
  return st.hint + (notes.length ? tr("\n記下的線索：") + notes.map((x) => `\n・${x}`).join("") : "");
}

function enter(g: Game, p: Player, act: ActiveQuest, stage: number): void {
  act.stage = stage;
  delete act.clues; delete act.walked; delete act.told; delete act.tries;
  const st = taleOf(C.quests.get(act.id))![stage];
  if (st.within) act.since = g.time; else delete act.since;
}

function goTo(g: Game, p: Player, act: ActiveQuest, to: number | string): string {
  const q = C.quests.get(act.id)!;
  if (typeof to === "number") { enter(g, p, act, to); taleArrive(g, p, false); return ""; }
  if (to === "!" && act.again) { dropActive(p.martial!.quests!, act.id); delete p.martial!.redo?.[act.id]; return tr("（舊事「{0}」沒有走到底。可以再走一遍。）", q.name); }
  if (to === "!") for (const x of [q.gives ?? []].flat()) { const left = (p.inventory[x.id] ?? 0) - x.count; if (left > 0) p.inventory[x.id] = left; else delete p.inventory[x.id]; } // (what was lent for it does not stay)
  if (to === "!") { dropActive(p.martial!.quests!, act.id); return tr("（任務「{0}」沒有辦成。可以回去重新再接。）", q.name); }
  act.progress = 1;
  if (to.length > 1) act.ending = to.slice(1);
  return tr("（任務「{0}」：辦成了，可以回去交差了）", q.name);
}

/** p has come somewhere: steps on the road count, and a stage that begins here is told (once). */
export function taleArrive(g: Game, p: Player, step: boolean): void {
  for (const act of actives(p.martial?.quests)) {
    const st = taleOf(C.quests.get(act.id))?.[act.stage ?? 0];
    if (!st || act.progress) continue;
    if (st.walk !== undefined && step && (act.walked ?? 0) < st.walk) act.walked = (act.walked ?? 0) + 1;
    const there = st.walk !== undefined ? (act.walked ?? 0) >= st.walk : !!st.room && g.world.placeAt(p.x, p.y)?.room === st.room;
    if (!there || act.told || (st.night && !clockAt(g.time).night)) continue;
    act.told = true;
    if (st.text) g.emit({ to: p.id, text: st.text, scene: true });
  }
}

/** A heartbeat: stages with a time limit run out. */
export function taleTick(g: Game, p: Player): void {
  for (const act of [...actives(p.martial?.quests)]) {
    const st = taleOf(C.quests.get(act.id))?.[act.stage ?? 0];
    if (st?.night && !act.told && !act.progress) taleArrive(g, p, false); // night falls while one waits there
    if (!st?.within || act.progress || act.since === undefined || g.time - act.since < st.within) continue;
    const after = goTo(g, p, act, st.late ?? "!");
    g.emit({ to: p.id, text: [st.lateText, after].filter(Boolean).join("\n"), scene: true });
  }
}

/** What still stands between one and a choice, in a few words for the button itself (walked 2026-12-27: thirty taps upon a thing that wanted 60 levels of 招架). */
export function choiceLacks(m: NonNullable<Player["martial"]>, c: TaleChoice): string | undefined {
  if (c.skill && artOrLevel(m, c.skill.id) < c.skill.level) return tr("要{0} {1} 級", C.skills.get(c.skill.id)?.name ?? "", c.skill.level);
  if (c.money && m.money < c.money) return tr("錢不夠，要 {0}", formatMoney(c.money));
  if (c.guise && !m.guise) return tr("要先變化成別的樣子");
  if (c.fight && m.ally) return tr("要一個人上");
  if (c.fight && !m.fight && unfit(m)) return tr("先養足氣血");
  if (c.fight && c.bare && clad(m)) return tr("要空手，不穿甲");
  return undefined;
}
export function choose(g: Game, p: Player, quest: string, n: number): Result {
  const here = taleChoices(g, p).find((x) => x.quest === quest && x.n === n);
  const act = actives(p.martial?.quests).find((x) => x.id === quest);
  if (!here || !act) return { ok: false, message: tr("這裡做不到。") };
  const m = p.martial!, c = here.c;
  if (m.fight) return { ok: false, message: tr("先顧眼前這一架吧！") };
  if (c.skill && artOrLevel(m, c.skill.id) < c.skill.level) return { ok: false, message: tr("這要{0} {1} 級才做得來。", C.skills.get(c.skill.id)?.name ?? "", c.skill.level) };
  if (c.money && m.money < c.money) return { ok: false, message: tr("你身上的錢不夠。") };
  if (c.guise && !m.guise) return { ok: false, message: tr("要先變化成別的樣子") };
  if (c.clean && m.taint) return { ok: false, message: tr("你伸出手，又縮了回來。這雙手收過不該收的錢，做不了這件事。") };
  if (c.fight) {
    const s = g.npcs.get(c.fight), def = C.npcs.get(c.fight)!, no = unfit(m);
    if (!s || s.m?.fight) return { ok: false, message: tr("{0}正和別人動手，等一等。", def.name) };
    if (no) return { ok: false, message: no };
    if (c.last) return lastBegin(g, p, quest, n, c);
    if (c.bare && clad(m)) return { ok: false, message: tr("這一場要空手來：先把兵器收起來，護甲也脫了。") };
    s.x = p.x; s.y = p.y; s.m = npcMartial(def); delete s.dead;
    m.trial = { kind: "tale", npc: s.id, n, quest };
    m.fight = { target: s.id, kill: false };
    s.m.fight = { target: p.id, kill: false };
    return { ok: true, message: tr("{0}擺開架勢，向你逼了過來！", def.name) };
  }
  if (c.money) m.money -= c.money;
  if (c.virtue && !act.again) m.virtue = (m.virtue ?? 0) + c.virtue;
  if (c.hurt) m.qi.cur = Math.max(1, m.qi.cur - Math.floor(m.qi.max * c.hurt / 100));
  let more = "";
  if (c.clue) { act.clues = [...found(act), n]; more = tr("（記下線索：{0}）", c.clue); }
  const text = [c.text, more].filter(Boolean).join("\n");
  const into = c.moveTo ? g.world.places.findRoom(c.moveTo) : undefined;
  if (into) { p.x = into.x; p.y = into.y; }
  const after = c.to !== undefined ? goTo(g, p, act, c.to) : "";
  g.emit({ to: p.id, text: [text, after].filter(Boolean).join("\n"), scene: true });
  return { ok: true };
}
const artOrLevel = (m: NonNullable<Player["martial"]>, id: string) => C.skills.get(id)?.art ? artLevel(m, id) : m.skills[id]?.lv ?? 0;

/** Something in the hand or armour on the body. */
const clad = (m: NonNullable<Player["martial"]>): boolean => !!(m.wield || m.wear);

/** The errand as it ended: an ending has its own farewell and reward. */
/** A bout of a tale is over (rules/arena.ts sees it). */
export function taleBout(g: Game, p: Player, quest: string, n: number, won: boolean): void {
  const act = actives(p.martial?.quests).find((x) => x.id === quest), c = taleOf(C.quests.get(quest))?.[act?.stage ?? 0]?.choices[n];
  if (!act || !c) return;
  if (won && c.bare && clad(p.martial!)) { g.emit({ to: p.id, text: tr("說好了空手，你卻動了兵器甲冑。這一場不算。"), scene: true }); return; }
  if (!won) { g.emit({ to: p.id, text: c.lost ?? tr("你敗下陣來。養好了傷，還可以再來。"), scene: true, told: quest }); return; }
  const after = c.to !== undefined ? goTo(g, p, act, c.to) : "";
  g.emit({ to: p.id, text: [c.text, after].filter(Boolean).join("\n"), scene: true, told: quest });
}
export function asEnded(q: QuestDef, act?: ActiveQuest): QuestDef {
  const e = act?.ending ? q.endings?.[act.ending] : undefined;
  return e ? { ...q, done: e.done, reward: e.reward ?? q.reward } : q;
}

/** Problems in a tale: stages, rooms and endings that do not exist, or an end that cannot be reached. */
export function checkTale(q: QuestDef, room: (r: string) => boolean): string[] {
  const all = taleOf(q);
  if (!all) return [];
  const bad: string[] = [], seen = new Set<number>(), ends = new Set<string>(), todo = [0];
  const go = (to: number | string | undefined) => {
    if (typeof to === "number") { if (!all[to]) bad.push(`stage ${to}`); else if (!seen.has(to)) todo.push(to); }
    else if (to && to !== "!") { ends.add(to); if (to.length > 1 && !q.endings?.[to.slice(1)]) bad.push(`ending ${to}`); }
  };
  while (todo.length) {
    const i = todo.pop()!;
    if (seen.has(i)) continue;
    seen.add(i);
    const st = all[i];
    if (st.room && !room(st.room)) bad.push(`room ${st.room}`);
    if (!st.choices.some((c) => c.to !== undefined)) bad.push(`stage ${i} leads nowhere`);
    const clues = st.choices.filter((c) => c.clue).length;
    for (const c of st.choices) {
      if (c.room && !room(c.room)) bad.push(`room ${c.room}`);
      if (!c.room && !st.room && st.walk === undefined) bad.push(`stage ${i}: "${c.do}" has no place`);
      if ((c.clues ?? 0) > clues) bad.push(`stage ${i}: too many clues asked`);
      if (c.skill && !C.skills.has(c.skill.id)) bad.push(`skill ${c.skill.id}`);
      if (c.fight && !C.npcs.get(c.fight)?.tale) bad.push(`fight ${c.fight}`);
      if (c.ended && !C.quests.get(c.ended.quest)?.endings?.[c.ended.end]) bad.push(`ended ${c.ended.quest}`);
      if (c.says && !(c.says.length && c.to !== undefined && !c.fight)) bad.push(`stage ${i}: a word for nothing`);
      if (c.bare && !c.fight) bad.push(`stage ${i}: bare without a fight`);
      if (c.fight && c.to === undefined) bad.push(`stage ${i}: a fight for nothing`);
      go(c.to);
    }
    if (st.within) go(st.late ?? "!");
  }
  if (!ends.size) bad.push("never ends");
  all.forEach((_, i) => { if (!seen.has(i)) bad.push(`stage ${i} never reached`); });
  for (const e of Object.keys(q.endings ?? {})) if (!ends.has("=" + e)) bad.push(`ending ${e} never reached`);
  return bad.map((x) => `quest ${q.id}: tale: ${x}`);
}
