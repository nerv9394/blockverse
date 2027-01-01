// v0.5 江湖篇 rules: time, 精氣神, 打坐 / 吐納, and (later parts) NPCs, skills, combat and money.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cannotLearn as cannotLearnMsg } from "../dist/shared/skills.js";
import { Game, seesEvent } from "../dist/shared/game.js";
import { verifyImport } from "../dist/shared/journal.js";
import { canRaise, rankOf, formatMoney } from "../dist/shared/martial.js";
import { clockAt, formatClock } from "../dist/shared/time.js";
import { parse } from "../dist/shared/commands.js";
import { C } from "../dist/shared/content.js";
const cur = (m) => (m.quests?.list ?? (m.quests?.active ? [m.quests.active] : [])).at(-1);
const actives = (m) => (m.quests?.list ?? (m.quests?.active ? [m.quests.active] : [])).length;

export function hero(g, id = "p", name = "阿明") {
  const p = g.addPlayer(id, name);
  assert.equal(g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 42 }).ok, true);
  return p;
}

/** Taps one choice after another of a tale in hand (p stands where it goes on). */
const tell = (g, id, ...ns) => { for (const n of ns) { const r = g.apply({ type: "choose", player: "p", id, n }); assert.ok(r.ok, `${id} ${n}: ${r.message}`); } };

test("new characters get 精氣神, 潛能 and some money; ranks and the experience cap", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  assert.ok(m.qi.max > 50 && m.qi.cur === m.qi.max);
  assert.equal(m.exp, 0);
  assert.equal(m.pot, 100);
  assert.ok(m.money > 0);
  assert.equal(rankOf(0), "不入流");
  assert.equal(rankOf(1000), "三流");
  assert.equal(rankOf(400000), "宗師");
  assert.equal(canRaise(2, 0), true);   // a newcomer can reach level 3
  assert.equal(canRaise(3, 0), false);
  assert.equal(canRaise(21, 1000), true);
  assert.equal(formatMoney(12345), "1兩黃金 23兩白銀 45文銅錢");
});

test("ticks move time through the 時辰 and are merged in the journal", () => {
  const g = new Game("jianghu");
  hero(g);
  assert.equal(formatClock(0), "第1日 辰時正");
  assert.equal(clockAt(0).night, false);
  let news = 0;
  for (let i = 0; i < 300; i++) news += (g.apply({ type: "tick", player: "p" }).events ?? []).length;
  assert.equal(g.time, 300);
  assert.ok(news >= 3, "some 時辰 are announced");
  assert.ok(clockAt(150).night, "evening comes about 12 時辰 × 24 ticks into the day");
  const ticks = g.journal.filter((e) => e.a.type === "tick");
  assert.equal(ticks.length, 1);
  assert.equal(ticks[0].a.n, 300);
  const again = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.equal(again.time, 300);
});

test("打坐 turns 氣 into 內力 and raises 最大內力 up to the 內功 cap", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  assert.equal(g.apply({ type: "dazuo", player: "p", amount: 30 }).ok, false, "needs 內功");
  m.skills.force = { lv: 4, pts: 0 }; // basic 4 counts in full while no special 內功 is enabled -> cap 40
  assert.equal(g.apply({ type: "dazuo", player: "p", amount: 5 }).ok, false, "too little");
  assert.equal(g.apply({ type: "dazuo", player: "p", amount: 9999 }).ok, false, "not enough 氣");
  const before = m.qi.cur;
  assert.equal(g.apply({ type: "dazuo", player: "p", amount: 30 }).ok, true);
  assert.equal(m.qi.cur, before - 30);
  assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, false, "busy while meditating");
  for (let i = 0; i < 3; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(m.busy, undefined);
  assert.ok(m.maxNeili >= 1);
  for (let k = 0; k < 40; k++) {
    m.qi.cur = m.qi.max;
    g.apply({ type: "dazuo", player: "p", amount: 60 });
    for (let i = 0; i < 6; i++) g.apply({ type: "tick", player: "p" });
  }
  assert.equal(m.maxNeili, 40, "capped by 內功");
  assert.ok(m.neili <= 80, "內力 holds at most twice the maximum");
});

test("吐納 can be halted; others in the room see it", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  q.x = p.x; q.y = p.y;
  p.martial.skills.force = { lv: 2, pts: 0 };
  const r = g.apply({ type: "tuna", player: "p", amount: 20 });
  assert.equal(r.ok, true);
  assert.ok(r.events.some((e) => seesEvent(e, q) && e.text.includes("吐納")));
  assert.ok(!r.events.some((e) => seesEvent(e, p)));
  assert.equal(g.apply({ type: "halt", player: "p" }).ok, true);
  assert.equal(p.martial.busy, undefined);
  assert.equal(g.apply({ type: "halt", player: "p" }).ok, false);
});

test("injuries and spent 氣 recover with time", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  m.qi.cur = 10; m.qi.eff = m.qi.max - 5;
  for (let i = 0; i < 100; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(m.qi.eff, m.qi.max);
  assert.equal(m.qi.cur, m.qi.max);
});

test("a journal with ticks and 打坐 replays and passes 評定, martial stats included", () => {
  const g = new Game("jianghu");
  hero(g, "local");
  let t = 1000;
  const act = (a) => g.apply({ ...a, player: "local" }, (t += 2000));
  for (let i = 0; i < 20; i++) act({ type: "tick" });
  act({ type: "move", dir: "n" });
  for (let i = 0; i < 20; i++) act({ type: "tick" });
  const save = JSON.parse(JSON.stringify(g.save()));
  const claim = save.players[0];
  assert.equal(verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim }).ok, true);
  claim.martial.maxNeili = 99999;
  assert.equal(verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim }).ok, false);
});

test("older saves load and their characters get martial stats", () => {
  const g = new Game("jianghu");
  hero(g);
  const data = JSON.parse(JSON.stringify(g.save()));
  data.version = 3;
  delete data.time;
  delete data.players[0].martial;
  const g2 = Game.load(data);
  assert.ok(g2.players.get("p").martial.qi.max > 0);
  assert.equal(g2.time, 0);
});

test("parser: dazuo, tuna, halt, hp, time", () => {
  assert.deepEqual(parse("打坐 30", "p", { x: 0, y: 0 }), { kind: "action", action: { type: "dazuo", player: "p", amount: 30 } });
  assert.equal(parse("tuna 20", "p", { x: 0, y: 0 }).action.type, "tuna");
  assert.equal(parse("dazuo", "p", { x: 0, y: 0 }).kind, "error");
  assert.equal(parse("halt", "p", { x: 0, y: 0 }).action.type, "halt");
  assert.equal(parse("hp", "p", { x: 0, y: 0 }).kind, "hp");
  assert.equal(parse("時辰", "p", { x: 0, y: 0 }).kind, "time");
});

test("NPCs stand in their buildings, greet visitors and answer questions", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  assert.ok(g.npcs.size >= 9);
  // walk to the inn: north ×3, west ×2
  for (const d of ["n", "n", "n", "w"]) assert.equal(g.apply({ type: "move", player: "p", dir: d }).ok, true);
  const r = g.apply({ type: "move", player: "p", dir: "w" });
  assert.ok(r.events.some((e) => e.to === "p" && e.text.includes("客官")));
  const here = g.npcsAt(p.x, p.y).map((n) => n.s.id);
  assert.ok(here.includes("xiaoer") && here.includes("zhanzhao"), "the inn's own people are in");
  const a = g.apply({ type: "ask", player: "p", target: "展昭", topic: "御貓" });
  assert.equal(a.ok, true);
  assert.ok(a.message.includes("戲言"));
  assert.ok(g.apply({ type: "ask", player: "p", target: "zhan zhao", topic: "" }).message.includes("巨闕"));
  assert.ok(g.apply({ type: "ask", player: "p", target: "南俠展昭", topic: "name" }).message.includes("在下展昭"));
  assert.ok(g.apply({ type: "ask", player: "p", target: "展昭", topic: "天氣" }).message.includes("不是很清楚"));
  assert.equal(g.apply({ type: "ask", player: "p", target: "說書先生", topic: "五鼠" }).ok, false, "not here");
});

test("NPCs chat now and then, only where someone listens; same seed, same lines", () => {
  const run = () => {
    const g = new Game("jianghu");
    const p = hero(g);
    p.x = 5; p.y = -2; // 茶館
    const lines = [];
    for (let i = 0; i < 200; i++) for (const e of g.apply({ type: "tick", player: "p" }).events ?? []) if (e.at && e.at[0] === 5 && e.at[1] === -2) lines.push(e.text);
    return lines;
  };
  const a = run();
  assert.ok(a.length >= 3 && a.length <= 40, `got ${a.length}`);
  assert.deepEqual(a, run());
});

test("parser: ask forms", () => {
  const at = { x: 0, y: 0 };
  assert.deepEqual(parse("ask xiao er about 展昭", "p", at).action, { type: "ask", player: "p", target: "xiao er", topic: "展昭" });
  assert.deepEqual(parse("問 展昭 御貓", "p", at).action, { type: "ask", player: "p", target: "展昭", topic: "御貓" });
  assert.equal(parse("ask 展昭", "p", at).action.topic, "");
});

function walk(g, id, dirs) {
  for (const d of dirs) assert.equal(g.apply({ type: "move", player: id, dir: d }).ok, true, `move ${d}`);
}
const TO_WUGUAN = ["s", "w", "w", "w", "w", "w", "s"]; // (0,0) -> (0,1) -> (-5,1) -> (-5,2)

test("anyone may learn basic skills from 王教頭; lessons cost 精 and 潛能; experience caps levels", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  walk(g, "p", TO_WUGUAN);
  const m = p.martial;
  const r = g.apply({ type: "learn", player: "p", target: "王教頭", skill: "unarmed", times: 50 });
  assert.equal(r.ok, true, r.message);
  assert.equal(m.skills.unarmed.lv, 3, "no experience: capped at level 3");
  assert.ok(r.message.includes("經驗不夠"));
  assert.ok(m.pot < 100 && m.jing.cur < m.jing.max);
  assert.equal(g.apply({ type: "learn", player: "p", target: "王教頭", skill: "nanxiajian" }).ok, false);
  m.exp = 5000; // enough for level 36
  m.jing.cur = m.jing.max;
  for (let i = 0; i < 30; i++) { m.jing.cur = m.jing.max; g.apply({ type: "learn", player: "p", target: "王教頭", skill: "force", times: 50 }); }
  assert.ok(m.skills.force.lv > 3 && m.skills.force.lv <= 30, `force ${m.skills.force.lv}`);
  assert.ok(m.pot < 5, "潛能 runs out: not enough for another lesson");
  assert.equal(g.apply({ type: "learn", player: "p", target: "王教頭", skill: "force" }).message, "你的潛能已經用完，要先去歷練一番才行。");
});

test("拜師 checks the master's demands; disciples learn special skills, enable and practise them", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  const attrs = p.character.attrs;
  p.x = -2; p.y = -3; // 客店
  attrs.cor = 12;
  const no = g.apply({ type: "apprentice", player: "p", target: "展昭" });
  assert.equal(no.ok, false);
  assert.ok(no.message.includes("膽識"));
  assert.equal(g.apply({ type: "learn", player: "p", target: "展昭", skill: "nanxiajian" }).ok, false, "not a disciple");
  attrs.cor = 16;
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "zhan zhao" }).ok, true);
  assert.equal(m.master, "zhanzhao");
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "店小二" }).ok, false);
  m.exp = 3000; m.pot = 500;
  for (let i = 0; i < 20; i++) {
    m.jing.cur = m.jing.max;
    g.apply({ type: "learn", player: "p", target: "展昭", skill: i % 2 ? "sword" : "nanxiajian", times: 50 });
  }
  assert.ok(m.skills.sword.lv >= 10 && m.skills.nanxiajian.lv >= 10);
  assert.equal(g.apply({ type: "enable", player: "p", basic: "dodge", special: "nanxiajian" }).ok, false, "wrong slot");
  assert.equal(g.apply({ type: "enable", player: "p", basic: "sword", special: "yanzifei" }).ok, false);
  assert.equal(g.apply({ type: "enable", player: "p", basic: "sword", special: "nanxiajian" }).ok, true);
  assert.equal(g.apply({ type: "practice", player: "p", skill: "dodge" }).ok, false, "nothing enabled on dodge");
  // practice: the special cannot pass the basic (and needs a sword in hand)
  p.inventory.tiejian = 1; m.wield = "tiejian";
  m.skills.sword.lv = m.skills.nanxiajian.lv + 2;
  const before = m.skills.nanxiajian.lv;
  for (let i = 0; i < 20; i++) { m.qi.cur = m.qi.max; m.jing.cur = m.jing.max; g.apply({ type: "practice", player: "p", skill: "sword", times: 50 }); }
  assert.equal(m.skills.nanxiajian.lv, before + 2);
  assert.ok(g.apply({ type: "practice", player: "p", skill: "sword" }).message.includes("火候"));
  assert.equal(g.apply({ type: "enable", player: "p", basic: "sword", special: null }).ok, true);
  assert.equal(m.enabled.sword, undefined);
});

test("歐陽春 wants experience first", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  p.x = 5; p.y = 2; // 城隍廟
  assert.ok(g.apply({ type: "apprentice", player: "p", target: "歐陽春" }).message.includes("一百"));
  p.martial.exp = 100;
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "北俠" }).ok, true, "a title names its holder");
});

test("parser: learn, practice, enable, skills, apprentice", () => {
  const at = { x: 0, y: 0 };
  assert.deepEqual(parse("learn 王教頭 基本拳腳 10", "p", at).action, { type: "learn", player: "p", target: "王教頭", skill: "unarmed", times: 10 });
  assert.deepEqual(parse("學 劍 from 展昭", "p", at).action, { type: "learn", player: "p", target: "展昭", skill: "sword", times: undefined });
  assert.deepEqual(parse("練 劍 5", "p", at).action, { type: "practice", player: "p", skill: "sword", times: 5 });
  assert.deepEqual(parse("enable sword 南俠劍法", "p", at).action, { type: "enable", player: "p", basic: "sword", special: "nanxiajian" });
  assert.equal(parse("enable sword none", "p", at).action.special, null);
  assert.equal(parse("enable", "p", at).kind, "skills");
  assert.equal(parse("sk 展昭", "p", at).target, "展昭");
  assert.equal(parse("拜師 展昭", "p", at).action.type, "apprentice");
});

// ---------- content registry ----------

test("all content lives in registries: records can be added and removed, and references are checked", async () => {
  const { C, checkContent } = await import("../dist/shared/content.js");
  assert.deepEqual(checkContent(), []);
  for (const kind of ["tiles", "items", "recipes", "races", "genders", "skills", "npcs", "topics"]) assert.ok(C[kind].size > 0, kind);
  // a new item and recipe work at once, without code changes
  C.items.add({ id: "rope", name: "麻繩", places: null });
  C.recipes.add({ id: "rope", inputs: { wood: 1 }, output: { item: "rope", count: 2 } });
  const g = new Game("jianghu");
  const p = hero(g);
  p.inventory.wood = 1;
  assert.equal(parse("craft 麻繩", "p", p).action.recipe, "rope");
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "rope" }).ok, true);
  assert.equal(p.inventory.rope, 2);
  // a broken reference is reported
  C.recipes.add({ id: "bad", inputs: { nothing: 1 }, output: { item: "rope", count: 1 } });
  assert.deepEqual(checkContent(), ["recipe bad: input nothing"]);
  C.recipes.remove("bad"); C.recipes.remove("rope"); C.items.remove("rope");
  assert.deepEqual(checkContent(), []);
  // an NPC record removed: worlds made afterwards do not have it
  const dog = C.npcs.get("yegou");
  C.npcs.remove("yegou");
  C.npcs.add(dog);
  assert.equal(new Game("jianghu").npcs.has("yegou"), true);
});

// ---------- combat ----------

function nextTo(g, p, npcId) {
  const s = g.npcs.get(npcId);
  p.x = s.x; p.y = s.y;
  return s;
}

test("wild beasts live outside the gates on open ground", () => {
  const g = new Game("jianghu");
  for (const id of ["yegou", "xingxing", "lushu", "huahuai", "shanzei"]) {
    const s = g.npcs.get(id);
    assert.ok(s, id);
    assert.equal(g.world.isTown(s.x, s.y), false, id);
    assert.equal(g.world.base(s.x, s.y) === "water", false, id);
  }
});

test("kill a wild dog: rounds on the heartbeat, experience, 潛能 and skills grow; it comes back later", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  const dog = nextTo(g, p, "yegou");
  assert.equal(g.apply({ type: "fight", player: "p", target: "野狗" }).ok, true);
  assert.equal(m.fight.kill, true, "fighting a beast is to the death");
  assert.equal(g.apply({ type: "ask", player: "p", target: "野狗", topic: "name" }).ok, false);
  assert.equal(g.apply({ type: "kill", player: "p", target: "dog" }).ok, true);
  assert.equal(g.npcs.get("yegou").m.fight.target, "p", "it fights back");
  let texts = [];
  for (let i = 0; i < 200 && !dog.dead; i++) {
    m.qi.cur = m.qi.max; m.qi.eff = m.qi.max; // keep the hero standing for the test
    for (const e of g.apply({ type: "tick", player: "p" }).events ?? []) if (e.to === "p") texts.push(e.text);
  }
  assert.ok(dog.dead > 0, "the dog died");
  assert.ok(m.exp >= 10, `exp ${m.exp}`);
  assert.ok(m.pot > 100);
  assert.ok(m.skills.unarmed?.pts > 0 || m.skills.unarmed?.lv > 0, "fighting trains the attack skill");
  assert.ok(texts.some((t) => t.startsWith("你")), "the player reads 你");
  assert.ok(texts.some((t) => t.includes("經驗")));
  assert.equal(m.fight, undefined);
  assert.equal(g.npcsAt(dog.x, dog.y).some((n) => n.s.id === "yegou"), false, "dead NPCs are not there");
  for (let i = 0; i < 45; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(dog.dead, undefined, "back again");
  assert.ok(dog.m.qi.cur > 0);
});

test("a friendly bout ends when one side is worn down; nobody dies", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  p.x = -5; p.y = 2; // 武館
  assert.equal(g.apply({ type: "fight", player: "p", target: "王教頭" }).ok, true);
  for (let i = 0; i < 200 && p.martial.fight; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(p.martial.fight, undefined);
  assert.ok(p.martial.qi.cur > 0);
  assert.ok(p.martial.qi.cur < p.martial.qi.max * 0.6, "the hero lost"); // a tick of recovery may follow
  assert.equal(g.npcs.get("wangjiaotou").dead, undefined);
});

test("aggressive beasts attack; losing to them knocks you out, then kills you: you wake in the 城隍廟 poorer", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  p.martial.exp = 1000; p.martial.money = 500;
  nextTo(g, p, "huahuai");
  let fainted = false;
  for (let i = 0; i < 400 && p.x !== 5; i++) {
    g.apply({ type: "tick", player: "p" });
    if (p.martial.faint) fainted = true;
  }
  assert.ok(fainted, "knocked out first");
  assert.deepEqual([p.x, p.y], [5, 2], "woke in the 城隍廟");
  assert.ok(p.martial.exp < 1000 && p.martial.exp >= 975, "lost 2% of experience");
  assert.equal(p.martial.money, 250, "a beginner keeps half his money");
  assert.equal(p.martial.fight, undefined);
  assert.equal(g.npcs.get("huahuai").m.fight, undefined);
});

test("walking off may fail in a fight; halt cannot stop someone who wants you dead", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  nextTo(g, p, "shanzei");
  g.apply({ type: "tick", player: "p" });
  assert.equal(p.martial.fight?.target, "shanzei", "the bandit attacked");
  assert.equal(g.apply({ type: "halt", player: "p" }).ok, false);
  let left = false;
  for (let i = 0; i < 20 && !left; i++) {
    p.martial.qi.cur = p.martial.qi.max;
    for (const d of ["n", "s", "e", "w"]) {
      const r = g.apply({ type: "move", player: "p", dir: d });
      if (r.ok) { left = true; break; }
    }
    g.apply({ type: "tick", player: "p" });
  }
  assert.ok(left);
  assert.equal(p.martial.fight, undefined);
});

test("加力 and 運氣 use 內力", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  assert.equal(g.apply({ type: "jiali", player: "p", amount: 3 }).ok, false);
  m.skills.force = { lv: 20, pts: 0 };
  assert.equal(g.apply({ type: "jiali", player: "p", amount: 6 }).ok, false, "max is force/2 = 5");
  assert.equal(g.apply({ type: "jiali", player: "p", amount: 5 }).ok, true);
  m.neili = 30; m.qi.cur = 10;
  assert.equal(g.apply({ type: "exert", player: "p" }).ok, true);
  assert.equal(m.neili, 10);
  assert.equal(m.qi.cur, 10 + 20 + 10);
});

test("combat replays exactly and passes 評定", () => {
  const g = new Game("jianghu");
  hero(g, "local");
  const p = g.players.get("local");
  let t = 0;
  const act = (a) => g.apply({ ...a, player: "local" }, (t += 2000));
  // walk south out of town to the dog
  const dog = g.npcs.get("yegou");
  for (let i = 0; i < 20 && p.y < dog.y; i++) act({ type: "move", dir: "s" });
  for (let i = 0; i < 20 && p.x !== dog.x; i++) act({ type: "move", dir: dog.x > p.x ? "e" : "w" });
  assert.deepEqual([p.x, p.y], [dog.x, dog.y], "walked to the dog");
  assert.equal(act({ type: "kill", target: "野狗" }).ok, true);
  for (let i = 0; i < 60; i++) act({ type: "tick" });
  assert.ok(p.martial.exp > 0);
  const save = JSON.parse(JSON.stringify(g.save()));
  const v = verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim: save.players[0] });
  assert.equal(v.ok, true, v.reason);
});

test("parser: kill, fight, jiali, exert", () => {
  const at = { x: 0, y: 0 };
  assert.deepEqual(parse("kill 野狗", "p", at).action, { type: "kill", player: "p", target: "野狗" });
  assert.equal(parse("比試 王教頭", "p", at).action.type, "fight");
  assert.equal(parse("jiali 5", "p", at).action.amount, 5);
  assert.equal(parse("運氣", "p", at).action.type, "exert");
});

// ---------- money, shops, bank, equipment ----------

test("buy food at the inn, eat it; buy a sword at the smithy, wield it, practise with it", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  assert.equal(m.money, 300);
  p.x = -2; p.y = -3; // 客店
  assert.equal(g.apply({ type: "buy", player: "p", item: "tiejian" }).ok, false, "the inn sells no swords");
  assert.equal(g.apply({ type: "buy", player: "p", item: "mantou", count: 2 }).ok, true);
  assert.equal(m.money, 280);
  m.qi.cur = 10;
  assert.equal(g.apply({ type: "eat", player: "p", item: "mantou" }).ok, true);
  assert.equal(m.qi.cur, 35);
  assert.equal(p.inventory.mantou, 1);
  p.x = 2; p.y = 3; // 鐵匠鋪
  const poor = g.apply({ type: "buy", player: "p", item: "tiejian" });
  assert.equal(poor.ok, false);
  assert.ok(poor.message.includes("不夠"));
  m.money = 1000;
  assert.equal(g.apply({ type: "buy", player: "p", item: "tiejian" }).ok, true);
  assert.equal(m.money, 700);
  assert.equal(g.apply({ type: "wield", player: "p", item: "mantou" }).ok, false);
  m.skills.sword = { lv: 5, pts: 0 }; m.skills.nanxiajian = { lv: 1, pts: 0 }; m.enabled.sword = "nanxiajian"; m.exp = 500;
  assert.ok(g.apply({ type: "practice", player: "p", skill: "sword" }).message.includes("兵器"), "needs a sword in hand");
  assert.equal(g.apply({ type: "wield", player: "p", item: "tiejian" }).ok, true);
  assert.equal(g.fighter("p").weapon.damage, 10);
  assert.equal(g.apply({ type: "practice", player: "p", skill: "sword" }).ok, true);
  // selling the last one takes it out of your hand
  assert.equal(g.apply({ type: "sell", player: "p", item: "tiejian" }).ok, true);
  assert.equal(m.wield, undefined);
  assert.equal(g.fighter("p").weapon, undefined);
});

test("shops buy materials for half price; worthless things are refused", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  p.x = -2; p.y = 3; // 雜貨鋪
  p.inventory.iron = 3; p.inventory.planks = 1;
  assert.equal(g.apply({ type: "sell", player: "p", item: "iron", count: 3 }).ok, true);
  assert.equal(p.martial.money, 360);
  assert.equal(g.apply({ type: "sell", player: "p", item: "planks" }).ok, true, "1 文 each");
  p.inventory.sand = 1; // price 2 -> 1 文
  assert.equal(g.apply({ type: "sell", player: "p", item: "sand" }).ok, true);
  p.x = 0; p.y = 0;
  p.inventory.iron = 1;
  assert.equal(g.apply({ type: "sell", player: "p", item: "iron" }).ok, false, "nobody buys on the square");
});

test("the 錢莊 keeps money safe through death", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  assert.equal(g.apply({ type: "deposit", player: "p", amount: 100 }).ok, false, "not at a bank");
  p.x = 2; p.y = -3; // 錢莊
  assert.equal(g.apply({ type: "deposit", player: "p", amount: 1000 }).ok, false);
  assert.equal(g.apply({ type: "deposit", player: "p", amount: 200 }).ok, true);
  assert.deepEqual([m.money, m.bank], [100, 200]);
  assert.equal(g.apply({ type: "withdraw", player: "p", amount: "all" }).ok, true);
  assert.deepEqual([m.money, m.bank], [300, 0]);
  g.apply({ type: "deposit", player: "p", amount: "all" });
  // die to the 猾褢
  const beast = g.npcs.get("huahuai");
  p.x = beast.x; p.y = beast.y;
  for (let i = 0; i < 400 && p.x !== 5; i++) g.apply({ type: "tick", player: "p" });
  assert.deepEqual([m.money, m.bank], [0, 300]);
});

test("armour lowers damage; 金創藥 mends injuries", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  p.inventory.pijia = 1; p.inventory.jinchuang = 1;
  assert.equal(g.apply({ type: "wear", player: "p", item: "pijia" }).ok, true);
  assert.equal(g.fighter("p").armor, 5);
  assert.equal(g.apply({ type: "remove", player: "p" }).ok, true);
  assert.equal(g.fighter("p").armor, 0);
  m.qi.eff = 40; m.qi.cur = 30;
  assert.equal(g.apply({ type: "eat", player: "p", item: "jinchuang" }).ok, true);
  assert.equal(m.qi.eff, 90);
  assert.equal(m.qi.cur, 50);
});

test("killing the bandit pays; crafted swords use iron", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  m.exp = 300; m.skills.unarmed = { lv: 40, pts: 0 }; m.skills.dodge = { lv: 40, pts: 0 }; m.skills.parry = { lv: 40, pts: 0 };
  const bandit = g.npcs.get("shanzei");
  p.x = bandit.x; p.y = bandit.y;
  for (let i = 0; i < 300 && !bandit.dead; i++) { m.qi.cur = m.qi.max; m.qi.eff = m.qi.max; g.apply({ type: "tick", player: "p" }); }
  assert.ok(bandit.dead);
  assert.equal(m.money, 300 + 180);
  p.inventory.iron = 3; p.inventory.planks = 1;
  const no = g.apply({ type: "craft", player: "p", recipe: "tiejian" });
  assert.equal(no.ok, false, "a sword needs 鍛造");
  assert.ok(no.message.includes("張鐵匠"), "says who teaches it");
  m.skills.craft = { lv: 10, pts: 0 }; m.skills.smithing = { lv: 6, pts: 0 }; // 6 + 10 / 2 = 11
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "tiejian" }).ok, true);
  assert.equal(Object.keys(p.inventory).filter((x) => x.split("~")[0] === "tiejian").length, 1); // (a lucky hand makes a finer one)
});

