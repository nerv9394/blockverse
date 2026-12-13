// One blow of XKX-style combat: attack power against dodge, then parry, then damage.
// Pure: everything comes from the fighters, the content registries and the `rand` passed in.
import type { Attributes } from "./character.js";
import { C } from "./content.js";
import { effLevel, healthWord, stunFor, type Martial } from "./martial.js";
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
  /** Own attack texts used when barehanded (beasts). */
  moves?: Move[];
  /** Own dodge / block texts (beasts). */
  defend?: string[];
  player: boolean;
}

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
function special(f: Fighter, basic: string): SkillDef | undefined {
  const sp = C.skills.get(f.m.enabled[basic] ?? "");
  if (!sp || !(f.m.skills[sp.id]?.lv > 0)) return undefined;
  return (sp.weapon ?? null) === (f.weapon?.kind ?? null) || basic === "dodge" ? sp : undefined;
}

export interface Blow {
  /** Text with $N (attacker) and $n (defender) still in it. */
  text: string;
  hit: boolean;
  damage: number;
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
export interface StrikeOptions { move?: Move; hit?: number; dmg?: number }

export function strike(a: Fighter, d: Fighter, rand: () => number, opts: StrikeOptions = {}): Blow {
  const basic = attackBasic(a);
  const sp = basic ? special(a, basic.id) : undefined;
  const attLv = basic ? effLevel(a.m, basic.id) : 0;
  const moves = sp?.moves?.length ? sp.moves : !a.weapon && a.moves?.length ? a.moves : basic?.moves ?? [{ text: tr("$N撲向$n的$l。") }];
  const move = opts.move ?? pick(moves, rand());
  const limb = tr(pick(LIMBS, rand()));
  let blowCondition: string | undefined;
  let text = move.text.replace(/\$l/g, limb).replace(/\$w/g, a.weapon?.name ?? tr("雙手"));

  const meal = a.m.meal ? C.meals.get(a.m.meal.id) : undefined; // 飽食加成 (酒膽, 酒足飯飽…)
  const ap = power(attLv, a.m.exp, a.attrs.str) * (100 + (move.hit ?? 0) + (opts.hit ?? 0) + (meal?.hit ?? 0)) / 100
    * (a.m.conditions?.drunk ? 0.8 : 1);
  const learn = (f: Fighter, id: string | undefined) => { if (f.player && id) improve(f.m, id, 1); };
  learn(a, basic?.id);
  learn(a, sp?.id);

  // dodge
  const dodgeSp = special(d, "dodge");
  const guardDown = d.m.berserk ? 0.7 : 1;
  const dp = power(effLevel(d.m, "dodge"), d.m.exp, d.attrs.dex) * guardDown;
  if (rand() * (ap + dp) < dp) {
    const texts = d.defend ?? dodgeSp?.dodge ?? C.skills.get("dodge")?.dodge ?? [tr("$n閃開了。")];
    learn(d, "dodge");
    learn(d, dodgeSp?.id);
    return { text: `${text}\n${pick(texts, rand())}`, hit: false, damage: 0 };
  }
  // parry (counts half: a parry only turns part of the blows)
  const parrySp = special(d, "parry");
  const pp = power(effLevel(d.m, "parry"), d.m.exp, d.attrs.str) * guardDown;
  if (rand() * (ap + pp) < pp / 2) {
    const own = d.weapon ? C.skills.find((s) => !s.basic && s.weapon === d.weapon!.kind) : C.skills.find((s) => !s.basic && !!s.moves && !s.weapon);
    const texts = d.defend ?? parrySp?.parry ?? own?.parry ?? C.skills.get("parry")?.parry ?? [tr("$n擋開了。")];
    learn(d, "parry");
    learn(d, parrySp?.id);
    return { text: tr("{0}\n{1}", text, pick(texts, rand()).replace(/\$w/g, d.weapon?.name ?? tr("雙手"))), hit: false, damage: 0 };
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
  dmg = Math.max(1, dmg - d.armor);
  if (d.m.ward) dmg = Math.max(1, Math.floor(dmg / 2)); // a 護身符
  d.m.qi.cur -= dmg;
  d.m.qi.eff = Math.max(0, d.m.qi.eff - Math.floor(dmg / (a.weapon ? 3 : 5)));
  if (d.m.qi.cur > d.m.qi.eff) d.m.qi.cur = d.m.qi.eff;
  text += `\n${hitWord(dmg, d.m.qi.max, !!a.weapon)}`;
  if (shaken) text += `\n${tr("$n被這一擊震得心神失守，一時呆住了！")}`;
  if (move.condition && rand() < (move.condition.chance ?? 1)) {
    const c = (d.m.conditions ??= {});
    c[move.condition.id] = Math.max(c[move.condition.id] ?? 0, move.condition.ticks);
    blowCondition = move.condition.id;
  }
  if (d.m.qi.cur > 0) text += tr("（$n看起來{0}）", healthWord(d.m.qi));
  // experience: only for hitting someone not far below you
  if (a.player && d.m.exp * 3 + 30 >= a.m.exp) {
    a.m.exp += 1 + Math.min(4, Math.floor(Math.max(0, d.m.exp - a.m.exp) / 2000));
    a.m.pot = Math.min(potCap(a.m), a.m.pot + 1);
  }
  return { text, hit: true, damage: dmg, condition: blowCondition };
}

/** Most 潛能 one may hold. */
export function potCap(m: Martial): number {
  return 200 + Math.floor(m.exp / 10);
}

/** Write a combat text for one viewer: 你 for whichever side they are. */
export function phrase(text: string, a: { id: string; name: string }, d: { id: string; name: string }, viewer?: string): string {
  return text.replace(/\$N/g, viewer === a.id ? tr("你") : a.name).replace(/\$n/g, viewer === d.id ? tr("你") : d.name);
}
