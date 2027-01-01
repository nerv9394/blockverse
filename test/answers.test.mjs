import test from "node:test";
import { actKey, chapterMark, witnessSays, witnesses } from "../dist/shared/rules/saga.js";
import { PLAYS } from "../dist/shared/data/plays.js";
import { LATER, WITNESS } from "../dist/shared/data/witness.js";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { said } from "../dist/shared/i18n.js";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { PLAYS_EN } from "../dist/shared/data/locale_en_plays.js";

test("every riddle's answer can be given in English, in any case, in a Chinese copy", () => {
  const en = C.locales.get("en"), was = en.dict; en.dict = LOCALE_EN.dict;
  try {
    const bad = [];
    for (const q of C.quests.list()) for (const w of q.goal.secret?.words ?? []) {
      const e = LOCALE_EN.dict[w];
      if (/^(it|do)$/i.test(e ?? "") && q.goal.secret.words.some((x) => (LOCALE_EN.dict[x] ?? "").length > 2)) continue; // too short to count; another word answers
      if (w === "不") { if (!said("No!", w) || !said("「不！」", w)) bad.push(`${q.id} ${w} alone`); continue; } // an answer only by itself
      if (w === "氣") { if (!said("「氣！」", w) || said("今天天氣真好", w)) bad.push(`${q.id} ${w} alone`); continue; }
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
      p.x = spot.x; p.y = spot.y; p.martial.acts = []; p.martial.heard = [actKey(s, ch)]; delete p.martial.fight;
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

test("a chapter is lived through after one who was there has told of it, not before (owner 2026-12-27: 「要先拜訪過相關人物，有個背景，才觸發主劇」)", () => {
  const g = new Game("live", CURRENT_GEN); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  let s = C.sagas.get("sanguo");
  const p = g.players.get("p"), m = p.martial, go = (r) => { const at = g.world.places.findOpenRoom(r, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable); p.x = at.x; p.y = at.y; }, saga = (o) => g.apply({ type: "saga", player: "p", id: "sanguo", ch: 0, ...o }, 0);
  { s = C.sagas.get("fengshen"); const say = (o) => g.apply({ type: "saga", player: "p", id: "fengshen", ch: 0, ...o }, 0); go("nw_gong"); assert.equal(say({ op: "act" }).ok, false, "he knows nothing yet"); assert.ok(say({ op: "hear", target: "nvwa-tongzi" }).ok); assert.ok(say({ op: "act" }).ok); m.acts = []; s = C.sagas.get("sanguo"); }
  // (those who look back are heard afterwards, and need not be asked first)
  go("zhj_taoyuan"); assert.equal(saga({ op: "hear", target: "zhanzhao" }).ok, false, "not one of them"); assert.ok(saga({ op: "hear", target: "taoyuan-jiapu" }).ok); assert.ok(saga({ op: "act" }).ok); assert.equal(m.acts.length, 1);
  // asked in the ordinary way it counts as well, for a book one follows
  m.sagas = { sanguo: 2 }; const d = g.npcs.get("anxi-duyou"); p.x = d.x; p.y = d.y; g.apply({ type: "ask", player: "p", target: "督郵", topic: "張飛" }, 0); assert.ok(m.heard.includes(actKey(s, 1)));
  // whoever stands for a chapter has something to say of it; every play belongs to a chapter and is long enough to be one
  const keys = new Set(), mute = []; for (const b of C.sagas.list()) b.chapters.forEach((c, i) => { keys.add(actKey(b, i)); for (const id of witnesses(g, c)) if (witnessSays(c, id).told.length < 12) mute.push(`${c.title}: ${id}`); }); for (const [k, line] of [...Object.entries(WITNESS), ...Object.entries(LATER)]) { const [ch, id] = k.split("/"); assert.ok(keys.has(ch) && C.npcs.has(id) && LOCALE_EN.dict[line], k); }
  const monkey = witnessSays(C.sagas.get("xiyou").chapters[0], "huaguo-xiaoyao").told; assert.ok(monkey.includes("石頭") && !monkey.includes("石猴") && !monkey.includes("五百年"), "of this chapter, not of what comes later"); assert.deepEqual(mute, []);
  for (const [k, x] of Object.entries(PLAYS)) { assert.ok(keys.has(k), k); assert.ok(x.beats.length >= 3 && x.beats.slice(0, -1).every((b) => b.ways.length >= 2) && [...x.open].length > 80, k); for (const line of [x.as, x.open, ...x.beats.flatMap((b) => [b.text, ...(b.since ? [b.since[1]] : []), ...b.ways.flat()])]) assert.ok(PLAYS_EN[line] ?? LOCALE_EN.dict[line], line); }
});

test("no inn, teahouse, smithy or shop stands without anybody (owner 2026-12-27: 「所有客棧店都應該有 npc」)", () => {
  const g = new Game("shops", CURRENT_GEN), shop = new Set(["inn", "bank", "store", "smithy", "teahouse", "herbshop", "pawnshop"]), held = new Set([...g.npcs.values()].map((n) => g.world.placeAt(n.x, n.y)?.room)), empty = [];
  for (const p of C.places.list()) for (const l of Object.values(p.legend)) if (l.room && shop.has(l.tile) && !held.has(l.room) && g.world.places.findRoom(l.room)) empty.push(l.room);
  assert.deepEqual([...new Set(empty)], []);
});

test("a chapter is complete when its errands are done, and only read before that (owner 2026-12-29: 「每一回都有相關任務，完成話本才會標完整完成，否則只是已讀」)", () => {
  const g = new Game("mark", CURRENT_GEN); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.quests ??= { list: [], done: {} }; m.quests.done ??= {}; m.acts ??= [];
  let whole = 0;
  for (const s of C.sagas.list()) s.chapters.forEach((c, i) => {
    m.quests.done = {}; m.acts = []; const k = chapterMark(g, p, s, i); assert.ok(!k.full && k.done === 0, `${c.title}: nothing done yet`);
    m.acts = [actKey(s, i)]; assert.equal(chapterMark(g, p, s, i).full, k.of === 0, `${c.title}: a dream is not an errand`);
    // every errand it counts can be done, and then it is complete; of two opposed ones either will do
    for (const id of c.quests ?? []) { if (chapterMark(g, p, s, i).full) break; const facing = C.quests.list().some((x) => m.quests.done[x.id] && (x.against?.includes(id) || C.quests.get(id).against?.includes(x.id))); if (!facing) m.quests.done[id] = 1; }
    assert.ok(chapterMark(g, p, s, i).full, `${c.title}: complete at last`); whole++;
  });
  assert.ok(whole > 480);
});

test("what an errand does to one's 正邪 is said before it is taken (owner 2026-12-29: 「任務有影響正邪，先標明」)", async () => {
  const { sway, swayWords, swayOf } = await import("../dist/shared/rules/sway.js"), w = (id) => swayWords(C.quests.get(id));
  assert.equal(w("aihu-ledger"), "正氣 +20"); assert.equal(w("xd-qiangadou"), "邪氣 +10"); assert.match(w("sgb-kaicang"), /看你怎麼選：正氣 \+15，或邪氣 \+25/); assert.equal(w("wang-qiuyu"), ""); assert.match(w("xy-shaosi"), /看你怎麼選：正氣 \+20，或邪氣 \+30/, "drawing back from it counts too");
  for (const q of C.quests.list()) {
    const { lo, hi } = sway(q); assert.ok(Number.isFinite(lo) && Number.isFinite(hi) && lo <= hi, q.id);
    // whatever may move it is told: no way through it that moves it, and nothing said
    const any = [q.reward, ...Object.values(q.endings ?? {}).map((e) => e.reward)].some((r) => r?.virtue) || ("tale" in q.goal && q.goal.tale.stages.some((s) => s.choices.some((c) => c.virtue && c.to !== undefined))); if (any) assert.ok(swayWords(q), q.id);
    if ("tale" in q.goal) for (const s of q.goal.tale.stages) for (const c of s.choices) assert.ok(Number.isFinite(swayOf(q, c)), q.id);
  }
});

test("every chapter of the 話本 has an errand of its own (owner 2026-12-29: 「每一回都有相關任務」)", () => {
  const bad = []; let n = 0;
  for (const s of C.sagas.list()) s.chapters.forEach((c, i) => { n++; if (!(c.quests ?? []).some((q) => C.quests.has(q))) bad.push(`${s.name} ${i + 1} ${c.title}`); });
  assert.deepEqual(bad, []); assert.ok(n >= 486);
});

test("one who comes to read a chapter is not set upon at the door, whoever his master is", () => {
  const met = (reads) => {
    const g = new Game("guest", CURRENT_GEN); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
    const p = g.players.get("p"), m = p.martial, b = g.npcs.get("baiyutang"); m.master = "zhanzhao"; m.exp = 50_000; if (reads) m.sagas = { sanxia: 29 };
    const said = [], emit = g.emit.bind(g); g.emit = (e) => { said.push(e.text ?? ""); return emit(e); };
    p.x = b.x; p.y = b.y; g.reactOne(b, C.npcs.get("baiyutang"), "enter", p, {});
    return said.some((x) => x.includes("小貓的徒弟"));
  };
  assert.equal(met(false), true); assert.equal(met(true), false);
});
