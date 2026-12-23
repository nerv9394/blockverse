// When can an errand to kill really be done? For each, the 經驗 at which a well-trained player (a middle weapon, his 絕招 used, 招架/閃避/搶攻 answered half the time)
// wins 2 in 5 through the real rules, beside the 經驗 at which it is offered. node tools/ready.mjs [from] [to] (the foe's 經驗)
import { C } from "../dist/shared/content.js";
import { Game } from "../dist/shared/game.js";
import { answerOf, performsOf } from "../dist/shared/rules/body.js";
const [from, to] = [Number(process.argv[2] ?? 30000), Number(process.argv[3] ?? 1e9)];
const cap = (e) => { let l = 0; while (Math.floor(((l + 1) ** 3) / 10) <= e) l++; return l; };
const g = new Game("ready", 53); g.addPlayer("p", "p");
g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 3, total: true }, 0);
const p = g.players.get("p"), base = structuredClone(p.martial), act = (a) => g.apply({ player: "p", ...a }, 0);
function ready(e) {
  const m = p.martial; for (const k in m) delete m[k]; Object.assign(m, structuredClone(base)); m.exp = e;
  const L = Math.floor(cap(e) * 0.95), b = Math.floor(Math.sqrt(e));
  for (const k of ["blade", "dodge", "parry", "force", "qibaodao", "beixiaxinfa"]) m.skills[k] = { lv: L, pts: 0 };
  m.enabled = { blade: "qibaodao", parry: "qibaodao", force: "beixiaxinfa" };
  for (const [k, x] of [["qi", b], ["jing", b >> 1], ["shen", b >> 1]]) m[k].max = m[k].eff = m[k].cur = 110 + x;
  m.grown = b; m.maxNeili = m.neili = L * 8; m.jiali = Math.floor(L / 4);
  p.inventory = { jietou: 1, tiejia: 1, tiekui: 1, pixue: 1, jinchuang: 5 }; m.wield = "jietou"; m.wear = "tiejia"; m.worn = { head: "tiekui", feet: "pixue" };
}
let seed = 5; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
function won(id, e) {
  const s = g.npcs.get(id), def = C.npcs.get(id); if (!s) return 0;
  delete s.dead; s.m = g.martialOf(def); delete s.cool; p.gone = false; p.x = s.x; p.y = s.y; ready(e); g.time += 7;
  if (def.night !== undefined) { for (let i = 0; i < 400 && !g.fighter(id); i++) g.time += 40; }
  act({ type: "kill", target: def.name }); const m = p.martial; if (!m.fight) return -1;
  for (let t = 0; t < 300 && !s.dead && !m.faint && m.fight; t++) {
    if (s.m?.windup && !m.answer && rnd() < 0.5) act({ type: "answer", how: answerOf(C.skills.get(s.m.windup.skill).performs[s.m.windup.i]) });
    if (!m.pfCool) act({ type: "perform", name: performsOf(m)[0].p.name });
    act({ type: "tick" });
  }
  return s.dead ? 1 : 0;
}
const rate = (id, e, n = 12) => { let w = 0; for (let i = 0; i < n; i++) { const r = won(id, e); if (r < 0) return -1; w += r; } return w / n; };
const memo = new Map();
export function readyAt(id) {
  if (memo.has(id)) return memo.get(id);
  let e = 1000, r = 0; for (; e < 2e7; e *= 1.25) { r = rate(id, e); if (r < 0) break; if (r >= 0.4) break; }
  memo.set(id, r < 0 ? NaN : Math.round(e)); return memo.get(id);
}
const rows = [];
for (const q of C.quests.list()) {
  if (!("kill" in q.goal)) continue; const n = C.npcs.get(q.goal.kill.npc); if ((n.exp ?? 0) < from || (n.exp ?? 0) > to) continue;
  rows.push([readyAt(n.id), q.minExp ?? 0, q.id, q.name, n.name, n.exp, q.reward.exp ?? 0, q.repeat ? "R" : "", q.against ? "two-sided" : ""]);
}
for (const r of rows.sort((a, b) => a[0] - b[0])) console.log((r[1] < r[0] * 0.5 ? "early " : r[1] > r[0] * 1.6 ? "late  " : "      ") + r.join(" "));
