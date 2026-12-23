// Who knows whom (data/ties.ts, rules/ties.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { AKA, AT_WAR, CIRCLES, TIES } from "../dist/shared/data/ties.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { allOf, answerAbout, bondsOf, hearers, letFall, mentioned, relation, tiesFor } from "../dist/shared/rules/ties.js";
import { MOOD } from "../dist/shared/rules/minds.js";

C.locales.get("en").dict = LOCALE_EN.dict; // the client fetches it when chosen
const n = (name) => C.npcs.find((x) => x.name === name && !x.beast);
test("every tie joins two people who are there, once, with its English", () => {
  const seen = new Set();
  for (const t of TIES) { assert.ok(C.npcs.has(t.a) && C.npcs.has(t.b) && t.a !== t.b, `${t.a} ${t.b}`); const k = [t.a, t.b].sort().join("|"); assert.ok(!seen.has(k), k); seen.add(k); for (const l of [t.ab, t.ba]) { assert.ok(LOCALE_EN.dict[l], l); assert.ok([...l].length <= 90, l); } }
  for (const c of CIRCLES) { assert.ok(LOCALE_EN.dict[c.name], c.name); for (const id of c.who ?? []) assert.ok(C.npcs.has(id), id); assert.equal(new Set(c.who).size, c.who?.length ?? 0); } for (const w of AT_WAR) for (const id of w) assert.ok(CIRCLES.some((c) => c.id === id));
  for (const id of Object.keys(AKA)) assert.ok(C.npcs.has(id), id);
});
test("a person is known by any of his names, in a sentence too, in either language", () => {
  const h = n("華佗");
  for (const l of ["關羽", "你認識關羽嗎", "關公呢", "關雲長是什麼人", "do you know Guan Yu?"]) assert.equal(mentioned(h, l)?.name, "關羽", l);
  assert.equal(mentioned(n("曹操"), "夏侯惇怎麼樣")?.name, "夏侯惇"); assert.equal(mentioned(h, "今晚的明月真圓"), undefined); assert.equal(mentioned(h, "華佗"), undefined); assert.equal(mentioned(h, "哪裡買藥"), undefined);
  assert.match(answerAbout(h, "你認識關羽嗎"), /刮骨去毒/); assert.match(answerAbout(n("關羽"), "你認得華它嗎"), /華先生/); assert.match(answerAbout(n("關勝"), "關公是你什麼人"), /先祖/);
  assert.match(answerAbout(n("店小二"), "你認識關羽嗎"), /說書先生/); assert.equal(answerAbout(h, "關羽的刀多重", true), null); assert.match(tiesFor(h, "關羽的刀多重"), /朋友.*刮骨/s); assert.match(tiesFor(n("店小二"), "張飛呢"), /不要編造/);
});
test("asked in the game: his own line first, with or without an AI; after that it is talked over; nobody has to be asked", () => {
  for (const minds of [false, true]) {
    MOOD.chance = 0; const g = new Game("ties", 53); g.addPlayer("p", "x"); g.apply({ type: "create", player: "p", name: "阿甲", race: "human", gender: "male", roll: 5, total: true });
    const s = g.npcs.get("huatuo"), p = g.players.get("p"), ask = (topic) => { Object.assign(p, { x: s.x, y: s.y }); const r = g.apply({ type: "ask", player: "p", target: "華佗", topic }); return [r.message, ...(r.events ?? []).map((e) => e.text)].join("\n"); };
    if (minds) g.apply({ type: "minds", player: "p", on: true, day: 100 });
    assert.match(ask("你認識關羽嗎"), /刮骨去毒/); assert.equal(g.wonders.length, 0); assert.match(ask("五禽戲"), /五禽者/); assert.match(ask("你認識武松嗎"), /聽過/);
    if (minds) { MOOD.chance = 1; MOOD.once = false; ask("你認識關羽嗎"); assert.equal(g.wonders.length, 1, "told once, then talked over"); }
  }
  assert.match(letFall(n("華佗"), 0, []), /說起關羽來/); assert.match(letFall(n("華佗"), 0, [n("曹操").id]), /朝曹操/); assert.equal(letFall(n("店小二"), 0, []), null); assert.ok(bondsOf(n("宋江").id).length >= 5);
});
test("bonds have a kind and join many: circles, masters and lords, wars", () => {
  const as = (a, b) => relation(n(a).id, n(b).id)?.as;
  assert.equal(as("劉備", "關羽"), "sworn"); assert.equal(as("諸葛亮", "劉備"), "lord"); assert.equal(as("劉備", "諸葛亮"), "man"); assert.equal(as("哪吒", "太乙真人"), "master"); assert.equal(as("智化", "艾虎"), "pupil");
  assert.equal(as("韓彰", "徐慶"), "sworn"); assert.equal(as("朱貴", "時遷"), "friend"); assert.equal(as("趙雲", "夏侯惇"), "foe"); assert.equal(as("店小二", "關羽"), undefined); assert.equal(as("關羽", "曹操"), "odd", "a tie goes before the camps");
  assert.ok(allOf(n("宋江").id).length >= 7); assert.ok(allOf(n("朱貴").id).length < 13, "not all of 梁山");
  assert.match(answerAbout(n("韓彰"), "你認識徐慶嗎"), /五鼠/); assert.match(answerAbout(n("哪吒"), "你師父是誰"), /太乙真人/); assert.match(answerAbout(n("武松"), "你有什麼仇人"), /蔣門神/); assert.match(answerAbout(n("牛魔王"), "你兒子是誰"), /紅孩兒/); assert.equal(answerAbout(n("店小二"), "你師父是誰"), null);
  assert.match(tiesFor(n("劉備"), "關羽呢", 2), /關羽是他的結義兄弟.*刮骨|關羽是他的結義兄弟/s); assert.match(tiesFor(n("韓彰"), "徐慶呢", 2), /同屬五鼠/);
});
test("word gets round: a kindness and a killing reach those bound to him, his enemies the other way about, one step and no further", async () => {
  const { likes, remember, memoriesOf } = await import("../dist/shared/rules/kin.js"), g = new Game("ties", 53); g.addPlayer("p", "x"); g.apply({ type: "create", player: "p", name: "阿甲", race: "human", gender: "male", roll: 5, total: true });
  const p = g.players.get("p"), like = (x) => likes(g, n(x).id, "p"); g.events = [];
  remember(g, n("武大郎").id, p, "errand", "x"); assert.equal(like("武大郎"), 6); assert.equal(like("武松"), 3); assert.equal(like("宋江"), 0, "one step only"); assert.match(g.events.map((e) => e.text).join(), /武松聽說了，對你添了幾分好感/);
  remember(g, n("武大郎").id, p, "killed"); assert.equal(like("武松"), -17); assert.equal(memoriesOf(g, n("武松").id, "p").length, 2);
  remember(g, n("蔣門神").id, p, "killed"); assert.ok(like("武松") > -17, "his enemy fell"); assert.ok(like("施恩") === 0 || like("施恩") > 0);
  for (let i = 0; i < 30; i++) remember(g, n("劉備").id, p, "errand", `q${i}`); assert.equal(like("關羽"), 30); assert.equal(like("張飛"), 30); assert.ok(like("曹操") < 0);
  for (let i = 0; i < 9; i++) remember(g, n("劉備").id, p, "killed"); assert.equal(like("關羽"), -60); assert.ok(hearers(n("劉備").id).length <= 10);
  const back = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.equal(likes(back, n("關羽").id, "p"), -60);
});
test("liking counts: a friend's price, a grudge's price, and no lessons for one who struck him down until amends are made", async () => {
  const { likes, priceTo, spurned } = await import("../dist/shared/rules/kin.js"), g = new Game("ties", 53); g.addPlayer("p", "x"); g.apply({ type: "create", player: "p", name: "阿甲", race: "human", gender: "male", roll: 5, total: true });
  const p = g.players.get("p"), shop = C.npcs.find((x) => x.sells?.length && !x.currency && g.npcs.has(x.id) && !x.arena), it = shop.sells.map((i) => C.items.get(i)).find((i) => i.price >= 10), s = g.npcs.get(shop.id);
  const buy = () => { Object.assign(p, { x: s.x, y: s.y }); p.martial.money = 100_000; const r = g.apply({ type: "buy", player: "p", item: it.id }); assert.ok(r.ok, r.message); return 100_000 - p.martial.money; };
  assert.equal(buy(), it.price); g.lives[shop.id] = { mem: [], likes: { p: 20 } }; assert.equal(buy(), Math.ceil(it.price * 0.9)); g.lives[shop.id].likes.p = -20; assert.equal(buy(), Math.ceil(it.price * 1.2)); assert.equal(priceTo(g, "nobody", "p", 7), 7);
  const w = g.npcs.get("wangjiaotou") ?? g.npcs.get(C.npcs.find((x) => x.name === "王教頭").id), learn = () => { Object.assign(p, { x: w.x, y: w.y }); p.martial.pot = 100; p.martial.jing.cur = p.martial.jing.max; return g.apply({ type: "learn", player: "p", target: "王教頭", skill: "unarmed" }); };
  assert.ok(learn().ok); g.lives[w.id] = { mem: [], likes: { p: -40 } }; assert.ok(spurned(g, w.id, "p")); assert.match(learn().message, /賠不是/);
  p.inventory.mantou = 3; g.apply({ type: "give", player: "p", target: "王教頭", item: "mantou", count: 1 }); assert.ok(likes(g, w.id, "p") > -40); assert.ok(learn().ok);
});
test("a name is eight characters or sixteen letters", async () => {
  const { checkName, nameCut } = await import("../dist/shared/character.js");
  for (const ok of ["Alexander", "Maximilianus", "歐陽春風得意時也", "阿Alex"]) assert.equal(checkName(ok), null, ok); for (const no of ["歐陽春風得意時也哉", "Abcdefghijklmnopq"]) assert.match(checkName(no), /16/); assert.equal(nameCut("歐陽春風得意時也", 15), "歐陽春風得意時");
});
test("every people: gifts that come to nothing in sum, a turn for something real, words in both languages", async () => {
  const { traitPerk, describeCharacter } = await import("../dist/shared/character.js"), learn = (race, skill) => traitPerk({ race }, skill, (id) => C.skills.get(id)?.basic?.[0], (id) => !!C.skills.get(id)?.art);
  assert.ok(C.races.size >= 10);
  for (const r of C.races.list()) {
    assert.equal(Object.values(r.bonus).reduce((a, b) => a + b, 0), 0, r.id); assert.ok(Object.values(r.bonus).every((v) => Math.abs(v) <= 3)); assert.ok(r.perk && r.perk.pct <= 8, r.id); for (const k of r.perk.skills ?? []) assert.ok(C.skills.has(k), k);
    for (const x of [r.name, r.hint, r.look].filter(Boolean)) assert.ok(LOCALE_EN.dict[x], x);
    const g = new Game("race", 53); g.addPlayer("p", "x"); assert.ok(g.apply({ type: "create", player: "p", name: "阿甲", race: r.id, gender: "male", roll: 5, total: true }).ok); if (r.look) assert.ok(describeCharacter(g.players.get("p").character).includes(r.look));
  }
  assert.equal(learn("yumin", "dodge"), 8); assert.equal(learn("yumin", "yanzifei"), 8, "the arts that stand on it too"); assert.equal(learn("yumin", "sword"), 0); assert.equal(learn("human", "parry"), 8); assert.equal(learn("human", "sword"), 0);
});
