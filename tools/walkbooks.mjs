// Every chapter of every book walked by the rules alone: come to its place, find someone who was there, hear him, do the small deed, and be sent on. node tools/walkbooks.mjs [seed]
const { C } = await import("../dist/shared/content.js"), { Game } = await import("../dist/shared/game.js"), { witnesses, heardOf, actKey, canCome } = await import("../dist/shared/rules/saga.js"), { PLAYS } = await import("../dist/shared/data/plays.js");
const g = new Game(process.argv[2] ?? "hello"); const p = g.addPlayer("me", "阿牛"); g.apply({ type: "create", player: "me", name: "阿牛", race: "human", gender: "male", roll: 7 });
const m = p.martial; m.ordered = true; m.exp = 200000; let n = 0; const bad = [], far = [];
const room = (x, y) => g.world.placeAt(x, y)?.room;
for (const s of C.sagas.list()) {
  m.sagas = { [s.id]: 0 }; let prev;
  s.chapters.forEach((c, i) => {
    n++; const at = `${s.id} ${i + 1} ${c.title}`, r = g.world.places.findRoom(c.room); if (!r) return bad.push(`${at}: no room`);
    if (prev) { const a = g.world.places.outside(prev.x, prev.y), b = g.world.places.outside(r.x, r.y), d = Math.abs(a.x - b.x) + Math.abs(a.y - b.y); if (d > 400) far.push(`${at}: ${d} squares`); } prev = r;
    p.x = r.x; p.y = r.y; g.visited(p); if ((m.sagas[s.id] ?? 0) <= i) bad.push(`${at}: come there, and it is not read`);
    if (!PLAYS[actKey(s, i)]) bad.push(`${at}: no play`); if (!c.act) return bad.push(`${at}: nothing to do`);
    const who = witnesses(g, c); if ((c.people ?? []).length && !who.length) bad.push(`${at}: nobody there`);
    const here = who.filter((id) => { const w = g.npcs.get(id); return room(w.x, w.y) === c.room || canCome(g, p, c, w); });
    if (who.length && !here.length) { const w = g.npcs.get(who[0]); bad.push(`${at}: ${C.npcs.get(who[0]).name} is not in the room but ${Math.abs(w.x - r.x) + Math.abs(w.y - r.y)} squares off (${room(w.x, w.y)})`); p.x = w.x; p.y = w.y; }
    if (who.length) { const h = g.apply({ type: "saga", player: "me", op: "hear", id: s.id, ch: i, target: here[0] ?? who[0] }); if (!h.ok || !heardOf(p, s, i)) bad.push(`${at}: cannot be heard: ${h.message}`); }
    p.x = r.x; p.y = r.y; const a = g.apply({ type: "saga", player: "me", op: "act", id: s.id, ch: i }); if (!a.ok) bad.push(`${at}: ${a.message}`);
  });
}
console.log(bad.join("\n")); console.log(`${n} chapters, ${bad.length} faults; ${far.length} longer than 400 squares from the one before`); if (process.argv[3]) console.log(far.join("\n"));
