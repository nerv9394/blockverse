import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { VERSES } from "../dist/shared/data/verses.js";
import { booksNow, halves, movedOn, reordered } from "../dist/shared/rules/saga.js";
import { parse } from "../dist/shared/commands.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
test("walls that can be read: their rooms stand in the world, and every line has its English", () => {
  const g = new Game("hello", 59);
  for (const v of VERSES) { assert.ok(g.world.places.findRoom(v.room), v.room); for (const t of [v.title, v.by, v.note, ...v.lines]) assert.ok(LOCALE_EN.dict[t], t); }
});
test("a chapter is told in two halves that make it whole; the storyteller never gives away the end", () => {
  let two = 0, n = 0; for (const s of C.sagas.list()) for (const c of s.chapters) for (const [t, en] of [[c.text, false], [LOCALE_EN.dict[c.text] ?? c.text, true]]) { const [a, b] = halves(t, en); n++; assert.ok(b.length, c.title); assert.equal((a + b).replace(/\s/g, ""), t.replace(/\s/g, ""), c.title); if (a) { two++; assert.ok(a.length < t.length * 0.86, `${c.title}: ${a}`); } }
  assert.ok(two > n * 0.9, `${two} of ${n}`);
});

test("a wall is read by whoever thinks of looking: in Chinese or English words, once with a reward, and nothing is found where nothing is written", () => {
  const g = new Game("hello", 59); g.addPlayer("me", "阿牛"); g.apply({ type: "create", player: "me", name: "阿牛", race: "human", gender: "male", roll: 7 }); const p = g.players.get("me"), at = (k) => { const r = g.world.places.findRoom(k); p.x = r.x; p.y = r.y; };
  const wall = (x) => parse(x, "me", p).action?.op === "wall";
  for (const x of ["看牆", "看詩", "讀詩", "看牆上的字", "睇下牆上面嘅字", "看題詩", "look wall", "look at the wall", "read poem", "read the poem on the wall", "read what is written on the wall", "what does the wall say?", "i want to read the poem", "can i read the poem"]) assert.ok(wall(x), x);
  for (const x of ["看", "看字條", "read", "read 3", "look", "讀拳經十次", "看展昭"]) assert.ok(!wall(x), x);
  at("nw_gong"); const before = p.martial.pot ?? 0; const one = g.apply(parse("看牆", "me", p).action); assert.ok(one.ok, one.message); assert.deepEqual(p.martial.walls, ["nw_gong"]); const got = p.martial.pot ?? 0; assert.ok(got > before);
  g.apply(parse("read the poem", "me", p).action); assert.equal(p.martial.pot, got); assert.equal(p.martial.walls.length, 1);
  at("cg_market"); assert.ok(!g.apply(parse("看牆", "me", p).action).ok);
});
test("the books stand in the order of the originals, 封神 is joined chapter to chapter, and whoever was in the middle keeps what he read", () => {
  const f = C.sagas.get("fengshen"), i = (t) => f.chapters.findIndex((c) => c.title === t);
  for (const b of ["fengshen", "shuihu", "sanguo", "xiyou", "sanxia", "shuoyue", "suitang", "baishe", "jigong", "dongyou", "jinghua"]) for (const c of C.sagas.get(b).chapters) assert.ok(c.link && LOCALE_EN.dict[c.link], c.title);
  const row = ["子牙下山", "伯邑考進貢", "雷震子", "文王吐子", "文王訪賢", "比干剖心", "文王伐崇侯虎", "黃飛虎反五關", "申公豹", "趙公明", "陸壓的釘頭七箭書", "金臺拜將", "封神"]; for (let k = 1; k < row.length; k++) assert.ok(i(row[k - 1]) < i(row[k]), row[k]);
  for (const s of C.sagas.list()) if (s.was) { assert.deepEqual([...s.was].sort((a, b) => a - b), s.chapters.map((_, k) => k)); for (let n = 0; n <= s.was.length; n++) { const r = reordered(s, n), had = new Set(s.was.slice(0, n)); assert.ok(n === s.was.length ? r === n : !had.has(r)); for (let k = 0; k < r; k++) assert.ok(had.has(k)); } }
  const m = { sagas: { fengshen: 24 } }; booksNow(m); const n = m.sagas.fengshen; booksNow(m); assert.equal(m.sagas.fengshen, n); assert.equal(movedOn(f, 5, 59), 5);
});
