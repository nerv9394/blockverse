// Replay verification ("評定"): a character from a single-player world may enter another
// world only if replaying its world's journal with the shared rules gives the same character.
import { Game, type JournalEntry, type Player } from "./game.js";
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

function sameJson(a: unknown, b: unknown): boolean {
  const norm = (v: unknown): unknown =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([x], [y]) => (x < y ? -1 : 1)).map(([k, x]) => [k, norm(x)]))
      : v;
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}

export function verifyImport(req: ImportRequest): Verdict {
  const { journal, playerId } = req;
  if (!journal.length) return { ok: false, reason: tr("沒有行動紀錄（舊版世界不能帶出）。") };
  if (journal.length > 200_000) return { ok: false, reason: tr("紀錄太大。") };
  for (let i = 0; i < journal.length; i++) {
    const e = journal[i];
    if (e.a.player !== playerId) return { ok: false, reason: tr("世界裡有其他玩家，只能帶出純單機角色。") };
    if (e.a.type === "admit") return { ok: false, reason: tr("角色曾經從其他世界帶入，不能再帶出。") };
    if (i > 0 && e.t < journal[i - 1].t) return { ok: false, reason: tr("紀錄時間錯亂。") };
    const j = i + SPEED_MAX_ACTIONS;
    if (j < journal.length && journal[j].t - e.t < SPEED_WINDOW_MS) return { ok: false, reason: tr("動作快得不合理，疑似外掛。") };
  }
  const g = new Game(req.seed, req.gen ?? 1);
  g.addPlayer(playerId, req.claim.name);
  for (let i = 0; i < journal.length; i++) {
    const e = journal[i], r = g.apply(e.a, e.t);
    // say which step and why, so a player can report it (owner 2026-12-18: 帶入 failed with no clue why)
    if (!r.ok) return { ok: false, reason: tr("紀錄和規則對不上（第 {0} 步「{1}」：{2}）。可能是遊戲規則更新了，或者資料被改過。", i + 1, e.a.type, (r.message ?? "").slice(0, 60)) };
  }
  const replayed = g.players.get(playerId)!;
  if (!replayed.character) return { ok: false, reason: tr("未建立角色。") };
  if (!sameJson(replayed.character, req.claim.character) || !sameJson(replayed.inventory, req.claim.inventory)
    || (req.claim.martial && !sameJson(replayed.martial, req.claim.martial))) {
    return { ok: false, reason: tr("角色資料和紀錄對不上，資料可能被人改過。") };
  }
  return { ok: true, player: replayed, hash: journalHash(req) };
}
