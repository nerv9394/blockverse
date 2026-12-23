// People of the public world who learn new answers (rules/minds.ts, server/minds.js), with a stand-in for the AI.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { MOOD, PER_NPC, STALE_DAYS, gist, inMood } from "../dist/shared/rules/minds.js";
import { setLocale } from "../dist/shared/i18n.js";
import { GuestSession } from "../dist/shared/protocol.js";
import { DAY_MAX, PLAYER_MAX } from "../server/minds.js";
import { checked, glimpse, plainSaid, promptFor, promptSmall } from "../dist/shared/mindtalk.js";

MOOD.once = false; MOOD.chance = 1; // everyone in the mood, but where the mood itself is tried
function world() {
  const g = new Game("fangcun", 53); g.public = true; g.addPlayer("h", "江湖");
  for (const [id, name] of [["p", "阿甲"], ["q", "阿乙"]]) { g.addPlayer(id, name); g.apply({ type: "create", player: id, name, race: "human", gender: "male", roll: 5, total: true }, 0); }
  const s = g.npcs.get("xiaoer"); for (const id of ["p", "q"]) Object.assign(g.players.get(id), { x: s.x, y: s.y });
  g.apply({ type: "minds", player: "h", on: true, day: 100 });
  return { g, ask: (topic, who = "p") => g.apply({ type: "ask", player: who, target: "店小二", topic }), utter: (k, zh, en) => g.apply({ type: "utter", player: "h", npc: "xiaoer", k, zh, en, who: "p" }), texts: (r) => (r.events ?? []).map((e) => e.text).join("\n") };
}
const until = async (f) => { for (let i = 0; i < 200 && !f(); i++) await new Promise((r) => setTimeout(r, 5)); };

