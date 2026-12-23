// Things in the world (ES2 get / drop / give / put): items on the ground, bags, giving to people and NPCs,
// and doors players build (open / close / lock / unlock with a key).
import { remember } from "./kin.js";
import { wonder } from "./minds.js";
import { formatMoney } from "../martial.js";
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { take } from "../game.js";
import { DIRS, type DirId } from "../rooms.js";

import { t as tr } from "../i18n.js";
const key = (x: number, y: number) => `${x},${y}`;
const itemName = (id: string) => C.items.get(id)?.name ?? id;

/** Things on a tile. */
export function groundAt(g: Game, x: number, y: number): Record<string, number> {
  return g.ground.get(key(x, y)) ?? {};
}

export function addGround(g: Game, x: number, y: number, item: string, n: number): void {
  if (n <= 0 || !C.items.has(item)) return;
  const k = key(x, y);
  const pile = g.ground.get(k) ?? {};
  pile[item] = (pile[item] ?? 0) + n;
  g.ground.set(k, pile);
}

function takeGround(g: Game, x: number, y: number, item: string, n: number): void {
  const k = key(x, y);
  const pile = g.ground.get(k);
  if (!pile) return;
  pile[item] = (pile[item] ?? 0) - n;
  if (pile[item] <= 0) delete pile[item];
  if (!Object.keys(pile).length) g.ground.delete(k);
}

/** How much a player's bags of one kind can hold, and hold now. */
function bagRoom(p: Player, bag: string): { cap: number; used: number } {
  const cap = (C.items.get(bag)?.container ?? 0) * (p.inventory[bag] ?? 0);
  const used = Object.values(p.bags?.[bag] ?? {}).reduce((a, b) => a + b, 0);
  return { cap, used };
}

function count(a: { count?: number }, have: number): number {
  return Math.max(1, Math.min(have, Math.floor(a.count ?? 1)));
}

