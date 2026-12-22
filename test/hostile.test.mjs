// Actions a changed client could send: nothing broken may get into the world, and no negative count may take from others.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { C } from "../dist/shared/content.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { setLocale } from "../dist/shared/i18n.js";
import { asYou } from "../dist/shared/english.js";

test("hostile numbers and names are refused before any rule reads them", () => {
  const g = new Game("hostile", CURRENT_GEN);
  for (const [i, id] of ["a", "b"].entries()) { g.addPlayer(id, id); g.apply({ type: "create", player: id, name: ["阿甲", "阿乙"][i], race: "human", gender: "male", roll: 7, total: true }, 0); }
  const [a, b] = ["a", "b"].map((id) => g.players.get(id));
  b.x = a.x; b.y = a.y;
  for (const p of [a, b]) { p.inventory = { mantou: 10 }; p.martial.money = 1000; p.martial.bank = 1000; }
  const banker = [...g.npcs.values()].find((n) => C.npcs.get(n.id).bank);
  for (const n of [-5, 0, 0.5, "x", null, {}, [], "constructor", 1e300, NaN, Infinity]) {
    for (const act of [
      { type: "give", target: "阿乙", item: "mantou", count: n }, { type: "give", target: "阿乙", item: "money", count: n },
      { type: "drop", item: "mantou", count: n }, { type: "get", item: "mantou", count: n }, { type: "buy", item: "mantou", count: n },
      { type: "sell", item: "mantou", count: n }, { type: "deposit", amount: n }, { type: "withdraw", amount: n },
    ]) {
      if (["deposit", "withdraw"].includes(act.type)) { a.x = banker.x; a.y = banker.y; } else { a.x = b.x; a.y = b.y; }
      g.apply({ player: "a", ...act }, 0);
      assert.ok(a.inventory.mantou === undefined || Number.isInteger(a.inventory.mantou), `${JSON.stringify(act)} -> ${a.inventory.mantou}`);
      assert.ok((b.inventory.mantou ?? 0) >= 10 && b.martial.money >= 1000, `took from the other: ${JSON.stringify(act)}`);
      const all = a.martial.money + a.martial.bank + b.martial.money;
      assert.ok(Number.isInteger(all) && all <= 3000, `${JSON.stringify(act)} -> ${all}`);
    }
  }
  assert.equal(g.apply({ type: "drop", player: "a", item: "constructor", count: 1 }, 0).ok, false);
});

test("English lines agree with You", () => {
  C.locales.get("en").dict = LOCALE_EN.dict;
  setLocale("en");
  try {
    assert.equal(asYou("$N leaps back and clasps hands.", "$N"), "You leap back and clasp hands.");
    assert.equal(asYou("The blade cuts at $n's belly.", "$n"), "The blade cuts at your belly.");
    assert.equal(asYou("$n cries out, and has already moved.", "$n"), "You cry out, and have already moved.");
  } finally { setLocale("zh-Hant"); }
});
