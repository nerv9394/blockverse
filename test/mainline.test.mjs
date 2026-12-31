import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { ALL_LIVES, LIFE_ASK, LIVES } from "../dist/shared/data/lives.js";
import { actKey } from "../dist/shared/rules/saga.js";
import { WORTH } from "../dist/shared/data/worthit.js";
import { levelAt, levelOf, mainNext, askWord, mainAsk, mainWith, mainMet, mainNow, mainSay, mainWays } from "../dist/shared/rules/mainline.js";

const hero = (exp = 0) => { const g = new Game("mainline"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿主", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"); p.martial.exp = exp; return { g, p, m: p.martial, tick: () => (g.apply({ type: "tick", player: "p" }, 0).events ?? []).filter((e) => e.text?.includes("主線")).map((e) => e.text) }; };
/** Does what a step asks for, without living through it. */
const pass = (m, s) => { const w = s.want; m.quests ??= { done: {} }; if ("quest" in w) m.quests.done[w.quest] = 1; else if ("master" in w) m.master = "zhanzhao"; else if ("saga" in w) m.sagas = { [C.sagas.list()[0].id]: 1 }; else if ("lives" in w) m.lives = ALL_LIVES.slice(0, w.lives).map(([k, n]) => `${k}/${n}`); else for (const n of C.longlife.get(w.volume).notes.slice(0, w.count)) m.quests.done[n.quest] = 1; };

test("the 主線 leads from the first day to the last, one step at a time, and each is told once", () => {
  const { p, m, tick } = hero(); m.quests ??= { done: {} };
  assert.equal(mainNow(p).step.id, "wake"); assert.deepEqual(tick(), [], "the first is told by the screen"); assert.equal(m.mainStep, "wake");
  let was = "wake";
  for (;;) {
    const now = mainNow(p); if (!now) break; const pot = m.pot; m.pot = 0;
    pass(m, now.step); assert.ok(mainMet(p, now.step), now.step.id);
    const told = tick(), next = mainNow(p); assert.equal(told.length, 1, now.step.id); assert.notEqual(m.mainStep, was); was = m.mainStep;
    if (next) assert.ok(told[0].includes(mainSay(next.step)), next.step.id); if (now.step.reward) assert.ok(m.pot > 0, now.step.id); m.pot = pot;
    assert.equal(tick().length, 0, "once");
  }
  assert.equal(m.mainStep, "end");
});
test("an old character finds his place in silence, and is not paid for what is behind him", () => {
  const { g, p, m, tick } = hero(40_000); m.quests = { ...(m.quests ?? {}), done: {} }; for (const s of C.main.list().slice(0, 8)) pass(m, s); delete m.mainStep; const e = m.exp;
  assert.deepEqual(tick(), []); assert.equal(m.exp, e); assert.equal(mainNow(p).step.id, "ping"); assert.equal(m.mainStep, "ping");
  assert.equal(Game.load(JSON.parse(JSON.stringify(g.save()))).players.get("p").martial.mainStep, "ping");
});
test("whenever a step wants people asked, or more 經驗 first, somebody can be gone to", () => {
  for (const [exp, upto] of [[600, "ask-wu"], [1_200, "ask-wu"], [2_600, "three"], [4_000, "ping"], [9_000, "ping"], [12_000, "ask-shou"], [20_000, "ask-tong"], [40_000, "mirror"], [70_000, "bench"], [120_000, "ask-dao"], [250_000, "down"], [350_000, "ask-cheng"], [450_000, "grown"], [1_600_000, "summit"]]) {
    const { g, p, m } = hero(exp); m.quests = { ...(m.quests ?? {}), done: {} }; const all = C.main.list(); for (const s of all.slice(0, all.findIndex((x) => x.id === upto))) pass(m, s);
    const now = mainNow(p), ways = mainWays(g, p); assert.ok(ways.length, `${exp} ${now.step.id}`);
    for (const w of ways) { assert.ok(g.questOpen(p, w.quest) && m.exp >= (w.quest.minExp ?? 0), w.quest.id); if (now.quest && !now.short) assert.equal(w.quest.id, now.quest.id); }
  }
});
test("enough can be asked before the next chapter's 經驗, and the summit stands last", () => {
  const min = (q, s = new Set()) => (!q || s.has(q.id) ? 0 : (s.add(q.id), Math.max(q.minExp ?? 0, q.needs ? min(C.quests.get(q.needs), s) : 0)));
  const all = C.main.list();
  all.forEach((s, i) => { if (!("volume" in s.want)) return; const next = all.slice(i).find((x) => "quest" in x.want), cap = C.quests.get(next.want.quest).minExp ?? 0;
    const can = C.longlife.get(s.want.volume).notes.filter((n) => min(C.quests.get(n.quest)) <= cap && !C.quests.get(n.quest).race); assert.ok(can.length >= s.want.count, `${s.id}: ${can.length}`); });
  assert.equal(all.at(-1).id, "summit");
  const en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t")));
  for (const x of [...all.flatMap((s) => [s.name, s.say]), ...C.parts.list().flatMap((x) => [x.name, x.aim])]) assert.ok(en.get(x.replace(/\n/g, "\\n")), x);
});

