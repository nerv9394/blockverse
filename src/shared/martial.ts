// 武者 stats in the style of XKX / ES2: 精 氣 神 pools, 內力, experience and rank.
// Pure data and functions; Game.apply calls these.
import type { SigilOn } from "./rules/sigil.js";
import type { Trade } from "./rules/trade.js";
import type { NightRun } from "./rules/nightroad.js";
import type { Array_ } from "./array.js";
import type { Form } from "./forms.js";
import type { Attributes } from "./character.js";
import type { QuestLog } from "./quests.js";

import { t as tr } from "./i18n.js";
import { C } from "./content.js";
import { TAG_KARMA, VIRTUE_RANKS } from "./data/virtue.js";
/** A pool like XKX's qi / eff_qi / max_qi: cur ≤ eff ≤ max. eff below max means injured. */
export interface Pool { cur: number; eff: number; max: number }

export interface SkillState { lv: number; pts: number }

export type BusyKind = "dazuo" | "tuna" | "sleep";

export interface Martial {
  /** 經驗: from combat (and later quests). Caps skill levels. */
  exp: number;
  /** 潛能: spent to learn from masters, earned with experience. */
  pot: number;
  /** 精: spent studying. 氣: health, spent by practice and 打坐. 神: clarity, hurt by 內力 blows. */
  jing: Pool;
  qi: Pool;
  shen: Pool;
  neili: number;
  maxNeili: number;
  /** How much of √經驗 the pools have already grown by (`growPools`); never shrinks, so a death's lost experience takes none back. */
  grown?: number;
  /** 加力: extra 內力 put into each blow. */
  jiali: number;
  skills: Record<string, SkillState>;
  /** basic skill id -> special skill id */
  enabled: Record<string, string>;
  /** NPC id of the master the player is apprenticed to. */
  master?: string;
  /** 飽食加成 now on (C.meals) and ticks left. */
  meal?: { id: string; left: number };
  /** Found a spiritual root (仙緣): a 修士 from now on (劍仙篇), able to learn 煉器, 陣法, 煉丹, 符籙. */
  cultivator?: boolean;
  /** 修士 realm: index into C.realms (0 = 煉氣初期). */
  realm?: number;
  /** A 天劫 under way: strikes still to come and the realm it opens. */
  tribulation?: { left: number; to: number };
  /** 車馬行 stood at (NPC ids): where a 轎 or a horse can take you. */
  stations?: string[];
  /** 山野圖誌: the wild things one has found (rules/forage.ts), and what is rubbed on the weapon now. */
  wild?: string[];
  oil?: { id: string; left: number };
  /** 路上遇人 (rules/wayfarers.ts). */
  wayside?: import("./rules/wayfarers.js").Wayside;
  /** 同宿錄: whom one has met at the places to rest (rules/guests.ts). */
  guests?: string[];
  /** Teachers beside one's own school (`master`), and those one is done with, 出師 (rules/school.ts). */
  tutors?: string[];
  grads?: string[];
  /** How one answered them, and when and where: [way, turn, x, y]. */
  met?: Record<string, [way: number, turn: number, x: number, y: number]>;
  /** 遊歷: places one has been to, by name (rules/roads.ts). */
  roads?: string[];
  /** Ground walked, in squares (rules/atlas.ts), and whether one has the map of the whole 江湖. */
  trod?: number[];
  atlas?: boolean;
  /** 話本 followed: book id -> chapters read (rules/saga.ts). */
  sagas?: Record<string, number>;
  /** Those numbers count in the order of the old books (since 2026-12-28; before, in the order the chapters were written). */
  ordered?: boolean;
  /** Rooms whose wall one has read (data/verses.ts). */
  walls?: string[];
  /** Small things of the 話本 chapters done (`SagaChapter.act`): "book:title". */
  acts?: string[];
  /** Chapters whose people one has listened to (rules/saga.ts). */
  heard?: string[];
  /** Chapters in whose dream one got past the man one used to be (data/oldself.ts). */
  past?: string[];
  /** Chapters of which one has heard what later ages say (rules/lore.ts). */
  later?: string[];
  /** A companion NPC at your side (rules/ally.ts): its id and heartbeats left. */
  ally?: { npc: string; left: number; paid?: number; /** Out of the fight: hurt (till he is well enough) or called back. */ out?: "hurt" | "told"; /** It is one of his own beasts, of this kind. */ mate?: string };
  /** 御獸 (rules/beasts.ts): the beasts kept, and the one ridden. */
  beasts?: import("./rules/beasts.js").Mate[]; ride?: string;
  /** On the throne (rules/throne.ts): how it was won (禪讓, 謀反, 收買), days reigned, the tax rate, the people's unrest and
   *  how many armies have come against you. */
  throne?: { how: "shan" | "cuan" | "mai"; days: number; tax: number; unrest: number; wave: number };
  /** On the road in a hired 轎 or on a horse: to that station, heartbeats left (rules/travel.ts). */
  /** Game time before which 脫困 waits again (rules/recall.ts), unless walled in. */
  recallAt?: number;
  journey?: { to: string; how: "jiao" | "ma"; left: number; cells?: number };
  /** Money carried and in the bank, in 文 (copper coins). */
  money: number;
  bank: number;
  busy?: { kind: BusyKind; left: number; /** told of the 瓶頸 already this sitting */ capped?: boolean };
  fight?: { target: string; kill: boolean };
  /** 剛 快 巧 (forms.ts): the way a player means to fight (missing: as it comes), kept from fight to fight. */
  stance?: Form;
  /** 行動力 in this fight: one strikes when it is full (AP_FULL), and the blow uses some up, more for a heavy one (combat.ts). */
  ap?: number;
  /** Of the fight at hand only: the way an NPC leans now and for how many rounds; the way of one's last blow; rounds a player has kept to one way;
   *  how often each 絕招 was used. */
  lean?: { f: Form; left: number };
  lastForm?: Form;
  streak?: number;
  /** Whom he has fought long enough to know the way they lean to (forms.ts `habitOf`), the latest last. */
  sized?: string[];
  /** 經商 (rules/trade.ts). */
  trade?: Trade;
  /** 符紋 (rules/sigil.ts): what is on one's weapon now, and the marks and hints one has seen or drawn. */
  sigil?: SigilOn;
  marks?: string[];
  used?: Record<string, number>;
  /** A 絕招 takes the place of one's next ordinary blow. */
  spent?: boolean;
  /** An NPC fighting for his life (rules/kin.ts): how he stood before, and whether he has caught his breath once. */
  ready?: { enabled: Record<string, string>; jiali: number; breath?: boolean };
  /** Ticks left lying unconscious. */
  faint?: number;
  wield?: string;
  wear?: string;
  /** On the head, the feet, at the belt: place -> item (rules/gear.ts; the body is `wear`). */
  worn?: Record<string, string>;
  /** Conditions (C.conditions id -> ticks left): 中毒, 醉酒… */
  conditions?: Record<string, number>;
  /** Ticks left unable to strike (stunned by a 絕招). */
  stun?: number;
  /** Ticks left under a 護身符: blows taken are halved. */
  ward?: number;
  /** Ticks left of 拚命 (berserk): hits harder, guards worse. */
  berserk?: number;
  /** Ticks left unnoticed after sneaking (aggressive beasts leave you be). */
  hidden?: number;
  /** Heartbeats left in a borrowed shape (七十二變 / 三十六變): what a 迷題 with `guise` asks for. */
  guise?: number;
  /** Fighter id this one stands guard over. */
  guard?: string;
  /** Flee by yourself when 氣 falls below this percent. */
  wimpy?: number;
  /** Ticks before another 絕招. */
  pfCool?: number;
  /** An NPC gathering itself for a 絕招 (`performs[i]` of `skill`), `left` rounds from now: the player may answer it. */
  windup?: { skill: string; i: number; left: number };
  /** How a player means to meet it (rules/body.ts `answerOf`). */
  answer?: "block" | "dodge" | "rush";
  /** Errands (v0.5+; missing on older characters). */
  quests?: QuestLog;
  /** Rooms whose hidden thing (`RoomText.finds`) this character has already found. */
  found?: string[];
  /** 功名: degree id held in each track (C.degrees), e.g. 文舉 -> 舉人. */
  degrees?: Record<string, string>;
  /** 正邪: above 0 正氣, below 邪氣 (data/virtue.ts). */
  virtue?: number;
  /** 貪名: bribes taken; the 御史 impeaches at TAINT_IMPEACH. */
  taint?: number;
  /** 心得: experience from riddles and journeys not yet taken in; fighting turns it into 經驗, blow by blow (`earnExp`). */
  insight?: number;
  /** The highest rank (place in RANKS) whose line has been told (rules/longlife.ts). */
  rankTold?: number;
  /** Those one has asked 「你這一生，為的是什麼？」 at the end of a dream (data/lives.ts): "chapter/n". */
  lives?: string[];
  /** What one said one had understood, on the summit; and the last page (rules/laststep.ts): open to be answered, or gone back from. */
  wu?: string;
  last?: "open" | "back";
  /** The step of the 主線 one was last told of (rules/mainline.ts); "end" when all is done. */
  mainStep?: string;
  /** Chapters of 《長生問》 one has been reminded of (rules/longlife.ts). */
  threadTold?: string[];
  /** 兵器譜: things with a story one has had (ids of the plain ones). */
  keeps?: string[];
  /** A bout that counts (rules/arena.ts), the 銅人 passed, the 門派大比 of this week (`round` −1: over), the strongest master
   *  beaten fairly, and the week the 高手榜's gift was last taken. */
  /** 夜路 (rules/nightroad.ts): the walk one is on, the day of the last lamp, and how many miles one has got at most. */
  night?: NightRun;
  nightDay?: number;
  nightBest?: number;
  /** 群英圖 (rules/gallery.ts): the picture one carries, the pieces one has ever had, what one has found out ("pic/…", "like/…"), the endings of tales seen ("quest/ending"), and the day
   *  each tale was last gone through again. */
  picture?: { beast: string; who: string[] };
  seen?: string[];
  lore?: string[];
  endings?: string[];
  redo?: Record<string, number>;
  trial?: { kind: "tower" | "dabi" | "spar" | "tale" | "night" | "dream" | "melee" | "last" | "past" | "way"; npc: string; n: number; quest?: string; /** (last) how many of the four have come in, and when the last did. */ joined?: number; /** (last) all four at once. */ all?: boolean; /** (last) since when nobody strikes, while the fourth tells who he is. */ hush?: number; at?: number; out?: string[] };
  tower?: number;
  /** 混戰台: how often paid today, and how often the last one standing. */
  melee?: { day: number; n: number; won: number };
  dabi?: { week: number; round: number; won: number; until?: number };
  beaten?: string;
  gifted?: number;
  /** 兵馬 led (rules/army.ts) and the siege quest being fought. */
  army?: { men: number; morale: number; /** 陣形 (array.ts; missing: 方陣), a heartbeat of disorder after a change, and how long he has kept to one. */ form?: Array_; turn?: boolean; kept?: number };
  battle?: string;
}

