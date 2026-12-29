// A second look from other sides than the tests: can one walk there, is the text clean, does the work pay fairly, do two copies agree?
//   node tools/review.mjs [reach|text|pay|copies]      (none: all)
const { C } = await import("../dist/shared/content.js");
const { Game } = await import("../dist/shared/game.js");
const { CURRENT_GEN } = await import("../dist/shared/world.js");
const { LOCALE_EN } = await import("../dist/shared/data/locale_en.js");
const { mapText } = await import("../dist/shared/i18n.js");
const want = process.argv[2];
const on = (k) => !want || want === k;
const fresh = (seed) => { const g = new Game(seed, CURRENT_GEN); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿測", race: "human", gender: "male", roll: 5, total: true }, 0); return g; };
const STEP = [[0, -1], [0, 1], [1, 0], [-1, 0]];

if (on("reach")) {
  // walk on foot from the town square, through doors, never swimming: what cannot be reached must say how (a boat, `way`)
  for (const seed of ["hello", "fangcun", "review-3"]) {
    const g = fresh(seed), w = g.world, open = (x, y) => !!C.tiles.get(w.get(x, y))?.walkable;
    const from = w.places.spawnSpot(), seen = new Set(), todo = [[from.x, from.y]]; seen.add(`${from.x},${from.y}`);
    const boats = [...g.npcs.values()].filter((n) => C.npcs.get(n.id)?.ferry);
    const go = () => { while (todo.length) { const [x, y] = todo.pop(); for (const [dx, dy] of STEP) { let nx = x + dx, ny = y + dy; if (!open(nx, ny)) continue; const to = w.placeAt(nx, ny)?.to, d = to && w.places.doorTarget(to); if (d) { nx = d.x; ny = d.y; } const k = `${nx},${ny}`; if (seen.has(k) || (ny < 50000 && (Math.abs(nx) > 900 || Math.abs(ny) > 900))) continue; seen.add(k); todo.push([nx, ny]); } } };
    go();
    const rooms = new Set(); for (const k of seen) { const [x, y] = k.split(",").map(Number); const r = w.placeAt(x, y)?.room; if (r) rooms.add(r); }
    for (let more = true; more;) { more = false; for (const b of boats) { const f = C.npcs.get(b.id).ferry, to = w.places.findRoom(f.to ?? f.room); if (!to || !seen.has(`${b.x},${b.y}`) || seen.has(`${to.x},${to.y}`)) continue; seen.add(`${to.x},${to.y}`); todo.push([to.x, to.y]); go(); more = true; for (const k of seen) { const [x, y] = k.split(",").map(Number); const r = w.placeAt(x, y)?.room; if (r) rooms.add(r); } } }
    const lost = C.sagas.list().flatMap((s) => s.chapters.filter((c) => !rooms.has(c.room)).map((c) => `${s.name}・${c.title}（${c.room}）${c.way ? " way: " + c.way : " NO WAY GIVEN"}`));
    const folk = [...g.npcs.values()].filter((n) => !n.dead && !seen.has(`${n.x},${n.y}`)).map((n) => `${C.npcs.get(n.id)?.name}@${w.placeAt(n.x, n.y)?.room ?? "wild"}`);
    console.log(`reach ${seed}: ${seen.size} cells, ${rooms.size} rooms; chapters not reached on foot or by boat: ${lost.length}`); for (const l of new Set(lost)) console.log("   ", l);
    console.log("    people not reached:", folk.join(" ") || "none");
  }
}
if (on("text")) {
  const simp = /[们这个说么过还没发现对开关门见时书东车马长风飞鸟鱼龙张刘陈杨孙吴赵问间头买卖实写听读点灯爱国义务战]/g, bad = [], none = [];
  const simpOnly = new Set([..."们这说过还没发现对开关门见时书东车马长风飞鸟鱼龙张刘陈杨孙吴赵问间头买卖实写听读点灯爱国义务战"].filter((c) => !"没".includes(c)));
  const canto = /[嘅咗嚟喺冇啲嗰咁哋佢睇]/;
  let n = 0;
  for (const kind of ["sagas", "npcs", "quests", "items", "skills", "reactions"]) for (const r of C[kind].list()) mapText(kind, r, (s) => {
    n++;
    const sc = [...s].filter((c) => simpOnly.has(c)); if (sc.length) bad.push(`simplified ${sc.join("")} in ${kind} ${r.id}: ${s.slice(0, 30)}`);
    const plain = s.replace(/「[^」]*」/g, ""); if (kind !== "reactions" && canto.test(plain) && !s.startsWith("~") && !/\|/.test(s)) bad.push(`Cantonese in narration, ${kind} ${r.id}: ${plain.slice(0, 40)}`);
    if ((s.match(/「/g)?.length ?? 0) !== (s.match(/」/g)?.length ?? 0)) bad.push(`quotes do not match, ${kind} ${r.id}: ${s.slice(0, 30)}`);
    if (/，，|。。|「」|\s。|[a-z]{4,}/.test(s) && !/（/.test(s)) bad.push(`odd marks, ${kind} ${r.id}: ${s.slice(0, 50)}`);
    if (/[\u3400-\u9fff]/.test(s)) { const e = LOCALE_EN.dict[s] ?? LOCALE_EN.dict["~" + s]; if (!e) none.push(`${kind} ${r.id}: ${s.slice(0, 24)}`); else if (/[\u3400-\u9fff]/.test(e) && kind !== "quests") bad.push(`Chinese left in English, ${kind} ${r.id}: ${e.slice(0, 60)}`); }
    return s;
  });
  console.log(`text: ${n} looked at; no English: ${none.length}`); for (const x of [...new Set(none)].slice(0, 12)) console.log("   ", x); for (const x of new Set(bad)) console.log("  !!", x);
}
if (on("pay")) {
  // money an hour from each repeatable errand: walking there and back at 3 steps a second, plus the waiting
  const g = fresh("hello"), P = (r) => { const f = g.world.places.findRoom(r); return f && (g.world.places.outside(f.x, f.y) ?? f); }, rows = [];
  for (const q of C.quests.list()) { const S = q.goal.secret ?? q.goal.visit; if (!q.repeat || !S) continue; const n = [...g.npcs.values()].find((x) => x.id === q.giver); const a = n && (g.world.places.outside(n.x, n.y) ?? n), b = P(S.room); if (!a || !b) continue; const d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y), sec = (2 * d) / 3 + (S.waits ?? 0) * 2 + 15; rows.push([Math.round(((q.reward.money ?? 0) * 3600) / sec), q.name, `${d} cells, ${Math.round(sec)} s, ${q.reward.money ?? 0} 文${q.within ? `, limit ${q.within * 2} s` : ""}`]); }
  console.log("pay, 文 an hour:"); for (const r of rows.sort((x, y) => y[0] - x[0])) console.log("   ", String(r[0]).padStart(7), r[1], r[2]);
}
if (on("copies")) {
  // two copies fed the same actions, one of them saved and loaded half-way, must end the same
  const G = Game, a = fresh("twins"), acts = [], s = C.sagas.list();
  let h = 7; const rnd = (n) => (h = (h * 1103515245 + 12345) & 0x7fffffff) % n;
  const people = C.npcs.list();
  for (let i = 0; i < 4000; i++) { const k = rnd(10); acts.push(k < 5 ? { type: "move", player: "p", dir: "nsew"[rnd(4)] } : k < 7 ? { type: "tick", player: "p" } : k === 7 ? { type: "saga", player: "p", op: "act", id: s[rnd(s.length)].id, ch: rnd(57) } : k === 8 ? { type: "ask", player: "p", target: people[rnd(people.length)].name, topic: "任務" } : { type: "emote", player: "p", text: "舉杯看燈" }); }
  let b = fresh("twins"); for (const g of [a, b]) g.players.get("p").martial.ordered = true; /* (set on loading an old save; no difference) */ const put = (g, r) => { const p = g.players.get("p"); p.x = r.x; p.y = r.y; };
  const snap = (g) => JSON.stringify(g.save());
  let bad = 0;
  for (let i = 0; i < acts.length; i++) {
    if (i % 100 === 0) { const c = s[rnd(s.length)]; const ch = c.chapters[rnd(c.chapters.length)], f = a.world.places.findRoom(ch.room); put(a, f); put(b, f); }
    const x = a.apply(acts[i], 0), y = b.apply(acts[i], 0); if (x.ok !== y.ok || JSON.stringify(x.events) !== JSON.stringify(y.events)) bad++;
    if (i === 2000 && G.load) b = G.load(JSON.parse(JSON.stringify(b.save())));
  }
  console.log(`copies: ${acts.length} actions, ${bad} answered differently, end states ${snap(a) === snap(b) ? "the same" : "DIFFER"}`);
}
