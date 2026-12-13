// 釣魚 (owner 2026-12-13: things to do every day): with a rod (`ItemDef.rod`) beside water, `fish` costs a little 精 and
// may land a catch: any item with `ItemDef.catch` {weight, level}, drawn by weight among those the 釣魚 art (skills with
// `SkillDef.angling`) is good enough for. Fishing trains that art.
import { C } from "../content.js";
import { DIRS, type DirId } from "../rooms.js";
import { artLevel, useArt } from "../skills.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";

/** 精 a cast costs. */
export const FISH_JING = 4;

export function fishingRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "fish") return undefined;
  const m = p.martial!;
  if (m.fight) return { ok: false, message: tr("正在打鬥，還釣什麼魚！") };
  const rod = Object.keys(p.inventory).find((id) => p.inventory[id] > 0 && C.items.get(id)?.rod);
  if (!rod) return { ok: false, message: tr("你沒有魚竿。") };
  const water = (Object.keys(DIRS) as DirId[]).some((d) => g.world.get(p.x + DIRS[d].dx, p.y + DIRS[d].dy) === "water");
  if (!water) return { ok: false, message: tr("這裡沒有水，釣不了魚。") };
  if (m.jing.cur < FISH_JING) return { ok: false, message: tr("你精神不濟，手都握不穩竿子了。") };
  m.jing.cur -= FISH_JING;
  const art = C.skills.find((s) => !!s.angling);
  const lv = art ? artLevel(m, art.id) : 0;
  const notes = art ? useArt(m, art.id, 1, p.character) : [];
  const pool = C.items.filter((i) => !!i.catch && i.catch.level <= lv);
  const total = pool.reduce((s, i) => s + i.catch!.weight, 0);
  if (!total || g.rand() > 0.35 + lv / 200) return { ok: true, message: [tr("你甩出魚線，等了半天，浮子一動也不動。"), ...notes].join("\n") };
  let r = g.rand() * total;
  const got = pool.find((i) => (r -= i.catch!.weight) < 0) ?? pool[pool.length - 1];
  p.inventory[got.id] = (p.inventory[got.id] ?? 0) + 1;
  g.room(p, tr("{0}釣起了一條{1}。", p.name, got.name));
  return { ok: true, message: [tr("浮子一沉，你手腕一抖，釣起了一條{0}！", got.name), ...notes].join("\n") };
}