/** The 正邪 name for a virtue. */
export function virtueName(v = 0): string {
  return tr((VIRTUE_RANKS.find((r) => r.min === undefined || v >= r.min) ?? VIRTUE_RANKS[VIRTUE_RANKS.length - 1]).name);
}

/** Virtue a killing earns: the victim's own karma, else its first tag that has one. */
export function karmaOf(def: { karma?: number; tags?: string[] }): number {
  if (def.karma !== undefined) return def.karma;
  for (const t of def.tags ?? []) if (TAG_KARMA[t] !== undefined) return TAG_KARMA[t];
  return 0;
}

/** A 修士 high enough to stand apart from mortal affairs (金丹 on)? */
export function aloof(m: { cultivator?: boolean; realm?: number } | undefined): boolean {
  return !!m?.cultivator && !!C.realms.list()[m.realm ?? 0]?.aloof;
}

/** Does m hold this degree (or a higher one in its track)? */
export function holdsDegree(m: { degrees?: Record<string, string> } | undefined, id: string): boolean {
  const want = C.degrees.get(id);
  const have = want && m?.degrees?.[want.track] ? C.degrees.get(m.degrees[want.track]) : undefined;
  return !!want && !!have && have.rank >= want.rank;
}

/** The degrees held, in words (舉人、武秀才…), or "". */
export function degreeNames(m: { degrees?: Record<string, string> }): string {
  return Object.values(m.degrees ?? {}).map((id) => C.degrees.get(id)).filter((d) => !!d).map((d) => tr(d!.name)).join("、");
}