test("機關: a 捕獸夾 set where a beast roams holds it; 藥理 turns herbs into medicine", () => {
  const g = new Game("traps");
  const p = hero(g);
  const m = p.martial;
  m.skills.craft = { lv: 10, pts: 0 }; m.skills.jiguan = { lv: 3, pts: 0 }; m.skills.pharmacy = { lv: 3, pts: 0 };
  p.inventory.iron = 1; p.inventory.planks = 1; p.inventory.caoyao = 3;
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "jiazi" }).ok, true);
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "jinchuang" }).ok, true);
  assert.equal(p.inventory.jinchuang, 1);
  const dog = g.npcs.get("xingxing");
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g.world.get(dog.x + dx, dog.y + dy) !== "water") g.world.set(dog.x + dx, dog.y + dy, "trap");
  let caught = false;
  for (let i = 0; i < 400 && !caught; i++) { const r = g.apply({ type: "tick", player: "p" }); if ((r.events ?? []).some((e) => e.text.includes("捕獸夾"))) caught = true; }
  assert.ok(caught, "the beast stepped on a trap");
  assert.ok(dog.m.stun > 0, "and is held");
});

test("every 技藝 is a family like 武功: 針灸 on 基本醫術 draws poison; using an art trains it and its basic", async () => {
  const { C } = await import("../dist/shared/content.js");
  for (const s of C.skills.list().filter((x) => x.art && x.basic)) assert.ok(C.skills.get(s.basic[0])?.art, `${s.id} sits on a basic 技藝`);
  const g = new Game("arts");
  const p = hero(g);
  const m = p.martial;
  m.jing.cur = m.jing.max = 500;
  m.skills.medicine = { lv: 10, pts: 0 }; // half of it (5) counts towards 針灸: not enough
  m.conditions = { poison: 50 };
  g.apply({ type: "heal", player: "p" });
  assert.ok(m.conditions.poison, "基本醫術 alone does not draw poison");
  m.skills.zhenjiu = { lv: 5, pts: 0 }; // 5 + 10 / 2 = 10
  const r = g.apply({ type: "heal", player: "p" });
  assert.ok(r.message.includes("逼走"), r.message);
  assert.equal(m.conditions.poison, undefined);
  assert.ok(m.skills.zhenjiu.pts > 0 || m.skills.zhenjiu.lv > 5, "針灸 trained by use");
});

test("飽食加成: a meal leaves one small benefit for a while; tea helps learning; nothing is lost by not eating", () => {
  const g = new Game("meals");
  const p = hero(g);
  const m = p.martial;
  p.inventory.qingcha = 1; p.inventory.shaoji = 1;
  const r = g.apply({ type: "eat", player: "p", item: "qingcha" });
  assert.ok(r.message.includes("神清氣爽") || r.message.includes("學什麼都特別快"));
  assert.equal(m.meal.id, "tea");
  g.apply({ type: "eat", player: "p", item: "shaoji" });
  assert.equal(m.meal.id, "feast", "a new meal replaces the old one");
  m.qi.cur = 10;
  g.apply({ type: "tick", player: "p" });
  assert.ok(m.qi.cur > 10);
  g.apply({ type: "tick", player: "p", n: 300 });
  assert.equal(m.meal, undefined, "it wears off");
});

test("dug ore veins and trees grow back after a while, unless built over", () => {
  const g = new Game("regrow");
  const p = hero(g);
  // an ore vein next to the player, out of town
  let spot = null;
  for (let r = 10; r < 200 && !spot; r++) for (let x = -r; x <= r && !spot; x++) for (const y of [-r, r]) if (!spot && g.world.base(x, y) === "ore" && !g.world.isTown(x, y)) spot = { x, y };
  assert.ok(spot, "found ore");
  p.x = spot.x + 1; p.y = spot.y; p.character.attrs.str = 20;
  let r;
  for (let i = 0; i < 6; i++) { r = g.apply({ type: "dig", player: "p", x: spot.x, y: spot.y }); if (g.world.get(spot.x, spot.y) !== "ore") break; }
  assert.equal(g.world.get(spot.x, spot.y), "dirt");
  assert.ok(p.inventory.iron >= 1);
  g.apply({ type: "tick", player: "p", n: 300 });
  assert.equal(g.world.get(spot.x, spot.y), "dirt", "not yet");
  g.apply({ type: "tick", player: "p", n: 300 });
  assert.equal(g.world.get(spot.x, spot.y), "ore", "the vein is back");
  assert.equal(Game.load(JSON.parse(JSON.stringify(g.save()))).regrow.size, 0);
});

test("引導劇情 and 天命: a newcomer is led step by step; a 天命 is drawn at birth and opens its own errands", async () => {
  const { C } = await import("../dist/shared/content.js");
  const { drawDestiny } = await import("../dist/shared/game.js");
  const seen = new Set();
  for (let r = 0; r < 400; r++) seen.add(drawDestiny(r, "阿明"));
  assert.ok(seen.size >= 5, "many 天命 come up");
  assert.equal(drawDestiny(42, "阿明"), drawDestiny(42, "阿明"), "the same roll and name give the same 天命");
  const g = new Game("guide");
  const p = hero(g);
  const m = p.martial;
  assert.ok(C.destinies.has(p.character.destiny));
  // step 1: 店小二 sends you to the 武館
  const inn = g.world.places.findRoom("inn"), wuguan = g.world.places.findRoom("wuguan");
  p.x = inn.x; p.y = inn.y;
  assert.ok(g.apply({ type: "quest", player: "p", target: "店小二" }).message.includes("初到青石鎮"));
  p.x = wuguan.x; p.y = wuguan.y; g.visited(p);
  // reported on the spot, to the one he was sent to (2026-12-23): not back to the inn first
  assert.equal(C.quests.get("guide-arrive").reportTo, "wangjiaotou");
  assert.match(g.apply({ type: "report", player: "p" }).message, /王教頭/);
  assert.equal(p.inventory.mantou, 2);
  // step 2: a skill goal
  assert.ok(g.apply({ type: "quest", player: "p", target: "王教頭" }).message.includes("打好根基"));
  assert.equal(g.apply({ type: "report", player: "p" }).ok, false, "not yet level 3");
  m.skills.unarmed = { lv: 3, pts: 0 };
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  // a 天命 errand is only for those born with it
  p.character.destiny = "pingfan";
  m.quests.done["smith-iron"] = 1;
  const smith = g.npcs.get("zhangtiejiang");
  p.x = smith.x; p.y = smith.y;
  assert.equal(g.questOpen(p, C.quests.get("destiny-smith")), false);
  p.character.destiny = "jiangxin";
  assert.equal(g.questOpen(p, C.quests.get("destiny-smith")), true);
});

test("crafts are learnt and trained like 武功: basic for anyone, trades from 張鐵匠 / 楊老闆, 修士 crafts wait for 仙緣", () => {
  const g = new Game("crafts");
  const p = hero(g);
  const m = p.martial;
  m.jing.cur = m.jing.max = 1000;
  const smith = g.npcs.get("zhangtiejiang");
  p.x = smith.x; p.y = smith.y;
  assert.equal(g.apply({ type: "learn", player: "p", target: "張鐵匠", skill: "craft", times: 3 }).ok, true, "basic craft for anyone");
  assert.equal(g.apply({ type: "learn", player: "p", target: "張鐵匠", skill: "smithing", times: 3 }).ok, true, "a trade he teaches");
  assert.equal(g.apply({ type: "learn", player: "p", target: "張鐵匠", skill: "carpentry" }).ok, false, "not his trade");
  assert.ok(m.skills.smithing.lv > 0);
  // making things trains the trade, which cannot pass the basic craft
  p.inventory.wood = 20;
  const before = m.skills.craft?.pts ?? 0;
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "planks" }).ok, true, "planks for anyone");
  assert.ok((m.skills.craft.pts ?? 0) > before || m.skills.craft.lv > 0);
  p.inventory.planks = 10;
  m.skills.craft = { lv: 1, pts: 0 }; // half of the basic craft counts too: 0 + 1/2 is still 0
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "floor" }).ok, false, "木地板 needs 木工");
  m.skills.carpentry = { lv: 1, pts: 0 };
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "floor" }).ok, true);
  // 煉器: 修士 only, after 鍛造 30
  m.skills.smithing = { lv: 40, pts: 0 };
  assert.ok(cannotLearnMsg(m, "refining").includes("仙緣"));
  m.cultivator = true;
  assert.equal(cannotLearnMsg(m, "refining"), null);
  // enabling a craft for fighting is refused
  assert.equal(g.apply({ type: "enable", player: "p", basic: "craft", special: "smithing" }).ok, false);
});

test("parser: list, buy, sell, deposit, withdraw, wield, wear, eat", () => {
  const at = { x: 0, y: 0 };
  assert.equal(parse("list", "p", at).kind, "list");
  assert.deepEqual(parse("buy 饅頭 2", "p", at).action, { type: "buy", player: "p", item: "mantou", count: 2 });
  assert.deepEqual(parse("賣 鐵", "p", at).action, { type: "sell", player: "p", item: "iron", count: undefined });
  assert.equal(parse("存 all", "p", at).action.amount, "all");
  assert.equal(parse("withdraw 150", "p", at).action.amount, 150);
  assert.equal(parse("wield 鐵劍", "p", at).action.item, "tiejian");
  assert.equal(parse("著 皮甲", "p", at).action.type, "wear");
  assert.equal(parse("食 燒雞", "p", at).action.item, "shaoji");
  assert.equal(parse("unwield", "p", at).action.type, "unwield");
});

// ---------- free-form commands ----------

test("commands without spaces, in everyday order, with Chinese numbers and partial names", async () => {
  const { normalize, parseNumber, takeCount, teachWord, verbOf } = await import("../dist/shared/commands.js");
  const at = { x: 0, y: 0 };
  const inn = { people: ["店小二", "xiao er", "xiaoer", "waiter", "展昭", "南俠", "南俠展昭", "zhan zhao", "zhanzhao", "zhan"] };
  const a = (line, ctx = inn) => parse(line, "p", at, ctx).action;
  assert.deepEqual(a("打展昭"), { type: "fight", player: "p", target: "展昭" });
  assert.deepEqual(a("殺野狗", {}), { type: "kill", player: "p", target: "野狗" });
  assert.deepEqual(a("問展昭御貓"), { type: "ask", player: "p", target: "展昭", topic: "御貓" });
  assert.deepEqual(a("向展昭打聽御貓"), { type: "ask", player: "p", target: "展昭", topic: "御貓" });
  assert.deepEqual(a("向說書先生打聽五鼠", {}), { type: "ask", player: "p", target: "說書先生", topic: "五鼠" });
  assert.deepEqual(a("ask xiao er about 展昭"), { type: "ask", player: "p", target: "xiao er", topic: "展昭" });
  assert.deepEqual(a("同王教頭比試", {}), { type: "fight", player: "p", target: "王教頭" });
  assert.deepEqual(a("拜展昭為師"), { type: "apprentice", player: "p", target: "展昭" });
  assert.deepEqual(a("學王教頭基本拳腳十次", { people: ["王教頭"] }), { type: "learn", player: "p", target: "王教頭", skill: "unarmed", times: 10 });
  assert.deepEqual(a("跟展昭學劍"), { type: "learn", player: "p", target: "展昭", skill: "sword", times: undefined });
  assert.deepEqual(a("學劍 from 展昭"), { type: "learn", player: "p", target: "展昭", skill: "sword", times: undefined });
  assert.deepEqual(a("練劍十次"), { type: "practice", player: "p", skill: "sword", times: 10 });
  assert.deepEqual(a("打坐30"), { type: "dazuo", player: "p", amount: 30 });
  assert.deepEqual(a("打坐 三十"), { type: "dazuo", player: "p", amount: 30 });
  assert.deepEqual(a("買兩個饅頭"), { type: "buy", player: "p", item: "mantou", count: 2 });
  assert.deepEqual(a("我想買饅頭"), { type: "buy", player: "p", item: "mantou", count: undefined });
  assert.deepEqual(a("食饅"), { type: "eat", player: "p", item: "mantou" });
  assert.deepEqual(a("存全部"), { type: "deposit", player: "p", amount: "all" });
  assert.equal(a("去北").dir, "n");
  assert.equal(a("向東行").dir, "e");
  assert.equal(a("北面").dir, "n");
  assert.equal(a("ｎ").dir, "n", "full-width letters");
  assert.equal(a("放木板北").item, "planks");
  assert.equal(a("掘東").type, "dig");
  assert.equal(parseNumber("一百五十"), 150);
  assert.equal(parseNumber("兩"), 2);
  assert.deepEqual(takeCount("饅頭 3"), { text: "饅頭", n: 3 });
  assert.equal(normalize("請幫我睇吓啦！"), "睇吓");
  // unknown: guesses, then the chosen guess teaches the word
  const u = parse("揍展昭", "p", at, inn);
  assert.equal(u.kind, "unknown");
  assert.equal(u.word, "揍");
  assert.ok(u.options.some((o) => o.verb === "fight" && o.line === "fight 展昭"));
  assert.equal(teachWord("揍", "fight"), true);
  assert.equal(verbOf("揍"), "fight");
  assert.deepEqual(a("揍展昭"), { type: "fight", player: "p", target: "展昭" });
  assert.equal(teachWord("殺", "fight"), false, "a word with another meaning is not taken");
  assert.ok(parse("kil 野狗", "p", at).message.includes("kill"), "did you mean");
});

test("part of a name finds the one person who fits", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  p.x = -2; p.y = -3; // 客店: 店小二 and 展昭
  assert.ok(g.apply({ type: "ask", player: "p", target: "展", topic: "南俠" }).ok);
  assert.ok(g.apply({ type: "ask", player: "p", target: "小二", topic: "消息" }).ok);
});

// ---------- sect grounds (world generation 4) ----------

test("the new masters: 丁兆蘭 wants 敏捷, 盧方 experience, 白玉堂 悟性", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const at = (x, y) => { p.x = x; p.y = y; };
  const attrs = p.character.attrs;
  const room = (r) => g.world.places.findRoom(r);
  at(room("mh_hall").x, room("mh_hall").y);
  attrs.dex = 12;
  assert.ok(g.apply({ type: "apprentice", player: "p", target: "丁兆蘭" }).message.includes("手腳太慢"));
  attrs.dex = 16;
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "丁兆蘭" }).ok, true);
  p.martial.exp = 200; p.martial.pot = 300;
  assert.equal(g.apply({ type: "learn", player: "p", target: "丁兆蘭", skill: "mohuajian", times: 5 }).ok, true);
  assert.ok(p.martial.skills.mohuajian.lv > 0);
  const g2 = new Game("jianghu");
  const q = hero(g2);
  ({ x: q.x, y: q.y } = g2.world.places.findRoom("xk_hall"));
  assert.ok(g2.apply({ type: "apprentice", player: "p", target: "盧方" }).message.includes("三百"));
  q.martial.exp = 300;
  assert.equal(g2.apply({ type: "apprentice", player: "p", target: "鑽天鼠" }).ok, true);
  const g3 = new Game("jianghu");
  const r = hero(g3);
  ({ x: r.x, y: r.y } = g3.world.places.findRoom("xk_bai"));
  r.character.attrs.wis = 16;
  assert.equal(g3.apply({ type: "apprentice", player: "p", target: "白玉堂" }).ok, false);
  r.character.attrs.wis = 18;
  assert.equal(g3.apply({ type: "apprentice", player: "p", target: "錦毛鼠" }).ok, true);
});

test("茉花村 sells fish and tea", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  ({ x: p.x, y: p.y } = g.world.places.findRoom("mh_fisher"));
  assert.equal(g.apply({ type: "buy", player: "p", item: "xianyu" }).ok, true);
  ({ x: p.x, y: p.y } = g.world.places.findRoom("mh_tea"));
  assert.equal(g.apply({ type: "buy", player: "p", item: "qingcha" }).ok, true);
  p.martial.jing.cur = 10;
  g.apply({ type: "eat", player: "p", item: "qingcha" });
  assert.equal(p.martial.jing.cur, 35);
});

// ---------- quests ----------

test("王教頭's errand: three wild dogs, then report for the reward; the next one opens", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  m.quests = { done: { "guide-arrive": 1, "guide-basics": 1, "guide-wood": 1, "guide-temple": 1, "guide-dodge": 1 } }; // the newcomer's steps are done
  p.x = -5; p.y = 2; // 武館
  const r = g.apply({ type: "ask", player: "p", target: "王教頭", topic: "任務" });
  assert.equal(r.ok, true);
  assert.ok(r.message.includes("野狗"));
  assert.equal(cur(m).id, "wang-dogs");
  assert.equal(g.apply({ type: "quest", player: "p", target: "店小二" }).ok, false, "not here");
  assert.ok(g.apply({ type: "report", player: "p" }).message.includes("0/3"));
  m.skills.unarmed = { lv: 30, pts: 0 }; m.skills.dodge = { lv: 30, pts: 0 }; m.exp = 50;
  const dog = g.npcs.get("yegou");
  for (let k = 0; k < 3; k++) {
    p.x = dog.x; p.y = dog.y;
    g.apply({ type: "kill", player: "p", target: "野狗" });
    for (let i = 0; i < 200 && !dog.dead; i++) { m.qi.cur = m.qi.max; m.qi.eff = m.qi.max; g.apply({ type: "tick", player: "p" }); }
    for (let i = 0; i < 50 && dog.dead; i++) g.apply({ type: "tick", player: "p" });
  }
  assert.equal(cur(m).progress, 3);
  p.x = -5; p.y = 2;
  const exp = m.exp, money = m.money;
  const done = g.apply({ type: "report", player: "p" });
  assert.equal(done.ok, true, done.message);
  assert.equal(m.exp, exp + 30);
  assert.equal(m.money, money + 50);
  assert.equal(m.quests.done["wang-dogs"], 1);
  assert.equal(cur(m), undefined);
  assert.ok(g.apply({ type: "quest", player: "p", target: "王教頭" }).message.includes("狌狌"), "the next errand");
});

test("bring and visit errands; repeatable ones come again; give up", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  m.quests = { done: { "guide-arrive": 1, "guide-basics": 1, "guide-wood": 1, "guide-temple": 1 } };
  p.x = -2; p.y = -3; // 客店
  assert.equal(g.apply({ type: "quest", player: "p", target: "店小二" }).ok, true);
  assert.equal(g.apply({ type: "report", player: "p" }).ok, false);
  p.inventory.wood = 6;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.wood, 1);
  assert.equal(g.apply({ type: "quest", player: "p", target: "小二" }).ok, true, "again");
  assert.equal(g.apply({ type: "giveup", player: "p" }).ok, true);
  // visit: 說書先生 sends you to 茉花村
  p.x = 5; p.y = -2;
  assert.equal(g.apply({ type: "quest", player: "p", target: "說書先生" }).ok, true);
  const hall = g.world.places.findRoom("mh_hall");
  p.x = hall.x; p.y = hall.y - 1;
  const r = g.apply({ type: "move", player: "p", dir: "s" }); // into 丁家莊大廳
  assert.ok(r.events.some((e) => e.to === "p" && e.text.includes("交差")));
  p.x = 5; p.y = -2;
  assert.equal(g.apply({ type: "report", player: "p", target: "說書先生" }).ok, true);
  assert.equal(m.quests.done["storyteller-mohua"], 1);
});

test("some errands wait for experience; parser for quest words", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  p.x = -2; p.y = -3;
  // (nobody is refused for his level, only told: owner 2026-12-31)
  assert.match(g.apply({ type: "quest", player: "p", target: "展昭" }).message, /差距|比你/); assert.equal(p.martial.quests.list.length, 1);
  const at = { x: 0, y: 0 };
  assert.equal(parse("任務", "p", at).kind, "quest");
  assert.deepEqual(parse("向王教頭攞任務", "p", at).action, { type: "quest", player: "p", target: "王教頭" });
  assert.equal(parse("問王教頭任務", "p", at, { people: ["王教頭"] }).action.topic, "任務");
  assert.equal(parse("交差", "p", at).action.type, "report");
  assert.equal(parse("放棄任務", "p", at).action.type, "giveup");
});

// ---------- NPC reactions ----------

test("NPCs react: words, gestures, fights, deaths, disciples, pairs; once-only and cooldowns hold", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  const seen = (r, who = "p") => (r.events ?? []).filter((e) => e.to === who || (e.at && !(e.not ?? []).includes(who))).map((e) => e.text).join("\n");
  // 白玉堂 hates cats
  p.x = q.x = g.npcs.get("baiyutang").x; p.y = q.y = g.npcs.get("baiyutang").y;
  const cat = g.apply({ type: "say", player: "p", text: "展昭係御貓" });
  assert.ok(cat.message.includes("你說"));
  assert.ok(seen(cat).includes("誰在那裡提那隻貓"));
  assert.ok(seen(cat, "q").includes("阿明說"), "others hear it");
  assert.equal(g.npcs.get("baiyutang").m.fight.target, "p");
  assert.equal(g.npcs.get("baiyutang").m.fight.kill, false, "only a bout");
  assert.equal(seen(g.apply({ type: "say", player: "q", text: "貓" })).includes("提那隻貓"), false, "cooldown / already fighting");
  // 說書先生 tells a story when asked
  p.x = 5; p.y = -2;
  assert.ok(seen(g.apply({ type: "say", player: "p", text: "講古啦" })).includes("話說"));
  // a fight at the inn makes 店小二 shout
  p.x = -2; p.y = -3;
  const f = g.apply({ type: "fight", player: "p", target: "展昭" });
  assert.ok(seen(f).includes("打壞東西要賠"));
  g.apply({ type: "halt", player: "p" });
  // killing a townsman in front of a hero makes the hero attack
  const m = p.martial;
  m.skills.unarmed = { lv: 200, pts: 0 }; m.exp = 100000;
  p.x = -5; p.y = 2; // 武館: 王教頭 (武師, not 鎮民 victim for heroes? he is 鎮民 too)
  const og = g.npcs.get("ouyangchun"); og.x = -5; og.y = 2; // bring 北俠 over for the test
  g.apply({ type: "kill", player: "p", target: "王教頭" });
  let avenged = false;
  for (let i = 0; i < 300 && !avenged; i++) {
    m.qi.cur = m.qi.max; m.qi.eff = m.qi.max;
    const r = g.apply({ type: "tick", player: "p" });
    if (seen(r).includes("討個公道")) avenged = true;
  }
  assert.ok(avenged, "北俠 steps in (and may end the fight in one blow, so his bout is not checked here)");
});

test("disciples get special welcomes, once; 王教頭 mends the hurt", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  p.martial.master = "baiyutang";
  const hall = g.npcs.get("baiyutang"); p.x = g.npcs.get("lufang")?.x ?? hall.x; p.y = (g.npcs.get("lufang")?.y ?? hall.y) + 1;
  const money = p.martial.money;
  const r = g.apply({ type: "move", player: "p", dir: "n" }); // into 盧家莊正廳
  assert.ok(r.events.some((e) => e.to === "p" && e.text.includes("五弟肯收徒弟")));
  assert.equal(p.martial.money, money + 200);
  g.apply({ type: "move", player: "p", dir: "s" });
  const again = g.apply({ type: "move", player: "p", dir: "n" });
  assert.equal((again.events ?? []).some((e) => e.text.includes("五弟肯收徒弟")), false, "only once");
  p.x = -5; p.y = 1;
  p.martial.qi.cur = 10; p.martial.qi.eff = 50;
  g.apply({ type: "move", player: "p", dir: "s" }); // into 武館
  assert.ok(p.martial.qi.cur > 10 && p.martial.qi.eff > 50);
});

test("night people: 更夫 walks the streets and 聶隱娘 appears only at night", () => {
  const g = new Game("jianghu");
  hero(g);
  const nie = g.npcs.get("nieyinniang");
  assert.equal(g.npcsAt(nie.x, nie.y).some((n) => n.s.id === "nieyinniang"), false, "not by day");
  for (let i = 0; i < 160; i++) g.apply({ type: "tick", player: "p" }); // into the night
  assert.ok(g.npcsAt(nie.x, nie.y).some((n) => n.s.id === "nieyinniang"), "there at night");
  const geng = g.npcs.get("gengfu");
  const start = [geng.x, geng.y];
  let moved = false;
  for (let i = 0; i < 40; i++) { g.apply({ type: "tick", player: "p" }); if (geng.x !== start[0] || geng.y !== start[1]) moved = true; }
  assert.ok(moved, "the watchman walks");
  assert.equal(g.world.isTown(geng.x, geng.y), true, "and stays in town");
});

test("reactions replay exactly (say and emote are journaled)", () => {
  const g = new Game("jianghu");
  hero(g, "local");
  const p = g.players.get("local");
  let t = 0;
  const act = (a) => g.apply({ ...a, player: "local" }, (t += 2000));
  for (const d of ["n", "n", "n", "w", "w"]) act({ type: "move", dir: d });
  act({ type: "say", text: "好肚餓" });
  act({ type: "emote", text: "拱手" });
  for (let i = 0; i < 50; i++) act({ type: "tick" });
  assert.deepEqual([p.x, p.y], [-2, -3]);
  const save = JSON.parse(JSON.stringify(g.save()));
  const v = verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim: save.players[0] });
  assert.equal(v.ok, true, v.reason);
});

// ---------- gen 5: towns fixed, sect grounds placed by the seed ----------

test("gen 5: the town stays put, sect grounds move with the seed, and a road always leads there", () => {
  const where = (seed) => Object.fromEntries(new Game(seed).world.places.where().map((p) => [p.id, [p.x, p.y, p.kind]]));
  const a = where("jianghu"), b = where("dragon"), a2 = where("jianghu");
  assert.deepEqual(a, a2, "same seed, same places");
  assert.deepEqual(a["qingshi-6"], [0, 0, "town"]);
  assert.deepEqual(b["qingshi-6"], [0, 0, "town"], "towns are fixed");
  assert.notDeepEqual(a["mohuacun-5"], b["mohuacun-5"], "sects move with the seed");
  assert.notDeepEqual(a["xiankongdao-5"], b["xiankongdao-5"]);
  // walk there: find a path over walkable tiles from the square to each sect's hall
  for (const seed of ["jianghu", "dragon", "hello", "tiger", "1", "abc"]) {
    const g = new Game(seed);
    for (const room of ["mh_hall", "xk_hall"]) {
      const goal = g.world.places.findRoom(room);
      assert.ok(goal, `${seed}: ${room}`);
      const seen = new Set(["0,0"]);
      const queue = [[0, 0]];
      let found = false;
      while (queue.length && !found) {
        const [x, y] = queue.shift();
        if (x === goal.x && y === goal.y) { found = true; break; }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
          if (seen.has(k) || Math.abs(nx) > 90 || Math.abs(ny) > 90) continue;
          seen.add(k);
          if (["road", "lane", "square", "gate", "pier", "hall", "hut", "cave", "inn", "bank", "store", "smithy", "wuguan", "teahouse", "temple"].includes(g.world.get(nx, ny))
            && g.world.isTown(nx, ny)) queue.push([nx, ny]);
        }
      }
      assert.ok(found, `${seed}: road to ${room}`);
    }
    // their people live there
    assert.deepEqual(g.npcsAt(g.world.places.findRoom("xk_hall").x, g.world.places.findRoom("xk_hall").y).map((n) => n.s.id), ["lufang"]);
  }
});

// ---------- social gestures and nicknames ----------

test("笑昭哥: social gestures find people by nickname, others see it, reactions answer", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  p.x = q.x = -2; p.y = q.y = -3; // 客店
  const at = { x: 0, y: 0 };
  assert.deepEqual(parse("笑昭哥", "p", at).action, { type: "social", player: "p", social: "smile", target: "昭哥" });
  assert.equal(parse("smile 展昭", "p", at).action.social, "smile");
  assert.equal(parse("deepbow", "p", at).action.social, "deepbow");
  const r = g.apply(parse("笑昭哥", "p", at).action);
  assert.equal(r.ok, true, r.message);
  assert.equal(r.message, "你對著展昭笑了一笑。");
  assert.ok(r.events.some((e) => e.at && !e.not.includes("q") && e.text === "阿明對著展昭笑了一笑。"));
  const b = g.apply(parse("拱手展爺", "p", at).action);
  assert.ok(b.events.some((e) => e.to === "p" && e.text.includes("還禮")), "a bow gets a bow back");
  const toQ = g.apply(parse("揮手阿強", "p", at).action);
  assert.ok(toQ.events.some((e) => e.to === "q" && e.text === "阿明向你揮揮手。"));
  assert.equal(g.apply(parse("笑包公", "p", at).action).ok, false, "nobody by that name here");
  assert.equal(g.apply(parse("嘆氣", "p", at).action).message, "你嘆了一口氣。");
  // nicknames elsewhere too
  assert.equal(g.apply({ type: "ask", player: "p", target: "昭哥", topic: "南俠" }).ok, true);
});

