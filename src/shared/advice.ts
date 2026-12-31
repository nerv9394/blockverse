// 軍師 (owner 2026-12-23: 「ai 輔助功能 現在完全無用，please improve」). The old helper was Chrome's built-in model, which phones do not have, and it
// could only turn a line into a command. This one needs no model and no network: it reads the question (Mandarin, Cantonese or English),
// looks at the character's own numbers and the world as it stands, and answers with something to press.
// It is a counsellor, not an oracle: errands are told only as the quest log tells them; people of places one has not been to are
// placed by town only; hidden goods, secret arts and riddle words are never mentioned.
import { nextRoads } from "./rules/roads.js";
import { growsWhere } from "./rules/forage.js";
import { isPupil, mainArts, placesFor, placesTaken, refusal, takesPupils, teachersOf } from "./rules/school.js";
import { LAND } from "./data/land.js";
import { C } from "./content.js";
import { potCap, type Fighter } from "./combat.js";
import type { Game, Player } from "./game.js";
import { t as tr } from "./i18n.js";
import { canRaise, effLevel, formatMoney, neiliCap, RANKS, rankOf, skillLevel, type Martial } from "./martial.js";
import type { NpcDef } from "./npcs.js";
import { actives, closerOf } from "./quests.js";
import { estimate, gapOf } from "./rules/party.js";
import { sized } from "./rules/dare.js";
import { fitLevel, levelAt } from "./rules/level.js";
import { rumours } from "./rules/rumour.js";
import { coordsOf } from "./rules/atlas.js";
import { slotOf } from "./rules/gear.js";
import { basicSkills, skillName } from "./skills.js";
import { ADVICE, type AdviceRec } from "./data/advice.js";
import { HELP_TOPICS } from "./data/help.js";

export interface Spot { x: number; y: number; name: string }
/** Something to press under the answer: a command, a walk, or another question. */
export interface AdviceAct { label: string; line?: string; go?: Spot; ask?: string }
export interface Advice { text: string; acts: AdviceAct[] }
/** What only the client knows: where one has been, and how to say where a cell is. */
export interface AdviceCtx { seen(place: string): boolean; where(x: number, y: number): string }

/** Does this line ask something (rather than order something done)? */
export function isQuestion(raw: string): boolean {
  const s = raw.trim().toLowerCase();
  if (/[?？]$/.test(s) && [...s].length > 2) return true;
  if (/^(?:how|where|what|why|who|which|when|can i|should i|do i|is there|am i)\b/.test(s)) return true;
  return /怎麼|怎樣|怎么|如何|為什麼|為何|為甚麼|哪裡|哪里|哪兒|哪個|什麼|甚麼|誰教|誰賣|是誰|嗎$|呢$|在哪$|多少錢|點樣|點解|點算|點做|點用|點去|點行|點玩|點升|點練|點學|點打|點賺|點先|點變|邊度|邊個|邊到|喺邊|做乜|做咩|有咩|有乜|乜嘢|咩嘢|幾多|幾錢|係咪|得唔得|打唔打得|唔識|唔到$|我應該|應唔應該/.test(s);
}

const levelCap = (exp: number) => { let lv = 0; while (canRaise(lv + 1, exp)) lv++; return lv; };
const placeOf = (g: Game, x: number, y: number) => g.world.placeAt(x, y);
const far = (p: Player, g: Game, x: number, y: number) => { const a = g.world.places.outside(p.x, p.y), b = g.world.places.outside(x, y); return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); };

/** The one of `list` whose name stands in the line, the longest name first. */
function named<T>(s: string, list: readonly T[], names: (r: T) => (string | undefined)[]): { r: T; n: string } | undefined {
  let best: { r: T; n: string } | undefined;
  for (const r of list) for (const n0 of names(r)) {
    const n = n0?.toLowerCase();
    if (!n || [...n].length < 2 || (best && n.length <= best.n.length)) continue;
    if (/^[\x00-\x7f]+$/.test(n) ? (n.length > 2 && new RegExp(`(^|[^a-z])${n.replace(/[^a-z0-9 ]/g, ".")}([^a-z]|$)`).test(s)) : s.includes(n)) best = { r, n };
  }
  return best;
}
const people = (s: string) => named(s, C.npcs.filter((n) => !n.tale && !n.arena && !n.den), (n) => [n.name, n.title ? `${n.title}${n.name}` : undefined, n.name.includes(" the ") ? n.name.split(" the ").pop() : undefined, ...n.ids]);
const things = (s: string) => named(s, C.items.filter((i) => !i.id.includes("~")), (i) => [i.name]);
const arts = (s: string) => named(s, C.skills.list(), (k) => [k.name, k.id, ...(k.aliases ?? [])]);

/** Where someone is: exactly in a place one has been to, else only the town. */
function whereIs(g: Game, p: Player, n: NpcDef, ctx: AdviceCtx): { text: string; go?: Spot; d: number; known: boolean } | undefined {
  const all = [...g.npcs.values()].filter((s) => s.id === n.id || (n.beast && C.npcs.get(s.id)?.countsAs === n.id)).sort((a, b) => far(p, g, a.x, a.y) - far(p, g, b.x, b.y));
  const s = all.find((x) => !x.dead) ?? all[0];
  if (!s) return undefined;
  const at = placeOf(g, s.x, s.y), d = far(p, g, s.x, s.y), town = at?.text?.name;
  const known = !at?.place || ctx.seen(at.place);
  const when = s.dead ? tr("不過他剛被人打倒，過一陣才會再出現。") : n.night === true ? tr("他夜裡才出來。") : n.night === false ? tr("他只有白天在。") : "";
  if (known) return { text: tr("{0}在{1}，{2}。", n.name, town ? tr(town) : tr("野外"), ctx.where(s.x, s.y)) + when, d, known, ...(s.dead ? {} : { go: { x: s.x, y: s.y, name: n.name } }) };
  return { text: tr("聽說{0}在{1}一帶，{2}。那地方你還沒去過，到了再打聽。", n.name, tr(at!.place!), ctx.where(s.x, s.y)) + when, d, known };
}
const walk = (go?: Spot): AdviceAct[] => (go ? [{ label: tr("帶路→{0}", go.name), go }] : []);