export const RANKS: [number, string][] = [
  [0, "不入流"], [1_000, "三流"], [8_000, "二流"], [50_000, "一流"], [300_000, "宗師"],
];

export function rankOf(exp: number, m?: { cultivator?: boolean; realm?: number }): string {
  // a 修士 goes by realm
  if (m?.cultivator) { const r = C.realms.list()[m.realm ?? 0]; if (r) return tr(r.name); }
  let name = RANKS[0][1];
  for (const [min, n] of RANKS) if (exp >= min) name = n;
  return tr(name);
}

/** Highest level any skill may reach with this much experience (XKX: level³ / 10 ≤ exp). */
/** 經驗 won by fighting; as much again of the 心得 in store is taken in with it. Returns all that was gained. */
export function earnExp(m: Martial, n: number): number {
  const more = Math.min(m.insight ?? 0, n);
  if (more) { m.insight = m.insight! - more; if (!m.insight) delete m.insight; }
  m.exp += n + more;
  return n + more;
}
/** 經驗 for an errand done without a fight: at once no more than a quarter of what one has (200 at least), the rest as 心得, so
 *  sitting still three times does not make a master of a newcomer, and nothing is lost by doing a story early. */
export function earnQuiet(m: Martial, n: number): { now: number; later: number } {
  const now = Math.min(n, Math.max(200, Math.floor(m.exp / 4))), later = n - now;
  m.exp += now;
  if (later) m.insight = (m.insight ?? 0) + later;
  return { now, later };
}
export function canRaise(level: number, exp: number): boolean {
  return Math.floor((level * level * level) / 10) <= exp;
}

