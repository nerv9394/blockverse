// 修士 (劍仙篇): climbing the realms with 突破 (breakthrough). The realms are records (C.realms, data/realms.ts).
import { C } from "../content.js";
import { coordsOf } from "./atlas.js";
import { artLevel, useArt } from "../skills.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";
import { REALM_LINES } from "../data/longlife.js";
import { effLevel, neiliCap, pressInto, skillLevel, type Martial } from "../martial.js";

/** 最大真元 kept after a failed 天劫, in percent. */
export const TRIBULATION_KEEP = 80;
/** A 天劫 is this many strikes of lightning, one each heartbeat. */
export const TRIBULATION_STRIKES = 9;
/** Each strike hurts this share of 氣 max (in percent), lessened by 神 and 真元 (護體); every later 天劫 by so much more. */
export const TRIBULATION_HIT = 24;
export const TRIBULATION_MORE = 5;

/** 真元 for one 筋斗雲 and one 變. */
export const FLY_NEILI = 60;
export const TRANSFORM_NEILI = 30;
export const TRANSFORM_TICKS = 40;
/** On what he fights aloft: his flying sword in hand, or a cloud. */
export function aloft(m: Martial, kind?: string): "sword" | "cloud" | undefined {
  const can = C.skills.filter((s) => !!s.fly && (m.skills[s.id]?.lv ?? 0) > 0 && artLevel(m, s.id) >= s.fly!); return can.some((s) => s.weapon && s.weapon === kind) ? "sword" : can.some((s) => !s.weapon) ? "cloud" : undefined;
}
/** What you may turn into (just words: the beasts no longer see a person). */
const SHAPES = ["一隻麻雀", "一隻蜜蜂", "一棵松樹", "一塊石頭", "一隻小狐狸", "一個樵夫", "一隻蝴蝶", "一縷青煙"];

/** What one notices on entering a great realm. */
const realmLine = (id: string): string => (REALM_LINES[id] ? `\n${tr(REALM_LINES[id])}` : "");