test("一生: whoever dies in a dream may be asked at its end, answers outright, and is remembered once", () => {
  const en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t")));
  for (const [k, n] of ALL_LIVES) {
    const x = LIVES[k][n], s = C.sagas.get(k.split(":")[0]), ch = s.chapters.findIndex((_, i) => actKey(s, i) === k); assert.ok(ch >= 0 && s.chapters[ch].act, k);
    assert.ok(x.says.length <= 60 && x.later.length <= 45 && (x.more ?? []).every((y) => y.says.length <= 70), `${x.who}: one sentence or two`); for (const t of [x.who, x.at, x.says, x.later, ...(x.more ?? []).flatMap((y) => [y.ask, y.says])]) assert.ok(en.get(t.replace(/\n/g, "\\n")), t);
  }
  assert.equal(new Set(ALL_LIVES.map(([k, n]) => LIVES[k][n].says)).size, ALL_LIVES.length); assert.ok(en.get(LIFE_ASK)); assert.ok(LIVES["shuihu:蓼兒洼"][0].more.length >= 3, "the head of them all is asked more than once");
  const { g, p, m } = hero(5_000), k = "sanguo:敗走麥城", s = C.sagas.get("sanguo"), ch = s.chapters.findIndex((_, i) => actKey(s, i) === k), ask = (x) => g.apply({ type: "saga", player: "p", op: "life", id: "sanguo", ch, ...x }, 0);
  const at = g.world.places.findRoom(s.chapters[ch].room); p.x = at.x; p.y = at.y; assert.ok(!ask({ n: 0 }).ok, "not before the dream"); m.acts = [k]; assert.ok(!ask({ n: 0 }).ok, "a passer-by is not answered"); const errand = s.chapters[ch].quests[0]; m.quests = { ...(m.quests ?? {}), done: { [errand]: 1 } }; const pot = m.pot;
  assert.ok(ask({ n: 0 }).ok); assert.ok(m.pot > pot); const then = m.pot; assert.ok(ask({ n: 0 }).ok); assert.equal(m.pot, then); assert.deepEqual(m.lives, [`${k}/0`]);
  for (const bad of [{ n: 9 }, { n: -1 }, {}, { n: 0, ch: 0 }, { n: 0, id: "__proto__" }]) assert.ok(!ask(bad).ok);
  p.x += 40; assert.ok(!ask({ n: 0 }).ok);
});

test("between two late chapters it is people that carry one on: what is left to gather is never more than a quarter of the next", () => {
  let have = 0; for (const s of C.main.list()) { const q = "quest" in s.want ? C.quests.get(s.want.quest) : undefined, need = q?.minExp ?? 0; if (have >= 60_000 && need > have) assert.ok(need - have <= need / 4, `${s.id}: ${need - have}`); have = Math.max(have, need) + (q?.reward?.exp ?? 0) + (s.reward?.exp ?? 0); }
  const { g, p, m, tick } = hero(1_600_000); m.quests = { ...(m.quests ?? {}), done: {} }; for (const s of C.main.list()) if (!("lives" in s.want)) pass(m, s); m.lives = ALL_LIVES.slice(0, 12).map(([k, n]) => `${k}/${n}`);
  assert.equal(mainNow(p), undefined, "nobody is called back to a step put in later"); assert.deepEqual(tick(), []);
});