/** People one could learn `skill` from beyond one's own level, in places one has been to. */
function teachers(g: Game, p: Player, skill: string, ctx: AdviceCtx): { n: NpcDef; open: boolean; about: boolean; lv: number; w: NonNullable<ReturnType<typeof whereIs>> }[] {
  const m = p.martial!, mine = m.skills[skill]?.lv ?? 0, basic = !C.skills.get(skill)?.basic;
  return C.npcs.filter((n) => (n.skills?.[skill] ?? 0) > mine && !n.tale).map((n) => ({ n, lv: n.skills![skill], open: isPupil(m, n.id) || (!!n.teachesAnyone && basic) || !!n.teaches?.includes(skill) }))
    .filter((x) => x.open || (takesPupils(x.n) && !refusal(g, p, x.n))).flatMap((x) => { const w = whereIs(g, p, x.n, ctx); return w?.known ? [{ ...x, w, about: !!g.fighter(x.n.id) }] : []; })
    .sort((a, b) => Number(b.about) - Number(a.about) || Number(isPupil(m, b.n.id)) - Number(isPupil(m, a.n.id)) || Number(b.open) - Number(a.open) || a.w.d - b.w.d);
}
/** Shops in the open that sell it, the nearest known one first. */
function sellers(g: Game, p: Player, item: string, ctx: AdviceCtx) {
  return C.npcs.filter((n) => !!n.sells?.includes(item)).flatMap((n) => { const w = whereIs(g, p, n, ctx); return w ? [{ n, w }] : []; })
    .sort((a, b) => Number(b.w.known) - Number(a.w.known) || a.w.d - b.w.d);
}
function teachText(g: Game, p: Player, skill: string, ctx: AdviceCtx): Advice {
  const m = p.martial!, name = skillName(skill), lv = m.skills[skill]?.lv ?? 0, cap = levelCap(m.exp), who = teachers(g, p, skill, ctx).slice(0, 2);
  const out: string[] = [], acts: AdviceAct[] = [];
  if (lv) out.push(lv >= cap ? tr("你的{0}是 {1} 級，以你現在的經驗已經到頂，要先長經驗。", name, lv) : tr("你的{0}是 {1} 級，以你現在的經驗可以練到 {2} 級。", name, lv, cap));
  for (const x of who) { out.push(x.open ? tr("{0}可以教你。", x.n.name) + x.w.text : tr("{0}懂這門功夫，不過要拜他為師。", x.n.name) + x.w.text); acts.push(...walk(x.w.go)); }
  const book = C.items.find((i) => i.book?.skill === skill && sellers(g, p, i.id, ctx).some((s) => s.w.known));
  if (book && lv < book.book!.max) { const s = sellers(g, p, book.id, ctx)[0]; out.push(tr("也可以讀《{0}》自學，{1}有賣。", book.name, s.n.name) + s.w.text); if (!who.length) acts.push(...walk(s.w.go)); }
  if (!who.length && !book) out.push(tr("你去過的地方，還沒聽說有誰能再教你{0}。多走走，多問問。", name));
  return { text: out.join("\n"), acts };
}

// ---------- reading one's own state ----------

interface Tip { text: string; acts: AdviceAct[] }
const attackBase = (g: Game, p: Player): string => {
  const w = p.martial!.wield && p.inventory[p.martial!.wield] ? C.items.get(p.martial!.wield)?.weapon?.kind : undefined;
  return (w && C.skills.find((s) => !s.basic && s.weapon === w)?.id) || C.skills.find((s) => !s.basic && !s.art && !s.weapon && !!s.moves?.length)?.id || "unarmed";
};
const forceOf = (m: Martial) => Math.max(effLevel(m, "force"), skillLevel(m, "force"));

