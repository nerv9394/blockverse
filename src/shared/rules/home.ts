// 立業 at work (data/home.ts): where one may settle, what is built, planted, kept and sold there, and the ground made over. One home to a character, in the open country, well away from every town and place of a story.
// All of it is tiles over the seed's ground (`World.edits`), so no world generation is touched; `Game.homes` says whose it is. Nobody else digs or builds there.
import { C } from "../content.js";
import { GOODS, MARKETS } from "../data/trade.js";
import { CARAVAN_SAYS, CROPS, HOUSES, SHAPES, WORKS, type House, type Shape, type Work } from "../data/home.js";
import { HOUR_FINDS, REGION_FINDS, WILD_WARES } from "../data/forage.js";
import { DIRS, checkSceneText, type DirId, type Scene } from "../rooms.js";
import type { Action, Game, Player, Result } from "../game.js";
import { isWalkable, oneLine } from "../game.js";
import { t as tr } from "../i18n.js";
import { regionOf } from "../land.js";
import { formatMoney } from "../martial.js";
import { hash2 } from "../noise.js";
import { inPocket } from "../places.js";
import { clockAt } from "../time.js";
import { key } from "../world.js";
import { haveFor, takeFor } from "./craft.js";
import { growsWhere, isRare } from "./forage.js";
import { folkAt, folkOf, folkRules, soundFolk, type Living } from "./neighbours.js";
import { regionAt } from "./stuff.js";
import { goodOf, learnTrade, loadsMax, loadsOf, squeeze, tradeOf } from "./trade.js";

/** `at`: when it was sown. */
export interface Built { id: string; x: number; y: number; crop?: string; at?: number }
export interface Home { owner: string; who: string; name: string; x: number; y: number; lv: number; works: Built[]; store: Record<string, number>;
  /** Trees planted here grow back when they are cut: "x,y|tile". */ grown: string[];
  /** What passed between him and the caravan of the day. */ deal?: { day: number; n: Record<string, number> };
  /** 鄰里 (rules/neighbours.ts): who lives here, who has gone, which two were seen together, who was sent away, and from when another may come. */ folk?: Living[]; past?: { id: string; ans: number[] }[]; pairs?: string[]; turned?: string[]; next?: number }

