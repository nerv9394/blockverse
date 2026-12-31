import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { grown } from "../dist/shared/quests.js";
import { rumours } from "../dist/shared/rules/rumour.js";
import { clockAt } from "../dist/shared/time.js";

function hero(exp) {
  const g = new Game("tales", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.exp = exp;
  for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: 200, pts: 0 };
  for (const q of [m.jing, m.qi, m.shen]) q.max = q.eff = q.cur = 90_000;
  const act = (a) => g.apply({ player: "p", ...a }, 0);
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; }, room = (r) => { const s = g.world.places.findOpenRoom?.(r, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable) ?? g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  return { g, p, m, act, to, room };
}
test("a fight in a tale: the foe is not seen before, a loss lets one try again, a win leads on, and then he is gone", () => {
  const { g, p, m, act, to, room } = hero(300_000);
  m.quests = { list: [], done: { "mole-sanzhi": 1 } };
  while (!clockAt(g.time).night) g.time++;
  to("mole"); assert.match(act({ type: "ask", target: "磨勒", topic: "甲士" }).message, /接了任務/);
  room("ca_street"); assert.ok(!g.npcsAt(g.npcs.get("jiashi").x, g.npcs.get("jiashi").y).some((n) => n.def.id === "jiashi"), "hidden");
  const one = () => m.quests.list.find((x) => x.id === "ml-shichong");
  assert.ok(act({ type: "choose", id: "ml-shichong", n: 0 }).ok); assert.ok(act({ type: "choose", id: "ml-shichong", n: 2 }).ok); assert.equal(one().stage, 1);
  assert.ok(act({ type: "choose", id: "ml-shichong", n: 0 }).ok); assert.equal(m.fight.target, "jiashi"); assert.equal(m.fight.kill, false);
  m.qi.cur = 10; for (let i = 0; i < 60 && m.trial; i++) { m.qi.cur = Math.min(m.qi.cur, 10); act({ type: "tick" }); }
  assert.equal(one().stage, 1, "beaten: still there"); m.qi.cur = m.qi.eff = m.qi.max; delete m.faint; delete m.fight;
  const r = act({ type: "choose", id: "ml-shichong", n: 0 }); assert.ok(r.ok, r.message);
  const f = g.npcs.get("jiashi").m; for (let i = 0; i < 80 && m.trial; i++) { f.qi.cur = Math.min(f.qi.cur, Math.floor(f.qi.max * 0.51)); m.qi.cur = m.qi.max; act({ type: "tick" }); }
  assert.equal(one().stage, 2); assert.ok(!g.npcs.get("jiashi").m?.fight);
});
test("a story pays a master more than its record says, a job that repeats does not, and never less than written", () => {
  assert.deepEqual(grown({ exp: 100, pot: 50 }, 200_000), { exp: 3000, pot: 1500 });
  assert.deepEqual(grown({ exp: 100, pot: 50 }, 1_000), {}); assert.deepEqual(grown({ exp: 9001, pot: 9001 }, 1e9), {}); assert.deepEqual(grown({ money: 5 }, 1e6), {});
  assert.equal(grown({ exp: 1 }, 1e9).exp, 9000);
});
test("江湖傳聞 names people one can go to now, with stories that suit one, and never lets a hidden word out", () => {
  for (const exp of [100, 5_000, 60_000, 160_000, 1_000_000]) {
    const { g, p } = hero(exp), list = rumours(g, p); assert.equal(list.length, 3);
    for (const r of list) { assert.ok((r.quest.minExp ?? 0) <= exp); assert.ok(!r.quest.repeat); assert.ok(C.npcs.get(r.npc).night !== true || clockAt(g.time).night); if (r.topic) assert.ok(Object.keys(C.npcs.get(r.npc).ask).some((k) => k.split("|")[0] === r.topic)); }
  }
  const { g, p } = hero(160_000); assert.ok(rumours(g, p).some((r) => (r.quest.minExp ?? 0) >= 20_000), "something of one's own strength");
});
test("what is beyond one may be taken all the same, and one is told how far beyond", () => {
  const { act, to, m } = hero(500); to("lukou-zhouzi");
  assert.match(act({ type: "ask", target: "陸口舟子", topic: "捧刀" }).message, /差得太遠/);
});

