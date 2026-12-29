// 經商: goods carried from the town that makes them to one that wants them, a price that moves from day to day, and talking it over (data/trade.ts).
// Owner 2026-12-28: 「凡人無武功越有行，越強越被壓價」: nobody gives a man with a sword a good price. The stronger one is the more he is squeezed, in every shop; a small trader who
// never learnt to fight pays what things cost, learns the trade faster and can beat a price down further. Trading brings no 經驗 (it would make him strong), only money and a name.
import { C } from "../content.js";
import { GOODS, HAGGLE_SAYS, MARKETS, TRADERS, type Good, type Market } from "../data/trade.js";
import type { Action, Game, Player, Result } from "../game.js";
import { t as tr } from "../i18n.js";
import { formatMoney, type Martial } from "../martial.js";
import { hash2 } from "../noise.js";
import { clockAt } from "../time.js";
import { like, likes } from "./kin.js";
import { buyStuff, sellStuff, takesStuff } from "./stuff.js";

export interface Trade {
  /** 行當: points, and all he has made by it. */
  xp: number; made: number;
  /** What the loads he carries cost him, each on the average. */
  cost: Record<string, number>;
  /** How far he has moved the price of a thing at a dealer's today: `npc|good` -> [day, loads], bought up, sold down. */
  press: Record<string, [day: number, loads: number]>;
  /** What was agreed with a dealer, for the day: percent in his favour. */
  deals: Record<string, [day: number, rate: number]>;
  /** The talk now going on. */
  talk?: { npc: string; rate: number; temper: number; /** Dice thrown in it: each word is a throw of its own, however quickly they follow one another. */ n: number };
  /** Dealers he has done business with, whose prices he can keep in a book. */
  seen: string[];
}
const fresh = (): Trade => ({ xp: 0, made: 0, cost: {}, press: {}, deals: {}, seen: [] });
export const tradeOf = (m: Martial): Trade => (m.trade ??= fresh());
const today = (g: Game): number => clockAt(g.time).day;
export const LEVEL_MAX = 60;
export const tradeLevel = (m: Martial): number => Math.min(LEVEL_MAX, Math.floor(Math.sqrt((m.trade?.xp ?? 0) / 3)));
export const traderName = (m: Martial): string => { const l = tradeLevel(m); return tr(TRADERS.filter(([at]) => l >= at).at(-1)![1]); };
/** One without 武功 to speak of. */
export const PLAIN = 3_000;
export const isPlain = (m: Martial): boolean => m.exp < PLAIN;
/** By how much he is squeezed, in percent, both ways: nothing below 1,000 經驗, 5 at ten thousand, 10 at a hundred, 18 at the most. Knowing the trade makes up for some of it. */
export const squeeze = (m: Martial): number => Math.max(0, Math.min(18, (Math.log10(Math.max(1, m.exp)) - 3) * 5) - tradeLevel(m) / 8);
/** What has been agreed with this one today. */
export const rateWith = (g: Game, m: Martial, npc: string): number => { const d = m.trade?.deals[npc]; return d && d[0] === today(g) ? d[1] : 0; };
export const talkedWith = (g: Game, m: Martial, npc: string): boolean => m.trade?.deals[npc]?.[0] === today(g);
/** What a price becomes for him: `buying` or selling, squeezed and talked over. */
export function forHim(g: Game, m: Martial, npc: string, price: number, buying: boolean): number {
  const k = (squeeze(m) - rateWith(g, m, npc)) / 100; return buying ? Math.max(1, Math.ceil(price * (1 + k))) : Math.max(0, Math.floor(price * (1 - k)));
}
/** The most he can be talked round to, in percent: a master of the sword gets little, however long he talks. */
export const rateCap = (m: Martial): number => Math.round(Math.max(3, 8 + tradeLevel(m) / 8 + (isPlain(m) ? 4 : 0) - Math.min(18, Math.max(0, (Math.log10(Math.max(1, m.exp)) - 3.5) * 4))));

