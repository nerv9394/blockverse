// 平 險 絕 (rules/dare.ts): harder terms for an errand's last foe, with more to win and nothing but the day to lose.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { DARE_GAP, DARE_PAY, DARE_TIME, bansOf, dareTitle, dareTerms, dareable, matched, sized } from "../dist/shared/rules/dare.js";
import { gapOf } from "../dist/shared/rules/party.js";
import { growPools } from "../dist/shared/martial.js";
import { clockAt } from "../dist/shared/time.js";

const world = (exp = 1_500_000) => {
  const g = new Game("dare", 53); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.exp = exp; for (const k of ["unarmed", "dodge", "parry", "force"]) m.skills[k] = { lv: exp < 1_000_000 ? 95 : 240, pts: 0 }; growPools(m); for (const k of ["qi", "jing", "shen"]) m[k].cur = m[k].eff = m[k].max;
  m.quests = { list: [], done: {} };
  return { g, p, m };
};
const go = (g, p, id) => { const s = g.npcs.get(id); p.x = s.x; p.y = s.y; return s; };
const Q = "bounty-dadao", FOE = "dadao";
const taken = (n, exp) => { const w = world(exp); w.m.quests.list.push({ id: Q, progress: 0 }); go(w.g, w.p, "butou"); const r = w.g.apply({ type: "dare", player: "p", id: Q, n }, 0); assert.ok(r.ok, r.message); return w; };
const slay = (w) => { const s = w.g.npcs.get(FOE); w.m.qi.cur = w.m.qi.eff = w.m.qi.max; for (let i = 0; i < 60 && !s.dead; i++) { w.m.qi.cur = w.m.qi.eff = w.m.qi.max; s.m.qi.cur = Math.min(s.m.qi.cur, 1); w.g.apply({ type: "tick", player: "p" }, 0); } assert.ok(s.dead, "he fell"); };

