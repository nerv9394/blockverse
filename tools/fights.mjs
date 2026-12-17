// Fight balance, fast: a player built "by the book" at several experience tiers against every NPC with a reward,
// struck blow for blow with the game's own `strike` (no 運氣 or 絕招 on either side).
import { npcMartial, npcAttrs } from "../dist/shared/game.js";
import { strike } from "../dist/shared/combat.js";
import { C } from "../dist/shared/content.js";
import { effLevel, neiliCap, newMartial, growPools } from "../dist/shared/martial.js";

const capLv = (e) => { let l = 0; while (Math.floor(((l + 1) ** 3) / 10) <= e) l++; return l; };
const TIERS = (process.argv[2] ?? "0,300,1000,3000,8000,20000,50000,150000,300000").split(",").map(Number);
const KIND = process.argv[3] ?? "fist"; // fist | sword
const ATTRS = { str: 18, int: 15, wis: 15, dex: 17, con: 18, spi: 15, cor: 16, cps: 15 };
let seed = 12345;
const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

export function player(E, kind = KIND) {
  const m = newMartial(ATTRS);
  m.exp = E;
  const L = capLv(E);
  const sp = kind === "sword" ? { sword: "nanxiajian", parry: "nanxiajian", dodge: "yanzifei", force: "beixiaxinfa" }
    : { unarmed: "jingangzhang", parry: "jingangzhang", dodge: "yanzifei", force: "beixiaxinfa" };
  for (const b of ["unarmed", "dodge", "parry", "force", "sword"]) m.skills[b] = { lv: L, pts: 0 };
  for (const [b, s] of Object.entries(sp)) { m.skills[s] = { lv: L, pts: 0 }; m.enabled[b] = s; }
  growPools(m);
  m.maxNeili = m.neili = neiliCap(effLevel(m, "force"));
  m.jiali = Math.floor(effLevel(m, "force") / 4);
  const weapon = kind === "sword" ? { name: "鐵劍", kind: "sword", damage: C.items.get("tiejian")?.weapon?.damage ?? 10 } : undefined;
  return { id: "p", name: "我", x: 0, y: 0, m, attrs: ATTRS, armor: 0, weapon, player: true };
}
export function npc(def) {
  return { id: def.id, name: def.name, x: 0, y: 0, m: npcMartial(def), attrs: npcAttrs(def), armor: 0, weapon: def.weapon, moves: def.moves, defend: def.defend, player: false };
}
export function bout(E, def, kind) {
  const a = player(E, kind), d = npc(def);
  for (let r = 1; r <= 300; r++) {
    strike(a, d, rand);
    if (d.m.qi.cur <= 0) return { win: true, r, left: a.m.qi.cur / a.m.qi.max };
    strike(d, a, rand);
    if (a.m.qi.cur <= 0) return { win: false, r };
  }
  return { win: false, r: 300, draw: true };
}

if (process.argv[1]?.endsWith("fights.mjs")) {
  const targets = C.npcs.list().filter((n) => n.reward).sort((a, b) => (a.exp ?? 0) - (b.exp ?? 0));
  console.log(["name", "exp", "qi", "rexp", "money", ...TIERS.map((e) => "E" + e)].join("\t"));
  for (const n of targets) {
    const cells = TIERS.map((E) => {
      let w = 0, rs = 0; const N = 40;
      for (let i = 0; i < N; i++) { const o = bout(E, n); if (o.win) w++; rs += o.r; }
      return `${Math.round((w / N) * 100)}%/${Math.round(rs / N)}`;
    });
    console.log([n.name, n.exp ?? 0, npcMartial(n).qi.max, n.reward.exp, n.reward.money ?? 0, ...cells].join("\t"));
  }
  console.log("player qi at any tier:", player(0).m.qi.max);
}
