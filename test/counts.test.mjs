// The numbers of the public world (server/counts.js): counted by day and by step, and nobody can be told from them.
import test from "node:test";
import assert from "node:assert/strict";
import { Counts, ROWS_MAX, fromOf, stageOf } from "../server/counts.js";
const DAY = 86_400_000, T = Date.UTC(2026, 11, 23, 4), store = () => { const m = new Map(); return { m, get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); } }; };
const p = (done, exp = 0) => ({ character: { name: "阿甲" }, martial: { exp, quests: { done } } });
test("steps, days, comers-back and where from; saved without a name or an id", async () => {
  const st = store(), c = new Counts(st); await c.open();
  await c.see("g-aaaaaa", undefined, "itch", 0, T); await c.see("g-aaaaaa", p({}), "itch", 600, T); await c.see("g-bbbbbb", p({ q: 1 }), "site", 1200, T); await c.see("g-cccccc", undefined, "other", 10, T);
  await c.see("g-aaaaaa", p({ a: 1, b: 1, c: 1 }), "itch", 60, T + DAY); await c.save();
  const d = new Counts(st); await d.open(); const t = d.text(T + DAY);
  assert.match(t, /來過：3 個瀏覽器　官方網址 1・itch 1・其他 1/); assert.match(t, /開了角色：2（67%）/); assert.match(t, /做完第 1 個任務：2/); assert.match(t, /做完 3 個任務：1/); assert.match(t, /再來：1（33%）/); assert.match(t, /12-24\t1\t0\t0\t1\n12-23\t3\t3\t2\t0/);
  assert.ok(!/阿甲|g-|aaaa/.test(JSON.stringify([...st.m]) + t)); assert.equal(Object.keys(d.rows).length, 3);
  assert.equal(stageOf(p({ a: 11 })), 4); assert.equal(stageOf(p({}, 5000)), 5); assert.equal(fromOf("https://html-classic.itch.zone"), "itch"); assert.equal(fromOf("https://x.workers.dev"), "site"); assert.equal(fromOf(undefined), "other"); assert.equal(fromOf("https://itch.zone.evil.com"), "other");
  for (let i = 0; i < ROWS_MAX + 5; i++) d.rows[`x${i}`] = { a: 1, z: i, n: 1, s: 0, t: 0, f: "site" }; await d.save(); assert.equal(Object.keys(d.rows).length, ROWS_MAX);
});
