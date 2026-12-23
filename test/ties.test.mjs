// Who knows whom (data/ties.ts, rules/ties.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { AKA, TIES } from "../dist/shared/data/ties.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { answerAbout, bondsOf, letFall, mentioned, tiesFor } from "../dist/shared/rules/ties.js";
import { MOOD } from "../dist/shared/rules/minds.js";

C.locales.get("en").dict = LOCALE_EN.dict; // the client fetches it when chosen
const n = (name) => C.npcs.find((x) => x.name === name && !x.beast);
test("every tie joins two people who are there, once, with its English", () => {
  const seen = new Set();
  for (const t of TIES) { assert.ok(C.npcs.has(t.a) && C.npcs.has(t.b) && t.a !== t.b, `${t.a} ${t.b}`); const k = [t.a, t.b].sort().join("|"); assert.ok(!seen.has(k), k); seen.add(k); for (const l of [t.ab, t.ba]) { assert.ok(LOCALE_EN.dict[l], l); assert.ok([...l].length <= 90, l); } }
  for (const id of Object.keys(AKA)) assert.ok(C.npcs.has(id), id);
});
test("a person is known by any of his names, in a sentence too, in either language", () => {
  const h = n("華佗");
  for (const l of ["關羽", "你認識關羽嗎", "關公呢", "關雲長是什麼人", "do you know Guan Yu?"]) assert.equal(mentioned(h, l)?.name, "關羽", l);
  assert.equal(mentioned(n("曹操"), "夏侯惇怎麼樣")?.name, "夏侯惇"); assert.equal(mentioned(h, "今晚的明月真圓"), undefined); assert.equal(mentioned(h, "華佗"), undefined); assert.equal(mentioned(h, "哪裡買藥"), undefined);
  assert.match(answerAbout(h, "你認識關羽嗎"), /刮骨去毒/); assert.match(answerAbout(n("關羽"), "你認得華它嗎"), /華先生/); assert.match(answerAbout(n("關勝"), "關公是你什麼人"), /先祖/);
  assert.match(answerAbout(n("店小二"), "你認識關羽嗎"), /說書先生/); assert.equal(answerAbout(h, "關羽的刀多重", true), null); assert.match(tiesFor(h, "關羽的刀多重"), /舊識.*刮骨/s); assert.match(tiesFor(n("店小二"), "張飛呢"), /不要編造/);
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
