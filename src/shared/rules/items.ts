// Things in the world (ES2 get / drop / give / put): items on the ground, bags, giving to people and NPCs,
// and doors players build (open / close / lock / unlock with a key).
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { take } from "../game.js";
import { DIRS, type DirId } from "../rooms.js";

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
        if (!bag) return { ok: false, message: `你個${itemName(a.from)}入面乜都冇。` };
        const ids = a.item === "all" ? Object.keys(bag) : [a.item];
        const got: string[] = [];
        for (const id of ids) {
          const have = bag[id] ?? 0;
          if (!have) continue;
          const n = a.item === "all" ? have : count(a, have);
          bag[id] -= n;
          if (bag[id] <= 0) delete bag[id];
          p.inventory[id] = (p.inventory[id] ?? 0) + n;
          got.push(`${n}件${itemName(id)}`);
        }
        if (!got.length) return { ok: false, message: `${itemName(a.from)}入面冇呢樣嘢。` };
        return { ok: true, message: `你由${itemName(a.from)}攞咗${got.join("、")}出嚟。` };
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
        got.push(`${n}件${itemName(id)}`);
      }
      if (!got.length) return { ok: false, message: a.item === "all" ? "地上乜都冇。" : "地上冇呢樣嘢。" };
      g.room(p, `${p.name}喺地上執起${got.join("、")}。`);
      return { ok: true, message: `你執起${got.join("、")}。` };
    }
    case "drop": {
      const ids = a.item === "all" ? Object.keys(p.inventory).filter((id) => !p.keep?.includes(id)) : [a.item];
      const left: string[] = [];
      for (const id of ids) {
        const have = p.inventory[id] ?? 0;
        if (!have) continue;
        if (Object.keys(p.bags?.[id] ?? {}).length && have <= 1) { if (a.item !== "all") return { ok: false, message: `先清空個${itemName(id)}啦。` }; continue; }
        const n = a.item === "all" ? have : count(a, have);
        take(p, id, n);
        addGround(g, p.x, p.y, id, n);
        left.push(`${n}件${itemName(id)}`);
      }
      if (!left.length) return { ok: false, message: "你身上冇呢樣嘢。" };
      g.room(p, `${p.name}放低咗${left.join("、")}。`);
      return { ok: true, message: `你放低咗${left.join("、")}。` };
    }
    case "put": {
      const bag = C.items.get(a.into);
      if (!bag?.container || !p.inventory[a.into]) return { ok: false, message: "你身上冇可以裝嘢嘅容器。" };
      if (a.item === a.into) return { ok: false, message: "個袋點樣裝自己？" };
      const have = p.inventory[a.item] ?? 0;
      if (!have) return { ok: false, message: "你身上冇呢樣嘢。" };
      const n = count(a, have);
      const room = bagRoom(p, a.into);
      if (room.used + n > room.cap) return { ok: false, message: `${bag.name}裝唔落咁多（仲有 ${room.cap - room.used} 個位）。` };
      take(p, a.item, n);
      const bags = (p.bags ??= {});
      const inside = (bags[a.into] ??= {});
      inside[a.item] = (inside[a.item] ?? 0) + n;
      return { ok: true, message: `你將${n}件${itemName(a.item)}放入${bag.name}。` };
    }
    case "give": {
      const m = p.martial!;
      const money = a.item === "money";
      const have = money ? m.money : p.inventory[a.item] ?? 0;
      if (!have) return { ok: false, message: money ? "你身上冇錢。" : "你身上冇呢樣嘢。" };
      const n = money ? Math.max(1, Math.min(have, Math.floor(a.count ?? have))) : count(a, have);
      const what = money ? `${n}文錢` : `${n}件${itemName(a.item)}`;
      const npc = g.findNpc(p, a.target);
      const other = npc ? undefined : [...g.players.values()].find((o) => o.id !== p.id && o.character && o.x === p.x && o.y === p.y && o.character.name === a.target.trim());
      if (!npc && !other) return { ok: false, message: "呢度冇呢個人。" };
      if (npc?.def.beast && !C.items.get(a.item)?.food) return { ok: false, message: `${npc.def.name}對${what}冇興趣。` };
      if (money) m.money -= n; else take(p, a.item, n);
      if (other) {
        if (money) other.martial!.money += n; else other.inventory[a.item] = (other.inventory[a.item] ?? 0) + n;
        g.emit({ to: other.id, text: `${p.name}俾咗${what}你。` });
        g.emit({ at: [p.x, p.y], not: [p.id, other.id], text: `${p.name}俾咗${what}${other.name}。` });
        return { ok: true, message: `你俾咗${what}${other.name}。` };
      }
      const d = npc!.def;
      g.room(p, `${p.name}俾咗${what}${d.name}。`);
      g.react("give", p, { text: money ? "錢" : itemName(a.item) });
      return { ok: true, message: d.beast ? `${d.name}叼起${what}，搖咗兩下尾。` : `你俾咗${what}${d.name}。${d.name}收低咗，向你點點頭。` };
    }
    case "door": {
      const [dx, dy] = [DIRS[a.dir as DirId].dx, DIRS[a.dir as DirId].dy];
      const x = p.x + dx, y = p.y + dy;
      const t = g.world.get(x, y);
      if (!t.startsWith("door")) return { ok: false, message: "嗰邊冇門。" };
      const k = key(x, y);
      const locked = g.locks.has(k);
      const hasKey = Object.keys(p.inventory).some((id) => C.items.get(id)?.key && p.inventory[id] > 0);
      switch (a.op) {
        case "open":
          if (t === "door_open") return { ok: false, message: "道門已經開咗。" };
          if (locked) return { ok: false, message: hasKey ? "道門鎖住咗，先開鎖（unlock）。" : "道門鎖住咗。" };
          g.world.set(x, y, "door_open");
          break;
        case "close":
          if (t === "door") return { ok: false, message: "道門已經閂住咗。" };
          if ([...g.players.values()].some((o) => o.x === x && o.y === y)) return { ok: false, message: "門口有人企住。" };
          g.world.set(x, y, "door");
          break;
        case "lock":
          if (!hasKey) return { ok: false, message: "你冇鑰匙。" };
          if (t !== "door") return { ok: false, message: "要先閂門先鎖得。" };
          if (locked) return { ok: false, message: "道門已經鎖咗。" };
          g.locks.add(k);
          break;
        case "unlock":
          if (!hasKey) return { ok: false, message: "你冇鑰匙。" };
          if (!locked) return { ok: false, message: "道門冇鎖。" };
          g.locks.delete(k);
          break;
      }
      const verb = { open: "打開咗", close: "閂埋咗", lock: "鎖咗", unlock: "開咗鎖" }[a.op];
      g.room(p, `${p.name}${verb}${DIRS[a.dir as DirId].zh}面道門。`);
      return { ok: true, message: `你${verb}${DIRS[a.dir as DirId].zh}面道門。` };
    }
  }
  return undefined;
}