// ---------- traits from the description ----------

test("trait reading: scores not single words, negation, hidden traits need several kinds of wording and help learning", async () => {
  const { readTraits } = await import("../dist/shared/character.js");
  assert.deepEqual(readTraits("高大").traits, [], "one ordinary word is not enough");
  assert.deepEqual(readTraits("高大魁梧").traits, ["shenli"], "two are");
  assert.deepEqual(readTraits("他不算高大，也不魁梧").traits, [], "negated words do not count");
  assert.equal(readTraits("黑衣").hidden, undefined, "a hidden trait is never one or two characters");
  assert.equal(readTraits("一身黑衣，總在夜裡出沒，來去無蹤，走路一點腳步聲都沒有").hidden, "yexing");
  assert.equal(readTraits("夜裡出沒，夜裡出沒，夜裡出沒，月亮很圓").hidden, undefined, "needs more than one kind of wording");
  const g = new Game("hidden");
  const a = g.addPlayer("a", "甲"), b = g.addPlayer("b", "乙");
  g.apply({ type: "create", player: "a", name: "甲", race: "human", gender: "male", roll: 7 });
  const r = g.apply({ type: "create", player: "b", name: "乙", race: "human", gender: "male", roll: 7, desc: "一身黑衣，總在夜裡出沒，來去無蹤，走路一點腳步聲都沒有" });
  assert.ok(!r.message.includes("夜行者"), "never named");
  assert.equal(b.character.hidden, "yexing");
  const { mealGain } = await import("../dist/shared/game.js");
  assert.ok(mealGain(b.martial, 10, b.character, "stealth") > mealGain(a.martial, 10, a.character, "stealth"), "learns 潛蹤術 faster");
  assert.equal(mealGain(b.martial, 10, b.character, "unarmed"), 10, "but not everything");
});

test("a description brings out up to two traits, the strongest first; fixed the first time only", async () => {
  const { findTraits } = await import("../dist/shared/character.js");
  assert.deepEqual(findTraits("一個虎背熊腰嘅大漢，眼神機靈，身手輕盈。"), ["shenli", "congming"], "two at most, in order");
  assert.deepEqual(findTraits("身手輕盈，但係虎背熊腰"), ["qingying", "shenli"]);
  assert.deepEqual(findTraits("平平無奇"), []);
  const g = new Game("jianghu");
  const plain = g.addPlayer("a", "甲");
  g.apply({ type: "create", player: "a", name: "甲", race: "human", gender: "male", roll: 42 });
  const p = g.addPlayer("p", "乙");
  const r = g.apply({ type: "create", player: "p", name: "乙", race: "human", gender: "male", roll: 42, desc: "虎背熊腰，力大無窮，性情沉穩，眼神機靈" });
  assert.ok(r.message.includes("天生神力") && r.message.includes("心如止水"));
  assert.equal(p.character.attrs.str, plain.character.attrs.str + 1);
  assert.equal(p.character.attrs.cps, plain.character.attrs.cps + 1);
  assert.equal(p.character.attrs.wis, plain.character.attrs.wis, "third trait does not count");
  assert.equal(p.martial.qi.max, plain.martial.qi.max + 2, "pools follow the attributes");
  // later descriptions change the text, not the traits
  g.apply({ type: "describe", player: "p", text: "膽大豪氣" });
  assert.deepEqual(p.character.traits, ["shenli", "zhishui"]);
  // someone who skipped it gets their traits on their first description
  assert.equal(plain.character.traits, undefined);
  const qi = plain.martial.qi.max;
  const d = g.apply({ type: "describe", player: "a", text: "一身傷疤" });
  assert.ok(d.message.includes("銅皮鐵骨"));
  assert.equal(plain.martial.qi.max, qi + 2);
  g.apply({ type: "describe", player: "a", text: "聰明伶俐" });
  assert.deepEqual(plain.character.traits, ["tiegu"]);
  // and it replays
  const save = JSON.parse(JSON.stringify(g.save()));
  const g2 = new Game(save.seed, save.gen);
  g2.addPlayer("a", "甲"); g2.addPlayer("p", "乙");
  for (const e of save.journal) g2.apply(e.a, e.t);
  assert.deepEqual(g2.players.get("a").character, plain.character);
});

// ---------- ES2: things on the ground, bags, giving, doors ----------

test("get, drop, put in a bag, give to people and NPCs", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  const at = { x: 0, y: 0 };
  const run = (line, who = "p") => g.apply(parse(line, who, at, { people: ["阿強", "店小二"] }).action);
  p.inventory.mantou = 3; p.inventory.budai = 1;
  assert.equal(run("放低兩個饅頭").ok, true);
  assert.equal(p.inventory.mantou, 1);
  assert.deepEqual(g.ground.get("0,0"), { mantou: 2 });
  assert.equal(run("執饅頭", "q").ok, true, "anyone can pick it up");
  assert.equal(q.inventory.mantou, 1);
  assert.equal(run("get all", "q").ok, true);
  assert.equal(g.ground.has("0,0"), false);
  assert.equal(run("放饅頭入布袋").ok, true);
  assert.deepEqual(p.bags.budai, { mantou: 1 });
  assert.equal(p.inventory.mantou, undefined);
  assert.equal(run("drop 布袋").ok, false, "empty it first");
  assert.equal(run("get 饅頭 from 布袋").ok, true);
  assert.equal(p.inventory.mantou, 1);
  assert.equal(run("俾阿強饅頭").ok, true);
  assert.equal(q.inventory.mantou, 3);
  const money = q.martial.money;
  assert.equal(run("送阿強100文").ok, true);
  assert.equal(q.martial.money, money + 100);
  p.x = -2; p.y = -3;
  p.inventory.mantou = 1;
  assert.equal(g.apply({ type: "give", player: "p", target: "店小二", item: "mantou" }).ok, true);
  // saved and loaded
  run("放低布袋");
  const g2 = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.deepEqual(g2.ground.get("-2,-3"), { budai: 1 });
});

test("beasts leave things behind", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  m.skills.unarmed = { lv: 60, pts: 0 }; m.exp = 100;
  let drops = 0;
  const dog = g.npcs.get("yegou");
  for (let k = 0; k < 6; k++) {
    p.x = dog.x; p.y = dog.y;
    g.apply({ type: "kill", player: "p", target: "野狗" });
    for (let i = 0; i < 200 && !dog.dead; i++) { m.qi.cur = m.qi.max; m.qi.eff = m.qi.max; g.apply({ type: "tick", player: "p" }); }
    drops = g.ground.get(`${dog.x},${dog.y}`)?.goupi ?? drops;
    for (let i = 0; i < 50 && dog.dead; i++) g.apply({ type: "tick", player: "p" });
  }
  assert.ok(drops >= 1, "some 狗皮 on the ground");
});

test("doors: build one, close it, lock it with a key; locked doors keep people out", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  p.x = q.x = 400; p.y = q.y = 400; // out in the wild, away from any place
  // clear a spot east of p and put a door there
  const x = p.x + 1, y = p.y;
  g.world.set(x, y, "grass"); g.world.set(x + 1, y, "grass");
  p.inventory.mumen = 1;
  assert.equal(g.apply({ type: "place", player: "p", item: "mumen", x, y }).ok, true);
  assert.equal(g.world.get(x, y), "door");
  assert.equal(g.apply({ type: "move", player: "p", dir: "e" }).ok, false, "a closed door blocks");
  assert.equal(g.apply({ type: "door", player: "p", dir: "e", op: "open" }).ok, true);
  assert.equal(g.apply({ type: "move", player: "p", dir: "e" }).ok, true);
  g.apply({ type: "move", player: "p", dir: "e" });
  assert.equal(g.apply({ type: "door", player: "p", dir: "w", op: "close" }).ok, true);
  assert.equal(g.apply({ type: "door", player: "p", dir: "w", op: "lock" }).ok, false, "no key");
  p.inventory.yaoshi = 1;
  assert.equal(g.apply({ type: "door", player: "p", dir: "w", op: "lock" }).ok, true);
  q.x = x - 1; q.y = y;
  assert.ok(g.apply({ type: "door", player: "q", dir: "e", op: "open" }).message.includes("鎖"));
  assert.equal(g.apply({ type: "door", player: "p", dir: "w", op: "unlock" }).ok, true);
  assert.equal(g.apply({ type: "door", player: "q", dir: "e", op: "open" }).ok, true);
  const at = { x: 0, y: 0 };
  assert.deepEqual(parse("開門北", "p", at).action, { type: "door", player: "p", dir: "n", op: "open" });
  assert.equal(parse("閂門 s", "p", at).action.op, "close");
  assert.equal(parse("開鎖東", "p", at).action.op, "unlock");
});

// ---------- ES2: 絕招, conditions, drinks ----------

test("絕招: needs level, 內力 and the right weapon; several blows; cooldown; stun", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  p.x = -5; p.y = 2; // 武館
  assert.ok(g.apply({ type: "perform", player: "p", name: "" }).message.includes("還不會"));
  m.skills.unarmed = { lv: 40, pts: 0 }; m.skills.qiuranquan = { lv: 20, pts: 0 }; m.enabled.unarmed = "qiuranquan"; m.exp = 50000;
  assert.ok(g.apply({ type: "perform", player: "p", name: "醉打金樽", target: "王教頭" }).message.includes("30 級"));
  m.skills.qiuranquan.lv = 35;
  assert.ok(g.apply({ type: "perform", player: "p", name: "醉打金樽", target: "王教頭" }).message.includes("內力"));
  m.neili = 100; m.maxNeili = 100;
  const r = g.apply({ type: "perform", player: "p", name: "醉打", target: "王教頭" });
  assert.equal(r.ok, true, r.message);
  assert.ok(r.events.some((e) => e.to === "p" && e.text.includes("醉打金樽")));
  assert.equal(m.neili, 60);
  assert.equal(m.fight.target, "wangjiaotou");
  assert.equal(g.apply({ type: "perform", player: "p", name: "" }).ok, false, "cooldown");
  // swords need a sword in hand
  m.skills.sword = { lv: 40, pts: 0 }; m.skills.nanxiajian = { lv: 40, pts: 0 }; m.enabled.sword = "nanxiajian";
  for (let i = 0; i < 4; i++) g.apply({ type: "tick", player: "p" });
  assert.ok(g.apply({ type: "perform", player: "p", name: "御貓三撲" }).message.includes("兵器"));
});

test("poison from the 猾褢, cured by 解毒丹; wine makes you drunk; flasks fill and run dry", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  m.conditions = { poison: 5 };
  const qi = m.qi.cur;
  g.apply({ type: "tick", player: "p" });
  assert.ok(m.qi.cur < qi, "poison hurts");
  p.inventory.jiedu = 1;
  assert.equal(g.apply({ type: "eat", player: "p", item: "jiedu" }).ok, true);
  assert.equal(m.conditions?.poison, undefined);
  p.inventory.shaojiu = 1;
  g.apply({ type: "eat", player: "p", item: "shaojiu" });
  assert.ok(m.conditions.drunk > 0);
  for (let i = 0; i < 20; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(m.conditions?.drunk, undefined, "sobered up");
  // fill a flask with wine at the inn, drink it
  p.x = -2; p.y = -3;
  p.inventory.jiudai = 1;
  const money = m.money;
  assert.equal(g.apply({ type: "fill", player: "p", item: "jiudai" }).ok, true);
  assert.equal(m.money, money - 25);
  for (let i = 0; i < 5; i++) assert.equal(g.apply({ type: "eat", player: "p", item: "jiudai" }).ok, true);
  assert.ok(g.apply({ type: "eat", player: "p", item: "jiudai" }).message.includes("空"));
  assert.ok(m.conditions.drunk > 0);
  // checkContent still sound
  const at = { x: 0, y: 0 };
  assert.deepEqual(parse("使出御貓三撲", "p", at).action, { type: "perform", player: "p", name: "御貓三撲" });
  assert.equal(parse("fill 酒袋", "p", at).action.item, "jiudai");
});

// ---------- ES2: team, follow, guard, charge, wimpy, estimate ----------

test("follow and team: followers walk along; teams form when both ask", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  const r = hero(g, "r", "阿珍");
  assert.equal(g.apply({ type: "team", player: "q", op: "with", target: "阿明" }).ok, true);
  assert.equal(q.team, undefined, "not yet");
  assert.equal(g.apply({ type: "team", player: "p", op: "with", target: "阿強" }).ok, true);
  assert.equal(p.team, q.team);
  // 阿強 asked first, so 阿強 leads
  assert.equal(g.apply({ type: "follow", player: "r", target: "阿明" }).ok, true);
  g.apply({ type: "move", player: "q", dir: "e" });
  assert.deepEqual([p.x, p.y], [q.x, q.y], "the team follows its leader");
  assert.deepEqual([r.x, r.y], [q.x, q.y], "and those following them");
  assert.equal(g.apply({ type: "follow", player: "r" }).ok, true);
  g.apply({ type: "move", player: "q", dir: "e" });
  assert.notDeepEqual([r.x, r.y], [q.x, q.y]);
  assert.equal(g.apply({ type: "team", player: "q", op: "leave" }).ok, true);
  assert.equal(q.team, undefined);
});

test("guard takes blows; charge strikes first; wimpy runs away; estimate reads strength", async () => {
  const { estimate } = await import("../dist/shared/rules/party.js");
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  const bandit = g.npcs.get("shanzei");
  p.x = q.x = bandit.x; p.y = q.y = bandit.y;
  g.apply({ type: "guard", player: "q", target: "阿明" });
  let guarded = false;
  for (let i = 0; i < 40; i++) {
    p.martial.qi.cur = p.martial.qi.max; q.martial.qi.cur = q.martial.qi.max;
    const r = g.apply({ type: "tick", player: "p" });
    if ((r.events ?? []).some((e) => e.text.includes("擋在阿明前面"))) guarded = true;
  }
  assert.ok(guarded, "阿強 stepped in");
  // charge
  const g2 = new Game("jianghu");
  const a = hero(g2);
  a.x = -5; a.y = 2;
  const qi = a.martial.qi.cur;
  const c = g2.apply({ type: "charge", player: "p", target: "王教頭" });
  assert.equal(c.ok, true);
  assert.equal(a.martial.qi.cur, qi - 20);
  assert.ok(c.events.some((e) => e.to === "p" && e.text.includes("搶先")));
  // wimpy
  g2.apply({ type: "wimpy", player: "p", percent: 50 });
  a.martial.qi.cur = 5;
  let fled = false;
  for (let i = 0; i < 20 && !fled; i++) { g2.apply({ type: "tick", player: "p" }); fled = !a.martial.fight && !a.martial.faint; }
  assert.ok(fled, "ran away");
  // estimate
  const wang = g2.fighter("wangjiaotou");
  assert.ok(estimate(g2.fighter("p"), wang).includes("王教頭"));
  assert.ok(/高明|遠勝|深不可測/.test(estimate(g2.fighter("p"), g2.fighter("ouyangchun"))));
  const at = { x: 0, y: 0 };
  assert.equal(parse("跟住阿強", "p", at, { people: ["阿強"] }).action.target, "阿強");
  assert.equal(parse("保護阿強", "p", at).action.type, "guard");
  assert.equal(parse("估山賊", "p", at).kind, "estimate");
  assert.equal(parse("wimpy 30", "p", at).action.percent, 30);
});

// ---------- ES2: talking beyond the room ----------

test("shout, channels, tell and whisper reach the right people, tagged for tune and ignore", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const q = hero(g, "q", "阿強");
  const r = hero(g, "r", "阿珍");
  r.x = 40; r.y = 40;
  const sees = (res, who) => (res.events ?? []).filter((e) => seesEvent(e, g.players.get(who)));
  const s = g.apply({ type: "shout", player: "p", text: "救命呀" });
  assert.equal(sees(s, "r").length, 1, "heard far away");
  assert.equal(sees(s, "r")[0].channel, "shout");
  assert.equal(sees(s, "r")[0].from, "p");
  assert.equal(sees(s, "p").length, 0);
  const rumor = g.apply({ type: "channel", player: "p", channel: "rumor", text: "聽講有寶" });
  assert.ok(sees(rumor, "q")[0].text.includes("某人"), "rumors hide who spoke");
  assert.equal(sees(rumor, "q")[0].from, undefined);
  const t = g.apply({ type: "tell", player: "p", target: "阿珍", text: "今晚見" });
  assert.equal(sees(t, "r").length, 1);
  assert.equal(sees(t, "q").length, 0, "private");
  assert.equal(g.apply({ type: "whisper", player: "p", target: "阿珍", text: "喂" }).ok, false, "not here");
  const w = g.apply({ type: "whisper", player: "p", target: "阿強", text: "小心" });
  assert.ok(sees(w, "q")[0].text.includes("小心"));
  assert.equal(g.apply({ type: "channel", player: "p", channel: "team", text: "hi" }).ok, false, "no team");
  const at = { x: 0, y: 0 };
  assert.deepEqual(parse("話俾阿珍知今晚見", "p", at, { people: ["阿珍"] }).action, { type: "tell", player: "p", target: "阿珍", text: "今晚見" });
  assert.equal(parse("閒聊 大家好", "p", at).action.channel, "chat");
  assert.equal(parse("大叫 救命", "p", at).action.type, "shout");
  assert.equal(parse("tune rumor", "p", at).kind, "tune");
});

// ---------- ES2: backstab, berserk, sneak, steal, search, study, heal ----------

test("study books with enough reading; heal with 醫術; search finds herbs once in a while", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  p.inventory.quanjing = 1;
  assert.ok(g.apply({ type: "study", player: "p", item: "quanjing" }).message.includes("識字不夠"));
  m.skills.literate = { lv: 10, pts: 0 }; m.exp = 3000; m.pot = 500;
  for (let i = 0; i < 10; i++) { m.jing.cur = m.jing.max; g.apply({ type: "study", player: "p", item: "quanjing", times: 50 }); }
  assert.ok(m.skills.unarmed.lv > 5 && m.skills.unarmed.lv <= 30);
  // heal
  assert.ok(g.apply({ type: "heal", player: "p" }).message.includes("不會"));
  m.skills.medicine = { lv: 30, pts: 0 };
  m.qi.eff = 20; m.qi.cur = 10; m.jing.cur = m.jing.max; m.conditions = { poison: 10 };
  assert.equal(g.apply({ type: "heal", player: "p" }).ok, true);
  assert.equal(m.qi.eff, 90);
  assert.equal(m.conditions.poison, undefined, "good doctors draw poison out");
  // search in the wild
  const g2 = new Game("jianghu");
  const q = hero(g2);
  q.x = -75; q.y = -10; // out in the wild

  let found = 0;
  for (let i = 0; i < 400 && !found; i++) {
    q.martial.jing.cur = q.martial.jing.max;
    g2.apply({ type: "move", player: "p", dir: i % 2 ? "e" : "s" });
    g2.apply({ type: "tick", player: "p" });
    g2.apply({ type: "search", player: "p" });
    found = (q.inventory.caoyao ?? 0) + (q.inventory.lingzhi ?? 0);
  }
  assert.ok(found > 0, "found something");
  const k = `${q.x},${q.y}`;
  assert.ok(g2.searched.get(k) > g2.time, "that spot is spent for a while");
});

test("backstab and berserk hit hard; sneak slips past a bandit; steal can fail and get you caught", () => {
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  m.skills.stealth = { lv: 100, pts: 0 }; p.character.attrs.dex = 30; m.exp = 50000;
  p.x = -5; p.y = 2;
  const wang = g.fighter("wangjiaotou");
  const before = wang.m.qi.cur;
  const r = g.apply({ type: "backstab", player: "p", target: "王教頭" });
  assert.equal(r.ok, true);
  assert.ok(g.fighter("wangjiaotou").m.qi.cur <= before);
  assert.equal(g.apply({ type: "backstab", player: "p", target: "王教頭" }).ok, false, "not once the fight is on");
  g.apply({ type: "berserk", player: "p" });
  assert.equal(m.berserk, 10);
  // sneak past the bandit
  const g2 = new Game("jianghu");
  const q = hero(g2);
  q.martial.skills.stealth = { lv: 200, pts: 0 }; q.character.attrs.dex = 30;
  const bandit = g2.npcs.get("shanzei");
  q.x = bandit.x; q.y = bandit.y - 1;
  if (g2.world.get(q.x, q.y + 1) && g2.apply({ type: "sneak", player: "p", dir: "s" }).ok) {
    assert.deepEqual([q.x, q.y], [bandit.x, bandit.y]);
    assert.ok(q.martial.hidden > 0);
    g2.apply({ type: "tick", player: "p" });
    assert.equal(q.martial.fight, undefined, "the bandit did not notice");
  }
  // steal: with no skill, mostly caught
  const g3 = new Game("jianghu");
  const s = hero(g3);
  s.x = -2; s.y = -3;
  s.character.attrs.dex = 10;
  let caught = false, got = false;
  for (let i = 0; i < 30 && !(caught && got); i++) {
    for (let k = 0; k < 31; k++) g3.apply({ type: "tick", player: "p" });
    delete s.martial.fight;
    const money = s.martial.money;
    const r3 = g3.apply({ type: "steal", player: "p", target: "店小二", item: "money" });
    if (r3.message.includes("抓個正著")) caught = true;
    if (s.martial.money > money) got = true;
  }
  assert.ok(caught, "caught at least once");
  const at = { x: 0, y: 0 };
  assert.deepEqual(parse("偷小二錢", "p", at, { people: ["店小二", "小二"] }).action, { type: "steal", player: "p", target: "小二", item: "money" });
  assert.equal(parse("偷襲山賊", "p", at).action.type, "backstab");
  assert.equal(parse("潛行北", "p", at).action.dir, "n");
  assert.equal(parse("讀拳經十次", "p", at).action.times, 10);
  assert.equal(parse("鑑定鐵劍", "p", at).kind, "identify");
});

test("gen 6 town: 藥舖 and 當舖 (pawn stock resold), notice board on the square", () => {
  const g = new Game("pawn");
  const p = hero(g);
  const m = p.martial;
  const pawn = g.world.places.findTile("pawnshop"), herb = g.world.places.findTile("herbshop");
  assert.ok(pawn && herb);
  p.x = herb.x; p.y = herb.y; m.money = 1000;
  assert.equal(g.apply({ type: "buy", player: "p", item: "jinchuang" }).ok, true);
  p.x = pawn.x; p.y = pawn.y;
  p.inventory.tiejian = 1; m.money = 0;
  assert.equal(g.apply({ type: "keep", player: "p", item: "tiejian", on: true }).ok, true);
  assert.equal(g.apply({ type: "sell", player: "p", item: "tiejian" }).ok, false, "kept things are not sold");
  g.apply({ type: "keep", player: "p", item: "tiejian", on: false });
  assert.equal(g.apply({ type: "sell", player: "p", item: "tiejian" }).ok, true);
  assert.equal(m.money, 180, "pawnshop pays 60%");
  m.money = 1000;
  assert.equal(g.apply({ type: "buy", player: "p", item: "tiejian" }).ok, true, "the pawned sword is for sale");
  assert.equal(m.money, 700);
  assert.equal(g.apply({ type: "buy", player: "p", item: "tiejian" }).ok, false, "only one was pawned");
  // board
  assert.equal(g.apply({ type: "post", player: "p", title: "尋人", text: "搵個識劍法嘅" }).ok, false, "no board here");
  let sq = null;
  for (let y = -8; y <= 8 && !sq; y++) for (let x = -8; x <= 8 && !sq; x++) if (g.world.placeAt(x, y)?.text?.board) sq = { x, y };
  assert.ok(sq);
  p.x = sq.x; p.y = sq.y;
  assert.equal(g.apply({ type: "post", player: "p", title: "尋人", text: "搵個識劍法嘅" }).ok, true);
  const back = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.equal(back.board[0].title, "尋人");
  assert.equal(back.stock.size, g.stock.size);
});

test("clans, nick, abandon and praise", () => {
  const g = new Game("clan");
  const a = hero(g, "a", "阿甲"), b = hero(g, "b", "阿乙");
  a.martial.money = 10000;
  assert.equal(g.apply({ type: "clan", player: "a", op: "create", name: "青龍幫" }).ok, true);
  assert.equal(a.martial.money, 5000);
  assert.equal(g.apply({ type: "clan", player: "b", op: "join", name: "青龍幫" }).ok, false, "needs an invite");
  assert.equal(g.apply({ type: "clan", player: "a", op: "invite", name: "阿乙" }).ok, true);
  assert.equal(g.apply({ type: "clan", player: "b", op: "join", name: "青龍幫" }).ok, true);
  const said = g.apply({ type: "clan", player: "b", op: "say", name: "幫主好" });
  assert.ok(said.events.some((e) => e.to === "a" && e.channel === "clan"));
  assert.equal(g.apply({ type: "clan", player: "a", op: "leave" }).ok, true);
  assert.equal(g.clans.get("青龍幫").leader, "b", "leadership passes on");
  assert.equal(g.apply({ type: "nick", player: "a", nick: "快劍" }).ok, true);
  assert.equal(a.nick, "快劍");
  assert.equal(g.apply({ type: "praise", player: "b", target: "阿甲" }).ok, true);
  assert.equal(g.apply({ type: "praise", player: "b", target: "阿甲" }).ok, false, "once each");
  a.martial.skills.nanxiajian = { lv: 3, pts: 0 }; a.martial.enabled.sword = "nanxiajian";
  assert.equal(g.apply({ type: "abandon", player: "a", skill: "nanxiajian" }).ok, false, "asks to confirm");
  assert.equal(g.apply({ type: "abandon", player: "a", skill: "nanxiajian", confirm: "南俠劍法" }).ok, true);
  assert.equal(a.martial.skills.nanxiajian, undefined);
  assert.equal(a.martial.enabled.sword, undefined);
  const back = Game.load(JSON.parse(JSON.stringify(g.save())));
  assert.deepEqual(back.clans.get("青龍幫").members, ["b"]);
  assert.equal(back.players.get("a")?.nick ?? "快劍", "快劍");
  const pp = parse("clan create 白虎堂", a, a);
  assert.ok(pp);
});

test("a guest whose link breaks stays in the world, marked 斷線: nobody can fight them and beasts leave them be", () => {
  const g = new Game("away");
  const a = hero(g, "a", "阿甲"), b = hero(g, "b", "阿乙");
  b.x = a.x; b.y = a.y;
  assert.equal(g.apply({ type: "fight", player: "a", target: "阿乙" }).ok, true);
  const r = g.apply({ type: "presence", player: "b", online: false });
  assert.equal(r.ok, true);
  assert.equal(b.away, true);
  assert.equal(a.martial.fight, undefined, "the bout ends");
  assert.equal(g.apply({ type: "fight", player: "a", target: "阿乙" }).ok, false);
  b.noStand = true; // (who stays instead: kin.test.mjs)
  g.apply({ type: "tick", player: "a", n: 160 });
  assert.equal(b.gone, true, "fades from sight after a while");
  assert.equal(g.findTarget(a, "阿乙"), undefined);
  g.apply({ type: "presence", player: "b", online: true });
  assert.equal(b.away, undefined);
  assert.equal(b.gone, undefined, "back in sight when the link comes back");
  assert.equal(Game.load(JSON.parse(JSON.stringify(g.save()))).players.get("b").away, undefined);
});

test("神 matters: a 絕招 costs 神, a 神 worn out by blows full of 內力 gives way, and a deep 神 shakes off stuns sooner", async () => {
  const { stunFor, PERFORM_SHEN } = await import("../dist/shared/martial.js");
  const g = new Game("shen");
  const p = hero(g);
  const m = p.martial;
  assert.ok(PERFORM_SHEN > 0);
  const shallow = { ...m, shen: { ...m.shen, max: 50 } }, deep = { ...m, shen: { ...m.shen, max: 450 } };
  assert.ok(stunFor(deep, 4) < stunFor(shallow, 4));
  assert.ok(stunFor(deep, 1) >= 1, "a stun always holds at least a moment");
});

