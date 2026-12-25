import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { setLocale } from "../dist/shared/i18n.js";
import { Game } from "../dist/shared/game.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";

const start = (seed) => { const g = new Game(seed, CURRENT_GEN); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "Ann", race: "human", gender: "female", roll: 5, total: true }, 0); return g; };

test("a reader can walk (or take a boat) to every chapter without doing any errand", () => {
  const g = start("hello"), w = g.world, open = (x, y) => !!C.tiles.get(w.get(x, y))?.walkable;
  const seen = new Set(), rooms = new Set(), todo = [], near = (v) => Math.abs(v) < 900;
  const add = (x, y) => { const k = (x + 200000) * 1000000 + y + 200000; if (seen.has(k)) return; seen.add(k); const r = w.placeAt(x, y)?.room; if (r) rooms.add(r); todo.push([x, y]); };
  const has = (x, y) => seen.has((x + 200000) * 1000000 + y + 200000);
  const o = w.places.spawnSpot(); add(o.x, o.y);
  const boats = [...g.npcs.values()].filter((n) => C.npcs.get(n.id)?.ferry);
  for (let more = true; more;) {
    more = false;
    while (todo.length) {
      const [x, y] = todo.pop();
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const nx = x + dx, ny = y + dy;
        if (ny < 50000 && !(near(nx) && near(ny))) continue;
        if (has(nx, ny) || !open(nx, ny)) continue;
        const to = w.placeAt(nx, ny)?.to, d = to && w.places.doorTarget(to);
        if (d) add(d.x, d.y); else add(nx, ny);
      }
    }
    for (const b of boats) { const to = w.places.findRoom(C.npcs.get(b.id).ferry.to); if (to && has(b.x, b.y) && !has(to.x, to.y)) { add(to.x, to.y); more = true; } }
  }
  const lost = C.sagas.list().flatMap((s) => s.chapters.filter((c) => !rooms.has(c.room)).map((c) => `${s.name}・${c.title} ${c.room}`));
  assert.deepEqual(lost, []);
});

test("every errand behind a word can be begun in English, on an English copy and in a Chinese room", () => {
  const en = C.locales.get("en"), was = en.dict; en.dict = LOCALE_EN.dict;
  const written = C.quests.list().filter((q) => q.askTopic).map((q) => ({ id: q.id, giver: q.giver, zh: q.askTopic, key: Object.keys(C.npcs.get(q.giver).ask).find((k) => k.replace(/^~/, "") === q.askTopic) }));
  const says = (key) => (LOCALE_EN.dict[key] ?? LOCALE_EN.dict["~" + key])?.replace(/^~/, "").split("|") ?? [];
  const bad = [];
  const round = (where) => {
    for (const w of written) {
      const q = C.quests.get(w.id), g = game, n = C.npcs.get(w.giver);
      for (const word of [...says(w.zh), ...says(w.key ?? w.zh), ...w.zh.split("|")]) {
        g.players.get("p").martial.quests = { done: {}, list: [] };
        // only the word is tried here: what the errand asks for first is met
        const open = g.questOpen, exp = g.players.get("p").martial; g.questOpen = (_p, x) => x.id === w.id; exp.exp = 9_000_000;
        const r = g.topicQuest(g.players.get("p"), n, word); g.questOpen = open;
        if (!r || !g.players.get("p").martial.quests.list.some((x) => x.id === w.id)) bad.push(`${where} ${w.id}: ${word}`);
      }
      if (!says(w.zh).length) bad.push(`${w.id}: no English for ${w.zh}`);
      void q;
    }
  };
  const game = start("words");
  try { round("zh"); setLocale("en"); round("en"); assert.deepEqual(bad, []); } finally { setLocale("zh-Hant"); en.dict = was; }
});

test("guards leave a reader be at the story's own place, and nobody else", () => {
  const g = start("hello"), p = g.players.get("p"), guard = [...g.npcs.values()].find((n) => n.id === "panghujia");
  const ch = C.sagas.get("sanxia").chapters.findIndex((c) => c.room === "cz2_yard");
  const stand = (sagas) => { p.martial.sagas = sagas; delete p.martial.fight; delete guard.m?.fight; for (let i = 0; i < 6; i++) { p.x = guard.x; p.y = guard.y; g.apply({ type: "tick", player: "p" }, 0); if (p.martial.fight) return true; } return false; };
  assert.equal(stand({ sanxia: ch }), false, "come to read the next chapter");
  assert.equal(stand({ sanxia: ch + 1 }), false, "just read it");
  assert.equal(stand({ sanxia: 0 }), true, "far from it in the book");
  p.martial.qi.cur = p.martial.qi.max; delete p.martial.faint;
  assert.equal(stand(undefined), true, "no reader");
});

test("episodes written later: a reader in the middle of a book keeps his place", async () => {
  const { movedOn } = await import("../dist/shared/rules/saga.js");
  for (const s of C.sagas.list()) {
    const old = s.chapters.filter((c) => !c.since), titles = new Set(s.chapters.map((c) => c.title));
    assert.equal(titles.size, s.chapters.length, `${s.name}: a title twice`);
    assert.equal(movedOn(s, 0, 57), 0);
    for (const n of [1, 10, old.length]) assert.equal(s.chapters[movedOn(s, n, 57) - 1], old[n - 1], `${s.name} ${n}`);
  }
});
