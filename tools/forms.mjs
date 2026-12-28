// 剛 快 巧 (shared/forms.ts): does reading the other pay, and does no one way win by itself? The same even fight, fought in different ways, through the real rules.
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { movesOf } from "../dist/shared/combat.js";
import { BEATS, counterOf, habitOf, waysOf } from "../dist/shared/forms.js";
import { answerOf, performsOf } from "../dist/shared/rules/body.js";
import { gapOf } from "../dist/shared/rules/party.js";
const N = Number(process.argv[2] ?? 60), foes = (process.argv[3] ?? "xiqu,xiangma,huaxiong,caifu").split(",");
const cap = (e) => { let l = 0; while (Math.floor(((l + 1) ** 3) / 10) <= e) l++; return l; };
const WAYS = { 隨意: () => null, 只用剛: () => "gang", 只用快: () => "kuai", 只用巧: () => "qiao", 看著打: (n) => (n.m?.lean ? counterOf(n.m.lean.f) : null), 被剋: (n) => (n.m?.lean ? BEATS[n.m.lean.f] : null),
  // an art that lacks the very way that beats what he is used to: where it is wanted he goes the same way as the other
  缺剋招: (n) => { if (!n.m?.lean) return null; const c = counterOf(n.m.lean.f), h = habitOf(n.id, waysOf(movesOf({ m: n.m, weapon: C.items.get(n.m.wield ?? "")?.weapon }))); return c === counterOf(h) ? n.m.lean.f : c; } };
function fight(foe, way, seed, special, answers) {
  const g = new Game("forms", 53); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: seed, total: true }, 0);
  const p = g.players.get("p"), m = p.martial, s = g.npcs.get(foe), act = (a) => g.apply({ player: "p", ...a }, 0);
  const set = (e) => { m.exp = e; const L = cap(e); for (const k of ["blade", "dodge", "parry", "force", "qibaodao", "beixiaxinfa"]) m.skills[k] = { lv: L, pts: 0 }; m.enabled = { blade: "qibaodao", parry: "qibaodao", force: "beixiaxinfa" };
    const b = Math.floor(Math.sqrt(e)); for (const [k, x] of [["qi", b], ["jing", b >> 1], ["shen", b >> 1]]) { m[k].max = m[k].eff = m[k].cur = 110 + x; } m.grown = b; m.maxNeili = m.neili = L * 8; };
  p.inventory.yanlingdao = 1; m.wield = "yanlingdao"; g.time = seed * 131; p.x = s.x; p.y = s.y; act({ type: "tick" }); p.x = s.x; p.y = s.y;
  // the 經驗 at which it is even
  let lo = 300, hi = 3e6; for (let i = 0; i < 18; i++) { const e = Math.sqrt(lo * hi); set(e); if (gapOf(g.fighter("p"), g.fighter(foe)) > 1) lo = e; else hi = e; }
  set(hi); act({ type: "kill", target: C.npcs.get(foe).name });
  for (let t = 0; t < 400 && !s.dead && !m.faint && m.fight; t++) {
    const w = way(s); if (w !== (m.stance ?? null)) act({ type: "stance", form: w });
    if (answers && s.m?.windup && !m.answer) act({ type: "answer", how: answerOf(C.skills.get(s.m.windup.skill).performs[s.m.windup.i]) });
    if (special && !m.pfCool) { const pf = performsOf(m)[0]; if (pf) act({ type: "perform", name: pf.p.name }); }
    act({ type: "tick" });
  }
  return s.dead ? 1 : 0;
}
for (const f of foes) console.log(`${C.npcs.get(f).name} (${C.npcs.get(f).exp})`, Object.entries(WAYS).map(([k, w]) => { let n = 0; for (let i = 0; i < N; i++) n += fight(f, w, i); return `${k} ${Math.round(n / N * 100)}%`; }).join("  "),
  (() => { let a = 0, b = 0, c = 0; for (let i = 0; i < N; i++) { a += fight(f, WAYS.隨意, i, true); b += fight(f, WAYS.看著打, i, true); c += fight(f, WAYS.看著打, i, true, true); } return ` | 絕招 ${Math.round(a / N * 100)}%  絕招＋看著打 ${Math.round(b / N * 100)}%  再加應招 ${Math.round(c / N * 100)}%`; })());