export const START_POT = 100;
export const START_MONEY = 300;

export function baseMax(attrs: Attributes) {
  return {
    jing: 50 + (attrs.wis + attrs.spi) * 2,
    qi: 50 + (attrs.con + attrs.str) * 2,
    shen: 50 + (attrs.cps + attrs.cor) * 2,
  };
}

const full = (max: number): Pool => ({ cur: max, eff: max, max });

export function newMartial(attrs: Attributes): Martial {
  const b = baseMax(attrs);
  return {
    exp: 0, pot: START_POT,
    jing: full(b.jing), qi: full(b.qi), shen: full(b.shen),
    neili: 0, maxNeili: 0, jiali: 0,
    skills: {}, enabled: {},
    money: START_MONEY, bank: 0,
  };
}

export function skillLevel(m: Martial, id: string): number {
  return m.skills[id]?.lv ?? 0;
}

/** Effective level of a basic skill: half the basic level, plus the special skill enabled on it (XKX). */
export function effLevel(m: Martial, basic: string): number {
  const sp = m.enabled[basic];
  return Math.floor(skillLevel(m, basic) / 2) + (sp ? skillLevel(m, sp) : 0);
}

/** Upper limit for 最大內力: 10 per level of 內功 (special + half basic, as in XKX). */
export function neiliCap(forceEff: number, m?: { cultivator?: boolean; realm?: number }): number {
  // each realm a 修士 climbs widens the vessel by a quarter: 真元 can grow past what 內功 alone allows
  const realm = m?.cultivator ? (m.realm ?? 0) : 0;
  return Math.floor(forceEff * 10 * (1 + realm / 4));
}

