// One blow of XKX-style combat: attack power against dodge, then parry, then damage.
// Pure: everything comes from the fighters, the content registries and the `rand` passed in.
import { EDGE_DMG, EDGE_HIT, FORM_NAME, TENDER, TENDER_TILL, clash, formOf, type Form } from "./forms.js";
import { asYou } from "./english.js";
import type { Attributes } from "./character.js";
import { C } from "./content.js";
import { OVER, type Stroke } from "./data/sigils.js";
import { earnExp, effLevel, healthWord, stunFor, type Martial } from "./martial.js";
import { improve, type Move, type SkillDef } from "./skills.js";

import { t as tr } from "./i18n.js";
/** Anyone who can fight: a player or an NPC. */
export interface Fighter {
  id: string;
  name: string;
  x: number;
  y: number;
  m: Martial;
  attrs: Attributes;
  weapon?: { name: string; kind: string; damage: number };
  armor: number;
  /** What the gear adds, in percent, and what the weapon itself leaves (rules/gear.ts). */
  gives?: { attack: number; dodge: number; parry: number };
  leaves?: { id: string; chance: number; ticks: number };
  /** From the gear too: more harm to a kind of being, 氣 won back, conditions kept off (ItemDef). `tags`: what kind of being this is. */
  against?: Record<string, number>;
  drinks?: number;
  /** A 符紋 on what he strikes with (rules/sigil.ts), in percent: more harm, and more 行動力. */
  harm?: number;
  quick?: number;
  /** Which of 火 水 風 it is: one beats another. */
  mark?: Stroke;
  shuns?: string[];
  tags?: string[];
  /** On the 混戰台 blows are pulled: this much of the harm is left. */
  mild?: number;
  /** Own attack texts used when barehanded (beasts). */
  moves?: Move[];
  /** Own dodge / block texts (beasts). */
  defend?: string[];
  player: boolean;
}

/** 反震 (owner 2026-12-15): a blow full of 內力 on someone whose 內功 runs this many levels deeper comes back on the striker. */
export const REBOUND_GAP = 20;
/** Past the gap, every this many levels more send back the whole 加力 (up to `REBOUND_MAX` times it). */
export const REBOUND_SPAN = 40;
export const REBOUND_MAX = 1.5;

export const LIMBS = ["頭部", "頸", "胸口", "後心", "左肩", "右肩", "左臂", "右臂", "左手", "右手", "腰間", "小腹", "左腿", "右腿"];

/** XKX-like power of a skill: level³ / 3, plus experience, plus a little from the attribute behind it. */
export function power(lv: number, exp: number, attr: number): number {
  return (lv * lv * lv) / 3 + exp + attr * 20;
}

/** The basic skill a fighter attacks with: the one whose weapon kind matches what is in hand. */
export function attackBasic(f: Fighter): SkillDef | undefined {
  const kind = f.weapon?.kind ?? null;
  return C.skills.find((s) => !s.basic && !!s.moves?.length && (s.weapon ?? null) === kind);
}

/** The special skill enabled on `basic`, if it suits the weapon in hand. */
export function special(f: Fighter, basic: string): SkillDef | undefined {
  const sp = C.skills.get(f.m.enabled[basic] ?? "");
  if (!sp || !(f.m.skills[sp.id]?.lv > 0)) return undefined;
  return (sp.weapon ?? null) === (f.weapon?.kind ?? null) || basic === "dodge" ? sp : undefined;
}

/** What the body's conditions make of one's blows, guard, or the harm one takes. */
export function bodyFactor(m: Martial, of: "attack" | "guard" | "harm"): number {
  let f = 1;
  for (const id of Object.keys(m.conditions ?? {})) f *= 1 + (C.conditions.get(id)?.[of] ?? 0) / 100;
  return f;
}

/** How a blow went, for the screen: its way, the move or the art it is of, how it ended, and the art it was met with. */
export interface Told { form: Form; name: string; end: "hit" | "block" | "dodge"; by: string; grade?: number;
  /** It goes across by itself: the sword that flies (御劍), 劍氣 off a great art of a weapon, or a spell. For the screen only. */
  far?: "sword" | "qi" | "spell" }
export interface Blow {
  told: Told;
  /** Text with $N (attacker) and $n (defender) still in it. */
  text: string;
  hit: boolean;
  damage: number;
  /** 反震: what came back on the striker's 氣. */
  rebound?: number;
  /** A condition the blow left on the defender (e.g. poison). */
  condition?: string;
}

const pick = <T>(list: T[], r: number): T => list[Math.min(list.length - 1, Math.floor(r * list.length))];