export function itemRules(g: Game, p: Player, a: Action): Result | undefined {
  switch (a.type) {
    case "get": {
      // from a bag
      if (a.from) {
        const bag = p.bags?.[a.from];
        if (!bag) return { ok: false, message: tr("你的{0}裡什麼都沒有。", itemName(a.from)) };
        const ids = a.item === "all" ? Object.keys(bag) : [a.item];
        const got: string[] = [];
        for (const id of ids) {
          const have = bag[id] ?? 0;
          if (!have) continue;
          const n = a.item === "all" ? have : count(a, have);
          bag[id] -= n;
          if (bag[id] <= 0) delete bag[id];
          p.inventory[id] = (p.inventory[id] ?? 0) + n;
          got.push(tr("{0}件{1}", n, itemName(id)));
        }
        if (!got.length) return { ok: false, message: tr("{0}裡沒有這樣東西。", itemName(a.from)) };
        return { ok: true, message: tr("你從{0}拿了{1}出來。", itemName(a.from), got.join("、")) };
      }
      const pile = groundAt(g, p.x, p.y);
      const ids = a.item === "all" ? Object.keys(pile) : [a.item];
      const got: string[] = [];
      for (const id of ids) {
        const have = pile[id] ?? 0;
        if (!have) continue;
        const n = a.item === "all" ? have : count(a, have);
        takeGround(g, p.x, p.y, id, n);
        p.inventory[id] = (p.inventory[id] ?? 0) + n;
        got.push(tr("{0}件{1}", n, itemName(id)));
      }
      if (!got.length) return { ok: false, message: a.item === "all" ? tr("地上什麼都沒有。") : tr("地上沒有這樣東西。") };
      g.room(p, tr("{0}從地上撿起{1}。", p.name, got.join("、")));
      return { ok: true, message: tr("你撿起{0}。", got.join("、")) };
    }
    case "drop": {
      const ids = a.item === "all" ? Object.keys(p.inventory).filter((id) => !p.keep?.includes(id)) : [a.item];
      const left: string[] = [];
      for (const id of ids) {
        const have = p.inventory[id] ?? 0;
        if (!have) continue;
        if (Object.keys(p.bags?.[id] ?? {}).length && have <= 1) { if (a.item !== "all") return { ok: false, message: tr("先把{0}清空吧。", itemName(id)) }; continue; }
        const n = a.item === "all" ? have : count(a, have);
        take(p, id, n);
        addGround(g, p.x, p.y, id, n);
        left.push(tr("{0}件{1}", n, itemName(id)));
      }
      if (!left.length) return { ok: false, message: tr("你身上沒有這樣東西。") };
      g.room(p, tr("{0}放下了{1}。", p.name, left.join("、")));
      return { ok: true, message: tr("你放下了{0}。", left.join("、")) };
    }
    case "put": {
      const bag = C.items.get(a.into);
      if (!bag?.container || !p.inventory[a.into]) return { ok: false, message: tr("你身上沒有可以裝東西的容器。") };
      if (a.item === a.into) return { ok: false, message: tr("袋子怎麼裝得下自己？") };
      const have = p.inventory[a.item] ?? 0;
      if (!have) return { ok: false, message: tr("你身上沒有這樣東西。") };
      const n = count(a, have);
      const room = bagRoom(p, a.into);
      if (room.used + n > room.cap) return { ok: false, message: tr("{0}裝不下這麼多（還有 {1} 個空位）。", bag.name, room.cap - room.used) };
      take(p, a.item, n);
      const bags = (p.bags ??= {});
      const inside = (bags[a.into] ??= {});
      inside[a.item] = (inside[a.item] ?? 0) + n;
      return { ok: true, message: tr("你把{0}件{1}放進{2}。", n, itemName(a.item), bag.name) };
    }
    case "offer": {
      if (!a.item) { delete p.offer; return { ok: true, message: tr("你把東西收了回去。") }; }
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && !x.gone && x.x === p.x && x.y === p.y && x.name === (a.target ?? "").trim());
      if (!o) return { ok: false, message: tr("這裡沒有這個人。") };
      const have = p.inventory[a.item] ?? 0, n = Math.max(1, Math.min(have, Math.floor(a.count ?? 1))), price = Math.max(0, Math.min(1e9, Math.floor(a.price ?? 0)));
      if (!have || !C.items.has(a.item)) return { ok: false, message: tr("你身上沒有這樣東西。") };
      p.offer = { to: o.id, item: a.item, count: n, price };
      g.emit({ to: o.id, text: tr("{0}拿出{1}件{2}，開價 {3}，問你要不要。", p.name, n, itemName(a.item), formatMoney(price)) });
      return { ok: true, message: tr("你拿出{0}件{1}，向{2}開價 {3}。", n, itemName(a.item), o.name, formatMoney(price)) };
    }
    case "deal": {
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && !x.gone && x.x === p.x && x.y === p.y && x.name === a.target.trim());
      const f = o?.offer;
      // the goods and the price must be those that were on the button: what is held out may have been changed since
      if (!o || !f || f.to !== p.id || f.item !== a.item || f.count !== a.count || f.price !== a.price) return { ok: false, message: tr("這筆買賣已經不算數了，再看一看吧。") };
      if ((o.inventory[f.item] ?? 0) < f.count) { delete o.offer; return { ok: false, message: tr("{0}身上已經沒有這麼多了。", o.name) }; }
      if (p.martial!.money < f.price) return { ok: false, message: tr("你身上的錢不夠。") };
      p.martial!.money -= f.price; o.martial!.money += f.price;
      take(o, f.item, f.count); p.inventory[f.item] = (p.inventory[f.item] ?? 0) + f.count;
      delete o.offer;
      g.emit({ to: o.id, text: tr("成交！{0}付了 {1}，拿走了{2}件{3}。", p.name, formatMoney(f.price), f.count, itemName(f.item)) });
      return { ok: true, message: tr("成交！你付了 {0}，得到{1}件{2}。", formatMoney(f.price), f.count, itemName(f.item)) };
    }
    case "give": {
      const m = p.martial!;
      const money = a.item === "money";
      const have = money ? m.money : p.inventory[a.item] ?? 0;
      if (!have) return { ok: false, message: money ? tr("你身上沒有錢。") : tr("你身上沒有這樣東西。") };
      const n = money ? Math.max(1, Math.min(have, Math.floor(a.count ?? have))) : count(a, have);
      const what = money ? tr("{0}文錢", n) : tr("{0}件{1}", n, itemName(a.item));
      const npc = g.findNpc(p, a.target);
      const other = npc ? undefined : [...g.players.values()].find((o) => o.id !== p.id && o.character && o.x === p.x && o.y === p.y && o.character.name === a.target.trim());
      if (!npc && !other) return { ok: false, message: tr("這裡沒有這個人。") };
      if (npc?.def.beast && !C.items.get(a.item)?.food) return { ok: false, message: tr("{0}對{1}沒有興趣。", npc.def.name, what) };
      if (money) m.money -= n; else take(p, a.item, n);
      if (other) {
        if (money) other.martial!.money += n; else other.inventory[a.item] = (other.inventory[a.item] ?? 0) + n;
        remember(g, other.id, p, "gift", money ? "money" : a.item);
        g.emit({ to: other.id, text: tr("{0}給了你{1}。", p.name, what) });
        g.emit({ at: [p.x, p.y], not: [p.id, other.id], text: tr("{0}給了{1}{2}。", p.name, other.name, what) });
        return { ok: true, message: tr("你給了{0}{1}。", other.name, what) };
      }
      const d = npc!.def;
      g.room(p, tr("{0}給了{1}{2}。", p.name, d.name, what));
      remember(g, npc!.def.id, p, "gift", money ? "money" : a.item);
      const did = g.react("give", p, { text: money ? tr("錢") : itemName(a.item) });
      if (!did.has(npc!.s.id)) wonder(g, p, npc!.s, d, `give:${money ? "money" : a.item.split("~")[0]}`, money ? tr("錢") : itemName(a.item));
      return { ok: true, message: d.beast ? tr("{0}叼起{1}，搖了兩下尾巴。", d.name, what) : tr("你給了{0}{1}。{2}收下了，向你點點頭。", d.name, what, d.name) };
    }
    case "door": {
      const [dx, dy] = [DIRS[a.dir as DirId].dx, DIRS[a.dir as DirId].dy];
      const x = p.x + dx, y = p.y + dy;
      const t = g.world.get(x, y);
      if (!t.startsWith("door")) return { ok: false, message: tr("那邊沒有門。") };
      const k = key(x, y);
      const locked = g.locks.has(k);
      const hasKey = Object.keys(p.inventory).some((id) => C.items.get(id)?.key && p.inventory[id] > 0);
      switch (a.op) {
        case "open":
          if (t === "door_open") return { ok: false, message: tr("這道門已經開了。") };
          if (locked) return { ok: false, message: hasKey ? tr("這道門鎖著，先開鎖（unlock）。") : tr("這道門鎖著。") };
          g.world.set(x, y, "door_open");
          break;
        case "close":
          if (t === "door") return { ok: false, message: tr("這道門已經關上了。") };
          if ([...g.players.values()].some((o) => o.x === x && o.y === y)) return { ok: false, message: tr("門口有人站著。") };
          g.world.set(x, y, "door");
          break;
        case "lock":
          if (!hasKey) return { ok: false, message: tr("你沒有鑰匙。") };
          if (t !== "door") return { ok: false, message: tr("要先關門才能上鎖。") };
          if (locked) return { ok: false, message: tr("這道門已經鎖上了。") };
          g.locks.add(k);
          break;
        case "unlock":
          if (!hasKey) return { ok: false, message: tr("你沒有鑰匙。") };
          if (!locked) return { ok: false, message: tr("這道門沒有鎖。") };
          g.locks.delete(k);
          break;
      }
      const verb = { open: tr("打開了"), close: tr("關上了"), lock: tr("鎖了"), unlock: tr("開了鎖") }[a.op];
      g.room(p, tr("{0}{1}{2}邊的門。", p.name, verb, tr(DIRS[a.dir as DirId].zh)));
      return { ok: true, message: tr("你{0}{1}邊的門。", verb, tr(DIRS[a.dir as DirId].zh)) };
    }
  }
  return undefined;
}
