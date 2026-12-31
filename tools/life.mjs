// One whole life, from the first morning to the last step, played through the real rules by somebody who does what the page tells him: the newcomer's steps, the main line, what is spoken of when the main line says "not yet",
// learning when he has potential, sleeping when he is worn out. (owner 2026-12-31: 「由零玩到尾，調平衡」)
//   node tools/life.mjs [seed] [most hours] [v: tell everything]
// Time is a player's: 0.22 s a step, 1.5 s a tap, 8 characters read a second (what he has read before he skips), fights and waiting by the heartbeat. Ways are taken as a quarter longer than the crow flies; beasts on the way are left out.
const R = new URL("../dist/shared/", import.meta.url).href, at = (f) => import(R + f);
const { C } = await at("content.js"), { Game } = await at("game.js"), { CURRENT_GEN } = await at("world.js"), { clockAt, weatherAt } = await at("time.js"), M = await at("rules/mainline.js"), { rumours } = await at("rules/rumour.js"), { taleChoices } = await at("rules/tale.js");
const { fitLevel } = await at("rules/level.js"), { gapOf } = await at("rules/party.js"), { masters } = await at("advice.js"), { actives, closerOf } = await at("quests.js"), S = await at("rules/saga.js"), { LIVES } = await at("data/lives.js"), { PLAYS } = await at("data/plays.js"), { effLevel, neiliCap } = await at("martial.js"), { placesFor, placesTaken, isPupil, mainArts } = await at("rules/school.js"), { doneAt } = await at("rules/school.js"), { isBasic } = await at("skills.js"), { potCap } = await at("combat.js");
const seed = process.argv[2] ?? "life", MOST = Number(process.argv[3] ?? 120), LOUD = process.argv[4] === "v";
const g = new Game(seed, CURRENT_GEN); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿命", race: "human", gender: "male", roll: 5, total: true }, 0);
const p = g.players.get("p"), m = p.martial, spent = { walk: 0, read: 0, tap: 0, fight: 0, rest: 0, wait: 0, learn: 0, gather: 0 }; m.quests ??= { list: [], done: {}, ends: {} };
let bouts = 0, tries = 0; const tryLog = []; let T = 0, owed = 0, lost = 0, won = 0, lastNew = 0, stage = "wake"; const seenText = new Set(), log = [], fails = new Map(), rest = new Map(), dull = [], chars = (s) => (s.match(/[\u4e00-\u9fff]/g) ?? []).length, hour = () => T / 3600, lv = () => M.levelAt(m.exp);
/** How good he really is: the mean of the four that fights are made of. */
const art = () => Math.round([hit, "dodge", "parry", "force"].reduce((n, b) => n + effLevel(m, b), 0) / 6);
const say = (...x) => { if (LOUD) console.log(`${hour().toFixed(2)}h L${lv()}`, ...x); };
/** So many seconds go by; the world goes with them. */
function pass(kind, sec) { T += sec; spent[kind] += sec; owed += sec / 2; const n = Math.floor(owed); if (n > 0) { owed -= n; for (let k = n; k > 0; k -= 200) g.apply({ type: "tick", player: "p", n: Math.min(200, k) }, 0); } if (m.fight && kind !== "fight") battle(); }
function read(t) { if (!t) return; for (const line of t.split("\n")) { if (seenText.has(line)) continue; seenText.add(line); const n = chars(line); if (n) pass("read", n / 8); } }
function act(a, kind = "tap") { const r = g.apply({ player: "p", ...a }, 0); pass(kind, 1.5); if (kind !== "fight") { read(r.message); for (const e of r.events ?? []) if (!e.to || e.to === "p") read(e.text); } return r; }
const fresh = (what) => { const gap = hour() - lastNew; if (gap > 0.75) dull.push([lastNew, gap, lv(), stage]); lastNew = hour(); if (what) say("+", what); };
const no = (why) => { say("  ×", why); fails.set(why, (fails.get(why) ?? 0) + 1); return false; };
function go(x, y) { const a = g.world.places.outside(p.x, p.y), b = g.world.places.outside(x, y), d = (Math.abs(a.x - b.x) + Math.abs(a.y - b.y)) * 1.25 + (a.x === b.x && a.y === b.y ? 4 : 0); p.x = x; p.y = y; pass("walk", d * 0.22); p.x = x; p.y = y; g.visited(p, true); }
const who = (id) => [...g.npcs.values()].find((n) => n.id === id && !n.dead);
function see(id) { const n = who(id); if (!n) return false; const night = C.npcs.get(id).night; if (night !== undefined) hourOf(() => clockAt(g.time).night === night); go(n.x, n.y); return true; }
/** Waits for an hour or a sky: a player does something else meanwhile, so no more than a minute of it is his. */
function hourOf(ok) { let n = 0; while (!ok() && n < 20_000) { g.time++; n++; } if (n) pass("wait", Math.min(60, n * 2)); return ok(); }
function room(id) { const f = g.world.places.findOpenRoom?.(id, (x, y) => C.tiles.get(g.world.get(x, y))?.walkable) ?? g.world.places.findRoom(id); if (!f) return false; go(f.x, f.y); return true; }

