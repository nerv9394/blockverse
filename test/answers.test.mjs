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
      if (/^(it|do)$/i.test(e ?? "") && q.goal.secret.words.some((x) => (LOCALE_EN.dict[x] ?? "").length > 2)) continue; // too short to count; another word answers
      if (w === "不") { if (!said("No!", w) || !said("「不！」", w)) bad.push(`${q.id} ${w} alone`); continue; } // an answer only by itself
      if (!e || !said(`I say: ${e.split("+").join(", ").toUpperCase()}!`, w)) bad.push(`${q.id} ${w}`);
      if (!said(`我說${w.split("+").join("，")}。`, w)) bad.push(`${q.id} ${w} (zh)`);
    }
    assert.deepEqual(bad, []);
  } finally { en.dict = was; }
});

test("no answer comes true by itself: an ordinary sentence solves no riddle", () => {
  const en = C.locales.get("en"), was = en.dict; en.dict = LOCALE_EN.dict;
  try {
    const plain = ["Hello, how do you do? Is it a nice day in this town? I think so, and the inn is on the way to the old gate.", "你好，今天天氣不錯，這裡的風景真好。"];
    const bad = [];
    for (const q of C.quests.list()) for (const w of q.goal.secret?.words ?? []) for (const l of plain) if (said(l, w)) bad.push(`${q.id} ${w}`);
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

test("every chapter of the 話本 has something to do, and each small thing can be done by a tap and in words, in both languages", () => {
  const en = C.locales.get("en"), was = en.dict; en.dict = LOCALE_EN.dict;
  try {
    const g = new Game("acts", CURRENT_GEN); g.addPlayer("p", "p");
    g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
    const p = g.players.get("p"), bad = [];
    const heard = (r) => (r.events ?? []).map((e) => e.text).join("\n");
    for (const s of C.sagas.list()) s.chapters.forEach((c, ch) => {
      if (!c.act) { if (!c.quests?.length) bad.push(`${c.title}: nothing to do`); return; }
      const spot = g.world.places.findOpenRoom(c.room, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable);
      p.x = spot.x; p.y = spot.y; p.martial.acts = []; delete p.martial.fight;
      if (!heard(g.apply({ type: "saga", player: "p", op: "act", id: s.id, ch }, 0)).includes(c.act.text)) bad.push(`${c.title}: tap`);
      if (p.martial.acts.length !== 1) bad.push(`${c.title}: not kept`);
      for (const line of [c.act.do, ...c.act.words, LOCALE_EN.dict[c.act.do], ...c.act.words.map((w) => LOCALE_EN.dict[w])]) {
        if (!line) { bad.push(`${c.title}: no English`); continue; }
        if (!heard(g.apply({ type: "emote", player: "p", text: line }, 0)).includes(c.act.text)) bad.push(`${c.title}: "${line}"`);
      }
    });
    assert.deepEqual(bad, []);
    p.x = 0; p.y = 0;
    assert.equal(g.apply({ type: "saga", player: "p", op: "act", id: "shuihu", ch: 0 }, 0).ok, false, "only on the spot");
    assert.equal(g.apply({ type: "saga", player: "p", op: "act", id: "shuihu", ch: 9999 }, 0).ok, false);
  } finally { en.dict = was; }
});

test("an errand done without a fight pays part of its experience at once and the rest as insight, taken in by fighting, none lost", async () => {
  const { earnExp, earnQuiet, newMartial } = await import("../dist/shared/martial.js");
  const m = newMartial({ str: 15, int: 15, wis: 15, dex: 15, con: 15, spi: 15, cor: 15, cps: 15 });
  m.exp = 190;
  assert.deepEqual(earnQuiet(m, 3000), { now: 200, later: 2800 });
  assert.equal(m.exp, 390); assert.equal(m.insight, 2800);
  assert.equal(earnExp(m, 100), 200); assert.equal(m.insight, 2700);
  while (m.insight) earnExp(m, 1000);
  assert.equal(m.insight, undefined);
  assert.equal(earnExp(m, 10), 10);
  m.exp = 20000; assert.deepEqual(earnQuiet(m, 3000), { now: 3000, later: 0 });
});

test("a room speaks Chinese and one who plays in English still reads it: names stay, the words round you agree", async () => {
  const { hear, setLocale } = await import("../dist/shared/i18n.js");
  C.locales.add(LOCALE_EN); setLocale("en");
  try {
    assert.equal(hear("你邀請阿強組隊，等他答應。"), "You invite 阿強 to team up and wait for an answer.");
    assert.match(hear("你雙拳齊出，搥向野狗的左肩。\n結果重重擊中，野狗悶哼一聲，嘴角滲出血來！"), /^You punch .*Wild Dog.*\n.*Wild Dog/);
    assert.equal(hear("我自己打的一句話"), "我自己打的一句話");
    assert.equal(hear("plain English"), "plain English");
  } finally { setLocale("zh-Hant"); }
});
