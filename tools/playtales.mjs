// Plays every way through the errands with choices (`goal.tale`), through the real rules: node tools/playtales.mjs [id prefix]
// Each tale is taken from its giver and every choice tried from every stage, until each ending has been reported.
const R = new URL("../dist/shared/", import.meta.url).href;
const { C } = await import(R + "content.js"); const { Game } = await import(R + "game.js"); const { CURRENT_GEN } = await import(R + "world.js");
const { clockAt } = await import(R + "time.js"); const { taleChoices } = await import(R + "rules/tale.js");
const want = process.argv[2] ?? "";
let bad = 0;
for (const q of C.quests.list().filter((x) => "tale" in x.goal && x.id.startsWith(want))) {
  const ends = new Set(), used = new Set(), all = q.goal.tale.stages;
  const before = {}; for (const c of all.flatMap((st) => st.choices)) if (c.ended) (before[c.ended.quest] ??= []).push(c.ended.end); // how the earlier tales may have ended: each way once
  const chain = []; for (let id = q.needs; id; id = C.quests.get(id)?.needs) chain.push(id);
  let way = 0, situations = 0;
  const run = (path) => { // replays a list of choices; returns what is on offer after it
    const g = new Game("play", CURRENT_GEN); g.addPlayer("p", "p");
    g.apply({ type: "create", player: "p", name: "阿測", race: "human", gender: "male", roll: 5, total: true }, 0);
    const p = g.players.get("p"), m = p.martial; m.exp = 9_000_000; m.money = 100_000; if (q.cultivator) m.cultivator = true; if (q.degree) m.degrees = { [C.degrees.get(q.degree).track]: q.degree }; if (q.realm !== undefined) { m.cultivator = true; m.realm = q.realm; } for (const x of [m.qi, m.jing, m.shen]) x.max = x.eff = x.cur = 90_000; for (const s of ["dodge", "unarmed", "parry", "force"]) m.skills[s] = { lv: 200, pts: 0 }; for (const c of all.flatMap((x) => x.choices)) { if (c.skill) m.skills[c.skill.id] = { lv: 200, pts: 0 }; if (c.item) p.inventory[c.item] = 9; }
    const at = (id) => { const n = g.npcs.get(id); p.x = n.x; p.y = n.y; };
    if (q.needs) m.quests = { list: [], done: Object.fromEntries(chain.map((id) => [id, 1])), ends: Object.fromEntries(Object.entries(before).map(([id, e]) => [id, e[way % e.length]])) };
    const dark = () => { while (!clockAt(g.time).night) g.time++; };
    if (C.npcs.get(q.giver).night) dark();
    at(q.giver);
    const r = g.apply({ type: "ask", player: "p", target: C.npcs.get(q.giver).name, topic: (q.askTopic ?? "任務").split("|")[0] }, 0);
    const act = () => m.quests?.list?.find((x) => x.id === q.id);
    for (let k = 0; k < 3 && !act(); k++) g.apply({ type: "ask", player: "p", target: C.npcs.get(q.giver).name, topic: (q.askTopic ?? "任務").split("|")[0] }, 0); // (two opposed errands share the word)
    if (!act()) throw new Error(`${q.id} not offered: ${r.message}`);
    const go = (i) => { // stand where choice i of this stage can be made
      if (all[act().stage ?? 0].night) dark();
      const st = all[act().stage ?? 0], room = st.choices[i].room ?? st.room;
      if (st.walk !== undefined) { for (let k = 0; k <= st.walk; k++) g.visited(p, true); return; }
      const f = g.world.places.findOpenRoom(room, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable) ?? g.world.places.findRoom(room); p.x = f.x; p.y = f.y; g.visited(p, true);
    };
    for (const i of path) {
      if (i < 0) { const st = all[act().stage ?? 0]; g.time += st.within; g.apply({ type: "tick", player: "p" }, 0); if (!act()) return { done: true }; if (act().progress) { const e = act().ending ?? ""; at(q.giver); const rep = g.apply({ type: "report", player: "p", target: C.npcs.get(q.giver).name }, 0); if (!rep.ok) throw new Error(rep.message); ends.add(e); return { done: true }; } continue; } // the time runs out
      m.guise = 999; go(i); const word = all[act().stage ?? 0].choices[i].says?.[0];
      if (word) { const was = act().stage ?? 0; g.apply({ type: "say", player: "p", text: word }, 0); if (act() && !act().progress && (act().stage ?? 0) === was) throw new Error(`${q.id} ${path}: "${word}" is no answer`); if (act()?.progress) { const e = act().ending ?? ""; at(q.giver); const rep = g.apply({ type: "report", player: "p", target: C.npcs.get(q.giver).name }, 0); if (!rep.ok) throw new Error(rep.message); ends.add(e); return { done: true }; } continue; }
      const ok = taleChoices(g, p).some((x) => x.n === i && x.quest === q.id);
      if (!ok) return { dead: true };
      const res = g.apply({ type: "choose", player: "p", id: q.id, n: i }, 0); if (!res.ok) throw new Error(`${q.id} ${path}: ${res.message}`);
      if (m.trial) { for (let k = 0; k < 200 && m.trial; k++) { const f = g.npcs.get(m.trial.npc).m; f.qi.cur = Math.min(f.qi.cur, Math.floor(f.qi.max * 0.51)); m.qi.cur = m.qi.eff = m.qi.max; g.apply({ type: "tick", player: "p" }, 0); } if (m.trial) throw new Error(`${q.id} ${path}: the fight has no end`); }
      if (act()?.progress) { const e = act().ending ?? ""; if (C.npcs.get(q.giver).night) dark(); at(q.giver); const rep = g.apply({ type: "report", player: "p", target: C.npcs.get(q.giver).name }, 0); if (!rep.ok) throw new Error(rep.message); ends.add(e); return { done: true }; }
      if (!act()) return { done: true };
    }
    const a = act(); const many = all[a.stage ?? 0].choices.filter((c) => c.clue).length > 5; // (then only how many were found is told apart)
    return { key: `${a.stage ?? 0}|${many ? (a.clues ?? []).length : [...(a.clues ?? [])].sort()}`, stage: a.stage ?? 0, n: all[a.stage ?? 0].choices.length };
  };
  for (; way < Math.max(1, ...Object.values(before).map((e) => e.length)); way++) {
  const seen = new Set(), todo = [[]];
  while (todo.length) {
    const path = todo.shift(), r = run(path);
    if (r.dead || r.done) continue;
    if (path.length) used.add(path.at(-1));
    if (seen.has(r.key)) continue; seen.add(r.key);
    if (all[r.stage].within) todo.push([...path, -1]);
    for (let i = 0; i < r.n; i++) { const e = all[r.stage].choices[i].ended; if (!e || before[e.quest][way % before[e.quest].length] === e.end) todo.push([...path, i]); }
  }
  todo.length = 0; situations = seen.size;
  }
  const expect = [...Object.keys(q.endings ?? {})], miss = expect.filter((e) => !ends.has(e));
  if (miss.length || !ends.size) bad++;
  console.log(`${miss.length || !ends.size ? "!!" : "ok"} ${q.id} ${q.name}: ${ends.size} endings${miss.length ? `, never: ${miss}` : ""}, ${situations} situations`);
}
process.exit(bad ? 1 : 0);
