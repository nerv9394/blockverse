// 後人怎麼說: those who live where a chapter happened tell what later ages made of it (data/lore.ts). Whoever is in a book himself does
// not: 關羽 cannot say what the histories left out of him. Where nobody else lives, someone passing by tells it.
import { C } from "../content.js";
import { LORE, type Lore } from "../data/lore.js";
import { gainPot } from "../combat.js";
import type { Game, Player } from "../game.js";
import { asWritten, t as tr } from "../i18n.js";
import type { NpcDef } from "../npcs.js";
import type { SagaDef } from "../data/sagas.js";

export const LORE_POT = 10;
const keyOf = (s: SagaDef, i: number): string => `${s.id}:${asWritten("sagas", s).chapters[i]!.title}`;
export const loreOf = (s: SagaDef, i: number): Lore[] => LORE[keyOf(s, i)] ?? [];
export const loreHeard = (p: Player, s: SagaDef, i: number): boolean => !!p.martial?.later?.includes(keyOf(s, i));

let cast: Set<string> | undefined;
/** Someone of no book, and in his right mind to talk. */
function plain(n: NpcDef): boolean {
  cast ??= new Set(C.sagas.list().flatMap((s) => s.chapters.flatMap((c) => c.people ?? [])));
  return !n.beast && !n.aggressive && !n.arena && !n.sagas && !cast.has(n.id);
}
/** The chapters that happened where one stands and have something told of them. */
export function loreAt(g: Game, x: number, y: number): { s: SagaDef; i: number }[] {
  const place = g.world.placeAt(x, y)?.place, out: { s: SagaDef; i: number }[] = [];
  if (place) for (const s of C.sagas.list()) for (let i = 0; i < s.chapters.length; i++) if (loreOf(s, i).length) {
    const r = g.world.places.findRoom(s.chapters[i]!.room);
    if (r && g.world.placeAt(r.x, r.y)?.place === place) out.push({ s, i });
  }
  return out;
}
/** Does this one tell of what happened here? */
export const tellsLore = (g: Game, n: NpcDef): boolean => { const at = plain(n) ? g.npcs.get(n.id) : undefined; return !!at && loreAt(g, at.x, at.y).length > 0; };
/** Who tells p of a chapter where it happened (undefined: he is not there). The storyteller tells of what one has read. */
export function loreTeller(g: Game, p: Player, s: SagaDef, i: number): string | undefined {
  const here = g.world.placeAt(p.x, p.y), room = here?.room;
  const by = [...g.npcs.values()].filter((n) => !n.dead && ((n.x === p.x && n.y === p.y) || (!!room && g.world.placeAt(n.x, n.y)?.room === room))).map((n) => C.npcs.get(n.id)).filter((n): n is NpcDef => !!n);
  if ((p.martial?.sagas?.[s.id] ?? 0) > i) { const t = by.find((n) => n.sagas); if (t) return t.name; }
  if (!loreAt(g, p.x, p.y).some((c) => c.s === s && c.i === i)) return undefined;
  const c = s.chapters[i]!; // (not one who was in it himself: Ximen Qing told what people thought of his own death)
  return by.find((n) => plain(n) && !c.people?.includes(n.id) && !c.text.includes(n.name))?.name ?? [tr("路過的讀書人"), tr("路邊歇腳的老人家"), tr("趕路的貨郎")][i % 3];
}
export const loreKind = (l: Lore): string => l.kind === "史" ? tr("史書記載") : l.kind === "俗" ? tr("民間傳說") : tr("後人的話");
/** The words of it, and the first time a little potential. */
export function tellLore(p: Player, who: string, s: SagaDef, i: number): string {
  const m = p.martial, first = !!m && !loreHeard(p, s, i), n = loreOf(s, i).length * LORE_POT;
  if (first) { (m.later ??= []).push(keyOf(s, i)); gainPot(m, n); }
  return [tr("{0}說起《{1}》裡的「{2}」：", who, s.name, s.chapters[i]!.title), ...loreOf(s, i).map((l) => `【${loreKind(l)}】${tr(l.text)}`), ...(first ? [tr("（聽了後人的話，潛能 +{0}）", n)] : [])].join("\n");
}
/** Asked for the tales of the place: one not heard yet, and when all are, each in its turn. */
export function askLore(g: Game, p: Player, n: NpcDef): string | undefined {
  if (!tellsLore(g, n)) return undefined;
  const at = g.npcs.get(n.id)!, all = loreAt(g, at.x, at.y), c = all.find((x) => !loreHeard(p, x.s, x.i)) ?? all[g.time % all.length]!;
  return tellLore(p, n.name, c.s, c.i);
}
