// 評定 (owner 2026-12-21: 「要驗證 total 能夠唔過上限就 ok，而且應該有個系數去 check，能力過火 black 好明顯」): a character from a
// single-player world may enter a room if nothing about it passes what the rules allow for its experience. Replaying the
// whole journal (the old way) broke with almost every update and with every world moved up to a new map, so the check
// now reads the character itself: each capped quantity is set against its cap, the worst ratio is its 系數, and above
// CLAIM_SLACK it is refused, naming what is over. A save edited a little within the caps gets through; one with powers
// beyond what its experience allows does not.
import { soundTrade } from "./rules/trade.js";
import { laidBack } from "./rules/dream.js";
import { soundGallery } from "./rules/gallery.js";
import { C } from "./content.js";
import { ATTR_TOTAL_MAX, checkName } from "./character.js";
import { baseMax, canRaise, neiliCap, shenCap, type Martial } from "./martial.js";
import { potCap } from "./combat.js";
import { grown } from "./quests.js";
import type { JournalEntry, Player } from "./game.js";
import { seedFromText } from "./noise.js";

import { t as tr } from "./i18n.js";
/** At most this many actions inside any 3-second window (holding a direction key is about 7/s). */
export const SPEED_WINDOW_MS = 3000;
export const SPEED_MAX_ACTIONS = 30;

export interface ImportRequest {
  seed: string;
  /** World generation version of the world the journal comes from (missing = 1). */
  gen?: number;
  playerId: string;
  journal: JournalEntry[];
  claim: Player;
}

export type Verdict =
  | { ok: true; player: Player; hash: string }
  | { ok: false; reason: string };

/** Short fingerprint of a journal, used to refuse the same character twice. */
export function journalHash(req: ImportRequest): string {
  return `${req.seed}:${seedFromText(JSON.stringify(req.journal)).toString(36)}:${req.journal.length}`;
}


/** How far over its caps a character may be (rounding, older rules) before it is refused: 1.1 = ten per cent. */
export const CLAIM_SLACK = 1.1;
/** Attributes a race and traits may add, and what the dice could roll before the total was bounded (8 × 18). */
const ATTR_ROLL_MAX = 8 * 18;

/** Highest level allowed for this experience (level³ / 10 ≤ exp). */
function levelCap(exp: number): number {
  let lv = 0;
  while (canRaise(lv + 1, exp)) lv++;
  return lv;
}

export interface ClaimCheck { label: string; have: number; cap: number }

/** The most 潛能 the errands done once can have given: it is kept over the cap, so one may honestly bring it along. */
function storiesPot(m: Martial): number {
  let n = 0;
  for (const id of Object.keys(m.quests?.done ?? {})) {
    const q = C.quests.get(id); if (!q || q.repeat) continue;
    n += Math.max(0, ...[q.reward, ...Object.values(q.endings ?? {}).map((e) => e.reward)].map((r) => (r ? grown(r, m.exp).pot ?? r.pot ?? 0 : 0)));
  }
  return n;
}
/** Every capped quantity of a character against its cap (shown to the host too). */
export function claimChecks(claim: Player): ClaimCheck[] {
  const c = claim.character!, m: Martial | undefined = claim.martial;
  const out: ClaimCheck[] = [];
  const raceBonus = Object.values(C.races.get(c.race)?.bonus ?? {}).reduce((a, b) => a + (b ?? 0), 0);
  const attrSum = Object.values(c.attrs).reduce((a, b) => a + b, 0);
  out.push({ label: tr("天賦總和"), have: attrSum, cap: Math.max(ATTR_TOTAL_MAX, ATTR_ROLL_MAX) + raceBonus + 2 });
  for (const v of Object.values(c.attrs)) out.push({ label: tr("單項天賦"), have: v, cap: 18 + 6 });
  if (!m) return out;
  const exp = Math.max(0, m.exp);
  const cap = levelCap(exp);
  for (const [id, s] of Object.entries(m.skills)) out.push({ label: tr("技能「{0}」", C.skills.get(id)?.name ?? id), have: s.lv, cap: Math.max(1, cap) });
  out.push({ label: tr("潛能"), have: m.pot, cap: potCap(m) + storiesPot(m) });
  // 內功 as it counts for the caps: the best art that may be enabled on 內功, plus half the basic (and never less than the basic)
  const forceBasic = m.skills.force?.lv ?? 0;
  const forceArt = Math.max(0, ...Object.entries(m.skills).filter(([id]) => C.skills.get(id)?.basic?.includes("force")).map(([, s]) => s.lv));
  const forceEff = Math.max(forceBasic, forceArt + Math.floor(forceBasic / 2));
  out.push({ label: m.cultivator ? tr("最大真元") : tr("最大內力"), have: m.maxNeili, cap: Math.max(10, neiliCap(forceEff, m)) });
  const realms = C.realms.list();
  const realmBonus = m.cultivator ? realms.slice(0, (m.realm ?? 0) + 1).reduce((a, r) => a + r.bonus, 0) : 0;
  const grown = Math.floor(Math.sqrt(exp));
  const b = baseMax(c.attrs);
  out.push({ label: tr("最大氣"), have: m.qi.max, cap: b.qi + grown + realmBonus });
  out.push({ label: tr("最大精"), have: m.jing.max, cap: b.jing + Math.floor(grown / 2) + realmBonus });
  out.push({ label: tr("最大神"), have: m.shen.max, cap: Math.max(b.shen, shenCap(c.attrs, forceEff)) + Math.floor(grown / 2) + realmBonus });
  if (m.cultivator) out.push({ label: tr("境界"), have: m.realm ?? 0, cap: realms.findIndex((r) => r.need > m.maxNeili * CLAIM_SLACK) < 0 ? realms.length : Math.max(0, realms.findIndex((r) => r.need > m.maxNeili * CLAIM_SLACK) - 1) });
  return out;
}

