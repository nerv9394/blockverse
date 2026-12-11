import { test } from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { checkLocale, locale, setLocale, t } from "../dist/shared/i18n.js";
import { Game } from "../dist/shared/game.js";

test("every language is sound: known registries and ids, the same {n} slots", () => {
  for (const l of C.locales.list()) assert.deepEqual(checkLocale(l), [], l.id);
  assert.equal(locale(), "zh-Hant");
});

test("a language translates the code's lines and overlays records, and switching back restores them", () => {
  C.locales.add({
    id: "en-test", name: "English (test)",
    strings: { "你想說什麼？": "What do you want to say?", "{0}邊是{1}": "{1} lies {0}", "北": "north" },
    records: { npcs: { zhanzhao: { name: "Zhan Zhao" } }, items: { mantou: { name: "steamed bun" } } },
  });
  assert.deepEqual(checkLocale(C.locales.get("en-test")), []);
  const name = C.npcs.get("zhanzhao").name;
  setLocale("en-test");
  assert.equal(t("你想說什麼？"), "What do you want to say?");
  assert.equal(t("{0}邊是{1}", t("北"), "grass"), "grass lies north");
  assert.equal(t("沒有翻譯的句子"), "沒有翻譯的句子", "missing lines fall back to the original");
  assert.equal(C.npcs.get("zhanzhao").name, "Zhan Zhao");
  const g = new Game("i18n", 6);
  g.addPlayer("p", "阿明");
  g.apply({ type: "create", player: "p", name: "阿明", race: "human", gender: "male", roll: 42 });
  assert.equal(g.apply({ type: "say", player: "p", text: "" }).message, "What do you want to say?");
  setLocale("zh-Hant");
  assert.equal(C.npcs.get("zhanzhao").name, name);
  assert.equal(C.items.get("mantou").name, "饅頭");
  assert.equal(t("你想說什麼？"), "你想說什麼？");
  C.locales.remove("en-test");
  // a translation that drops a slot is reported
  assert.equal(checkLocale({ id: "x", name: "x", strings: { "{0}邊是{1}": "{0}" } }).length, 1);
});
