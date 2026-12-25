// Are 險 and 絕 as hard as they say? Kill errands fought through the real rules on each of the terms (rules/dare.ts), by heroes of several strengths:
//   node tools/dares.mjs [rounds] [plain|usual|good] [gap of 險] [gap of 絕]     plain: only blows; good: every heartbeat he may answer a 絕招, turn 剛快巧 against the foe,
//   use his own 絕招 and 運氣; usual: the same with an eye on it four times in ten
// Wanted: 平 as the errand is; for the usual player 險 about a half and 絕 about a fifth; a good one does better, one who only looks on worse.
const N = Number(process.argv[2] ?? 12), KIND = process.argv[3] ?? "plain", GOOD = KIND !== "plain", EYE = KIND === "good" ? 1 : 0.4; // how often he does anything at all
const { Game } = await import("../dist/shared/game.js"), { C } = await import("../dist/shared/content.js"), { answerOf, performsOf } = await import("../dist/shared/rules/body.js");
const { dareable, bansOf, DARE_GAP } = await import("../dist/shared/rules/dare.js"), { growPools, effLevel, neiliCap } = await import("../dist/shared/martial.js"), { counterOf } = await import("../dist/shared/forms.js");
if (process.argv[4]) { DARE_GAP[1] = Number(process.argv[4]); DARE_GAP[2] = Number(process.argv[5]); }
const LEVELS = process.env.EXP ? process.env.EXP.split(",").map(Number) : [1000, 5000, 20000, 60000, 150000, 400000, 1e6];
const g = new Game("fangcun", 53); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
const p = g.players.get("p"), base = structuredClone(p.martial), cap = (e) => { let l = 0; while (Math.floor(((l + 1) ** 3) / 10) <= e) l++; return l; };
const KITS = [{ w: "tiejian", b: "sword", s: "nanxiajian" }, { b: "unarmed", s: "jingangzhang" }];
let roll = 7; const R = () => (roll = (roll * 48271) % 2147483647) / 2147483647;
function hero(e, kit) {
  const m = p.martial; for (const k in m) delete m[k]; Object.assign(m, structuredClone(base)); m.exp = e; p.inventory = {};
  const L = Math.floor(cap(e) * 0.95); for (const k of [kit.b, "dodge", "parry", "force", kit.s, "yanzifei", "beixiaxinfa"]) m.skills[k] = { lv: L, pts: 0 };
  m.enabled = { [kit.b]: kit.s, parry: kit.s, dodge: "yanzifei", force: "beixiaxinfa" }; growPools(m); for (const k of ["qi", "jing", "shen"]) m[k].cur = m[k].eff = m[k].max;
  m.maxNeili = m.neili = neiliCap(effLevel(m, "force")); m.jiali = Math.floor(effLevel(m, "force") / 4);
  if (kit.w) { p.inventory[kit.w] = 1; m.wield = kit.w; }
}
const sums = {};
for (const E of LEVELS) for (const n of [0, 1, 2]) {
  const qs = C.quests.filter((q) => dareable(q) && g.npcs.has(q.goal.kill.npc) && (q.minExp ?? 0) <= E && (C.npcs.get(q.goal.kill.npc).exp ?? 0) >= E / 30 && (C.npcs.get(q.goal.kill.npc).exp ?? 0) <= E * 1.5); let win = 0, all = 0, len = 0; const by = {};
  for (const q of qs) for (let i = 0; i < N; i++) {
    hero(E, KITS[i % 2]); const m = p.martial, s = g.npcs.get(q.goal.kill.npc); delete s.dead; delete s.m; delete s.dare; const h = g.homeOf(C.npcs.get(s.id)); s.x = h.x; s.y = h.y; p.x = s.x; p.y = s.y;
    for (const o of g.npcs.values()) if (o !== s && o.x === s.x && o.y === s.y && C.npcs.get(o.id).aggressive) o.dead = 9999;
    s.m = g.martialOf(C.npcs.get(s.id)); m.quests = { list: [{ id: q.id, progress: q.goal.kill.count - 1, ...(n ? { dare: n } : {}) }], done: {} };
    // (the night's folk and those not yet come are fought by day all the same)
    s.m.fight = { target: "p", kill: true }; m.fight = { target: s.id, kill: true }; const art = !bansOf(q, n).includes("art"); let t = 0;
    for (; t < 400 && !s.dead && m.fight && !m.faint; t++) {
      if (GOOD && R() < EYE) {
        const f = g.fighter(s.id); if (f?.m.windup && !m.answer && R() < 0.5) { const pf = C.skills.get(f.m.windup.skill)?.performs?.[f.m.windup.i]; if (pf) g.apply({ type: "answer", player: "p", how: answerOf(pf) }, 0); }
        if (f?.m.lean && R() < 0.5) g.apply({ type: "stance", player: "p", form: counterOf(f.m.lean.f) }, 0);
        if (art && !m.pfCool && R() < 0.4) { const x = performsOf(m)[0]; if (x) g.apply({ type: "perform", player: "p", name: x.p.name }, 0); } else if (m.qi.cur < m.qi.max * 0.5) g.apply({ type: "exert", player: "p" }, 0);
      }
      g.apply({ type: "tick", player: "p" }, 0);
    }
    const w = !!s.dead; all++; len += t; if (w) win++; (by[q.name] ??= [0, 0])[1]++; if (w) by[q.name][0]++;
    delete m.faint; delete m.fight; delete s.dare; for (const o of g.npcs.values()) if (o.dead === 9999 || o.dead) delete o.dead;
  }
  console.log(String(E).padEnd(9), "平險絕"[n], `${qs.length} errands`, `${Math.round(win / all * 100)}%`, `rounds ${Math.round(len / all)}`, n ? Object.entries(by).map(([k, v]) => `${k.replace("懸賞・", "")} ${Math.round(v[0] / v[1] * 100)}`).join(" ") : "");
}
