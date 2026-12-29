// 拜師學藝 (rules/school.ts): whoever is good at something takes disciples; several masters at once, 出師, and taking leave.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { MANNERS, OWN_WORDS } from "../dist/shared/data/schools.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { RANKS } from "../dist/shared/martial.js";
import { doneAt, isPupil, mainArts, ofFamily, placesFor, placesTaken, refusal, takesPupils, teachersOf, trialOf, tried, wantsExp } from "../dist/shared/rules/school.js";
import { masters } from "../dist/shared/advice.js";
import { clockAt } from "../dist/shared/time.js";

const begin = (exp = 0) => { const g = new Game("school"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿徒", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"), m = p.martial; m.exp = exp; for (const k of Object.keys(p.character.attrs)) p.character.attrs[k] = 25;
  return { g, p, m, act: (a) => g.apply({ player: "p", ...a }, 0), at: (id) => { const n = g.npcs.get(id), d = C.npcs.get(id); if (d.night !== undefined) while (clockAt(g.time).night !== d.night) g.time++; p.x = n.x; p.y = n.y; return d; } }; };

test("nearly all who fight or have a craft take disciples, each on terms one can meet", () => {
  const all = C.npcs.filter(takesPupils); assert.ok(all.length > 290, String(all.length)); for (const id of ["zhangfei", "zhaoyun", "wusong", "zhanzhao", "zhangtiejiang", "huatuo"]) if (C.npcs.get(id)) assert.ok(takesPupils(C.npcs.get(id)), id);
  for (const id of ["yuanshi", "tianzi", "rulai", "xiaoer", "yegou"]) if (C.npcs.get(id)) assert.ok(!takesPupils(C.npcs.get(id)), id);
  const { g, p, m, act, at } = begin(); let no = 0; for (const n of all) {
    if (n.master || !g.npcs.has(n.id)) continue; delete m.master; delete m.tutors; delete m.grads; const want = wantsExp(n); assert.ok(want >= 0 && want <= 50_000); m.virtue = 0; at(n.id); g.lives = g.lives ?? {};
    if (want) { m.exp = want - 1; const r = act({ type: "apprentice", target: n.name }); assert.ok(!r.ok, n.name); assert.ok(!/\{\d\}/.test(r.message)); no++; } m.exp = want; const r = act({ type: "apprentice", target: n.name }); assert.ok(r.ok, `${n.name}: ${r.message}`); assert.ok(!/\{\d\}/.test(r.message), r.message); assert.ok(isPupil(m, n.id));
    // and there is something to learn there
    m.pot = 100; m.jing.cur = m.jing.max; const art = Object.keys(n.skills).find((s) => !C.skills.get(s)?.requires && !C.skills.get(s)?.cultivator); if (art) { delete m.skills[art]; const l = act({ type: "learn", target: n.name, skill: art, times: 1 }); assert.ok(l.ok, `${n.name} ${art}: ${l.message}`); }
  } assert.ok(no > 200);
});
test("more masters with every rank; 出師 frees a place and he teaches on; one may take leave", () => {
  const { g, m, act, at } = begin(500); assert.equal(placesFor(m), 1); at("butou"); m.exp = 5000; assert.equal(placesFor(m), 2); m.exp = 500;
  at("ouyangchun"); assert.ok(act({ type: "apprentice", target: "歐陽春" }).ok); at("lufang"); const full = act({ type: "apprentice", target: "盧方" }); assert.ok(!full.ok && /貪多/.test(full.message));
  m.exp = 1000; assert.ok(act({ type: "apprentice", target: "盧方" }).ok); assert.equal(m.master, "ouyangchun"); assert.deepEqual(m.tutors, ["lufang"]); assert.ok(ofFamily(m, "陷空島") && ofFamily(m, "北俠門下")); assert.equal(placesTaken(m), 2);
  m.exp = 400_000; const lu = C.npcs.get("lufang"); for (const a of mainArts(lu)) m.skills[a] = { lv: doneAt(lu, a), pts: 0 }; m.pot = 500; m.jing.cur = m.jing.max; const r = act({ type: "learn", target: "盧方", skill: "unarmed", times: 1 }); assert.ok(r.ok && /出師/.test(r.message), r.message); assert.deepEqual(m.grads, ["lufang"]); assert.equal(placesTaken(m), 1);
  m.jing.cur = m.jing.max; const again = act({ type: "learn", target: "盧方", skill: "unarmed", times: 1 }); assert.ok(again.ok && !/出師/.test(again.message)); assert.ok(!act({ type: "farewell", target: "盧方" }).ok);
  const pot = m.pot; assert.ok(act({ type: "farewell", target: "歐陽春" }).ok); assert.ok(m.pot < pot); assert.ok(!m.master); assert.deepEqual(teachersOf(m), ["lufang"]); assert.ok(!act({ type: "farewell", target: "歐陽春" }).ok);
  at("ouyangchun"); assert.ok(!act({ type: "learn", target: "歐陽春", skill: "blade", times: 1 }).ok); assert.ok(act({ type: "apprentice", target: "歐陽春" }).ok, "and may be asked again");
  const back = Game.load(JSON.parse(JSON.stringify(g.save()))).players.get("p").martial; assert.deepEqual(teachersOf(back), teachersOf(m)); assert.equal(RANKS.length, 5);
});
test("one's own school is one with a story; one 仙家 never for another", () => {
  const { g, p, m, act, at } = begin(50_000); at("butou"); assert.ok(act({ type: "apprentice", target: "捕頭" }).ok); assert.equal(m.master, "butou"); at("zhanzhao"); assert.ok(act({ type: "apprentice", target: "展昭" }).ok); assert.equal(m.master, "zhanzhao"); assert.deepEqual(m.tutors, ["butou"]);
  m.cultivator = true; m.quests = { list: [], done: { "kl-qiujian": 1, "ja-tingjiang": 1 } }; at("taiyi"); assert.ok(act({ type: "apprentice", target: "太乙真人" }).ok); assert.equal(m.master, "taiyi"); assert.ok(!isPupil(m, "zhanzhao")); assert.ok(isPupil(m, "butou"));
  assert.match(refusal(g, p, C.npcs.get("duobao")), /見異思遷/); assert.ok(teachersOf(undefined).length === 0); m.tutors = ["nobody-at-all"]; assert.deepEqual(teachersOf(m), ["taiyi"]);
});
test("advice names only those who would have one, and every line has its English", () => {
  const { g, p, m } = begin(3000); m.virtue = 0; const l = masters(g, p); assert.ok(l.length > 5); for (const { n } of l.slice(0, 40)) assert.equal(refusal(g, p, n), undefined);
  const d = LOCALE_EN.dict; for (const x of Object.values(MANNERS)) for (const s of [...x.accept, ...x.few, ...(x.virtue ? [x.virtue.refuse] : [])]) assert.ok(d[s], s); for (const [id, x] of Object.entries(OWN_WORDS)) { assert.ok(takesPupils(C.npcs.get(id)), id); assert.ok(d[x.accept], x.accept); if (x.few) { assert.ok(d[x.few], x.few); assert.ok(wantsExp(C.npcs.get(id)) > 0); } }
});
test("ten try those who come: a fifth of the 經驗 is enough for one who has done the errand", () => {
  const { g, p, m, act, at } = begin(); let n = 0; for (const [id, x] of Object.entries(OWN_WORDS)) { if (!x.trial) continue; n++; const d = C.npcs.get(id), q = C.quests.get(x.trial); assert.ok(q, x.trial); assert.equal(q.giver, id); assert.equal(trialOf(d), q.id);
    const full = wantsExp(d); delete m.master; delete m.tutors; m.virtue = 0; m.quests = { list: [], done: {} }; m.exp = Math.round(full / 5 / 100) * 100; assert.ok((q.minExp ?? 0) <= m.exp, `${id}: ${q.minExp} ${m.exp}`); at(id);
    const no = act({ type: "apprentice", target: d.name }); assert.ok(!no.ok && no.message.includes(q.name), no.message); m.quests.done[q.id] = 1; assert.ok(tried(m, d)); assert.ok(wantsExp(d, m) <= m.exp && wantsExp(d) === full); const yes = act({ type: "apprentice", target: d.name }); assert.ok(yes.ok, yes.message); assert.equal(refusal(g, p, d), tr2(d)); }
  assert.equal(n, 10);
});
const tr2 = (d) => `你已經是${d.name}的徒弟了。`;