test("whoever the main line sends one to, it says what he has to do with the question", () => {
  const en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t"))), asked = new Set(C.main.list().flatMap((s) => ("volume" in s.want ? [s.want.volume] : [])));
  const all = C.longlife.list().filter((v) => asked.has(v.id)).flatMap((v) => v.notes.map((n) => n.quest));
  for (const id of all) { const x = WORTH[id]; assert.ok(x, id); assert.ok(x.ask.length <= 40 && /？$/.test(x.ask) && x.says.length <= 90, `${id}: a question, and an answer of a sentence or three`); for (const t of [x.ask, x.says]) assert.ok(en.get(t), `${id} ${t}`); }
  assert.equal(new Set(all.map((x) => WORTH[x].ask)).size, all.length, "nobody is asked what another is");
  assert.deepEqual(Object.keys(WORTH).filter((x) => !all.includes(x)), []);
  const { g, p, m } = hero(9_200); m.quests = { ...(m.quests ?? {}), done: {} }; const steps = C.main.list(); for (const s of steps.slice(0, steps.findIndex((x) => x.id === "ask-wu"))) pass(m, s);
  const ways = mainWays(g, p); assert.ok(ways.length && ways.every((w) => w.ask));
});

test("whoever the main line sends one to can be asked with the word it gives, and then hands over the errand", () => {
  const vols = new Set(C.main.list().flatMap((s) => ("volume" in s.want ? [s.want.volume] : []))), ids = new Set();
  for (const v of C.longlife.list().filter((x) => vols.has(x.id))) for (const n of v.notes) for (let q = C.quests.get(n.quest); q; q = q.needs && C.quests.get(q.needs)) ids.add(q.id);
  let n = 0; for (const id of ids) { const q = C.quests.get(id); if (!q.askTopic) continue; const w = askWord(q); assert.ok(w && !w.startsWith("~"), id); assert.ok(q.askTopic.split("|").includes(w) || Object.keys(C.npcs.get(q.giver).ask ?? {}).some((k) => k.replace(/^~/, "").split("|").includes(w)), id); n++; }
  assert.ok(n > 40);
  const { g, p, m } = hero(9_200); m.quests = { ...(m.quests ?? {}), done: {} }; const steps = C.main.list(); for (const s of steps.slice(0, steps.findIndex((x) => x.id === "ask-wu"))) pass(m, s);
  const r = g.world.places.findRoom("wd_well"); p.x = r.x; p.y = r.y; const word = mainAsk(g, p, "mozhenpo"); assert.ok(word);
  g.apply({ type: "ask", player: "p", target: "老婆婆", topic: word }, 0); assert.ok(m.quests.list.some((x) => x.id === "wd-mozhen")); assert.equal(mainAsk(g, p, "mozhenpo"), undefined);
  assert.equal(mainWith(g, p, "mozhenpo").is, "held"); m.quests.list = []; assert.equal(mainWith(g, p, "mozhenpo").is, "open"); assert.ok(mainWith(g, p, "mozhenpo").ask);
  m.quests.done["wd-mozhen"] = 1; assert.equal(mainWith(g, p, "mozhenpo").is, "done"); assert.equal(mainWith(g, p, "dianxiaoer"), undefined);
});

test("no errand keeps one waiting in silence for more than twenty seconds", async () => {
  const { WAIT_MAX } = await import("../dist/shared/quests.js"), { TICK_MS } = await import("../dist/shared/time.js"); assert.ok(WAIT_MAX * TICK_MS <= 20_000);
  const { g, p, m } = hero(6_000), r = g.world.places.findRoom("wd_well"); p.x = r.x; p.y = r.y; m.quests = { list: [{ id: "wd-mozhen", progress: 0 }], done: {}, ends: {} };
  let n = 0; while (!m.quests.list[0].progress && n < 80) { g.apply({ type: "tick", player: "p" }, 0); n++; } assert.equal(n, WAIT_MAX);
});