function hitWord(dmg: number, max: number, weapon: boolean): string {
  const r = max ? dmg / max : 1;
  if (r < 0.05) return weapon ? tr("結果輕輕劃過，只擦破了一點皮。") : tr("結果輕輕擦中，$n似乎沒什麼感覺。");
  if (r < 0.1) return weapon ? tr("結果「嗤」一聲劃出一道血口！") : tr("結果打中了，$n痛得皺了皺眉。");
  if (r < 0.2) return weapon ? tr("結果砍個正著，鮮血立刻湧了出來！") : tr("結果「砰」一聲打個正著，$n退了幾步！");
  if (r < 0.35) return weapon ? tr("結果深深砍了進去，$n痛得整個人一震！") : tr("結果重重擊中，$n悶哼一聲，嘴角滲出血來！");
  return weapon ? tr("結果一下見骨，$n慘叫一聲，鮮血狂噴！") : tr("結果這一擊勢大力沉，$n整個人飛了出去！");
}

/**
 * a attacks d once. Changes both fighters' state (pools, 內力, skills, experience) and
 * returns the text. `rand` gives numbers in [0, 1).
 */
/** For special moves (絕招): the move to use instead of a random one, and extra hit / damage in percent. */
export interface StrikeOptions { move?: Move; hit?: number; dmg?: number; form?: Form }

// 行動力 (owner 2026-12-26: 「行動力滿才出招，所以大力會多很動力，敏會攻擊細」): it fills every heartbeat, the faster the nimbler one is, and at AP_FULL one strikes. What a blow takes of it goes by its way and by the strength
// behind it, and its harm goes by the same: a 剛 comes seldom and falls hard, a 快 comes often and is light. So no way is worth more than another by itself, only what it beats.
export const AP_FULL = 100;
const WEIGHT: Record<Form, number> = { gang: 1.35, kuai: 0.72, qiao: 1 };
const within = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
/** 行動力 won in one heartbeat. */
export const paceOf = (f: { attrs: Attributes; quick?: number }): number => Math.round(AP_FULL * within(1 + (f.attrs.dex - 15) * 0.012, 0.84, 1.36) * (1 + (f.quick ?? 0) / 100));
const brawn = (f: { attrs: Attributes }): number => within(1 + (f.attrs.str - 15) * 0.01, 0.88, 1.3);
/** What a blow that goes this way costs him. */
export const costOf = (f: { attrs: Attributes }, form: Form): number => Math.round(AP_FULL * WEIGHT[form] * brawn(f));
/** How heavily it falls: as much as it costs, a little less for one who is quick. */
const heft = (f: { attrs: Attributes }, form: Form): number => WEIGHT[form] * brawn(f) / within(1 + (f.attrs.dex - 15) * 0.008, 0.9, 1.22);