test("a new question is wondered at once; the answer is kept and told again without asking", () => {
  const { g, ask, utter, texts } = world();
  assert.match(texts(ask("你成親了沒有")), /想了想/); assert.equal(g.wonders.length, 1);
  const k = g.wonders[0].k;
  assert.match(texts(utter(k, "$N臉一紅：「$P別取笑小的。」", '$N blushes: "Don\'t tease me, $P."')), /店小二臉一紅：「阿甲別取笑小的。」/);
  let again = 0, told = 0;
  for (let i = 0; i < 60; i++) { g.apply({ type: "tick", player: "h" }); const r = ask(i % 2 ? "小哥，你成親了沒有？" : "你成親了沒有呀", "q"); if (g.wonders.length) { again++; assert.equal(g.wonders[0].k, k); } else { told++; assert.match(texts(r), /阿乙別取笑/); } }
  assert.ok(told > 30 && again > 3, `${told} told, ${again} thought over`);
  utter(k, "$N擺擺手：「還早，還早。」"); utter(k, "$N笑而不答：「嘿嘿。」");
  for (let i = 0; i < 40; i++) { g.apply({ type: "tick", player: "h" }); ask("你成親了沒有"); assert.equal(g.wonders.length, 0, "three ways to say it are enough"); }
  g.apply({ type: "minds", player: "h", on: true, day: 101 + STALE_DAYS }); let fresh = 0;
  for (let i = 0; i < 40; i++) { g.apply({ type: "tick", player: "h" }); ask("你成親了沒有"); fresh += g.wonders.length; }
  assert.ok(fresh > 5, "old lines come up again"); const n = g.learned.xiaoer.length; utter(k, "$N嘆氣：「緣分未到。」"); assert.equal(g.learned.xiaoer.length, n, "and are replaced, not added to");
});
test("written answers always come first; a gesture and a gift may be wondered at; nothing is ever given", () => {
  const { g, ask, texts } = world(), p = g.players.get("p");
  const known = Object.keys(C.npcs.get("xiaoer").ask).find((k) => !k.startsWith("~")).split("|")[0];
  ask(known); assert.equal(g.wonders.length, 0);
  ask("任務"); assert.equal(g.wonders.length, 0);
  p.inventory.stone = 3; g.apply({ type: "give", player: "p", target: "店小二", item: "stone", count: 1 }); assert.equal(g.wonders[0]?.k, "give:stone");
  g.apply({ type: "say", player: "p", text: "小二，你怕不怕鬼" }); assert.match(g.wonders[0]?.k ?? "", /^ask:/);
  g.apply({ type: "say", player: "p", text: "今天天氣真好" }); assert.equal(g.wonders.length, 0, "not said to anyone");
  const before = JSON.stringify(p); g.apply({ type: "utter", player: "h", npc: "xiaoer", k: "give:stone", zh: "$N收下：「多謝。」", who: "p" }); assert.equal(JSON.stringify(p), before);
  g.apply({ type: "minds", player: "h", on: false }); assert.match(ask("你成親了沒有").message, /不是很清楚/);
});
test("every copy of the world says the same, saves keep it, and an English player reads English", () => {
  const { g, utter, ask, texts } = world(); utter(`ask:${gist("你怕鬼嗎")}`, "$N打個寒噤：「別提！」", '$N shivers: "Don\'t!"');
  const kept = g.save(); assert.ok(!("learned" in kept) && !kept.journal.some((e) => e.a.type === "utter"), "the stored world holds none of it");
  const copy = Game.load(JSON.parse(JSON.stringify(g.save(true)))); assert.deepEqual(copy.learned, g.learned); assert.ok(copy.minds);
  for (let i = 0; i < 20; i++) for (const w of [g, copy]) { w.apply({ type: "tick", player: "h" }); w.apply({ type: "ask", player: "p", target: "店小二", topic: "你怕鬼嗎" }); }
  assert.deepEqual(copy.save().npcs, g.save().npcs); assert.deepEqual(copy.wonders, g.wonders);
  setLocale("en"); try { let en = ""; for (let i = 0; i < 9 && !/shivers/.test(en); i++) { g.apply({ type: "tick", player: "h" }); en = texts(ask("你怕鬼嗎")); } assert.match(en, /shivers/); } finally { setLocale("zh-Hant"); }
  for (let i = 0; i < 90; i++) utter(`ask:x${i}`, `$N說：「第${i}句。」`); assert.equal(g.learned.xiaoer.length, PER_NPC);
});
test("what the AI says is checked, and what it is told holds no secrets", () => {
  const ok = checked('```json\n{"zh":"$N笑道：「客官說笑了。」","en":"$N laughs: \\"You jest, sir.\\""}\n```'); assert.equal(ok.zh, "$N笑道：「客官說笑了。」"); assert.ok(ok.en);
  for (const bad of ["", "hello", '{"zh":"好"}', '{"zh":"$N说：「客官们这边请，还没开门呢，谁让你来的？」"}', '{"zh":"$N道：「我是人工智能，不能回答。」"}', '{"zh":"$N道：「看 https://x.y 吧。」"}', '{"zh":"$N道：「我認識郭靖。」"}', `{"zh":"$N道：「${"長".repeat(100)}」"}`, '{"zh":"$N道：「頭痛多半是肝火上湧，莫要亂吃藥。」"}', '{"zh":"$N道：「每日三帖，煎服即可。」"}', '{"zh":"$N道：「<img src=x>快來。」"}']) assert.equal(checked(bad), null, bad);
  const { g } = world();
  for (const n of C.npcs.list()) {
    if (n.beast || !g.npcs.has(n.id)) continue;
    const said = promptFor(g, { npc: n.id, k: "ask:x", said: "你好", uid: "p" })[1].content; assert.ok(said.length < 2_200, n.id);
    for (const [k, v] of Object.entries(n.ask)) if (k.startsWith("~") && v.length > 30 && !Object.entries(n.ask).some(([a, b]) => !a.startsWith("~") && b === v)) assert.ok(!said.includes(v.slice(0, 60)), `${n.id} ${k}`);
    assert.match(said, /出處|性情|他知道的事|平日說的話：\n- /, n.id);
  }
});

