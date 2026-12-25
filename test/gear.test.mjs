import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { parse } from "../dist/shared/commands.js";
import { amountOf, dropped, forged, takeAny, gearOf, isWorn, temperOf } from "../dist/shared/rules/gear.js";

function player(at) {
  const g = new Game("gear", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"); if (at) { const n = g.npcs.get(at); p.x = n.x; p.y = n.y; }
  const act = (a) => g.apply({ player: "p", ...a }, 0);
  return { g, p, m: p.martial, act };
}
test("four places on the body, a set worn together gives more, and what is gone is no longer worn", () => {
  const { g, p, m, act } = player();
  for (const id of ["tiekui~2", "tiejia", "tiexue", "yutianyu", "pijia"]) { p.inventory[id] = 1; assert.ok(act({ type: "wear", item: id }).ok, id); }
  assert.equal(m.wear, "pijia"); assert.ok(!isWorn(m, "tiejia"), "one thing at a time on the body");
  assert.equal(gearOf(p).gives.parry, 4, "two pieces, a better-made one counting");
  act({ type: "wear", item: "tiejia" }); assert.equal(gearOf(p).gives.parry, 10);
  assert.equal(g.fighter("p").armor, C.items.get("tiekui~2").armor + 7 + 2 + 1);
  assert.ok(act({ type: "remove", item: "tiexue" }).ok); assert.ok(!isWorn(m, "tiexue"));
  assert.ok(act({ type: "drop", item: "tiekui~2", count: 1 }).ok); assert.ok(!isWorn(m, "tiekui~2"));
  p.inventory.ganjiangjian = 1; p.inventory.mojianjian = 1; assert.equal(gearOf(p).gives.attack, 0, "both only carried");
  act({ type: "wield", item: "ganjiangjian" }); assert.equal(gearOf(p).gives.attack, 16);
});
test("the embroidered dress of 高老莊 can be put on (it stops no blow)", () => {
  const { p, m, act } = player(); p.inventory.xiuyi = 1;
  assert.ok(act({ type: "wear", item: "xiuyi" }).ok); assert.equal(m.wear, "xiuyi");
});
test("淬煉: with a smith and the ore a weapon goes up a grade and stays in hand; a failure costs only the ore", () => {
  const { g, p, m, act } = player("zhangtiejiang");
  p.inventory.gangdao = 1; m.wield = "gangdao"; m.money = 100_000;
  assert.equal(act({ type: "temper", item: "gangdao" }).ok, false, "no ore");
  p.inventory.bintie = 200;
  assert.ok(act({ type: "temper", item: "gangdao" }).ok); assert.equal(m.wield, "gangdao~1"); assert.equal(p.inventory.gangdao, undefined);
  for (let i = 0; i < 40 && m.wield !== "gangdao~2"; i++) { m.money = 1e5; p.inventory.bintie = 50; act({ type: "temper", item: "gangdao~1" }); assert.ok(p.inventory[m.wield] === 1); }
  assert.equal(m.wield, "gangdao~2"); assert.ok(m.money < 1e5);
  p.x += 40; p.inventory.bintie = 50; assert.equal(act({ type: "temper", item: "gangdao~2" }).ok, false, "no smith here");
  assert.equal(temperOf("gangdao~3"), undefined);
});
test("grades: names and numbers rise, a plain word still finds the plain thing, and good work is rare", () => {
  for (const i of C.items.filter((x) => x.base && !!x.weapon)) assert.ok(i.weapon.damage > C.items.get(i.base).weapon.damage, i.id);
  assert.equal(parse("wield 鋼刀", "p", {}).action.item, "gangdao"); assert.equal(parse("wield 上品鋼刀", "p", {}).action.item, "gangdao~2");
  const share = (f) => { let n = 0; for (let i = 0; i < 1000; i++) if (f(i / 1000) !== "gangdao") n++; return n / 1000; };
  assert.ok(share((r) => dropped("gangdao", r)) < 0.3); assert.ok(share((r) => forged("gangdao", 0, r)) <= 0.11); assert.ok(share((r) => forged("gangdao", 200, r)) <= 0.82);
  assert.equal(dropped("mantou", 0), "mantou");
});

test("what comes off a beast has no grades, an old 精良虎皮 is a 虎皮 again, and a tempered thing still serves an errand", () => {
  assert.ok(!C.items.has("hupi~1")); assert.equal(dropped("hupi", 0), "hupi");
  const { g, p, m } = player(); p.inventory["hupi~1"] = 2; p.inventory["gangdao~2"] = 1; m.wear = "hupi~1";
  const q = Game.load(JSON.parse(JSON.stringify(g.save()))).players.get("p");
  assert.equal(q.inventory.hupi, 2); assert.equal(q.inventory["hupi~1"], undefined); assert.equal(q.inventory["gangdao~2"], 1); assert.equal(q.martial.wear, "hupi");
  const inv = { "yanlingjia~1": 1 }; assert.equal(amountOf(inv, "yanlingjia"), 1);
  const w = { inventory: { gangdao: 1, "gangdao~3": 1 }, martial: m }; takeAny(w, "gangdao", 1); assert.deepEqual(w.inventory, { "gangdao~3": 1 });
});

test("things with a story: every one has its line, somewhere to come from and a page in 兵器譜; what is owed for an old errand is handed over once", () => {
  const all = C.items.filter((i) => i.story && !i.base); assert.ok(all.length >= 55);
  const src = JSON.stringify(C.places.list()) + JSON.stringify(C.reactions.list());
  for (const i of all) {
    assert.ok(i.desc, i.id);
    assert.ok(C.quests.find((q) => q.reward.item?.id === i.id || q.prize === i.id || Object.values(q.endings ?? {}).some((e) => e.reward?.item?.id === i.id)) || C.npcs.find((n) => n.drops?.some((d) => d.item === i.id)) || src.includes(`"${i.id}"`) || C.recipes.find((r) => r.output.item === i.id) || C.quests.find((q) => JSON.stringify(q).includes(`"${i.id}"`)), `${i.id}: nowhere to be had`);
    assert.ok(!C.npcs.find((n) => n.sells?.includes(i.id)), `${i.id} is in a shop`);
  }
  // every kind of weapon has something for each strength
  for (const k of ["sword", "blade", "spear", "staff", "whip", "hammer", "archery"]) {
    const d = C.items.filter((i) => i.weapon?.kind === k && !i.base).map((i) => i.weapon.damage);
    for (const [a, b] of [[10, 16], [17, 26], [27, 38], [39, 70]]) assert.ok(d.some((x) => x >= a && x <= b), `${k} ${a}-${b}`);
  }
  const g = new Game("arms", 53); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.quests = { list: [], done: { "jy-dachong": 1 } };
  const s = g.npcs.get("liehu"), d = [["n", 0, 1], ["s", 0, -1], ["e", -1, 0], ["w", 1, 0]].find(([, x, y]) => C.tiles.get(g.world.get(s.x + x, s.y + y))?.walkable);
  const walk = () => { p.x = s.x + d[1]; p.y = s.y + d[2]; g.apply({ type: "move", player: "p", dir: d[0] }, 0); };
  walk(); assert.equal(p.inventory.shaobang, 1); assert.ok(m.keeps.includes("shaobang")); walk(); assert.equal(p.inventory.shaobang, 1, "once");
});
test("what gear does to a kind of being, wins back, and keeps off", async () => {
  const { strike } = await import("../dist/shared/combat.js"); const { gearOf } = await import("../dist/shared/rules/gear.js"); const { gapOf } = await import("../dist/shared/rules/party.js");
  const g = new Game("arms", 53); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.exp = 5_000; for (const k of ["sword", "hammer", "dodge", "parry"]) m.skills[k] = { lv: 35, pts: 0 };
  const demon = C.npcs.find((n) => n.tags?.includes("妖怪") && g.npcs.has(n.id)).id, man = "zhanzhao";
  const mean = (foe) => { let t = 0, k = 0; for (let i = 0; i < 400; i++) { const a = g.fighter("p"), d = structuredClone(g.fighter(foe)); d.m.skills.dodge = d.m.skills.parry = { lv: 0, pts: 0 }; d.m.exp = 0; d.m.enabled = {}; d.m.qi.cur = d.m.qi.eff = 9e9; let s = i * 7919 + 1; const b = strike(a, d, () => (s = (s * 48271) % 2147483647) / 2147483647); if (b.hit) { t += b.damage; k++; } } return t / k; };
  p.inventory.songmujian = 1; m.wield = "songmujian"; assert.ok(mean(demon) > mean(man) * 1.5);
  delete p.inventory.songmujian; p.inventory.yuchuw = 1; m.wield = "yuchuw"; m.qi.cur = 10; mean(man); assert.ok(m.qi.cur > 10, "the pestle heals");
  p.inventory.jialan = 1; m.wear = "jialan"; assert.deepEqual(gearOf(p).shuns, ["poison", "bleed"]);
  assert.ok(gapOf(g.fighter("p"), g.fighter(man)) > 0);
});