function hurtTips(g: Game, p: Player, ctx: AdviceCtx, always = false): Tip[] {
  const m = p.martial!, out: Tip[] = [], bag = Object.keys(p.inventory).filter((i) => p.inventory[i] > 0).map((i) => C.items.get(i)).filter((i) => !!i?.food);
  const pct = (a: number, b: number) => Math.round((a / Math.max(1, b)) * 100);
  for (const id of Object.keys(m.conditions ?? {})) {
    const cure = C.items.filter((i) => i.food?.cure === id), have = cure.find((i) => p.inventory[i.id] > 0), name = C.conditions.get(id)?.name ?? id;
    if (!cure.length) continue;
    const s = have ? undefined : cure.flatMap((i) => sellers(g, p, i.id, ctx).map((x) => ({ ...x, i }))).filter((x) => x.w.known)[0];
    out.push(have ? { text: tr("你身上有「{0}」，吃{1}就能解。", name, have.name), acts: [{ label: tr("吃{0}", have.name), line: `eat ${have.name}` }] }
      : { text: tr("你身上有「{0}」，要用{1}來解。", name, cure[0].name) + (s ? tr("{0}有賣。", s.n.name) + s.w.text : ""), acts: walk(s?.w.go) });
  }
  if (m.qi.eff < m.qi.max * 0.8) {
    const med = bag.find((i) => i!.food!.heal);
    const s = med ? undefined : C.items.filter((i) => !!i.food?.heal).flatMap((i) => sellers(g, p, i.id, ctx).map((x) => ({ ...x, i }))).filter((x) => x.w.known).sort((a, b) => a.w.d - b.w.d)[0];
    out.push({ text: tr("你有傷在身，氣最多只能回到 {0}%，吃飯補不好，要用藥。", pct(m.qi.eff, m.qi.max)) + (med ? tr("你身上就有{0}。", med.name) : s ? tr("{0}有賣{1}（{2}）。", s.n.name, s.i.name, formatMoney(s.i.price ?? 0)) + s.w.text : ""),
      acts: med ? [{ label: tr("敷{0}", med.name), line: `eat ${med.name}` }] : walk(s?.w.go) });
  }
  if (m.qi.cur < m.qi.eff * 0.5) {
    const food = bag.find((i) => i!.food!.qi && !i!.food!.heal);
    const breath = m.neili >= 20 && forceOf(m) > 0;
    out.push({ text: tr("你的氣只剩 {0}%，先別動手。", pct(m.qi.cur, m.qi.max)) + (food ? tr("吃{0}可以補。", food.name) : breath ? tr("可以用內力運氣補回來。") : tr("歇一會就會自己回來。")),
      acts: [...(food ? [{ label: tr("吃{0}", food.name), line: `eat ${food.name}` }] : []), ...(breath ? [{ label: tr("運氣"), line: "exert" }] : [])] });
  }
  if (!out.length && always) out.push({ text: tr("你現在沒什麼傷。氣和精會自己慢慢回來；吃東西、運氣可以快一點；傷了要敷藥，中了毒要吃解藥。"), acts: [] });
  return out;
}
function neiliTip(g: Game, p: Player, ctx: AdviceCtx, always = false): Tip | undefined {
  const m = p.martial!, f = forceOf(m), cap = neiliCap(f, m), what = m.cultivator ? tr("真元") : tr("內力");
  if (!f) {
    if (!always && m.exp < 300) return undefined;
    const t = teachText(g, p, "force", ctx);
    return { text: tr("你還沒學過內功，練不出內力。") + "\n" + t.text, acts: t.acts };
  }
  const n = Math.max(10, Math.floor(m.qi.cur * 0.4 / 10) * 10);
  if (m.maxNeili >= cap) {
    if (!always && canRaise((m.skills.force?.lv ?? 0) + 1, m.exp) === false) return undefined;
    const t = teachText(g, p, "force", ctx);
    return { text: tr("你的最大{0}是 {1}，已經到了內功的上限。再打坐也不會長，要先把內功練高（每高一級，上限多 10）。", what, m.maxNeili) + "\n" + t.text, acts: t.acts };
  }
  if (!always && m.maxNeili > cap * 0.7) return undefined;
  return { text: tr("你的最大{0}是 {1}，以你的內功可以練到 {2}。多打坐：先存滿到最大值的兩倍，多出來的就會把最大值慢慢加深。離開遊戲時的靜修也會長。", what, m.maxNeili, cap),
    acts: m.busy || m.qi.cur < 20 ? [] : [{ label: tr("打坐 {0}", n), line: `dazuo ${n}` }] };
}
/** 修行 (walked 2026-12-28: a 修士 was told nowhere what came next, what it wanted, or where that was to be had): the next 境界, the one thing still in the way, and a button for it. */
export function realmTip(g: Game, p: Player, ctx: AdviceCtx): (Tip & { ready?: boolean }) | undefined {
  const m = p.martial!, all = C.realms.list(), now = m.cultivator ? all[m.realm ?? 0] : undefined, next = now && all[(m.realm ?? 0) + 1];
  if (!now) return undefined;
  if (!next) return { text: tr("你已經{0}，前面沒有境界了。", tr(now.name)), acts: [] };
  const head = tr("你現在是{0}。下一步是{1}，要最大真元 {2}，你有 {3}。", tr(now.name), tr(next.name), next.need, m.maxNeili), f = forceOf(m), cap = neiliCap(f, m);
  const sit = m.busy || m.qi.cur < 20 ? [] : [{ label: tr("打坐"), line: `dazuo ${Math.max(10, Math.floor(m.qi.cur * 0.6))}` }];
  if (m.maxNeili < next.need) {
    if (m.maxNeili < cap) return { text: head + "\n" + (cap < next.need ? tr("以你的內功，真元最多到 {0}，內功也要跟著練。", cap) : tr("多打坐就會長；吸收靈石更快。離開遊戲的時候，靜修也會長。")), acts: sit };
    const t = teachText(g, p, "force", ctx);
    return { text: head + "\n" + tr("你的真元已經到了內功的上限（{0}），再打坐也不會長。要先把內功練高。", cap) + "\n" + t.text, acts: t.acts };
  }
  if (next.pill && !p.inventory[next.pill]) {
    const pill = C.items.get(next.pill)!, by = C.recipes.find((x) => x.output.item === next.pill), who = C.npcs.list().find((n) => n.sells?.includes(next.pill!) && g.npcs.has(n.id)), s = who && g.npcs.get(who.id)!;
    const coin = who?.currency ? C.items.get(who.currency) : undefined, change = coin && (p.inventory[coin.id] ?? 0) * (coin.price ?? 1) < (pill.price ?? 0) ? C.npcs.list().find((n) => n.sells?.includes(coin.id) && g.npcs.has(n.id)) : undefined;
    return { text: head + "\n" + tr("真元夠了，還差一顆{0}。", pill.name)
      + (who && s ? "\n" + tr("{0}有賣（{1}，座標 {2}），要 {3}。", who.name, g.world.placeAt(s.x, s.y)?.text?.name ?? "", coordsOf(g, s.x, s.y), coin ? tr("{0} × {1}", coin.name, Math.ceil((pill.price ?? 0) / (coin.price ?? 1))) : formatMoney(pill.price ?? 0)) + (change ? tr("（{0}要到{1}那裡換，一塊 {2}。）", coin!.name, change.name, formatMoney(coin!.price ?? 0)) : "") : "")
      + (by?.skill ? "\n" + tr("也可以自己煉：{0} {1} 級，材料是{2}。", skillName(by.skill), by.level ?? 1, Object.entries(by.inputs).map(([i, n]) => tr("{0} × {1}", C.items.get(i)?.name ?? i, n)).join(tr("、"))) : ""),
      acts: who && s ? [{ label: tr("帶路→{0}", who.name), go: { x: s.x, y: s.y, name: who.name } }] : [] };
  }
  if (m.neili < m.maxNeili) return { text: head + "\n" + tr("真元夠深了，先打坐把它補滿，就可以突破。"), acts: sit };
  return { text: head + "\n" + (next.tribulation ? tr("可以突破了。這一關有天劫，先把氣養滿。") : tr("可以突破了。")), acts: [{ label: tr("突破"), line: "breakthrough" }], ready: true };
}
/** The four that count in a fight: the weapon in hand (or fists), 輕功, 招架, 內功. */
const four = (g: Game, p: Player) => [...new Set([attackBase(g, p), "dodge", "parry", "force"])].filter((x) => C.skills.has(x));
export function trainTip(g: Game, p: Player, ctx: AdviceCtx, always = false): Tip | undefined {
  const m = p.martial!, cap = levelCap(m.exp);
  const low = four(g, p).map((id) => ({ id, lv: m.skills[id]?.lv ?? 0 })).filter((x) => x.lv < cap).sort((a, b) => a.lv - b.lv);
  if (!low.length) return cap > 1 || always ? { text: tr("你的功夫都練到了經驗容許的地步（{0} 級），再學也上不去。要出去辦事、打鬥，長了經驗才行。", cap), acts: [{ label: tr("江湖傳聞"), ask: "任務" }] } : undefined;
  if (!always && (m.pot < 40 || low[0].lv > cap * 0.75)) return undefined;
  if (m.pot < 5) return { text: tr("學功夫要潛能，你只剩 {0} 點。打鬥、辦事都會有潛能；學過的特殊武功也可以自己練，不用潛能。", m.pot), acts: [] };
  for (const x of low) {
    const t = teachers(g, p, x.id, ctx).find((y) => y.open && y.about);
    if (!t) continue;
    const here = t.w.go && t.w.go.x === p.x && t.w.go.y === p.y;
    return { text: tr("你有 {0} 點潛能沒用。你的{1}只有 {2} 級，以你的經驗可以練到 {3} 級，{4}可以教你。", m.pot, skillName(x.id), x.lv, cap, t.n.name) + (here ? "" : t.w.text) + (m.pot >= potCap(m) * 0.9 ? tr("潛能快滿了，再不用就浪費了。") : ""),
      acts: here ? [{ label: tr("專心學{0}", skillName(x.id)), line: `learn ${t.n.name} ${x.id} 50` }] : walk(t.w.go) };
  }
  return { text: tr("你有 {0} 點潛能，不過你去過的地方，沒有人能再教你{1}了。該找一位師父，或者走遠一點看看。", m.pot, low.slice(0, 2).map((x) => skillName(x.id)).join(tr("、"))), acts: [{ label: tr("怎麼拜師？"), ask: "拜師" }] };
}
/** What 閉門苦練 goes on with when the 潛能 is spent (owner 2026-12-28: 「苦練包括埋激發的武功？」, yes): the enabled art that lags furthest behind its basic, of those one can practise as one stands.
 *  內功 is not among them (it wants 打坐), nor an art whose weapon is not in the hand; the same rules as the action `practice`. */