test("the main line speaks of people as one grows: nobody above one's level, and he answers when his errand is done", () => {
  assert.deepEqual([levelAt(0), levelAt(100), levelAt(2_700), levelAt(3_000), levelAt(1e6)], [0, 10, 30, 31, 215].map((x, i) => (i === 0 ? levelAt(0) : x)));
  const steps = C.main.list(), upto = steps.findIndex((x) => x.id === "ask-wu");
  let last = 0; for (const exp of [9_200, 12_500, 20_000, 60_000]) {
    const { g, p, m } = hero(exp); m.quests = { ...(m.quests ?? {}), done: {} }; for (const s of steps.slice(0, upto)) pass(m, s);
    const ways = mainWays(g, p, 20).filter((w) => w.ask); for (const w of ways) { const id = Object.keys(WORTH).find((k) => WORTH[k].ask === w.ask); assert.ok(levelOf(id) <= levelAt(exp), `${exp} ${id}`); }
    assert.ok(ways.length >= last, "more of them, the further one is"); last = ways.length; const nx = mainNext(p); if (nx) assert.ok(nx.lv > levelAt(exp));
  }
  assert.ok(levelOf("wz-zhengtu") > 30 && levelOf("jy-dachong") > 45);
  const { g, p, m } = hero(6_000), r = g.world.places.findRoom("wd_well"); p.x = r.x; p.y = r.y; m.quests = { list: [{ id: "wd-mozhen", progress: 1 }], done: {}, ends: {} };
  const said = g.apply({ type: "report", player: "p" }, 0).message; assert.ok(said.includes(WORTH["wd-mozhen"].says)); assert.ok(said.indexOf(WORTH["wd-mozhen"].says) < said.indexOf("繡花針："), "before she is gone");
});

test("nothing is asked of one it means nothing to: the questions wait for their level, and what is spoken of meanwhile suits him", async () => {
  const { expAt, fitLevel } = await import("../dist/shared/rules/level.js"), { rumours } = await import("../dist/shared/rules/rumour.js"), steps = C.main.list(), at = (id) => steps.findIndex((x) => x.id === id);
  for (const lv of [10, 30, 45, 170]) assert.equal(levelAt(expAt(lv)), lv);
  const { g, p, m } = hero(2_700); m.quests = { ...(m.quests ?? {}), done: {} }; for (const s of steps.slice(0, at("ask-wu"))) pass(m, s);
  assert.equal(mainNow(p).step.id, "ask-wu"); assert.equal(levelAt(mainNow(p).short), 45); assert.equal(mainNext(p), undefined);
  const ways = mainWays(g, p, 8); assert.ok(ways.length >= 3); assert.ok(ways.every((w) => !w.ask && fitLevel(w.quest) <= 30)); assert.equal(mainWith(g, p, "mozhenpo").is, "open", "though he may go to her now");
  // each step a little further on than the last
  let last = 0; for (const s of steps) { const need = Math.max(s.lv ?? 0, "quest" in s.want ? levelAt(C.quests.get(s.want.quest).minExp ?? 0) : 0); if (!need) continue; assert.ok(need >= last, `${s.id}: ${need} after ${last}`); last = need; }
  for (const [exp, top] of [[800, 20], [2_700, 30], [6_400, 40]]) { const h = hero(exp); for (const r of rumours(h.g, h.p, 40)) assert.ok(fitLevel(r.quest) <= top, r.quest.id); }
  assert.ok(fitLevel(C.quests.get("cs-zaisannian")) >= 50);
});

