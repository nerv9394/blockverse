// 話本 (owner 2026-12-21: 「玩家可以當睇小說咁追蹤整個主劇情發生…劇情解謎不影響發展，任務不接不做沒影響」): follow a book
// at the storyteller (`NpcDef.sagas`), then walk to the room of each chapter in turn to read it (`Martial.sagas`: book ->
// chapters read). Reading changes nothing else: no experience, no money, no quests.
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";
import type { SagaDef } from "../data/sagas.js";

/** The first chapter from `i` on whose room this world has (others are passed over), or the end. */
export function nextChapter(g: Game, s: SagaDef, i: number): number {
  while (i < s.chapters.length && !g.world.places.findRoom(s.chapters[i].room)) i++;
  return i;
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

export function sagaRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "saga") return undefined;
  const m = p.martial;
  if (!m) return { ok: false };
  const s = typeof a.id === "string" ? C.sagas.get(a.id) : undefined;
  if (!s) return { ok: false, message: tr("沒有這部書。") };
  m.sagas ??= {};
  if (a.op === "drop") {
    if (!(s.id in m.sagas)) return { ok: false, message: tr("你沒有在追讀《{0}》。", s.name) };
    delete m.sagas[s.id];
    return { ok: true, message: tr("你放下了《{0}》，讀過的還記得。", s.name) };
  }
  if (s.id in m.sagas) return { ok: false, message: tr("你已經在追讀《{0}》了。", s.name) };
  if (!tellerHere(g, p)) return { ok: false, message: tr("要在說書先生那裡，才能開始追讀一部書。") };
  m.sagas[s.id] = 0;
  g.emit({ to: p.id, text: tr("說書先生醒木一拍：「好，今天就從《{0}》說起！」", s.name), saga: { id: s.id, ch: -1 } });
  return { ok: true };
}
