import test from "node:test";
import assert from "node:assert/strict";
import { C, checkContent } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { LAST_ALL, LAST_ALL_LOST, LAST_ASKS, LAST_LOST, LAST_LOST_SEEN, LAST_OPENS, PILGRIMS } from "../dist/shared/data/laststep.js";
import { ALL_LIVES } from "../dist/shared/data/lives.js";
import { growPools } from "../dist/shared/martial.js";

const Q = "meng-zai", q = C.quests.get(Q), asked = q.goal.tale.stages[1];
function hero(name = "阿悟", id = "p", g = new Game("last")) {
  g.addPlayer(id, id); g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get(id), m = p.martial;
  m.exp = 6_000_000; for (const k of ["unarmed", "dodge", "parry", "force"]) m.skills[k] = { lv: 380, pts: 0 }; growPools(m); m.qi.max = m.qi.eff = m.qi.cur = 60_000; m.quests = { list: [{ id: Q, progress: 0, stage: 1 }], done: {} };
  const at = g.world.places.findRoom("yt2_path"); p.x = at.x; p.y = at.y; const act = (a) => g.apply({ player: id, ...a }, 0); return { g, p, act, tick: () => act({ type: "tick" }) };
}
const fightOut = (h, f) => { const seen = []; for (let i = 0; i < 400 && h.p.martial.trial; i++) { f?.(i); for (const e of h.tick().events ?? []) if (e.to === h.p.id) seen.push(e.text); } return seen; };

test("最後一步: the old man asks, one answers in his words or one's own, and the four come in one after another", () => {
  assert.deepEqual(checkContent(), []); assert.match(asked.text, /悟空悟了，你卻沒有/); assert.ok(asked.choices.every((c) => c.last && c.open)); assert.equal(asked.choices.filter((c) => c.own).length, 1);
  const h = hero(), m = () => h.p.martial, own = asked.choices.findIndex((c) => c.own);
  assert.ok(!h.act({ type: "choose", id: Q, n: own }).ok, "nothing said yet"); assert.ok(!h.act({ type: "last", op: "say", text: "  " }).ok); assert.ok(h.act({ type: "last", op: "say", text: "我悟了\u202e：" + "看人".repeat(60) }).ok); assert.ok(m().wu.length <= 60 && !m().wu.includes("\u202e"));
  m().lives = ALL_LIVES.slice(0, 41).map(([k, n]) => `${k}/${n}`); const r = h.act({ type: "choose", id: Q, n: own }); assert.ok(r.ok); assert.ok(r.events.some((e) => e.text.includes(m().wu)));
  const seen = fightOut(h), at = PILGRIMS.map((x) => seen.findIndex((t) => t === x.joins)); assert.ok(at[1] >= 0 && at[1] < at[2] && at[2] < at[3], "one after another"); assert.ok(seen.some((t) => t.includes("說過的話")));
  assert.equal(m().last, "open"); assert.equal(m().quests.done[Q], 1); assert.ok(!m().quests.list?.some((x) => x.id === Q)); assert.ok(h.p.inventory.buhuaxue);
  for (const x of PILGRIMS) assert.ok(!h.g.npcs.get(x.id).m?.fight);
});
test("最後一步: he who loses or leaves loses nothing and may come again; nobody stands in his way for ever", () => {
  for (const how of ["weak", "halt", "walk"]) {
    const h = hero(), m = h.p.martial, exp = m.exp; if (how === "weak") { m.qi.max = m.qi.eff = m.qi.cur = 30; }
    assert.ok(h.act({ type: "choose", id: Q, n: 0 }).ok); const two = hero("乙", "q", h.g); assert.ok(!two.act({ type: "choose", id: Q, n: 0 }).ok, "one at a time");
    if (how === "halt") h.act({ type: "halt" }); else if (how === "walk") { h.p.y += 30; h.tick(); } else fightOut(h);
    assert.ok(!m.trial && !m.last); assert.ok(m.exp >= exp); assert.equal(m.quests.list[0].stage, 1); assert.ok(two.act({ type: "choose", id: Q, n: 0 }).ok);
  }
});
test("最後一步: 否 leads home and may be asked again; 是 wants the name, and leaves nobody who remembers", () => {
  assert.equal(LAST_ASKS.length, 3); const h = hero(), { g, p, act } = h; assert.ok(!act({ type: "last", op: "yes", confirm: "阿悟" }).ok, "not before the four"); assert.ok(p.character);
  p.martial.last = "open"; assert.ok(act({ type: "last", op: "no" }).ok); const home = g.world.places.findRoom("square"); assert.deepEqual([p.x, p.y], [home.x, home.y]); assert.equal(p.martial.last, "back");
  assert.ok(!act({ type: "last", op: "yes", confirm: "阿悟" }).ok); assert.ok(!act({ type: "last", op: "again" }).ok, "only at the old man's side");
  const old = g.npcs.get(q.giver); p.x = old.x; p.y = old.y; assert.ok(act({ type: "last", op: "again" }).ok);
  g.lives.xiaoer = { mem: [{ who: "p", name: "阿悟", deed: "gift", n: 1, at: 0 }, { who: "other", name: "乙", deed: "gift", n: 1, at: 0 }], likes: { p: 20, other: 5 } };
  assert.ok(!act({ type: "last", op: "yes", confirm: "別人" }).ok); assert.ok(p.character); assert.ok(act({ type: "last", op: "yes", confirm: "阿悟" }).ok);
  assert.ok(!p.character && !p.martial); assert.deepEqual(p.inventory, {}); assert.deepEqual(g.lives.xiaoer.mem.map((x) => x.who), ["other"]); assert.ok(!("p" in g.lives.xiaoer.likes));
  const again = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.ok(!again.players.get("p").character); assert.ok(act({ type: "create", name: "新人", race: "human", gender: "female", roll: 5, total: true }).ok);
});