test("every fighting errand but a newcomer's lesson has its three ways, and each says what it asks", () => {
  const all = C.quests.filter(dareable); assert.ok(all.length > 60);
  assert.ok(!dareable(C.quests.get("sg-ningjiao")), "not the old man");
  for (const q of all) { assert.equal(bansOf(q, 0).length, 0); assert.equal(bansOf(q, 1).length, 1); assert.equal(bansOf(q, 2).length, 2); }
  assert.ok(C.quests.filter((q) => q.prize).every((q) => q.repeat), "what is given for 絕 is never shut to one who did the errand before");
});
test("he is made a match for whoever comes, never weaker than he was", () => {
  for (const exp of [2_000, 100_000, 900_000]) {
    const { g } = world(exp), me = g.fighter("p");
    for (const id of ["shanzei", "dadao", "qiongqi"]) for (const n of [1, 2]) { const f = g.fighter(id), was = gapOf(me, f), now = gapOf(me, matched(me, f, n)); assert.ok(now >= was - 1e-9); assert.ok(was > DARE_GAP[n] ? now === was : now > DARE_GAP[n] * 0.9 && now < DARE_GAP[n] * 1.3, `${id} ${exp} ${n}: ${was} -> ${now}`); }
  }
});
test("chosen before the giver, made easier anywhere, and paid for", () => {
  const w = taken(2), { g, p, m } = w, act = m.quests.list[0];
  assert.ok(act.by > g.time); assert.equal(dareTerms(g, p, C.quests.get(Q), 2).prize, "yexingxue");
  p.x += 40; assert.ok(g.apply({ type: "dare", player: "p", id: Q, n: 1 }, 0).ok, "easier from afar"); assert.ok(!g.apply({ type: "dare", player: "p", id: Q, n: 2 }, 0).ok, "harder only before him");
  go(g, p, "butou"); g.apply({ type: "dare", player: "p", id: Q, n: 2 }, 0);
  for (const n of [3, -1, 0.5, "x"]) assert.ok(!g.apply({ type: "dare", player: "p", id: Q, n }, 0).ok);
  const s = go(g, p, FOE), exp0 = s.m.exp; assert.ok(gapOf(g.fighter("p"), sized(g, p, g.fighter(FOE))) > DARE_GAP[2] * 0.9);
  p.inventory.mantou = 5; assert.ok(g.apply({ type: "kill", player: "p", target: "獨行大盜" }, 0).ok); assert.ok(s.m.exp > exp0);
  g.apply({ type: "tick", player: "p" }, 0); assert.ok(!g.apply({ type: "eat", player: "p", item: "mantou" }, 0).ok, "no eating");
  const back = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.deepEqual(back.npcs.get(FOE).dare, s.dare, "a saved bout goes on");
  slay(w); assert.equal(act.progress, 1); go(g, p, "butou"); m.pot = 0; m.insight = 0; const e = m.exp, r = g.apply({ type: "report", player: "p" }, 0); assert.ok(r.ok, r.message);
  assert.ok(m.exp - e >= C.quests.get(Q).reward.exp * DARE_PAY[2]); assert.equal(p.inventory.yexingxue, 1); assert.ok(m.keeps.includes("yexingxue")); assert.equal(m.quests.feats[Q], 2); assert.ok(dareTitle(m.quests));
  // again: paid, but the one thing only once
  m.quests.list = [{ id: Q, progress: 1, dare: 2 }]; g.apply({ type: "report", player: "p" }, 0); assert.equal(p.inventory.yexingxue, 1);
});
test("a lost bout takes neither experience nor money, and may be tried again the next day", () => {
  const { g, p, m } = taken(2), s = go(g, p, FOE); m.money = 500; m.quests.list[0].progress = 0;
  assert.ok(g.apply({ type: "kill", player: "p", target: "獨行大盜" }, 0).ok); const e = m.exp; g.apply({ type: "tick", player: "p" }, 0);
  for (let i = 0; i < 80 && s.dare; i++) { m.qi.cur = Math.min(m.qi.cur, 1); s.m.qi.cur = s.m.qi.max; g.apply({ type: "tick", player: "p" }, 0); }
  assert.ok(!s.dare); assert.ok(m.exp >= e); assert.equal(m.money, 500);
  const act = m.quests.list[0]; assert.ok(act.rest > g.time && clockAt(act.rest).day === clockAt(act.rest - 1).day + 1);
  delete m.faint; m.qi.cur = m.qi.eff = m.qi.max; go(g, p, FOE); assert.ok(!g.apply({ type: "kill", player: "p", target: "獨行大盜" }, 0).ok, "not today");
  g.time = act.rest; assert.ok(g.apply({ type: "kill", player: "p", target: "獨行大盜" }, 0).ok);
});
test("help spoils it, plain terms still finish it, and two days pass", () => {
  const w = taken(2), { g, p, m } = w, act = m.quests.list[0], s = go(g, p, FOE);
  m.ally = { npc: "zhanzhao" }; assert.ok(!g.apply({ type: "kill", player: "p", target: "獨行大盜" }, 0).ok); delete m.ally;
  g.addPlayer("q", "q"); g.apply({ type: "create", player: "q", name: "阿幫", race: "human", gender: "male", roll: 6, total: true }, 0);
  const o = g.players.get("q"); o.x = s.x; o.y = s.y; g.apply({ type: "kill", player: "p", target: "獨行大盜" }, 0); o.martial.fight = { target: FOE, kill: true }; g.apply({ type: "tick", player: "p" }, 0);
  assert.ok(s.dare.void); delete o.martial.fight; o.x += 9; slay(w); assert.equal(act.progress, 0, "does not count");
  g.time = act.by + 1; g.apply({ type: "tick", player: "p" }, 0); assert.equal(act.dare, undefined);
  delete s.dead; s.m = undefined; delete m.fight; go(g, p, FOE); g.fighter(FOE); g.apply({ type: "kill", player: "p", target: "獨行大盜" }, 0); assert.ok(!s.dare); slay(w); assert.equal(act.progress, 1);
  assert.ok(DARE_TIME > 300);
});
