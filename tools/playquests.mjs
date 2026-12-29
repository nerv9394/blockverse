// Plays errands through the real rules, one fresh world each: ask the giver, meet the conditions, do it, report.
//   node tools/playquests.mjs [id prefix or id ...]      (none: every `secret`, `bring`, `visit` and `kill` errand that hides behind a word)
const R = new URL("../dist/shared/", import.meta.url).href;
const { C } = await import(R + "content.js");
const { Game } = await import(R + "game.js");
const { CURRENT_GEN } = await import(R + "world.js");
const { clockAt, weatherAt } = await import(R + "time.js");
const { nightAt } = await import(R + "time.js").then((m) => ({ nightAt: m.isNight ?? ((t) => { const h = m.clockAt(t).shichen; return h >= 10 || h <= 2; }) }));
const want = process.argv.slice(2);
const list = C.quests.list().filter((q) => (want.length ? want.some((w) => q.id === w || q.id.startsWith(w)) : !!q.askTopic) && !("tale" in q.goal)); // tales have choices: tools/playtales.mjs
let ok = 0; const bad = [];
for (const q of list) {
  const g = new Game("play", CURRENT_GEN);
  g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿測", race: q.race?.[0] ?? "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, act = (a) => g.apply({ player: "p", ...a }, 0);
  m.exp = 3_000_000; m.pot = 500; m.cultivator = !q.mortal; m.realm = 0; m.neili = m.maxNeili = 2000; m.virtue = q.virtue?.min ?? q.virtue?.max ?? 0;
  for (const s of ["unarmed", "sword", "shuixing", "literate", "force"]) m.skills[s] = { lv: 90, xp: 0 };
  if (q.degree) { const d = C.degrees.get(q.degree); m.degrees = { [d.track]: q.degree }; }
  if (q.family) { m.master = C.npcs.list().find((n) => n.master?.family === q.family)?.id; if (!m.master) { bad.push(`${q.id} ${q.name}: nobody teaches ${q.family}`); continue; } }
  m.quests = { list: [], done: {} };
  for (let n = q.needs; n; n = C.quests.get(n)?.needs) m.quests.done[n] = 1;
  for (const o of C.quests.list()) if ((o.guide !== undefined || (!q.askTopic && !o.askTopic && !o.repeat && o.giver === q.giver && o.needs !== q.id)) && o.id !== q.id) m.quests.done[o.id] = 1; // the newcomer's steps come first otherwise
  const at = (id) => { const n = [...g.npcs.values()].find((x) => x.id === id); if (!n) return false; delete n.dead; p.x = n.x; p.y = n.y; return n; };
  const held = () => m.quests.list.some((x) => x.id === q.id);
  const who = C.npcs.get(q.giver);
  const fail = (why) => bad.push(`${q.id} ${q.name}: ${why}`);
  const night = who.night; const S = q.goal.secret;
  // the hour and weather it wants
  const okTime = (t) => (!night || nightAt(t)) && (!S?.night || nightAt(t)) && (S?.night !== false || !nightAt(t)) && (!S?.shichen || S.shichen.includes(clockAt(t).shichen)) && (!S?.weather || S.weather.includes(weatherAt(g.world.seed, t)?.id));
  let t = g.time; for (let i = 0; i < 400000 && !(okTime(t) && (S?.weather ? okTime(t + 20) && okTime(t + 40) : okTime(t + (S?.shichen ? 3 : 80)))); i++) t++; g.time = t;
  if (!at(q.giver)) { fail("giver not in this world"); continue; }
  let r;
  for (let i = 0; i < 4 && !held(); i++) { at(q.giver); r = act(q.askTopic ? { type: "ask", target: who.name, topic: q.askTopic.split("|")[0] } : { type: "quest", target: who.name });  }
  if (!held()) { fail(`not offered: ${r?.message?.slice(0, 60)}`); continue; }
  if (q.goal.siege) { ok++; continue; } // sieges have their own numbers (see the army notes)
  if (q.goal.kill) m.quests.list.find((x) => x.id === q.id).progress = q.goal.kill.count;
  if (q.goal.skill) m.skills[q.goal.skill.id] = { lv: q.goal.skill.level, xp: 0 };
  if (q.goal.bring) p.inventory[q.goal.bring.item] = (p.inventory[q.goal.bring.item] ?? 0) + q.goal.bring.count;
  const go = (room) => { const f = g.world.places.findOpenRoom?.(room, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable) ?? g.world.places.findRoom(room); if (!f) return false; p.x = f.x; p.y = f.y; return true; };
  if (q.goal.visit) { go(q.goal.visit.room); g.visited?.(p); }
  if (S) {
    if (!go(S.room)) { fail("no such room"); continue; }
    for (const k of ["carry", "wear", "wield"]) if (S[k]) { p.inventory[S[k]] ??= 1; if (k === "wear") m.wear = S[k]; if (k === "wield") m.wield = S[k]; }
    if (S.minSkill) m.skills[S.minSkill.id] = { lv: Math.max(90, S.minSkill.level), xp: 0 };
    if (S.condition) (m.conditions ??= {})[S.condition] = 50;
    if (S.guise) m.guise = 50;
    if (S.words) act({ type: "say", text: S.words[0].split("+").join("，") });
    for (let i = 0; i < (S.waits ?? 0) + 3 && !m.quests.list.find((x) => x.id === q.id)?.progress; i++) g.apply({ type: "tick", player: "p" }, 0);
    if (!m.quests.list.find((x) => x.id === q.id)?.progress) { fail("did not come true"); continue; }
  }
  at(q.reportTo ?? q.giver); r = act({ type: "report", target: C.npcs.get(q.reportTo ?? q.giver).name });
  if (m.quests.done[q.id]) ok++; else fail(`report: ${r.message?.slice(0, 60)}`);
}
console.log(`${ok}/${list.length} played through`); for (const b of bad) console.log("  !!", b);