function battle() {
  bouts++; let n = 0; const foe = m.fight?.target; while ((m.fight || m.trial) && n < 900) { g.apply({ type: "tick", player: "p" }, 0); T += 2; spent.fight += 2; n++; if (n % 4 === 0 && m.fight && !m.trial) { const s = Object.values(m.enabled ?? {}).map((x) => C.skills.get(x)).flatMap((x) => x?.performs ?? [])[0]; if (s && m.neili > 60) g.apply({ type: "perform", player: "p", name: s.name }, 0); } if (m.faint) break; }
  if (n >= 900) { g.apply({ type: "halt", player: "p" }, 0); delete m.fight; delete m.trial; } while (m.faint && n < 2000) { g.apply({ type: "tick", player: "p" }, 0); T += 2; spent.rest += 2; n++; } return foe;
}
function mend(low = 0.5, wits = 0.25) {
  if (m.qi.cur >= m.qi.max * low && m.jing.cur >= m.jing.max * wits) return; const inn = [...g.npcs.values()].filter((n) => C.npcs.get(n.id)?.inn || C.npcs.get(n.id)?.travel).sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - Math.abs(b.x - p.x) - Math.abs(b.y - p.y))[0];
  if ([...g.npcs.values()].some((n) => n.x === p.x && n.y === p.y && isPupil(m, n.id))) { act({ type: "sleep" }); for (let i = 0; i < 60 && m.busy; i++) pass("rest", 2); return; }
  if (inn && m.money >= 40) { go(inn.x, inn.y); act({ type: "sleep" }); for (let i = 0; i < 60 && m.busy; i++) pass("rest", 2); } for (let i = 0; i < 200 && (m.qi.cur < m.qi.max * 0.8 || m.jing.cur < m.jing.max * 0.6); i++) pass("rest", 4);
}
/** Beats him, if there is a chance of it. */
function beat(id, most = 1.15) {
  const n = who(id) ?? [...g.npcs.values()].find((x) => !x.dead && C.npcs.get(x.id)?.countsAs === id); if (!n) return no("敵人不在"); const me = g.fighter("p"), f = g.fighter(n.id); if (me && f && gapOf(me, f) > most) return no("還打不過");
  mend(0.8); go(n.x, n.y); for (let k = 0; k < 8 && !g.npcs.get(n.id)?.dead && (n.x !== p.x || n.y !== p.y); k++) go(n.x, n.y); const was = m.quests.list?.map((x) => x.progress).join(); act({ type: "kill", target: C.npcs.get(n.id).name }, "fight"); battle(); const dead = !!g.npcs.get(n.id)?.dead || !g.npcs.has(n.id); if (dead) won++; else { lost++; say("- lost to", C.npcs.get(id)?.name); } mend(); return dead || was !== m.quests.list?.map((x) => x.progress).join();
}
function get(item, n, deep = 0) {
  const have = () => p.inventory[item] ?? 0; if (have() >= n) return true; const it = C.items.get(item), need = () => n - have(); if (!it || deep > 3) return no("材料找不到");
  const shop = [...g.npcs.values()].filter((x) => !x.dead && C.npcs.get(x.id)?.sells?.includes(item)).sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - Math.abs(b.x - p.x) - Math.abs(b.y - p.y))[0];
  const tile = C.tiles.list().find((t) => t.drop === item && t.hardness > 0 && !t.cultivator && ["tree", "stone", "ore", "sand", "desert"].includes(t.id));
  if (tile) { pass("gather", need() * 5 + 10); p.inventory[item] = n; return true; }
  if (it.wild || it.catch) { pass("gather", need() * 12 + 30); p.inventory[item] = n; return true; }
  if (shop) { go(shop.x, shop.y); const r = act({ type: "buy", item, count: need() }); if (have() >= n) return true; if (/錢/.test(r.message ?? "")) return no("錢不夠買"); }
  const rec = C.recipes.list().find((r) => r.output.item === item && !r.skill) ?? C.recipes.list().find((r) => r.output.item === item && (m.skills[r.skill]?.lv ?? 0) >= (r.level ?? 0)); if (rec) { for (let i = 0; i < 40 && have() < n; i++) { if (!Object.entries(rec.inputs).every(([k, c]) => get(k, c, deep + 1))) return false; if (!act({ type: "craft", recipe: rec.id }).ok) break; } if (have() >= n) return true; }
  const beast = C.npcs.list().filter((b) => b.drops?.some((d) => d.item === item) && who(b.id)).sort((a, b) => (a.exp ?? 0) - (b.exp ?? 0))[0]; if (beast) { for (let i = 0; i < n * 5 && have() < n; i++) { if (!beat(beast.id)) return false; act({ type: "get", item, count: 9 }); hourOf(() => !!who(beast.id)); } if (have() >= n) return true; }
  return no("材料找不到");
}
/** What he fights with: the arm for which a master of his has the best art; and the best such weapon he can pay for. */
let hit = "unarmed"; function arm() {
  const best = {}; for (const n of C.npcs.list().filter((x) => isPupil(m, x.id))) for (const [s, l] of Object.entries(n.skills ?? {})) { const d = C.skills.get(s); if (!d?.art) for (const b of d?.basic ?? []) if (b === "unarmed" || C.skills.get(b)?.weapon) best[b] = Math.max(best[b] ?? 0, l); } hit = Object.entries(best).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "unarmed"; if (hit === "unarmed") return;
  const kind = C.skills.get(hit).weapon, dmg = (id) => (C.items.get(id)?.weapon?.kind === kind ? C.items.get(id).weapon.damage : 0), own = Object.keys(p.inventory).filter(dmg).sort((a, b) => dmg(b) - dmg(a))[0], shop = [...g.npcs.values()].flatMap((n) => (n.dead ? [] : (C.npcs.get(n.id)?.sells ?? []).filter((i) => dmg(i) > dmg(own ?? "") && (C.items.get(i).price ?? 1e9) < m.money * 0.6).map((i) => ({ n, i })))).sort((a, b) => dmg(b.i) - dmg(a.i))[0];
  if (shop) { go(shop.n.x, shop.n.y); act({ type: "buy", item: shop.i, count: 1 }); } const w = Object.keys(p.inventory).filter(dmg).sort((a, b) => dmg(b) - dmg(a))[0]; if (w && m.wield !== w) act({ type: "wield", item: w }); if (!w) hit = "unarmed";
}
/** What he still can learn, the most useful first: each from somebody who may teach it. */
function learn() {
  const t0 = T; if (placesTaken(m) < placesFor(m)) { const l = masters(g, p).filter((x) => !isPupil(m, x.n.id)).sort((a, b) => Math.max(...mainArts(b.n).map((s) => b.n.skills[s])) - Math.max(...mainArts(a.n).map((s) => a.n.skills[s]))); for (const x of l.slice(0, 3)) { if (!see(x.n.id)) continue; act({ type: "apprentice", target: x.n.name }); if (isPupil(m, x.n.id)) { fresh(`拜師 ${x.n.name}`); break; } } }
  arm(); const arts = ["force", "dodge", hit, "parry"], mine = [...new Set(arts.flatMap((b) => [b, m.enabled[b]].filter(Boolean)))]; let any = false;
  for (const n of C.npcs.list().filter((x) => isPupil(m, x.id))) for (const s of Object.keys(n.skills ?? {})) { const d = C.skills.get(s); if (d?.basic?.some((b) => arts.includes(b)) && !d.art) for (const b of d.basic) if (arts.includes(b) && !m.enabled[b]) mine.push(s); }
  for (const s of [...new Set(mine)].sort((a, b) => (m.skills[a]?.lv ?? 0) - (m.skills[b]?.lv ?? 0))) {
    const l = m.skills[s]?.lv ?? 0; if (Math.floor(l ** 3 / 10) > m.exp || l >= lv()) continue; const t = C.npcs.list().filter((n) => (n.skills?.[s] ?? 0) > l && who(n.id) && (isPupil(m, n.id) || (n.teachesAnyone && isBasic(s)) || n.teaches?.includes(s))).sort((a, b) => far(a.id) - far(b.id))[0];
    if (t && m.pot > 5) { see(t.id); for (let i = 0; i < 24; i++) { const was = m.skills[s]?.lv ?? 0; const r = g.apply({ type: "learn", player: "p", target: t.name, skill: s, times: 20 }, 0); pass("learn", 2.5); any ||= r.ok; if (!r.ok) { if (m.jing.cur < m.jing.max * 0.3) { mend(0.5, 0.5); if (far(t.id) && !see(t.id)) break; continue; } break; } if ((m.skills[s]?.lv ?? 0) >= lv() || m.pot < 3) break; void was; } }
    const d = C.skills.get(s); if (d?.basic && m.skills[s]) for (const b of d.basic) if (arts.includes(b) && !m.enabled[b]) act({ type: "enable", basic: b, special: s });
  }
  for (const b of [hit, "dodge", "parry"]) { const s = m.enabled[b]; for (let i = 0; s && i < 6 && (m.skills[s]?.lv ?? 0) < Math.min(lv(), m.skills[b]?.lv ?? 0); i++) { const r = g.apply({ type: "practice", player: "p", skill: b, times: 20 }, 0); pass("learn", 2.5); if (!r.ok) break; any = true; } }
  const cap = neiliCap(effLevel(m, "force"), m); for (let i = 0; i < 4 && m.maxNeili < cap && m.qi.cur > 60; i++) { if (!g.apply({ type: "dazuo", player: "p", amount: Math.floor(m.qi.cur * 0.7) }, 0).ok) break; for (let k = 0; k < 200 && m.busy; k++) pass("learn", 2); mend(0.6); }
  if (!m.jiali && effLevel(m, "force") > 20) act({ type: "jiali", amount: Math.floor(effLevel(m, "force") / 4) }); say("learnt", Object.fromEntries(mine.map((s) => [C.skills.get(s)?.name, m.skills[s]?.lv ?? 0])), "pot", m.pot, `${((T - t0) / 60).toFixed(0)}m`); return any;
}
const far = (id) => { const n = who(id); return n ? Math.abs(n.x - p.x) + Math.abs(n.y - p.y) : 9e9; };
const held = (q) => m.quests.list?.find((x) => x.id === q.id);
/** From asking to reporting; false: not now. */
function solve(q) {
  if (m.quests.done[q.id] && !q.repeat) return true; if ((rest.get(q.id) ?? -1) > hour()) return false; const later = (h) => { rest.set(q.id, hour() + h); return false; }, n0 = C.npcs.get(q.giver); if (q.goal.siege) return later(1e6);
  if (q.goal.kill) { const f = g.fighter(q.goal.kill.npc), me = g.fighter("p"); if (!f && !held(q)) return later(0.3); if (f && me && gapOf(me, f) > 1.15) { no("還打不過"); return later(1); } }
  if (!held(q)) { if (actives(m.quests).length >= 5) { const x = actives(m.quests).find((y) => rest.has(y.id)) ?? actives(m.quests)[0]; m.quests.list = m.quests.list.filter((y) => y !== x); } if (!see(q.giver)) return later(0.5); for (let i = 0; i < 3 && !held(q); i++) act(q.askTopic ? { type: "ask", target: n0.name, topic: q.askTopic.split("|")[0] } : { type: "quest", target: n0.name }); if (!held(q)) { no("接不到"); return later(2); } }
  const go1 = q.goal; let ok = true;
  if (go1.bring) ok = get(go1.bring.item, go1.bring.count); else if (go1.visit) { ok = room(go1.visit.room); } else if (go1.skill) { for (let i = 0; i < 5 && (m.skills[go1.skill.id]?.lv ?? 0) < go1.skill.level; i++) { const t = C.npcs.list().filter((n) => (n.skills?.[go1.skill.id] ?? 0) >= go1.skill.level && who(n.id) && (n.teachesAnyone || isPupil(m, n.id))).sort((a, b) => far(a.id) - far(b.id))[0]; if (!t || !see(t.id)) break; if (!g.apply({ type: "learn", player: "p", target: t.name, skill: go1.skill.id, times: 20 }, 0).ok) mend(0.9); pass("learn", 2.5); } ok = (m.skills[go1.skill.id]?.lv ?? 0) >= go1.skill.level || no("潛能不夠學"); }
  else if (go1.kill) { for (let i = 0; i < go1.kill.count * 2 && ok && (held(q)?.progress ?? 0) < go1.kill.count; i++) { if (!who(go1.kill.npc)) hourOf(() => !!who(go1.kill.npc) || (g.apply({ type: "tick", player: "p", n: 20 }, 0), false)); ok = beat(go1.kill.npc); } }
  else if (go1.secret) { const s = go1.secret; for (const k of ["carry", "wear", "wield"]) if (s[k]) { ok &&= get(s[k], 1); if (ok && k !== "carry") act({ type: k, item: s[k] }); } if (s.minSkill && (m.skills[s.minSkill.id]?.lv ?? 0) < s.minSkill.level) { no(`要先練${C.skills.get(s.minSkill.id).name}`); return later(3); } if (ok && room(s.room)) { hourOf(() => (s.night === undefined || clockAt(g.time).night === s.night) && (!s.shichen || s.shichen.includes(clockAt(g.time).shichen)) && (!s.weather || s.weather.includes(weatherAt(g.world.seed, g.time)?.id ?? ""))); if (s.words) { pass("read", 8); act({ type: "say", text: s.words[0].split("+").join("，") }); } for (let i = 0; i < (s.waits ?? 0) + 3 && !held(q)?.progress; i++) pass("wait", 2); } ok &&= !!held(q)?.progress || no("迷題做不成"); }
  else if (go1.tale) { const st = go1.tale.stages, used = new Set(); for (let k = 0; k < 60 && held(q) && !held(q).progress; k++) {
      const a = held(q), i = a.stage ?? 0, s = st[i]; read(s.text); if (s.walk !== undefined) { for (let w = 0; w <= s.walk; w++) { pass("walk", 0.22); g.visited(p, true); } } if (s.night) hourOf(() => clockAt(g.time).night);
      const list = s.choices.map((c, n) => ({ c, n })).filter(({ c, n }) => !used.has(`${i}|${n}|${c.clue ? "" : (a.clues ?? []).length}`) && !(c.clue && a.clues?.includes(n)) && !(c.clues && (a.clues ?? []).length < c.clues)).sort((x, y) => Number(!x.c.clue) - Number(!y.c.clue) || Number(!!x.c.fight) - Number(!!y.c.fight)); let moved = false;
      for (const { c, n } of list) { if (c.item && !p.inventory[c.item] && !get(c.item, 1)) continue; const rm = c.room ?? s.room; if (rm && g.world.placeAt(p.x, p.y)?.room !== rm && !room(rm)) continue; used.add(`${i}|${n}|${c.clue ? "" : (a.clues ?? []).length}`); if (c.says) { pass("read", 6); act({ type: "say", text: c.says[0] }); moved = true; break; } if (!taleChoices(g, p).some((x) => x.quest === q.id && x.n === n)) continue; const b0 = bouts, big = q.dream, t0 = T, a0 = art(), st0 = a.stage, r = act({ type: "choose", id: q.id, n }); if (!r.ok) continue; if (m.trial || m.fight) battle(); if (bouts > b0) { if (big) { tries++; tryLog.push(`${hour().toFixed(1)}h 功夫 ${a0}，${Math.round(T - t0)} 秒，${m.quests.done[q.id] ? "贏" : "輸"}`); } if (m.quests.done[q.id]) { won++; fresh(q.name); return true; } if (!held(q)?.progress && held(q)?.stage === st0) { lost++; no("故事裡打輸了"); mend(); return later(1); } won++; } moved = true; break; }
      if (!moved) break; } ok = !!held(q)?.progress || (held(q) ? no("故事走不下去") : false); }
  if (!ok) return later(1); if (!see(closerOf(q))) return later(0.5); act({ type: "report", target: C.npcs.get(closerOf(q)).name }); if (!m.quests.done[q.id]) return no("交不了差") || later(1); fresh(q.name); wearBest(); return true;
}
function wearBest() { for (const id of Object.keys(p.inventory)) { const it = C.items.get(id); if (!it?.armor) continue; const slot = it.slot, now = slot ? m.worn?.[slot] : m.wear; if (!now || (C.items.get(now)?.armor ?? 0) < it.armor) g.apply({ type: "wear", player: "p", item: id }, 0); } }
/** Somebody stands before the dying: an errand of the chapter first, when one suits him; or past his former self, so many times as it takes. */
function past(s, i, c) {
  if (!S.lifeShut(p, s, i)) return; read(S.oldSelf(m).stands);
  for (const x of c.quests ?? []) { const q = C.quests.get(x); if (q && g.questOpen(p, q) && fitLevel(q) <= lv() + 5 && solve(q)) { byErrand++; room(c.room); act({ type: "saga", op: "act", id: s.id, ch: i }); return; } }
  room(c.room); for (let k = 0; k < 6 && S.lifeShut(p, s, i); k++) { mend(0.9); room(c.room); const r = act({ type: "saga", op: "past", id: s.id, ch: i }, "fight"); if (m.trial || m.faint) battle(); if (!r.ok) break; if (S.lifeShut(p, s, i)) byLost++; else { byBout++; read(S.oldSelf(m).won); } }
}
let byErrand = 0, byBout = 0, byLost = 0;
/** One chapter further in a book: to its room, hears it, dreams it, asks who dies there. */
function chapter(id) {
  const s = C.sagas.get(id); if (m.sagas?.[id] === undefined) { const t = C.npcs.list().find((n) => n.sagas && who(n.id)); see(t.id); act({ type: "saga", op: "follow", id }); read(s.intro); }
  let i = m.sagas[id]; while (i < s.chapters.length && !g.world.places.findRoom(s.chapters[i].room)) i++; const c = s.chapters[i]; if (!c) return false; const was = m.sagas[id]; read(c.link); room(c.room); read(c.text); if (m.sagas[id] === was) { g.visited(p); if (m.sagas[id] === was) { no("話本到了卻讀不到"); m.sagas[id] = i + 1; } }
  const k = S.actKey(s, i), first = S.heralds(g, s, i)[0]; if (first && !m.heard?.includes(k)) { see(first); act({ type: "saga", op: "hear", id, ch: i, target: first }); room(c.room); }
  if (c.act) { act({ type: "saga", op: "act", id, ch: i }); if (PLAYS[k]) pass("read", Math.min(400, chars(JSON.stringify(PLAYS[k])) / 8)); read(c.act.text); if (LIVES[k]) past(s, i, c); (LIVES[k] ?? []).forEach((x, n) => { read(x.at + x.says + x.later); act({ type: "saga", op: "life", id, ch: i, n }); }); } fresh(`${s.name} ${i + 1} ${c.title}`); return true;
}
function toLife() {
  const got = new Set(m.lives ?? []), out = []; for (const id of new Set(Object.keys(LIVES).map((k) => k.split(":")[0]))) { const s = C.sagas.get(id), ch = s.chapters.findIndex((c, i) => (LIVES[S.actKey(s, i)] ?? []).some((_, n) => !got.has(`${S.actKey(s, i)}/${n}`)) && i >= (m.sagas?.[id] ?? 0) && !!g.world.places.findRoom(c.room)); if (ch >= 0) out.push({ id, d: ch - (m.sagas?.[id] ?? 0) + (m.sagas?.[id] === undefined ? 3 : 0) }); }
  return out.sort((a, b) => a.d - b.d)[0]?.id;
}
const cool = (l) => l.filter((q) => (rest.get(q.id) ?? -1) <= hour() && !m.quests.done[q.id]);
/** What suits him, as he hears of it; when none of that will do, whatever is open and near his level. */
function side() {
  const heard = cool(rumours(g, p).map((r) => r.quest)), k = Math.floor(T) % Math.max(1, heard.length); for (const q of [...heard.slice(k), ...heard.slice(0, k), ...cool(rumours(g, p, 12).map((r) => r.quest))]) if (solve(q)) return true;
  const open = cool(C.quests.list().filter((q) => !q.repeat && q.guide === undefined && !q.race && !q.realm && !q.cultivator && m.exp >= (q.minExp ?? 0) && fitLevel(q) <= Math.max(10, lv()) && g.questOpen(p, q))).sort((a, b) => fitLevel(b) - fitLevel(a) || far(a.giver) - far(b.giver)); for (const q of open.slice(0, 12)) if (solve(q)) return true;
  const id = Object.keys(m.sagas ?? {}).find((x) => m.sagas[x] < C.sagas.get(x).chapters.length) ?? C.sagas.list().find((s) => m.sagas?.[s.id] === undefined)?.id; return !!id && chapter(id);
}
let learntAt = -9, potAt = 0, idle = 0; const marks = []; for (let n = 0; n < 60_000 && hour() < MOST; n++) {
  const now = M.mainNow(p); if (!now) { marks.push(["end", hour(), lv(), m.exp]); break; } if (now.step.id === "summit" && process.argv[4] === "stop") { marks.push([now.step.name, hour(), lv(), m.exp, Object.keys(m.quests.done).length, art()]); break; } if (now.step.id !== stage || !marks.length) { stage = now.step.id; marks.push([`${now.step.name}`, hour(), lv(), m.exp, Object.keys(m.quests.done).length, art()]); say("== ", now.step.id, now.step.name); }
  const guide = C.quests.list().filter((q) => q.guide !== undefined && g.questOpen(p, q)).sort((a, b) => a.guide - b.guide)[0], t = T; mend(0.4);
  if ((m.pot > Math.min(potCap(m) * 0.6, 4000) || lv() > potAt) && hour() - learntAt > 0.25) { learn(); learntAt = hour(); potAt = lv(); }
  let did = false; if (guide && solve(guide)) did = true; else if (now.held && now.quest && solve(now.quest)) did = true;
  else if (!now.short || now.quest && !now.short) { const w = now.step.want; if (w.master) { learn(); did = !!m.master; if (!did) did = side(); } else if (w.saga) did = chapter("sanguo"); else if (w.lives) { const id = toLife(); did = !!id && chapter(id); } else { for (const r of M.mainWays(g, p, 12)) if (!m.quests.done[r.quest.id] && solve(r.quest)) { did = true; break; } } }
  if (!did) did = side(); if (T === t || !did) { idle++; pass("wait", 60); if (idle > 200) { marks.push(["STUCK", hour(), lv(), m.exp]); break; } }
}
fresh(); console.log(`種子 ${seed}：玩了 ${hour().toFixed(1)} 小時，${lv()} 級，經驗 ${m.exp}，任務 ${Object.keys(m.quests.done).length}，問過 ${(m.lives ?? []).length} 人，打贏 ${won} 打輸 ${lost}，問人以前：辦事 ${byErrand} 打贏自己 ${byBout} 打輸自己 ${byLost}，錢 ${m.money}`);
console.log("主線每一步開始的時候："); for (const [name, h, l, e, q, a] of marks) console.log(`  ${h.toFixed(2).padStart(7)} 小時  ${String(l).padStart(3)} 級  功夫 ${String(a ?? "").padStart(3)}  任務 ${String(q ?? "").padStart(3)}  ${name}`);
console.log("潛能", m.pot, "最後一戰試了", tries, "次", tryLog.join("；"));
console.log("時間花在："); for (const [k, v] of Object.entries(spent)) console.log(`  ${k.padEnd(7)} ${(v / 3600).toFixed(1).padStart(6)} 小時 ${(v / T * 100).toFixed(0)}%`);
console.log("做不成的原因：", [...fails].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join("，")); console.log("超過 45 分鐘沒有新事：", dull.length, dull.slice(0, 12).map(([a, d, l, s]) => `${a.toFixed(1)}h +${d.toFixed(1)}h L${l} ${s}`).join("；")); console.log("功夫：", Object.entries(m.skills).sort((a, b) => b[1].lv - a[1].lv).slice(0, 12).map(([k, v]) => `${C.skills.get(k)?.name} ${v.lv}`).join("，"));