test("最後一步: with 40 asked or fewer the four come all at once, and nobody however strong can win; with 41 they come one by one", () => {
  for (const n of [0, 40, 41]) {
    const h = hero(), m = h.p.martial; m.qi.max = m.qi.eff = m.qi.cur = 9_000_000; m.lives = ALL_LIVES.slice(0, n).map(([k, i]) => `${k}/${i}`);
    const r = h.act({ type: "choose", id: Q, n: 0 }), all = r.events.some((e) => e.text === LAST_ALL); assert.equal(all, n <= 40); assert.equal(m.trial.joined, n <= 40 ? 3 : 1);
    const seen = fightOut(h); assert.ok(!m.trial); assert.equal(m.last, n <= 40 ? undefined : "open", String(n));
    if (n <= 40) { assert.ok(seen.some((t) => t.includes("要多過 40 個") && t.includes(`你問過 ${n} 個`))); assert.equal(m.quests.list[0].stage, 1); for (const x of PILGRIMS) assert.ok(!h.g.npcs.get(x.id).m?.fight); }
  }
});

test("白衣老人 is 唐三藏, and that is told only when the fourth comes in", () => {
  assert.ok(PILGRIMS[3].joins.includes("白衣老人") && PILGRIMS[3].joins.includes("唐三藏"));
  const before = [JSON.stringify(q), JSON.stringify(C.npcs.get(q.giver)), LAST_OPENS, LAST_ALL, LAST_ALL_LOST, LAST_LOST, ...PILGRIMS.slice(0, 3).map((x) => x.joins + x.yields), ...C.main.list().map((s) => s.say)].join("\n");
  assert.ok(!/唐三藏|唐僧|玄奘|袈裟|錫杖/.test(before));
  const h = hero(), m = h.p.martial; m.lives = ALL_LIVES.map(([k, i]) => `${k}/${i}`); h.act({ type: "choose", id: Q, n: 0 }); for (let i = 0; i < 400 && m.trial && m.trial.joined < 4; i++) h.tick();
  assert.equal(m.trial.joined, 4); const qi = m.qi.cur; for (let i = 0; i < 20; i++) h.tick(); assert.ok(!m.fight && m.qi.cur >= qi, "nobody strikes while he speaks");
  assert.ok(!h.act({ type: "exert", what: "heal" }).ok); assert.ok(!h.act({ type: "choose", id: Q, n: 0 }).ok); assert.ok(h.act({ type: "last", op: "on" }).ok); assert.ok(m.fight); assert.ok(!h.act({ type: "last", op: "on" }).ok); m.qi.cur = 1; assert.ok(h.tick().events.some((e) => e.text === LAST_LOST_SEEN), "he puts the white robe back on");
});
