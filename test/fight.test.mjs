import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { answerOf, performsOf } from "../dist/shared/rules/body.js";
import { bodyFactor } from "../dist/shared/combat.js";

/** A strong player set upon 呼延灼; returns the world, both, and a way to pass a heartbeat. */
function duel(seed = "duel") {
  const g = new Game(seed, 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, n = g.npcs.get("huyanzhuo");
  m.exp = 2_000_000; for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: 150, pts: 0 };
  for (const q of [m.jing, m.qi, m.shen]) q.max = q.eff = q.cur = 90000;
  p.x = n.x; p.y = n.y;
  g.apply({ type: "kill", player: "p", target: "呼延灼" }, 0);
  n.m.qi.max = n.m.qi.eff = n.m.qi.cur = 90000;
  const tick = () => g.apply({ type: "tick", player: "p" }, 0).events ?? [];
  return { g, p, m, n, tick };
}

test("a master fights with the art he is known for, gathers himself before a 絕招, and a right answer turns it into an opening", () => {
  const { g, m, n, tick } = duel();
  assert.equal(n.m.enabled.whip, "shuimobian");
  for (let i = 0; i < 80 && !n.m.windup; i++) tick();
  assert.ok(n.m.windup, "he gathers himself");
  const how = answerOf(C.skills.get(n.m.windup.skill).performs[n.m.windup.i]);
  assert.ok(g.apply({ type: "answer", player: "p", how }, 0).ok);
  const before = m.qi.cur; for (let i = 0; i < 4 && n.m.windup; i++) tick();
  assert.ok(n.m.conditions?.opening, "he is wide open"); assert.ok(m.qi.cur >= before - 400);
  assert.equal(m.answer, undefined);
  assert.equal(g.apply({ type: "answer", player: "p", how }, 0).ok, false, "nothing to answer now");
});

test("every basic attack skill leaves its own mark, and every mark has an effect", () => {
  for (const id of ["unarmed", "sword", "blade", "spear", "staff", "whip", "hammer", "archery"]) {
    const s = C.skills.get(id), c = C.conditions.get(s.leaves?.id);
    assert.ok(c, id);
    assert.ok(c.pct || c.attack || c.guard || c.harm, `${id}: ${c.id}`);
    assert.deepEqual(new Set(s.performs.map(answerOf)), new Set(["block", "dodge", "rush"]), `${id}: one of each kind`);
  }
  const m = { conditions: { cracked: 3, opening: 3 } };
  assert.equal(bodyFactor(m, "harm"), 1.25); assert.equal(bodyFactor(m, "guard"), 0.7); assert.equal(bodyFactor(m, "attack"), 1);
});

test("a player never has the masters' common 絕招, and salve stops bleeding", () => {
  const { g, p, m } = duel("salve");
  assert.deepEqual(performsOf(m).map((x) => x.p.name), []);
  delete m.fight; m.conditions = { bleed: 5 }; p.inventory.jinchuang = 1;
  g.apply({ type: "eat", player: "p", item: "jinchuang" }, 0);
  assert.equal(m.conditions.bleed, undefined);
});