test("人物劇情 and 迷題: hidden topics, a quest found by asking, a secret goal at night, and a skill taught after the story", async () => {
  const { C } = await import("../dist/shared/content.js");
  const { npcTopics } = await import("../dist/shared/npcs.js");
  const g = new Game("story");
  const p = hero(g);
  const m = p.martial;
  m.exp = 200;
  const nie = C.npcs.get("nieyinniang");
  assert.ok(!npcTopics(nie).includes("于闐玉"), "a hidden topic is never offered");
  while (!clockAt(g.time).night) g.apply({ type: "tick", player: "p" });
  const n = g.npcs.get("nieyinniang");
  p.x = n.x; p.y = n.y;
  assert.ok(!(g.apply({ type: "quest", player: "p", target: "聶隱娘" }).message ?? "").includes("一擊不中"), "plain 任務 does not give it");
  assert.ok(g.apply({ type: "ask", player: "p", target: "聶隱娘", topic: "于闐玉" }).message.includes("接了任務「一擊不中」"));
  assert.equal(g.apply({ type: "learn", player: "p", target: "聶隱娘", skill: "miemengshen", times: 1 }).ok, false, "not before the story");
  const temple = g.world.places.findRoom("temple");
  p.x = temple.x; p.y = temple.y;
  g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 0, "no jade on the neck yet");
  p.inventory.yutianyu = 1;
  assert.equal(g.apply({ type: "wear", player: "p", item: "yutianyu" }).ok, true);
  g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1, "空空兒 strikes once and misses");
  while (!clockAt(g.time).night) g.apply({ type: "tick", player: "p" });
  const n2 = g.npcs.get("nieyinniang");
  p.x = n2.x; p.y = n2.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  m.jing.cur = m.jing.max = 1000;
  assert.equal(g.apply({ type: "learn", player: "p", target: "聶隱娘", skill: "miemengshen", times: 1 }).ok, true, "taught after the story");
});

test("巧取三寶: a drink buys the 莊丁's 腰牌; with it and the name 費七 the 醉李 opens 通天窟; 展昭 then teaches 燕子飛", async () => {
  const g = new Game("sanbao");
  const p = hero(g);
  const m = p.martial;
  m.exp = 300;
  const zhan = g.npcs.get("zhanzhao");
  p.x = zhan.x; p.y = zhan.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "展昭", topic: "三寶" }).message.includes("巧取三寶"));
  const guard = g.npcs.get("zuili");
  p.x = guard.x; p.y = guard.y;
  g.apply({ type: "say", player: "p", text: "我是費七" });
  assert.equal(cur(m).progress, 0, "no 腰牌 yet");
  const hand = g.npcs.get("zhuangding");
  p.x = hand.x; p.y = hand.y;
  p.inventory.shaojiu = 1;
  assert.equal(g.apply({ type: "give", player: "p", target: "莊丁", item: "shaojiu", count: 1 }).ok, true);
  assert.equal(p.inventory.yaopai, 1, "the drink buys the 腰牌");
  p.x = guard.x; p.y = guard.y;
  g.apply({ type: "say", player: "p", text: "我是費七，奉五員外之命來提東西" });
  assert.equal(cur(m).progress, 1);
  p.x = zhan.x; p.y = zhan.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  m.jing.cur = m.jing.max = 1000;
  assert.equal(g.apply({ type: "learn", player: "p", target: "展昭", skill: "yanzifei", times: 1 }).ok, true);
});

test("紅線之問: asked about the 金合 at night, the answer 太乙 said in the 茶館 opens 龍文匕法", () => {
  const g = new Game("hongxian");
  const p = hero(g);
  const m = p.martial;
  m.exp = 200;
  while (!clockAt(g.time).night) g.apply({ type: "tick", player: "p" });
  const h = g.npcs.get("hongxian");
  p.x = h.x; p.y = h.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "紅線", topic: "金合" }).message.includes("紅線之問"));
  g.apply({ type: "say", player: "p", text: "北斗" });
  assert.equal(cur(m).progress, 0, "a wrong answer does nothing");
  g.apply({ type: "say", player: "p", text: "是太乙神名" });
  assert.equal(cur(m).progress, 1);
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  m.jing.cur = m.jing.max = 1000;
  assert.equal(g.apply({ type: "learn", player: "p", target: "紅線", skill: "longwenbi", times: 1 }).ok, true);
});

test("臥虎溝 (generation 7): 沙龍 and 智化 take disciples, 艾虎 wants wine, and 沙龍's cave hides a night beast", async () => {
  const { C } = await import("../dist/shared/content.js");
  const g = new Game("wohugou");
  const hall = g.world.places.findRoom("wh_hall");
  assert.ok(hall, "the valley is in the world");
  const p = hero(g);
  const m = p.martial;
  p.x = hall.x; p.y = hall.y;
  p.character.attrs.con = 18;
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "沙龍" }).ok, true);
  m.jing.cur = m.jing.max = 1000;
  m.exp = 2000;
  assert.equal(g.apply({ type: "learn", player: "p", target: "沙龍", skill: "jingangzhang", times: 1 }).ok, true);
  assert.ok(g.apply({ type: "ask", player: "p", target: "沙龍", topic: "山洞" }).message.includes("山洞怪聲"));
  assert.ok(C.npcs.get("paoxiao").night, "the beast comes out at night");
});

test("風塵三俠: the words 妾亦姓張 open 踏浪步; 迷穀 worn keeps a drunk from staggering", async () => {
  const { stagger } = await import("../dist/shared/rules/body.js");
  const g = new Game("fengchen");
  const p = hero(g);
  const m = p.martial;
  m.exp = 100;
  const q = g.npcs.get("qiuranke");
  p.x = q.x; p.y = q.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "虬髯客", topic: "姓張" }).message.includes("風塵三俠"));
  g.apply({ type: "say", player: "p", text: "妾亦姓張，合是妹" });
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  m.jing.cur = m.jing.max = 1000;
  assert.equal(g.apply({ type: "learn", player: "p", target: "虬髯客", skill: "talangbu", times: 1 }).ok, true);
  m.conditions = { drunk: 50 };
  p.inventory.migu = 1;
  g.apply({ type: "wear", player: "p", item: "migu" });
  for (let i = 0; i < 30; i++) assert.equal(stagger(g, m, "n"), "n");
});

test("霸王莊 (generation 8): the ledger found by searching the 書房 leads 艾虎 and 歐陽春 against 馬強", () => {
  const g = new Game("bawang");
  const study = g.world.places.findRoom("bw_study");
  assert.ok(study);
  const p = hero(g);
  const m = p.martial;
  m.exp = 3000;
  const ai = g.npcs.get("aihu");
  p.x = ai.x; p.y = ai.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "艾虎", topic: "賬簿" }).message.includes("黑賬簿"));
  p.x = study.x; p.y = study.y;
  m.jing.cur = m.jing.max = 1000;
  assert.ok(g.apply({ type: "search", player: "p" }).message.includes("黑賬簿"));
  assert.equal(p.inventory.zhangbu, 1);
  assert.ok(!g.apply({ type: "search", player: "p" }).message.includes("黑賬簿"), "found once only");
  p.x = ai.x; p.y = ai.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  const oy = g.npcs.get("ouyangchun");
  p.x = oy.x; p.y = oy.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "歐陽春", topic: "馬強" }).message.includes("北俠除霸"));
});

test("三指之謎 (《崑崙奴》): both parts of the answer, said to 磨勒 at night, open 崑崙飛騰; 九尾狐 meat cures poison", async () => {
  const { C } = await import("../dist/shared/content.js");
  const g = new Game("kunlun");
  const p = hero(g);
  const m = p.martial;
  m.exp = 100;
  while (!clockAt(g.time).night) g.apply({ type: "tick", player: "p" });
  const street = g.world.places.findRoom("street_s");
  const mo = g.npcs.get("mole");
  mo.x = street.x; mo.y = street.y;
  p.x = street.x; p.y = street.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "磨勒", topic: "啞謎" }).message.includes("三指之謎"));
  g.apply({ type: "say", player: "p", text: "十五" });
  assert.equal(cur(m).progress, 0, "half an answer is not enough");
  g.apply({ type: "say", player: "p", text: "十五日夜，第三院" });
  assert.equal(cur(m).progress, 1);
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  m.jing.cur = m.jing.max = 1000;
  assert.equal(g.apply({ type: "learn", player: "p", target: "磨勒", skill: "feiteng", times: 1 }).ok, true);
  assert.equal(C.items.get("hurou").food.cure, "poison");
  assert.ok(g.npcs.has("jiuweihu") && g.npcs.has("boyi"), "the 山海經 beasts roam outside town");
});

test("柳毅傳書 (generation 9): the letter knocked three times on the 社橘 brings the 開水犀, and wearing it you walk on water", async () => {
  const { canStep } = await import("../dist/shared/game.js");
  const g = new Game("liuyi");
  const p = hero(g);
  const m = p.martial;
  const nu = g.npcs.get("longnu");
  p.x = nu.x; p.y = nu.y;
  assert.ok(!g.apply({ type: "quest", player: "p", target: "牧羊女" }).message?.includes("柳毅傳書"));
  assert.ok(g.apply({ type: "ask", player: "p", target: "牧羊女", topic: "家書" }).message.includes("柳毅傳書"));
  assert.equal(p.inventory.jiashu, 1, "she hands over the letter");
  const tree = g.world.places.findRoom("dt_orange");
  p.x = tree.x; p.y = tree.y;
  tell(g, "liuyi-letter", 0);
  assert.ok(!cur(m).progress && p.inventory.jiashu === 1, "the lake gives the letter back");
  assert.equal(g.apply({ type: "choose", player: "p", id: "liuyi-letter", n: 3 }).ok, false, "one who cannot swim does not dive");
  tell(g, "liuyi-letter", 2, 0);
  assert.equal(cur(m).progress, 1);
  p.x = nu.x; p.y = nu.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.kaishuixi, 1);
  assert.equal(canStep(p, "water"), false);
  g.apply({ type: "wear", player: "p", item: "kaishuixi" });
  assert.equal(canStep(p, "water"), true, "the water parts");
  p.x = tree.x; p.y = tree.y;
  assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, true, "onto the lake");
  assert.equal(g.world.get(p.x, p.y), "water");
});

test("水性 from 蔣平: from level 20 you swim across water, each stroke costs 氣 and trains it", async () => {
  const { canStep, SWIM_QI } = await import("../dist/shared/game.js");
  const g = new Game("swim");
  const p = hero(g);
  const m = p.martial;
  m.exp = 5000;
  const jp = g.npcs.get("jiangping");
  p.x = jp.x; p.y = jp.y;
  m.jing.cur = m.jing.max = 5000;
  m.pot = 1000;
  assert.equal(canStep(p, "water"), false);
  g.apply({ type: "learn", player: "p", target: "蔣平", skill: "shuixing", times: 10 });
  assert.ok(m.skills.shuixing.lv >= 1);
  m.skills.shuixing = { lv: 20, pts: 0 };
  assert.equal(canStep(p, "water"), true, "a swimmer");
  // find water next to dry land and swim in
  let from;
  for (let x = -60; x < 60 && !from; x++) for (let y = -60; y < 60 && !from; y++) {
    if (g.world.get(x, y) === "water" && !g.world.placeAt(x, y) && canStep({}, g.world.get(x - 1, y)) && !g.world.placeAt(x - 1, y)) from = { x: x - 1, y };
  }
  p.x = from.x; p.y = from.y;
  const qi = m.qi.cur;
  assert.equal(g.apply({ type: "move", player: "p", dir: "e" }).ok, true);
  assert.equal(m.qi.cur, qi - SWIM_QI);
  m.qi.cur = 1;
  assert.equal(canStep(p, "water"), false, "too tired to swim on");
});

test("天氣: drawn from seed and time (same everywhere), changes every three 時辰 with news, and people react to rain", async () => {
  const { weatherAt, WEATHER_TICKS } = await import("../dist/shared/time.js");
  const g = new Game("weather");
  const seed = g.world.seed;
  assert.equal(weatherAt(seed, 10)?.id, weatherAt(seed, 10)?.id);
  assert.equal(weatherAt(seed, 1)?.id, weatherAt(seed, WEATHER_TICKS - 1)?.id, "steady inside a period");
  const kinds = new Set();
  for (let i = 0; i < 200; i++) kinds.add(weatherAt(seed, i * WEATHER_TICKS)?.id);
  assert.ok(kinds.size >= 4, "the sky changes");
  // the first rainy period: the 店小二 offers shelter
  let t = 0;
  while (!["drizzle", "storm"].includes(weatherAt(seed, t)?.id)) t += WEATHER_TICKS;
  const p = hero(g);
  g.time = t;
  const inn = g.npcs.get("xiaoer");
  p.x = inn.x; p.y = inn.y + 1;
  const r = g.apply({ type: "move", player: "p", dir: "n" });
  const seen = (r.events ?? []).map((e) => e.text).join("\n");
  assert.ok(seen.includes("躲躲雨") || !(p.x === inn.x && p.y === inn.y), "shelter offered on coming in out of the rain");
});

test("劍仙篇: 醉道人 makes a 修士 of one born with 仙緣; realms climb by 突破 with 真元, 築基 needs its pill, 天劫 may fail", async () => {
  const { C } = await import("../dist/shared/content.js");
  const { rankOf } = await import("../dist/shared/martial.js");
  const g = new Game("xian");
  const p = hero(g);
  const m = p.martial;
  m.exp = 5000;
  const zd = g.npcs.get("zuidaoren");
  p.x = zd.x; p.y = zd.y;
  assert.equal(g.apply({ type: "breakthrough", player: "p" }).ok, false, "a mortal has no realm");
  p.character.destiny = "pingfan";
  assert.ok(!(g.apply({ type: "ask", player: "p", target: "醉道人", topic: "仙緣" }).message ?? "").includes("接了任務"), "no 仙緣, too little 江湖");
  assert.match(g.apply({ type: "ask", player: "p", target: "醉道人", topic: "仙緣" }).message, /資格：經驗 50000/);
  p.character.destiny = "xianyuan";
  assert.ok(g.apply({ type: "ask", player: "p", target: "醉道人", topic: "仙緣" }).message.includes("醉道人的酒"));
  p.inventory.shaojiu = 5;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.cultivator, true);
  assert.equal(rankOf(m.exp, m), "煉氣初期");
  // 煉氣 中期 by 真元
  m.maxNeili = m.neili = 150;
  const qiMax = m.qi.max;
  assert.equal(g.apply({ type: "breakthrough", player: "p" }).ok, true);
  assert.equal(rankOf(m.exp, m), "煉氣中期");
  assert.ok(m.qi.max > qiMax, "a realm makes you stronger");
  assert.equal(g.apply({ type: "breakthrough", player: "p" }).ok, false, "真元 spent: fill it again first");
  // to 築基 a pill is needed
  m.realm = 3; m.maxNeili = m.neili = 800;
  assert.ok(g.apply({ type: "breakthrough", player: "p" }).message.includes("築基丹"));
  p.inventory.zhujidan = 1;
  assert.equal(g.apply({ type: "breakthrough", player: "p" }).ok, true);
  assert.equal(rankOf(m.exp, m), "築基初期");
  assert.equal(p.inventory.zhujidan, undefined, "the pill is taken");
  // 煉丹 is now open to learn from him
  m.skills.medicine = { lv: 50, pts: 0 }; m.skills.pharmacy = { lv: 40, pts: 0 };
  m.jing.cur = m.jing.max = 2000; m.pot = 500;
  assert.equal(g.apply({ type: "learn", player: "p", target: "醉道人", skill: "alchemy", times: 1 }).ok, true);
  assert.ok(C.realms.list().some((r) => r.tribulation), "天劫 from 元嬰 up");
});

test("天劫: from 元嬰 the breakthrough brings nine strikes of lightning over heartbeats; 真元 shields, and falling ends it", async () => {
  const { TRIBULATION_STRIKES } = await import("../dist/shared/rules/xian.js");
  const { C } = await import("../dist/shared/content.js");
  const g = new Game("tianjie");
  const p = hero(g);
  const m = p.martial;
  const to = C.realms.list().findIndex((r) => r.tribulation);
  m.cultivator = true; m.realm = to - 1;
  const need = C.realms.list()[to].need;
  // a strong body weathers it
  m.maxNeili = m.neili = need;
  m.qi.max = m.qi.cur = m.qi.eff = 5000; m.shen.max = m.shen.cur = 2000;
  assert.ok(g.apply({ type: "breakthrough", player: "p" }).message.includes("天劫"));
  assert.ok(m.tribulation);
  for (let i = 0; i < TRIBULATION_STRIKES; i++) { if (m.qi.cur < 2500) g.apply({ type: "eat", player: "p", item: "renshenguo" }); g.apply({ type: "tick", player: "p" }); }
  assert.equal(m.tribulation, undefined);
  assert.equal(m.realm, to, "through the 天劫");
  // a frail one falls
  m.realm = to - 1;
  m.maxNeili = m.neili = need;
  m.qi.max = m.qi.cur = m.qi.eff = 60; m.shen.cur = 0;
  g.apply({ type: "breakthrough", player: "p" });
  for (let i = 0; i < TRIBULATION_STRIKES && m.tribulation; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(m.realm, to - 1, "the 天劫 was not weathered");
  assert.ok(m.maxNeili < need, "真元 scattered");
  // what goes deep is a third, so that 運氣 does give something back (until 2026-12-28 it could not), and a 護身符 halves the whole
  const { tribulationToll } = await import("../dist/shared/rules/xian.js");
  m.maxNeili = m.neili = need; m.qi.max = m.qi.cur = m.qi.eff = 900; m.shen.max = m.shen.cur = 600; m.skills.force = { lv: 90, pts: 0 };
  assert.ok(tribulationToll(m) > 900 && tribulationToll(m, true) < 700);
  g.apply({ type: "breakthrough", player: "p" }); for (let i = 0; i < 4; i++) g.apply({ type: "tick", player: "p" });
  const low = m.qi.cur; assert.ok(m.qi.eff > low); assert.ok(g.apply({ type: "exert", player: "p" }).ok); assert.ok(m.qi.cur > low); delete m.tribulation;
});
test("修行: a 修士 is told the one thing that is still in the way", async () => {
  const { realmTip } = await import("../dist/shared/advice.js"), { C } = await import("../dist/shared/content.js"), g = new Game("xiuxing", 59), p = hero(g), m = p.martial, ctx = { seen: () => true, where: () => "" }, tip = () => realmTip(g, p, ctx);
  delete m.cultivator; assert.equal(tip(), undefined);
  m.cultivator = true; m.realm = 3; m.exp = 60_000; m.skills.force = { lv: 200, pts: 0 }; m.maxNeili = m.neili = 500; assert.match(tip().text, /打坐/);
  m.skills.force.lv = 40; m.maxNeili = m.neili = 700; assert.match(tip().text, /內功練高/); // (at the limit of the 內功)
  m.maxNeili = m.neili = 800; delete p.inventory.zhujidan; const t = tip().text; assert.match(t, /坊主有賣/); assert.match(t, /煉丹 10 級/); assert.ok(tip().acts[0].go);
  p.inventory.zhujidan = 1; assert.ok(tip().ready); m.neili = 10; assert.ok(!tip().ready);
  m.realm = C.realms.size - 1; assert.deepEqual(tip().acts, []);
});

test("御劍術 is for 修士 only: 醉道人 will not teach it to a mortal", () => {
  const g = new Game("yujian");
  const p = hero(g);
  const m = p.martial;
  m.exp = 100000; m.pot = 1000; m.jing.cur = m.jing.max = 5000;
  m.skills.sword = { lv: 50, pts: 0 };
  const zd = g.npcs.get("zuidaoren");
  p.x = zd.x; p.y = zd.y;
  assert.equal(g.apply({ type: "learn", player: "p", target: "醉道人", skill: "yujian", times: 1 }).ok, false);
  m.cultivator = true; m.realm = 0;
  assert.equal(g.apply({ type: "learn", player: "p", target: "醉道人", skill: "yujian", times: 1 }).ok, true);
});

test("黃粱一夢 (《枕中記》): 呂翁 lends the 青瓷枕; sleeping on it at the inn and reporting opens 清心訣", () => {
  const g = new Game("huangliang");
  const p = hero(g);
  const m = p.martial;
  const lv = g.npcs.get("lvweng");
  p.x = lv.x; p.y = lv.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "呂翁", topic: "黃粱" }).message.includes("黃粱一夢"));
  assert.equal(p.inventory.qingcizhen, 1);
  tell(g, "lv-huangliang", 0, 0, 0, 1);
  const r = g.apply({ type: "choose", player: "p", id: "lv-huangliang", n: 1 });
  assert.ok([r.message, ...(r.events ?? []).map((e) => e.text)].some((x) => (x ?? "").includes("黃粱還沒有蒸熟")));
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.qingcizhen, undefined, "the pillow goes back");
  m.jing.cur = m.jing.max = 1000; m.exp = 5000; m.pot = 100;
  assert.equal(g.apply({ type: "learn", player: "p", target: "呂翁", skill: "qingxinjue", times: 1 }).ok, true);
});

test("符籙: a 修士 draws charms with paper and cinnabar; 定身符 holds the foe, 護身符 halves blows; a mortal cannot use them", async () => {
  const g = new Game("fulu");
  const p = hero(g);
  const m = p.martial;
  p.inventory.dingshenfu = 1; p.inventory.hushenfu = 1;
  m.neili = m.maxNeili = 200;
  assert.equal(g.apply({ type: "use", player: "p", item: "hushenfu" }).ok, false, "a mortal");
  m.cultivator = true; m.realm = 0;
  assert.equal(g.apply({ type: "use", player: "p", item: "dingshenfu" }).ok, false, "needs a foe");
  assert.equal(g.apply({ type: "use", player: "p", item: "hushenfu" }).ok, true);
  assert.ok(m.ward > 0);
  assert.equal(m.neili, 170);
  p.x = -5; p.y = 2; // 武館
  g.apply({ type: "fight", player: "p", target: "王教頭" });
  assert.equal(g.apply({ type: "use", player: "p", item: "dingshenfu" }).ok, true);
  assert.ok(g.npcs.get("wangjiaotou").m.stun >= 3, "held fast");
  assert.equal(p.inventory.dingshenfu, undefined, "used up");
  // drawing one: 符籙 from paper and cinnabar
  g.apply({ type: "halt", player: "p" });
  p.inventory.huangzhi = 1; p.inventory.zhusha = 1;
  m.skills.talisman = { lv: 5, pts: 0 };
  { const cr = g.apply({ type: "craft", player: "p", recipe: "huichunfu" }); assert.equal(cr.ok, true, cr.message); }
  assert.equal(p.inventory.huichunfu, 1);
});

test("陣法 and 煉器 for 修士: 陣旗 lays a 迷蹤陣 that stays; 煉器 forges 青鋒飛劍", async () => {
  const { C } = await import("../dist/shared/content.js");
  const g = new Game("zhenfa");
  const p = hero(g);
  const m = p.martial;
  m.cultivator = true; m.realm = 0;
  m.skills.craft = { lv: 30, pts: 0 }; m.skills.formation = { lv: 10, pts: 0 }; m.skills.refining = { lv: 15, pts: 0 };
  Object.assign(p.inventory, { stone: 4, planks: 2, zhusha: 3, iron: 6 });
  for (const recipe of ["zhenqi", "qingfeng"]) { const r = g.apply({ type: "craft", player: "p", recipe }); assert.equal(r.ok, true, r.message); }
  assert.equal(p.inventory.zhenqi, 1);
  assert.equal(C.items.get("qingfeng").weapon.damage, 50);
  assert.equal(C.tiles.get("zhen").trap.keep, true, "a 陣 is not spent");
});

test("烏盆 (《三俠五義》): the pot tells its wrong at midnight in the 城隍廟; 展昭 then sends you after 趙大", () => {
  const g = new Game("wupen");
  const p = hero(g);
  const m = p.martial;
  m.exp = 2000;
  while (!clockAt(g.time).night) g.apply({ type: "tick", player: "p" });
  const zb = g.npcs.get("zhangbiegu");
  p.x = zb.x; p.y = zb.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "張別古", topic: "冤魂" }).message.includes("烏盆訴冤"));
  assert.equal(p.inventory.wupen, 1);
  const t = g.world.places.findRoom("temple");
  p.x = t.x; p.y = t.y;
  const r = g.apply({ type: "say", player: "p", text: "你有什麼冤屈？" });
  assert.ok((r.events ?? []).some((e) => (e.text ?? "").includes("名世昌")));
  const zb2 = g.npcs.get("zhangbiegu");
  p.x = zb2.x; p.y = zb2.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.wupen, undefined, "he takes the pot to court");
  const zz = g.npcs.get("zhanzhao");
  p.x = zz.x; p.y = zz.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "展昭", topic: "趙大" }).message.includes("烏盆案"));
  assert.ok(g.npcs.has("zhaoda"));
});

test("遁地符 takes a 修士 out of a fight to the 城隍廟", () => {
  const g = new Game("dundi");
  const p = hero(g);
  const m = p.martial;
  m.cultivator = true; m.realm = 0; m.neili = m.maxNeili = 100;
  p.inventory.dundifu = 1;
  p.x = -5; p.y = 2;
  g.apply({ type: "fight", player: "p", target: "王教頭" });
  assert.equal(g.apply({ type: "use", player: "p", item: "dundifu" }).ok, true);
  assert.equal(m.fight, undefined);
  assert.equal(g.world.placeAt(p.x, p.y)?.room, "temple");
});

test("景陽岡 (generation 10, 《水滸傳》): the tiger is out only at night; killing it makes 武松 teach 鴛鴦腳", () => {
  const g = new Game("jingyang");
  const p = hero(g);
  const m = p.martial;
  m.exp = 7000;
  const hunter = g.npcs.get("liehu");
  p.x = hunter.x; p.y = hunter.y;
  assert.ok(g.apply({ type: "quest", player: "p", target: "獵戶" }).message.includes("景陽岡"));
  const tiger = g.npcs.get("dachong");
  assert.ok(tiger, "the tiger lives on the ridge");
  // kill it (a strong hero, at night)
  while (!clockAt(g.time).night) g.apply({ type: "tick", player: "p" });
  p.x = tiger.x; p.y = tiger.y;
  m.skills.unarmed = { lv: 300, pts: 0 }; m.skills.dodge = { lv: 300, pts: 0 }; m.skills.parry = { lv: 300, pts: 0 };
  m.qi.max = m.qi.cur = m.qi.eff = 20000;
  g.apply({ type: "kill", player: "p", target: "大蟲" });
  for (let i = 0; i < 400 && !tiger.dead; i++) { m.qi.cur = m.qi.eff = m.qi.max; g.apply({ type: "tick", player: "p" }); }
  assert.ok(tiger.dead, "the tiger falls");
  assert.ok(g.ground.get(`${tiger.x},${tiger.y}`)?.hupi, "its hide lies on the ground");
  p.x = hunter.x; p.y = hunter.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  const ws = g.npcs.get("wusong");
  p.x = ws.x; p.y = ws.y;
  m.jing.cur = m.jing.max = 1000; m.pot = 100;
  assert.equal(g.apply({ type: "learn", player: "p", target: "武松", skill: "yuanyangjiao", times: 1 }).ok, true);
});

test("方寸山求道 (generation 10, 《西遊記》): the 祖師's three knocks mean 三更 by the back door; it makes a 修士", () => {
  const g = new Game("fangcun");
  const p = hero(g);
  const m = p.martial;
  m.exp = 6000;
  const zs = g.npcs.get("puti");
  p.x = zs.x; p.y = zs.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "須菩提祖師", topic: "術" }).message.includes("不能"));
  assert.ok(g.apply({ type: "ask", player: "p", target: "須菩提祖師", topic: "長生" }).message.includes("求道方寸山"));
  const back = g.world.places.findRoom("fc_back");
  p.x = back.x; p.y = back.y;
  g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 0, "only at 三更");
  while (clockAt(g.time).shichen !== 0) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1, "at 子時 by the back door");
  p.x = zs.x; p.y = zs.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.cultivator, true);
});