test("no order and no level is asked of anybody: one just born may go to any chapter, and to the last step, and is warned", async () => {
  const { gapWarn } = await import("../dist/shared/rules/level.js"), { LAST_LIVES } = await import("../dist/shared/data/laststep.js").then((x) => (x.LAST_LIVES ? x : import("../dist/shared/rules/laststep.js")));
  for (const s of C.main.list()) { if (!("quest" in s.want)) continue; const q = C.quests.get(s.want.quest); if (C.thread.get(q.id)?.hou || q.guide !== undefined) continue;
    const { g, p, m } = hero(0), n = g.npcs.get(q.giver); m.quests = { done: {} }; p.x = n.x; p.y = n.y; if (C.npcs.get(q.giver).night !== undefined) continue;
    assert.ok(g.questOpen(p, q), q.id); const warn = gapWarn(p, q); assert.match(warn, /差得太遠/, q.id); assert.equal(g.wouldTake(p, C.npcs.get(q.giver), askWord(q))?.id, q.id);
    const r = g.apply({ type: "ask", player: "p", target: C.npcs.get(q.giver).name, topic: askWord(q) }, 0); assert.ok(m.quests.list.some((x) => x.id === q.id), q.id); assert.ok(r.message.includes(warn), q.id); }
  const { p, m } = hero(3_000_000), last = C.quests.get("meng-zai"); for (const x of ["unarmed", "dodge", "parry", "force"]) m.skills[x] = { lv: 300, pts: 0 }; for (const [b, x] of Object.entries({ unarmed: "jingangzhang", parry: "jingangzhang", dodge: "yanzifei", force: "beixiaxinfa" })) { m.enabled[b] = x; m.skills[x] = { lv: 300, pts: 0 }; } assert.match(gapWarn(p, last), /一齊上/); m.lives = ALL_LIVES.slice(0, LAST_LIVES + 1).map(([k, n]) => `${k}/${n}`); assert.equal(gapWarn(p, last), "");
});

test("arts keep up with 經驗: the further behind, the more a lesson gives and takes, never more than a level at once; and one who lags is told", async () => {
  const { catchUp, caughtUp, lessonPot, pointsFor, CATCH_MOST } = await import("../dist/shared/skills.js"), { artLevel4, lagWord, gapWarn, expAt } = await import("../dist/shared/rules/level.js");
  assert.equal(catchUp(3, 100), 1, "a beginner learns as he did"); assert.equal(catchUp(20, expAt(100)), CATCH_MOST); assert.equal(catchUp(95, expAt(100)), 1); let was = 99; for (let l = 0; l <= 100; l += 5) { const k = catchUp(l, expAt(100)); assert.ok(k <= was); was = k; }
  for (const l of [1, 10, 40, 90]) assert.ok(caughtUp(500, l, expAt(200)) <= Math.max(500, pointsFor(l))); assert.ok(lessonPot(20, expAt(100)) > lessonPot(20)); assert.equal(lessonPot(98, expAt(100)), lessonPot(98));
  const { g, p, m } = hero(expAt(60)); m.pot = 500; const arts = (n) => { for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv: n, pts: 0 }; m.enabled = { unarmed: "jingangzhang", parry: "jingangzhang", dodge: "yanzifei", force: "beixiaxinfa" }; for (const s of new Set(Object.values(m.enabled))) m.skills[s] = { lv: n, pts: 0 }; };
  arts(60); assert.equal(artLevel4(m), 60); assert.equal(lagWord(m), ""); arts(20); assert.equal(artLevel4(m), 20); assert.match(lagWord(m), /60.*20.*500/); const kill = C.quests.get("jy-dachong"), calm = C.quests.get("wd-mozhen"); assert.match(gapWarn(p, kill), /功夫/); assert.equal(gapWarn(p, calm), "", "no word of it where nobody fights");
  // through the rules: the same twelve lessons
  const go = (lv) => { const h = hero(expAt(60)); h.m.skills.unarmed = { lv, pts: 0 }; h.m.pot = 500; const t = C.npcs.list().find((n) => n.teachesAnyone && (n.skills?.unarmed ?? 0) >= 60 && h.g.npcs.has(n.id)), s = h.g.npcs.get(t.id); h.p.x = s.x; h.p.y = s.y; h.m.jing.cur = h.m.jing.eff = h.m.jing.max = 9999; assert.ok(h.g.apply({ type: "learn", player: "p", target: t.name, skill: "unarmed", times: 12 }, 0).ok); return h.m.skills.unarmed.lv - lv; };
  assert.ok(go(15) >= 3 && go(15) <= 12); assert.ok(go(56) <= 1);
});
test("among what one hears of there is a fight that can be won, when there is any", async () => {
  const { rumours } = await import("../dist/shared/rules/rumour.js"), { gapOf } = await import("../dist/shared/rules/party.js"); let fights = 0;
  for (const exp of [900, 3_000, 12_000, 60_000]) { const { g, p, m } = hero(exp), lv = levelAt(exp); for (const s of ["unarmed", "dodge", "parry", "force"]) m.skills[s] = { lv, pts: 0 }; const l = rumours(g, p); assert.equal(l.length, 3); assert.equal(new Set(l.map((r) => r.npc)).size, 3); for (const r of l.filter((x) => "kill" in x.quest.goal)) { fights++; assert.ok(gapOf(g.fighter("p"), g.fighter(r.quest.goal.kill.npc)) <= 4); } }
  assert.ok(fights >= 2);
});

