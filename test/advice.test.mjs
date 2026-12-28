import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { ASKED, advise, isQuestion, practiceLine } from "../dist/shared/advice.js";
import { ADVICE } from "../dist/shared/data/advice.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
import { parse } from "../dist/shared/commands.js";

function hero(exp = 0, set = {}) {
  const g = new Game("hello", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"); p.martial.exp = exp; Object.assign(p.martial, set);
  const ctx = { seen: (x) => x === "青石鎮", where: (x, y) => `<${x},${y}>` };
  return { g, p, m: p.martial, ask: (q) => { const a = advise(g, p, q, ctx); return a ? a.text : ""; }, acts: (q) => advise(g, p, q, ctx)?.acts ?? [] };
}

test("軍師: plain questions, in Mandarin, Cantonese or English, are seen as such; orders are not", () => {
  for (const q of ["我應該做什麼", "點樣升內力", "內力點升", "邊度買劍", "王教頭在哪裡", "打得過山賊嗎", "拜師要點做", "當鋪在哪", "how do I get stronger", "鐵劍？"]) assert.ok(isQuestion(q), q);
  for (const q of ["北", "殺野狗", "買兩個饅頭", "打坐 30", "學王教頭基本拳腳十次", "look", "n", "吃饅頭", "再", "?"]) assert.ok(!isQuestion(q), q);
});
test("軍師: answers come from the character's own state", () => {
  const h = hero();
  assert.match(h.ask(""), /入門/); assert.ok(h.acts("")[0].go);
  assert.match(h.ask("邊度買劍"), /張鐵匠/); assert.match(h.ask("王教頭在哪裡"), /青石武館/); assert.match(h.ask("錢莊在哪裡"), /通寶錢莊/);
  assert.match(h.ask("打得過展昭嗎"), /送死/); assert.match(h.ask("我受傷了怎麼辦"), /沒什麼傷/);
  const w = hero(20_000); w.m.skills = { unarmed: { lv: 30, pts: 0 }, force: { lv: 25, pts: 0 } }; w.m.maxNeili = 90; w.m.pot = 300;
  assert.match(w.ask("內力怎麼練"), /90.*250/); w.m.maxNeili = 250; assert.match(w.ask("內力怎麼練"), /上限/);
  w.m.qi.eff = Math.floor(w.m.qi.max / 2); w.p.inventory.jinchuang = 1;
  assert.deepEqual(w.acts("我受傷咗點算").map((a) => a.line), ["eat 金創藥"]);
  assert.match(w.ask(""), /^1\. 你有傷在身/, "the most pressing first");
});
test("軍師: keeps secrets: hidden goods, people of the tales, and where one has not been", () => {
  const h = hero(20_000);
  for (const n of C.npcs.list()) for (const id of n.hiddenSells ?? []) { const it = C.items.get(id); assert.ok(!h.ask(`${it.name}哪裡有賣`).includes(`${n.name}有賣`), it.name); }
  const away = C.npcs.list().find((n) => { const s = h.g.npcs.get(n.id), at = s && h.g.world.placeAt(s.x, s.y); return !n.tale && !n.arena && !n.beast && at?.place === "揚州"; });
  assert.match(h.ask(`${away.name}在哪裡`), /還沒去過/); assert.ok(!h.acts(`${away.name}在哪裡`).some((a) => a.go));
  const words = C.quests.list().flatMap((q) => ("secret" in q.goal ? q.goal.secret.words ?? [] : [])).filter((x) => [...x].length > 5);
  const said = ["", ...ASKED.map((a) => a.ask)].map((q) => h.ask(q)).join("\n"); for (const x of words) assert.ok(!said.includes(x), x);
});
test("軍師: every button does something, and every fixed line has its English", () => {
  const h = hero(500); h.m.skills = { force: { lv: 5, pts: 0 } };
  for (const a of ADVICE) {
    assert.ok(a.about || a.text, a.id);
    for (const x of a.acts ?? []) assert.ok(!["error", "unknown"].includes(parse(x.line, "p", h.p).kind), x.line);
    for (const s of [a.text, ...(a.acts ?? []).map((x) => x.label)]) if (s) assert.ok(LOCALE_EN.dict[s], s);
  }
  for (const a of ASKED) { assert.ok(h.ask(a.ask), a.ask); assert.ok(LOCALE_EN.dict[a.label], a.label); }
  for (const x of [...ASKED.flatMap((a) => h.acts(a.ask)), ...h.acts("")]) if (x.line) assert.ok(!["error", "unknown"].includes(parse(x.line, "p", h.p, { people: ["王教頭"] }).kind), x.line);
});

import { CANDIDATES_MAX, candidates, promptFor } from "../dist/shared/suggest.js";
test("AI helper: the right command is on the short list, near the top, and only harmless ones may run unasked", () => {
  const h = hero(); h.p.inventory = { mantou: 2, tiejian: 1 };
  const at = (id) => { const s = h.g.npcs.get(id); h.p.x = s.x; h.p.y = s.y; };
  for (const [who, q, want] of [["zhanzhao", "同昭哥過兩招", "fight 展昭"], ["zhanzhao", "個肚好餓呀", "eat 饅頭"], ["zhanzhao", "叫小二拎隻燒雞嚟", "buy 燒雞"], ["zhanzhao", "收我做徒弟啦展大俠", "apprentice 展昭"],
    ["zhanzhao", "i wanna spar with zhan zhao", "fight 展昭"], ["zhangtiejiang", "有冇嘢可以幫鐵匠手", "quest 張鐵匠"], ["zhanzhao", "佢御貓個名點嚟", "ask 展昭 about 御貓"], ["zhanzhao", "我身上有啲乜", "i"], ["zhanzhao", "悶到發慌", "advise"]]) {
    at(who); const l = candidates(h.g, h.p, q), i = l.findIndex((c) => c.line === want);
    assert.ok(i >= 0 && i < 6, `${q}: ${want} at ${i}`); assert.ok(l.length <= CANDIDATES_MAX);
    for (const c of l) {
      const k = parse(c.line, "p", h.p, { people: h.g.npcsAt(h.p.x, h.p.y).map((n) => n.def.name) });
      assert.ok(!["error", "unknown"].includes(k.kind), c.line);
      if (c.safe) assert.ok(!["kill", "fight", "buy", "sell", "eat", "wield", "wear", "apprentice", "quest"].includes(k.action?.type), c.line);
    }
    assert.match(promptFor(h.g, h.p, q, l), new RegExp(`PLAYER TYPED: ${q}$`));
  }
  assert.equal(parse("i want to eat", "p", h.p).kind === "inventory", false); assert.equal(parse("i", "p", h.p).kind, "inventory");
});

test("軍師: asked for a master, names only those who would take one in as one is; 指引 knows who near by has work", async () => {
  const { masters, nearWork } = await import("../dist/shared/advice.js");
  const g = new Game("guide"); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial;
  for (const exp of [0, 500, 5000]) for (const v of [-500, 0, 500]) {
    m.exp = exp; m.virtue = v; delete m.master;
    for (const { n } of masters(g, p)) {
      const s = g.npcs.get(n.id); p.x = s.x; p.y = s.y;
      const r = g.apply({ type: "apprentice", player: "p", target: n.name }, 0); assert.ok(r.ok, `${n.name}: ${r.message}`); delete m.master;
    }
  }
  m.virtue = 0; m.exp = 500; assert.ok(masters(g, p).some((x) => x.n.id === "ouyangchun"));
  p.x = 0; p.y = 0; m.quests = { list: [], done: Object.fromEntries(C.quests.filter((q) => q.guide !== undefined).map((q) => [q.id, 1])) };
  assert.ok(nearWork(g, p, 9).some((x) => x.n.id === "wangjiaotou")); assert.equal(nearWork(g, p).length, 2);
});

test("the talk of the 江湖 never sends one to a fight one could only die in", async () => {
  const { rumours } = await import("../dist/shared/rules/rumour.js"); const { gapOf } = await import("../dist/shared/rules/party.js");
  for (const exp of [3_000, 10_000, 40_000]) {
    const { g, p, m } = hero(exp); for (const k of ["unarmed", "dodge", "parry", "force"]) m.skills[k] = { lv: 30, pts: 0 };
    for (let d = 0; d < 12; d++) { g.time += 3_000; for (const r of rumours(g, p)) if ("kill" in r.quest.goal) { const f = g.fighter(r.quest.goal.kill.npc); assert.ok(!f || gapOf(g.fighter("p"), f) <= 4, r.quest.id); } }
  }
});

test("潛能: a thing done once gives all of it, over the cap and kept there; what can be done again stops at the cap and takes nothing back; and one may bring it into a room", async () => {
  const { gainPot, potCap } = await import("../dist/shared/combat.js"), { claimChecks } = await import("../dist/shared/journal.js"), { C } = await import("../dist/shared/content.js"), { Game } = await import("../dist/shared/game.js");
  const g = new Game("潛能", 53); g.addPlayer("p", "x"); g.apply({ type: "create", player: "p", name: "阿甲", race: "human", gender: "male", roll: 5, total: true });
  const p = g.players.get("p"), m = p.martial, q = C.quests.get("cs-yikouqi"), at = g.npcs.get(q.giver);
  m.exp = 123; m.pot = 212; p.x = at.x; p.y = at.y;
  m.quests = { list: [{ id: q.id, progress: 1, end: Object.keys(q.endings)[0] }], done: {}, ends: {} };
  const r = g.apply({ type: "report", player: "p", target: at.def?.name ?? C.npcs.get(q.giver).name }); assert.ok(r.ok, r.message);
  const gave = m.pot - 212; assert.ok(gave >= 200, String(gave)); assert.ok(m.pot > potCap(m)); assert.ok(r.message.includes(`${gave} 點潛能`), r.message); assert.doesNotMatch(r.message, /滿了/);
  const held = m.pot; assert.equal(gainPot(m, 30), 0); assert.equal(m.pot, held);
  m.pot = potCap(m) - 5; assert.equal(gainPot(m, 30), 5);
  const pot = () => claimChecks(p).find((x) => x.label === "潛能"); m.pot = held; assert.ok(pot().have <= pot().cap); m.quests.done = {}; assert.ok(pot().have > pot().cap * 1.1, "but not without having done it");
});

test("lessons tire a beginner less, and no less from 8,000 經驗 on", async () => {
  const { lessonCost } = await import("../dist/shared/skills.js"), a = { wis: 15, int: 15 };
  assert.equal(lessonCost(a, 0), 5); assert.equal(lessonCost(a, 1000), 5); assert.equal(lessonCost(a, 8000), 15); assert.equal(lessonCost(a, 9e6), 15);
  let was = 0; for (let e = 0; e < 12_000; e += 500) { const c = lessonCost(a, e); assert.ok(c >= was); was = c; }
});
test("閉門苦練: after the 潛能, the enabled art furthest behind, up to its basic and no further; not 內功, nor without the weapon", () => {
  const { g, p, m } = hero(100_000), sword = C.skills.list().find((s) => s.basic?.includes("sword") && !s.art), step = C.skills.list().find((s) => s.basic?.includes("dodge") && !s.basic.includes("sword") && !s.art), qi = C.skills.list().find((s) => s.basic?.includes("force") && !s.art);
  m.skills = { sword: { lv: 12, pts: 0 }, dodge: { lv: 10, pts: 0 }, force: { lv: 20, pts: 0 }, [sword.id]: { lv: 5, pts: 0 }, [step.id]: { lv: 7, pts: 0 }, [qi.id]: { lv: 1, pts: 0 } };
  m.enabled = { sword: sword.id, dodge: step.id, force: qi.id }; m.wield = undefined;
  assert.equal(practiceLine(m), "practice dodge 50");
  p.inventory.tiejian = 1; m.wield = "tiejian"; assert.equal(practiceLine(m), "practice sword 50");
  let n = 0; for (let line; (line = practiceLine(m)) && n < 3000; n++) { const c = parse(line, "p", p); assert.equal(c.kind, "action"); const r = g.apply(c.action, 0); if (!r.ok) { m.qi.cur = m.qi.max; m.jing.cur = m.jing.max; } }
  assert.equal(practiceLine(m), undefined); assert.equal(m.skills[sword.id].lv, 12); assert.equal(m.skills[step.id].lv, 10); assert.equal(m.skills[qi.id].lv, 1);
});