test("梁山泊 (generation 11): 朱貴's arrow brings the boat; a 投名狀 before 林沖 takes a disciple; 張順 teaches swimming", () => {
  const g = new Game("liangshan");
  const p = hero(g);
  const m = p.martial;
  m.exp = 5000;
  const zg = g.npcs.get("zhugui");
  p.x = zg.x; p.y = zg.y;
  assert.ok(g.apply({ type: "ferry", player: "p", target: "朱貴" }).message.includes("響箭"));
  assert.equal(g.world.placeAt(p.x, p.y)?.room, "ls_beach");
  const lc = g.npcs.get("linchong");
  p.x = lc.x; p.y = lc.y;
  p.character.attrs.dex = 20;
  assert.ok(g.apply({ type: "apprentice", player: "p", target: "林沖" }).message.includes("投名狀"));
  const sj = g.npcs.get("songjiang");
  p.x = sj.x; p.y = sj.y;
  assert.ok(g.apply({ type: "quest", player: "p", target: "宋江" }).message.includes("投名狀"));
  cur(m).progress = 1;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  p.x = lc.x; p.y = lc.y;
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "林沖" }).ok, true);
  const zs = g.npcs.get("zhangshun");
  p.x = zs.x; p.y = zs.y;
  m.jing.cur = m.jing.max = 1000;
  assert.equal(g.apply({ type: "learn", player: "p", target: "張順", skill: "shuixing", times: 1 }).ok, true);
  const rx = g.npcs.get("ruanxiaoer");
  assert.equal(g.apply({ type: "ferry", player: "p", target: "阮小二" }).ok, true);
  assert.equal(g.world.placeAt(p.x, p.y)?.room, "ls_tavern", "back across the water");
  assert.ok(rx);
});

test("三顧茅廬 (generation 12): leave word, come again in the snow, then wait quietly while 諸葛亮 sleeps; speaking starts the wait over", async () => {
  const { weatherAt, WEATHER_TICKS } = await import("../dist/shared/time.js");
  const g = new Game("longzhong");
  const p = hero(g);
  const m = p.martial;
  const tz = g.npcs.get("tongzi");
  p.x = tz.x; p.y = tz.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "童子", topic: "孔明" }).message.includes("一顧茅廬"));
  { const gate = g.world.places.findRoom("lz_chaimen"); p.x = gate.x; p.y = gate.y; } tell(g, "lz-yigu", 0); assert.ok(!cur(m).progress, "too many titles"); tell(g, "lz-yigu", 1); p.x = tz.x; p.y = tz.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(g.apply({ type: "ask", player: "p", target: "童子", topic: "孔明" }).message.includes("二顧茅廬"));
  // wait for snow
  let guard = 0;
  while (weatherAt(g.world.seed, g.time)?.id !== "snow" && guard++ < 400) g.time += WEATHER_TICKS;
  g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1, "in the snow");
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(g.apply({ type: "ask", player: "p", target: "童子", topic: "孔明" }).message.includes("三顧茅廬"));
  const yard = g.world.places.findRoom("lz_yard");
  p.x = yard.x; p.y = yard.y;
  for (let i = 0; i < 7; i++) g.apply({ type: "tick", player: "p" });
  g.apply({ type: "say", player: "p", text: "先生醒了沒有？" });
  for (let i = 0; i < 7; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 0, "speaking started the wait over");
  for (let i = 0; i < 10; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1, "he wakes");
  p.x = tz.x; p.y = tz.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  const zg = g.npcs.get("zhugeliang");
  p.x = zg.x; p.y = zg.y;
  m.jing.cur = m.jing.max = 1000; m.exp = 5000; m.pot = 100;
  assert.equal(g.apply({ type: "learn", player: "p", target: "諸葛亮", skill: "bazhenbu", times: 1 }).ok, true);
});

test("二仙山 (generation 12): 公孫勝's letter, then 羅真人's quiet night in the 松鶴軒 makes a 修士 who may learn 五雷", () => {
  const g = new Game("erxian");
  const p = hero(g);
  const m = p.martial;
  m.exp = 20000;
  const gs = g.npcs.get("gongsunsheng");
  p.x = gs.x; p.y = gs.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "公孫勝", topic: "羅真人" }).message.includes("上二仙山"));
  const guan = g.world.places.findRoom("ex_guan");
  p.x = guan.x; p.y = guan.y;
  g.apply({ type: "tick", player: "p" });
  p.x = gs.x; p.y = gs.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  p.x = guan.x; p.y = guan.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "羅真人", topic: "修道" }).message.includes("靜坐松鶴軒"));
  const ge = g.world.places.findRoom("ex_ge");
  p.x = ge.x; p.y = ge.y;
  for (let i = 0; i < 48; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1);
  p.x = guan.x; p.y = guan.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.cultivator, true);
  m.jing.cur = m.jing.max = 1000; m.pot = 100; m.skills.force = { lv: 60, pts: 0 };
  assert.equal(g.apply({ type: "learn", player: "p", target: "羅真人", skill: "wuleifa", times: 1 }).ok, true);
});

test("華佗 teaches 五禽戲 for eight herbs", () => {
  const g = new Game("huatuo");
  const p = hero(g);
  const m = p.martial;
  const ht = g.npcs.get("huatuo");
  p.x = ht.x; p.y = ht.y;
  g.apply({ type: "quest", player: "p", target: "華佗" });
  p.inventory.caoyao = 8;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  m.jing.cur = m.jing.max = 1000; m.exp = 3000; m.pot = 100;
  assert.equal(g.apply({ type: "learn", player: "p", target: "華佗", skill: "wuqinxi", times: 1 }).ok, true);
});

test("溫酒斬華雄 (generation 13): the quest fails if the wine cools first (`within`)", () => {
  const g = new Game("wenjiu");
  const p = hero(g);
  const m = p.martial;
  m.exp = 40000;
  const gy = g.npcs.get("guanyu");
  p.x = gy.x; p.y = gy.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "關羽", topic: "華雄" }).message.includes("溫酒斬華雄"));
  let late = "";
  for (let i = 0; i < 30; i++) { const r = g.apply({ type: "tick", player: "p" }); late += (r.events ?? []).map((e) => e.text).join(""); }
  assert.equal(cur(m), undefined, "the wine went cold");
  assert.ok(late.includes("涼透"));
  // in time
  assert.ok(g.apply({ type: "ask", player: "p", target: "關羽", topic: "華雄" }).message.includes("溫酒斬華雄"));
  cur(m).progress = 1;
  for (let i = 0; i < 30; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  m.jing.cur = m.jing.max = 1000; m.pot = 100;
  assert.equal(g.apply({ type: "learn", player: "p", target: "關羽", skill: "chunqiudao", times: 1 }).ok, true);
});

test("單騎救主 (generation 13): 阿斗 is found in the dry well, carried to 張飛 on the bridge, and handed back to 趙雲", () => {
  const g = new Game("changban");
  const p = hero(g);
  const m = p.martial;
  m.exp = 30000;
  const zy = g.npcs.get("zhaoyun");
  p.x = zy.x; p.y = zy.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "趙雲", topic: "阿斗" }).message.includes("單騎救主"));
  const well = g.world.places.findRoom("cb_well");
  p.x = well.x; p.y = well.y;
  m.jing.cur = m.jing.max = 1000;
  assert.ok(g.apply({ type: "search", player: "p" }).message.includes("阿斗"));
  const bridge = g.world.places.findRoom("cb_bridge");
  p.x = bridge.x; p.y = bridge.y;
  g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1);
  p.x = zy.x; p.y = zy.y;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.adou, undefined, "阿斗 goes back to his people");
  m.pot = 100;
  assert.equal(g.apply({ type: "learn", player: "p", target: "趙雲", skill: "longdanqiang", times: 1 }).ok, true);
});

test("封神 (generation 14): 闡教 and 截教 take only 修士, after their trials; a 修士 may leave a mortal master; 法寶 are kept", () => {
  const g = new Game("fengshen");
  const p = hero(g);
  const m = p.martial;
  m.exp = 50000;
  const ty = g.npcs.get("taiyi");
  p.x = ty.x; p.y = ty.y;
  assert.ok(g.apply({ type: "apprentice", player: "p", target: "太乙真人" }).message.includes("凡人"));
  m.cultivator = true; m.realm = 0;
  m.master = "zhanzhao"; // a mortal master first
  assert.ok(g.apply({ type: "apprentice", player: "p", target: "太乙真人" }).message.includes("南極"));
  const nj = g.npcs.get("nanji");
  p.x = nj.x; p.y = nj.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "南極仙翁", topic: "拜師" }).message.includes("崑崙求見"));
  p.inventory.lingzhi = 3;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.qiankunquan, 1);
  p.x = ty.x; p.y = ty.y;
  const r = g.apply({ type: "apprentice", player: "p", target: "太乙真人" });
  assert.equal(r.ok, true);
  assert.ok(r.message.includes("辭別"), "left the mortal master");
  assert.equal(m.master, "taiyi");
  // the 乾坤圈 is a 法寶: used, and kept
  p.x = -5; p.y = 2;
  g.apply({ type: "fight", player: "p", target: "王教頭" });
  m.neili = m.maxNeili = 300;
  assert.equal(g.apply({ type: "use", player: "p", item: "qiankunquan" }).ok, true);
  assert.equal(p.inventory.qiankunquan, 1, "a 法寶 is not used up");
  g.apply({ type: "halt", player: "p" });
  // and the other line will not take one of 闡教
  const db = g.npcs.get("duobao");
  p.x = db.x; p.y = db.y;
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "多寶道人" }).ok, false);
  // 金鰲島 is reached by cloud from 望鰲崖
  const dt = g.npcs.get("jiejiaodizi");
  p.x = dt.x; p.y = dt.y;
  assert.equal(g.apply({ type: "ferry", player: "p", target: "截教道童" }).ok, true);
  assert.equal(g.world.placeAt(p.x, p.y)?.room, "ja_beach");
});

test("generation 15: 姜子牙's straight hook fishes for 王侯 (打神鞭); 陳塘關 lotus for 太乙 (混天綾); 左慈's 柑子 makes a 修士", () => {
  const g = new Game("weishui");
  const p = hero(g);
  const m = p.martial;
  m.exp = 10000;
  // 渭水
  const jz = g.npcs.get("jiangziya");
  p.x = jz.x; p.y = jz.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "姜子牙", topic: "釣什麼" }).message.includes("願者上鉤"));
  g.apply({ type: "say", player: "p", text: "你釣的是魚" });
  assert.equal(cur(m).progress, 0);
  g.apply({ type: "say", player: "p", text: "你釣的是王與侯" });
  assert.equal(cur(m).progress, 1);
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.dashenbian, 1);
  // 許都
  const zc = g.npcs.get("zuoci");
  p.x = zc.x; p.y = zc.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "左慈", topic: "柑子" }).message.includes("擲杯戲曹操"));
  p.inventory.ganzi = 1;
  { const h = g.world.places.findRoom("xd_palace"); p.x = h.x; p.y = h.y; } tell(g, "zuoci-ganzi", 1, 0); p.x = zc.x; p.y = zc.y;
  assert.equal(cur(m).progress, 1);
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.cultivator, true);
  // 陳塘關 → 崑崙
  const pond = g.world.places.findRoom("ct_pond");
  p.x = pond.x; p.y = pond.y;
  m.jing.cur = m.jing.max = 1000;
  assert.ok(g.apply({ type: "search", player: "p" }).message.includes("蓮"));
  const ty = g.npcs.get("taiyi");
  p.x = ty.x; p.y = ty.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "太乙真人", topic: "蓮花" }).message.includes("蓮花化身"));
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.hutianling, 1);
});

test("花果山 (generation 16): jump through the 水簾 into the cave and back; 須菩提 then teaches 筋斗雲 and 七十二變", () => {
  const g = new Game("huaguo");
  const p = hero(g);
  const m = p.martial;
  const lh = g.npcs.get("laohou");
  p.x = lh.x; p.y = lh.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "老猴", topic: "大王" }).message.includes("水簾洞"));
  tell(g, "hg-shuilian", 1); assert.equal(g.world.placeAt(p.x, p.y)?.room, "hg_pool", "washed out again");
  tell(g, "hg-shuilian", 2, 0);
  assert.equal(g.world.placeAt(p.x, p.y)?.room, "hg_cave", "through the waterfall");
  assert.equal(g.apply({ type: "ferry", player: "p", target: "小猴" }).ok, true);
  assert.equal(g.world.placeAt(p.x, p.y)?.room, "hg_pool");
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.houerjiu, 3);
  // 方寸山: after 求道, the two arts
  m.cultivator = true; m.realm = 0; m.quests.done["puti-qiudao"] = 1;
  const zs = g.npcs.get("puti");
  p.x = zs.x; p.y = zs.y;
  m.jing.cur = m.jing.max = 3000; m.exp = 20000; m.pot = 500;
  assert.equal(g.apply({ type: "learn", player: "p", target: "須菩提祖師", skill: "jindouyun", times: 1 }).ok, true);
  m.skills.jindouyun = { lv: 10, pts: 0 }; m.skills.qishierbian = { lv: 10, pts: 0 };
  m.neili = m.maxNeili = 500;
  assert.equal(g.apply({ type: "fly", player: "p", room: "hg_pool" }).ok, true);
  assert.equal(g.world.placeAt(p.x, p.y)?.room, "hg_pool", "a 筋斗雲 away");
  assert.equal(g.apply({ type: "transform", player: "p" }).ok, true);
  assert.ok(m.hidden > 0, "the beasts no longer see you");
});

test("應天府 (generation 17): the 文舉 road from 童生 to 狀元, 范進中舉, 兩莖燈草, and 槍替 against 查辦 (several quests at once)", () => {
  const g = new Game("rulin");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  const ticks = (n) => { for (let i = 0; i < n; i++) g.apply({ type: "tick", player: "p" }); };
  // several quests in hand at once
  to("zhoujin");
  assert.equal(g.apply({ type: "quest", player: "p", target: "周進" }).ok, true);
  to("fanmu");
  assert.equal(g.apply({ type: "quest", player: "p", target: "范母" }).ok, true);
  assert.equal(m.quests.list.length, 2);
  // 范進中舉: wine for the butcher, who slaps him awake
  to("hutuhu");
  p.inventory.shaojiu = 1;
  assert.equal(g.apply({ type: "give", player: "p", target: "胡屠戶", item: "shaojiu", count: 1 }).ok, true);
  assert.equal(p.inventory.laomuji, 1);
  to("fanmu");
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.quests.list.length, 1);
  // 童生 → 秀才
  m.skills.literate = { lv: 20, pts: 0 };
  to("zhoujin");
  assert.ok(g.apply({ type: "report", player: "p" }).message.includes("童生"));
  assert.equal(m.degrees["文舉"], "tongsheng");
  assert.equal(g.apply({ type: "quest", player: "p", target: "周進" }).ok, true);
  room("yt_cell");
  ticks(7); g.apply({ type: "say", player: "p", text: "好難" }); ticks(7);
  assert.equal(cur(m).progress, 0, "a word in the cell starts it over");
  ticks(5);
  assert.equal(cur(m).progress, 1);
  to("zhoujin");
  g.apply({ type: "report", player: "p" });
  assert.equal(m.degrees["文舉"], "xiucai");
  // 對立: take 潘三's 浮票, then hand it to the 學道
  to("pansan");
  assert.equal(g.apply({ type: "ask", player: "p", target: "潘三", topic: "槍手" }).ok, true);
  assert.equal(p.inventory.fupiao, 1);
  to("zhoujin");
  assert.equal(g.apply({ type: "ask", player: "p", target: "周進", topic: "槍替" }).ok, true);
  assert.equal(m.quests.list.length, 2, "both sides in hand");
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("槍替"), "the cheat's errand is closed");
  assert.equal(actives(m), 0);
  assert.equal(m.degrees["文舉"], "xiucai", "an honest 秀才 still");
  to("pansan");
  assert.equal(g.apply({ type: "ask", player: "p", target: "潘三", topic: "槍手" }).message.includes("接了任務"), false, "closed for good");
  // 鄉試 at night → 舉人; the butcher fawns
  to("zhoujin");
  g.apply({ type: "quest", player: "p", target: "周進" });
  while (!clockAt(g.time).night) g.time++;
  room("yt_cell");
  ticks(36);
  to("zhoujin");
  g.apply({ type: "report", player: "p" });
  assert.equal(m.degrees["文舉"], "juren");
  room("yt_street");
  const mk = g.world.places.findRoom("yt_market");
  p.x = mk.x + 1; p.y = mk.y;
  g.apply({ type: "move", player: "p", dir: "w" });
  assert.equal(p.inventory.zhurou, 2, "老爺！");
  // 會試: 蘇軾 was a 宋 man; 殿試 at 寅時 by the 午門
  to("zhoujin");
  g.apply({ type: "quest", player: "p", target: "周進" });
  { const h = g.world.places.findRoom("yt_hall"); p.x = h.x; p.y = h.y; } tell(g, "yt-huishi", 0, 1, 1, 0); to("zhoujin");
  g.apply({ type: "report", player: "p" });
  assert.equal(m.degrees["文舉"], "jinshi");
  to("huangmen");
  g.apply({ type: "quest", player: "p", target: "黃門官" });
  while (clockAt(g.time).shichen !== 2) g.time++;
  room("yt_wumen");
  ticks(12);
  to("huangmen");
  g.apply({ type: "report", player: "p" });
  assert.equal(m.degrees["文舉"], "zhuangyuan");
  assert.equal(p.inventory.zhuangyuanpao, 1);
  // 嚴監生: the second wick
  to("zhaoshi");
  g.apply({ type: "ask", player: "p", target: "趙氏", topic: "手指" });
  g.apply({ type: "emote", player: "p", text: "挑掉一莖燈草" });
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
});

test("槍替: the money, then 革去功名 and the 文舉 road closed", () => {
  const g = new Game("rulin2");
  const p = hero(g);
  const m = p.martial;
  m.degrees = { "文舉": "xiucai" };
  m.quests = { done: { "yt-tongsheng": 1, "yt-yuanshi": 1 } };
  const n = g.npcs.get("pansan"); p.x = n.x; p.y = n.y;
  g.apply({ type: "ask", player: "p", target: "潘三", topic: "槍手" });
  const c = g.world.places.findRoom("yt_cell"); p.x = c.x; p.y = c.y;
  for (let i = 0; i < 24; i++) g.apply({ type: "tick", player: "p" });
  p.x = n.x; p.y = n.y;
  const before = m.money;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.money - before, 50_000);
  assert.equal(m.degrees["文舉"], undefined, "革去功名");
  const z = g.npcs.get("zhoujin"); p.x = z.x; p.y = z.y;
  assert.equal(g.apply({ type: "quest", player: "p", target: "周進" }).ok, false, "no 鄉試 for the stripped");
});

test("清平縣 (generation 18): a post (俸祿, troops), cases, a bribe against the truth, and the 御史", () => {
  const g = new Game("qingping");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  m.degrees = { "文舉": "jinshi" };
  to("shiye");
  assert.equal(g.apply({ type: "quest", player: "p", target: "師爺" }).ok, true);
  const court = g.world.places.findRoom("qp_court");
  const intoCourt = () => { p.x = court.x; p.y = court.y + 1; assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, true); };
  intoCourt();
  to("shiye");
  assert.ok(g.apply({ type: "report", player: "p" }).ok);
  assert.equal(m.degrees["官職"], "zhixian");
  // 俸祿 at the turn of the day
  const bank = m.bank;
  while (clockAt(g.time + 1).day === clockAt(g.time).day) g.time++;
  g.apply({ type: "tick", player: "p" });
  assert.equal(m.bank - bank, 300);
  // troops: the 兵曹 raises up to the post's 300
  to("bingcao");
  m.money = 100_000;
  assert.equal(g.apply({ type: "recruit", player: "p", target: "兵曹", count: 500 }).ok, true);
  assert.equal(m.army.men, 300);
  // both sides of 灰闌: the bribe closes the true verdict
  to("madaniang");
  g.apply({ type: "ask", player: "p", target: "馬大娘", topic: "銀子" });
  to("zhanghaitang");
  g.apply({ type: "quest", player: "p", target: "張海棠" });
  p.x = court.x; p.y = court.y;
  tell(g, "qp-shouhui", 0);
  to("madaniang");
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("灰闌記"), "the true verdict is gone");
  assert.equal(m.taint, 1);
  // two more bribes and the 御史 has the post
  m.taint = 2;
  const q = { id: "test-bribe", name: "又一封銀子", giver: "shiye", intro: "", done: "", goal: { visit: { room: "qp_court", name: "公堂" } }, reward: { money: 100, taint: 1 } };
  C.quests.add(q);
  (m.quests.list ??= []).push({ id: "test-bribe", progress: 1 });
  to("shiye");
  const imp = g.apply({ type: "report", player: "p" });
  C.quests.remove("test-bribe");
  assert.ok(imp.message.includes("御史"));
  assert.equal(m.degrees["官職"], undefined, "革職");
  assert.equal(m.degrees["文舉"], "jinshi", "the degree stays");
});

test("祝家莊 (generation 18): 盤陀路 by the 白楊, then a siege with 梁山 troops; a 金丹 修士 stays out of mortal affairs", () => {
  const g = new Game("zhujia");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("songjiang");
  assert.equal(g.apply({ type: "recruit", player: "p", target: "宋江" }).ok, false, "not one of us yet");
  m.quests = { done: { "song-toumingzhuang": 1 } };
  g.apply({ type: "ask", player: "p", target: "宋江", topic: "祝家莊" });
  room("zj_maze");
  g.apply({ type: "say", player: "p", text: "見了白楊樹就轉彎" });
  assert.equal(g.world.placeAt(p.x, p.y).room, "zj_front");
  to("shixiu");
  g.apply({ type: "ferry", player: "p", target: "石秀" });
  to("songjiang");
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  g.apply({ type: "quest", player: "p", target: "宋江" });
  m.money = 100_000;
  assert.equal(g.apply({ type: "recruit", player: "p", target: "宋江" }).ok, true);
  assert.equal(m.army.men, 500);
  m.skills.bingfa = { lv: 40, pts: 0 };
  p.inventory.liangcao = 20;
  room("zj_front");
  assert.equal(g.apply({ type: "siege", player: "p" }).ok, true);
  for (let i = 0; i < 80 && m.battle; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(g.world.placeAt(p.x, p.y).room, "zj_yard", "the 莊 falls; 孫立 opens the gate");
  assert.ok(m.army.men > 0 && m.army.men < 500);
  assert.ok(p.inventory.liangcao < 20, "the troops ate");
  to("sunli"); g.apply({ type: "ferry", player: "p", target: "孫立" });
  to("songjiang");
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  // a 修士 at 金丹 no longer raises troops or sits exams
  m.cultivator = true; m.realm = C.realms.list().findIndex((r) => r.aloof);
  assert.equal(g.apply({ type: "recruit", player: "p", target: "宋江" }).ok, false);
});

test("東京校場 (generation 19): 武舉 by bow and stone; 槍挑小梁王 against 讓魁; then a 統制 raising troops", () => {
  const g = new Game("wuju");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("zongze");
  g.apply({ type: "quest", player: "p", target: "宗澤" });
  room("dj_range");
  g.apply({ type: "emote", player: "p", text: "拉弓射箭" });
  assert.equal(cur(m).progress, 0, "no bow, no arms");
  p.inventory.gong = 1; m.skills.unarmed = { lv: 60, pts: 0 };
  g.apply({ type: "emote", player: "p", text: "拉弓射箭" });
  assert.equal(cur(m).progress, 1);
  to("zongze"); g.apply({ type: "report", player: "p" });
  g.apply({ type: "quest", player: "p", target: "宗澤" });
  room("dj_field"); g.apply({ type: "emote", player: "p", text: "雙手舉起石墩" });
  to("zongze"); g.apply({ type: "report", player: "p" });
  assert.equal(m.degrees["武舉"], "wujuren");
  // both offers in hand; killing 小梁王 wins the day and closes the bribe
  g.apply({ type: "quest", player: "p", target: "宗澤" });
  to("zhangbangchang");
  g.apply({ type: "ask", player: "p", target: "張邦昌", topic: "銀子" });
  assert.equal(m.quests.list.length, 2);
  m.quests.list.find((x) => x.id === "dj-duokui").progress = 1;
  to("zongze");
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("讓魁"));
  assert.equal(m.degrees["武舉"], "wuzhuangyuan");
  // 岳飛 teaches; 從軍 makes a 統制 who raises 1500 with 牛皋
  to("yuefei");
  m.jing.cur = m.jing.max = 3000; m.exp = 200_000; m.pot = 500;
  assert.equal(g.apply({ type: "learn", player: "p", target: "岳飛", skill: "yuejiaqiang", times: 1 }).ok, true);
  to("zongze"); g.apply({ type: "quest", player: "p", target: "宗澤" });
  const camp = g.world.places.findRoom("dj_camp"); p.x = camp.x - 1; p.y = camp.y;
  g.apply({ type: "move", player: "p", dir: "e" });
  to("zongze"); g.apply({ type: "report", player: "p" });
  assert.equal(m.degrees["武職"], "tongzhi");
  to("niugao"); m.money = 1_000_000;
  g.apply({ type: "recruit", player: "p", target: "牛皋" });
  assert.equal(m.army.men, 1500);
});

test("西城 (generation 19): 空城計: open the gate, then play the 琴 on the tower alone and silent", () => {
  const g = new Game("xicheng");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("wangping");
  g.apply({ type: "ask", player: "p", target: "王平", topic: "司馬懿" });
  room("xc_gate"); tell(g, "xc-kaicheng", 0); assert.ok(!cur(m).progress, "a crack is not open"); tell(g, "xc-kaicheng", 2, 0);
  to("wangping"); g.apply({ type: "report", player: "p" });
  g.apply({ type: "quest", player: "p", target: "王平" });
  assert.equal(p.inventory.qin, 1);
  m.army = { men: 100, morale: 100 };
  room("xc_tower");
  for (let i = 0; i < 31; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 0, "troops at your back: 司馬懿 sees through it");
  delete m.army;
  for (let i = 0; i < 31; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1);
  to("wangping"); g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.yushan, 1);
  assert.equal(p.inventory.qin ?? 0, 0, "the 琴 goes back");
});

test("赤壁 (generation 20): arrows in the fog, the east wind at 三更, fire on the chained ships; 梁山 holds 金沙灘 in three waves", async () => {
  const g = new Game("chibi");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("zhouyu");
  g.apply({ type: "quest", player: "p", target: "周瑜" });
  to("lusu");
  assert.equal(g.apply({ type: "ferry", player: "p", target: "魯肅" }).ok, true);
  assert.equal(g.world.placeAt(p.x, p.y).room, "cb_river");
  tell(g, "cb-jiejian", 1, 0);
  assert.equal(cur(m).stage, 1, "under a bright moon one turns back");
  tell(g, "cb-jiejian", 1, 1, 0);
  assert.equal(cur(m).progress, 1);
  to("zhouyu"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  to("lusu"); g.apply({ type: "ask", player: "p", target: "魯肅", topic: "東風" });
  while (clockAt(g.time).shichen === 0) g.time++;
  while (clockAt(g.time).shichen !== 0) g.time++;
  room("cb_altar");
  for (let i = 0; i < 12; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1);
  to("lusu"); g.apply({ type: "report", player: "p" });
  to("zhouyu"); g.apply({ type: "quest", player: "p", target: "周瑜" });
  m.money = 1_000_000;
  assert.equal(g.apply({ type: "recruit", player: "p", target: "周瑜" }).ok, true);
  m.skills.bingfa = { lv: 30, pts: 0 }; p.inventory.liangcao = 30;
  room("cb_river");
  g.apply({ type: "siege", player: "p" });
  for (let i = 0; i < 80 && m.battle; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1, "the chained ships burn");
  to("zhouyu"); g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.duduji, 1);
  // 金沙灘: three waves, held from behind the shore
  const g2 = new Game("gaoqiu");
  const q = hero(g2);
  const n = q.martial;
  n.quests = { done: { "song-toumingzhuang": 1, "zj-dazhuang": 1 } };
  const sj = g2.npcs.get("songjiang"); q.x = sj.x; q.y = sj.y;
  g2.apply({ type: "quest", player: "p", target: "宋江" });
  n.money = 100_000;
  g2.apply({ type: "recruit", player: "p", target: "宋江" });
  q.inventory.liangcao = 30;
  const beach = g2.world.places.findRoom("ls_beach"); q.x = beach.x; q.y = beach.y;
  assert.equal(g2.apply({ type: "siege", player: "p" }).ok, true);
  let waves = 1;
  for (let i = 0; i < 150 && n.battle; i++) { g2.apply({ type: "tick", player: "p" }); waves = Math.max(waves, cur(n).wave ?? 1); }
  assert.equal(waves, 3, "three waves came");
  assert.equal(cur(n).progress, 1, "held");
});