export function practiceLine(m: Martial): string | undefined {
  const behind = Object.entries(m.enabled).flatMap(([basic, sp]) => { const s = C.skills.get(basic), top = m.skills[basic]?.lv ?? 0, lv = sp ? m.skills[sp]?.lv ?? 0 : top; return sp && s && basic !== "force" && lv < top && canRaise(lv, m.exp) && (!s.weapon || C.items.get(m.wield ?? "")?.weapon?.kind === s.weapon) ? [{ basic, gap: top - lv }] : []; });
  return behind.length ? `practice ${behind.sort((a, b) => b.gap - a.gap)[0]!.basic} 50` : undefined;
}
function enableTip(p: Player): Tip | undefined {
  const m = p.martial!;
  const s = C.skills.find((k) => !!k.basic && !k.art && (m.skills[k.id]?.lv ?? 0) > 0 && k.basic.some((b) => m.skills[b] && !m.enabled[b]) && !k.basic.some((b) => m.enabled[b] === k.id));
  return s ? { text: tr("你學了{0}，卻還沒激發，打的時候用不上。", s.name), acts: [{ label: tr("激發{0}", s.name), line: `enable ${s.id}` }] } : undefined;
}
export function gearTip(g: Game, p: Player, ctx: AdviceCtx, always = false): Tip | undefined {
  const m = p.martial!, out: string[] = [], acts: AdviceAct[] = [], bag = Object.keys(p.inventory).filter((i) => p.inventory[i] > 0).map((i) => C.items.get(i)!).filter(Boolean);
  const w = m.wield ? C.items.get(m.wield) : undefined;
  // the weapon art one knows best
  const best = basicSkills().map((id) => C.skills.get(id)!).filter((s) => !!s.weapon && (m.skills[s.id]?.lv ?? 0) > 0).sort((a, b) => m.skills[b.id].lv - m.skills[a.id].lv)[0];
  const own = best && bag.filter((i) => i.weapon?.kind === best.weapon).sort((a, b) => b.weapon!.damage - a.weapon!.damage)[0];
  if (!w && best && own) { out.push(tr("你會{0}，兵器卻收著沒拿。", best.name)); acts.push({ label: tr("拿{0}", own.name), line: `wield ${own.name}` }); }
  const kind = w?.weapon?.kind ?? best?.weapon;
  if (kind && !(own && !w)) {
    const up = C.items.filter((i) => i.weapon?.kind === kind && i.weapon.damage > (w?.weapon?.damage ?? 0) && (i.price ?? 0) > 0 && i.price! <= m.money + m.bank && !p.inventory[i.id])
      .flatMap((i) => { const s = sellers(g, p, i.id, ctx).find((x) => x.w.known && !x.n.currency); return s ? [{ i, s }] : []; }).sort((a, b) => b.i.weapon!.damage - a.i.weapon!.damage)[0];
    if (up) { out.push(tr("{0}有賣{1}（{2}），比你現在用的好，你買得起。", up.s.n.name, up.i.name, formatMoney(up.i.price!)) + up.s.w.text); acts.push(...walk(up.s.w.go)); }
  }
  const on = new Set([m.wear, ...Object.values(m.worn ?? {})]);
  const spare = bag.find((i) => i.armor && !on.has(i.id) && !(slotOf(i) !== "body" ? m.worn?.[slotOf(i)] : m.wear));
  if (spare) { out.push(tr("{0}放在背包裡，沒穿上。", spare.name)); acts.push({ label: tr("穿{0}", spare.name), line: `wear ${spare.name}` }); }
  if (!out.length) return always ? { text: tr("你現在拿的是{0}，去過的店裡沒有你買得起的更好的。身、頭、腳、佩四處都可以穿戴；好鐵匠可以替你淬煉，名人倒下時，偶爾也會留下好東西。", w?.name ?? tr("空手")), acts: [{ label: tr("說明・物品"), line: "help items" }] } : undefined;
  return { text: out.join("\n"), acts };
}
function questTips(g: Game, p: Player, ctx: AdviceCtx): Tip[] {
  const m = p.martial!, out: Tip[] = [], held = actives(m.quests).filter((x) => C.quests.has(x.id));
  for (const x of held.filter((y) => g.questReady(p, y))) {
    const q = C.quests.get(x.id)!, giver = C.npcs.get(closerOf(q)), w = giver && whereIs(g, p, giver, ctx);
    out.push({ text: tr("「{0}」已經辦成了，回去找{1}交差。", q.name, giver?.name ?? "") + (w?.text ?? ""), acts: walk(w?.go) });
  }
  for (const x of held.filter((y) => !g.questReady(p, y))) { const q = C.quests.get(x.id)!; out.push({ text: tr("你手上有「{0}」：{1}", q.name, g.goalOf(q, x.progress, m)), acts: [] }); }
  return out;
}
/** The next of the newcomer's steps, if any is left. */
function firstSteps(g: Game, p: Player, ctx: AdviceCtx): Tip | undefined {
  const next = C.quests.filter((q) => q.guide !== undefined).sort((a, b) => a.guide! - b.guide!).find((q) => g.questOpen(p, q));
  const n = next && C.npcs.get(next.giver), w = n && whereIs(g, p, n, ctx);
  return w ? { text: tr("先把入門的幾步走完：下一步是「{0}」。", next!.name) + w.text, acts: walk(w.go) } : undefined;
}
/** Those who might take one in as one is now, nearest first. Whoever would refuse is left out, and so is why. */
export function masters(g: Game, p: Player): { n: NpcDef; d: number }[] {
  const at = new Map([...g.npcs.values()].filter((x) => !x.dead).map((x) => [x.id, x]));
  // (those with an art of their own: what a master is for)
  return C.npcs.filter((n) => at.has(n.id) && takesPupils(n) && mainArts(n).some((id) => !!C.skills.get(id)?.basic && !C.skills.get(id)?.art) && !refusal(g, p, n))
    .map((n) => { const s = at.get(n.id)!; return { n, d: far(p, g, s.x, s.y) }; }).sort((x, y) => x.d - y.d);
}
function aboutMasters(g: Game, p: Player, text: string, ctx: AdviceCtx): Advice {
  const m = p.martial!, own = m.master ? C.npcs.get(m.master) : undefined;
  if (own && placesTaken(m) >= placesFor(m)) { const w = whereIs(g, p, own, ctx); return { text: tr("你的師父是{0}。", teachersOf(m).map((id) => C.npcs.get(id)!.name).join(tr("、"))) + (w?.text ?? ""), acts: walk(w?.go) }; }
  const near = masters(g, p).slice(0, 2).map((x) => whereIs(g, p, x.n, ctx)).filter((w) => !!w);
  return { text: (near.length ? tr("以你現在的樣子，這幾位也許肯收你：") + near.map((w) => "\n・" + w!.text).join("") + "\n\n" : "") + text, acts: near.flatMap((w) => walk(w!.go)) };
}
/** People near by with a plain errand for one of this strength (no word to find, not for the taking again and again). */
export function nearWork(g: Game, p: Player, count = 2): { n: NpcDef; x: number; y: number; quest: string }[] {
  const m = p.martial!, held = new Set(actives(m.quests).map((x) => x.id)), out = new Map<string, { n: NpcDef; x: number; y: number; d: number; quest: string }>();
  for (const q of C.quests.list()) {
    if (q.askTopic || q.repeat || q.guide !== undefined || held.has(q.id) || m.exp < (q.minExp ?? 0) || out.has(q.giver) || fitLevel(q) > Math.max(levelAt(m.exp), 10) || !g.questOpen(p, q)) continue;
    const s = [...g.npcs.values()].find((x) => x.id === q.giver && !x.dead), n = C.npcs.get(q.giver);
    if (s && n) out.set(q.giver, { n, x: s.x, y: s.y, d: far(p, g, s.x, s.y), quest: q.id });
  }
  return [...out.values()].filter((x) => x.d <= 60).sort((a, b) => a.d - b.d).slice(0, count);
}
function newWork(g: Game, p: Player, ctx: AdviceCtx): Tip | undefined {
  const first = firstSteps(g, p, ctx);
  if (first) return first;
  // for a beginner the plain errands of the neighbours, before the troubles of people a hundred steps away
  const near = p.martial!.exp < 3000 ? nearWork(g, p, 3).map((x) => whereIs(g, p, x.n, ctx)).filter((w) => !!w) : [];
  if (near.length) return { text: tr("附近這幾位有事找人幫忙：") + near.map((w) => "\n・" + w!.text).join(""), acts: near.flatMap((w) => walk(w!.go)) };
  const list = rumours(g, p);
  if (!list.length) return undefined;
  return { text: tr("聽說這幾個人近來有心事：") + list.map((r) => "\n・" + (whereIs(g, p, C.npcs.get(r.npc)!, ctx)?.text ?? "") + (r.topic ? tr("跟他提一提「{0}」。", r.topic) : r.quest.askTopic ? tr("去跟他聊聊。") : tr("問問他「任務」。"))).join(""), acts: [] };
}

