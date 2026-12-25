import { test } from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { checkLocale, locale, setLocale, t } from "../dist/shared/i18n.js";
import { Game } from "../dist/shared/game.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { boxName } from "../dist/shared/rules/society.js";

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
  const g = new Game("i18n");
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

test("English (owner 2026-12-17: 「可以做英文版」): the dictionary covers records and lines, and names typed in either language work", () => {
  const zan = C.npcs.get("zhanzhao").name;
  C.locales.get("en").dict = LOCALE_EN.dict; // the client fetches it when chosen
  setLocale("en");
  try {
    assert.equal(C.npcs.get("zhanzhao").name, "Zhan Zhao");
    assert.equal(C.npcs.get("wangjiaotou").name, "Instructor Wang");
    assert.equal(t("沒有這個方向。"), "There's no such direction.");
    const g = new Game("en-play");
    g.addPlayer("p", "Ada");
    assert.equal(g.apply({ type: "create", player: "p", name: "Ada", race: "human", gender: "male", roll: 42 }).ok, true);
    const p = g.players.get("p");
    const teacher = g.npcs.get("wangjiaotou");
    p.x = teacher.x; p.y = teacher.y;
    p.martial.pot = 50; p.martial.exp = 5000;
    // an English name and a Chinese one both reach him; an id stays an id
    assert.equal(g.apply({ type: "learn", player: "p", target: "Instructor Wang", skill: "unarmed", times: 1 }).ok, true, "English name");
    assert.equal(g.apply({ type: "learn", player: "p", target: "王教頭", skill: "unarmed", times: 1 }).ok, true, "Chinese name in an English copy");
  } finally { setLocale("zh-Hant"); }
  assert.equal(C.npcs.get("zhanzhao").name, zan, "switching back restores the records");
});

test("the public world's box is the feedback box, and says so; saves keep the flag", () => {
  const g = new Game("pub");
  assert.equal(boxName(g), "留言箱");
  g.public = true;
  assert.equal(boxName(g), "意見箱");
  const back = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.equal(back.public, true);
});

test("in the public world a taken name gets a number; the player keeps it by id when coming back", () => {
  const g = new Game("pubnames");
  g.public = true;
  g.addPlayer("a", "test"); g.addPlayer("b", "test");
  assert.ok(g.apply({ type: "create", player: "a", name: "test", race: "human", gender: "male", roll: 1, total: true }).ok);
  const r = g.apply({ type: "create", player: "b", name: "test", race: "human", gender: "male", roll: 2, total: true });
  assert.ok(r.ok);
  assert.equal(g.players.get("b").character.name, "test2");
  // a saved copy loaded again still knows player b by its id, with the numbered name
  const back = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.equal(back.players.get("b").character.name, "test2");
  // elsewhere a taken name is still refused
  const h = new Game("private");
  h.addPlayer("a", "x"); h.addPlayer("b", "x");
  h.apply({ type: "create", player: "a", name: "x", race: "human", gender: "male", roll: 1, total: true });
  assert.equal(h.apply({ type: "create", player: "b", name: "x", race: "human", gender: "male", roll: 2, total: true }).ok, false);
});

test("a note in the box keeps its kind if it is one of the kinds", () => {
  const g = new Game("kinds");
  g.public = true;
  g.addPlayer("a", "x");
  g.apply({ type: "create", player: "a", name: "甲", race: "human", gender: "male", roll: 1, total: true });
  assert.ok(g.apply({ type: "post", player: "a", title: "卡住", text: "地圖卡住，按什麼都沒反應。", kind: "bug" }).ok);
  assert.ok(g.apply({ type: "post", player: "a", title: "想要", text: "多些門派", kind: "<b>" }).ok);
  assert.equal(g.board[0].kind, "bug");
  assert.equal(g.board[0].text, "地圖卡住，按什麼都沒反應。");
  assert.equal(g.board[1].kind, undefined);
});

test("話本: follow a book at the storyteller, read a chapter by standing where it happened, nothing else changes", async () => {
  const { C } = await import("../dist/shared/content.js");
  const g = new Game("saga");
  g.addPlayer("p", "x");
  assert.ok(g.apply({ type: "create", player: "p", name: "讀者", race: "human", gender: "male", roll: 3, total: true }).ok);
  const p = g.players.get("p");
  assert.equal(g.apply({ type: "saga", player: "p", op: "follow", id: "shuihu" }).ok, false, "only at the storyteller");
  const teller = [...g.npcs.values()].find((n) => C.npcs.get(n.id)?.sagas);
  p.x = teller.x; p.y = teller.y;
  assert.ok(g.apply({ type: "saga", player: "p", op: "follow", id: "shuihu" }).ok);
  assert.equal(p.martial.sagas.shuihu, 0);
  const exp = p.martial.exp;
  const first = C.sagas.get("shuihu").chapters[0].room;
  const at = g.world.places.findRoom(first);
  assert.ok(at, "the first chapter's room is in the world");
  p.x = at.x; p.y = at.y;
  p.martial.roads = [g.world.placeAt(at.x, at.y).place]; // been here before: 遊歷 is another matter
  g.visited(p);
  assert.equal(p.martial.sagas.shuihu, 1);
  assert.equal(p.martial.exp, exp);
  g.visited(p);
  assert.equal(p.martial.sagas.shuihu, 1, "a chapter is read once");
});

test("話本: every great book has 50 chapters or more, each where someone can stand", async () => {
  const { C } = await import("../dist/shared/content.js");
  const g = new Game("saga-rooms");
  const P = g.world.places;
  for (const s of C.sagas.list()) {
    assert.ok(s.chapters.length >= (s.tales ? 6 : 50), `${s.name} has ${s.chapters.length} chapters`);
    for (const c of s.chapters) {
      const at = P.findOpenRoom(c.room, (x, y) => !!C.tiles.get(g.world.get(x, y))?.walkable);
      assert.ok(at && P.at(at.x, at.y)?.room === c.room && C.tiles.get(g.world.get(at.x, at.y))?.walkable, `${s.name}「${c.title}」at ${c.room}`);
    }
  }
});

test("a world already open follows a language switch, both ways: rooms, landmarks, roads (2026-12-23: 「轉語言後中英夾雜」)", () => {
  C.locales.get("en").dict = LOCALE_EN.dict;
  const cjk = /[\u3400-\u9fff]/;
  const read = (g) => {
    const L = g.world.places, spot = L.findRoom("wuguan") ?? L.spawnSpot(), road = [...L.roads.keys()][0].split(",").map(Number);
    const bridge = [...L.roads].find(([, k]) => k === "bridge")?.[0].split(",").map(Number) ?? road;
    return [L.at(spot.x, spot.y), L.at(...road), L.at(...bridge)].flatMap((c) => [c.text.name, c.text.desc])
      .concat(L.landmarks(spot).map((m) => m.place + m.name), L.where().map((w) => w.name));
  };
  try {
    setLocale("en");
    const g = new Game("i18n-switch"), en = read(g);
    for (const x of en) assert.ok(!cjk.test(x), x);
    setLocale("zh-Hant");
    const zh = read(g);
    for (const x of zh) assert.ok(cjk.test(x), x);
    setLocale("en");
    assert.deepEqual(read(g), en);
  } finally { setLocale("zh-Hant"); }
});
