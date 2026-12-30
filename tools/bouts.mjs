// How hard are the bouts of the tales (`TaleChoice.fight`)? Each fought by heroes of the errand's own 經驗, of half as much again and of twice as much, who use their 絕招 and answer now and then:
//   node tools/bouts.mjs [quest prefix] [rounds]        Wanted: about a third to a half at the errand's own 經驗, clearly better at twice as much.
const { ALL_LIVES } = await import(new URL("../dist/shared/data/lives.js", import.meta.url).href);
const PRE = process.argv[2] ?? "", N = Number(process.argv[3] ?? 30), EYE = 0.4;
const { Game } = await import("../dist/shared/game.js"), { C } = await import("../dist/shared/content.js"), { answerOf, performsOf } = await import("../dist/shared/rules/body.js");
const { growPools, effLevel, neiliCap } = await import("../dist/shared/martial.js"), { counterOf } = await import("../dist/shared/rules/forms.js").catch(() => ({})), { clockAt } = await import("../dist/shared/time.js");
const cap = (e) => { let l = 0; while (Math.floor(((l + 1) ** 3) / 10) <= e) l++; return l; };
let roll = 7; const R = () => (roll = (roll * 48271) % 2147483647) / 2147483647;
const g = new Game("fangcun"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
const p = g.players.get("p"), base = structuredClone(p.martial);
function hero(e, kit) {
  const m = p.martial; for (const k in m) delete m[k]; Object.assign(m, structuredClone(base)); m.exp = e; p.inventory = {};
  const L = Math.floor(cap(e) * 0.95); for (const k of [kit.b, "dodge", "parry", "force", kit.s, "yanzifei", "beixiaxinfa"]) m.skills[k] = { lv: L, pts: 0 };
  m.enabled = { [kit.b]: kit.s, parry: kit.s, dodge: "yanzifei", force: "beixiaxinfa" }; growPools(m); for (const k of ["qi", "jing", "shen"]) m[k].cur = m[k].eff = m[k].max;
  m.maxNeili = m.neili = neiliCap(effLevel(m, "force")); m.jiali = Math.floor(effLevel(m, "force") / 4);
  if (kit.w) { p.inventory[kit.w] = 1; m.wield = kit.w; }
}
for (const q of C.quests.filter((x) => "tale" in x.goal && x.id.startsWith(PRE))) q.goal.tale.stages.forEach((st, stage) => st.choices.forEach((c, n) => {
  if (!c.fight) return;
  const at = st.walk !== undefined ? { x: 0, y: 14 } : g.world.places.findRoom(c.room ?? st.room) ?? g.homeOf(C.npcs.get(c.fight)), out = [];
  if (!at) { console.log(q.id, "no such room in this world"); return; }
  for (const k of [1, 1.5, 2]) {
    let win = 0, len = 0;
    for (let i = 0; i < N; i++) {
      hero((q.minExp ?? 1000) * k, c.bare || i % 2 ? { b: "unarmed", s: "jingangzhang" } : { w: "tiejian", b: "sword", s: "nanxiajian" });
      const m = p.martial; p.x = at.x; p.y = at.y; while (!!st.night !== !!clockAt(g.time).night && st.night) g.time++;
      m.quests = { list: [{ id: q.id, progress: 0, stage, walked: 999, clues: st.choices.map((x, j) => (x.clue ? j : -1)).filter((x) => x >= 0) }], done: {} };
      if (c.last) { m.wu = "x"; m.lives = ALL_LIVES.slice(0, Number(process.env.LIVES ?? 41)).map(([k, i]) => `${k}/${i}`); }
      const r = g.apply({ type: "choose", player: "p", id: q.id, n }, 0); if (!m.trial) { console.log(q.id, r.message); return; }
      const foe = m.trial.npc; let t = 0;
      for (; t < 600 && m.trial; t++) {
        if (m.trial.hush !== undefined) g.apply({ type: "last", player: "p", op: "on" }, 0);
        if (R() < EYE) {
          const f = g.fighter(foe); if (f?.m.windup && !m.answer) { const pf = C.skills.get(f.m.windup.skill)?.performs?.[f.m.windup.i]; if (pf) g.apply({ type: "answer", player: "p", how: answerOf(pf) }, 0); }
          if (!m.pfCool && R() < 0.4) { const x = performsOf(m)[0]; if (x) g.apply({ type: "perform", player: "p", name: x.p.name }, 0); } else if (m.qi.cur < m.qi.max * 0.6) g.apply({ type: "exert", player: "p", what: "heal" }, 0);
        }
        g.apply({ type: "tick", player: "p" }, 0);
      }
      len += t; if (c.last && m.quests?.done[q.id]) win++; const a = m.quests?.list?.find((x) => x.id === q.id); if (a && (a.progress || (a.stage ?? 0) !== stage)) win++;
      delete m.faint; delete m.fight; delete m.trial;
    }
    out.push(`×${k}: ${Math.round(win / N * 100)}% (${Math.round(len / N)})`);
  }
  console.log(q.id, C.npcs.get(c.fight).name, C.npcs.get(c.fight).exp, "from", q.minExp, c.bare ? "bare" : "", out.join("  "));
}));