test("高老莊 and 火焰山 (generation 21): the bride's clothes at night, 取經 tames the pig; a false fan, then the bug in the tea and the spell", () => {
  const g = new Game("xiyou21");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("gaotaigong");
  g.apply({ type: "ask", player: "p", target: "高太公", topic: "妖怪" });
  assert.equal(p.inventory.xiuyi, 1);
  m.wear = "xiuyi";
  while (!clockAt(g.time).night) g.time++;
  room("gl_room");
  for (let i = 0; i < 6; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1);
  delete m.wear;
  to("gaotaigong"); g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.xiuyi ?? 0, 0);
  g.apply({ type: "quest", player: "p", target: "高太公" });
  room("gl_cave");
  tell(g, "gl-yunzhan", 0, 3, 2);
  to("gaotaigong"); g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.dingpa, 1);
  // 火焰山
  to("hytudi");
  g.apply({ type: "ask", player: "p", target: "土地", topic: "芭蕉扇" });
  to("luocha");
  g.apply({ type: "say", player: "p", text: "借扇一用" });
  assert.equal(p.inventory.jiashan, 1);
  room("hy_foot"); tell(g, "hy-yidiao", 1, 1, 1);
  to("hytudi"); assert.ok(g.apply({ type: "report", player: "p" }).message.includes("假扇"));
  assert.equal(g.apply({ type: "quest", player: "p", target: "土地" }).ok, false, "a mortal cannot change shape");
  m.cultivator = true; m.realm = 0;
  g.apply({ type: "quest", player: "p", target: "土地" });
  room("hy_bajiao");
  assert.equal(g.apply({ type: "choose", player: "p", id: "hy-erdiao", n: 1 }).ok, false, "not in one's own shape");
  m.guise = 10;
  tell(g, "hy-erdiao", 1, 1, 0);
  assert.ok(!cur(m).progress, "her teeth are quicker");
  tell(g, "hy-erdiao", 1);
  assert.equal(cur(m).progress, 1);
  to("hytudi"); g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.bajiaoshan, 1);
  g.apply({ type: "quest", player: "p", target: "土地" });
  to("niumowang");
  assert.ok(g.apply({ type: "ask", player: "p", target: "牛魔王", topic: "口訣" }).message.includes("呬嘘呵吸嘻吹呼"));
  room("hy_foot"); g.apply({ type: "say", player: "p", text: "呬嘘呵吸嘻吹呼" });
  to("hytudi"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
});

test("聊齋 and 白虎嶺 (generation 22): refuse the 羅剎 gold and bury 小倩 (燕赤霞 teaches), or take it; peek at the 畫皮; strike the 屍魔 three times", () => {
  const g = new Game("liaozhai");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  while (!clockAt(g.time).night) g.time++;
  g.apply({ type: "tick", player: "p" });
  to("xiaoqian");
  g.apply({ type: "ask", player: "p", target: "聶小倩", topic: "黃金" });
  g.apply({ type: "ask", player: "p", target: "聶小倩", topic: "黃金" });
  assert.equal(m.quests.list.length, 2, "both sides of the gold");
  g.apply({ type: "say", player: "p", text: "非義之物，我不要" });
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("收下黃金"), "taking it is closed now");
  g.apply({ type: "quest", player: "p", target: "聶小倩" });
  room("lr_back");
  g.apply({ type: "search", player: "p" });
  assert.equal(p.inventory.xiaoqiangu, 1);
  tell(g, "xq-guizang", 0, 1, 3, 1);
  to("xiaoqian"); g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.xiaoqiangu ?? 0, 0);
  to("yanchixia");
  m.jing.cur = m.jing.max = 3000; m.exp = 200_000; m.pot = 500;
  assert.equal(g.apply({ type: "learn", player: "p", target: "燕赤霞", skill: "yanshijian", times: 1 }).ok, true);
  // 畫皮
  to("taiyuandaoshi");
  g.apply({ type: "ask", player: "p", target: "道士", topic: "邪氣" });
  while (!clockAt(g.time).night) g.time++;
  room("ty_window"); tell(g, "hp-kuichuang", 1, 0, 0);
  to("taiyuandaoshi"); g.apply({ type: "report", player: "p" });
  g.apply({ type: "quest", player: "p", target: "道士" });
  p.inventory.huapi = 1;
  g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.taomujian, 1);
  // 白骨精
  to("bhtudi");
  g.apply({ type: "ask", player: "p", target: "土地", topic: "白骨" });
  assert.equal(cur(m).id, "bh-sanda");
  cur(m).progress = 3;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
});

test("東海 and 勞山 (generation 23): cross to 蓬萊 by your own means; 漢鍾離's 十試 needs clean hands; the 勞山 wall", () => {
  const g = new Game("baxian");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("lvdongbin");
  g.apply({ type: "quest", player: "p", target: "呂洞賓" });
  const ge = g.world.places.findRoom("dh_ge"); p.x = ge.x; p.y = ge.y;
  assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, false, "no swimming yet");
  m.skills.shuixing = { lv: 40, pts: 0 }; m.qi.cur = m.qi.max = 500;
  for (let i = 0; i < 4; i++) assert.equal(g.apply({ type: "move", player: "p", dir: "n" }).ok, true);
  assert.equal(g.world.placeAt(p.x, p.y).room, "dh_penglai");
  assert.equal(cur(m).progress, 1);
  to("zhangguolao"); g.apply({ type: "ferry", player: "p", target: "張果老" });
  to("lvdongbin"); g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.hulu, 1);
  // 十試: a single bribe on record and the 蓬萊閣 sits in vain
  m.exp = 50_000; m.taint = 1;
  to("zhongliquan"); g.apply({ type: "ask", player: "p", target: "漢鍾離", topic: "十試" });
  const pick = (n) => g.apply({ type: "choose", player: "p", id: "dh-shishi", n }).ok;
  assert.equal(pick(0), false, "greed shows");
  m.taint = 0;
  assert.ok(pick(0)); assert.ok(pick(1)); assert.equal(cur(m), undefined, "one quarrels over the price, and has to start over");
  g.apply({ type: "ask", player: "p", target: "漢鍾離", topic: "十試" });
  for (const n of [0, 0, 0, 0, 0, 0, 0, 1]) assert.ok(pick(n));
  g.apply({ type: "report", player: "p" });
  assert.equal(m.cultivator, true, "a 修士 now");
  // 勞山
  to("laoshandaoshi");
  g.apply({ type: "quest", player: "p", target: "勞山道士" });
  p.inventory.wood = 10;
  g.apply({ type: "report", player: "p" });
  g.apply({ type: "quest", player: "p", target: "勞山道士" });
  while (!clockAt(g.time).night) g.time++;
  for (let i = 0; i < 24; i++) g.apply({ type: "tick", player: "p" });
  g.apply({ type: "report", player: "p" });
  g.apply({ type: "quest", player: "p", target: "勞山道士" });
  g.apply({ type: "emote", player: "p", text: "低頭往牆裡一衝" });
  assert.equal(g.world.placeAt(p.x, p.y).room, "ls2_back");
  to("laoshandaotong"); g.apply({ type: "ferry", player: "p", target: "道童" });
  to("laoshandaoshi"); g.apply({ type: "report", player: "p" });
  assert.equal(p.inventory.daopao, 1);
});

test("女兒國 and 西湖 (generation 24): the 子母河 and the 落胎泉; marry the queen or go west; 法海's bowl or a warning", async () => {
  const { weatherAt, WEATHER_TICKS } = await import("../dist/shared/time.js");
  const g = new Game("nverguo");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("shaopo");
  g.apply({ type: "say", player: "p", text: "好渴啊" });
  assert.equal(p.inventory.zimuheshui, 1);
  g.apply({ type: "eat", player: "p", item: "zimuheshui" });
  assert.ok(m.conditions?.huaitai, "with child");
  to("yicheng"); g.apply({ type: "ask", player: "p", target: "驛丞", topic: "肚子痛" });
  cur(m).progress = 1; p.inventory.luotaiquan = 1;
  g.apply({ type: "report", player: "p" });
  g.apply({ type: "eat", player: "p", item: "luotaiquan" });
  assert.ok(!m.conditions?.huaitai, "the spring undoes it");
  to("nvwang");
  g.apply({ type: "ask", player: "p", target: "女王", topic: "婚事" });
  g.apply({ type: "ask", player: "p", target: "女王", topic: "婚事" });
  { const h = g.world.places.findRoom("nv_palace"); p.x = h.x; p.y = h.y; } tell(g, "nv-cihun", 1, 0); to("nvwang");
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("招贅為王"));
  assert.equal(p.inventory.tongguanwendie, 1);
  // 西湖: the umbrella in the rain; then the warning closes 法海's bowl
  to("xuxuan"); g.apply({ type: "ask", player: "p", target: "許宣", topic: "借傘" });
  p.inventory.yusan = 1;
  while (!["drizzle", "storm"].includes(weatherAt(g.world.seed, g.time)?.id)) g.time += WEATHER_TICKS;
  room("xh_bridge"); g.apply({ type: "say", player: "p", text: "這傘借給兩位" });
  to("xuxuan"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  to("fahai"); g.apply({ type: "ask", player: "p", target: "法海", topic: "白娘子" });
  assert.equal(p.inventory.boyu, 1);
  to("qingqing"); g.apply({ type: "ask", player: "p", target: "青青", topic: "救" });
  g.apply({ type: "say", player: "p", text: "法海要來了，快走" });
  const w = g.apply({ type: "report", player: "p" });
  assert.ok(w.message.includes("缽盂收妖"), "the bowl errand is over");
  assert.equal(p.inventory.boyu ?? 0, 0, "the bowl goes back");
  assert.equal(p.inventory.lingzhi, 2);
});

test("正邪: the other side of the stories (馬強's men, 曹營), virtue from deeds and killings, and 申公豹 for 修士 who lean 邪", () => {
  const g = new Game("zhengxie");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  // 霸王莊: burn the ledger for 馬強; 艾虎's errand closes
  to("maqiang");
  g.apply({ type: "ask", player: "p", target: "馬強", topic: "投靠" });
  p.inventory.zhangbu = 1;
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("黑賬簿") && r.message.includes("邪氣"));
  assert.equal(m.virtue, -40);
  to("aihu");
  assert.equal(g.apply({ type: "ask", player: "p", target: "艾虎", topic: "賬簿" }).message.includes("接了任務"), false);
  // 劫鏢: killing a 鏢師 (a 武師) costs more virtue
  to("maqiang"); g.apply({ type: "ask", player: "p", target: "馬強", topic: "劫鏢" });
  cur(m).progress = 1;
  g.apply({ type: "report", player: "p" });
  assert.equal(m.virtue, -50);
  // 曹營: 獻阿斗 closes 單騎救主
  to("caocao"); g.apply({ type: "ask", player: "p", target: "曹操", topic: "阿斗" });
  p.inventory.adou = 1;
  assert.ok(g.apply({ type: "report", player: "p" }).message.includes("單騎救主"));
  m.money = 1_000_000;
  assert.equal(g.apply({ type: "recruit", player: "p", target: "曹操" }).ok, true, "曹操 lends troops now");
  // 申公豹 takes only 修士 who lean 邪
  m.cultivator = true; m.realm = 0;
  to("shengongbao");
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "申公豹" }).ok, false, "-60 is not far enough");
  m.virtue = -200;
  assert.equal(g.apply({ type: "apprentice", player: "p", target: "申公豹" }).ok, true);
});

test("襄陽王府 (generation 25): break the 銅網陣 with 機關 and take the 盟書, or serve 襄陽王 and learn from 鄧車; 牛魔王's side of the fan", () => {
  const g = new Game("xiangyang");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("zhanzhao"); g.apply({ type: "ask", player: "p", target: "展昭", topic: "盟書" });
  room("xy_net");
  g.apply({ type: "emote", player: "p", text: "看準消息" });
  assert.equal(g.world.placeAt(p.x, p.y).room, "xy_net", "no 機關, no way through");
  m.skills.jiguan = { lv: 40, pts: 0 };
  g.apply({ type: "emote", player: "p", text: "看準消息" });
  assert.equal(g.world.placeAt(p.x, p.y).room, "xy_tower");
  g.apply({ type: "search", player: "p" });
  assert.equal(p.inventory.mengshu, 1);
  to("shenzhongyuan"); g.apply({ type: "ferry", player: "p", target: "沈仲元" });
  to("zhanzhao"); g.apply({ type: "report", player: "p" });
  g.apply({ type: "ask", player: "p", target: "展昭", topic: "盟書" });
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("除錦毛鼠") && m.virtue === 30);
  // the other way, in another world: serve 襄陽王, then 鄧車
  const g2 = new Game("xiangyang2");
  const q = hero(g2); const n = q.martial;
  const to2 = (id) => { const x = g2.npcs.get(id); q.x = x.x; q.y = x.y; };
  n.exp = 250_000; to2("xiangyangwang"); g2.apply({ type: "ask", player: "p", target: "襄陽王", topic: "投效" });
  cur(n).progress = 1; n.virtue = -80;
  g2.apply({ type: "report", player: "p" });
  assert.equal(n.virtue, -110);
  to2("dengche");
  assert.equal(g2.apply({ type: "apprentice", player: "p", target: "鄧車" }).ok, true);
  // 牛魔王: warn 羅剎女 and 二調 is gone
  to2("niumowang"); g2.apply({ type: "ask", player: "p", target: "牛魔王", topic: "護扇" });
  const bj = g2.world.places.findRoom("hy_bajiao");
  if (bj) {
    q.x = bj.x; q.y = bj.y; tell(g2, "hy-hushan", 2, 0);
    to2("niumowang"); assert.ok(g2.apply({ type: "report", player: "p" }).message.includes("二調芭蕉扇"));
  }
});

test("誅仙陣 (generation 26): only a 闡教 disciple may break it, only a 截教 one may hold it; one side closes the other", () => {
  const g = new Game("zhuxian");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  m.cultivator = true; m.realm = 0;
  to("guangchengzi");
  assert.equal(g.apply({ type: "ask", player: "p", target: "廣成子", topic: "誅仙陣" }).message.includes("接了任務"), false, "not 闡教");
  m.master = "taiyi";
  assert.ok(g.apply({ type: "ask", player: "p", target: "廣成子", topic: "誅仙陣" }).message.includes("接了任務"));
  cur(m).progress = 1;
  g.apply({ type: "report", player: "p" });
  m.master = "duobao";
  to("wuyunxian");
  assert.equal(g.apply({ type: "ask", player: "p", target: "烏雲仙", topic: "誅仙陣" }).message.includes("接了任務"), false, "closed by the other side");
});

test("長葉林 (generation 27): rob the 皇槓 with 程咬金 (三板斧) or guard it for 秦瓊 (秦家鐧法)", () => {
  const g = new Game("shuotang");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("qinqiong"); g.apply({ type: "ask", player: "p", target: "秦瓊", topic: "皇槓" });
  to("chengyaojin"); g.apply({ type: "ask", player: "p", target: "程咬金", topic: "皇槓" });
  assert.equal(m.quests.list.length, 2);
  while (!clockAt(g.time).night) g.time++;
  room("cy_lin");
  for (let i = 0; i < 24; i++) g.apply({ type: "tick", player: "p" });
  to("qinqiong");
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("劫皇槓"));
  assert.equal(p.inventory.shutongjian, 1);
  assert.equal(m.virtue, 15);
  m.jing.cur = m.jing.max = 3000; m.exp = 300_000; m.pot = 500;
  assert.equal(g.apply({ type: "learn", player: "p", target: "秦瓊", skill: "qinjiajian", times: 1 }).ok, true);
});

test("妖怪 sides: silence the 土地 for 白骨夫人 (白骨爪), or kill the 道士 for the painted ghost (畫皮術, a disguise art)", () => {
  const g = new Game("yaoguai");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  to("baigujing"); g.apply({ type: "ask", player: "p", target: "村姑", topic: "土地" });
  cur(m).progress = 1; g.apply({ type: "report", player: "p" });
  to("bhtudi");
  assert.equal(g.apply({ type: "ask", player: "p", target: "土地", topic: "白骨" }).message.includes("接了任務"), false);
  to("huapigui"); g.apply({ type: "ask", player: "p", target: "佳人", topic: "道士" });
  cur(m).progress = 1; g.apply({ type: "report", player: "p" });
  assert.equal(m.virtue, -40);
  m.cultivator = true; m.realm = 0; m.jing.cur = m.jing.max = 3000; m.exp = 300_000; m.pot = 500;
  assert.equal(g.apply({ type: "learn", player: "p", target: "佳人", skill: "huapishu", times: 1 }).ok, true);
});

test("generation 28: 嬰寧's 梅花; free 華光's mother or keep her in 酆都; 鐵杵磨針 on 武當 (玄天劍法)", () => {
  const g = new Game("nanbei");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("wangzifu"); g.apply({ type: "ask", player: "p", target: "王子服", topic: "梅花" });
  assert.equal(p.inventory.meihua, 1);
  room("yn_yard"); tell(g, "yn-xunmei", 0, 3, 0);
  to("wangzifu"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  m.cultivator = true; m.realm = 0;
  to("panguan"); g.apply({ type: "ask", player: "p", target: "判官", topic: "華光" });
  to("huaguang"); g.apply({ type: "ask", player: "p", target: "華光", topic: "救母" });
  room("fd_prison");
  for (let i = 0; i < 36; i++) g.apply({ type: "tick", player: "p" });
  to("panguan");
  assert.ok(g.apply({ type: "report", player: "p" }).message.includes("三下酆都"));
  assert.equal(p.inventory.panguanbi, 1);
  to("mozhenpo"); g.apply({ type: "ask", player: "p", target: "老婆婆", topic: "鐵杵" });
  for (let i = 0; i < 72; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  to("zhenwu"); m.jing.cur = m.jing.max = 3000; m.exp = 300_000; m.pot = 500;
  assert.equal(g.apply({ type: "learn", player: "p", target: "真武", skill: "xuantianjian", times: 1 }).ok, true);
});

test("a shouted line counts for a 迷題 like a said one; a hidden errand when hands are full says so", () => {
  const g = new Game("shout");
  const p = hero(g);
  const m = p.martial;
  m.degrees = { "官職": "zhixian" };
  const n = g.npcs.get("zhixiang"); p.x = n.x; p.y = n.y;
  g.apply({ type: "ask", player: "p", target: C.npcs.get("zhixiang").name, topic: C.quests.get("yz2-jianzhen").askTopic.split("|")[0] });
  const c = g.world.places.findRoom("yzc_daming"); p.x = c.x; p.y = c.y;
  g.apply({ type: "shout", player: "p", text: "第六次" });
  assert.equal(cur(m).progress, 1);
  m.quests.list = [1, 2, 3, 4, 5].map((i) => ({ id: "x" + i, progress: 0 }));
  const md = g.npcs.get("madaniang"); p.x = md.x; p.y = md.y;
  assert.ok(g.apply({ type: "ask", player: "p", target: "馬大娘", topic: "銀子" }).message.includes("任務太多"));
});

test("華陰縣 (generation 29): 鬥蟲 for stakes (odds by strength, a beaten cricket may die); 促織 for 成名, then the little cricket", () => {
  const g = new Game("cuzhi");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("chongfan");
  assert.equal(g.apply({ type: "cricket", player: "p", target: "蟲販", stake: 100 }).ok, false, "no cricket");
  m.money = 100_000;
  g.apply({ type: "buy", player: "p", target: "蟲販", item: "qingmatou", count: 3 });
  assert.equal(p.inventory.qingmatou, 3);
  let wins = 0, bouts = 0;
  for (let i = 0; i < 30 && p.inventory.qingmatou; i++) {
    const before = m.money;
    assert.equal(g.apply({ type: "cricket", player: "p", target: "蟲販", stake: 100 }).ok, true);
    bouts++; if (m.money > before) wins++;
    g.apply({ type: "tick", player: "p" });
  }
  assert.ok(wins >= 1 && bouts >= 3, `some bouts are won (${wins}/${bouts})`);
  // 促織
  to("chengming"); g.apply({ type: "ask", player: "p", target: "成名", topic: "促織" });
  room("hy2_tomb"); g.apply({ type: "search", player: "p" });
  assert.equal(p.inventory.qingxiangjinchi, 1);
  to("chengming"); g.apply({ type: "report", player: "p" });
  g.apply({ type: "ask", player: "p", target: "成名", topic: "小促織" });
  room("hy2_yamen"); tell(g, "hy2-xiaochong", 0, 2, 0);
  to("chengming"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.xiaocuzhi ?? 0, 0);
});

test("海外諸國 (generation 30): 君子國 haggles upward; in 大人國 the cloud underfoot shows 正邪", () => {
  const g = new Game("jinghua");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("tangao"); g.apply({ type: "ask", player: "p", target: "唐敖", topic: "君子國" });
  room("hw_junzi"); g.apply({ type: "say", player: "p", text: "這價錢太便宜了，我多給你些" });
  to("tangao"); g.apply({ type: "report", player: "p" });
  assert.equal(m.virtue, 10);
  m.virtue = -300;
  const d = g.npcs.get("darenmin");
  p.x = d.x - 1; p.y = d.y;
  const r = g.apply({ type: "move", player: "p", dir: "e" });
  const text = [r.message, ...(r.events ?? []).map((e) => e.text)].join(" ");
  assert.ok(text.includes("黑雲"), text);
});

test("《搜神記》 (generation 31): the sword behind the pine, for 眉間尺 or for the king; 李寄 and the great snake", () => {
  const g = new Game("soushen");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("moye"); g.apply({ type: "ask", player: "p", target: "莫邪", topic: "雄劍" });
  to("chuwangshi"); g.apply({ type: "ask", player: "p", target: "使者", topic: "千金" });
  room("gj_pine"); g.apply({ type: "search", player: "p" });
  assert.equal(p.inventory.ganjiangjian, 1);
  to("moye");
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("獻劍楚王"));
  assert.equal(p.inventory.mojianjian, 1);
  to("liji"); g.players.get("p").martial.exp = 30_000; g.apply({ type: "ask", player: "p", target: "李寄", topic: "大蛇" });
  assert.equal(p.inventory.michao, 3);
  cur(m).progress = 1;
  g.apply({ type: "report", player: "p" });
  assert.equal(m.virtue, 35);
});

test("everyday jobs: 押大小 at the 莊家, 押鏢 for the 威遠鏢局 (in time); 杜十娘 either way", () => {
  const g = new Game("jobs");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("zhuangjia"); m.money = 100_000;
  let changed = 0;
  for (let i = 0; i < 20; i++) { const b = m.money; const r = g.apply({ type: "gamble", player: "p", target: "莊家", big: i % 2 === 0, stake: 100 }); assert.ok(r.ok, r.message); if (m.money !== b) changed++; g.apply({ type: "tick", player: "p" }); }
  assert.equal(changed, 20, "every throw wins or loses");
  // 押鏢: three routes in hand by asking thrice; deliver one
  to("zongbiaotou");
  for (let i = 0; i < 3; i++) g.apply({ type: "ask", player: "p", target: "總鏢頭", topic: "押鏢" });
  assert.equal(m.quests.list.length, 3);
  assert.equal(p.inventory.biaohuo, 3);
  room("yt_market"); g.apply({ type: "tick", player: "p" });
  to("zongbiaotou");
  const before = m.money;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.money - before, 1000);
  // 杜十娘: both sides in hand; 一片真心 closes 說合
  to("sunfu"); g.apply({ type: "ask", player: "p", target: "孫富", topic: "十娘" });
  to("dushiniang"); g.apply({ type: "ask", player: "p", target: "杜十娘", topic: "箱子" });
  { const b = g.world.places.findRoom("gz_liboat"); p.x = b.x; p.y = b.y; } tell(g, "gz-zhenxin", 0, 1, 3, 2, 1); to("dushiniang");
  const r = g.apply({ type: "report", player: "p" });
  assert.ok(r.message.includes("說合"));
  assert.equal(p.inventory.yemingzhu, 1);
});

test("everyday: 釣魚 by water with a rod (the art widens the catch); 懸賞 notices from the 捕頭", () => {
  const g = new Game("fishing");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  to("yuweng");
  assert.equal(g.apply({ type: "fish", player: "p" }).ok, false, "no rod");
  m.money = 10_000;
  g.apply({ type: "buy", player: "p", target: "老漁翁", item: "yugan" });
  // find a spot by water
  let spot;
  for (let dx = -6; dx <= 6 && !spot; dx++) for (let dy = -6; dy <= 6 && !spot; dy++) {
    const x = p.x + dx, y = p.y + dy;
    if (g.world.get(x, y) !== "water" && ["n", "s", "e", "w"].some((d) => g.world.get(x + ({ e: 1, w: -1 }[d] ?? 0), y + ({ n: -1, s: 1 }[d] ?? 0)) === "water")) spot = { x, y };
  }
  p.x = spot.x; p.y = spot.y;
  m.jing.cur = m.jing.max = 1000;
  let caught = 0;
  for (let i = 0; i < 40; i++) { const before = Object.values(p.inventory).reduce((a, b) => a + b, 0); g.apply({ type: "fish", player: "p" }); if (Object.values(p.inventory).reduce((a, b) => a + b, 0) > before) caught++; g.apply({ type: "tick", player: "p" }); }
  assert.ok(caught > 5, `caught ${caught}`);
  assert.ok((m.skills.diaoyu?.lv ?? 0) >= 0);
  assert.equal(p.inventory.jinli ?? 0, 0, "the golden carp needs a master");
  // 懸賞
  to("butou"); m.exp = 1000;
  for (let i = 0; i < 3; i++) g.apply({ type: "ask", player: "p", target: "捕頭", topic: "懸賞" });
  assert.equal(m.quests.list.length, 3);
});

test("滄州 (generation 33): the stone beast is found upstream, not downstream; laugh at the hanged ghost", () => {
  const g = new Game("yuewei");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  to("hegansi"); g.apply({ type: "ask", player: "p", target: "老僧", topic: "石獸" });
  to("laohebing"); assert.ok(g.apply({ type: "ask", player: "p", target: "老河兵", topic: "石獸" }).message.includes("上流"));
  room("cz_down"); g.apply({ type: "search", player: "p" });
  assert.equal(p.inventory.shishou ?? 0, 0, "not downstream");
  room("cz_up"); g.apply({ type: "search", player: "p" });
  assert.equal(p.inventory.shishou, 1);
  to("hegansi"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  to("shuzhaizhu"); g.apply({ type: "ask", player: "p", target: "主人", topic: "鬼" });
  while (!clockAt(g.time).night) g.time++;
  room("cz_study"); tell(g, "cz-yigui", 1, 1, 0);
  to("shuzhaizhu"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
});

test("宛市 (generation 34): say you are a ghost too, then spit at the 宛市; hides into armour with 皮革", () => {
  const g = new Game("dingbo");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const room = (id) => { const r = g.world.places.findRoom(id); p.x = r.x; p.y = r.y; };
  while (!clockAt(g.time).night) g.time++;
  g.apply({ type: "tick", player: "p" });
  to("yegui");
  g.apply({ type: "ask", player: "p", target: "夜行人", topic: "誰" });
  tell(g, "ws-yigui", 1, 1, 1);
  g.apply({ type: "report", player: "p" });
  assert.ok(g.apply({ type: "ask", player: "p", target: "夜行人", topic: "怕" }).message.includes("唾"));
  g.apply({ type: "ask", player: "p", target: "夜行人", topic: "宛市" });
  room("ws_market"); tell(g, "ws-maiyang", 1, 0); assert.ok(!cur(m).progress, "a rope is no use"); tell(g, "ws-maiyang", 1);
  to("yegui");
  const before = m.money;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.money - before, 1500);
  // 皮革: four dog hides make a 皮甲
  m.skills.craft = { lv: 30, pts: 0 }; m.skills.pige = { lv: 10, pts: 0 };
  p.inventory.goupi = 4;
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "pijia-goupi" }).ok, true);
  assert.equal(p.inventory.pijia, 1);
});