class End { constructor() { this.l = { message: [], close: [], error: [] }; } addEventListener(k, f) { this.l[k].push(f); } accept() {} send(s) { queueMicrotask(() => this.o.l.message.forEach((f) => f({ data: s }))); } close() { queueMicrotask(() => this.o.l.close.forEach((f) => f())); } }
test("the room server: asks the AI once, everyone hears it, limits hold, a guest cannot put words in anyone's mouth, failure is quiet", async () => {
  globalThis.WebSocketPair = class { constructor() { const a = new End(), b = new End(); a.o = b; b.o = a; this[0] = a; this[1] = b; } };
  globalThis.Response = class { constructor(body, init = {}) { this.body = body; this.status = init.status ?? 200; this.webSocket = init.webSocket; } };
  const { Room } = await import("../server/worker.js"), m = new Map(); let calls = 0, mode = "ok";
  const AI = { run: async (_model, q) => { calls++; assert.ok(q.messages[1].content.includes("店小二")); if (mode === "bad") throw new Error("3040: out of capacity"); return { choices: [{ message: { content: `{"zh":"$N想了想：「第${calls}句新話。」","en":"$N thinks: \\"New line ${calls}.\\""}` } }] }; } };
  const room = new Room({ storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); } } }, { AI });
  const join = async (uid, name) => {
    const ws = (await room.fetch({ url: "https://x/room/public" })).webSocket, heard = [];
    const s = new GuestSession({ send: (x) => ws.send(JSON.stringify(x)), onMessage: (f) => ws.addEventListener("message", (e) => f(JSON.parse(e.data))), onClose: (f) => ws.addEventListener("close", f), close: () => ws.close() }, uid, name, (e) => { for (const x of e.events ?? []) heard.push(x.text); }, "");
    await until(() => s.ready()); s.act({ type: "create", name, race: "human", gender: "male", roll: 5, total: true }); await until(() => room.game.players.get(uid)?.character);
    const at = room.game.npcs.get("xiaoer"); for (const g of [room.game, s.game()]) for (const p of g.players.values()) if (p.character) { p.x = at.x; p.y = at.y; }
    return { s, heard };
  };
  const a = await join("guest-aaaaaa", "阿甲"), b = await join("guest-bbbbbb", "阿乙");
  for (const p of a.s.game().players.values()) if (p.character) Object.assign(p, { x: room.game.npcs.get("xiaoer").x, y: room.game.npcs.get("xiaoer").y });
  assert.ok(room.game.minds && a.s.game().minds);
  { const ws = (await room.fetch({ url: "https://x/room/public" })).webSocket; for (const j of [null, 1, "x", [], {}]) ws.send(JSON.stringify(j)); await new Promise((r) => setTimeout(r, 10)); assert.ok(room.game.minds, "nonsense does no harm"); }
  a.s.act({ type: "ask", target: "店小二", topic: "你會不會飛" }); await until(() => b.heard.some((x) => x.includes("第1句新話")));
  assert.ok(a.heard.some((x) => x.includes("第1句新話")) && b.heard.some((x) => x.includes("第1句新話"))); assert.equal(calls, 1);
  assert.deepEqual(a.s.game().learned, room.game.learned);
  a.s.act({ type: "utter", npc: "xiaoer", k: "ask:x", zh: "$N說：「我是壞人。」", who: "guest-aaaaaa" }); a.s.act({ type: "minds", on: false }); await new Promise((r) => setTimeout(r, 20)); assert.ok(room.game.minds); assert.equal(room.game.learned.xiaoer.length, 1);
  mode = "bad"; a.s.act({ type: "ask", target: "店小二", topic: "月亮重幾斤" }); { const n = a.heard.length; await until(() => a.heard.length >= n + 2); assert.ok(/店小二/.test(a.heard.at(-1)) && !/想了想/.test(a.heard.at(-1)), a.heard.at(-1)); } assert.equal(room.game.learned.xiaoer.length, 1);
  mode = "ok"; room.minds.count.by["guest-aaaaaa"] = PLAYER_MAX; const c0 = calls; a.s.act({ type: "ask", target: "店小二", topic: "海有多深呢" }); await new Promise((r) => setTimeout(r, 30)); assert.equal(calls, c0, "one player's share is spent");
  room.minds.count.n = DAY_MAX; assert.equal(room.minds.awake(), false);
  const page = (await room.fetch({ url: "https://x/learned" })).body; assert.match(page, /xiaoer\|ask:/); assert.ok(!page.includes("阿甲"));
  a.s.close(); b.s.close(); await new Promise((r) => setTimeout(r, 20)); room.stopBeats(); await room.save();
  assert.ok(m.get("learned").xiaoer.length); assert.ok(!("learned" in m.get("save")));
  const later = new Room({ storage: { get: async (k) => structuredClone(m.get(k)), put: async () => {} } }, { AI }); await later.fetch({ url: "https://x/learned" }); assert.deepEqual(later.game.learned, m.get("learned"));
});

