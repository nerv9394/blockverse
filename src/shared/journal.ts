// Replay verification ("評定"): a character from a single-player world may enter another
// world only if replaying its world's journal with the shared rules gives the same character.
import { Game, type JournalEntry, type Player } from "./game.js";
import { seedFromText } from "./noise.js";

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
  if (!journal.length) return { ok: false, reason: "冇行動紀錄（舊版世界唔可以帶出）。" };
  if (journal.length > 200_000) return { ok: false, reason: "紀錄太大。" };
  for (let i = 0; i < journal.length; i++) {
    const e = journal[i];
    if (e.a.player !== playerId) return { ok: false, reason: "世界入面有其他玩家，只可以帶出純單機角色。" };
    if (e.a.type === "admit") return { ok: false, reason: "角色曾經由其他世界帶入，唔可以再帶出。" };
    if (i > 0 && e.t < journal[i - 1].t) return { ok: false, reason: "紀錄時間錯亂。" };
    const j = i + SPEED_MAX_ACTIONS;
    if (j < journal.length && journal[j].t - e.t < SPEED_WINDOW_MS) return { ok: false, reason: "動作快得唔合理，似係外掛。" };
  }
  const g = new Game(req.seed, req.gen ?? 1);
  g.addPlayer(playerId, req.claim.name);
  for (const e of journal) {
    if (!g.apply(e.a, e.t).ok) return { ok: false, reason: "紀錄同規則對唔上，資料可能俾人改過。" };
  }
  const replayed = g.players.get(playerId)!;
  if (!replayed.character) return { ok: false, reason: "未建立角色。" };
  if (!sameJson(replayed.character, req.claim.character) || !sameJson(replayed.inventory, req.claim.inventory)
    || (req.claim.martial && !sameJson(replayed.martial, req.claim.martial))) {
    return { ok: false, reason: "角色資料同紀錄對唔上，資料可能俾人改過。" };
  }
  return { ok: true, player: replayed, hash: journalHash(req) };
}
