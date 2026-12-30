import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { WATCHES, WATCH_HOW } from "../dist/shared/data/watch.js";
import { PLAYS } from "../dist/shared/data/plays.js";
import { actKey } from "../dist/shared/rules/saga.js";

const where = (k) => { const s = C.sagas.get(k.split(":")[0]); return [s, s.chapters.findIndex((_, i) => actKey(s, i) === k)]; };
test("觀戰: every fight to watch belongs to a chapter, names nothing beforehand, and stands in English", () => {
  const en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t"))), has = (t) => assert.ok(en.get(t.replace(/\n/g, "\\n")), t); has(WATCH_HOW);
  for (const [k, w] of Object.entries(WATCHES)) {
    const [s, ch] = where(k); assert.ok(ch >= 0 && s.chapters[ch].act && PLAYS[k], k); const ids = new Set(w.folk.map((f) => f.id)); assert.ok(ids.has(w.foe)); assert.ok(w.turns.length >= 3 && w.turns.length <= 6);
    assert.ok(new Set(w.turns.map((t) => t.way)).size === 3, `${k}: all three ways`); for (const f of w.folk) has(f.name); has(w.learnt); has(w.end);
    for (const t of w.turns) { for (const x of [...t.against, ...t.blows.flatMap((b) => [b.on, b.from ?? w.foe]), t.down ?? w.foe, t.comes?.id ?? w.foe]) assert.ok(ids.has(x), x); assert.ok(!/剛才那招|快招|巧招|是剛|是快|是巧/.test(t.tell)); assert.ok(t.tell.length <= 110 && t.why.length <= 110, k); has(t.tell); has(t.why); if (t.comes) has(t.comes.line); }
  }
});
test("觀戰: paid once for each blow read rightly, and only where it happened", () => {
  const k = "sanguo:三英戰呂布", [s, ch] = where(k), w = WATCHES[k], g = new Game("watch"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿看", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, ways = w.turns.map((t) => t.way), say = (x) => g.apply({ type: "saga", player: "p", op: "watch", id: s.id, ch, text: x.join(",") }, 0);
  assert.ok(!say(ways).ok, "not from afar"); const a = g.world.places.findRoom(s.chapters[ch].room); p.x = a.x; p.y = a.y;
  assert.ok(!say(["gang"]).ok); assert.ok(!g.apply({ type: "saga", player: "p", op: "watch", id: s.id, ch: 0, text: "gang" }, 0).ok);
  const wrong = ways.map((x, i) => (i < 2 ? x : x === "gang" ? "kuai" : "gang")); let pot = m.pot; assert.ok(say(wrong).ok); assert.ok(m.pot > pot); assert.equal(m.watched[k], 2);
  pot = m.pot; say(wrong); assert.equal(m.pot, pot, "once"); say(ways); assert.ok(m.pot > pot && m.watched[k] === ways.length && m.insight >= 200); pot = m.pot; const ins = m.insight; say(ways); assert.deepEqual([m.pot, m.insight], [pot, ins]);
  assert.equal(Game.load(JSON.parse(JSON.stringify(g.save()))).players.get("p").martial.watched[k], ways.length);
});
