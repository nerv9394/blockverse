// The 混戰台: how often a well-trained player ends first, second… of three, four and five, by 經驗 and by how he plays, and how long it lasts.   node tools/melee.mjs [bouts]
import { C } from "../dist/shared/content.js"; import { Game } from "../dist/shared/game.js"; import { growPools, effLevel, neiliCap } from "../dist/shared/martial.js"; import { inRing } from "../dist/shared/rules/melee.js"; import { answerOf, performsOf } from "../dist/shared/rules/body.js";
const N = Number(process.argv[2] ?? 40), cap = (e) => { let l = 0; while (Math.floor(((l + 1) ** 3) / 10) <= e) l++; return l; };
const g = new Game("melee"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0); const p = g.players.get("p"), base = structuredClone(p.martial), act = (a) => g.apply({ player: "p", ...a }, 0);
function hero(e) { const m = p.martial; for (const k in m) delete m[k]; Object.assign(m, structuredClone(base)); m.exp = e; const L = Math.floor(cap(e) * 0.95); for (const k of ["blade", "dodge", "parry", "force", "qibaodao", "beixiaxinfa"]) m.skills[k] = { lv: L, pts: 0 }; m.enabled = { blade: "qibaodao", parry: "qibaodao", force: "beixiaxinfa" }; growPools(m); for (const k of ["qi", "jing", "shen"]) m[k].cur = m[k].eff = m[k].max; m.maxNeili = m.neili = neiliCap(effLevel(m, "force")); p.inventory = { gangdao: 1 }; m.wield = "gangdao"; }
const at = g.npcs.get("luomeng"); p.x = at.x; p.y = at.y;
for (const e of [2_000, 20_000, 200_000, 2_000_000]) for (const size of [3, 5, 8]) for (const wise of [false, true]) {
  const places = Array(size).fill(0); let beats = 0;
  for (let i = 0; i < N; i++) { hero(e); const r = act({ type: "melee", op: "join", n: size }); if (!r.ok) { console.log(r.message); break; } let place = 0, t = 0;
    for (; t < 400 && p.martial.trial; t++) {
      if (wise) { const m = p.martial, foes = inRing(g, p).filter((x) => x !== "p").map((x) => g.fighter(x)).filter(Boolean).sort((a, b) => a.m.qi.cur / a.m.qi.max - b.m.qi.cur / b.m.qi.max); if (foes[0] && m.fight?.target !== foes[0].id) act({ type: "fight", target: foes[0].name }); const w = foes.find((f) => f.m.windup && f.m.fight?.target === "p"); if (w && !m.answer) act({ type: "answer", how: answerOf(C.skills.get(w.m.windup.skill).performs[w.m.windup.i]) }); if (!m.pfCool) act({ type: "perform", name: performsOf(m)[0].p.name }); }
      place = inRing(g, p).length; act({ type: "tick" }); }
    places[(p.martial.qi.cur && p.martial.melee?.won ? 1 : place) - 1]++; beats += t; }
  console.log(e, `of ${size}`, wise ? "clever" : "idle  ", places.map((x) => Math.round((x / N) * 100) + "%").join(" "), "beats", (beats / N).toFixed(0)); }