test("a talk goes on: what was said is in mind, leaning questions are answered for this talk alone, and someone standing by may chime in", () => {
  const { g, ask, texts } = world(), s = g.npcs.get("xiaoer"), other = g.npcsAt(s.x, s.y).find((n) => n.s.id !== "xiaoer" && !n.def.beast);
  const say = (w, zh, more = {}) => g.apply({ type: "utter", player: "h", npc: w.npc, k: w.k, who: w.uid, zh, ...more });
  ask("你最怕什麼人來住店"); let w = g.wonders[0]; assert.match(w.k, /^ask:/);
  const r = say(w, "$N壓低聲音：「醉了不認帳的。」", { by: { npc: other.s.id, zh: "$N笑了：「他說的是我。」" }, mood: 1 });
  assert.match(texts(r), new RegExp(`${other.def.name}笑了`)); assert.equal(g.lives.xiaoer.likes.p, 1);
  ask("為什麼"); w = g.wonders[0]; assert.match(w.k, /^say:/); const told = promptFor(g, w)[1].content; assert.match(told, /剛才的對話/); assert.match(told, /醉了不認帳/); assert.match(told, new RegExp(`旁邊的人[^]*${other.def.name}`));
  const n = g.learned.xiaoer.length; say(w, "$N攤攤手：「前天那位還欠著呢。」"); assert.equal(g.learned.xiaoer.length, n, "that answer fits this talk alone");
  g.apply({ type: "tick", player: "h", n: 200 }); const p = g.players.get("p"); Object.assign(p, { x: s.x, y: s.y }); ask("為什麼"); assert.match(g.wonders[0]?.k ?? "", /^ask:/, "the talk is long over");
  for (let i = 0; i < 40; i++) say({ npc: "xiaoer", k: `say:${i}`, uid: "p" }, "$N笑道：「客官真會說話。」", { mood: 2 }); assert.equal(g.lives.xiaoer.likes.p, 15, "words alone go so far");
  for (let i = 0; i < 40; i++) say({ npc: "xiaoer", k: `say:${i}`, uid: "p" }, "$N別過臉去：「請便。」", { mood: -2 }); assert.equal(g.lives.xiaoer.likes.p, -30);
  const c = checked(JSON.stringify({ zh: "$N笑道：「客官說笑了。」", en: "$N laughs.", mood: 9, by: { name: "展昭", zh: "$N搖搖頭：「我看不像。」", en: "$N shakes his head." } }), { 展昭: "zhanzhao" }); assert.equal(c.mood, 2); assert.equal(c.by.npc, "zhanzhao");
  assert.ok(!checked(JSON.stringify({ zh: "$N笑道：「客官說笑了。」", by: { name: "皇帝", zh: "$N下旨：「賞他一百兩。」" } }), { 展昭: "zhanzhao" }).by, "only who is there");
});

test("nobody knows everything: what each is told he understands comes from his own record", async () => {
  const { wits } = await import("../dist/shared/mindtalk.js"), of = (id) => wits(C.npcs.get(id));
  assert.match(of("huatuo").knows.join(), /醫術/); assert.ok(!of("xiaoer").knows.join().includes("醫術")); assert.match(of("zhangtiejiang").knows.join(), /打鐵/); assert.match(of("zhanzhao").knows.join(), /武功/);
  assert.match(wits(C.npcs.find((n) => n.name === "檀溪牧童" || n.name.endsWith("童"))).mind, /小孩/); assert.ok(new Set(C.npcs.filter((n) => !n.beast).map((n) => wits(n).mind)).size >= 5);
  const { g } = world(), told = promptFor(g, { npc: "xiaoer", k: "ask:x", said: "一百二十三乘四十五", uid: "p" }); assert.match(told[1].content, /見識：[^]*懂得的事：/); assert.match(told[0].content, /不給能當真的醫療/);
  for (const n of C.npcs.list()) if (!n.beast) assert.ok(wits(n).knows.length <= 7, n.id);
});