import { ROAD_LEAST, ROAD_MOST, nextRoads, roadWorth, roadsOf } from "../dist/shared/rules/roads.js";
import { LATE, advise } from "../dist/shared/advice.js";
test("遊歷: a new place is worth something once, the far ones more; the road book counts them all", () => {
  assert.equal(roadWorth(0, 50), ROAD_LEAST); assert.equal(roadWorth(1e9, 500), ROAD_MOST); assert.ok(roadWorth(100_000, 300) > roadWorth(100_000, 20));
  const { g, p } = hero(100_000), all = roadsOf(g, p), far = all.at(-1), before = p.martial.exp + (p.martial.insight ?? 0);
  assert.ok(all.length > 100 && far.d > 300); assert.equal(new Set(all.map((r) => r.place)).size, all.length);
  assert.ok(all.reduce((n, r) => n + r.stories, 0) > 300);
  p.x = far.x; p.y = far.y; g.visited(p); const once = p.martial.exp; assert.ok(once > 100_000);
  g.visited(p); assert.equal(p.martial.exp, once, "only the first time"); assert.ok(roadsOf(g, p).find((r) => r.place === far.place).been);
  assert.ok(!nextRoads(g, p, 200).some((r) => r.place === far.place));
});
test("空白處: six chapters in order, and a master is told of the world before the training hall", () => {
  const line = C.quests.list().filter((q) => q.giver === "huitu" && q.id !== "dt-0"); assert.equal(line.length, 6);
  line.forEach((q, i) => { assert.ok("tale" in q.goal); assert.equal(q.needs, i ? line[i - 1].id : undefined); assert.ok((q.minExp ?? 0) >= LATE); });
  const { g, p } = hero(LATE), ctx = { seen: () => true, where: (x, y) => `(${x}, ${y})`, bearing: () => "" };
  assert.match(advise(g, p, "", ctx).text, /遊歷錄裡又還沒有的地方/);
});

test("柳堤村, for those of 1,000 經驗, lies where nothing that attacks has its home", () => {
  for (const seed of ["hello", "abc", "s2", "s7", "tales"]) {
    const g = new Game(seed), o = g.world.places.findRoom("lt_zhong"); assert.ok(o, seed);
    for (const n of g.npcs.values()) { const d = C.npcs.get(n.id); if (d.aggressive && !("room" in d.home)) assert.ok(Math.max(Math.abs(n.x - o.x), Math.abs(n.y - o.y)) > 9, `${seed}: ${d.name}`); }
  }
});

test("a bout with bare hands: not with a weapon in hand, nor in armour", () => {
  const g = new Game("bare"), q = C.quests.get("ep-pu"); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, at = g.world.places.findRoom("dym_tai"); p.x = at.x; p.y = at.y; m.exp = 200000;
  const n = q.goal.tale.stages[1].choices.findIndex((c) => c.bare);
  m.quests = { list: [{ id: "ep-pu", progress: 0, stage: 1 }], done: {} }; p.inventory.tiejian = 1; m.wield = "tiejian";
  assert.equal(g.apply({ type: "choose", player: "p", id: "ep-pu", n }, 0).ok, false);
  assert.ok(!m.trial);
  delete m.wield; assert.ok(g.apply({ type: "choose", player: "p", id: "ep-pu", n }, 0).ok); assert.ok(m.trial);
  // taking the sword up in the middle of it does not help
  m.wield = "tiejian"; const f = g.npcs.get("tieta").m; f.qi.cur = 1; for (let i = 0; i < 5 && m.trial; i++) g.apply({ type: "tick", player: "p" }, 0);
  assert.equal(m.quests.list[0].stage, 1);
});

