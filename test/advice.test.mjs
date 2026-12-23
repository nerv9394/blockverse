import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { ASKED, advise, isQuestion } from "../dist/shared/advice.js";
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