/** How much more a's gear does to such a one as d, in percent. */
export const versus = (a: Fighter, d: Fighter): number => (a.against ? Math.max(0, ...(d.tags ?? []).map((t) => a.against![t] ?? 0)) : 0);
/** The moves he has in hand: of the art he uses with this weapon, his own, or the plain ones. */
export function movesOf(f: Fighter): Move[] {
  const basic = attackBasic(f), sp = basic ? special(f, basic.id) : undefined;
  return sp?.moves?.length ? sp.moves : !f.weapon && f.moves?.length ? f.moves : basic?.moves ?? [];
}
export function strike(a: Fighter, d: Fighter, rand: () => number, opts: StrikeOptions = {}): Blow {
  const basic = attackBasic(a);
  const sp = basic ? special(a, basic.id) : undefined;
  const attLv = basic ? effLevel(a.m, basic.id) : 0;
  const own = movesOf(a), moves = own.length ? own : [{ text: tr("$N撲向$n的$l。") }];
  // (a player strikes only what is in his art; a beast with one way of its own may still lean another)
  const mean = a.m.lean?.f ?? a.m.stance, fit = mean ? moves.filter((x) => formOf(x) === mean) : moves, want = fit.length || a.m.lean ? mean : undefined;
  const move = opts.move ?? pick(fit.length ? fit : moves, rand());
  // 剛 快 巧: which way this blow goes, and which way the other is fighting
  const form = opts.form ?? want ?? formOf(move), rival = d.m.lean?.f ?? d.m.stance ?? d.m.lastForm, edge = clash(form, rival), him = a.player ? a : d,
    worth = edge * (him.player && him.m.exp < TENDER_TILL && (a.player ? edge < 0 : edge > 0) ? TENDER : 1);
  a.m.lastForm = form;
  const limb = tr(pick(LIMBS, rand()));
  let blowCondition: string | undefined;
  let text = move.text.replace(/\$l/g, limb).replace(/\$w/g, a.weapon?.name ?? tr("雙手"))
    + (a.player && edge ? (edge > 0 ? tr("（以{0}破{1}！）", tr(FORM_NAME[form]), tr(FORM_NAME[rival!])) : tr("（你的{0}被他的{1}剋住了）", tr(FORM_NAME[form]), tr(FORM_NAME[rival!]))) : "");

  const meal = a.m.meal ? C.meals.get(a.m.meal.id) : undefined; // 飽食加成 (酒膽, 酒足飯飽…)
  const ap = power(attLv, a.m.exp, a.attrs.str) * (100 + (move.hit ?? 0) + (opts.hit ?? 0) + (meal?.hit ?? 0) + (a.gives?.attack ?? 0)) / 100
    * (a.m.conditions?.drunk ? 0.8 : 1) * bodyFactor(a.m, "attack") * (1 + EDGE_HIT * worth);
  const learn = (f: Fighter, id: string | undefined) => { if (f.player && id) improve(f.m, id, 1); };
  learn(a, basic?.id);
  learn(a, sp?.id);

  const told = (end: Told["end"], by = ""): Told => ({ form, end, by, name: (/「([^」]{1,10})」/.exec(move.text)?.[1]) ?? sp?.name ?? basic?.name ?? "", ...(sp?.fly && a.weapon ? { far: "sword" as const } : {}) });
  // dodge
  const dodgeSp = special(d, "dodge");
  const guardDown = (d.m.berserk ? 0.7 : 1) * bodyFactor(d.m, "guard");
  const dp = power(effLevel(d.m, "dodge"), d.m.exp, d.attrs.dex) * guardDown * (1 + (d.gives?.dodge ?? 0) / 100);
  if (rand() * (ap + dp) < dp) {
    const texts = d.defend ?? dodgeSp?.dodge ?? C.skills.get("dodge")?.dodge ?? [tr("$n閃開了。")];
    learn(d, "dodge");
    learn(d, dodgeSp?.id);
    return { told: told("dodge", d.defend ? "" : dodgeSp?.name ?? C.skills.get("dodge")?.name), text: `${text}\n${pick(texts, rand())}`, hit: false, damage: 0 };
  }
  // parry (counts half: a parry only turns part of the blows)
  const parrySp = special(d, "parry");
  const pp = power(effLevel(d.m, "parry"), d.m.exp, d.attrs.str) * guardDown * (1 + (d.gives?.parry ?? 0) / 100);
  if (rand() * (ap + pp) < pp / 2) {
    const own = d.weapon ? C.skills.find((s) => !s.basic && !!s.parry && s.weapon === d.weapon!.kind) : C.skills.find((s) => !s.basic && !!s.moves && !s.weapon);
    const texts = d.defend ?? parrySp?.parry ?? own?.parry ?? C.skills.get("parry")?.parry ?? [tr("$n擋開了。")];
    learn(d, "parry");
    learn(d, parrySp?.id);
    return { told: told("block", d.defend ? "" : parrySp?.name ?? C.skills.get("parry")?.name), text: tr("{0}\n{1}", text, pick(texts, rand()).replace(/\$w/g, d.weapon?.name ?? tr("雙手"))), hit: false, damage: 0 };
  }
  // damage
  const base = a.attrs.str + attLv + (a.weapon?.damage ?? 0);
  let dmg = Math.floor(base * (0.5 + 0.5 * rand()) * (100 + (move.dmg ?? 0) + (opts.dmg ?? 0) + (meal?.dmg ?? 0) + (a.m.berserk ? 30 : 0)) / 100);
  let shaken = false;
  if (a.m.jiali > 0 && a.m.neili >= a.m.jiali) {
    a.m.neili -= a.m.jiali;
    dmg += a.m.jiali;
    const toShen = Math.max(0, Math.floor(a.m.jiali / 2) - Math.floor(effLevel(d.m, "force") / 4));
    d.m.shen.cur = Math.max(0, d.m.shen.cur - toShen);
    // a 神 worn out by blows full of 內力 gives way: 心神失守 for a moment (吐納 makes 神 deeper)
    if (toShen > 0 && d.m.shen.cur === 0) {
      d.m.stun = Math.max(d.m.stun ?? 0, stunFor(d.m, 2));
      d.m.shen.cur = Math.floor(d.m.shen.max / 10);
      shaken = true;
    }
  }
  // 反震: 內力 thrown at a far deeper 內功 comes back; the defender spends 內力 to throw it (half of what returns), so it
  // stops once the defender runs dry. Without 加力, or between near equals, nothing comes back.
  let rebound = 0;
  if (a.m.jiali > 0) {
    const gap = effLevel(d.m, "force") - effLevel(a.m, "force") - REBOUND_GAP;
    if (gap > 0 && d.m.neili > 0) {
      rebound = Math.min(Math.floor(a.m.jiali * Math.min(REBOUND_MAX, gap / REBOUND_SPAN)), d.m.neili * 2);
      if (rebound > 0) {
        d.m.neili -= Math.ceil(rebound / 2);
        a.m.qi.cur = Math.max(0, a.m.qi.cur - rebound);
        a.m.qi.eff = Math.max(1, a.m.qi.eff - Math.floor(rebound / 5));
        if (a.m.qi.cur > a.m.qi.eff) a.m.qi.cur = a.m.qi.eff;
      }
    }
  }
  dmg = Math.max(1, Math.floor((dmg - d.armor) * bodyFactor(d.m, "harm") * (1 + versus(a, d) / 100) * (1 + (a.harm ?? 0) / 100) * (a.mark && d.mark ? (OVER[a.mark] === d.mark ? 1.2 : OVER[d.mark] === a.mark ? 0.85 : 1) : 1) * (1 + EDGE_DMG * worth) * (d.mild ?? 1) * (opts.move ? 1 : heft(a, form))));
  if (d.m.ward) dmg = Math.max(1, Math.floor(dmg / 2)); // a 護身符
  d.m.qi.cur -= dmg;
  d.m.qi.eff = Math.max(0, d.m.qi.eff - Math.floor(dmg / (a.weapon ? 3 : 5)));
  if (d.m.qi.cur > d.m.qi.eff) d.m.qi.cur = d.m.qi.eff;
  text += `\n${hitWord(dmg, d.m.qi.max, !!a.weapon && !basic?.blunt)}`;
  if (shaken) text += `\n${tr("$n被這一擊震得心神失守，一時呆住了！")}`;
  if (rebound) text += `\n${rebound * 4 >= a.m.qi.max ? tr("$N的內力撞上$n深厚的內功，竟被原路震了回來，$N胸口如遭重擊，「哇」地噴出一口鮮血！") : tr("$N只覺一股反震之力從$n身上湧回，震得手臂發麻，氣血翻湧！")}`;
  if (a.drinks) a.m.qi.cur = Math.min(a.m.qi.eff, a.m.qi.cur + Math.ceil(dmg * a.drinks / 100));
  if (move.condition && !d.shuns?.includes(move.condition.id) && rand() < (move.condition.chance ?? 1)) {
    const c = (d.m.conditions ??= {});
    c[move.condition.id] = Math.max(c[move.condition.id] ?? 0, move.condition.ticks);
    blowCondition = move.condition.id;
  }
  const leaves = a.leaves ?? basic?.leaves;
  if (leaves && !d.shuns?.includes(leaves.id) && !blowCondition && !d.m.conditions?.[leaves.id] && !opts.move && rand() < leaves.chance) {
    (d.m.conditions ??= {})[leaves.id] = leaves.ticks;
    blowCondition = leaves.id;
  }
  if (d.m.qi.cur > 0) text += tr("（$n看起來{0}）", healthWord(d.m.qi));
  // experience: only for hitting someone not far below you
  if (a.player && d.m.exp * 3 + 30 >= a.m.exp) {
    earnExp(a.m, 1 + Math.min(4, Math.floor(Math.max(0, d.m.exp - a.m.exp) / 2000)));
    gainPot(a.m, 1);
  }
  return { told: told("hit"), text, hit: true, damage: dmg, condition: blowCondition, ...(rebound ? { rebound } : {}) };
}

/** Most 潛能 one may store up by fighting and by errands that can be done again. What an errand done once gives is kept over it
 *  (owner 2026-12-25: a story's 250 left a newcomer 20). */
export function potCap(m: Martial): number {
  return 200 + Math.floor(m.exp / 10);
}
/** Adds what there is room for, and never takes away what is already held over the cap. Returns what was added. */
export function gainPot(m: Martial, n: number): number {
  const add = Math.max(0, Math.min(potCap(m) - m.pot, n));
  m.pot += add; return add;
}

/** Write a combat text for one viewer: 你 for whichever side they are. */
export function phrase(text: string, a: { id: string; name: string }, d: { id: string; name: string }, viewer?: string): string {
  if (viewer === a.id) text = asYou(text, "$N");
  if (viewer === d.id) text = asYou(text, "$n");
  return text.replace(/\$N/g, a.name).replace(/\$n/g, d.name);
}
