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
