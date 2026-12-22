import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { said } from "../dist/shared/i18n.js";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";

test("every riddle's answer can be given in English, in any case, in a Chinese copy", () => {
  const en = C.locales.get("en"), was = en.dict; en.dict = LOCALE_EN.dict;
  try {
    const bad = [];
    for (const q of C.quests.list()) for (const w of q.goal.secret?.words ?? []) {
      const e = LOCALE_EN.dict[w];
      if (!e || !said(`I say: ${e.split("+").join(", ").toUpperCase()}!`, w)) bad.push(`${q.id} ${w}`);
      if (!said(`我說${w.split("+").join("，")}。`, w)) bad.push(`${q.id} ${w} (zh)`);
    }
    assert.deepEqual(bad, []);
  } finally { en.dict = was; }
});

test("what a player says is heard as spoken, not turned into this copy's words", () => {
  const en = C.locales.get("en"), was = en.dict; en.dict = LOCALE_EN.dict;
  try {
    const g = new Game("say", CURRENT_GEN); g.addPlayer("p", "p");
    g.apply({ type: "create", player: "p", name: "Ann", race: "human", gender: "female", roll: 5, total: true }, 0);
    assert.match(g.apply({ type: "say", player: "p", text: "my mother and daughter" }, 0).message, /my mother and daughter/);
  } finally { en.dict = was; }
});
