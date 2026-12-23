// Is any one art or 絕招 far better than the rest? Every art of the hands, the same 經驗 and level, against the same foes at an even fight, without and with its 絕招.
// node tools/arts.mjs [fights a foe] [foes]
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { gapOf } from "../dist/shared/rules/party.js";
const N = Number(process.argv[2] ?? 30), foes = (process.argv[3] ?? "xiangma,huaxiong,caifu").split(",");
const cap = (e) => { let l = 0; while (Math.floor(((l + 1) ** 3) / 10) <= e) l++; return l; };
const g = new Game("arts", 53); g.addPlayer("p", "p");
g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 3, total: true }, 0);
const p = g.players.get("p"), base = structuredClone(p.martial), act = (a) => g.apply({ player: "p", ...a }, 0);
C.items.add({ id: "test-arm", name: "試", places: null, weapon: { kind: "sword", damage: 24 } });
const arts = C.skills.filter((s) => !s.basic?.includes("dodge") && !!s.moves?.length && !!s.basic);
function ready(art, e) {
  const m = p.martial; for (const k in m) delete m[k]; Object.assign(m, structuredClone(base)); m.exp = e;
  const L = cap(e), basic = art.weapon ?? "unarmed", b = Math.floor(Math.sqrt(e));
  for (const k of [basic, "dodge", "parry", "force", art.id, "beixiaxinfa"]) m.skills[k] = { lv: L, pts: 0 };
  m.enabled = { [basic]: art.id, parry: art.id, force: "beixiaxinfa" };
  for (const [k, x] of [["qi", b], ["jing", b >> 1], ["shen", b >> 1]]) m[k].max = m[k].eff = m[k].cur = 110 + x;
  m.grown = b; m.maxNeili = m.neili = L * 8;
  p.inventory = {}; if (art.weapon) { C.items.get("test-arm").weapon.kind = art.weapon; p.inventory["test-arm"] = 1; m.wield = "test-arm"; }
}
const even = (art, foe) => { delete g.npcs.get(foe).dead; g.npcs.get(foe).m = g.martialOf(C.npcs.get(foe)); let lo = 300, hi = 3e6; for (let i = 0; i < 16; i++) { const e = Math.sqrt(lo * hi); ready(art, e); if (gapOf(g.fighter("p"), g.fighter(foe)) > 1) lo = e; else hi = e; } return hi; };
function fight(art, foe, e, special) {
  const s = g.npcs.get(foe), def = C.npcs.get(foe); delete s.dead; s.m = g.martialOf(def); delete s.cool; p.gone = false; p.x = s.x; p.y = s.y; ready(art, e);
  g.apply({ type: "kill", player: "p", target: def.name }, 0);
  const m = p.martial; let used = 0;
  for (let t = 0; t < 300 && !s.dead && !m.faint && m.fight; t++) { if (special && !m.pfCool && art.performs?.length && act({ type: "perform", name: art.performs[0].name }).ok) used++; act({ type: "tick" }); }
  return [s.dead ? 1 : 0, used];
}
const rows = [];
for (const art of arts) {
  let a = 0, b = 0, u = 0, k = 0;
  for (const f of foes) { const e = even(art, f); for (let i = 0; i < N; i++) { a += fight(art, f, e, false)[0]; const r = fight(art, f, e, true); b += r[0]; u += r[1]; k++; } }
  const q = art.performs?.[0]; rows.push([b / k, `${art.name.padEnd(7, "　")} ${art.weapon ?? "fist"}\t${Math.round(a / k * 100)}%\t${Math.round(b / k * 100)}%\t${(u / k).toFixed(1)} times\t${q ? `${q.name} 內力${q.neili} ×${q.hits ?? 1} hit${q.hit ?? 0} dmg${q.dmg ?? 0} stun${q.stun ?? 0}` : "-"}`]);
}
console.log("art\twithout\twith 絕招"); for (const [, r] of rows.sort((x, y) => y[0] - x[0])) console.log(r);