/** From here on the world comes before the training hall (owner 2026-12-24: 「後期希望玩家去探索遊戲，練功其次，所以劇情好重要」). */
export const LATE = 50_000;
function roadTip(g: Game, p: Player, ctx: AdviceCtx): Tip | undefined {
  const [r] = nextRoads(g, p, 1);
  return r && { text: tr("離這裡最近、遊歷錄裡又還沒有的地方，在{0}。走走看，記一處新地方就長一分見識。", ctx.where(r.x, r.y)), acts: [] };
}

/** What to do now, the most pressing first; three things at most. */
export function counsel(g: Game, p: Player, ctx: AdviceCtx): Advice {
  const m = p.martial!;
  if (m.fight) {
    const me = g.fighter(p.id), foe = g.fighter(m.fight.target);
    if (me && foe) {
      const r = gapOf(me, foe), low = m.qi.cur < m.qi.max * 0.35;
      return { text: estimate(me, foe) + (r > 1.5 || low ? tr("這一仗對你不利，趁還有氣力，先逃。") : r > 0.67 ? tr("勝負難料，看著自己的氣，低過三成就走。") : tr("穩穩打就行。")), acts: [] };
    }
  }
  const quests = questTips(g, p, ctx), ready = quests.length ? quests.filter((_, i) => i < actives(m.quests).filter((x) => C.quests.has(x.id) && g.questReady(p, x)).length) : [];
  const late = m.exp >= LATE, first = quests.length || late ? undefined : firstSteps(g, p, ctx);
  const roads = late ? [ready.length ? undefined : quests[0] ?? newWork(g, p, ctx), roadTip(g, p, ctx)] : [];
  const tips = [...hurtTips(g, p, ctx), ...ready, first, ...roads, enableTip(p), realmTip(g, p, ctx), trainTip(g, p, ctx), m.cultivator ? undefined : neiliTip(g, p, ctx), gearTip(g, p, ctx), ...(late ? [] : [...quests.slice(ready.length), quests.length || first ? undefined : newWork(g, p, ctx)]),
    m.money >= 2_000 && m.money > m.bank ? { text: tr("你身上帶著{0}，死了會掉，先存進錢莊吧。", formatMoney(m.money)), acts: [] } : undefined].filter((x): x is Tip => !!x);
  const top = tips.slice(0, 3);
  if (!top.length) { const w = newWork(g, p, ctx); if (w) top.push(w); }
  if (!top.length) return { text: tr("你眼下沒什麼要緊的事。走遠一點，看看沒去過的地方吧。"), acts: [] };
  return { text: top.map((x, i) => (top.length > 1 ? `${i + 1}. ` : "") + x.text).join("\n"), acts: dedupe(top.flatMap((x) => x.acts)).slice(0, 5) };
}
const dedupe = (a: AdviceAct[]) => a.filter((x, i) => a.findIndex((y) => y.label === x.label) === i);