test("a tale: clues are noted once, a gate opens only with enough of them, and the ending chosen decides what is said and given", () => {
  const g = new Game("tale", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial;
  const stand = (room) => { const f = g.world.places.findOpenRoom(room, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable) ?? g.world.places.findRoom(room); p.x = f.x; p.y = f.y; g.visited(p, true); };
  const pick = (n) => g.apply({ type: "choose", player: "p", id: "case-shaozhu", n }, 0);
  const at = () => { const n = g.npcs.get("shiye"); p.x = n.x; p.y = n.y; };
  at(); assert.ok(g.apply({ type: "ask", player: "p", target: "師爺", topic: "火災" }, 0).ok);
  const act = () => m.quests.list?.find((x) => x.id === "case-shaozhu");
  assert.ok(act());
  stand("qp_yard"); assert.equal(pick(3).ok, false, "not before three clues");
  stand("qp_field"); assert.ok(pick(0).ok); assert.equal(pick(0).ok, false, "a clue is noted once"); assert.ok(pick(1).ok); assert.ok(pick(2).ok);
  assert.match(g.goalOf(C.quests.get("case-shaozhu"), 0, m), /死者嘴裡沒有一點灰/);
  stand("qp_yard"); assert.ok(pick(3).ok); stand("qp_court"); assert.ok(pick(1).ok); assert.ok(pick(0).ok);
  assert.equal(act().ending, "quan");
  const again = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.equal(again.players.get("p").martial.quests.list[0].ending, "quan");
  at(); const r = g.apply({ type: "report", player: "p", target: "師爺" }, 0);
  assert.ok(r.ok); assert.match(r.message, /兩個人的冤/);
  assert.equal(g.apply({ type: "choose", player: "p", id: "case-shaozhu", n: "__proto__" }, 0).ok, false);
});

test("two players: a sale holds only at the price that was shown, and a kill is shared by the team that is there", () => {
  const g = new Game("two", 53); const P = {};
  for (const [id, name] of [["a", "阿甲"], ["b", "阿乙"]]) { g.addPlayer(id, id); g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 5, total: true }, 0); P[id] = g.players.get(id); P[id].martial.money = 100; }
  P.a.inventory.mantou = 5;
  const offer = (price, count = 2) => g.apply({ type: "offer", player: "a", target: "阿乙", item: "mantou", count, price }, 0);
  const deal = (price, count = 2) => g.apply({ type: "deal", player: "b", target: "阿甲", item: "mantou", count, price }, 0);
  assert.ok(offer(30).ok); assert.ok(offer(90).ok);
  assert.equal(deal(30).ok, false, "the price was changed since"); assert.ok(deal(90).ok);
  assert.equal(P.a.martial.money, 190); assert.equal(P.b.martial.money, 10); assert.equal(P.b.inventory.mantou, 2); assert.equal(P.a.inventory.mantou, 3);
  assert.equal(deal(90).ok, false, "once only"); assert.ok(offer(50).ok); assert.equal(deal(50).ok, false, "not enough money");
  assert.equal(g.apply({ type: "offer", player: "a", target: "阿乙", item: "mantou", count: 1, price: -5 }, 0).ok, true); assert.equal(P.a.offer.price, 0, "never a negative price");
  g.apply({ type: "team", player: "a", target: "阿乙" }, 0); g.apply({ type: "team", player: "b", target: "阿甲" }, 0);
  assert.equal(P.a.team, P.b.team);
  for (const id of ["a", "b"]) { const m = P[id].martial; m.quests = { list: [{ id: "wang-dogs", progress: 0 }], done: {} }; m.exp = 50; }
  const n = g.npcs.get("yegou"); for (const id of ["a", "b"]) { P[id].x = n.x; P[id].y = n.y; }
  g.die(g.fighter("yegou"), g.fighter("a"));
  assert.equal(P.a.martial.quests.list[0].progress, 1); assert.equal(P.b.martial.quests.list[0].progress, 1);
  assert.equal(P.a.martial.exp, 60); assert.equal(P.b.martial.exp, 56);
});

