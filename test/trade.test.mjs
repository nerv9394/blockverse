import { test } from "node:test";
import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js"), { C } = await import("../dist/shared/content.js"), T = await import("../dist/shared/rules/trade.js"), { GOODS, MARKETS } = await import("../dist/shared/data/trade.js"), { verifyImport } = await import("../dist/shared/journal.js");
function begin(seed = "trade") {
  const g = new Game(seed); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿平", race: "human", gender: "male", roll: 3, total: true }, 0); const p = g.players.get("p"), m = p.martial;
  const act = (a) => g.apply({ player: "p", ...a }, 0), at = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; return C.npcs.get(id).name; }; return { g, p, m, act, at };
}
test("經商: every dealer is there, every good is made somewhere and pays elsewhere, and never where it was bought", () => {
  const { g, m } = begin(); for (const k of MARKETS) { assert.ok(g.npcs.get(k.npc), k.npc); for (const w of k.wants) assert.ok(GOODS.some((x) => x.id === w && x.from !== k.npc), w); }
  for (const x of GOODS) { assert.ok(MARKETS.some((k) => k.npc === x.from), x.id); const out = T.goodSum(g, m, x.from, x, 5, true), best = Math.max(...MARKETS.filter((k) => k.npc !== x.from).map((k) => T.goodSum(g, m, k.npc, x, 5, false))); assert.ok(best > out * 1.35, `${x.id} ${out} ${best}`); }
});
test("經商: a load bought, carried and sold; the trade is learnt by what one makes, and there is no 經驗 in it", () => {
  const { p, m, act, at } = begin(); m.money = 5000; const a = at("zhushilao"), exp = m.exp;
  assert.equal(act({ type: "trade", target: a, item: "g-sichou", count: 1, op: "buy" }).ok, false); assert.equal(act({ type: "trade", target: a, item: "g-longjing", count: 99, op: "buy" }).ok, false);
  assert.equal(act({ type: "trade", target: a, item: "g-longjing", count: -3, op: "buy" }).ok, false); assert.equal(act({ type: "trade", target: a, item: "__proto__", count: 1, op: "buy" }).ok, false);
  assert.ok(act({ type: "trade", target: a, item: "g-longjing", count: 12, op: "buy" }).ok); assert.equal(p.inventory["g-longjing"], 12); assert.equal(act({ type: "trade", target: a, item: "g-longjing", count: 1, op: "sell" }).ok, false, "not where it is made");
  const left = m.money, b = at("keeper-bjn-xiangpu"); assert.ok(act({ type: "trade", target: b, item: "g-longjing", count: 12, op: "sell" }).ok); assert.ok(m.money > 5000, `${left} ${m.money}`); assert.equal(p.inventory["g-longjing"], undefined); assert.ok(m.trade.xp > 0 && m.trade.made > 0); assert.equal(m.exp, exp);
  const v = verifyImport({ seed: "", playerId: "p", journal: [], claim: structuredClone({ ...p, martial: { ...m, trade: { xp: 1e12, made: "x", cost: { zzz: 5 }, seen: ["nobody", "wanglao"] } } }) }); assert.ok(v.ok, v.reason); assert.deepEqual(v.player.martial.trade.seen, ["wanglao"]); assert.ok(T.tradeLevel(v.player.martial) <= T.LEVEL_MAX);
});
test("講價: once a day with each; the stronger one is the more he is squeezed and the less he can talk off; one shop never pays more than it asks", () => {
  const { g, m, act, at } = begin(), a = at("yanglaoban"); assert.equal(act({ type: "haggle", target: a, op: "soft" }).ok, false); assert.ok(act({ type: "haggle", target: a, op: "start" }).ok);
  for (let i = 0; i < 20 && m.trade.talk; i++) assert.ok(act({ type: "haggle", target: a, op: m.trade.talk.rate >= 4 ? "take" : "soft" }).ok); assert.equal(m.trade.talk, undefined); assert.equal(act({ type: "haggle", target: a, op: "start" }).ok, false, "tomorrow");
  g.time += 288; assert.ok(act({ type: "haggle", target: a, op: "start" }).ok, "a new day");
  let was = -1, cap = 99; for (const e of [0, 10_000, 100_000, 1_000_000, 10_000_000]) { m.exp = e; assert.ok(T.squeeze(m) >= was); assert.ok(T.rateCap(m) <= cap); was = T.squeeze(m); cap = T.rateCap(m); } assert.ok(was >= 15);
  // at the best of prices, a friend, and the top of the trade: what is bought cannot be sold back to a shop or a pawnbroker for more
  m.exp = 0; m.trade = { xp: 1e6, made: 0, cost: {}, press: {}, seen: [], deals: { yanglaoban: [1 + Math.floor(g.time / 288) , 0] } }; const top = T.rateCap(m); assert.ok(0.9 * (1 - top / 100) > 0.6 * (1 + top / 100), `${top}`);
});
