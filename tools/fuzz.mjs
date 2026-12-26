// A monkey at the buttons: random actions (many of them nonsense, as a hostile client could send) by two players anywhere in
// the world, looking for an exception, a broken number, or a save that does not load back the same.
//   node tools/fuzz.mjs [steps 20000] [seed 1]
const R = new URL("../dist/shared/", import.meta.url).href;
const { C } = await import(R + "content.js");
const { Game } = await import(R + "game.js");
const { CURRENT_GEN } = await import(R + "world.js");
const steps = Number(process.argv[2] ?? 20000);
let s = Number(process.argv[3] ?? 1) >>> 0 || 1;
const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const g = new Game(`fuzz${s}`, CURRENT_GEN);
const ids = ["a", "b"];
for (const [i, id] of ids.entries()) { g.addPlayer(id, id); g.apply({ type: "create", player: id, name: ["阿甲", "阿乙"][i], race: "human", gender: "male", roll: 7 + i, total: true }, 0); }
const NPC = C.npcs.list(), ITEM = C.items.list(), SK = C.skills.list();
const ODD = [-1, 0, 0.5, 1e12, null, "all", "x", {}, [], "constructor", "__proto__", -1e9, "5"];
const num = () => (rnd() < 0.15 ? pick(ODD) : Math.floor(rnd() * 60) + 1);
const near = (p) => { const l = g.npcsAt(p.x, p.y); return l.length && rnd() < 0.85 ? pick(l).def : pick(NPC); };
const item = (p) => { const own = Object.keys(p.inventory); return rnd() < 0.7 && own.length ? pick(own) : rnd() < 0.05 ? pick(ODD) : pick(ITEM).id; };
const dir = () => (rnd() < 0.05 ? pick(ODD) : pick(["n", "s", "e", "w"]));
const text = () => pick(["夠了", "郡王有請", "為民", "睡", "hello", "", "「」", "\u202eabc", "a".repeat(2000), "照應"]);
const make = {
  picture: () => { const op = pick(["make", "grind", "again"]), L = [...C.items.keys?.() ?? []].filter((x) => /^(wen|xiang)-/.test(x)).map((x) => x.replace(/^\w+?-/, "")); return { op, id: pick([...L, ...C.quests.list().slice(0, 40).map((q) => q.id), ""]), text: pick([`${pick(L)},${pick(L)}`, text()]), n: num() }; },
  think: () => ({}), dream: () => ({ op: pick(["start", "next", "next", "next", "wake"]) }),
  move: () => ({ dir: dir() }), dig: (p) => ({ x: p.x + pick([-1, 0, 1]), y: p.y + pick([-1, 0, 1]) }), place: (p) => ({ x: p.x + pick([-1, 0, 1]), y: p.y, item: item(p) }),
  craft: () => ({ recipe: pick(C.recipes.list()).id }), tick: () => ({ n: pick([1, 1, 3, 20]) }), dazuo: () => ({ amount: num() }), tuna: () => ({ amount: num() }), halt: () => ({}),
  ask: (p) => { const n = near(p); return { target: n.name, topic: pick([...Object.keys(n.ask ?? {}).flatMap((k) => k.replace("~", "").split("|")), "任務"]) }; },
  apprentice: (p) => ({ target: near(p).name }), learn: (p) => { const n = near(p); return { target: n.name, skill: pick([...Object.keys(n.skills ?? {}), pick(SK).id]), times: num() }; },
  practice: () => ({ skill: pick(SK).id, times: num() }), enable: () => ({ basic: pick(SK).id, special: pick([pick(SK).id, null]) }), kill: (p) => ({ target: near(p).name }), fight: (p) => ({ target: pick([near(p).name, "阿甲", "阿乙"]) }),
  jiali: () => ({ amount: num() }), exert: () => ({}), buy: (p) => ({ item: pick(near(p).sells ?? ["mantou"]), count: num() }), sell: (p) => ({ item: item(p), count: num() }),
  deposit: () => ({ amount: pick([num(), "all"]) }), withdraw: () => ({ amount: pick([num(), "all"]) }), wield: (p) => ({ item: item(p) }), wear: (p) => ({ item: item(p) }), unwield: () => ({}), remove: () => ({}), eat: (p) => ({ item: item(p) }),
  quest: (p) => ({ target: near(p).name }), report: (p) => ({ target: near(p).name }), giveup: () => ({}), say: () => ({ text: text() }), emote: () => ({ text: text() }), social: (p) => ({ social: pick(C.socials.list()).id, target: near(p).name }),
  get: (p) => ({ item: pick([item(p), "all"]), count: num() }), drop: (p) => ({ item: pick([item(p), "all", "money", "錢"]), count: num() }), put: (p) => ({ item: item(p), count: num(), into: "jiudai" }), give: (p) => ({ target: pick([near(p).name, "阿甲", "阿乙"]), item: pick([item(p), "錢", "money"]), count: num() }),
  door: () => ({ dir: dir(), op: pick(["open", "close", "lock", "unlock"]) }), perform: () => ({ name: pick(SK.flatMap((k) => k.performs ?? [])).name }), fill: (p) => ({ item: item(p) }), follow: () => ({ target: pick(["阿甲", "阿乙"]) }), team: () => ({ op: pick(["with", "leave"]), target: pick(["阿甲", "阿乙"]) }),
  guard: () => ({ target: "阿甲" }), charge: (p) => ({ target: near(p).name }), wimpy: () => ({ percent: num() }), shout: () => ({ text: text() }), channel: () => ({ channel: pick(["chat", "rumor", "team", "clan", "constructor"]), text: text() }), tell: () => ({ target: "阿甲", text: text() }), whisper: () => ({ target: "阿乙", text: text() }),
  backstab: (p) => ({ target: near(p).name }), berserk: () => ({}), sneak: () => ({ dir: dir() }), steal: (p) => ({ target: near(p).name, item: pick(["錢", item(p)]) }), search: () => ({}), study: (p) => ({ item: item(p), times: num() }), heal: () => ({}), post: () => ({ title: text(), text: text(), kind: pick(["bug", "x"]) }),
  recall: () => ({}), saga: () => ({ op: pick(["follow", "drop"]), id: pick(C.sagas.list()).id }), clan: () => ({ op: pick(["create", "invite", "join", "leave", "say"]), name: pick(["阿乙", "青幫"]) }), nick: () => ({ nick: text() }), breakthrough: () => ({}), use: (p) => ({ item: item(p) }), ferry: (p) => ({ target: near(p).name }),
  melee: () => ({ op: pick(["join", "begin", "leave", "x"]), n: num() }), array: () => ({ form: pick(["zhui", "yan", "fang", "yuan", "x"]) }),
  fly: () => ({ room: pick(C.places.list().flatMap((x) => Object.keys(x.rooms))) }), transform: () => ({}), recruit: (p) => ({ target: near(p).name, count: num() }), dismiss: () => ({}), siege: () => ({}), retreat: () => ({}), cricket: (p) => ({ target: near(p).name, stake: num() }), fish: () => ({}),
  gamble: (p) => ({ target: near(p).name, big: rnd() < 0.5, stake: num() }), travel: () => ({ how: pick(["jiao", "ma", "constructor"]), to: pick(NPC).id }), hire: (p) => ({ target: near(p).name }), unhire: () => ({}), buythrone: (p) => ({ target: near(p).name }), tax: () => ({ rate: num(), percent: num() }), abdicate: () => ({}),
  praise: () => ({ target: "阿乙" }), keep: (p) => ({ item: item(p) }), unkeep: (p) => ({ item: item(p) }), abandon: () => ({ skill: pick(SK).id, confirm: "x" }),
};
const kinds = Object.keys(make);
const bad = new Map();
const note = (k, a) => { if (!bad.has(k)) { bad.set(k, 0); console.log("!!", k, JSON.stringify(a).slice(0, 200)); } bad.set(k, bad.get(k) + 1); };
const whole = (v) => Number.isInteger(v) && v >= 0;
let okCount = 0; const done = new Set();
for (let i = 0; i < steps; i++) {
  const id = pick(ids), p = g.players.get(id), m = p.martial;
  if (rnd() < 0.08) { // set down beside someone, richer and stronger now and then, so every rule gets its turn
    const all = [...g.npcs.values()].filter((x) => !x.dead), rare = all.filter((x) => { const d = C.npcs.get(x.id); return d.bank || d.recruit || d.ally || d.travel || d.cricket || d.dice || d.sellsThrone || d.teachesAnyone; }); const n = pick(rnd() < 0.5 ? rare : all); p.x = n.x; p.y = n.y; delete m.journey;
    if (rnd() < 0.6) { m.money += 100000; m.exp += 50000; m.pot += 100; for (let k = 0; k < 3; k++) { const it = pick(ITEM).id; p.inventory[it] = (p.inventory[it] ?? 0) + 3; } if (rnd() < 0.2) m.cultivator = true; const sk = pick(SK).id; m.skills[sk] ??= { lv: 30, xp: 0 }; m.skills.force ??= { lv: 60, xp: 0 }; m.enabled.force ??= "force"; m.qi.cur = m.qi.max; m.jing.cur = m.jing.max; m.neili = Math.max(m.neili, 300); m.maxNeili = Math.max(m.maxNeili, 300); }
  }
  if (m.fight && rnd() < 0.1) delete m.fight;
  if (m.busy && rnd() < 0.3) delete m.busy;
  const type = pick(kinds);
  const a = { type, player: id, ...make[type](p) };
  const wealth = m.money + m.bank;
  let r;
  try { r = g.apply(a, i); } catch (e) { note(`throws ${type}: ${String(e.stack).split("\n").slice(0, 2).join(" ").slice(0, 200)}`, a); continue; }
  if (r?.ok) { okCount++; done.add(type); }
  if (!r || typeof r.ok !== "boolean") note(`no result ${type}`, a);
  if (/undefined|NaN|\[object|\$[NnPTVwl]\b/.test(`${r?.message ?? ""} ${(r?.events ?? []).map((e) => e.text).join(" ")}`)) note(`bad words ${type}: ${r.message ?? ""} ${(r.events ?? []).map((e) => e.text).filter((t) => /undefined|NaN|\[object|\$[NnPTVwl]\b/.test(t)).join("|")}`.slice(0, 160), a);
  if (["deposit", "withdraw", "drop"].includes(type) && m.money + m.bank > wealth) note(`wealth grew by ${type}`, a);
  for (const q of ids) {
    const P = g.players.get(q), M = P.martial;
    for (const k of ["money", "bank", "exp", "pot"]) if (!whole(M[k])) { note(`${k}=${M[k]} after ${type}`, a); M[k] = 0; }
    for (const k of ["qi", "jing", "shen"]) if (!Number.isFinite(M[k].cur) || !Number.isFinite(M[k].max) || M[k].cur < 0 || M[k].max < 1) { note(`${k} ${JSON.stringify(M[k])} after ${type}`, a); M[k].cur = 1; }
    if (!Number.isFinite(M.neili) || M.neili < 0) { note(`neili ${M.neili} after ${type}`, a); M.neili = 0; }
    if (!Number.isInteger(P.x) || !Number.isInteger(P.y)) { note(`place ${P.x},${P.y} after ${type}`, a); P.x = P.y = 0; }
    for (const [k, v] of Object.entries(P.inventory)) if (!whole(v) || !C.items.has(k)) { note(`inventory ${k}=${v} after ${type}`, a); delete P.inventory[k]; }
  }
}
// what is saved comes back the same
const one = JSON.stringify(g.save ? g.save() : g.toJSON());
const two = Game.load ? Game.load(JSON.parse(one)) : null;
if (two) { const again = JSON.stringify(two.save ? two.save() : two.toJSON()); if (again !== one) console.log("!! save differs after loading", one.length, again.length); }
console.log(`${steps} steps, ${okCount} done, ${done.size}/${kinds.length} kinds succeeded; never: ${kinds.filter((k) => !done.has(k)).join(" ")}; problems ${bad.size}`);
