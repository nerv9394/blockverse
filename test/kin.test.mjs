// People live by the players' rules, and offline players among the people (rules/kin.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { AWAY_FADE, Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { MEM_MAX, STAND_DAYS, examList, feeling, likes, memoriesOf, teachList } from "../dist/shared/rules/kin.js";
import { MOOD } from "../dist/shared/rules/minds.js";
import { promptFor } from "../dist/shared/mindtalk.js";
import { HostSession } from "../dist/shared/protocol.js";

MOOD.once = false; MOOD.chance = 1;
function world(minds = false) {
  const g = new Game("fangcun", 53); g.addPlayer("h", "江湖"); g.public = true;
  for (const [id, name] of [["p", "阿甲"], ["q", "阿乙"]]) { g.addPlayer(id, name); g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 5, total: true }, 0); }
  if (minds) g.apply({ type: "minds", player: "h", on: true, day: 100 });
  const act = (who, a) => g.apply({ player: who, ...a }, 0), tick = (n) => { for (let i = 0; i < n; i++) g.apply({ type: "tick", player: "h" }, 0); };
  const to = (who, npc) => { const s = g.npcs.get(npc); Object.assign(g.players.get(who), { x: s.x, y: s.y }); };
  return { g, p: g.players.get("p"), q: g.players.get("q"), act, tick, to };
}
test("someone remembers what was done to him, warms to it, and says so; the written record is untouched", () => {
  const { g, p, act, to, tick } = world(), before = JSON.stringify(C.npcs.get("xiaoer")); to("p", "xiaoer");
  assert.match(act("p", { type: "ask", target: "店小二", topic: "你記得我嗎" }).events.map((e) => e.text).join(), /面生得很/);
  p.inventory.shaojiu = 9; for (let i = 0; i < 9; i++) act("p", { type: "give", target: "店小二", item: "shaojiu", count: 1 });
  assert.equal(memoriesOf(g, "xiaoer", "p")[0].n, 9); assert.ok(likes(g, "xiaoer", "p") >= 8 && likes(g, "xiaoer", "p") <= 14, "nine cups do not buy a heart");
  assert.match(act("p", { type: "ask", target: "店小二", topic: "你記得我嗎" }).events.map((e) => e.text).join(), /燒酒，我還記著/);
  for (let i = 0; i < 20; i++) { p.inventory[["mantou", "stone", "wood", "sand"][i % 4]] = 1; act("p", { type: "give", target: "店小二", item: ["mantou", "stone", "wood", "sand"][i % 4], count: 1 }); }
  assert.ok(g.lives.xiaoer.mem.length <= MEM_MAX); const copy = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.deepEqual(copy.lives, g.lives);
  assert.equal(JSON.stringify(C.npcs.get("xiaoer")), before); tick(1);
});
test("teaching and trying: he learns within what his experience holds, practises by himself, and enemies are not taught", () => {
  const { g, p, act, to, tick } = world(); to("p", "xiaoer"); const m = p.martial, def = C.npcs.get("xiaoer");
  Object.assign(m, { exp: 300_000, pot: 500 }); m.skills.unarmed = { lv: 100, pts: 0 }; m.skills.sword = { lv: 10, pts: 0 }; m.jing = { cur: 9_999, eff: 9_999, max: 9_999 };
  assert.ok(teachList(g, p, def).includes("unarmed") && !teachList(g, p, def).includes("sword"));
  assert.equal(act("p", { type: "teach", target: "店小二", skill: "sword" }).ok, false);
  const pot = m.pot; for (let i = 0; i < 12; i++) assert.ok(act("p", { type: "teach", target: "店小二", skill: "unarmed" }).ok); assert.equal(m.pot, pot - 60);
  const lv = g.lives.xiaoer.arts[0].lv; assert.ok(lv >= 5 && lv < 20, `level ${lv}`); assert.equal(g.martialOf(def).skills.unarmed.lv, Math.max(lv, def.skills?.unarmed ?? 0));
  assert.ok(examList(g, def).includes("unarmed")); assert.match(act("p", { type: "exam", target: "店小二", skill: "unarmed" }).message, /級/);
  for (let i = 0; i < 400; i++) { g.time += 700; tick(50 - (g.time % 50)); } const late = g.lives.xiaoer.arts[0].lv; assert.ok(late > lv && late <= 31, `after a year ${late}`);
  const foe = C.quests.find((q) => q.goal.kill && !C.npcs.get(q.goal.kill.npc).beast).goal.kill.npc; assert.deepEqual(teachList(g, p, C.npcs.get(foe)), []);
  assert.deepEqual(teachList(g, p, C.npcs.get("yegou")), []);
});
test("to the death a fighter uses the best he has, and only then; afterwards he stands as before", () => {
  const { g, p, act, to, tick } = world(); Object.assign(p.martial, { exp: 2e6 }); for (const k of ["qi", "jing", "shen"]) p.martial[k] = { cur: 9e5, eff: 9e5, max: 9e5 };
  const def = C.npcs.find((n) => !n.beast && (n.exp ?? 0) > 3e5 && Object.keys(n.enabled ?? {}).length && g.npcs.get(n.id) && !n.arena && !n.tale && n.night === undefined && !n.ally); to("p", def.id);
  const s = g.npcs.get(def.id), was = JSON.stringify([s.m.enabled, s.m.jiali]);
  act("p", { type: "fight", target: def.name }); tick(1); assert.ok(!s.m.ready, "a bout is a bout");
  delete p.martial.fight; delete s.m.fight; Object.assign(p, { x: s.x, y: s.y }); act("p", { type: "kill", target: def.name }); tick(1);
  assert.ok(s.m?.ready, def.name); assert.ok(s.m.jiali >= JSON.parse(was)[1]);
  delete p.martial.fight; delete s.m.fight; p.x += 5000; tick(2); assert.equal(JSON.stringify([s.m.enabled, s.m.jiali]), was);
  assert.ok(memoriesOf(g, def.id, "p").length >= 0); assert.equal(feeling(g, def.id, "p"), "");
});
test("an offline player lives on among the people: spoken to, sparred with, given things, never harmed; and hears of it", () => {
  const { g, p, q, act, tick, to } = world(true); to("p", "xiaoer"); to("q", "xiaoer"); p.martial.money = 500; const exp = p.martial.exp;
  act("p", { type: "presence", online: false }); assert.equal(act("q", { type: "fight", target: "阿甲" }).ok, false, "just dropped: left alone");
  tick(AWAY_FADE + 1); assert.ok(p.stand && !p.gone); Object.assign(q, { x: p.x, y: p.y });
  for (const a of [{ type: "kill", target: "阿甲" }, { type: "backstab", target: "阿甲" }, { type: "charge", target: "阿甲" }, { type: "steal", target: "阿甲", item: "money" }, { type: "team", target: "阿甲" }]) assert.equal(act("q", a).ok, false, a.type);
  q.inventory.mantou = 2; assert.ok(act("q", { type: "give", target: "阿甲", item: "mantou", count: 2 }).ok);
  assert.ok(act("q", { type: "ask", target: "阿甲", topic: "你去哪裡了" }).ok); assert.equal(g.wonders[0].npc, "@p");
  const said = promptFor(g, g.wonders[0]); assert.match(said[1].content, /阿甲/); assert.match(said[1].content, /不在/);
  assert.match(g.apply({ type: "utter", player: "h", npc: "@p", k: g.wonders[0].k, zh: "$N拱拱手：「一言難盡。」", who: "q" }, 0).events[0].text, /阿甲拱拱手/);
  Object.assign(q, { x: p.x, y: p.y }); assert.ok(act("q", { type: "fight", target: "阿甲" }).ok); for (let i = 0; i < 300 && q.martial.fight; i++) tick(1);
  assert.equal(p.martial.money, 500); assert.ok(p.martial.exp >= exp);
  delete q.martial.fight; act("q", { type: "fight", target: "阿甲" });
  assert.deepEqual(act("p", { type: "presence", online: true }).ok, true); assert.ok(!q.martial.fight && !p.martial.fight, "back in the middle of a bout: it stops"); assert.ok(!p.stand && p.news.some((x) => x.deed === "gift") && p.news.some((x) => x.deed === "talk") && p.news.some((x) => ["won", "lost"].includes(x.deed)));
  act("p", { type: "say", text: "我回來了" }); assert.ok(!p.news);
  act("p", { type: "stand", on: false }); act("p", { type: "presence", online: false }); tick(AWAY_FADE + 1); assert.ok(p.gone && !p.stand, "who would rather not, fades as before");
  act("q", { type: "presence", online: false }); tick(AWAY_FADE + 1); g.apply({ type: "minds", player: "h", on: true, day: 101 + STAND_DAYS }, 0); tick(1); assert.ok(q.gone, "nobody stands about for ever");
});
test("nobody comes in as somebody else: a player's id is seen by all, his key by the room alone", () => {
  const { g } = world(), hs = new HostSession(g, "h", () => {}, () => 0, "", false), KEY = "a".repeat(40);
  const come = (uid, key) => { const got = []; let cb; const link = { send: (m) => got.push(m), onMessage: (f) => { cb = f; }, onClose: (f) => { link.bye = f; }, close() { this.bye?.(); } }; hs.accept(link); cb({ t: "hello", uid, name: "某", key }); return { got, link }; };
  const first = come("guest-aaaaaa", KEY); assert.ok(first.got.some((m) => m.t === "welcome")); assert.ok(!JSON.stringify(first.got).includes(KEY)); first.link.close();
  for (const k of [undefined, "", "b".repeat(40), {}]) assert.equal(come("guest-aaaaaa", k).got[0].t, "denied");
  assert.ok(come("guest-aaaaaa", KEY).got.some((m) => m.t === "welcome"));
});

test("考 and 教 in everyday words, and 王教頭 keeps his name", async () => {
  const { parse } = await import("../dist/shared/commands.js"), at = { x: 0, y: 0 }, c = { people: ["店小二", "王教頭"] };
  assert.deepEqual(parse("教店小二基本拳腳", "p", at, c).action, { type: "teach", player: "p", target: "店小二", skill: "unarmed" });
  assert.deepEqual(parse("考王教頭劍法", "p", at, c).action, { type: "exam", player: "p", target: "王教頭", skill: "sword" });
  assert.equal(parse("向王教頭攞任務", "p", at, c).action.type, "quest"); assert.equal(parse("standin off", "p", at).action.on, false);
});