/** Steps from any place of a story, and between two homes; heartbeats of a day; 精 for making over a cell; pieces of a thing a caravan takes and gives. */
export const FAR_OFF = 12, APART = 14, DAY = 288, SHAPE_JING = 10, WANTS = 12, WANTS_WARE = 3, GIVES = 10, GIVES_RARE = 2;
const LARGEST = HOUSES.at(-1)!.reach;
export const houseOf = (h: Home): House => HOUSES[h.lv - 1]!;
export const homeOf = (g: Game, p: Player): Home | undefined => g.homes.get(p.id);
/** Whose ground this is, if anybody's. */
export function homeAt(g: Game, x: number, y: number): Home | undefined {
  for (const h of g.homes.values()) { const r = houseOf(h).reach; if (Math.abs(h.x - x) <= r && Math.abs(h.y - y) <= r) return h; } return undefined;
}
export const workAt = (h: Home, x: number, y: number): Built | undefined => h.works.find((w) => w.x === x && w.y === y);
export const isHouse = (h: Home, x: number, y: number): boolean => h.x === x && h.y === y;
/** Is there one of these on the ground one stands on? (Guests may use what stands there; taking from it is for the owner.) */
export const homeHas = (g: Game, x: number, y: number, id: string): boolean => !!homeAt(g, x, y)?.works.some((w) => w.id === id);
export const workOf = (id: string): Work | undefined => WORKS.find((w) => w.id === id);
/** 屋 under one's feet: one sleeps there for nothing, whoever's it is. */
export const homeBed = (g: Game, x: number, y: number): Home | undefined => { const h = homeAt(g, x, y); return h && isHouse(h, x, y) ? h : undefined; };
/** Why one cannot settle here; undefined: one can. */
export function noHome(g: Game, p: Player): string | undefined {
  if (homeOf(g, p)) return tr("你已經有自己的地方了。"); if (inPocket(p.y) || g.world.gen < 54) return tr("這裡不行，要到城外的野地裡去。");
  for (let j = -FAR_OFF; j <= FAR_OFF; j++) for (let i = -FAR_OFF; i <= FAR_OFF; i++) { const c = g.world.placeAt(p.x + i, p.y + j); if (c && (c.place || Math.max(Math.abs(i), Math.abs(j)) <= LARGEST)) return c.place ? tr("離{0}太近了。要離城鎮和有名字的地方 {1} 步以上。", tr(c.place), FAR_OFF) : tr("離大路太近了，走開幾步，留點地方。"); }
  for (let j = -LARGEST; j <= LARGEST; j++) for (let i = -LARGEST; i <= LARGEST; i++) if (g.world.wildAt(p.x + i, p.y + j)) return tr("這附近有過路人歇腳的地方，不能占。");
  for (const h of g.homes.values()) if (Math.max(Math.abs(h.x - p.x), Math.abs(h.y - p.y)) < APART) return tr("{0}的地方就在附近，再走遠一點。", h.who);
  for (let j = -LARGEST; j <= LARGEST; j++) for (let i = -LARGEST; i <= LARGEST; i++) { const s = g.scenes.get(key(p.x + i, p.y + j)); if (s?.owner && s.owner !== p.id) return tr("這附近已經有人蓋了房子。"); }
  const t = C.tiles.get(g.world.get(p.x, p.y)); if (!t?.walkable || t.trap || t.wade || t.hardness && t.hardness > 1) return tr("站到一塊空地上再說。");
  return undefined;
}
/** What of this is still wanting: [item, have, want]. */
export const lacks = (p: Player, needs: Record<string, number>): [string, number, number][] => Object.entries(needs).map(([id, n]): [string, number, number] => [id, haveFor(p.inventory, id), n]).filter(([, a, b]) => a < b);
export const needWords = (p: Player, needs: Record<string, number>): string => Object.entries(needs).map(([id, n]) => `${C.items.get(id)!.name} ${haveFor(p.inventory, id)}/${n}`).join(tr("、"));
const takeOut = (bag: Record<string, number>, id: string, n: number): void => { const left = (bag[id] ?? 0) - n; if (left > 0) bag[id] = left; else delete bag[id]; };
const give = (bag: Record<string, number>, id: string, n: number): void => { bag[id] = (bag[id] ?? 0) + n; };
function pay(p: Player, needs: Record<string, number>): string | undefined {
  const t = takeFor(p.inventory, needs); if (!t) return tr("材料不夠：{0}", needWords(p, Object.fromEntries(lacks(p, needs).map(([id, , n]) => [id, n])))); for (const [id, n] of Object.entries(t.take)) takeOut(p.inventory, id, n); return undefined;
}
const half = (p: Player, needs: Record<string, number>): string => { const back = Object.entries(needs).map(([id, n]) => [id, Math.floor(n / 2)] as const).filter(([, n]) => n > 0); for (const [id, n] of back) give(p.inventory, id, n); return back.map(([id, n]) => `${C.items.get(id)!.name}×${n}`).join(tr("、")); };
export const storedOf = (h: Home): number => Object.values(h.store).reduce((a, b) => a + b, 0);
const nameItem = (id: string): string => tr(goodOf(id)?.name ?? C.items.get(id)?.name ?? id);