test("generation 35: 杜子春's furnace (silent through the illusions → 修士); 裴航's jade mortar and a hundred days of pounding", () => {
  const g = new Game("tangchuanqi");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  m.exp = 30_000;
  to("zsdaoshi"); g.apply({ type: "ask", player: "p", target: "老道士", topic: "煉丹" });
  for (let i = 0; i < 7; i++) g.apply({ type: "tick", player: "p" });
  g.apply({ type: "say", player: "p", text: "噫！" });
  for (let i = 0; i < 7; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 0, "one word and it starts over");
  for (let i = 0; i < 30; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1);
  g.apply({ type: "report", player: "p" });
  assert.equal(m.cultivator, true);
  // 裴航
  const g2 = new Game("peihang");
  const q = hero(g2); const n = q.martial;
  const to2 = (id) => { const x = g2.npcs.get(id); q.x = x.x; q.y = x.y; };
  to2("lqlaoyu"); g2.apply({ type: "ask", player: "p", target: "老嫗", topic: "玉杵臼" });
  n.money = 50_000;
  to2("yuqilao"); assert.equal(g2.apply({ type: "buy", player: "p", target: "老翁", item: "yuchujiu" }).ok, true);
  to2("lqlaoyu"); g2.apply({ type: "report", player: "p" });
  g2.apply({ type: "quest", player: "p", target: "老嫗" });
  while (clockAt(g2.time).night) g2.time++;
  for (let i = 0; i < 48; i++) g2.apply({ type: "tick", player: "p" });
  assert.equal(g2.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(n.cultivator, true);
});

test("generation 36: 臨安 — 賣油 job, 秦重's ten taels and night watch, 花魁 saved or taken (opposed)", () => {
  const g = new Game("linan");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const toRoom = (r) => { const s = g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  // 賣油
  to("zhushilao"); g.apply({ type: "ask", player: "p", target: "朱十老", topic: "賣油" });
  assert.equal(cur(m).id, "la-maiyou");
  toRoom("la_temple"); g.apply({ type: "tick", player: "p" });
  to("zhushilao"); const before = m.money;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(m.money > before);
  // 秦重
  to("qinzhong"); g.apply({ type: "ask", player: "p", target: "秦重", topic: "花魁" });
  toRoom("la_wang"); g.apply({ type: "tick", player: "p" });
  to("qinzhong"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  g.apply({ type: "quest", player: "p", target: "秦重" });
  assert.equal(cur(m).id, "la-shouye");
  while (!clockAt(g.time).night) g.time++;
  toRoom("la_meiniang");
  for (let i = 0; i < 31; i++) g.apply({ type: "tick", player: "p" });
  to("qinzhong"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  // both sides in hand; taking 吳八's side closes 九媽's
  to("wangjiuma"); g.apply({ type: "ask", player: "p", target: "王九媽", topic: "吳八" });
  to("wubagong"); g.apply({ type: "ask", player: "p", target: "吳八公子", topic: "花魁" });
  assert.equal(actives(m), 2);
  toRoom("la_wang"); g.apply({ type: "say", player: "p", text: "吳八公子有請" });
  to("wubagong"); const v = m.virtue ?? 0;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok((m.virtue ?? 0) < v);
  assert.ok(!(m.quests.list ?? []).some((a) => a.id === "la-jiuhuakui"));
  assert.ok(m.quests.failed?.includes("la-jiuhuakui"));
  // 賣油翁
  to("maiyouweng"); g.apply({ type: "ask", player: "p", target: "賣油翁", topic: "射箭" });
  g.apply({ type: "say", player: "p", text: "無他，但手熟爾" });
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
});

test("generation 37: 洞庭紅 sails to 吉零國 for silver, the 鼉龍殼 from the 荒島 sells for 五萬兩; 蕭史's phoenix call (修士 only)", () => {
  const g = new Game("zhuanyun");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const toRoom = (r) => { const s = g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  m.money = 1_000;
  to("juzifan"); assert.equal(g.apply({ type: "buy", player: "p", item: "dongtinghong", count: 10 }).ok, true);
  to("haichuan"); assert.equal(g.apply({ type: "ferry", player: "p", target: "張大" }).ok, true);
  g.apply({ type: "quest", player: "p", target: "吉零國商人" });
  const before = m.money;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(m.money >= before + 3_000);
  toRoom("dt_island"); g.apply({ type: "search", player: "p" });
  assert.ok(p.inventory.tuolongke, "the shell is found on the island");
  to("mabaoha"); g.apply({ type: "ask", player: "p", target: "瑪寶哈", topic: "鼉龍" });
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(m.money >= 50_000);
  // 鳳臺
  to("xiaoshi"); g.apply({ type: "ask", player: "p", target: "蕭史", topic: "吹簫" });
  assert.equal(actives(m), 0, "a mortal gets no phoenix");
  m.cultivator = true;
  g.apply({ type: "ask", player: "p", target: "蕭史", topic: "吹簫" });
  while (!clockAt(g.time).night) g.time++;
  toRoom("ft_tai"); tell(g, "ft-fengming", 1, 0, 1);
  to("xiaoshi"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(p.inventory.fengling);
});

test("other ways through: 暗盤 (typed buy only), and a 迷題 solved by a thing or a skill of your own", () => {
  const g = new Game("altways");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const toRoom = (r) => { const s = g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  m.money = 10_000;
  to("liehu");
  assert.deepEqual(parse("買虎皮", "p", { x: p.x, y: p.y }).action, { type: "buy", player: "p", item: "hupi", count: undefined });
  assert.equal(g.apply({ type: "buy", player: "p", item: "hupi" }).ok, true, "the hunter sells his hidden hide to whoever names it");
  assert.ok(!C.npcs.get("liehu").sells?.includes("hupi"), "but never lists it");
  to("chaofeng"); assert.equal(g.apply({ type: "buy", player: "p", item: "migu" }).ok, true);
  // 宋定伯: in a ghost's shape the ghost takes you for one of his own, no words needed
  while (!clockAt(g.time).night) g.time++;
  to("yegui"); g.apply({ type: "ask", player: "p", target: "夜行人", topic: "誰" });
  assert.equal(cur(m).id, "ws-yigui");
  toRoom("ws_night"); assert.equal(g.apply({ type: "choose", player: "p", id: "ws-yigui", n: 2 }).ok, false, "not with one's own face");
  m.guise = 10; tell(g, "ws-yigui", 2);
  assert.equal(cur(m).stage, 1);
});

test("打坐 fills 內力 to twice its maximum, then presses the rest into 最大內力 (nothing thrown away), up to the 內功 cap", () => {
  const g = new Game("dazuo2");
  const p = hero(g);
  const m = p.martial;
  m.skills.force = { lv: 10, xp: 0 };
  let last = m.maxNeili;
  for (let round = 0; round < 3; round++) {
    m.qi.cur = m.qi.eff;
    assert.equal(g.apply({ type: "dazuo", player: "p", amount: 60 }).ok, true);
    while (m.busy) g.apply({ type: "tick", player: "p" });
    assert.ok(m.maxNeili > last, "each sitting raises 最大內力");
    assert.ok(m.neili >= m.maxNeili, "and leaves 內力 full");
    last = m.maxNeili;
  }
  for (let round = 0; round < 10; round++) {
    m.qi.cur = m.qi.eff;
    g.apply({ type: "dazuo", player: "p", amount: 60 });
    while (m.busy) g.apply({ type: "tick", player: "p" });
  }
  assert.equal(m.maxNeili, 100, "最大內力 stops at the cap of 內功 (basic 10 × 10)");
  assert.equal(m.neili, 200);
});

test("generation 39: 靈石 — only a 修士 digs the vein; drawn for 真元; the 坊市 counts in 靈石; 兌換 and 下品 ⇄ 中品", () => {
  const g = new Game("lingshi");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const vein = g.world.places.findRoom("lk_vein");
  const cave = g.world.places.findRoom("lk_cave");
  assert.ok(vein && cave);
  // stand in the cave under the vein
  let spot = null;
  for (let dx = -1; dx <= 1 && !spot; dx++) for (let dy = -1; dy <= 1 && !spot; dy++)
    if (g.world.get(cave.x + dx, cave.y + dy) === "lingkuang") spot = { x: cave.x + dx, y: cave.y + dy };
  assert.ok(spot, "a vein cell beside the cave");
  p.x = cave.x; p.y = cave.y;
  assert.equal(g.apply({ type: "dig", player: "p", x: spot.x, y: spot.y }).ok, false, "to a mortal it is plain rock");
  m.cultivator = true; m.realm = 0;
  for (let i = 0; i < 8 && g.world.get(spot.x, spot.y) === "lingkuang"; i++) g.apply({ type: "dig", player: "p", x: spot.x, y: spot.y });
  assert.equal(p.inventory.lingshi, 1);
  // draw it in
  m.skills.force = { lv: 30, pts: 0 };
  const before = m.maxNeili + m.neili;
  assert.equal(g.apply({ type: "use", player: "p", item: "lingshi" }).ok, true);
  assert.ok(m.maxNeili + m.neili > before);
  assert.ok(!p.inventory.lingshi);
  // buy 靈石 with silver, then a pill with 靈石
  m.money = 20_000;
  to("lkduihuan"); assert.equal(g.apply({ type: "buy", player: "p", item: "lingshi", count: 6 }).ok, true);
  assert.equal(p.inventory.lingshi, 6);
  to("lkfangzhu");
  const money = m.money;
  assert.equal(g.apply({ type: "buy", player: "p", item: "zhujidan" }).ok, true);
  assert.equal(p.inventory.lingshi, 1, "築基丹 costs five 下品靈石");
  assert.equal(m.money, money, "and no silver");
  assert.equal(g.apply({ type: "buy", player: "p", item: "zhujidan" }).ok, false);
  // a hundred 下品 make one 中品, and back
  p.inventory.lingshi = 100;
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "lingshi-he" }).ok, true);
  assert.equal(p.inventory.zhongpinlingshi, 1);
  assert.equal(g.apply({ type: "craft", player: "p", recipe: "lingshi-fen" }).ok, true);
  assert.equal(p.inventory.lingshi, 100);
  // a mortal cannot draw a stone
  m.cultivator = false;
  assert.equal(g.apply({ type: "use", player: "p", item: "lingshi" }).ok, false);
});

test("generation 40: 伯牙's 知音 and 摔琴; 秋先's garden kept or wrecked (opposed); out of the 萬鏡樓 by the true name (修士)", () => {
  const g = new Game("zhiyin");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const toRoom = (r) => { const s = g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  for (const r of ["hy_boat", "hy_grave", "gy_garden", "gy_zhang", "wj_mirror", "wj_tower", "wj_xukong"]) assert.ok(g.world.places.findRoom(r), r);
  // 高山流水
  to("boya"); g.apply({ type: "ask", player: "p", target: "俞伯牙", topic: "知音" });
  assert.equal(cur(m).id, "hy-zhiyin");
  while (clockAt(g.time).night) g.time++;
  assert.equal(g.apply({ type: "choose", player: "p", id: "hy-zhiyin", n: 1 }).ok, false, "by day there is no tune");
  while (!clockAt(g.time).night) g.time++;
  tell(g, "hy-zhiyin", 1);
  assert.equal(g.apply({ type: "report", player: "p" }).ok, false, "the mountain alone is not the whole tune");
  tell(g, "hy-zhiyin", 0, 1);
  const money = m.money;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(m.money > money);
  // 摔琴
  g.apply({ type: "ask", player: "p", target: "俞伯牙", topic: "子期" });
  assert.equal(cur(m).id, "hy-shuaiqin");
  toRoom("hy_grave"); g.apply({ type: "tick", player: "p" });
  to("boya"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.duanxian, 1);
  // 灌園: take both sides, wreck the garden, the other side closes
  to("qiuxian"); g.apply({ type: "ask", player: "p", target: "秋先", topic: "張委" });
  to("zhangwei"); g.apply({ type: "ask", player: "p", target: "張委", topic: "花園" });
  assert.equal(actives(m), 2);
  toRoom("gy_garden"); tell(g, "gy-dahua", 0, 1, 3, 0);
  to("zhangwei"); const v = m.virtue ?? 0;
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok((m.virtue ?? 0) < v);
  assert.ok(m.quests.failed?.includes("gy-huhua"));
  // 萬鏡樓: only a 修士; the reflection lets you out, the true name wakes you
  to("xukong");
  g.apply({ type: "ask", player: "p", target: "虛空主人", topic: "萬鏡樓" });
  assert.ok(!(m.quests.list ?? []).some((a) => a.id === "wj-chumeng"), "not for a mortal");
  m.cultivator = true; m.realm = 0;
  g.apply({ type: "ask", player: "p", target: "虛空主人", topic: "萬鏡樓" });
  assert.equal(cur(m).id, "wj-chumeng");
  to("saojing"); assert.equal(g.apply({ type: "ferry", player: "p", target: "掃鏡童子" }).ok, true);
  assert.equal(g.world.places.findRoom("wj_mirror").x, p.x);
  g.apply({ type: "say", player: "p", text: "鯖魚" });
  assert.equal(g.world.places.findRoom("wj_mirror").y, p.y, "the fish's name keeps you in");
  g.apply({ type: "say", player: "p", text: "情" });
  const tower = g.world.places.findRoom("wj_tower");
  assert.ok(p.x === tower.x && p.y === tower.y, "awake in the tower");
  to("xukong"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.qushanduo, 1);
});

test("generation 41: 王子喬's word to 緱氏 and the crane at night; 博望 burnt or 新野 taken (opposed sieges); 種梨", () => {
  const g = new Game("goushi");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const toRoom = (r) => { const s = g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  // 王子喬 comes only at night
  while (!clockAt(g.time).night) g.time++;
  g.apply({ type: "tick", player: "p" });
  to("wangziqiao"); g.apply({ type: "ask", player: "p", target: "王子喬", topic: "家人" });
  assert.equal(cur(m).id, "gs-jiaxin");
  toRoom("gs_village"); tell(g, "gs-jiaxin", 1, 1, 1);
  to("wangziqiao"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  to("huanliang"); g.apply({ type: "ask", player: "p", target: "桓良", topic: "子喬" });
  assert.equal(cur(m).id, "gs-baihe");
  toRoom("gs_peak");
  for (let i = 0; i < 7; i++) g.apply({ type: "tick", player: "p" });
  g.apply({ type: "say", player: "p", text: "太子！" });
  for (let i = 0; i < 7; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress ?? 0, 0, "a word starts the wait over");
  while (!clockAt(g.time).night) g.time++;
  for (let i = 0; i < 25; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(cur(m).progress, 1);
  to("huanliang"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.baiheling, 1);
  // 博望坡: 劉備 lends troops only to one who has seen 臥龍; 夏侯惇's side closes
  to("liubei"); g.apply({ type: "ask", player: "p", target: "劉備", topic: "夏侯惇" });
  to("xiahoudun"); g.apply({ type: "ask", player: "p", target: "夏侯惇", topic: "新野" });
  assert.equal(actives(m), 2);
  m.money = 1_000_000;
  to("liubei"); assert.equal(g.apply({ type: "recruit", player: "p", target: "劉備" }).ok, false);
  m.quests.done["lz-sangu"] = 1;
  assert.equal(g.apply({ type: "recruit", player: "p", target: "劉備" }).ok, true);
  m.skills.bingfa = { lv: 30, pts: 0 }; p.inventory.liangcao = 30;
  toRoom("bw_valley");
  assert.equal(g.apply({ type: "siege", player: "p" }).ok, true);
  for (let i = 0; i < 80 && m.battle; i++) g.apply({ type: "tick", player: "p" });
  assert.equal((m.quests.list ?? []).find((a) => a.id === "bw-shaotun")?.progress, 1, "the valley burns");
  to("liubei"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(m.quests.failed?.includes("bw-quxinye"));
  // the other way: 新野 taken
  const g2 = new Game("xinye");
  const q = hero(g2); const n = q.martial;
  const to2 = (id) => { const x = g2.npcs.get(id); q.x = x.x; q.y = x.y; };
  to2("xiahoudun"); g2.apply({ type: "ask", player: "p", target: "夏侯惇", topic: "新野" });
  const gate = g2.world.places.findRoom("xn_gate"); q.x = gate.x; q.y = gate.y; g2.apply({ type: "tick", player: "p" });
  to2("xiahoudun"); assert.equal(g2.apply({ type: "report", player: "p" }).ok, true);
  g2.apply({ type: "quest", player: "p", target: "夏侯惇" });
  assert.equal(cur(n).id, "bw-quxinye");
  n.money = 1_000_000;
  assert.equal(g2.apply({ type: "recruit", player: "p", target: "夏侯惇" }).ok, true);
  n.skills.bingfa = { lv: 30, pts: 0 }; q.inventory.liangcao = 30;
  q.x = gate.x; q.y = gate.y;
  assert.equal(g2.apply({ type: "siege", player: "p" }).ok, true);
  for (let i = 0; i < 120 && n.battle; i++) g2.apply({ type: "tick", player: "p" });
  assert.equal(cur(n).progress, 1, "新野 falls");
  // 種梨
  to("zldaoshi"); g.apply({ type: "ask", player: "p", target: "道士", topic: "梨" });
  assert.equal(cur(m).id, "zl-zhongli");
  to("lixiangren"); assert.equal(g.apply({ type: "buy", player: "p", item: "xiangli" }).ok, true);
  to("zldaoshi"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(p.inventory.xiangli, 6);
});

test("generation 42: 南柯 dreamt on the 東廡; 征方臘 against 守幫源洞 (opposed sieges)", () => {
  const g = new Game("nanke");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const toRoom = (r) => { const s = g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  to("chunyufen"); g.apply({ type: "ask", player: "p", target: "淳于棼", topic: "槐安國" });
  assert.equal(cur(m).id, "nk-nanke");
  toRoom("nk_porch"); tell(g, "nk-nanke", 0, 1, 1, 1);
  assert.equal(cur(m).progress, 1);
  to("chunyufen"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  // 征方臘 with 梁山's men
  m.quests.done["song-toumingzhuang"] = 1; m.quests.done["zj-dazhuang"] = 1; m.quests.done["ls-gaoqiu"] = 1;
  to("songjiang"); g.apply({ type: "ask", player: "p", target: "宋江", topic: "方臘" });
  to("fangla"); g.apply({ type: "ask", player: "p", target: "方臘", topic: "守洞" });
  assert.equal(actives(m), 2);
  m.money = 1_000_000;
  to("songjiang"); assert.equal(g.apply({ type: "recruit", player: "p", target: "宋江" }).ok, true);
  m.skills.bingfa = { lv: 30, pts: 0 }; p.inventory.liangcao = 30;
  toRoom("fl_gate");
  assert.equal(g.apply({ type: "siege", player: "p" }).ok, true);
  for (let i = 0; i < 120 && m.battle; i++) g.apply({ type: "tick", player: "p" });
  assert.equal((m.quests.list ?? []).find((a) => a.id === "fl-zhengfang")?.progress, 1, "the cave falls");
  to("songjiang"); assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.ok(m.quests.failed?.includes("fl-shoudong"));
  // 方臘's side holds three waves
  const g2 = new Game("fangla");
  const q = hero(g2); const n = q.martial;
  const f = g2.npcs.get("fangla"); q.x = f.x; q.y = f.y;
  g2.apply({ type: "ask", player: "p", target: "方臘", topic: "守洞" });
  n.money = 1_000_000;
  assert.equal(g2.apply({ type: "recruit", player: "p", target: "方臘" }).ok, true);
  n.skills.bingfa = { lv: 30, pts: 0 }; q.inventory.liangcao = 30;
  const gate = g2.world.places.findRoom("fl_gate"); q.x = gate.x; q.y = gate.y;
  assert.equal(g2.apply({ type: "siege", player: "p" }).ok, true);
  for (let i = 0; i < 200 && n.battle; i++) g2.apply({ type: "tick", player: "p" });
  assert.equal(cur(n).progress, 1, "held");
});

test("反震: 加力 into a far deeper 內功 comes back on the striker; without 加力, or between equals, nothing does", async () => {
  const { strike } = await import("../dist/shared/combat.js");
  const g = new Game("fanzhen");
  const p = hero(g);
  const mk = (force, jiali, neili) => {
    const m = structuredClone(p.martial);
    m.skills = { force: { lv: force, pts: 0 }, unarmed: { lv: 10, pts: 0 } };
    m.jiali = jiali; m.neili = neili; m.exp = 10_000;
    m.qi = { cur: 300, eff: 300, max: 300 };
    return { id: "x" + force, name: "某人", x: 0, y: 0, m, attrs: p.character.attrs, armor: 0, player: true };
  };
  // a rand that never lets the defender dodge or parry
  const hit = () => 0.999;
  const low = mk(10, 5, 100), high = mk(120, 0, 500);
  const b = strike(low, high, hit);
  assert.equal(b.hit, true);
  assert.ok(b.rebound > 0, "it comes back");
  assert.ok(low.m.qi.cur < 300);
  assert.ok(high.m.neili < 500, "the deeper side spends 內力 throwing it");
  // no 加力: nothing comes back
  const calm = mk(10, 0, 100);
  assert.ok(!strike(calm, mk(120, 0, 500), hit).rebound);
  // near equals: nothing either
  assert.ok(!strike(mk(100, 20, 500), mk(110, 0, 500), hit).rebound);
  // a dry well throws nothing back
  assert.ok(!strike(mk(10, 5, 100), mk(120, 0, 0), hit).rebound);
});

test("車馬行: 坐轎 and 騎馬 to stations stood at, priced by the road; a 轎 dear and slow, a horse cheap, quick and tiring; halt gets off", () => {
  const g = new Game("chema");
  const p = hero(g);
  const m = p.martial;
  const at = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; g.visited(p); };
  assert.ok(g.npcs.get("chema-qs") && g.npcs.get("chema-la"), "stations in 青石鎮 and 臨安");
  at("chema-la");
  m.money = 100_000;
  assert.equal(g.apply({ type: "travel", player: "p", how: "ma", to: "青石鎮" }).ok, false, "never stood at 青石鎮's station");
  at("chema-qs");
  const ma = (() => { const before = m.money; assert.equal(g.apply({ type: "travel", player: "p", how: "ma", to: "臨安" }).ok, true); return before - m.money; })();
  assert.ok(m.journey);
  assert.equal(g.apply({ type: "say", player: "p", text: "快點" }).ok, false, "nothing else on the road");
  const qi = m.qi.cur;
  let n = 0;
  while (m.journey && n < 500) { g.apply({ type: "tick", player: "p" }); n++; }
  const la = g.npcs.get("chema-la");
  assert.ok(p.x === la.x && p.y === la.y, "arrived");
  assert.ok(m.qi.cur < qi, "the horse shakes 氣 out");
  // the 轎 back: dearer and slower
  m.qi.cur = m.qi.eff;
  const before = m.money;
  assert.equal(g.apply({ type: "travel", player: "p", how: "jiao", to: "青石鎮" }).ok, true);
  assert.ok(before - m.money > ma, "a 轎 costs more");
  let k = 0;
  while (m.journey && k < 1000) { g.apply({ type: "tick", player: "p" }); k++; }
  assert.ok(k > n, "and takes longer");
  // halt: off where you started, the fare gone
  const qs = g.npcs.get("chema-qs");
  assert.ok(p.x === qs.x && p.y === qs.y);
  const m0 = m.money;
  g.apply({ type: "travel", player: "p", how: "jiao", to: "臨安" });
  assert.equal(g.apply({ type: "halt", player: "p" }).ok, true);
  assert.ok(!m.journey && m.money < m0 && p.x === qs.x);
});

test("御劍飛行: a 修士 with 御劍術 flies like 筋斗雲, but only with a sword in hand", () => {
  const g = new Game("yujian");
  const p = hero(g);
  const m = p.martial;
  m.cultivator = true; m.realm = 0; m.neili = 500; m.maxNeili = 300;
  m.skills.sword = { lv: 20, pts: 0 }; m.skills.yujian = { lv: 30, pts: 0 };
  const room = g.world.places.list?.()?.[0];
  const target = "temple";
  assert.equal(g.apply({ type: "fly", player: "p", room: target }).ok, false, "no sword, no flight");
  const sword = C.items.list().find((i) => i.weapon?.kind === "sword").id;
  p.inventory[sword] = 1;
  assert.equal(g.apply({ type: "wield", player: "p", item: sword }).ok, true);
  const r = g.apply({ type: "fly", player: "p", room: target });
  assert.equal(r.ok, true, r.message);
  assert.ok(m.neili < 500);
});

test("激發 with only the special's name: every basic it serves at once; short names like 燕飛 are understood", async () => {
  const { parse } = await import("../dist/shared/commands.js");
  const g = new Game("jifa");
  const p = hero(g);
  const m = p.martial;
  m.skills.yanzifei = { lv: 5, pts: 0 }; m.skills.nanxiajian = { lv: 5, pts: 0 };
  const run = (line) => { const c = parse(line, "p", { x: p.x, y: p.y }, { people: [] }); assert.equal(c.kind, "action", line); return g.apply(c.action); };
  assert.equal(run("激發燕飛").ok, true);
  assert.equal(m.enabled.dodge, "yanzifei");
  assert.equal(run("激發 南俠劍法").ok, true);
  assert.equal(m.enabled.sword, "nanxiajian");
  assert.equal(m.enabled.parry, "nanxiajian", "both its basics");
  assert.equal(run("enable parry none").ok, true);
  assert.equal(m.enabled.sword, "nanxiajian");
});

test("青石鎮 everyday errands: 採藥 pays and comes again; 送信 waits for some experience", () => {
  const g = new Game("errands");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  to("hudafu");
  (m.quests ??= { done: {} }).done["destiny-herbs"] = 1; // a 醫者 is offered that one first
  for (let round = 0; round < 2; round++) {
    assert.equal(g.apply({ type: "quest", player: "p", target: "胡大夫" }).ok, true);
    assert.equal(cur(m).id, "hu-caiyao");
    p.inventory.caoyao = 3;
    const money = m.money;
    assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
    assert.equal(m.money - money, 250);
  }
  to("qianzhanggui");
  m.quests.done["guide-temple"] = 1;
  m.exp = 0;
  assert.equal(g.apply({ type: "quest", player: "p", target: "錢掌櫃" }).ok, true);
  assert.equal(cur(m).id, "qian-songxin");
});

test("同行: 名 (a 俠客 for a high 正邪, paid in it), 利 (a great sum), 權 (an office, at the price of taint); the companion follows and joins the fight", () => {
  const g = new Game("tongxing");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  to("zhanzhao");
  assert.equal(g.apply({ type: "hire", player: "p", target: "展昭" }).ok, false, "no name yet");
  m.virtue = 200;
  assert.equal(g.apply({ type: "hire", player: "p", target: "展昭" }).ok, true);
  assert.equal(m.virtue, 50, "a debt of honour");
  const zz = g.npcs.get("zhanzhao");
  // he walks along
  const dog = g.npcs.get("yegou");
  p.x = dog.x; p.y = dog.y;
  g.apply({ type: "tick", player: "p" });
  assert.ok(zz.x === p.x && zz.y === p.y, "follows");
  dog.x = p.x; dog.y = p.y; // it may have trotted off in that heartbeat
  // and joins the fight
  assert.equal(g.apply({ type: "kill", player: "p", target: "野狗" }).ok, true);
  g.apply({ type: "tick", player: "p" });
  assert.ok(zz.m.fight?.target === "yegou" || g.npcs.get("yegou").dead, "joins in");
  for (let i = 0; i < 30 && !g.npcs.get("yegou").dead; i++) g.apply({ type: "tick", player: "p" });
  assert.ok(g.npcs.get("yegou").dead);
  // only one at a time; 散夥 sends him home
  assert.equal(g.apply({ type: "unhire", player: "p" }).ok, true);
  assert.ok(!m.ally && !zz.ally);
  // 利: money
  to("chengyaojin");
  m.money = 1_000;
  assert.equal(g.apply({ type: "hire", player: "p", target: "程咬金" }).ok, false);
  m.money = 50_000;
  assert.equal(g.apply({ type: "hire", player: "p", target: "程咬金" }).ok, true);
  assert.equal(m.money, 20_000);
  g.apply({ type: "unhire", player: "p" });
  // 權: an office, and taint
  to("butou");
  assert.equal(g.apply({ type: "hire", player: "p", target: "捕頭" }).ok, false);
  m.degrees = { ...(m.degrees ?? {}), 官職: "zhixian" };
  const t0 = m.taint ?? 0;
  assert.equal(g.apply({ type: "hire", player: "p", target: "捕頭" }).ok, true);
  assert.equal(m.taint, t0 + 1);
});

test("同行 lasts a day of play; a hired hand asks to be paid again every hour and leaves when you cannot", async () => {
  const { FEE_TICKS } = await import("../dist/shared/rules/ally.js");
  const g = new Game("feeday");
  const p = hero(g);
  const m = p.martial;
  const c = g.npcs.get("chengyaojin"); p.x = c.x; p.y = c.y;
  m.money = 45_000;
  assert.equal(g.apply({ type: "hire", player: "p", target: "程咬金" }).ok, true);
  assert.equal(m.money, 15_000);
  for (let i = 0; i < FEE_TICKS; i++) g.apply({ type: "tick", player: "p" });
  assert.equal(m.money, 5_000, "the second hour paid");
  assert.ok(m.ally);
  for (let i = 0; i < FEE_TICKS; i++) g.apply({ type: "tick", player: "p" });
  assert.ok(!m.ally, "no money, gone");
  // a 俠客 goes when his day is done, whatever you pay
  const z = g.npcs.get("zhanzhao"); p.x = z.x; p.y = z.y;
  m.virtue = 500;
  assert.equal(g.apply({ type: "hire", player: "p", target: "展昭" }).ok, true);
  m.ally.left = 3;
  for (let i = 0; i < 3; i++) g.apply({ type: "tick", player: "p" });
  assert.ok(!m.ally, "his day is done");
});

test("每部主劇情都有起步點: 說書先生's 書目 names the books; asking one sends you to where it starts", () => {
  const g = new Game("shumu");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  to("shuoshu");
  const list = g.apply({ type: "ask", player: "p", target: "說書先生", topic: "書目" });
  for (const book of ["水滸", "三國", "西遊", "封神", "儒林外史", "說岳", "說唐", "聊齋", "八仙"]) assert.ok(list.message.includes(book), book);
  const starts = { 水滸: "jy_inn", 三國: "lz_yard", 西遊: "hg_pool", 封神: "ws_fish", 儒林: "yt_hall", 說岳: "dj_field", 說唐: "cy_lin", 聊齋: "lr_path", 八仙: "dh_road" };
  for (const [book, room] of Object.entries(starts)) {
    to("shuoshu");
    g.apply({ type: "ask", player: "p", target: "說書先生", topic: book });
    const q = (m.quests.list ?? []).find((a) => C.quests.get(a.id)?.goal.visit?.room === room);
    assert.ok(q, book);
    const r = g.world.places.findRoom(room); p.x = r.x; p.y = r.y; g.visited(p);
    to("shuoshu");
    assert.equal(g.apply({ type: "report", player: "p" }).ok, true, book);
  }
});

test("generation 43: the 清官 road — 包公 takes only clean hands; 陳州放糧 against the 龐府 bribe; 狸貓換太子 at the 破窯 with the 金丸", () => {
  const g = new Game("qingguan");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const toRoom = (r) => { const s = g.world.places.findRoom(r); p.x = s.x; p.y = s.y; };
  to("baozheng");
  g.apply({ type: "ask", player: "p", target: "包拯", topic: "清官" });
  assert.ok(!(m.quests?.list ?? []).length, "not for a commoner");
  m.degrees = { 官職: "zhifu" }; m.exp = 60_000; m.virtue = 300; m.taint = 1;
  g.apply({ type: "ask", player: "p", target: "包拯", topic: "清官" });
  assert.equal(cur(m).id, "kf-toujiao");
  g.apply({ type: "say", player: "p", text: "為民請命" });
  assert.equal(cur(m).progress ?? 0, 0, "dirty hands");
  m.taint = 0;
  g.apply({ type: "say", player: "p", text: "為百姓做官" });
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  // 陳州放糧, with the bribe on offer
  g.apply({ type: "ask", player: "p", target: "包拯", topic: "陳州" });
  assert.equal(cur(m).id, "kf-chenzhou");
  to("pangguanjia");
  g.apply({ type: "ask", player: "p", target: "管家", topic: "案子" });
  assert.equal(actives(m), 2);
  // kill 龐昱 (made easy here)
  // (龐昱 is far beyond a test hero: let the blow land)
  const py = g.npcs.get("pangyu");
  to("pangyu");
  g.die(g.fighter("pangyu"), g.fighter("p"));
  assert.ok(py.dead);
  to("baozheng");
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.degrees.官職, "xunan");
  assert.ok(m.quests.failed.includes("kf-shouhui"), "the bribe is closed");
  // 狸貓換太子: needs 宗師 experience, the 金丸 and the right word at night
  g.apply({ type: "ask", player: "p", target: "包拯", topic: "狸貓" });
  assert.notEqual(cur(m)?.id, "kf-limao", "not yet experienced enough");
  m.exp = 400_000; m.virtue = 500;
  g.apply({ type: "ask", player: "p", target: "包拯", topic: "狸貓" });
  assert.equal(cur(m).id, "kf-limao");
  toRoom("cz2_yao");
  assert.equal(g.apply({ type: "search", player: "p" }).ok, true);
  assert.equal(p.inventory.jinwan, 1);
  while (!clockAt(g.time).night) g.time++;
  g.apply({ type: "say", player: "p", text: "娘娘" });
  to("baozheng");
  assert.equal(g.apply({ type: "report", player: "p" }).ok, true);
  assert.equal(m.degrees.官職, "longtu");
});

test("帝位: bought with silver and bought again every day; heavy taxes or empty coffers raise armies, stronger each wave; dying loses the throne", async () => {
  const { TAX_UNIT } = await import("../dist/shared/rules/throne.js");
  const g = new Game("huangdi");
  const p = hero(g);
  const m = p.martial;
  const to = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
  const nextDay = () => { const d = clockAt(g.time).day; while (clockAt(g.time).day === d) g.apply({ type: "tick", player: "p" }); };
  to("taijian");
  m.money = 3_000_000;
  assert.equal(g.apply({ type: "buythrone", player: "p" }).ok, false, "a commoner");
  m.degrees = { 官職: "zhixian" };
  assert.equal(g.apply({ type: "buythrone", player: "p" }).ok, true);
  assert.equal(m.degrees.帝位, "huangdi");
  assert.equal(m.throne.how, "mai");
  m.bank = 0;
  const before = m.money;
  nextDay();
  assert.equal(m.throne.days, 1);
  assert.ok(m.money + m.bank < before + m.throne.tax * TAX_UNIT, "the court bought again");
  // silver runs out: the people rise and an army comes
  m.money = 0; m.bank = 0;
  nextDay();
  assert.ok(m.throne.unrest >= 100);
  const tf = g.npcs.get("taofa");
  assert.ok(!tf.dead && tf.m.fight?.target === "p", "an army comes for you");
  const first = tf.m.qi.max;
  // the next one is stronger
  g.die(g.fighter("taofa"), g.fighter("p"));
  nextDay();
  assert.ok(g.npcs.get("taofa").m.qi.max > first, "stronger each wave");
  // die on the throne: lose it
  g.die(g.fighter("p"), g.fighter("taofa"));
  assert.ok(!m.throne && !m.degrees.帝位);
});

test("帝位: a rightful throne stays at peace under light taxes, but heavy ones bring revolt", () => {
  const g = new Game("shanrang");
  const p = hero(g);
  const m = p.martial;
  const nextDay = () => { const d = clockAt(g.time).day; while (clockAt(g.time).day === d) g.apply({ type: "tick", player: "p" }); };
  m.degrees = { 帝位: "huangdi" }; m.throne = { how: "shan", days: 0, tax: 10, unrest: 0, wave: 0 }; m.qi.max = m.qi.eff = m.qi.cur = 5000;
  nextDay(); nextDay();
  assert.equal(m.throne.unrest, 0);
  assert.ok(g.npcs.get("taofa").m?.fight?.target !== "p");
  assert.equal(g.apply({ type: "tax", player: "p", rate: 60 }).ok, true);
  for (let i = 0; i < 3; i++) nextDay();
  assert.ok(m.throne.unrest >= 100 && g.npcs.get("taofa").m.fight?.target === "p", "heavy taxes, a rising");
  assert.equal(g.apply({ type: "abdicate", player: "p" }).ok, true);
  assert.ok(!m.throne);
});

test("東京 (gen 45): one walled city holds 校場, 開封府 and 皇城, every corner reached from 南薰門; nobody stands where no one can step", async () => {
  const { isWalkable } = await import("../dist/shared/world.js").then((m) => m.isWalkable ? m : import("../dist/shared/game.js"));
  for (const seed of ["dj1", "dj2"]) {
    const g = new Game(seed);
    const at = (x, y) => g.world.get(x, y);
    const walk = (x, y) => C.tiles.get(at(x, y))?.walkable;
    const gate = g.world.places.findRoom("bj_gate_s");
    const seen = new Set([`${gate.x},${gate.y}`]); const q = [gate];
    while (q.length) { const c = q.shift(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const x = c.x + dx, y = c.y + dy, k = `${x},${y}`;
      if (seen.has(k) || Math.abs(x - gate.x) > 11 || y > gate.y || gate.y - y > 21 || !walk(x, y)) continue; seen.add(k); q.push({ x, y }); } }
    for (const id of ["pangji", "zongze", "niugao", "chema-dj", "fanlou-jiubao", "niuer", "zhikeseng"]) {
      const n = g.npcs.get(id);
      assert.ok(n, id);
      assert.ok(seen.has(`${n.x},${n.y}`), `${id} reached from 南薰門`);
    }
    for (const n of g.npcs.values()) {
      const def = C.npcs.get(n.id);
      if (def?.home && "room" in def.home && !def.punisher) assert.ok(walk(n.x, n.y), `${n.id} stands on ${at(n.x, n.y)}`);
    }
    // no two places of one world share a room key of their own (findRoom would send people to the wrong one)
    const owner = new Map();
    for (const p of C.places.list().filter((p) => !p.inside))
      for (const l of Object.values(p.legend)) if (l.room && !["lake"].includes(l.room)) {
        assert.ok(!owner.has(l.room) || owner.get(l.room) === p.id, `${l.room} in ${owner.get(l.room)} and ${p.id}`); owner.set(l.room, p.id); }
  }
});

test("圖中圖 (gen 46): 宣德門 and the 開封府 door lead into interiors far off the map and back; the space around them is void", () => {
  const g = new Game("tuzhong", 46);
  const p = hero(g);
  const w = g.world;
  const go = (dir, n = 1) => { for (let i = 0; i < n; i++) g.apply({ type: "move", player: "p", dir }); };
  const room = () => w.placeAt(p.x, p.y)?.room;
  const gate = w.places.findRoom("jl_gate");
  p.x = gate.x; p.y = gate.y;
  go("n");
  assert.equal(room(), "dn_in", "through 宣德門");
  assert.ok(p.y > 50_000, "in the pocket");
  go("n", 4);
  assert.equal(room(), "jl_hall");
  const tz = g.npcs.get("tianzi"); assert.equal(w.placeAt(tz.x, tz.y)?.room, "jl_hall", "天子 in 金鑾殿");
  assert.equal(w.get(p.x - 30, p.y), "void");
  go("s", 4);
  assert.equal(room(), "dn_in");
  go("s");
  assert.equal(room(), "jl_gate", "back out on 御街");
  // 開封府: in by the door on the street, 包拯 in the 大堂
  const front = w.places.findRoom("kf_front");
  p.x = front.x; p.y = front.y;
  go("s");
  assert.equal(room(), "kf_in");
  go("n", 2);
  assert.equal(room(), "kf_hall");
  const bz = g.npcs.get("baozheng"); assert.equal(w.placeAt(bz.x, bz.y)?.room, "kf_hall");
  const out = w.places.outside(p.x, p.y);
  assert.ok(Math.abs(out.x - front.x) <= 1 && Math.abs(out.y - front.y) <= 1, "measured from its door");
  // nobody is stranded: every NPC of this generation stands on ground one can walk
  for (const n of g.npcs.values()) { const d = C.npcs.get(n.id); if (d?.home && "room" in d.home && !d.punisher) assert.ok(C.tiles.get(w.get(n.x, n.y))?.walkable, n.id); }
});

test("梁山 (gen 46): 金沙灘 → 第一關 into the 山寨 interior, three passes up to the 聚義廳 and its heroes; 楊志賣刀 on 州橋 teaches 楊家刀法", () => {
  const g = new Game("liangshan46", 46);
  const p = hero(g);
  const w = g.world;
  const room = () => w.placeAt(p.x, p.y)?.room;
  const go = (dir, n = 1) => { for (let i = 0; i < n; i++) g.apply({ type: "move", player: "p", dir }); };
  const beach = w.places.findRoom("ls_beach");
  p.x = beach.x; p.y = beach.y;
  go("n");
  assert.equal(room(), "lsn_in");
  go("n", 4);
  assert.equal(room(), "lsn_guan2");
  go("n", 3);
  assert.equal(room(), "lsn_guan3");
  go("n", 4);
  assert.equal(room(), "ls_hall");
  for (const id of ["songjiang", "wuyong", "likui", "huarong", "linchong", "luzhishen", "andaoquan", "tanglong", "ruanxiaoqi"]) {
    const n = g.npcs.get(id); assert.ok(n && n.y > 50_000, `${id} in the 山寨`);
  }
  // back out to 金沙灘
  const inn = w.places.findRoom("lsn_in"); p.x = inn.x; p.y = inn.y;
  go("s");
  assert.equal(room(), "ls_beach");
  // 楊志賣刀
  const yz = g.npcs.get("yangzhi"); p.x = yz.x; p.y = yz.y;
  assert.match(g.apply({ type: "ask", player: "p", target: "楊志", topic: "牛二" }).message, /牛二又來了/);
  g.die(g.fighter("niuer"), g.fighter("p"));
  const r = g.apply({ type: "report", player: "p", target: "楊志" });
  assert.ok(r.ok, r.message);
  assert.equal(g.apply({ type: "learn", player: "p", target: "楊志", skill: "yangjiadao" }).ok, true);
});

test("talk cannot forge channels or system lines, nor trip a rule with Object's keys", async () => {
  const { checkName } = await import("../dist/shared/character.js");
  const g = new Game("jianghu");
  hero(g);
  hero(g, "q", "阿強");
  for (const ch of ["constructor", "__proto__", "toString", "hasOwnProperty"]) {
    assert.equal(g.apply({ type: "channel", player: "p", channel: ch, text: "hi" }).ok, false, ch);
  }
  const say = g.apply({ type: "say", player: "p", text: "你好\n【系統】你被踢出了\u202e" });
  const line = (say.events ?? []).map((e) => e.text).join("");
  assert.ok(!/[\n\u202e]/.test(line), "one plain line");
  const chat = g.apply({ type: "channel", player: "p", channel: "chat", text: "a\r\n【謠言】某人：假" });
  assert.ok(!(chat.events ?? []).some((e) => e.text.includes("\n")));
  assert.equal(g.apply({ type: "move", player: "p", dir: "__proto__" }).ok, false);
  assert.equal(g.apply({ type: "move", player: "p", dir: "constructor" }).ok, false);
  assert.equal(g.apply({ type: "travel", player: "p", how: "constructor", to: "x" }).ok, false);
  assert.ok(checkName("【閒聊】展昭"), "bracketed names are refused");
  assert.ok(checkName("阿\u200b明"), "invisible characters are refused");
  assert.equal(checkName("阿明"), null);
});

test("balance pass 2026-12-17: pools grow with experience, leftovers carry over, attribute totals, seasoned NPCs fight in full", async () => {
  const { growPools, pressInto, pressCost } = await import("../dist/shared/martial.js");
  const { rollAttributes, ATTR_TOTAL_MIN, ATTR_TOTAL_MAX, ATTRS } = await import("../dist/shared/character.js");
  const { npcMartial, NPC_MASTERY } = await import("../dist/shared/game.js");
  const { effLevel } = await import("../dist/shared/martial.js");
  // pools: √exp to 氣, half to 精 and 神, never taken back
  const g = new Game("jianghu");
  const p = hero(g);
  const m = p.martial;
  const qi0 = m.qi.max, jing0 = m.jing.max;
  m.exp = 10_000;
  g.apply({ type: "tick", player: "p" });
  assert.equal(m.qi.max, qi0 + 100);
  assert.equal(m.jing.max, jing0 + 50);
  m.exp = 9_000; // a death's loss takes nothing back
  g.apply({ type: "tick", player: "p" });
  assert.equal(m.qi.max, qi0 + 100);
  // 打坐: what is left short of a point waits for the next sitting instead of being thrown away
  let r = pressInto(10_000, 5_000, 99_999, 100);
  assert.equal(r.max, 5_000);
  assert.ok(r.cur > 10_000, "leftover kept");
  r = pressInto(r.cur, r.max, 99_999, 100);
  assert.equal(r.max, 5_001, `a point once two sittings add up to ${pressCost(5_000)}`);
  // attributes: the total stays in range for new characters, whatever the roll
  for (let roll = 1; roll < 400; roll++) {
    const a = rollAttributes(roll * 7919, "human", true);
    const sum = ATTRS.reduce((t, [id]) => t + a[id], 0);
    assert.ok(sum >= ATTR_TOTAL_MIN && sum <= ATTR_TOTAL_MAX, `roll ${roll}: ${sum}`);
    assert.ok(ATTRS.every(([id]) => a[id] >= 13 && a[id] <= 18));
  }
  // seasoned NPCs fight their plain basics in full; small beasts keep half
  const boss = C.npcs.get("pangyu");
  assert.ok((boss.exp ?? 0) >= NPC_MASTERY);
  assert.equal(effLevel(npcMartial(boss), "sword"), 240);
  assert.equal(effLevel(npcMartial(C.npcs.get("yegou")), "unarmed"), 3);
});

test("old worlds move up to the newest map on loading; 脫困 gets a stuck character out", async () => {
  const { CURRENT_GEN } = await import("../dist/shared/world.js");
  const g = new Game("upgrade");
  const p = hero(g);
  p.martial.skills.unarmed = { lv: 33, pts: 5 }; p.martial.exp = 12345; p.inventory.tiejian = 2;
  const save = JSON.parse(JSON.stringify(g.save()));
  // pretend it was saved by an older copy, with a player edit where a new place now stands and the hero walled into it
  save.gen = 20;
  const spot = g.world.places.findRoom("bj_gate_s");
  save.edits.push([`${spot.x},${spot.y}`, "stone"]);
  const wall = (() => { for (let x = spot.x - 30; ; x++) if (!C.tiles.get(g.world.get(x, spot.y))?.walkable) return { x, y: spot.y }; })();
  save.players[0].x = wall.x; save.players[0].y = wall.y;
  const u = Game.upgrade(save);
  assert.equal(u.world.gen, CURRENT_GEN);
  assert.equal(u.upgraded, true);
  assert.equal(u.save().upgraded, true);
  assert.equal(u.world.edits.has(`${spot.x},${spot.y}`), false, "the place takes its ground back");
  const q = u.players.get("p");
  assert.equal(q.martial.skills.unarmed.lv, 33); assert.equal(q.martial.exp, 12345); assert.equal(q.inventory.tiejian, 2);
  assert.ok(C.tiles.get(u.world.get(q.x, q.y))?.walkable, "moved onto open ground");
  assert.equal(u.journal.length, 0);
  assert.equal(Game.upgrade(u.save()).world.gen, CURRENT_GEN);
  // 脫困: out of a fight, once an hour unless walled in
  q.x += 200; q.y += 200;
  for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) u.world.set(q.x + dx, q.y + dy, "stone");
  assert.equal(u.apply({ type: "recall", player: "p" }).ok, true);
  const home = u.world.places.respawnSpot();
  assert.deepEqual([q.x, q.y], [home.x, home.y]);
  q.x = spot.x; q.y = spot.y;
  assert.equal(u.apply({ type: "recall", player: "p" }).ok, true, "the first ordinary one is free");
  q.x = spot.x; q.y = spot.y;
  assert.ok(u.apply({ type: "recall", player: "p" }).message.includes("再等"));
});

test("every people but the commonest has two stories of its own, one after the other, and no one else is offered them", () => {
  const g = new Game("guide"), p = hero(g);
  const own = (id) => C.quests.list().filter((q) => q.race?.includes(id));
  for (const q of C.quests.list()) for (const r of q.race ?? []) assert.ok(C.races.has(r), `${q.id}: ${r}`);
  for (const r of C.races.list()) {
    const [a, b, ...rest] = own(r.id);
    if (r.id === "human") { assert.equal(a, undefined); continue; }
    assert.ok(a && b && !rest.length, r.id);
    p.character.race = r.id; p.martial.exp = 0; p.martial.quests = { done: {} };
    assert.equal(g.questOpen(p, a), true, a.id);
    assert.equal(g.questOpen(p, b), false, `${b.id} waits for the first`);
    p.martial.quests.done[a.id] = 1; p.martial.exp = 1500;
    assert.equal(g.questOpen(p, b), true, b.id);
    p.character.race = "human";
    assert.equal(g.questOpen(p, a), false); assert.equal(g.questOpen(p, b), false);
    assert.ok(C.items.get(b.reward.item.id).desc, `${b.id}: the keepsake has a line`);
  }
});

test("one of the old books' peoples is noticed: another greeting the first time, the usual one after, and an answer when asked", async () => {
  const { FIRST_SIGHT } = await import("../dist/shared/data/firstsight.js");
  for (const [race, lines] of Object.entries(FIRST_SIGHT)) {
    assert.ok(C.races.has(race), race);
    for (const [id, line] of Object.entries(lines)) assert.equal(C.npcs.get(id)?.greets?.[race], line, `${race}: ${id}`);
  }
  for (const r of C.races.list()) if (r.id !== "human") assert.ok(FIRST_SIGHT[r.id].xiaoer, `${r.id} is noticed at the inn`);
  const g = new Game("guide"), p = hero(g);
  const smithy = g.world.places.findRoom("smithy"), smith = C.npcs.get("zhangtiejiang");
  const [dx, dy, dir] = [[1, 0, "e"], [-1, 0, "w"], [0, 1, "s"], [0, -1, "n"]].find(([x, y]) => g.world.placeAt(smithy.x - x, smithy.y - y));
  const walkIn = () => { p.x = smithy.x - dx; p.y = smithy.y - dy; g.time += 100; const r = g.apply({ type: "move", player: "p", dir }); assert.equal(r.ok, true, r.message); return (r.events ?? []).map((e) => e.text).join("\n"); };
  p.character.race = "jiuli";
  const first = walkIn(), second = walkIn(); // (the usual one is said again after a while)
  assert.ok(first.includes("祖師爺家的人") && !first.includes(smith.greet));
  assert.ok(second.includes(smith.greet) && !second.includes("祖師爺家的人"));
  assert.match(g.apply({ type: "ask", player: "p", target: "張鐵匠", topic: "九黎族" }).message, /祖師爺家的人/);
  p.character.race = "human";
  assert.ok(walkIn().includes(smith.greet));
  assert.doesNotMatch(g.apply({ type: "ask", player: "p", target: "張鐵匠", topic: "人類" }).message, /祖師爺/);
});

test("each people sees something of its own in five places, one of them in the town, and nobody else sees it", async () => {
  const { ownSight } = await import("../dist/shared/rooms.js");
  const g = new Game("guide"), at = (id) => g.world.places.findRoom(id);
  for (const r of C.races.list()) {
    const mine = C.sights.list().filter((s) => s.by[r.id]);
    if (r.id === "human") { assert.equal(mine.length, 0); continue; }
    assert.equal(mine.length, 5, r.id);
    assert.ok(mine.some((s) => { const c = at(s.id); return Math.abs(c.x) + Math.abs(c.y) < 12; }), `${r.id}: one in 青石鎮`);
    for (const s of mine) { const c = at(s.id); assert.equal(ownSight(g.world, c.x, c.y, r.id), s.by[r.id]); assert.equal(ownSight(g.world, c.x, c.y, "human"), undefined); }
  }
  assert.equal(ownSight(g.world, 5000, 5000, "hill"), undefined);
});

test("the newcomer's road: each step opens the next, all of them in 青石鎮 or just outside", () => {
  const g = new Game("guide"), p = hero(g), m = p.martial;
  const road = C.quests.filter((q) => q.guide !== undefined).sort((a, b) => a.guide - b.guide);
  assert.deepEqual(road.map((q) => q.guide), road.map((_, i) => i + 1));
  m.quests = { done: {} };
  for (const q of road) {
    assert.ok(g.questOpen(p, q), q.id); assert.ok(!q.minExp, q.id);
    const s = g.npcs.get(q.giver), c = g.npcs.get(q.reportTo ?? q.giver);
    for (const x of [s, c]) assert.ok(Math.abs(x.x) + Math.abs(x.y) < 12, q.id);
    if ("skill" in q.goal) assert.ok(C.npcs.get(q.giver).skills[q.goal.skill.id] >= q.goal.skill.level, q.id);
    m.quests.done[q.id] = 1;
  }
});
test("a greeting is said once in a while, not at every step in", () => {
  const g = new Game("guide"), p = hero(g), at = g.world.places.findRoom("square"), line = C.npcs.get("quanweng").greet;
  const walkIn = () => { p.x = at.x; p.y = at.y + 1; return g.apply({ type: "move", player: "p", dir: "n" }).events?.map((e) => e.text).join("\n") ?? ""; };
  assert.ok(walkIn().includes(line)); assert.ok(!walkIn().includes(line)); g.time += 100; assert.ok(walkIn().includes(line));
});

test("a sleep: paid at an inn, free at one's master's, nowhere else; it brings back 精 氣 神, and the pillow's dream still comes", () => {
  const g = new Game("guide"), p = hero(g), m = p.martial, at = (id) => { const s = g.npcs.get(id); p.x = s.x; p.y = s.y; };
  const act = (a) => g.apply({ player: "p", ...a }, 0), rest = () => { let n = 0; while (m.busy && n < 100) { act({ type: "tick" }); n++; } return n; };
  m.jing.cur = 1; m.money = 1000; m.exp = 500;
  at("quanweng"); assert.equal(act({ type: "sleep" }).ok, false, "not in the street");
  at("xiaoer"); const r = act({ type: "sleep" }); assert.ok(r.ok, r.message); assert.equal(m.money, 950);
  assert.equal(act({ type: "craft", recipe: "mutong" }).ok, false, "asleep");
  assert.equal(rest(), 8); assert.equal(m.jing.cur, m.jing.eff);
  assert.equal(act({ type: "sleep" }).ok, false, "wide awake");
  at("ouyangchun"); m.jing.cur = 1; assert.equal(act({ type: "sleep" }).ok, false, "not a stranger's");
  assert.ok(act({ type: "apprentice", target: "歐陽春" }).ok); assert.ok(act({ type: "sleep" }).ok); assert.equal(m.money, 950); act({ type: "halt" }); assert.ok(!m.busy);
  m.jing.cur = 1; assert.ok(act({ type: "sleep" }).ok); assert.equal(rest(), 4, "half as long at one's own master's");
  m.jing.cur = 1; act({ type: "sleep" }); act({ type: "learn", target: "歐陽春", skill: "dodge" }); assert.ok(!m.busy, "up again for a lesson");
  at("lvweng"); act({ type: "ask", target: "呂翁", topic: "枕" }); assert.ok(p.inventory.qingcizhen);
  at("xiaoer"); m.jing.cur = 1; const d = act({ type: "sleep" }); assert.ok(d.ok);
  assert.equal(m.quests.list.find((x) => x.id === "lv-huangliang").stage, 1, "the bed is the way in"); assert.equal(m.money, 950, "a dream costs nothing"); tell(g, "lv-huangliang", 0, 1, 0, 0); assert.equal(m.quests.list.find((x) => x.id === "lv-huangliang").progress, 1);
});
test("an errand to kill someone far too strong says so", () => {
  const g = new Game("guide"), p = hero(g), m = p.martial; m.quests = { list: [], done: Object.fromEntries(C.quests.filter((q) => q.guide !== undefined).map((q) => [q.id, 1])) };
  m.exp = 800; const s = g.npcs.get("zhanzhao"); p.x = s.x; p.y = s.y;
  const r = g.apply({ type: "quest", player: "p", target: "展昭" }, 0); assert.match(r.message, /南門山賊[^]*(勝算不大|送死)/);
  m.quests.list = []; m.exp = 60_000; for (const k of ["unarmed", "dodge", "parry", "force"]) m.skills[k] = { lv: 80, pts: 0 };
  assert.doesNotMatch(g.apply({ type: "quest", player: "p", target: "展昭" }, 0).message, /勝算不大|送死/);
});