/** Upper limit for 最大神: the starting value plus 3 per level of 內功. */
/** 神 a 絕招 costs besides 內力: a deep 神 (raised by 吐納) lets you use more of them. */
export const PERFORM_SHEN = 10;
/** How long a stun holds someone: a deep 神 shakes it off sooner (one tick less for each SHEN_STEADY of 神). */
export const SHEN_STEADY = 150;
export function stunFor(m: Martial, ticks: number): number {
  return Math.max(1, ticks - Math.floor(m.shen.max / SHEN_STEADY));
}

export function shenCap(attrs: Attributes, forceEff: number): number {
  return baseMax(attrs).shen + forceEff * 3;
}

/** Heartbeat recovery of 精 氣 神 (injuries heal slowly, every 5th tick). */
/** Pools grow with experience as NPCs' do (playtest 2026-12-17, owner: 「其他可以按 suggest 收」): 氣 by √經驗, 精 and 神 by half of
 *  it. Before this a player kept the 氣 of the day they were born, so later fights were one or two blows and 打坐 crawled. */
export function growPools(m: Martial): void {
  const b = Math.floor(Math.sqrt(Math.max(0, m.exp)));
  const was = m.grown ?? 0;
  if (b <= was) return;
  const add = (p: Pool, n: number) => { if (n > 0) { p.max += n; p.eff += n; p.cur += n; } };
  add(m.qi, b - was);
  add(m.jing, Math.floor(b / 2) - Math.floor(was / 2));
  add(m.shen, Math.floor(b / 2) - Math.floor(was / 2));
  m.grown = b;
}

export function recover(m: Martial, attrs: Attributes, time: number, blocked?: Set<string>): void {
  const fighting = !!m.fight;
  for (const [name, pool, attr] of [["jing", m.jing, attrs.spi], ["qi", m.qi, attrs.con], ["shen", m.shen, attrs.cps]] as const) {
    if (blocked?.has(name)) continue; // a condition (poison…) stops it healing on its own
    if (!fighting && time % 5 === 0 && pool.eff < pool.max) pool.eff += 1;
    if (pool.cur < pool.eff) {
      const gain = fighting ? 1 : 1 + Math.floor(pool.max / 40) + Math.floor(attr / 10);
      pool.cur = Math.min(pool.eff, pool.cur + gain);
    }
  }
}

export const MEDITATE_MIN = 10;
export const MEDITATE_PER_TICK = 10;

/** Heartbeats a sleep takes; it brings back the whole of 精 氣 神, about four times as fast as standing about. */
export const SLEEP_TICKS = 8;
/** At one's own master's half as long: learning there is mostly sleeping (measured 2026-12-26: 2,000 潛能 took 14 minutes, 11 of them in bed). */
export const HOME_SLEEP_TICKS = 4;
/** One heartbeat asleep; true on waking. */
export function sleepStep(m: Martial): boolean {
  const b = m.busy!;
  b.left -= 1;
  for (const pool of [m.jing, m.qi, m.shen]) {
    if (pool.eff < pool.max) pool.eff = Math.min(pool.max, pool.eff + 1);
    pool.cur = b.left <= 0 ? Math.max(pool.cur, pool.eff) : Math.min(Math.max(pool.cur, pool.eff), pool.cur + Math.ceil(pool.max / SLEEP_TICKS));
  }
  if (b.left > 0) return false;
  delete m.busy;
  return true;
}
export interface BusyStep { done: boolean; grew?: "neili" | "shen"; capped?: boolean }