/** Heartbeats till what is sown here is ripe, from the sowing: twice as long for what belongs elsewhere, unless there is a 暖房. */
export function cropTime(h: Home, crop: string): number { const own = growsWhere(crop)?.region, c = CROPS[crop]!; return c.days * DAY * (!own || own === regionOf(h.x, h.y).id || h.works.some((w) => w.id === "nuan") ? 1 : 2); }
/** Water within two steps, or a well on the ground. */
export function watered(g: Game, h: Home, w: { x: number; y: number }): boolean {
  if (h.works.some((x) => x.id === "jing")) return true; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (["water", "paddy"].includes(g.world.get(w.x + i, w.y + j))) return true; return false;
}
export const cropYield = (g: Game, h: Home, w: Built): number => { const n = CROPS[w.crop!]!.yield; return watered(g, h, w) ? Math.ceil(n * 1.5) : n; };
export const cropLeft = (g: Game, h: Home, w: Built): number => Math.max(0, (w.at ?? 0) + cropTime(h, w.crop!) - g.time);

/** 過路商隊 at one's 貨棧: every other day by the seed. What it wants (wild things and what is made of them) it pays well for; what it brings grows where it comes from. */
export interface Caravan { town: string; says: string; wants: { id: string; price: number; left: number }[]; brings: { id: string; price: number; left: number }[] }
export function caravanOf(g: Game, h: Home): Caravan | undefined {
  if (!h.works.some((w) => w.id === "zhan")) return undefined; const day = clockAt(g.time).day, r = (n: number): number => hash2(g.world.seed, h.x * 1009 + h.y, day, 6100 + n);
  if ((day + Math.floor(hash2(g.world.seed, h.x, h.y, 6099) * 2)) % 2) return undefined;
  const mk = MARKETS[Math.floor(r(0) * MARKETS.length)]!, own = REGION_FINDS[regionAt(g, mk.npc)]!, here = REGION_FINDS[regionOf(h.x, h.y).id] ?? [], did = h.deal?.day === day ? h.deal.n : {};
  const wild = [...Object.values(REGION_FINDS).flat(), ...HOUR_FINDS.map((x) => x.item)].filter((x) => !own.includes(x) && !here.includes(x)), at = Math.floor(r(1) * wild.length), two = wild[(at + 1 + Math.floor(r(2) * (wild.length - 1))) % wild.length]!, ware = WILD_WARES[Math.floor(r(3) * WILD_WARES.length)]!;
  const worth = (id: string): number => C.items.get(id)!.price ?? 0;
  return { town: tr(mk.town), says: tr(CARAVAN_SAYS[Math.floor(r(4) * CARAVAN_SAYS.length)]!, tr(mk.town)),
    wants: [...[wild[at]!, two].map((id) => ({ id, price: worth(id) * 1.5, left: WANTS - (did[id] ?? 0) })), { id: ware.id, price: worth(ware.id) * 1.3, left: WANTS_WARE - (did[ware.id] ?? 0) }],
    brings: own.map((id) => ({ id, price: worth(id), left: (isRare(id) ? GIVES_RARE : GIVES) - (did[id] ?? 0) })) };
}
/** What `n` come to for him: the strong are squeezed here too. */
export const caravanSum = (p: Player, price: number, n: number, buying: boolean): number => { const k = squeeze(p.martial!) / 100; return buying ? Math.ceil(price * n * (1 + k)) : Math.floor(price * n * (1 - k)); };