export const marketOf = (npc: string): Market | undefined => MARKETS.find((x) => x.npc === npc);
export const goodOf = (id: string): Good | undefined => GOODS.find((x) => x.id === id);
/** Loads he can carry, and how many he has. */
export const loadsMax = (m: Martial): number => 12 + Math.floor(tradeLevel(m) * 1.2);
export const loadsOf = (p: Player): number => GOODS.reduce((n, x) => n + (p.inventory[x.id] ?? 0), 0);
const PRESS_SELL = 0.008, PRESS_BUY = 0.006, KEEP = 0.93;
/** The price of a load at a dealer's today: low where it is made, the higher the further from there, higher still where it is wanted, a little up or down with the day. */
export function goodPrice(g: Game, npc: string, good: Good): number {
  const day = today(g), mk = marketOf(npc)!, i = MARKETS.indexOf(mk), k = GOODS.indexOf(good), wave = 0.9 + 0.2 * hash2(g.world.seed, i * 31 + k, day, 77);
  if (good.from === npc) return good.price * 0.68 * wave;
  const a = g.npcs.get(npc), b = g.npcs.get(good.from), far = a && b ? Math.min(1, (Math.abs(a.x - b.x) + Math.abs(a.y - b.y)) / 320) : 0.4;
  return good.price * (0.86 + 0.42 * far + (mk.wants.includes(good.id) ? 0.2 : 0)) * wave;
}
/** What `n` loads come to, each moving the price a little. */
export function goodSum(g: Game, m: Martial, npc: string, good: Good, n: number, buying: boolean): number {
  const base = goodPrice(g, npc, good), pr = m.trade?.press[`${npc}|${good.id}`], had = pr && pr[0] === today(g) ? pr[1] : 0; let sum = 0;
  for (let i = 0; i < n; i++) sum += buying ? base * (1 + Math.min(0.5, (had + i) * PRESS_BUY)) : base * KEEP * Math.max(0.5, 1 - (had + i) * PRESS_SELL);
  return forHim(g, m, npc, sum, buying);
}
export const sellsGoods = (npc: string): Good[] => GOODS.filter((x) => x.from === npc);
/** `worth`: what it teaches, if not the root of what was made (gathered things are sold in small change). */
export function learnTrade(m: Martial, made: number, worth = Math.sqrt(Math.max(0, made))): number { if (made <= 0) return 0; const t = tradeOf(m), was = tradeLevel(m); t.xp += Math.max(worth < 1 ? 0 : 1, Math.round(worth * (isPlain(m) ? 1.5 : m.exp > 1_000_000 ? 0.6 : 1))); t.made += made; return tradeLevel(m) - was; }