/** 氣 (or 精) pressed into one more point of 最大內力 (最大神) once the pool is full to twice its maximum: cheap at first,
 *  dearer as the vessel grows (owner 2026-12-14: 打坐 felt like it gave nothing). */
export function pressCost(max: number): number {
  return 3 + Math.floor(max / 50);
}

/** Pour n into a pool that holds twice its maximum; what overflows is pressed into the maximum (`pressCost` a point)
 *  up to cap, the rest lost once the maximum is at its cap. Shared by 打坐, 吐納 and 靈石. */
export function pressInto(cur: number, max: number, cap: number, n: number): { cur: number; max: number; grew: number; atCap: boolean } {
  cur += n;
  let grew = 0;
  while (cur > max * 2 && max < cap) {
    const cost = pressCost(max);
    if (cur - max * 2 < cost && max > 0) break; // not enough left over for another point yet
    cur -= cost;
    max += 1;
    grew++;
  }
  // what is left over, short of one more point, stays in the pool for the next sitting (playtest 2026-12-17: it was thrown
  // away, so once a point cost more than one sitting's 氣, or one 靈石, nothing ever grew again: 真元 stuck near 4850)
  let atCap = false;
  if (cur > max * 2 && max >= cap) { cur = max * 2; atCap = true; }
  return { cur, max, grew, atCap };
}

/**
 * One tick of 打坐 (氣 -> 內力) or 吐納 (精 -> 神). The cost was paid when it started; here it flows in, faster with
 * deeper 內功. Once the pool is full (twice its maximum), what keeps flowing in is pressed into the maximum
 * (`pressCost` a point), up to the cap; the pool stays full, nothing is thrown away.
 */
export function meditateStep(m: Martial, attrs: Attributes, forceEff: number): BusyStep {
  const b = m.busy!;
  const n = Math.min(MEDITATE_PER_TICK + Math.floor(forceEff / 2), b.left);
  b.left -= n;
  const out: BusyStep = { done: b.left <= 0 };
  const flow = (cur: number, max: number, cap: number): { cur: number; max: number } => {
    const r = pressInto(cur, max, cap, n);
    if (r.grew) out.grew = b.kind === "dazuo" ? "neili" : "shen";
    if (r.atCap && !b.capped) { out.capped = true; b.capped = true; }
    return r;
  };
  if (b.kind === "dazuo") {
    const r = flow(m.neili, m.maxNeili, neiliCap(forceEff, m));
    m.neili = r.cur; m.maxNeili = r.max;
  } else {
    const r = flow(m.shen.cur, m.shen.max, shenCap(attrs, forceEff));
    m.shen.cur = r.cur;
    if (r.max !== m.shen.max) { m.shen.max = r.max; m.shen.eff = r.max; }
  }
  if (out.done) delete m.busy;
  return out;
}

/** Money in words: 3兩黃金 12兩白銀 50文銅錢 (100 文 = 1 兩白銀, 100 兩白銀 = 1 兩黃金). */
export function formatMoney(wen: number): string {
  if (wen <= 0) return tr("沒有錢");
  const gold = Math.floor(wen / 10_000), silver = Math.floor((wen % 10_000) / 100), copper = wen % 100;
  const parts: string[] = [];
  if (gold) parts.push(tr("{0}兩黃金", gold));
  if (silver) parts.push(tr("{0}兩白銀", silver));
  if (copper) parts.push(tr("{0}文銅錢", copper));
  return parts.join(" ");
}

/** A word for how hurt someone looks, from the share of 氣 left (XKX status_msg style). */
export function healthWord(p: Pool): string {
  const r = p.max ? p.cur / p.max : 0;
  if (r >= 1) return tr("精神飽滿");
  if (r > 0.8) return tr("略有倦意");
  if (r > 0.6) return tr("氣喘吁吁");
  if (r > 0.4) return tr("腳步踉蹌");
  if (r > 0.2) return tr("搖搖欲墜");
  return tr("奄奄一息");
}
