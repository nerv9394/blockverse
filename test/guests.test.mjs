// 同宿的人 (rules/guests.ts): somebody by the fire, once each, and neither answer the wrong one.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Game } from "../dist/shared/game.js";
import { C } from "../dist/shared/content.js";
import { GUESTS } from "../dist/shared/data/guests.js";
import { RESTS } from "../dist/shared/data/forage.js";
import { FIND_TURN, restKind, restsIn } from "../dist/shared/rules/forage.js";
import { AGAIN_AFTER, guestHere, guestText } from "../dist/shared/rules/guests.js";
const world = () => { const g = new Game("guests"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0); return { g, p: g.players.get("p"), act: (a) => g.apply({ player: "p", ...a }, 0) }; };
test("every guest is whole, in both languages", () => {
  const en = new Set(readFileSync(new URL("../i18n/en.tsv", import.meta.url), "utf8").split("\n").map((l) => l.split("\t")[0]));
  assert.equal(new Set(GUESTS.map((x) => x.id)).size, GUESTS.length); for (const x of GUESTS) if (x.after) assert.ok(GUESTS.findIndex((y) => y.id === x.after) < GUESTS.indexOf(x) && GUESTS.some((y) => y.id === x.after) && x.since?.length === 2, x.id);
  for (const x of GUESTS) { for (const s of [x.who, x.text, x.line, ...(x.since ?? []), ...x.ways.flatMap((w) => [w.do, w.text])]) assert.ok(en.has(s), `${x.id}: ${s.slice(0, 20)}`); for (const a of x.at ?? []) assert.ok(RESTS[a], a); for (const w of x.ways) if (w.gives?.item) assert.ok(C.items.get(w.gives.item)?.wild, w.gives.item); }
  for (const r of Object.keys(RESTS)) assert.ok(GUESTS.filter((x) => !x.at || x.at.includes(r)).length >= 12, r);
});
test("walking on, one meets them all in the end, each once, and only where they belong", () => {
  const { g, p, act } = world(), rests = restsIn(g, -250, -180, 260, 200), met = p.martial; let turns = 0;
  assert.ok(!act({ type: "guest", n: 0 }).ok, "nobody in town");
  for (; turns < 40 && (met.guests?.length ?? 0) < GUESTS.length; turns++) { for (const r of rests) { p.x = r.x; p.y = r.y; const x = guestHere(g, p); if (!x) continue; assert.ok(!x.at || x.at.includes(restKind(g, p.x, p.y))); assert.ok(!met.guests?.includes(x.id)); if (x.after) { const w = met.met[x.after]; assert.ok(Math.floor(g.time / FIND_TURN) - w[1] >= AGAIN_AFTER && (w[2] !== p.x || w[3] !== p.y), x.id); assert.ok(guestText(p, x).endsWith(x.since[w[0]])); } assert.ok(!act({ type: "guest", n: 2 }).ok); const exp = met.exp, r1 = act({ type: "guest", n: turns % 2 }); assert.ok(r1.ok, r1.message); assert.ok(met.exp >= exp); assert.equal(guestHere(g, p), undefined, "one an evening"); } g.time += FIND_TURN; }
  assert.equal(met.guests.length, GUESTS.length, `${turns} turns`); assert.deepEqual(Game.load(g.save()).players.get("p").martial.guests, met.guests);
});