export function tradeRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "haggle" && a.type !== "trade") return undefined;
  const m = p.martial!, n = g.findNpc(p, a.target); if (!n) return { ok: false, message: tr("這裡沒有這個人。") };
  const id = n.def.id, mk = marketOf(id), who = n.def.name;
  if (n.def.beast || !mk && !(n.def.sells?.length || n.def.buys) || n.def.currency) return { ok: false, message: tr("{0}不做買賣。", who) };
  if (m.fight || n.s.m?.fight) return { ok: false, message: tr("這時候談不了買賣。") };
  const t = tradeOf(m), day = today(g);
  if (a.type === "trade" && C.items.get(a.item)?.wild) { if (!t.seen.includes(id) && mk) t.seen.push(id); return a.op === "buy" ? buyStuff(g, p, n.def, a.item, Number(a.count)) : takesStuff(n.def, a.item) ? sellStuff(g, p, n.def, a.item, Number(a.count)) : { ok: false, message: tr("{0}不做這一行。", who) }; }
  if (a.type === "trade") {
    const good = goodOf(a.item); if (!mk || !good) return { ok: false, message: tr("{0}不做這一行。", who) };
    const cnt = Math.floor(Number(a.count)); if (!(cnt >= 1 && cnt <= 200)) return { ok: false, message: tr("要幾擔？") };
    const key = `${id}|${good.id}`, pr = t.press[key], had = pr && pr[0] === day ? pr[1] : 0; for (const k of Object.keys(t.press)) if (t.press[k]![0] !== day) delete t.press[k];
    if (!t.seen.includes(id)) t.seen.push(id);
    if (a.op === "buy") {
      if (good.from !== id) return { ok: false, message: tr("{0}這裡不出{1}。", mk.town ? tr(mk.town) : who, tr(good.name)) };
      if (tradeLevel(m) < good.level) return { ok: false, message: tr("{0}打量你一眼：「{1}？等你在這一行站穩了再說。」（行當要 {2} 級）", who, tr(good.name), good.level) };
      const room = loadsMax(m) - loadsOf(p); if (cnt > room) return { ok: false, message: room > 0 ? tr("你只挑得動 {0} 擔了。", room) : tr("你挑不動了。先把身上的貨出了。") };
      const cost = goodSum(g, m, id, good, cnt, true); if (m.money < cost) return { ok: false, message: tr("要{0}，你身上不夠。", formatMoney(cost)) };
      const own = p.inventory[good.id] ?? 0; t.cost[good.id] = Math.round(((t.cost[good.id] ?? 0) * own + cost) / (own + cnt)); m.money -= cost; p.inventory[good.id] = own + cnt; t.press[key] = [day, had + cnt];
      g.room(p, tr("{0}向{1}進了一批貨。", p.name, who)); return { ok: true, message: tr("你向{0}進了 {1} 擔{2}，付了{3}。", who, cnt, tr(good.name), formatMoney(cost)) };
    }
    if (a.op !== "sell") return { ok: false, message: tr("是買還是賣？") };
    if (good.from === id) return { ok: false, message: tr("{0}笑了：「{1}？我這裡滿倉都是。」", who, tr(good.name)) };
    const own = p.inventory[good.id] ?? 0; if (own < cnt) return { ok: false, message: tr("你身上沒有這麼多{0}。", tr(good.name)) };
    const got = goodSum(g, m, id, good, cnt, false), made = got - (t.cost[good.id] ?? got) * cnt; m.money += got; if (own === cnt) { delete p.inventory[good.id]; delete t.cost[good.id]; } else p.inventory[good.id] = own - cnt; t.press[key] = [day, had + cnt];
    const was = traderName(m), up = learnTrade(m, made), now = traderName(m);
    g.room(p, tr("{0}把一批貨出給了{1}。", p.name, who));
    return { ok: true, message: tr("你把 {0} 擔{1}出給{2}，得到{3}。", cnt, tr(good.name), who, formatMoney(got)) + (made > 0 ? tr("（賺了{0}）", formatMoney(made)) : made < 0 ? tr("（虧了{0}）", formatMoney(-made)) : "") + (up > 0 ? tr("\n你的行當升到 {0} 級。", tradeLevel(m)) + (now !== was ? tr("同行見了你，開始叫你「{0}」。", now) : "") : "") };
  }
  // 講價
  let mark = 0; for (const c of `${id}|${p.id}`) mark = (mark * 31 + c.charCodeAt(0)) % 1_000_003;
  const dice = (): number => hash2(g.world.seed, day * 128 + (t.talk ? t.talk.n++ : 0), mark, 7003), says = (key: keyof typeof HAGGLE_SAYS): string => { const l = HAGGLE_SAYS[key]; return tr(l[Math.floor(dice() * l.length)]!, who); };
  for (const k of Object.keys(t.deals)) if (t.deals[k]![0] !== day) delete t.deals[k];
  if (a.op === "start") {
    if (talkedWith(g, m, id)) return { ok: false, message: says("again") };
    const warm = likes(g, id, p.id); if (warm <= -20) return { ok: false, message: tr("{0}看也不看你：「價錢寫在那裡。」", who) };
    t.talk = { npc: id, rate: 0, temper: 3 + (warm >= 20 ? 1 : 0), n: 1 }; if (t.seen.length < 40 && mk && !t.seen.includes(id)) t.seen.push(id);
    return { ok: true, message: says(squeeze(m) >= 5 ? "strong" : "start") };
  }
  const k = t.talk; if (!k || k.npc !== id) return { ok: false, message: tr("你們還沒開始談。") };
  const cap = rateCap(m), end = (text: string): Result => { t.deals[id] = [day, Math.round(k.rate)]; delete t.talk; return { ok: true, message: text + (k.rate >= 1 ? tr("\n（今天跟{0}買賣，都給你好 {1}%。）", who, Math.round(k.rate)) : k.rate <= -1 ? tr("\n（今天跟{0}買賣，都要差 {1}%。）", who, Math.round(-k.rate)) : "") }; };
  // the nearer to the most he will give, the harder; a small trader is easier listened to
  const near = Math.max(0, k.rate) / Math.max(1, cap), ease = (base: number): number => Math.max(0.08, Math.min(0.92, base + tradeLevel(m) / 200 + (isPlain(m) ? 0.1 : 0) - squeeze(m) / 100 - near * 0.35));
  const add = (n: number): void => { k.rate = Math.min(cap, k.rate + n); }, worn = (n: number, text: string): Result => { k.temper -= n; if (k.temper > 0) return { ok: true, message: text }; k.rate = 0; return end(`${text}\n${says("done")}`); };
  switch (a.op) {
    case "soft": if (dice() < ease(0.68)) { add(2 + dice() * 2); return { ok: true, message: says("softYes") }; } return worn(1, says("softNo"));
    case "hard": if (dice() < ease(0.42)) { add(5 + dice() * 3); return { ok: true, message: says("hardYes") }; } return worn(2, says("hardNo"));
    case "walk": if (dice() < ease(0.5)) { add(4 + dice() * 3); return end(says("walkYes")); } k.rate = Math.max(0, k.rate / 2); return end(says("walkNo"));
    case "show": {
      if (!m.wield) return { ok: false, message: tr("你手上沒有兵器，拿什麼放？") };
      like(g.lives[id] ??= { mem: [], likes: {} }, p.id, likes(g, id, p.id) - 15); m.virtue = (m.virtue ?? 0) - 1; // he will remember it
      if (m.exp > 10_000 && dice() < 0.85) { k.rate = 12; return end(says("showYes")); } k.rate = -3; return end(says("showNo"));
    }
    case "take": return end(says(k.rate >= 1 ? "takeYes" : "takeNo"));
    default: return { ok: false, message: tr("你想怎麼談？") };
  }
}
/** Kept sound on coming in from elsewhere. */
export function soundTrade(m: Martial): void {
  const t = m.trade; if (!t) return; const num = (v: unknown, max: number): number => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
  m.trade = { ...fresh(), xp: num(t.xp, LEVEL_MAX * LEVEL_MAX * 3), made: num(t.made, 1e12), cost: Object.fromEntries(Object.entries(t.cost ?? {}).filter(([k]) => !!goodOf(k) || !!C.items.get(k)?.wild).map(([k, v]) => [k, num(v, 1e6)])), seen: (Array.isArray(t.seen) ? t.seen : []).filter((x) => !!marketOf(x)) };
}
export const goodName = (id: string): string => tr(goodOf(id)?.name ?? C.items.get(id)?.name ?? id);