/** What stands here, for whoever looks: the name the owner gave it, and what it is. */
export function homeScene(g: Game, x: number, y: number): Scene | undefined {
  const h = homeAt(g, x, y); if (!h) return undefined; const w = workAt(h, x, y), house = isHouse(h, x, y);
  { const l = folkAt(h, x, y), f = l && folkOf(l.id); if (f) return { owner: "", name: tr("{0}家", tr(f.name)), desc: tr("{0}的鄰居，{1}，{2}。", h.name, tr(f.name), tr(f.trade)) + tr(f.home), details: {} }; }
  if (!w && !house) return undefined;
  const k = w && workOf(w.id)!, grows = w?.crop ? "\n" + (cropLeft(g, h, w) ? tr("地裡種著{0}，還沒有熟。", nameItem(w.crop)) : tr("地裡的{0}熟了。", nameItem(w.crop))) : "";
  return { owner: "", name: house ? h.name : `${h.name}${tr("・")}${tr(k!.name)}`, desc: (house ? tr("{0}的{1}。", h.who, tr(houseOf(h).name)) + tr(houseOf(h).desc) : tr(k!.desc)) + grows, details: {} };
}
/** What may be done to a cell next to one: undefined if nothing keeps it from being that. */
export function noShape(g: Game, h: Home, p: Player, x: number, y: number, s: Shape): string | undefined {
  if (homeAt(g, x, y) !== h) return tr("那已經不是你的地了。"); if (folkAt(h, x, y)) return tr("那裡住著人。"); if (isHouse(h, x, y) || workAt(h, x, y)) return tr("那裡已經蓋了東西，先拆掉。");
  const was = C.tiles.get(g.world.get(x, y)); if (!was || was.id === s.tile) return tr("那裡已經是這樣了。"); if ((was.hardness ?? 0) > 1) return tr("那裡是{0}，先挖掉。", tr(was.name));
  if (!C.tiles.get(s.tile)!.walkable && (g.playerAt(x, y) || g.npcsAt(x, y).length)) return tr("有人站在那裡"); if (g.ground.get(key(x, y)) && !C.tiles.get(s.tile)!.walkable) return tr("地上還有東西，先撿起來。");
  if (p.martial!.jing.cur < SHAPE_JING) return tr("你累得抬不起手，先歇一歇。"); return undefined;
}
/** Everything of it leaves the world: the ground is as the seed made it. */
export function razeHome(g: Game, id: string): void {
  const h = g.homes.get(id); if (!h) return; const r = houseOf(h).reach; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const x = h.x + i, y = h.y + j, k = key(x, y); g.regrow.delete(k); if (g.playerAt(x, y) && !isWalkable(g.world.base(x, y))) { g.world.set(x, y, "grass"); continue; } g.world.edits.delete(k); g.scenes.delete(k); } g.homes.delete(id);
}
const spotHere = (g: Game, h: Home, p: Player): string | undefined => {
  if (homeAt(g, p.x, p.y) !== h) return tr("要站在自己的地上。"); if (isHouse(h, p.x, p.y) || workAt(h, p.x, p.y) || folkAt(h, p.x, p.y)) return tr("這一格已經有東西了，走開一步，在空的地方蓋。");
  const t = C.tiles.get(g.world.get(p.x, p.y)); return !t?.walkable || t.wade || t.trap || (t.hardness ?? 0) > 1 ? tr("站到一塊空地上再說。") : undefined;
};
export const countOf = (h: Home, id: string): number => h.works.filter((w) => w.id === id).length;
/** How many of these one may have. */
export const mostOf = (h: Home, w: Work): number => (w.many ? houseOf(h).beds : 1);