function strong(g: Game, p: Player, ctx: AdviceCtx): Advice {
  const m = p.martial!, cap = levelCap(m.exp), next = RANKS.find(([min]) => min > m.exp), f = forceOf(m);
  const lines = [tr("你現在是{0}，經驗 {1}", rankOf(m.exp, m), m.exp) + (next && !m.cultivator ? tr("，到{0}還差 {1}。", tr(next[1]), next[0] - m.exp) : tr("。")),
    tr("以你的經驗，功夫最高可以練到 {0} 級：{1}。", cap, four(g, p).map((id) => `${skillName(id)} ${m.skills[id]?.lv ?? 0}`).join(tr("、"))),
    tr("最大內力 {0}（上限 {1}）。", m.maxNeili, neiliCap(f, m))];
  const tips = [enableTip(p), trainTip(g, p, ctx, true), neiliTip(g, p, ctx, !!f), gearTip(g, p, ctx)].filter((x): x is Tip => !!x).slice(0, 2);
  return { text: lines.join("\n") + "\n\n" + tr("最該做的：") + "\n" + tips.map((x) => x.text).join("\n"), acts: dedupe(tips.flatMap((x) => x.acts)) };
}

// ---------- answering ----------

function aboutThing(g: Game, p: Player, id: string, ctx: AdviceCtx): Advice {
  const it = C.items.get(id)!, out: string[] = [], acts: AdviceAct[] = [], have = p.inventory[id] ?? 0, f = it.food;
  const use = [f?.qi ? tr("補氣") : "", f?.jing ? tr("補精") : "", f?.heal ? tr("治傷") : "", f?.cure ? tr("解「{0}」", C.conditions.get(f.cure)?.name ?? f.cure) : "", it.weapon ? tr("當兵器，威力 {0}", it.weapon.damage) : "", it.armor ? tr("穿戴，護甲 {0}", it.armor) : "",
    it.book ? tr("讀來練{0}，最多到 {1} 級", skillName(it.book.skill), it.book.max) : "", C.recipes.find((r) => !!r.inputs[id]) ? tr("拿來合成") : ""].filter(Boolean);
  if (use.length) out.push(tr("{0}可以{1}。", it.name, use.join(tr("、"))));
  if (have) out.push(tr("你身上有 {0} 件{1}。", have, it.name));
  const shop = sellers(g, p, id, ctx)[0];
  if (shop) { out.push(tr("{0}有賣{1}（{2}）。", shop.n.name, it.name, formatMoney(it.price ?? 0)) + shop.w.text); acts.push(...walk(shop.w.go)); }
  const rec = C.recipes.find((r) => r.output.item === id);
  if (rec) out.push(tr("可以自己做：{0}", Object.entries(rec.inputs).map(([i, n]) => `${C.items.get(i)?.name ?? i}×${n}`).join(tr("、"))) + (rec.skill ? tr("，要{0} {1} 級。", skillName(rec.skill), rec.level ?? 1) : tr("。")));
  const tile = C.tiles.find((t) => t.drop === id);
  if (tile) out.push(tr("野外的{0}可以挖到。", tile.name));
  const grows = growsWhere(id);
  if (grows) out.push(grows.region ? tr("長在{0}的野外，走過去，地圖上有綠葉的地方就採得到。", tr(LAND.regions.find((r) => r.id === grows.region)!.name)) : grows.when === "dawn" ? tr("天剛亮的時候，野外採得到。") : grows.when === "night" ? tr("夜裡，野外採得到。") : grows.when === "gust" ? tr("黃風嶺上，大風停了以後，會從沙裡露出來。") : tr("下雨的時候，野外採得到。"));
  const beast = C.npcs.find((n) => !!n.beast && !!n.drops?.some((d) => d.item === id));
  if (beast) out.push(tr("打{0}有機會得到。", beast.name));
  if (it.catch) out.push(tr("在水邊釣得到。"));
  if (!shop && !rec && !tile && !beast && !it.catch && !grows) out.push(tr("沒聽說哪裡有得買{0}，要自己在江湖上找。", it.name));
  if (have) acts.push({ label: tr("鑑定{0}", it.name), line: `identify ${it.name}` });
  return { text: out.join("\n"), acts };
}
function aboutPlace(g: Game, s: string, ctx: AdviceCtx, p: Player): Advice | undefined {
  const marks = g.world.places.landmarks(p), towns = [...new Set(marks.map((l) => l.place))].map((x) => ({ place: x, l: marks.find((y) => y.place === x)! }));
  const t = named(s, towns, (x) => [tr(x.place), x.place]), near = marks.filter((l) => ctx.seen(l.place));
  // a kind of place, not its name (錢莊, 客店, "the inn"): the nearest one known
  const r = named(s, near, (l) => [tr(l.name), l.name]) ?? named(s, near, (l) => { const n = tr(l.name); return [/^[\x00-\x7f]+$/.test(n) ? n.split(" ").pop() : [...n].slice(-2).join("")]; });
  const l = r && (!t || r.n.length > t.n.length || t.n.length < 2) ? r.r : t?.r.l;
  if (!l) return undefined;
  const whole = l === t?.r.l, name = tr(whole ? l.place : l.name), been = ctx.seen(l.place), d = far(p, g, l.x, l.y);
  return { text: tr("{0}在{1}。", name, ctx.where(l.x, l.y)) + (d > 120 ? tr("路很遠，可以到車馬行僱轎或騎馬（只能去到過的地方），也可以沿著官道慢慢走。") : been ? "" : tr("你還沒去過，沿著路走就到。")), acts: been ? walk({ x: l.x, y: l.y, name }) : [] };
}
function odds(g: Game, p: Player, n: NpcDef): Advice {
  const me = g.fighter(p.id), s = [...g.npcs.values()].find((x) => x.id === n.id), raw = s && g.fighter(s.id), foe: Fighter | undefined = raw && sized(g, p, raw);
  if (!me || !foe) return { text: tr("{0}現在不在，估量不了。", n.name), acts: [] };
  const r = gapOf(me, foe);
  return { text: estimate(me, foe) + (r > 4 ? tr("現在去是送死，練好了再說。") : r > 1.5 ? tr("勝算不大，要去就先養足氣、帶好藥，隨時準備逃。") : r > 0.67 ? tr("五五之數，養足了氣再動手。") : tr("你應該贏得了。")), acts: r > 0.67 ? [{ label: tr("怎麼變強？"), ask: "變強" }] : [] };
}
const STOP = /[\s，。、：；！？「」『』（）()《》.,:;!?'"/<>[\]|-]/g;
/** The help lines nearest to the question, by the pairs of characters (or the words) they share. */
function fromHelp(s: string): Advice | undefined {
  const latin = /^[\x00-\x7f]+$/.test(s), dull = new Set(["how", "what", "where", "why", "who", "the", "and", "you", "can", "are", "for", "does", "with", "this", "that", "should", "get", "use", "from", "there", "which", "when"]);
  const bare = s.replace(/怎麼|怎樣|如何|為什麼|為何|哪裡|什麼|甚麼|點樣|點解|邊度|邊個|可以|應該|一下|知道|請問|我想|有咩|有乜|乜嘢|咩嘢|唔該|嗎|呢|我|你|的|嘅|了|咗|是|係|有|會|要/g, " ");
  const bits = latin ? s.split(/[^a-z]+/).filter((w) => w.length > 2 && !dull.has(w)) : bare.split(/\s+/).flatMap((w) => { const c = [...w.replace(STOP, "")]; return c.slice(1).map((x, i) => c[i] + x); });
  if (!bits.length) return undefined;
  const all = HELP_TOPICS.flatMap((t) => t.lines.map((l) => { const x = tr(l).toLowerCase(), head = x.split(/[：:]/)[0]; return { t, l, n: [...new Set(bits)].reduce((a, b) => a + (head.includes(b) ? 3 : x.includes(b) ? 1 : 0), 0) }; })).filter((x) => x.n >= 3).sort((a, b) => b.n - a.n);
  if (!all.length) return undefined;
  const top = all.filter((x) => x.n >= all[0].n * 0.7).slice(0, 2);
  return { text: top.map((x) => tr(x.l)).join("\n\n"), acts: [{ label: tr("說明・{0}", tr(top[0].t.title)), line: `help ${top[0].t.id}` }] };
}
function reading(g: Game, p: Player, a: AdviceRec, ctx: AdviceCtx): Advice {
  const join = (t: (Tip | undefined)[]): Advice => { const x = t.filter((y): y is Tip => !!y); return { text: x.map((y) => y.text).join("\n"), acts: dedupe(x.flatMap((y) => y.acts)) }; };
  switch (a.about) {
    case "now": return counsel(g, p, ctx);
    case "strong": return strong(g, p, ctx);
    case "neili": return join([neiliTip(g, p, ctx, true)]);
    case "hurt": return join(hurtTips(g, p, ctx, true));
    case "learn": return join([enableTip(p), trainTip(g, p, ctx, true)]);
    case "gear": return join([gearTip(g, p, ctx, true)]);
    case "master": return aboutMasters(g, p, tr(a.text ?? ""), ctx);
    case "quest": return join([...questTips(g, p, ctx), newWork(g, p, ctx)]);
    default: return { text: tr(a.text ?? ""), acts: (a.acts ?? []).map((x) => ({ ...x, label: tr(x.label) })) };
  }
}

/** An answer to a question in one's own words, or null if there is none worth giving. */
export function advise(g: Game, p: Player, raw: string, ctx: AdviceCtx): Advice | null {
  if (!p.martial || !p.character) return null;
  const s = raw.trim().toLowerCase().replace(/[?？!！。]+$/, "");
  if (!s) return counsel(g, p, ctx);
  const who = people(s), thing = things(s), art = arts(s);
  const longest = Math.max(who?.n.length ?? 0, thing?.n.length ?? 0, art?.n.length ?? 0);
  const asksWhere = /哪裡|哪里|哪兒|邊度|邊到|喺邊|在哪|怎麼去|怎麼走|怎樣去|點去|點行|去到|誰賣|邊個賣|哪有|邊有|買|搵|找|where|buy|find|how do i get to|way to/.test(s);
  if (who && /打得過|打得贏|打唔打得|打贏|贏得|夠唔夠打|夠打|勝算|厲害|幾勁|強唔強|beat|win|strong|defeat|fight/.test(s)) return odds(g, p, who.r);
  if (art && art.n.length === longest && /教|學|練|learn|teach|train|master/.test(s)) return teachText(g, p, art.r.id, ctx);
  if (asksWhere) {
    if (thing && thing.n.length >= (who?.n.length ?? 0)) return aboutThing(g, p, thing.r.id, ctx);
    const at = aboutPlace(g, s, ctx, p);
    if (who) { const w = whereIs(g, p, who.r, ctx); if (at && !w?.known) return at; return w ? { text: w.text, acts: walk(w.go) } : { text: tr("沒聽說過{0}現在在哪裡。", who.r.name), acts: [] }; }
    if (at) return at;
    // 「邊度買劍」: any weapon of that kind
    const short = art ?? (() => { const r = C.skills.find((k) => !k.basic && !!k.weapon && !!k.aliases?.some((a) => /[^\x00-\x7f]/.test(a) && s.includes(a))); return r && { r, n: r.name }; })();
    const kind = short?.r.weapon && /買|賣|buy|sell/.test(s) ? C.items.filter((i) => i.weapon?.kind === short.r.weapon).map((i) => ({ i, s: sellers(g, p, i.id, ctx)[0] })).filter((x) => x.s).sort((a, b) => Number(b.s.w.known) - Number(a.s.w.known) || (a.i.price ?? 0) - (b.i.price ?? 0))[0] : undefined;
    if (kind) return aboutThing(g, p, kind.i.id, ctx);
  }
  const hits = ADVICE.map((a) => ({ a, n: a.words.filter((w) => s.includes(w)).reduce((x, w) => x + (/^[\x00-\x7f]/.test(w) ? Math.ceil(w.length / 2) : [...w].length), 0) * (a.id === "now" ? 0.2 : 1) })).filter((x) => x.n > 0).sort((x, y) => y.n - x.n);
  if (thing && !hits.some((h) => h.n > thing.n.length)) return aboutThing(g, p, thing.r.id, ctx);
  if (who && !hits.some((h) => h.n >= who.n.length)) { const w = whereIs(g, p, who.r, ctx); if (w) return { text: w.text, acts: walk(w.go) }; }
  if (hits.length) return reading(g, p, hits[0].a, ctx);
  return (art ? fromHelp(s) ?? teachText(g, p, art.r.id, ctx) : aboutPlace(g, s, ctx, p) ?? fromHelp(s)) ?? null;
}

/** The questions offered as buttons. */
export const ASKED: { label: string; ask: string }[] = [
  { label: "怎麼變強？", ask: "變強" }, { label: "內力怎麼練？", ask: "內力" }, { label: "該學什麼？", ask: "潛能" }, { label: "兵器護甲", ask: "裝備" },
  { label: "傷了怎麼辦？", ask: "受傷" }, { label: "怎麼賺錢？", ask: "賺錢" }, { label: "有什麼事做？", ask: "任務" }, { label: "怎麼拜師？", ask: "拜師" },
];
