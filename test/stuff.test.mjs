// 材料行情 (rules/stuff.ts): the shops that work with a thing take it, the price moves for everybody, and there is money in carrying it, none in turning it over on the spot.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { MARKETS } from "../dist/shared/data/trade.js";
import { REGION_FINDS, WILD_ITEMS } from "../dist/shared/data/forage.js";
import * as S from "../dist/shared/rules/stuff.js";
import { priceTo } from "../dist/shared/rules/kin.js";
function begin(seed = "stuff") {
  const g = new Game(seed); for (const id of ["p", "q"]) { g.addPlayer(id, id); g.apply({ type: "create", player: id, name: id === "p" ? "阿平" : "阿秋", race: "human", gender: "male", roll: 3, total: true }, 0); }
  const p = g.players.get("p"), q = g.players.get("q"), at = (id, who = p) => { const n = g.npcs.get(id); who.x = n.x; who.y = n.y; return C.npcs.get(id); }; return { g, p, q, at, act: (a) => g.apply({ player: "p", ...a }, 0) };
}
const shopOf = (g, kind) => C.npcs.list().find((n) => g.npcs.has(n.id) && S.kindsOf(n).join() === kind && !n.night);
test("each thing has shops that take it, and a shop takes only what it works with", () => {
  const { g, p, at, act } = begin(); for (const it of WILD_ITEMS) assert.ok(["herb", "food", "craft"].includes(S.kindOfStuff(it.id)));
  for (const [kind, yes, no] of [["herb", "chaihu", "haiyan"], ["food", "haiyan", "yunmu"], ["craft", "yunmu", "chaihu"]]) {
    const n = shopOf(g, kind); assert.ok(n, kind); at(n.id); p.inventory[yes] = 3; p.inventory[no] = 3; const was = p.martial.money;
    const r = act({ type: "sell", item: yes, count: 2 }); assert.ok(r.ok, r.message); assert.equal(p.inventory[yes], 1); assert.ok(p.martial.money > was); assert.ok(!act({ type: "sell", item: no, count: 1 }).ok || S.takesStuff(n, no));
  }
});
test("what one player sells makes it cheaper for the next, there and nowhere else; it comes back with the days, and a saved world keeps it", () => {
  const { g, p, q, at, act } = begin(), d = at("keeper-bjn-xiangpu"), home = S.regionAt(g, d.id), id = "tongzi"; at(d.id, q); p.inventory[id] = 90;
  const one = S.stuffSum(g, q.martial, d, id, 10, false), far = S.stuffPrice(g, "qilu", id); assert.ok(act({ type: "trade", target: d.name, item: id, count: 90, op: "sell" }).ok);
  const two = S.stuffSum(g, q.martial, d, id, 10, false); assert.ok(two < one * 0.5, `${one} ${two}`); assert.equal(S.stuffPrice(g, "qilu", id), far); assert.ok(S.stuffFor(g, d.id).includes(id), "and now he has it to sell"); assert.ok(S.stuffNews(g, home).includes(C.items.get(id).name));
  assert.ok(Math.abs(S.glut(Game.load(g.save()), home, id) - S.glut(g, home, id)) < 1e-6); g.time += 288 * 12; assert.ok(S.glut(g, home, id) < 90 * 0.1);
});
test("never a profit on the spot, at the best of talk; a good one between regions", () => {
  const { g, p } = begin(), m = p.martial; m.exp = 0; m.trade = { xp: 1e6, made: 0, cost: {}, press: {}, seen: [], deals: {} }; const day = 1 + Math.floor((g.time + 96) / 288); let best = 0;
  for (const k of MARKETS) { const n = C.npcs.get(k.npc); for (const id of S.stuffFor(g, k.npc)) { m.trade.deals = { [k.npc]: [day, 20] }; const cost = S.stuffSum(g, m, n, id, 10, true); assert.ok(cost > S.stuffPrice(g, S.regionAt(g, k.npc), id) * 10 * 0.8 * 1.2, `${k.npc} ${id}`);
    m.trade.deals = {}; const c = S.stuffSum(g, m, n, id, 10, true); for (const t of MARKETS) if (S.regionAt(g, t.npc) !== S.regionAt(g, k.npc)) best = Math.max(best, S.stuffSum(g, m, C.npcs.get(t.npc), id, 10, false) / c); } }
  assert.ok(best > 1.3, `${best}`);
});
test("bought, carried and sold; rare things only to one who is known", () => {
  const { g, p, at, act } = begin(), m = p.martial, a = at("keeper-xzhn-mizhu"), [plain, rare] = REGION_FINDS[S.regionAt(g, a.id)]; m.money = 20_000;
  assert.ok(!act({ type: "trade", target: a.name, item: rare, count: 1, op: "buy" }).ok); m.trade.xp = 300;
  for (const count of [0, -4, NaN, 5000]) assert.ok(!act({ type: "trade", target: a.name, item: plain, count, op: "buy" }).ok, `${count}`);
  assert.ok(act({ type: "trade", target: a.name, item: plain, count: 20, op: "buy" }).ok); assert.ok(m.trade.cost[plain] > 0); const was = S.glut(g, S.regionAt(g, a.id), plain); assert.ok(was < 0);
  const b = at("keeper-can-yaopu"); assert.ok(act({ type: "trade", target: b.name, item: plain, count: 20, op: "sell" }).ok); assert.equal(m.trade.cost[plain], undefined);
});
test("herbs enough make medicine cheaper, but never so much that it could be sold on", () => {
  const { g, at } = begin(), n = shopOf(g, "herb"), id = n.sells.find((x) => C.items.get(x)?.food?.heal), r = S.regionAt(g, n.id), full = priceTo(g, n.id, "p", 1000, id); assert.ok(id);
  for (const x of WILD_ITEMS) if (S.kindOfStuff(x.id) === "herb") g.market.set(`${r}|${x.id}`, [400, g.time]); const cheap = priceTo(g, n.id, "p", 1000, id); assert.ok(cheap < full && cheap >= full * 0.89, `${full} ${cheap}`);
  assert.deepEqual(S.soundMarket([["qilu|aicao", [3, 1]], ["nowhere|aicao", [1, 1]], ["qilu|aicao", ["x", 1]], 7]), [["qilu|aicao", [3, 1]]]);
});
