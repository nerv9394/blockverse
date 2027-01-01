import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { RANK_LINES, REALM_LINES } from "../dist/shared/data/longlife.js";
import { RANKS } from "../dist/shared/martial.js";
import { taleChoices, taleRooms } from "../dist/shared/rules/tale.js";
import { clockAt } from "../dist/shared/time.js";

function hero(exp) {
  const g = new Game("longlife", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.exp = exp;
  return { g, p, m, act: (a) => g.apply({ player: "p", ...a }, 0) };
}
const LINE = ["cs-yikouqi", "cs-zaisannian", "cs-mojing", "cs-shijie", "cs-guifan", "cs-zhangcheng"];
/** Lives through one chapter; `last` chooses among the ways to end it. */
function live(h, id, last) {
  const { g, p, m, act } = h, q = C.quests.get(id), giver = g.npcs.get(q.giver);
  p.x = giver.x; p.y = giver.y;
  const r = act({ type: "ask", target: C.npcs.get(q.giver).name, topic: q.askTopic.split("|")[0] }); assert.match(r.message, /接了任務/, `${id}: ${r.message}`);
  const on = () => m.quests.list.find((x) => x.id === id);
  for (let i = 0; i < 40 && !on().progress; i++) {
    const st = q.goal.tale.stages[on().stage ?? 0], stand = (room) => { const s = g.world.places.findOpenRoom(room, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable); p.x = s.x; p.y = s.y; };
    if (st.night) while (!clockAt(g.time).night) g.time++;
    if (st.walk !== undefined) { on().walked = st.walk; const c = taleChoices(g, p).filter((x) => x.quest === id).find((x) => x.c.to !== undefined); assert.ok(act({ type: "choose", id, n: c.n }).ok); continue; } // (on the road)
    // (every place of the stage is gone to for what there is to find out; where one may fight or not, one does not)
    let pick; for (const room of new Set([...st.choices.map((c) => c.room), st.room])) { stand(room ?? st.room); pick = taleChoices(g, p).find((x) => x.quest === id && x.c.clue); if (pick) break; }
    if (!pick) for (const room of new Set([st.room, ...st.choices.map((c) => c.room ?? st.room)])) { stand(room); const can = taleChoices(g, p).filter((x) => x.quest === id && !x.c.fight); pick = can.find((x) => typeof x.c.to === "string" && last(x.c)) ?? can.find((x) => typeof x.c.to === "number") ?? can[0]; if (pick) break; }
    assert.ok(act({ type: "choose", id, n: pick.n }).ok);
  }
  p.x = giver.x; p.y = giver.y; const e = act({ type: "report", target: C.npcs.get(q.giver).name }); assert.ok(e.ok, e.message);
  return e;
}
test("《長生問》: six chapters in a row, each opened by the one before, and the last remembers the first answer", () => {
  for (const [end, word] of [["qiang", "欺負"], ["hu", "護著"], ["wan", "喜歡"]]) {
    const h = hero(600_000);
    LINE.forEach((id, i) => {
      if (i) assert.equal(C.quests.get(id).needs, LINE[i - 1]);
      if (id === "cs-zhangcheng") {
        const seen = [];
        live(h, id, (c) => { if (c.ended) seen.push(c.do); return c.to === "=chu"; });
        assert.deepEqual(seen.map((x) => x.includes(word)), [true], "only the answer once given");
      } else live(h, id, (c) => (i ? true : c.to === "=" + end));
    });
    assert.equal(h.m.quests.ends["cs-yikouqi"], end); assert.equal(h.p.inventory.hongsheng, 1);
    assert.ok(Game.load(JSON.parse(JSON.stringify(h.g.save()))).players.get("p").martial.quests.ends["cs-zhangcheng"]);
  }
});
test("《長生錄》: every story named exists, and living through one leaves its line, once", () => {
  const all = C.longlife.list().flatMap((v) => v.notes.map((n) => n.quest)); assert.equal(new Set(all).size, all.length);
  for (const id of LINE) assert.ok(all.includes(id), id);
  const h = hero(100), e = live(h, "cs-yikouqi", () => true);
  assert.ok(e.events.some((x) => x.to === "p" && x.text.includes("《長生錄》")));
});
test("on rising a rank one is told what one notices, once; nothing is told to those who had risen before", () => {
  assert.equal(RANK_LINES.length, RANKS.length); for (const id of Object.keys(REALM_LINES)) assert.ok(C.realms.has(id), id);
  const { m, act } = hero(100), tick = () => (act({ type: "tick" }).events ?? []).filter((e) => e.scene).map((e) => e.text).join("");
  tick(); m.exp = RANKS[1][0]; assert.ok(tick().includes("水缸")); assert.equal(tick(), ""); m.exp = 0; tick(); m.exp = RANKS[1][0]; assert.equal(tick(), "");
  const old = hero(400_000); assert.ok(!(old.act({ type: "tick" }).events ?? []).some((e) => e.text.includes("膝蓋")));
});

test("靜修: a night away heals and deepens 內力 up to what one's 內功 holds, and gives no 經驗 or 潛能", () => {
  const { m, act } = hero(20_000); m.skills.force = { lv: 40, pts: 0 }; m.maxNeili = 100; m.neili = 0; m.qi.cur = 1; m.insight = 500;
  const exp = m.exp, pot = m.pot;
  assert.equal(act({ type: "away", n: 5 }).ok, false, "too short");
  assert.ok(act({ type: "away", n: 60 }).ok); assert.equal(m.maxNeili, 120); assert.equal(m.neili, 120); assert.equal(m.qi.cur, m.qi.max);
  act({ type: "away", n: 99_999 }); assert.equal(m.maxNeili, 280, "eight hours at most");
  for (let i = 0; i < 5; i++) act({ type: "away", n: 480 }); assert.equal(m.maxNeili, 400, "never past the vessel");
  m.maxNeili = 450; act({ type: "away", n: 480 }); assert.equal(m.maxNeili, 450, "nor is what one has taken away");
  assert.deepEqual([m.exp, m.pot, m.insight], [exp, pot, 500]);
  m.fight = { target: "yegou", kill: true }; assert.equal(act({ type: "away", n: 60 }).ok, false);
});

test("between the chapters: the thread says where next, at the right time and once; the stories between need not be done and remember what one chose", async () => {
  const { threadNext } = await import("../dist/shared/rules/longlife.js");
  const h = hero(100);
  assert.deepEqual(threadNext(h.p).map((x) => x.id), ["cs-yikouqi"]);
  live(h, "cs-yikouqi", () => true);
  assert.deepEqual(threadNext(h.p).map((x) => [x.id, x.ready]), [["cs-zaisannian", false]]);
  const reminded = () => { const out = []; for (let i = 0; i < 6; i++) out.push(...(h.act({ type: "tick", n: 1 }).events ?? []).map((e) => e.text).filter((t) => t.includes("半首曲子。"))); return out; };
  assert.equal(reminded().length, 0, "too early");
  h.m.exp = 13_000; assert.equal(reminded().length, 1); assert.equal(reminded().length, 0, "once only");
  for (const [end, clue] of [["gei", "三年"], ["tu", "第五招"], ["ban", "一年半"]]) {
    const k = hero(600_000); live(k, "cs-yikouqi", () => true); live(k, "cs-zaisannian", (c) => c.to === "=" + end || typeof c.to === "number");
    if (k.m.quests.ends["cs-zaisannian"] !== end) k.m.quests.ends["cs-zaisannian"] = end;
    const giver = k.g.npcs.get("aping"); k.p.x = giver.x; k.p.y = giver.y;
    k.act({ type: "ask", target: "阿平", topic: "師父" });
    const own = taleChoices(k.g, k.p).filter((x) => x.quest === "cs-ping" && x.c.ended); assert.equal(own.length, 1); assert.ok(own[0].c.clue.includes(clue));
  }
  const all = hero(2_000_000); for (const x of C.thread.list()) live(all, x.id, () => true);
  assert.equal(threadNext(all.p).length, 0);
});
test("those one has done a story for greet one otherwise from then on", () => {
  const h = hero(100), old = C.npcs.get("quanweng"), at = h.g.world.places.findRoom("square");
  const walkIn = () => { h.p.x = at.x; h.p.y = at.y + 1; return h.act({ type: "move", dir: "n" }).events.map((e) => e.text).join("\n"); };
  assert.ok(walkIn().includes(old.greet)); live(h, "cs-yikouqi", () => true);
  const t = walkIn(); assert.ok(t.includes(old.after["cs-yikouqi"]) && !t.includes(old.greet));
});

test("《後來的人》: he comes only after 《長生問》, each time older, and at the end remembers how one answered him", async () => {
  const { threadNext } = await import("../dist/shared/rules/longlife.js");
  const h = hero(2_000_000), seen = (id) => { const s = h.g.npcs.get(id); return h.g.npcsAt(s.x, s.y).some((n) => n.def.id === id); };
  for (const x of C.thread.list().filter((x) => !x.hou)) { assert.ok(!threadNext(h.p).some((y) => y.hou)); assert.ok(!seen("hl-nian")); live(h, x.id, () => true); }
  const line = C.thread.list().filter((x) => x.hou);
  assert.equal(line.length, 7);
  for (const x of line) {
    const giver = C.quests.get(x.id).giver;
    assert.ok(seen(giver), giver); assert.deepEqual(threadNext(h.p).map((y) => y.id), [x.id]);
    assert.ok(!C.quests.get(x.id).goal.kill, "no fight in it");
    live(h, x.id, () => true);
  }
  assert.ok(h.p.inventory.lanbao || h.m.worn && Object.values(h.m.worn).includes("lanbao"));
  for (const end of ["zhan", "kan", "ban"]) {
    const k = hero(2_000_000); for (const x of C.thread.list().filter((x) => x.id !== "hl-wu")) live(k, x.id, () => true);
    k.m.quests.ends["hl-zao"] = end; const own = new Set();
    live(k, "hl-wu", (c) => { if (c.ended) own.add(c.ended.end); return true; }); assert.deepEqual([...own], [end]);
  }
});

test("whoever reaches a 境界 is told who has been waiting, and nobody below it is", () => {
  const g = new Game("wen", 59); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿問", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, all = C.realms.list(), mine = C.quests.list().filter((q) => q.realm !== undefined);
  assert.equal(mine.length, 5); m.exp = 9_000_000;
  assert.ok(mine.every((q) => !g.questOpen(p, q)), "not for a mortal");
  m.cultivator = true; m.realm = 20; m.maxNeili = m.neili = all[21].need;
  assert.deepEqual(mine.filter((q) => g.questOpen(p, q)).map((q) => q.realm), [20]);
  const r = g.apply({ type: "breakthrough", player: "p" }, 0);
  assert.equal(r.ok, true); assert.equal(m.realm, 21); assert.ok(r.events.some((e) => e.text?.includes("張果老") && e.text.includes("蓬萊仙島")), "who and where");
  assert.deepEqual(mine.filter((q) => g.questOpen(p, q)).map((q) => q.realm).sort(), [20, 21]);
});

test("a story with several places to go to names those that are left, and the way on first", () => {
  const q = C.quests.get("cs-changdeng"), at = (stage, clues, progress = 0) => taleRooms(q, { id: q.id, progress, stage, clues });
  assert.deepEqual(at(3, []), ["can_xishi", "can_qujiang", "can_pingkang"]); assert.deepEqual(at(3, [1]), ["can_xishi", "can_pingkang"]);
  assert.deepEqual(at(3, [0, 2]), ["ca_out", "can_qujiang"]); assert.deepEqual(at(3, [], 1), []);
  for (const x of C.quests.list()) if ("tale" in x.goal) x.goal.tale.stages.forEach((st, i) => { const r = taleRooms(x, { id: x.id, progress: 0, stage: i }); assert.equal(r.length > 0, !!st.room, x.id); });
});