test("the other nine times: small talk by kind of head, each line with its English, and a way to what he knows", async () => {
  const { NO_IDEA, SMALLTALK, TURN_TO } = await import("../dist/shared/data/smalltalk.js"), { LOCALE_EN } = await import("../dist/shared/data/locale_en.js");
  for (const l of [...SMALLTALK.flatMap((t) => Object.values(t.says)), ...Object.values(NO_IDEA).flat(), ...TURN_TO]) assert.ok(LOCALE_EN.dict[l], l);
  MOOD.chance = 0; try {
    const { g, ask, texts } = world(); assert.match(texts(ask("你怕不怕下雨")), /店小二/); assert.match(texts(ask("你食咗飯未呀")), /扒兩口冷飯/); assert.match(texts(ask("你好呀！")), /滿臉堆笑/); assert.ok(!/滿臉堆笑/.test(texts(ask("你好廢")))); assert.match(texts(ask("how long have you been here")), /誰不認得我/);
    const all = new Set(); for (let i = 0; i < 80; i++) { g.apply({ type: "tick", player: "h" }); const p = g.players.get("p"), s = g.npcs.get("xiaoer"); Object.assign(p, { x: s.x, y: s.y }); all.add(texts(ask(`怪事第${i}`)).split("\n").at(-1)); } assert.ok(all.size >= 7, `${all.size} different answers`);
  } finally { MOOD.chance = 1; }
});
test("one time in ten or so, drawn once and held: asking again or otherwise never draws again", () => {
  MOOD.chance = 0.1; MOOD.once = true;
  try {
    const { g, ask, texts } = world(), who = C.npcs.filter((n) => !n.beast && g.npcs.has(n.id)).map((n) => n.id);
    const share = who.filter((id) => inMood(g, id, "p")).length / who.length; assert.ok(share > 0.05 && share < 0.16, `share ${share}`);
    const later = () => { let t = g.time; const was = inMood(g, "xiaoer", "p"); let n = 0; for (; n < 5_000 && inMood(g, "xiaoer", "p") === was; n++) g.time++; g.time = t; return n; };
    while (inMood(g, "xiaoer", "p")) g.time += 50;
    const p = g.players.get("p"), s = g.npcs.get("xiaoer");
    let last = "";
    for (let i = 0; i < 60; i++) { Object.assign(p, { x: s.x, y: s.y }); const r = ask(`沒人問過的事第${i}件怎麼辦`); assert.equal(g.wonders.length, 0, "sixty new questions, no new draw"); assert.ok(texts(r).includes("店小二")); const now = r.events.at(-1).text; assert.notEqual(now, last); last = now; }
    assert.ok(later() >= 1); while (!inMood(g, "xiaoer", "p")) g.time += 50;
    ask("你最想去哪裡走走"); assert.equal(g.wonders.length, 1); assert.ok(!inMood(g, "xiaoer", "p"));
    for (let i = 0; i < 20; i++) { ask(`另一件沒人問過的事第${i}`); assert.equal(g.wonders.length, 0, "one answer to a draw and no more"); }
    const back = Game.load(JSON.parse(JSON.stringify(g.save()))); assert.ok(!inMood(back, "xiaoer", "p"), "nor by loading again");
    let n = 0; while (!inMood(g, "xiaoer", "p") && n++ < 2_000) g.time += 50; assert.ok(n < 2_000, "another day he has more to say");
  } finally { MOOD.chance = 1; MOOD.once = false; }
});

test("a player's own AI has no draw, and the world tells what only got a shrug", () => {
  MOOD.chance = 0; MOOD.once = true; try {
    const { g, ask } = world(); const r = ask("沒人問過的事怎麼辦"); assert.equal(g.wonders.length, 0); assert.equal(g.shrugged.length, 1); assert.equal(r.events.filter((e) => e.idle).length, 1);
    g.apply({ type: "minds", player: "h", on: true, free: true });
    for (let i = 0; i < 5; i++) { ask(`又一件沒人問過的事${i}怎麼辦`); assert.equal(g.wonders.length, 1); assert.equal(g.shrugged.length, 0); }
    g.apply({ type: "minds", player: "h", on: true }); ask("再來一件新鮮事好不好"); assert.equal(g.wonders.length, 0);
  } finally { MOOD.chance = 1; MOOD.once = false; }
});

