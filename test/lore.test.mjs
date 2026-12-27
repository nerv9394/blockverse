import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { LORE } from "../dist/shared/data/lore.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { askLore, loreAt, loreOf, tellsLore } from "../dist/shared/rules/lore.js";
import { witnesses } from "../dist/shared/rules/saga.js";

const keys = new Set(C.sagas.list().flatMap((s) => s.chapters.map((c) => `${s.id}:${c.title}`)));
test("what later ages say hangs on a chapter there is, is called by its kind, and stands in English", () => {
  for (const [k, all] of Object.entries(LORE)) { assert.ok(keys.has(k), k); for (const l of all) { assert.ok("史俗說".includes(l.kind), k); assert.ok(LOCALE_EN.dict[l.text], l.text.slice(0, 20)); } }
});
test("one hears it where it happened, from somebody who is in no book, and is paid for it once", () => {
  const g = new Game(7), s = C.sagas.get("sanguo"), ch = s.chapters.findIndex((c) => c.title === "煮酒論英雄"), r = g.world.places.findRoom(s.chapters[ch].room);
  g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "甲", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"); assert.equal(g.apply({ type: "saga", player: "p", op: "lore", id: "sanguo", ch }).ok, false, "not from afar");
  p.x = r.x; p.y = r.y; const had = p.martial.pot;
  assert.ok(g.apply({ type: "saga", player: "p", op: "lore", id: "sanguo", ch }).ok); const got = p.martial.pot - had; assert.ok(got > 0);
  assert.ok(g.apply({ type: "saga", player: "p", op: "lore", id: "sanguo", ch }).ok); assert.equal(p.martial.pot - had, got, "once");
  assert.equal(g.apply({ type: "saga", player: "p", op: "lore", id: "sanguo", ch: 9999 }).ok, false);
  const folk = [...g.npcs.values()].filter((n) => C.npcs.get(n.id) && tellsLore(g, C.npcs.get(n.id))); assert.ok(folk.length > 20);
  for (const n of folk) assert.ok(!s.chapters.some((c) => c.people?.includes(n.id)));
  const n = folk[0]; assert.ok(askLore(g, p, C.npcs.get(n.id)).includes("【"));
});
