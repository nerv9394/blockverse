// 露宿 (owner 2026-12-27: 「合成可合睡袋，在野外可以睡覺，但要生火」): a 營火 (made of two pieces of wood: 「火要製營火」) lit on open ground, and beside it, in a bedroll, one sleeps as well as at an inn, for nothing.
// A fire burns a quarter of a day, half as long in the rain, and keeps the beasts off: they do not spring at anyone beside it.
import { C } from "../content.js";
import { t as tr } from "../i18n.js";
import type { Action, Game, Player, Result } from "../game.js";
import { key } from "../world.js";
import { weatherAt } from "../time.js";
import { restAt } from "./forage.js";
import { homeBed } from "./home.js";

export const FIRE_WOOD = 2, FIRE_TICKS = 72;
const FIRE = "yinghuo", SOFT = new Set(["grass", "sand", "dirt", "snow", "desert", "field", "reed"]);
/** Heartbeats the fire here still burns; 0: none. */
export const fireAt = (g: Game, x: number, y: number): number => Math.max(0, (g.fires.get(key(x, y)) ?? 0) - g.time);
/** Open ground: grass, sand, earth or snow anywhere, and whatever one walks on out in the country. Not on paved streets, nor in a house. */
export function fireGround(g: Game, x: number, y: number): boolean {
  const t = C.tiles.get(g.world.get(x, y)); return !!t?.walkable && !t.trap && (SOFT.has(t.paint ?? "") || (!g.world.isTown(x, y) && t.id !== "floor"));
}
/** What one sleeps in, if it is in the bag: the best (in fewer heartbeats one is rested). */
export const bedroll = (p: Player): string | undefined => Object.keys(p.inventory).filter((id) => p.inventory[id] > 0 && C.items.get(id)?.bedroll).sort((a, b) => C.items.get(a)!.bedroll! - C.items.get(b)!.bedroll!)[0];
/** Why one cannot sleep out here; undefined: one can. */
export function noCamp(g: Game, p: Player): string | undefined {
  if (restAt(g, p.x, p.y) || homeBed(g, p.x, p.y)) return undefined; const bag = bedroll(p), lit = fireAt(g, p.x, p.y) > 0; if (bag && lit) return undefined;
  if (!fireGround(g, p.x, p.y)) return tr("這裡沒有地方可以睡。客店、車馬行，還有自己師父那裡，都有床鋪。帶了睡袋，也可以到野外生一堆火，睡在火邊。");
  return bag ? tr("夜裡冷，野獸也多，要先點起營火才能睡。（合成營火：木頭 {0} 塊）", FIRE_WOOD) : lit ? tr("火有了，還要有個睡袋才睡得著。（合成睡袋：皮 2 張，打野獸就有）") : tr("在野外過夜，要有睡袋，還要一堆營火。（合成睡袋：皮 2 張，打野獸就有；合成營火：木頭 {0} 塊）", FIRE_WOOD);
}
export function campRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "campfire") return undefined;
  if (p.martial?.fight) return { ok: false, message: tr("正在打鬥，哪有工夫生火！") };
  if (!fireGround(g, p.x, p.y)) return { ok: false, message: tr("這裡不能生火。到野外的草地、沙地或泥地上去。") };
  if (fireAt(g, p.x, p.y) > FIRE_TICKS / 2) return { ok: false, message: tr("這裡的火燒得正旺，不用再添了。") };
  if (!p.inventory[FIRE]) return { ok: false, message: tr("你身上沒有營火。先合成一個：木頭 {0} 塊。（到樹旁邊「挖」就有木頭）", FIRE_WOOD) };
  if (--p.inventory[FIRE]! <= 0) delete p.inventory[FIRE];
  const wet = !!C.weathers.get(weatherAt(g.world.seed, g.time)?.id ?? "")?.wet, was = fireAt(g, p.x, p.y);
  g.fires.set(key(p.x, p.y), g.time + (wet ? FIRE_TICKS / 2 : FIRE_TICKS)); g.room(p, tr("{0}生了一堆火。", p.name));
  return { ok: true, message: was ? tr("你把新的柴添了進去，火又旺了起來。") : wet ? tr("雨裡的柴很難點著。你用身子擋著，吹了又吹，火總算起來了，只是燒不久。") : tr("你用石頭圍了一圈，把營火架好，火舌慢慢舔了上來，四周一下子暖了。") };
}
/** Every heartbeat: those burnt out are gone. */
export function firesBurn(g: Game): void {
  for (const [k, t] of g.fires) if (t <= g.time) { g.fires.delete(k); const [x, y] = k.split(",").map(Number); g.emit({ at: [x, y], text: tr("火慢慢暗下去，剩下一堆灰。") }); }
}
