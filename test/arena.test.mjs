import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { DABI, masters, nextRung, rankIn, ranking, TOWER_MAX, towerExp, weekOf } from "../dist/shared/rules/arena.js";

function hero(at, exp = 300_000) {
  const g = new Game("arena", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, n = g.npcs.get(at); p.x = n.x; p.y = n.y; m.exp = exp;
  for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: 200, pts: 0 };
  for (const q of [m.jing, m.qi, m.shen]) q.max = q.eff = q.cur = 90_000;
  const act = (a) => g.apply({ player: "p", ...a }, 0), tick = (n = 1) => { for (let i = 0; i < n; i++) act({ type: "tick" }); };
  /** The foe is brought to its knees, and the heartbeat tells how it ended. */
  const win = () => { const f = g.npcs.get(m.trial.npc).m; f.qi.cur = Math.floor(f.qi.max * 0.51); for (let i = 0; i < 60 && m.trial; i++) { m.qi.cur = m.qi.eff = m.qi.max; tick(); } };
  return { g, p, m, act, tick, win };
}
test("銅人陣: one after another, each stronger, a loss costs nothing but the try, the gifts once only", () => {
  const { g, p, m, act, tick, win } = hero("tongren");
  assert.equal(act({ type: "fight", target: "陣中銅人" }).ok, false, "not outside the rules"); assert.equal(act({ type: "kill", target: "陣中銅人" }).ok, false);
  const first = nextRung(m); assert.ok(towerExp(first) < m.exp);
  assert.ok(act({ type: "trial" }).ok); assert.match(g.fighter("tongren").name, /銅人/); assert.equal(act({ type: "trial" }).ok, false, "one at a time");
  win(); assert.equal(m.tower, first); assert.ok(p.inventory.bintie >= 1); assert.ok(p.inventory["tiekui~2"], "what lay on the way up"); assert.ok(!m.fight && !g.npcs.get("tongren").as);
  assert.ok(act({ type: "trial" }).ok); m.qi.cur = 1; for (let i = 0; i < 60 && m.trial; i++) { m.qi.cur = Math.min(m.qi.cur, 1); tick(); }
  assert.equal(m.tower, first); assert.equal(nextRung(m), first + 1);
  m.tower = TOWER_MAX; m.fight = undefined; delete m.faint; m.qi.cur = m.qi.max; assert.equal(act({ type: "trial" }).ok, false);
});
test("門派大比: five bouts, once in seven days, and no wandering off between them", () => {
  const { g, m, act, tick, win } = hero("jianchang");
  for (let i = 0; i < DABI.length; i++) { assert.ok(act({ type: "trial" }).ok, `bout ${i}`); win(); }
  assert.equal(m.dabi.won, 1); assert.equal(act({ type: "trial" }).ok, false, "over for this week");
  const w = weekOf(g.time); while (weekOf(g.time) === w) act({ type: "tick", n: 100 });
  assert.ok(act({ type: "trial" }).ok); win(); assert.equal(m.dabi.round, 1); tick(40); act({ type: "trial" }); assert.equal(m.dabi.round, -1, "rested too long");
});
test("高手榜: a fair win puts one just above the beaten, a weaker one later changes nothing, the gift comes once a week", () => {
  const list = masters(); assert.equal(list.length, 100); assert.ok(!list.some((n) => n.unranked || n.beast));
  const { g, p, m, act, win } = hero("shuoshu"); assert.equal(act({ type: "gift" }).ok, false, "not on the list");
  const go = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; }; const spar = (id) => { go(id); assert.ok(act({ type: "fight", target: list.find((n) => n.id === id).name }).ok); win(); };
  const about = (from) => list.slice(from).find((n) => !!g.fighter(n.id)), strong = about(60), weak = about(90), place = list.indexOf(strong) + 1; spar(strong.id); assert.equal(m.beaten, strong.id); assert.equal(rankIn(g, "p"), place);
  assert.equal(ranking(g)[place].npc, strong.id); spar(weak.id); assert.equal(rankIn(g, "p"), place);
  go("shuoshu"); const was = m.money; assert.ok(act({ type: "gift" }).ok); assert.ok(m.money > was && p.inventory.bintie >= 1); assert.equal(act({ type: "gift" }).ok, false);
  const back = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.equal(rankIn(back, "p"), place);
});
test("a dropped line in the middle of the 門派大比 is no defeat: the same bout waits", () => {
  const { g, m, act, tick, win } = hero("jianchang");
  act({ type: "trial" }); win(); assert.ok(act({ type: "trial" }).ok); act({ type: "presence", online: false }); tick(2);
  assert.equal(m.dabi.round, 1); assert.ok(!g.npcs.get("jianchang").as, "the stage is free for others");
  act({ type: "presence", online: true }); m.qi.cur = m.qi.max; assert.ok(act({ type: "trial" }).ok);
});