export function xianRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  if (a.type === "use") return useCharm(g, p, a.item);
  if (a.type === "fly") {
    // 筋斗雲 needs nothing; a flying sword (御劍術: a weapon art with `fly`) needs that weapon in hand
    const armed = (s: { weapon?: string }) => !s.weapon || (!!m.wield && C.items.get(m.wield)?.weapon?.kind === s.weapon);
    const can = m.cultivator ? C.skills.filter((s) => !!s.fly && artLevel(m, s.id) >= s.fly!) : [];
    const sk = can.find(armed);
    if (!sk) return { ok: false, message: can.length ? tr("手裡沒有劍，御不了劍。") : tr("你又不會駕雲，跳了半天還在原地。") };
    const sword = !!sk.weapon;
    if (m.fight) return { ok: false, message: tr("正在打鬥，翻不了筋斗！") };
    if (m.neili < FLY_NEILI) return { ok: false, message: sword ? tr("你的真元不夠，飛劍載不動你。") : tr("你的真元不夠，翻不起筋斗雲。") };
    const named = g.world.places.landmarks(p).find((l) => l.room === a.room || l.name === a.room || l.place === a.room);
    const to = named ? { x: named.x, y: named.y } : g.world.places.findRoom(a.room);
    if (!to) return { ok: false, message: tr("你不知道那個地方在哪裡。") };
    m.neili -= FLY_NEILI;
    g.room(p, sword ? tr("{0}把劍往空中一拋，縱身踏上，化作一道劍光破空而去。", p.name) : tr("{0}一個筋斗翻上雲頭，眨眼就不見了。", p.name));
    p.x = to.x; p.y = to.y;
    g.room(p, sword ? tr("一道劍光從天而降，{0}收劍落地。", p.name) : tr("一朵雲從天上落下，{0}跳了下來。", p.name));
    const notes = useArt(m, sk.id, 1, p.character);
    return { ok: true, message: [sword ? tr("你掐個劍訣，劍身一沉托住雙足，人隨劍走，化作一道長虹，轉眼就到了。") : tr("你縱身一躍，一個筋斗翻上雲頭，耳邊風聲呼呼，轉眼就到了。"), ...notes].join("\n") };
  }
  if (a.type === "transform") {
    const sk = m.cultivator ? C.skills.find((s) => !!s.disguise && artLevel(m, s.id) >= s.disguise!) : undefined;
    if (!sk) return { ok: false, message: tr("你搖了半天身子，還是原來的樣子。") };
    if (m.neili < TRANSFORM_NEILI) return { ok: false, message: tr("你的真元不夠，變不了。") };
    m.neili -= TRANSFORM_NEILI;
    m.hidden = Math.max(m.hidden ?? 0, TRANSFORM_TICKS);
    m.guise = TRANSFORM_TICKS;
    const shape = SHAPES[Math.floor(g.rand() * SHAPES.length)];
    g.room(p, tr("{0}搖身一變，竟然不見了，原地多了{1}。", p.name, tr(shape)));
    const notes = useArt(m, sk.id, 1, p.character);
    return { ok: true, message: [tr("你捏訣念咒，搖身一變，變成了{0}。野獸都認不出你了。", tr(shape)), ...notes].join("\n") };
  }
  if (a.type === "ferry") return ferry(g, p, a.target);
  if (a.type !== "breakthrough") return undefined;
  if (!m.cultivator) return { ok: false, message: tr("你是凡人，沒有境界可以突破。") };
  if (m.fight) return { ok: false, message: tr("正在打鬥，怎麼突破！") };
  if (m.tribulation) return { ok: false, message: tr("天劫還沒過去！") };
  const all = C.realms.list();
  const now = m.realm ?? 0;
  const next = all[now + 1];
  if (!next) return { ok: false, message: tr("你已經到了盡頭，再沒有可以突破的境界了。") };
  if (m.maxNeili < next.need) return { ok: false, message: tr("你的真元還不夠深厚（{0} / {1}），突破不了{2}。多打坐吧。", m.maxNeili, next.need, tr(next.name)) };
  if (m.neili < m.maxNeili) return { ok: false, message: tr("突破要真元充盈，先打坐把真元補滿。") };
  if (next.pill) {
    if (!p.inventory[next.pill]) return { ok: false, message: tr("要突破到{0}，非服一顆{1}不可。", tr(next.name), C.items.get(next.pill)?.name ?? next.pill) };
    p.inventory[next.pill] -= 1;
    if (!p.inventory[next.pill]) delete p.inventory[next.pill];
  }
  if (next.tribulation) {
    // 天劫: nine strikes, one each heartbeat; 真元 shields you (護體), so it is kept, and you can eat or 運氣 in between
    m.tribulation = { left: TRIBULATION_STRIKES, to: now + 1 };
    m.busy = undefined;
    g.room(p, tr("{0}運轉真元，衝擊關隘……天上忽然烏雲翻滾，雷聲隆隆，天劫來了！", p.name));
    return { ok: true, message: tr("你衝擊{0}的關隘，天地為之變色：天劫來了！一共要挨過 {1} 道天雷，一道比一道重。氣低了就運氣、吃藥，撐住！", tr(next.name), TRIBULATION_STRIKES) };
  }
  m.neili = 0;
  rise(g, p, now + 1);
  return { ok: true, message: tr("你運轉真元，衝開關隘，一舉突破到{0}！精、氣、神都長了 {1}。", tr(next.name), next.bonus) + realmLine(next.id) };
}

/** 坐船: an NPC with a boat takes you to its room. */
function ferry(g: Game, p: Player, target: string): Result {
  const m = p.martial!;
  const n = g.findNpc(p, target);
  if (!n) return { ok: false, message: tr("這裡沒有這個人。") };
  const f = n.def.ferry;
  if (!f) return { ok: false, message: tr("{0}沒有船。", n.def.name) };
  if (m.fight) return { ok: false, message: tr("正在打鬥，上不了船！") };
  const to = g.world.places.findRoom(f.to);
  if (!to) return { ok: false, message: tr("{0}搖搖頭：「那邊去不了。」", n.def.name) };
  if (f.price && m.money < f.price) return { ok: false, message: tr("{0}說：「船錢要 {1} 文。」", n.def.name, f.price) };
  if (f.price) m.money -= f.price;
  g.room(p, tr("{0}上了{1}的船，船慢慢地划遠了。", p.name, n.def.name));
  p.x = to.x; p.y = to.y;
  g.room(p, tr("一艘小船靠了岸，{0}跳了上來。", p.name));
  return { ok: true, message: f.text };
}