test("從前的你 stands before the dying: past him by a bout or by an errand of the chapter, and never for good", async () => {
  const { lifeShut, oldSelf } = await import("../dist/shared/rules/saga.js"), { OLD_SELVES, OLD_SELF_YIELDS, OLD_SELF_ASIDE } = await import("../dist/shared/data/oldself.js"), en = new Map(readFileSync("i18n/en.tsv", "utf8").split("\n").map((l) => l.split("\t")));
  for (const x of OLD_SELVES) for (const t of [x.stands, x.won, x.lost]) assert.ok(en.get(t), t); assert.ok(en.get(OLD_SELF_ASIDE));
  const { g, p, m } = hero(35_000), s = C.sagas.get("sanguo"), i = s.chapters.findIndex((_, n) => LIVES[actKey(s, n)]), k = actKey(s, i), at = g.world.places.findRoom(s.chapters[i].room), past = () => g.apply({ type: "saga", player: "p", op: "past", id: "sanguo", ch: i }, 0);
  m.quests = { ...(m.quests ?? {}), done: {} }; assert.ok(!past().ok, "not here, not before the dream"); p.x = at.x; p.y = at.y; m.acts = [k]; m.qi.cur = m.qi.eff = m.qi.max; assert.ok(lifeShut(p, s, i)); assert.ok(past().ok); assert.ok(!past().ok);
  const foe = g.npcs.get(m.trial.npc); assert.ok(foe.id.startsWith("jiuwo-")); for (let n = 0; n < 300 && m.trial; n++) { m.qi.cur = 1; foe.m.qi.cur = foe.m.qi.max; g.apply({ type: "tick", player: "p" }, 0); } assert.ok(!m.trial); assert.ok(!m.past?.length, "lost: he may come again"); assert.ok(lifeShut(p, s, i));
  delete m.faint; m.qi.cur = m.qi.eff = m.qi.max; delete m.busy; assert.ok(past().ok); for (let n = 0; n < 30 && m.trial; n++) { m.qi.cur = m.qi.max; const f = g.npcs.get(m.trial.npc); f.m.qi.cur = 1; g.apply({ type: "tick", player: "p" }, 0); }
  assert.deepEqual(m.past, [k]); assert.ok(!lifeShut(p, s, i)); assert.ok(g.apply({ type: "saga", player: "p", op: "life", id: "sanguo", ch: i, n: 0 }, 0).ok); assert.ok(!past().ok, "nobody there any more");
  const said = new Set(); for (let n = 0; n < 40; n++) { m.lives = ALL_LIVES.slice(20, 20 + n).map(([a, b]) => `${a}/${b}`); said.add(oldSelf(m).stands); } assert.equal(said.size, OLD_SELVES.length);
  m.past = []; m.lives = ALL_LIVES.slice(20, 20 + OLD_SELF_YIELDS).map(([a, b]) => `${a}/${b}`); assert.ok(!lifeShut(p, s, i), "in the end he steps aside");
  for (const [c] of ALL_LIVES) { const b = C.sagas.get(c.split(":")[0]); assert.ok(b.chapters.find((_, n) => actKey(b, n) === c).quests?.length, c); }
});