test("nobody walks off in the middle of a talk", () => {
  const { g } = world(), def = C.npcs.find((n) => n.wander && !n.beast && !n.aggressive && g.npcs.has(n.id) && n.wander.chance > 0.01), s = g.npcs.get(def.id), p = g.players.get("p"); Object.assign(p, { x: s.x, y: s.y });
  for (let i = 0; i < 300; i++) { if (i % 20 === 0) g.apply({ type: "ask", player: "p", target: def.name, topic: `閒話第${i}句怎麼說` }); g.apply({ type: "tick", player: "h" }); assert.deepEqual([s.x, s.y], [p.x, p.y], `gone after ${i}`); }
  let n = 0; while (s.x === p.x && s.y === p.y && n++ < 3000) g.apply({ type: "tick", player: "h" }); assert.ok(n < 3000, "afterwards he goes his way");
});

test("Chrome's own model answers in plain words, shown as they come", () => {
  const zh = (x) => plainSaid(x, "店小二", false)?.zh, en = (x) => plainSaid(x, "Waiter", true)?.en;
  assert.equal(zh("$N撓撓頭：「不好说。」\n好的"), "$N撓撓頭：「不好說。」"); assert.equal(zh("店小二笑道：“客官说笑了。”"), "$N笑道：「客官說笑了。」"); assert.equal(zh("這個小的可不知道"), "$N道：「這個小的可不知道」");
  assert.equal(zh("$N笑道：「客官慢走"), "$N笑道：「客官慢走」"); assert.equal(zh("I am an AI language model"), undefined); assert.equal(zh(""), undefined); assert.equal(zh("<b>嗨，客官你好</b>"), undefined);
  assert.equal(en('Waiter grins: "Not my trade."'), '$N grins: "Not my trade."'); assert.equal(en("I could not say."), '$N says: "I could not say."');
  assert.equal(glimpse("$", "店小二"), ""); assert.equal(glimpse("$N笑", "店小二"), "店小二笑"); assert.equal(glimpse("$N說：「你去問語言模型", "店小二"), "");
  const { g, ask } = world(); ask("月亮上有什麼"); const small = promptSmall(g, g.wonders[0], false), big = promptFor(g, g.wonders[0]);
  assert.ok(small[1].content.length < 420 && small[1].content.length < big[1].content.length * 0.7, `${small[1].content.length} of ${big[1].content.length}`);
});

test("Chrome's own model may write simplified text through and through", () => {
  const raw = '{"zh":"「这个嘛，说来话长，你还是问问张铁匠，他见过的东西多，听说过。」","en":"He says, \\"Ask the smith.\\""}';
  assert.equal(checked(raw, {}, "店小二"), null); assert.equal(checked(raw, {}, "店小二", true).zh, "$N道：「這個嘛，說來話長，你還是問問張鐵匠，他見過的東西多，聽說過。」");
});

test("small slips are put right: his own name for $N, no name at all, a stray simplified character", () => {
  assert.equal(checked('{"zh":"展昭搖搖頭：「法國？展某沒聽過。」","en":"Zhan Zhao shakes his head: \\"France? Never heard of it.\\""}', {}, "展昭").zh, "$N搖搖頭：「法國？展某沒聽過。」");
  assert.equal(checked('{"zh":"$N胡屠戶皺眉道：「算不清。」","en":"x"}', {}, "胡屠戶").zh, "$N皺眉道：「算不清。」");
  assert.equal(checked('{"zh":"「好刀要好鐵，还要常練。」","en":"He says, \\"Good iron first.\\""}', {}, "張鐵匠").zh, "$N道：「好刀要好鐵，還要常練。」");
  assert.equal(checked('{"zh":"「好刀要好鐵，還要常練。」","en":"Zhang says, \\"Good iron first.\\""}', {}, "張鐵匠").en, '$N says: "Good iron first."');
});