/** The worst have / cap ratio: 1 or less is within the rules. */
export function claimRatio(checks: ClaimCheck[]): { ratio: number; worst?: ClaimCheck } {
  let ratio = 0, worst: ClaimCheck | undefined;
  for (const k of checks) {
    const r = k.cap > 0 ? k.have / k.cap : k.have > 0 ? Infinity : 0;
    if (r > ratio) { ratio = r; worst = k; }
  }
  return { ratio, worst };
}

/** Short fingerprint of a character, used to refuse the very same one twice in a room. */
export function claimHash(claim: Player): string {
  return `c:${claim.character?.name}:${seedFromText(JSON.stringify(claim.martial ?? {}) + JSON.stringify(claim.inventory)).toString(36)}`;
}

export function verifyImport(req: ImportRequest): Verdict {
  const claim = req.claim;
  if (claim?.dream) { if (claim.dream.was && claim.dream.inv) laidBack(claim); else delete claim.dream; } // nobody is believed what he dreams
  const c = claim?.character;
  if (!c) return { ok: false, reason: tr("未建立角色。") };
  const bad = checkName(c.name);
  if (bad) return { ok: false, reason: bad };
  if (!C.races.get(c.race) || !C.genders.get(c.gender)) return { ok: false, reason: tr("角色資料不完整。") };
  const m = claim.martial;
  const nums = [...Object.values(c.attrs), ...(m ? [m.exp, m.pot, m.maxNeili, m.neili, m.money, m.bank, m.qi.max, m.jing.max, m.shen.max, ...Object.values(m.skills).map((s) => s.lv)] : [])];
  if (nums.some((n) => typeof n !== "number" || !Number.isFinite(n) || n < 0)) return { ok: false, reason: tr("角色資料有不合理的數字。") };
  if (m) {
    // what is carried on the 夜路 is only what a run in that world has won; and nobody has gone so far
    delete m.night;
    if (m.nightBest !== undefined) m.nightBest = Math.max(0, Math.min(40, Math.floor(Number(m.nightBest) || 0)));
    soundGallery(m); soundTrade(m);
    for (const id of Object.keys(m.skills)) if (!C.skills.get(id)) delete m.skills[id];
    // 修士 and 境界 come only from a story: someone who was never made one by a quest is not one
    const done = m.quests?.done ?? {};
    if ((m.cultivator || (m.realm ?? 0) > 0) && !Object.keys(done).some((id) => C.quests.get(id)?.reward.cultivator)
    )
      return { ok: false, reason: tr("角色是修士，卻沒有做過成為修士的任務。") };
  }
  const { ratio, worst } = claimRatio(claimChecks(claim));
  if (ratio > CLAIM_SLACK && worst) {
    return { ok: false, reason: tr("能力超出上限（系數 {0}）：{1} {2}，以這個經驗最多 {3}。", ratio === Infinity ? "∞" : ratio.toFixed(2), worst.label, Math.floor(worst.have), Math.floor(worst.cap)) };
  }
  return { ok: true, player: claim, hash: claimHash(claim) };
}