/** 符: burn one with 真元. */
/** 吸收靈石: a 修士 draws the stone's 真元 into himself, pressed into 最大真元 like 打坐 (no 氣 spent, no waiting). */
function absorb(g: Game, p: Player, id: string): Result {
  const m = p.martial!;
  const it = C.items.get(id)!;
  if (!m.cultivator) return { ok: false, message: tr("你捧著{0}看了半天，只覺得是塊漂亮的石頭。凡人吸收不了靈氣。", it.name) };
  if (m.fight) return { ok: false, message: tr("正在打鬥，哪有空煉化靈石！") };
  const force = Math.max(effLevel(m, "force"), skillLevel(m, "force"));
  const cap = neiliCap(force, m);
  if (m.maxNeili >= cap && m.neili >= m.maxNeili * 2) return { ok: false, message: tr("你的真元已經滿到瓶頸，靈石的靈氣吸不進去。要先把內功練高。") };
  const r = pressInto(m.neili, m.maxNeili, cap, it.spirit!);
  m.neili = r.cur; m.maxNeili = r.max;
  p.inventory[id] -= 1;
  if (p.inventory[id] <= 0) delete p.inventory[id];
  g.room(p, tr("{0}握著一塊{1}閉目運功，石上的光芒漸漸黯淡下去。", p.name, it.name));
  return { ok: true, message: tr("你握住{0}運轉真元，一股清涼的靈氣順著掌心流進經脈。{1}", it.name,
    r.grew ? tr("最大真元增加了 {0}！", r.grew) : tr("真元充盈了不少。")) + (r.atCap ? tr("\n你覺得真元已到瓶頸，再吸也是白費。") : "") };
}

function useCharm(g: Game, p: Player, id: string): Result {
  const m = p.martial!;
  const it = C.items.get(id);
  if (!it || !p.inventory[id]) return { ok: false, message: tr("你身上沒有這樣東西。") };
  if (it.spirit) return absorb(g, p, id);
  const c = it.charm;
  if (!c) return { ok: false, message: tr("{0}不是能這樣用的東西。", it.name) };
  if (!m.cultivator) return { ok: false, message: tr("你拿著{0}比畫了半天，它一點反應也沒有：凡人催動不了符籙。", it.name) };
  if (m.neili < c.neili) return { ok: false, message: tr("你的真元不夠，催動不了{0}。", it.name) };
  const foe = m.fight ? g.fighter(m.fight.target) : undefined;
  if ((c.stun || c.dmg) && !foe) return { ok: false, message: tr("{0}要對著敵人用。", it.name) };
  m.neili -= c.neili;
  if (!c.keep) {
    p.inventory[id] -= 1;
    if (!p.inventory[id]) delete p.inventory[id];
  }
  if (m.fight) g.emit({ at: [p.x, p.y], text: "", cast: { from: p.id, ...(foe && (c.stun || c.dmg) ? { at: foe.id } : {}), item: id, how: c.stun || c.dmg ? (!c.keep ? "paper" : c.dmg ? "strike" : "bind") : "self", hurts: !!c.dmg } });
  const said: string[] = [c.keep ? tr("你運起真元，祭起{0}！", it.name) : tr("你捏著{0}唸了幾句咒語，往前一拋，符紙無火自燃！", it.name)];
  if (foe && c.stun) { foe.m.stun = Math.max(foe.m.stun ?? 0, c.stun); said.push(tr("{0}全身一僵，動彈不得！", foe.name)); }
  if (foe && c.dmg) { foe.m.qi.cur -= c.dmg; foe.m.qi.eff = Math.max(0, foe.m.qi.eff - Math.floor(c.dmg / 3)); said.push(tr("一道火光打在{0}身上，燒得他慘叫一聲（氣 -{1}）！", foe.name, c.dmg)); }
  if (c.heal) { m.qi.cur = Math.min(m.qi.eff, m.qi.cur + c.heal); said.push(tr("一股暖流流遍全身（氣 +{0}）。", c.heal)); }
  if (c.ward) { m.ward = Math.max(m.ward ?? 0, c.ward); said.push(tr("一層淡淡的金光罩住了你。")); }
  if (c.recall) {
    const home = g.world.places.respawnSpot();
    if (home) {
      g.room(p, tr("{0}往地上一鑽，就不見了！", p.name));
      if (foe) { delete foe.m.fight; }
      delete m.fight;
      p.x = home.x; p.y = home.y;
      said.push(tr("你只覺得身子一沉，眼前一黑，再睜開眼，已經站在城隍廟裡了。"));
    }
  }
  g.room(p, c.keep ? tr("{0}祭起{1}，半空中霞光萬道！", p.name, it.name) : tr("{0}拋出一張{1}，符紙在半空中燒了起來！", p.name, it.name));
  return { ok: true, message: said.join("\n") };
}

