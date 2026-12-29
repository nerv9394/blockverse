// 同宿的人 (data/guests.ts): at a place to rest there is sometimes somebody by the fire, by the seed, the place and the turn of three days (as with what lies about, rules/forage.ts); never one whom this player has met.
import { C } from "../content.js";
import { GUESTS, type Guest } from "../data/guests.js";
import { LAND } from "../data/land.js";
import type { Action, Game, Player, Result } from "../game.js";
import { gainPot } from "../combat.js";
import { hash2 } from "../noise.js";
import { earnQuiet } from "../martial.js";
import { t as tr } from "../i18n.js";
import { FIND_TURN, restAt, restKind } from "./forage.js";
import { roadWorth } from "./roads.js";
import { stuffNews } from "./stuff.js";

/** How often there is anyone, how many turns until one is met again, and how often it is such a one, if any is due. */
export const GUEST_SHARE = 0.6, AGAIN_AFTER = 2, AGAIN_SHARE = 0.7;
const spot = (p: Player): string => `g:${p.id}|${p.x},${p.y}`;
/** Who sits here with p now. */
export function guestHere(g: Game, p: Player): Guest | undefined {
  const m = p.martial; if (!m || m.fight || !restAt(g, p.x, p.y) || (g.searched.get(spot(p)) ?? -Infinity) > g.time) return undefined;
  const turn = Math.floor(g.time / FIND_TURN); if (hash2(g.world.seed, p.x, p.y, 8100 + turn) >= GUEST_SHARE) return undefined;
  const kind = restKind(g, p.x, p.y)!, met = new Set(m.guests ?? []);
  const due = (x: Guest): boolean => { if (!x.after) return true; if (!met.has(x.after)) return false; const w = m.met?.[x.after]; return !w || (turn - w[1] >= AGAIN_AFTER && (w[2] !== p.x || w[3] !== p.y)); };
  const open = GUESTS.filter((x) => !met.has(x.id) && (!x.at || x.at.includes(kind)) && due(x)), again = open.filter((x) => x.after), fits = again.length && (hash2(g.world.seed, p.x, p.y, 8400 + turn) < AGAIN_SHARE || again.length === open.length) ? again : open.filter((x) => !x.after);
  return fits[Math.floor(hash2(g.world.seed, p.x, p.y, 8200 + turn) * fits.length)];
}
/** What he says, with what one remembers of the time before, if one has met him or his. */
export function guestText(p: Player, x: Guest): string { const w = x.after ? p.martial?.met?.[x.after] : undefined, was = w && x.since?.[w[0]]; return tr(x.text) + (was ? "\n" + tr(was) : ""); }
export function guestRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "guest") return undefined;
  const x = guestHere(g, p), w = x?.ways[a.n]; if (!x || !w) return { ok: false, message: tr("火邊沒有人。") };
  const m = p.martial!, got = w.gives ?? {}, notes: string[] = []; (m.guests ??= []).push(x.id); (m.met ??= {})[x.id] = [a.n, Math.floor(g.time / FIND_TURN), p.x, p.y]; g.searched.set(spot(p), (Math.floor(g.time / FIND_TURN) + 1) * FIND_TURN);
  if (got.virtue) m.virtue = (m.virtue ?? 0) + got.virtue;
  if (got.item) { const n = got.count ?? 1; p.inventory[got.item] = (p.inventory[got.item] ?? 0) + n; notes.push(tr("{0} +{1}", C.items.get(got.item)!.name, n)); }
  const n = roadWorth(m.exp, 100), { now, later } = earnQuiet(m, n), pot = Math.floor(gainPot(m, Math.floor(n / 2))); notes.push(tr("經驗 +{0}", now + later), tr("潛能 +{0}", pot)); if (got.virtue) notes.push(tr("正氣 +{0}", got.virtue));
  const i = Math.floor(hash2(g.world.seed, p.x, p.y, 8300 + g.time) * LAND.regions.length), said = got.news ? "\n" + tr("（聽他說，{0}，{1}。）", stuffNews(g, LAND.regions[i]!.id), stuffNews(g, LAND.regions[(i + 1 + (g.time % (LAND.regions.length - 1))) % LAND.regions.length]!.id)) : "";
  return { ok: true, message: `${tr(w.text)}${said}\n${tr("（同宿錄：第 {0} 人。{1}）", m.guests.length, notes.join(tr("，")))}` };
}
