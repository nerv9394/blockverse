// Every character in the names of places, rooms and people: what the brush face has to hold (tools/font/make.py asks). Needs a build in dist/.
import { C } from "../../dist/shared/content.js"; import "../../dist/shared/game.js";
if (process.argv[2] === "moves") { console.log([...new Set(C.skills.list().flatMap((k) => (k.performs ?? []).flatMap((m) => [...m.name])))].join("")); process.exit(); } // the 絕招 alone, for the grass face
const n = new Map(), add = (t, k = 1) => { for (const c of t ?? "") if (c.charCodeAt(0) > 0x2000) n.set(c, (n.get(c) ?? 0) + k); };
for (const p of C.places.list()) { add(p.name); for (const r of Object.values(p.rooms)) add(r.name); } for (const d of C.npcs.list()) add(d.name); for (const k of C.skills.list()) for (const m of k.performs ?? []) add(m.name); for (const v of (await import("../../dist/shared/data/verses.js")).VERSES) for (const l of v.lines) add(l, 3); add("方寸江湖得心應手絕剛快巧", 99);
console.log([...n].sort((a, b) => b[1] - a[1]).map((x) => x[0]).join(""));