export function homeRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "home") return undefined; const m = p.martial!, no = (message: string): Result => ({ ok: false, message }), yes = (message: string): Result => ({ ok: true, message });
  if (m.fight) return no(tr("正在打鬥，哪有工夫弄這個！")); if (p.dream) return no(tr("這裡做不到。"));
  if (a.op === "found") {
    const why = noHome(g, p); if (why) return no(why); const name = oneLine(a.name, 40), bad = checkSceneText("name", name); if (bad) return no(bad);
    const cost = pay(p, HOUSES[0]!.needs); if (cost) return no(cost);
    g.homes.set(p.id, { owner: p.id, who: p.character!.name, name, x: p.x, y: p.y, lv: 1, works: [], store: {}, grown: [] }); g.world.set(p.x, p.y, "w-wu"); g.scenes.delete(key(p.x, p.y));
    g.room(p, tr("{0}在這裡蓋起了一間茅屋。", p.name)); return yes(tr("你打下四根柱子，把草一把一把鋪上去。天快黑的時候，你有了一間屋子。\n從這裡往外 {0} 步，都是「{1}」的地方。", HOUSES[0]!.reach, name));
  }
  const h = homeOf(g, p); if (!h) return no(tr("你還沒有自己的地方。"));
  const at = homeAt(g, p.x, p.y) === h, away = (): Result => no(tr("要回到自己的地方才行。")); if (!at) return away();
  const folk = folkRules(g, p, h, a); if (folk) return folk;
  switch (a.op) {
    case "name": { const name = oneLine(a.name, 40), bad = checkSceneText("name", name); if (bad) return no(bad); h.name = name; return yes(tr("從今天起，這裡叫「{0}」。", name)); }
    case "raise": {
      const next = HOUSES[h.lv]; if (!next) return no(tr("已經是最好的了。")); if (!isHouse(h, p.x, p.y)) return no(tr("站到屋子裡再動工。"));
      const cost = pay(p, next.needs); if (cost) return no(cost); h.lv++; return yes(tr("你拆了又蓋，忙了好些天。茅草換成了瓦，門也高了。現在這是一間{0}，地往外寬到 {1} 步。", tr(next.name), next.reach));
    }
    case "build": {
      const w = workOf(a.id ?? ""); if (!w) return no(tr("沒有這樣東西。")); if (h.lv < w.from) return no(tr("要先把屋子蓋成{0}。", tr(HOUSES[w.from - 1]!.name))); if (countOf(h, w.id) >= mostOf(h, w)) return no(w.many ? tr("這裡最多 {0} 塊{1}。屋子大了，還可以再開。", mostOf(h, w), tr(w.name)) : tr("已經有一個了。"));
      const spot = spotHere(g, h, p); if (spot) return no(spot); const cost = pay(p, w.needs); if (cost) return no(cost);
      h.works.push({ id: w.id, x: p.x, y: p.y }); g.world.set(p.x, p.y, `w-${w.id}`); g.scenes.delete(key(p.x, p.y)); g.room(p, tr("{0}蓋好了一樣東西。", p.name)); return yes(tr("{0}蓋好了。{1}。", tr(w.name), tr(w.does)));
    }
    case "unbuild": {
      const w = workAt(h, p.x, p.y); if (!w) return no(tr("站到要拆的東西上面。")); if (w.id === "cang" && storedOf(h)) return no(tr("倉裡還有東西，先搬出來。"));
      h.works = h.works.filter((x) => x !== w); g.world.set(p.x, p.y, "grass"); return yes(tr("你把{0}拆了，撿回{1}。", tr(workOf(w.id)!.name), half(p, workOf(w.id)!.needs) || tr("一點木屑")));
    }
    case "sow": {
      const w = workAt(h, p.x, p.y), id = a.item ?? ""; if (w?.id !== "pu") return no(tr("要站在藥圃上。")); if (w.crop) return no(tr("這裡已經種了{0}。", nameItem(w.crop))); if (!Object.hasOwn(CROPS, id)) return no(tr("這個種不活。")); if (!p.inventory[id]) return no(tr("你身上沒有{0}。", nameItem(id)));
      takeOut(p.inventory, id, 1); w.crop = id; w.at = g.time; const mins = Math.round(cropTime(h, id) * 2 / 60);
      return yes(tr("你把{0}埋進土裡，輕輕拍平。約 {1} 分鐘後有得收。", nameItem(id), mins) + (watered(g, h, w) ? tr("這裡近水，收成會好。") : tr("離水遠了些。旁邊有水或者有口井，會多收一半。")));
    }
    case "reap": {
      const w = workAt(h, p.x, p.y); if (w?.id !== "pu" || !w.crop) return no(tr("這裡沒有種東西。")); const left = cropLeft(g, h, w); if (left) return no(tr("還沒有熟，約 {0} 分鐘後再來。", Math.max(1, Math.ceil(left * 2 / 60))));
      const n = cropYield(g, h, w), id = w.crop; give(p.inventory, id, n); delete w.crop; delete w.at; return yes(tr("你收了 {0} 份{1}。土還是溫的。", n, nameItem(id)));
    }
    case "put": case "get": {
      if (workAt(h, p.x, p.y)?.id !== "cang") return no(tr("要站在倉房裡。")); const id = a.item ?? "", from = a.op === "put" ? p.inventory : h.store, have = Object.hasOwn(from, id) ? from[id]! : 0; if (!have) return no(tr("沒有這樣東西。")); if (a.op === "put" && !storable(p, id)) return no(tr("這樣東西要帶在身上。"));
      let n = Math.max(1, Math.min(have, Math.floor(a.count ?? 1))); const room = a.op === "put" ? houseOf(h).holds - storedOf(h) : goodOf(id) ? loadsMax(m) - loadsOf(p) : n; if (room <= 0) return no(a.op === "put" ? tr("倉房滿了。") : tr("你挑不動了。先把身上的貨出了。"));
      n = Math.min(n, room); takeOut(from, id, n); give(a.op === "put" ? h.store : p.inventory, id, n); return yes(a.op === "put" ? tr("你把 {0} 份{1}放進倉房。（{2}/{3}）", n, nameItem(id), storedOf(h), houseOf(h).holds) : tr("你從倉房拿了 {0} 份{1}。", n, nameItem(id)));
    }
    case "shape": {
      const s = SHAPES.find((x) => x.id === a.id), d = Object.hasOwn(DIRS, a.dir ?? "") ? DIRS[a.dir as DirId] : undefined; if (!s || !d) return no(tr("做不到。")); const x = p.x + d.dx, y = p.y + d.dy, bad = noShape(g, h, p, x, y, s); if (bad) return no(bad);
      // water is filled in with sand
      const needs = g.world.get(x, y) === "water" ? { ...s.needs, sand: (s.needs.sand ?? 0) + 3 } : s.needs, cost = pay(p, needs); if (cost) return no(cost);
      m.jing.cur -= SHAPE_JING; const k = key(x, y); g.world.set(x, y, s.tile); g.scenes.delete(k); g.regrow.delete(k); h.grown = h.grown.filter((q) => !q.startsWith(`${k}|`)); if (C.tiles.get(s.tile)!.regrow) h.grown.push(`${k}|${s.tile}`); return yes(tr(s.said));
    }
    case "sell": case "buy": {
      const c = caravanOf(g, h); if (!c) return no(tr("今天沒有商隊經過。")); if (workAt(h, p.x, p.y)?.id !== "zhan") return no(tr("要站在貨棧裡。"));
      const buying = a.op === "buy", line = (buying ? c.brings : c.wants).find((x) => x.id === a.item); if (!line) return no(tr("他們不要這個。")); let n = Math.max(1, Math.floor(a.count ?? 1)); n = Math.min(n, line.left); if (n <= 0) return no(tr("這一樣，今天夠了。"));
      const day = clockAt(g.time).day;
      if (buying) { const cost = caravanSum(p, line.price, n, true); if (m.money < cost) return no(tr("要{0}，你身上不夠。", formatMoney(cost))); m.money -= cost; give(p.inventory, line.id, n); const t = tradeOf(m), own = p.inventory[line.id]!; t.cost[line.id] = Math.round(((t.cost[line.id] ?? 0) * (own - n) + cost) / own * 100) / 100; done(); return yes(tr("你買了 {0} 份{1}，付了{2}。", n, nameItem(line.id), formatMoney(cost))); }
      if (p.keep?.includes(line.id)) return no(tr("你決定保留{0}，不賣。（unkeep 取消）", nameItem(line.id)));
      // from the bag first, then from the store
      const bag = Math.min(n, p.inventory[line.id] ?? 0), shed = Math.min(n - bag, h.store[line.id] ?? 0); n = bag + shed; if (!n) return no(tr("你沒有{0}。", nameItem(line.id)));
      if (bag) takeOut(p.inventory, line.id, bag); if (shed) takeOut(h.store, line.id, shed); const got = caravanSum(p, line.price, n, false); m.money += got; const up = learnTrade(m, got, got / 20); if (!p.inventory[line.id] && m.trade) delete m.trade.cost[line.id]; done();
      return yes(tr("商隊收了 {0} 份{1}，付給你{2}。", n, nameItem(line.id), formatMoney(got)) + (up > 0 ? tr("\n你的行當長了 {0} 級。", up) : ""));
      function done(): void { const x = h!.deal?.day === day ? h!.deal : (h!.deal = { day, n: {} }); x.n[line!.id] = (x.n[line!.id] ?? 0) + n; }
    }
    case "leave": {
      if (a.name !== h.name) return no(tr("名字不對。")); if (storedOf(h)) return no(tr("倉裡還有東西，先搬出來。")); const back = half(p, HOUSES[0]!.needs); razeHome(g, p.id); return yes(tr("你把門板卸下來，回頭看了一眼。過不了多久，草會長回來的。（撿回{0}）", back));
    }
    default: return no(tr("做不到。"));
  }
}
/** May it lie in the store? Not what one wears or holds, nor what belongs to an errand. */
export const storable = (p: Player, id: string): boolean => { const it = C.items.get(id); return (!!it || GOODS.some((x) => x.id === id)) && (it?.price ?? 1) > 0 && !(p.martial?.wield === id || p.martial?.wear === id || Object.values(p.martial?.worn ?? {}).includes(id)); };
/** The homes of a saved world, kept sound: what one does not know is left out. */
export function soundHomes(list: unknown): [string, Home][] {
  const num = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v), bag = (b: unknown): Record<string, number> => Object.fromEntries(Object.entries((b ?? {}) as Record<string, unknown>).filter((e): e is [string, number] => num(e[1]) && e[1] > 0 && (C.items.has(e[0]) || !!goodOf(e[0]))));
  return (Array.isArray(list) ? list : []).filter((e): e is [string, Home] => Array.isArray(e) && typeof e[0] === "string" && num(e[1]?.x) && num(e[1]?.y)).map(([id, h]) => [id, { owner: id, who: oneLine(h.who, 40), name: oneLine(h.name, 40), x: h.x, y: h.y, lv: Math.max(1, Math.min(HOUSES.length, Number(h.lv) || 1)), store: bag(h.store), grown: (h.grown ?? []).filter((k) => typeof k === "string" && !!C.tiles.get(k.split("|")[1] ?? "")),
    works: (h.works ?? []).filter((w) => !!workOf(w.id) && num(w.x) && num(w.y)).map((w) => ({ id: w.id, x: w.x, y: w.y, ...(w.crop && Object.hasOwn(CROPS, w.crop) ? { crop: w.crop, at: Number(w.at) || 0 } : {}) })), ...soundFolk(h), ...(h.deal && num(h.deal.day) ? { deal: { day: h.deal.day, n: { ...h.deal.n } } } : {}) }]);
}
/** When the world is made over (Game.upgrade): a home on ground that a place or a road now covers is given back in what it was built of. */
export function homesMoved(g: Game): void {
  for (const [id, h] of [...g.homes]) {
    const r = houseOf(h).reach; let hit = false; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (g.world.placeAt(h.x + i, h.y + j)) hit = true; if (!hit) continue;
    const p = g.players.get(id); if (p) { for (const n of [...HOUSES.slice(0, h.lv).map((x) => x.needs), ...h.works.map((w) => workOf(w.id)!.needs), h.store]) for (const [k, v] of Object.entries(n)) give(p.inventory, k, v); } razeHome(g, id);
  }
}