test("a riddle of a tale is answered by saying it, and another word gets another answer; the time left is told", async () => {
  const { taleAsks, taleChoices, timeLeft } = await import("../dist/shared/rules/tale.js");
  const g = new Game("says"); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, stand = (r) => { const at = g.world.places.findRoom(r); p.x = at.x; p.y = at.y; };
  stand("hw_daren"); m.exp = 50000; m.quests = { list: [{ id: "ep-yun", progress: 0 }], done: {} };
  assert.equal(taleAsks(g, p)?.act.id, "ep-yun");
  assert.ok(!taleChoices(g, p).some((x) => x.c.says), "it stands on no button");
  g.apply({ type: "say", player: "p", text: "是賣魚的" }, 0); assert.ok(!m.quests.list[0].stage);
  g.apply({ type: "say", player: "p", text: "我看是那位官老爺" }, 0); assert.equal(m.quests.list[0].stage, 1);
  assert.equal(timeLeft(g, p), undefined);
  stand("xc_gate"); m.quests.list = [{ id: "ep-sao", progress: 0, stage: 1, since: g.time }];
  const n = timeLeft(g, p); assert.ok(n > 50); g.apply({ type: "tick", player: "p" }, 0); assert.equal(timeLeft(g, p), n - 1);
});

test("one voice at a time where many stand together", () => {
  const g = new Game("crowd"); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), at = g.npcs.get("linchong"); p.x = at.x; p.y = at.y;
  const names = g.npcsAt(p.x, p.y).map((n) => n.def.name); assert.ok(names.length > 5);
  let last = -99, said = 0;
  for (let i = 0; i < 400; i++) {
    const out = g.apply({ type: "tick", player: "p" }, 0).events ?? [];
    for (const e of out) if (e.text && names.some((x) => e.text.startsWith(x)) && !e.to) { assert.ok(g.time - last >= 8, `${g.time} after ${last}: ${e.text}`); last = g.time; said++; }
  }
  assert.ok(said > 5, `${said} words in 400 beats`);
});

test("by day, where an errand that says so wants the night, one is told how long; elsewhere, or where the hint keeps it to itself, not", async () => {
  const { untilNight } = await import("../dist/shared/rules/tale.js"), { g, p, m, room } = hero(6_000);
  const hold = (id) => { m.quests = { list: [{ id, progress: 0 }], done: {} }; };
  while (clockAt(g.time).night) g.time++;
  hold("sx-dangci"); room("kf_study"); const n = untilNight(g, p); assert.ok(n > 0 && n < 300); assert.ok(clockAt(g.time + n).night);
  room("square"); assert.equal(untilNight(g, p), undefined);
  hold("shen-yu2"); room(C.quests.get("shen-yu2").goal.secret.room); assert.equal(untilNight(g, p), undefined);
  // the talk of the day is of people one can walk to
  m.quests = { list: [], done: {} }; room("square");
  const o = g.world.places.outside(p.x, p.y); assert.ok(rumours(g, p).slice(0, 2).every((r) => Math.abs(r.x - o.x) + Math.abs(r.y - o.y) < 200));
});

test("a choice says on its button what one still lacks for it", async () => {
  const { choiceLacks } = await import("../dist/shared/rules/tale.js"), { m } = hero(6_000), do_ = { do: "", text: "" };
  assert.equal(choiceLacks(m, do_), undefined);
  assert.match(choiceLacks(m, { ...do_, skill: { id: "parry", level: 999 } }), /999/);
  m.money = 5; assert.ok(choiceLacks(m, { ...do_, money: 10 }));
  const fight = C.quests.list().flatMap((q) => "tale" in q.goal ? q.goal.tale.stages.flatMap((s) => s.choices ?? []) : []).find((c) => c.fight && !c.bare && !c.skill && !c.money);
  delete m.ally; m.qi.cur = m.qi.max; assert.equal(choiceLacks(m, fight), undefined);
  m.qi.cur = 1; assert.ok(choiceLacks(m, fight));
});
