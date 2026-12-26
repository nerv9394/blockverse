// How far does one get on the 夜路 (rules/nightroad.ts)? Walked through the real rules by heroes of several strengths: node tools/nightroad.mjs [walks] [plain|usual|good]
// `usual` looks up four times in ten: 絕招, an answer, 剛快巧, 運氣; `good` always. Wanted: the usual player about 5 to 7 miles, a good one 10 or more, one who only looks on 3 or 4; alike at all strengths.
const N = Number(process.argv[2] ?? 10), KIND = process.argv[3] ?? "usual", EYE = KIND === "good" ? 1 : KIND === "usual" ? 0.4 : 0;
const { Game } = await import("../dist/shared/game.js"), { C } = await import("../dist/shared/content.js"), { answerOf, performsOf } = await import("../dist/shared/rules/body.js");
const { growPools, effLevel, neiliCap } = await import("../dist/shared/martial.js"), { counterOf } = await import("../dist/shared/forms.js");
const cap = (e) => { let l = 0; while (Math.floor(((l + 1) ** 3) / 10) <= e) l++; return l; };
if (process.env.TUNE) { const { TUNE } = await import("../dist/shared/rules/nightroad.js"); const [a, b, c] = process.env.TUNE.split(",").map(Number); Object.assign(TUNE, { breath: a, gap: b, grow: c }); }
let roll = 7; const R = () => (roll = (roll * 48271) % 2147483647) / 2147483647;
const g = new Game("fangcun"); g.addPlayer("p", "p"); g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
const p = g.players.get("p"), base = structuredClone(p.martial), home = g.npcs.get("tideng"), GOODS = ["dao", "jiu", "shi", "you", "er", "ao", "wan", "xie", "fu", "deng", "qian"];
for (const E of (process.env.EXP ?? "2000,10000,60000,300000,2000000").split(",").map(Number)) {
  const far = [], took = {}; let beats = 0, exp = 0;
  for (let i = 0; i < N; i++) {
    const m = p.martial, kit = i % 2 ? { b: "unarmed", s: "jingangzhang" } : { w: "tiejian", b: "sword", s: "nanxiajian" }; for (const k in m) delete m[k]; Object.assign(m, structuredClone(base)); m.exp = E; p.inventory = {};
    const L = Math.floor(cap(E) * 0.9); for (const k of [kit.b, "dodge", "parry", "force", kit.s, "yanzifei", "beixiaxinfa"]) m.skills[k] = { lv: L, pts: 0 };
    m.enabled = { [kit.b]: kit.s, parry: kit.s, dodge: "yanzifei", force: "beixiaxinfa" }; growPools(m); for (const k of ["qi", "jing", "shen"]) m[k].cur = m[k].eff = m[k].max;
    m.maxNeili = m.neili = neiliCap(effLevel(m, "force")); m.jiali = Math.floor(effLevel(m, "force") / 4); if (kit.w) { p.inventory[kit.w] = 1; m.wield = kit.w; }
    g.time += 300; p.x = home.x; p.y = home.y; const was = m.exp, r = g.apply({ type: "night", player: "p", op: "start" }, 0); if (!r.ok) throw new Error(r.message);
    let n = 0;
    for (let t = 0; t < 4000 && m.night; t++) {
      if (m.night.offer) { n = m.night.n; const id = KIND === "good" ? GOODS.find((x) => m.night.offer.includes(x) && (x !== "you" || m.neili < m.maxNeili * 0.6)) ?? m.night.offer[0] : m.night.offer[Math.floor(R() * m.night.offer.length)]; took[id] = (took[id] ?? 0) + 1; g.apply({ type: "night", player: "p", op: "take", id }, 0); continue; }
      if (R() < EYE && m.fight) {
        const f = g.fighter(m.fight.target);
        if (f?.m.windup && !m.answer && R() < 0.5) { const pf = C.skills.get(f.m.windup.skill)?.performs?.[f.m.windup.i]; if (pf) g.apply({ type: "answer", player: "p", how: answerOf(pf) }, 0); }
        if (f?.m.lean && R() < 0.5) g.apply({ type: "stance", player: "p", form: counterOf(f.m.lean.f) }, 0);
        if (!m.pfCool && R() < 0.4) { const x = performsOf(m)[0]; if (x) g.apply({ type: "perform", player: "p", name: x.p.name }, 0); } else if (m.qi.cur < m.qi.max * 0.6) g.apply({ type: "exert", player: "p" }, 0);
      }
      g.apply({ type: "tick", player: "p" }, 0); beats++;
    }
    far.push(n); exp += m.exp - was; delete m.fight; delete m.faint;
  }
  far.sort((a, b) => a - b); console.log(String(E).padEnd(9), `median ${far[far.length >> 1]}  best ${far.at(-1)}  worst ${far[0]}  beats a walk ${Math.round(beats / N)}  經驗 a walk (half kept) ${Math.round(exp / N)}`);
}