test("剛 快 巧: each beats one and loses to one; the edge is felt both ways; a 絕招 seen before is worth less", async () => {
  const { BEATS, FORMS, clash, counterOf, formOf } = await import("../dist/shared/forms.js"); const { strike, costOf } = await import("../dist/shared/combat.js");
  for (const f of FORMS) { assert.equal(clash(f, BEATS[f]), 1); assert.equal(clash(BEATS[f], f), -1); assert.equal(clash(f, f), 0); assert.equal(clash(counterOf(f), f), 1); }
  // every art of the hands has at least two of the three in its moves
  for (const s of C.skills.list()) if (!s.basic) continue; else if ((s.moves?.length ?? 0) >= 3) assert.ok(new Set(s.moves.map(formOf)).size >= 2, s.id);
  const { g, p, m, n, tick } = duel("ways");
  const rate = (form, lean) => { let hit = 0, dmg = 0, x = 9; const rand = () => (x = (x * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 4000; i++) { const a = g.fighter("p"), d = structuredClone(g.fighter("huyanzhuo")); a.m.stance = form; d.m.lean = { f: lean, left: 9 }; d.m.qi.cur = d.m.qi.eff = 1e9; d.m.conditions = {}; const b = strike(a, d, rand); if (b.hit) { hit++; dmg += b.damage; } } return dmg / costOf(g.fighter("p"), form); }; // for the 行動力 it takes
  assert.ok(rate("kuai", "gang") > rate("gang", "gang") * 1.08 && rate("qiao", "gang") < rate("gang", "gang") * 0.95);
  delete m.stance;
  // he leans one way, tells of it, and changes; by himself a player keeps to none
  const seen = new Set(); let told = 0; for (let i = 0; i < 260; i++) { for (const e of tick()) if (/沉腰坐馬|步子一緊|虛虛實實/.test(e.text)) told++; if (n.m.lean) seen.add(n.m.lean.f); }
  assert.equal(seen.size, 3); assert.ok(told >= 3);
  // who keeps to one way against a clever man is seen through
  assert.ok(g.apply({ type: "stance", player: "p", form: "gang" }, 0).ok); let against = 0, all = 0; for (let i = 0; i < 300; i++) { tick(); if (!n.m.lean) continue; all++; if (n.m.lean.f === counterOf("gang")) against++; }
  assert.ok(against / all > 0.45, `${against}/${all}`);
  assert.equal(g.apply({ type: "stance", player: "p", form: "__proto__" }, 0).ok, false);
  delete m.fight; delete n.m.fight; tick(); assert.equal(n.m.lean, undefined, "of this fight only"); assert.equal(m.stance, "gang", "kept");
});

test("a 絕招 takes the place of the next ordinary blow, and a string of blows is split among them", async () => {
  const { weightOf } = await import("../dist/shared/rules/body.js");
  assert.ok(weightOf({ hits: 3 }) < weightOf({ hits: 2 }) && weightOf({ hits: 2 }) < 0 && weightOf({}) > 0);
  const { g, p, m, tick } = duel("spent"); p.inventory.gangdao = 1; m.wield = "gangdao"; m.skills.blade = { lv: 150, pts: 0 }; m.skills.qibaodao = { lv: 150, pts: 0 }; m.enabled = { blade: "qibaodao", parry: "qibaodao" }; m.neili = m.maxNeili = 5000;
  tick(); const mine = (e) => e.filter((x) => x.side === "me" && /刀/.test(x.text) && /「|斬|削/.test(x.text)).length;
  assert.ok(g.apply({ type: "perform", player: "p", name: "七寶連環" }, 0).ok); assert.equal(m.spent, true);
  assert.equal(mine(tick()), 0, "no other blow this round"); assert.equal(m.spent, undefined);
});

test("絕招 come of themselves now and then, cost nothing, and tell the screen how great they are (owner 2026-12-24: 「絕招有可能被動觸發」)", async () => {
  const { gradeOf } = await import("../dist/shared/forms.js"), all = C.skills.list().flatMap((s) => s.performs ?? []);
  assert.deepEqual([...new Set(all.map(gradeOf))].sort(), [1, 2, 3, 4]); for (const p of all) assert.ok(!/\$[^Nnwl]/.test(p.text), p.name);
  const { g, p, m, tick } = duel("easy"); p.inventory.gangdao = 1; m.wield = "gangdao"; m.skills.blade = { lv: 150, pts: 0 }; m.skills.qibaodao = { lv: 150, pts: 0 }; m.enabled = { blade: "qibaodao", parry: "qibaodao" }; m.neili = m.maxNeili = 5000;
  // one meant is told of too, and is not called easy
  const r = g.apply({ type: "perform", player: "p", name: "七寶連環" }, 0), a = r.events.find((x) => x.art)?.art; assert.equal(a.name, "七寶連環"); assert.equal(a.easy, false); assert.equal(a.grade, 3); assert.equal(a.form, "kuai"); m.neili = 5000; delete m.pfCool; delete m.used; delete m.spent;
  let came = 0, rounds = 0; const names = new Set();
  for (; rounds < 400 && m.fight; rounds++) { m.qi.cur = m.qi.max; const e = tick().filter((x) => x.art && x.side === "me"); for (const x of e) { came++; names.add(x.art.name); assert.equal(x.art.easy, true); assert.ok(!x.text.includes("$")); } }
  assert.ok(came / rounds > 0.04 && came / rounds < 0.2, `${came} in ${rounds}`); assert.ok(names.has("七寶連環") && names.size > 1); assert.equal(m.neili, 5000); assert.equal(m.pfCool, undefined); assert.equal(m.used, undefined);
});

test("行動力: one strikes when it is full; a 剛 is seldom and heavy, a 快 often and light, the nimble strike more (owner 2026-12-26)", async () => {
  const { AP_FULL, costOf, paceOf } = await import("../dist/shared/combat.js"), of = (str, dex) => ({ attrs: { str, dex, con: 15, int: 15 } });
  assert.equal(paceOf(of(15, 15)), AP_FULL); assert.equal(costOf(of(15, 15), "qiao"), AP_FULL); assert.ok(paceOf(of(15, 30)) > paceOf(of(15, 15)) && paceOf(of(15, 15)) > paceOf(of(15, 5)));
  for (const s of [10, 20, 40]) assert.ok(costOf(of(s, 15), "gang") > costOf(of(s, 15), "qiao") && costOf(of(s, 15), "qiao") > costOf(of(s, 15), "kuai")); assert.ok(costOf(of(40, 15), "gang") > costOf(of(10, 15), "gang"));
  const count = (form) => { const { g, p, m, n, tick } = duel("ap" + form); assert.ok(g.apply({ type: "stance", player: "p", form }, 0).ok); let blows = 0, most = 0; for (let i = 0; i < 80; i++) { m.qi.cur = m.qi.eff = m.qi.max = 1e6; n.m.qi.cur = n.m.qi.eff = n.m.qi.max = 1e9; const was = m.streak ?? 0; tick(); const k = (m.streak ?? 0) - was; blows += k; most = Math.max(most, k); assert.ok(m.ap >= -80 && m.ap <= 240, String(m.ap)); } assert.ok(most <= 3); delete m.fight; delete n.m.fight; tick(); assert.equal(m.ap, undefined, "of this fight only"); return blows; };
  const gang = count("gang"), kuai = count("kuai"); assert.ok(kuai > gang * 1.4, `${gang} ${kuai}`);
});

test("陣形: each of three beats one and loses to one, 圓 calms both sides; forming anew costs a heartbeat, but not a trained general (owner 2026-12-26)", async () => {
  const { ARRAYS, ARRAY_BEATS, arrayAgainst, arrayClash } = await import("../dist/shared/array.js");
  for (const a of ["zhui", "yan", "fang"]) { assert.equal(arrayClash(a, ARRAY_BEATS[a]), 1); assert.equal(arrayClash(ARRAY_BEATS[a], a), -1); assert.equal(arrayClash(arrayAgainst(a), a), 1); assert.equal(arrayClash("yuan", a), 0); }
  const q = C.quests.list().find((x) => "siege" in x.goal && !x.goal.siege.hold), fight = (own, his, lv = 0) => {
    const g = new Game("array"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "甲", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"), m = p.martial, r = g.world.places.findRoom(q.goal.siege.room);
    p.x = r.x; p.y = r.y; m.quests = { done: {}, list: [{ id: q.id, progress: 0, since: 0 }] }; m.army = { men: 5000, morale: 100 }; if (lv) m.skills.bingfa = { lv, pts: 0 }; p.inventory.liangcao = 999;
    assert.ok(g.apply({ type: "siege", player: "p" }, 0).ok); const act = m.quests.list[0]; let lost = 0, slain = 0; act.foe = 5000; assert.equal(g.apply({ type: "array", player: "p", form: "__proto__" }, 0).ok, false); if (own !== "fang") { assert.ok(g.apply({ type: "array", player: "p", form: own }, 0).ok); assert.equal(!!m.army.turn, lv < 30); }
    for (let i = 0; i < 12; i++) { act.arr = { f: his, left: 9, next: "fang" }; m.army.men = 5000; act.foe = 5000; g.apply({ type: "tick", player: "p" }, 0); lost += 5000 - m.army.men; slain += 5000 - act.foe; } return { lost, slain, m, g, act }; };
  const good = fight("zhui", "fang", 30), bad = fight("zhui", "yan", 30), even = fight("zhui", "zhui", 30), ring = fight("yuan", "fang", 30);
  assert.ok(good.slain > even.slain * 1.2 && bad.lost > even.lost * 1.2 && ring.lost < even.lost * 0.7 && ring.slain < even.slain * 0.7); fight("yan", "fang");
  const seen = new Set(); for (let i = 0; i < 80; i++) { good.m.army.men = 5000; good.act.foe = 5000; good.m.army.morale = 100; good.g.apply({ type: "tick", player: "p" }, 0); seen.add(good.act.arr.f); } assert.ok(seen.size >= 3, [...seen].join()); // they form anew
  const { parseCommand } = await import("../dist/shared/commands.js"); if (parseCommand) for (const [w, f] of [["變陣 雁行", "yan"], ["array wedge", "zhui"]]) { const c = parseCommand(w, "p"); if (c?.action) assert.equal(c.action.form, f); }
});
test("a picture of the player's own for every people and sex", async () => { const { existsSync } = await import("node:fs"); for (const r of C.races.list()) for (const s of ["m", "f"]) assert.ok(existsSync(new URL(`../public/ink/h-${r.id}-${s}.webp`, import.meta.url)), r.id); });

test("同行 can be hurt: he steps out by himself, may be called back and sent in again, and struck down he is carried off, at a cost (owner 2026-12-27: 「代打可能要考慮到會唔會被殺」)", () => {
  const { g, p, m, n } = duel("mate"); const say = []; const run = (a) => { const r = g.apply({ player: "p", ...a }, 0); say.push(...(r.events ?? []).map((e) => e.text)); return r; };
  delete m.fight; delete n.m.fight; m.virtue = 500; const z = g.npcs.get("zhanzhao"); p.x = z.x; p.y = z.y; assert.ok(run({ type: "hire", target: "展昭" }).ok);
  p.x = n.x; p.y = n.y; run({ type: "tick" }); run({ type: "kill", target: "呼延灼" }); run({ type: "tick" }); assert.equal(z.m.fight?.target, "huyanzhuo", "he joins in");
  assert.ok(run({ type: "allyfight", how: "back" }).ok); assert.ok(!z.m.fight); run({ type: "tick" }); assert.ok(!z.m.fight, "he stays out"); assert.notEqual(n.m.fight?.target, "zhanzhao");
  assert.ok(run({ type: "allyfight", how: "on" }).ok); run({ type: "tick" }); assert.ok(z.m.fight, "in again");
  z.m.qi.cur = Math.floor(z.m.qi.max * 0.2); run({ type: "tick" }); assert.ok(!z.m.fight && m.ally.out === "hurt", "hurt, he steps out"); assert.ok(!run({ type: "allyfight", how: "on" }).ok, "not yet");
  z.m.qi.cur = z.m.qi.eff = z.m.qi.max; run({ type: "tick" }); run({ type: "tick" }); assert.ok(!m.ally.out && z.m.fight, "well enough, he comes back");
  const v = m.virtue; g.die(g.fighter("zhanzhao"), g.fighter("huyanzhuo")); assert.ok(!m.ally && !z.ally && z.dead > 90); assert.equal(m.virtue, v - 30);
});

test("the picture is told what goes across by itself: a flying sword, 劍氣, a 法寶; and only one who has the art fights aloft", async () => {
  const { aloft } = await import("../dist/shared/rules/xian.js"); const { g, p, m, tick } = duel("far"); m.cultivator = true; m.neili = m.maxNeili = 9000; m.skills.sword = { lv: 200, pts: 0 }; p.inventory.tiejian = 1; m.wield = "tiejian";
  assert.equal(aloft(m, "sword"), undefined, "good with a sword is not enough"); m.skills.yujian = { lv: 200, pts: 0 }; assert.equal(aloft(m, "sword"), "sword"); assert.equal(aloft(m, undefined), undefined, "no sword in hand");
  m.enabled = { sword: "yujian" }; let far = ""; for (let i = 0; i < 12 && !far; i++) far = tick().find((e) => e.blow?.from === "p")?.blow.far ?? ""; assert.equal(far, "sword");
  p.inventory.fantianyin = 1; const c = (g.apply({ type: "use", player: "p", item: "fantianyin" }, 0).events ?? []).find((e) => e.cast); assert.ok(c); assert.deepEqual([c.cast.how, c.cast.at, c.cast.hurts], ["strike", "huyanzhuo", true]);
});

test("what is not in the art in hand cannot be struck; another art may be taken up in a fight for the price of a blow", async () => {
  const { waysOf, habitOf, FORMS } = await import("../dist/shared/forms.js"), { movesOf } = await import("../dist/shared/combat.js"), { sizeUp } = await import("../dist/shared/rules/party.js");
  // the plain arts hold all three, so that no beginner is without an answer
  for (const id of ["unarmed", "sword", "blade", "spear", "staff", "whip", "hammer", "archery"]) assert.deepEqual(waysOf(C.skills.get(id).moves), FORMS, id);
  const { g, p, m, tick } = duel("swap"), act = (a) => g.apply({ player: "p", ...a }, 0);
  p.inventory.yanlingdao = 1; m.wield = "yanlingdao"; m.skills.blade = { lv: 150, pts: 0 }; m.skills.heihudao = { lv: 100, pts: 0 }; m.skills.qibaodao = { lv: 100, pts: 0 }; m.enabled.blade = "heihudao";
  assert.deepEqual(waysOf(movesOf(g.fighter("p"))), ["gang", "kuai"]); assert.equal(act({ type: "stance", form: "qiao" }).ok, false); assert.ok(act({ type: "stance", form: "kuai" }).ok);
  assert.ok(m.fight); assert.ok(act({ type: "enable", basic: "blade", special: "qibaodao" }).ok); assert.equal(m.spent, true); assert.equal(m.stance, "kuai"); assert.ok(act({ type: "stance", form: "qiao" }).ok);
  assert.ok(act({ type: "enable", basic: "blade", special: "heihudao" }).ok); assert.equal(m.stance, undefined, "a way it does not hold is given up"); tick(); assert.equal(m.spent, undefined);
  // his habit is his own, and known of one not far above you or once fought
  const him = g.npcs.get("huyanzhuo"); assert.equal(habitOf("huyanzhuo", FORMS), habitOf("huyanzhuo", FORMS));
  m.exp = 1000; m.sized = []; assert.match(sizeUp(g.fighter("p"), g.fighter(him.id), "huyanzhuo"), /看不出/); m.sized = ["huyanzhuo"]; assert.match(sizeUp(g.fighter("p"), g.fighter(him.id), "huyanzhuo"), /他慣用/);
});

test("one may ask how a foe fights: whoever teaches or sent one after him can say, and then it is known", async () => {
  const { unsized, canTell, wayTopic } = await import("../dist/shared/rules/ways.js");
  const q = C.quests.list().find((x) => "kill" in x.goal && (C.npcs.get(x.goal.kill.npc)?.exp ?? 0) > 200_000 && C.npcs.get(x.giver) && !C.npcs.get(x.giver).tale), foe = C.npcs.get(q.goal.kill.npc);
  const g = new Game("ask", 53); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.quests = { done: {}, list: [{ id: q.id, progress: 0 }] }; m.exp = 1000;
  const n = g.npcs.get("wangjiaotou"); p.x = n.x; p.y = n.y; const x = unsized(g, p)[0]; assert.equal(x?.foe.id, foe.id); assert.ok(canTell(C.npcs.get("wangjiaotou"), x)); assert.ok(canTell(C.npcs.get(q.giver), x));
  const r = g.apply({ type: "ask", player: "p", target: "王教頭", topic: wayTopic(foe) }, 0); assert.ok(r.ok); assert.match(r.message, /慣用/); assert.ok(m.sized.includes(foe.id)); assert.equal(unsized(g, p).length, 0);
  assert.doesNotMatch(g.apply({ type: "ask", player: "p", target: "王教頭", topic: "天氣的路數" }, 0).message, /慣用/);
});