/** Reach realm `to`: 精氣神 grow by its bonus and are filled. */
function rise(g: Game, p: Player, to: number): void {
  const m = p.martial!;
  const next = C.realms.list()[to];
  m.realm = to;
  for (const pool of [m.jing, m.qi, m.shen]) { pool.max += next.bonus; pool.cur = pool.eff = pool.max; }
  g.room(p, tr("{0}周身一陣光華流轉，氣息大不相同了。", p.name));
  // somebody has been waiting for one who has come this far (`QuestDef.realm`): who, where and by which word
  for (const q of C.quests.list()) {
    const s = q.realm === to ? g.npcs.get(q.giver) : undefined;
    if (!s || !g.questOpen(p, q)) continue;
    g.emit({ to: p.id, text: tr("一隻白鶴飛過，丟下一張紙條：「{0}有話想跟你說。{1}（{2}）。跟他提一提『{3}』。」", C.npcs.get(q.giver)!.name, g.world.placeAt(s.x, s.y)?.text?.name ?? "", coordsOf(g, s.x, s.y), (q.askTopic ?? "").split("|")[0]) });
  }
}

/** What strike `n` does: how much 真元 takes, and how much is left for 氣. A 護身符 halves it, 神 steadies, 真元 shields (and is burnt doing it). `luck` 0.8 to 1.2. */
function strike(m: Martial, n: number, neili: number, luck: number, ward: boolean): { shield: number; hurt: number } {
  const all = C.realms.list(), to = m.tribulation?.to ?? (m.realm ?? 0) + 1, before = all.filter((r, i) => r.tribulation && i < to).length;
  let hurt = Math.floor(m.qi.max * (TRIBULATION_HIT + TRIBULATION_MORE * before) / 100 * (1 + n / TRIBULATION_STRIKES) * luck);
  hurt = Math.floor(hurt * 100 / (100 + Math.floor(m.shen.cur / 20)));
  if (ward) hurt = Math.floor(hurt / 2);
  const shield = Math.min(neili, Math.floor(hurt / 2));
  return { shield, hurt: hurt - shield };
}
/** What a 天劫 would cost one's 氣 as one stands now, if one only stood there (in the middle of its luck). */
export function tribulationToll(m: Martial, ward = false): number {
  let neili = m.neili, sum = 0;
  for (let n = 1; n <= TRIBULATION_STRIKES; n++) { const s = strike(m, n, neili, 1, ward); neili -= s.shield; sum += s.hurt; }
  return sum;
}
/** One heartbeat of a 天劫: a strike of lightning, softened by 神 and burning 真元; the last one opens the realm,
 *  and falling to nothing ends it in failure. */
export function tribulationTick(g: Game, p: Player): void {
  const m = p.martial;
  const t = m?.tribulation;
  if (!m || !t) return;
  const next = C.realms.list()[t.to];
  if (!next) { delete m.tribulation; return; }
  const n = TRIBULATION_STRIKES - t.left + 1;
  const { shield, hurt } = strike(m, n, m.neili, 0.8 + g.rand() * 0.4, !!m.ward);
  m.neili -= shield;
  m.qi.cur -= hurt;
  // (a third of it goes deep, as in a fight. Until 2026-12-28 all of it did, so that neither 運氣 nor food gave anything back, and hardly anybody can have become 元嬰)
  m.qi.eff = Math.max(1, m.qi.eff - Math.floor(hurt / 3));
  g.emit({ to: p.id, text: tr("第 {0} 道天雷劈了下來！{1}你被劈得渾身焦黑（氣 -{2}）。", n, (m.ward ? tr("護身符的金光擋去了一半，") : "") + (shield ? tr("真元護體擋去了一些，") : ""), hurt) });
  g.room(p, tr("一道天雷劈在{0}身上，雷光刺眼！", p.name));
  if (m.qi.cur <= 0) {
    delete m.tribulation;
    m.qi.cur = 1;
    m.neili = 0;
    m.maxNeili = Math.floor(m.maxNeili * TRIBULATION_KEEP / 100);
    g.emit({ to: p.id, text: tr("你終於支撐不住，倒在地上，真元散了大半……天劫沒有渡過。") });
    return;
  }
  if (--t.left > 0) return;
  delete m.tribulation;
  m.neili = 0;
  rise(g, p, t.to);
  g.emit({ to: p.id, text: tr("雷聲漸漸遠去，烏雲散開，一道金光照在你身上：你渡過了天劫，突破到{0}！", tr(next.name)) + realmLine(next.id) });
}
