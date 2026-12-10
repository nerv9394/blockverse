// v0.5 江湖篇 rules: time, 精氣神, 打坐 / 吐納, and (later parts) NPCs, skills, combat and money.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Game, seesEvent } from "../dist/shared/game.js";
import { verifyImport } from "../dist/shared/journal.js";
import { canRaise, rankOf, formatMoney } from "../dist/shared/martial.js";
import { clockAt, formatClock } from "../dist/shared/time.js";
import { parse } from "../dist/shared/commands.js";

export function hero(g, id = "p", name = "阿明") {
  const p = g.addPlayer(id, name);
  assert.equal(g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 42 }).ok, true);
  return p;
}

test("new characters get 精氣神, 潛能 and some money; ranks and the experience cap", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  assert.ok(m.qi.max > 50 && m.qi.cur === m.qi.max);
  assert.equal(m.exp, 0);
  assert.equal(m.pot, 100);
  assert.ok(m.money > 0);
  assert.equal(rankOf(0), "不入流");
  assert.equal(rankOf(1000), "三流");
  assert.equal(rankOf(400000), "宗師");
  assert.equal(canRaise(2, 0), true);   // a newcomer can reach level 3
  assert.equal(canRaise(3, 0), false);
  assert.equal(canRaise(21, 1000), true);
  assert.equal(formatMoney(12345), "1兩黃金 23兩白銀 45文銅錢");
});

test("ticks move time through the 時辰 and are merged in the journal", () => {
  const g = new Game("jianghu");
  hero(g);
  assert.equal(formatClock(0), "第1日 辰時正");
  assert.equal(clockAt(0).night, false);
  let news = 0;
  for (let i = 0; i < 300; i++) news += (g.apply({ type: "tick", player: "p" }).events ?? []).length;
  assert.equal(g.time, 300);
  assert.ok(news >= 3, "some 時辰 are announced");
  assert.ok(clockAt(150).night, "evening comes about 12 時辰 × 24 ticks into the day");
  const ticks = g.journal.filter((e) => e.a.type === "tick");
  assert.equal(ticks.length, 1);
  assert.equal(ticks[0].a.n, 300);
  const again = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.equal(again.time, 300);
});

test("打坐 turns 氣 into 內力 and raises 最大內力 up to the 內功 cap", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  assert.equal(g.apply({ type: "dazuo", player: "p", amount: 30 }).ok, false, "needs 內功");
  m.skills.force = { lv: 4, pts: 0 }; // effective 2 -> cap 20
  assert.equal(g.apply({ type: "dazuo", player: "p", amount: 5 }).ok, false, "too little");
  assert.equal(g.apply({ type: "dazuo", player: "p", amount: 9999 }).ok, false, "not enough 氣");
  const before = m.qi.cur;
  assert.equal(g.apply({ type: "dazuo", player: "p", amount: 30 }).ok, true);
  assert.equal(m.qi.cur, before - 30);
  assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, false, "busy while meditating");
  for (let i = 0; i < 3; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(m.busy, undefined);
  assert.ok(m.maxNeili >= 1);
  for (let k = 0; k < 40; k++) {
    m.qi.cur = m.qi.max;
    g.apply({ type: "dazuo", player: "p", amount: 60 });
    for (let i = 0; i < 6; i++) g.apply({ type: "tick", player: "p" });
  }
  assert.equal(m.maxNeili, 20, "capped by 內功");
  assert.ok(m.neili <= 40);
});

test("吐納 can be halted; others in the room see it", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  q.x = p.x; q.y = p.y;
  p.martial.skills.force = { lv: 2, pts: 0 };
  const r = g.apply({ type: "tuna", player: "p", amount: 20 });
  assert.equal(r.ok, true);
  assert.ok(r.events.some((e) => seesEvent(e, q) && e.text.includes("吐納")));
  assert.ok(!r.events.some((e) => seesEvent(e, p)));
  assert.equal(g.apply({ type: "halt", player: "p" }).ok, true);
  assert.equal(p.martial.busy, undefined);
  assert.equal(g.apply({ type: "halt", player: "p" }).ok, false);
});

test("injuries and spent 氣 recover with time", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  m.qi.cur = 10; m.qi.eff = m.qi.max - 5;
  for (let i = 0; i < 100; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(m.qi.eff, m.qi.max);
  assert.equal(m.qi.cur, m.qi.max);
});

test("a journal with ticks and 打坐 replays and passes 評定, martial stats included", () => {
  const g = new Game("jianghu", 1);
  hero(g, "local");
  let t = 1000;
  const act = (a) => g.apply({ ...a, player: "local" }, (t += 2000));
  for (let i = 0; i < 20; i++) act({ type: "tick" });
  act({ type: "move", dir: "n" });
  for (let i = 0; i < 20; i++) act({ type: "tick" });
  const save = JSON.parse(JSON.stringify(g.save()));
  const claim = save.players[0];
  assert.equal(verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim }).ok, true);
  claim.martial.exp = 99999;
  assert.equal(verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim }).ok, false);
});

test("older saves load and their characters get martial stats", () => {
  const g = new Game("jianghu");
  hero(g);
  const data = JSON.parse(JSON.stringify(g.save()));
  data.version = 3;
  delete data.time;
  delete data.players[0].martial;
  const g2 = Game.load(data);
  assert.ok(g2.players.get("p").martial.qi.max > 0);
  assert.equal(g2.time, 0);
});

test("parser: dazuo, tuna, halt, hp, time", () => {
  assert.deepEqual(parse("打坐 30", "p", { x: 0, y: 0 }), { kind: "action", action: { type: "dazuo", player: "p", amount: 30 } });
  assert.equal(parse("tuna 20", "p", { x: 0, y: 0 }).action.type, "tuna");
  assert.equal(parse("dazuo", "p", { x: 0, y: 0 }).kind, "error");
  assert.equal(parse("halt", "p", { x: 0, y: 0 }).action.type, "halt");
  assert.equal(parse("hp", "p", { x: 0, y: 0 }).kind, "hp");
  assert.equal(parse("時辰", "p", { x: 0, y: 0 }).kind, "time");
});
