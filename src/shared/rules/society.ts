// Living among others (ES2 board, cestablish / ccmd clans, nick, keep, abandon, praise).
import { useArt } from "../skills.js";
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { SAY_MAX } from "../game.js";

/** A clan costs this much (文) to found; names are 2 to 8 characters. */
export const CLAN_COST = 5_000;
/** Most notes kept on a board. */
export const BOARD_MAX = 30;

const clean = (t: string, max = SAY_MAX) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export function societyRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  switch (a.type) {
    case "post": {
      if (!g.world.placeAt(p.x, p.y)?.text?.board) return { ok: false, message: "這裡沒有告示板。" };
      const title = clean(a.title, 20), text = clean(a.text);
      if (!title || !text) return { ok: false, message: "用法：post <標題> <內容>" };
      const id = (g.board[g.board.length - 1]?.id ?? 0) + 1;
      g.board.push({ id, author: p.name, title, text, time: g.time });
      while (g.board.length > BOARD_MAX) g.board.shift();
      g.room(p, `${p.name}在告示板上貼了一張告示。`);
      const notes = p.martial && (p.martial.skills.literate?.lv ?? 0) > 0 ? useArt(p.martial, "shufa", 1) : [];
      return { ok: true, message: `你貼了第 ${id} 號告示：「${title}」。${notes.length ? `\n${notes.join("\n")}` : ""}` };
    }
    case "clan": {
      const mine = p.clan ? g.clans.get(p.clan) : undefined;
      switch (a.op) {
        case "create": {
          const name = clean(a.name ?? "", 8);
          if ([...name].length < 2) return { ok: false, message: "幫派名要 2 至 8 個字。" };
          if (mine) return { ok: false, message: `你已經是${mine.name}的人了。` };
          if (g.clans.has(name)) return { ok: false, message: "這個名字已經有人用了。" };
          if (m.money < CLAN_COST) return { ok: false, message: `開幫要 ${CLAN_COST} 文（五十兩白銀）。` };
          m.money -= CLAN_COST;
          g.clans.set(name, { name, leader: p.id, members: [p.id], invited: [] });
          p.clan = name;
          g.emit({ text: `【江湖】${p.name}開山立派，創立了「${name}」！`, channel: "rumor" });
          return { ok: true, message: `你創立了「${name}」，自任幫主。` };
        }
        case "invite": {
          if (!mine || mine.leader !== p.id) return { ok: false, message: "只有幫主才能邀請人入幫。" };
          const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && x.name === (a.name ?? "").trim());
          if (!o) return { ok: false, message: "沒有這個玩家。" };
          if (!mine.invited.includes(o.id)) mine.invited.push(o.id);
          g.emit({ to: o.id, text: `${p.name}邀請你加入「${mine.name}」。答應就打：clan join ${mine.name}` });
          return { ok: true, message: `你邀請了${o.name}加入「${mine.name}」。` };
        }
        case "join": {
          const c = g.clans.get(clean(a.name ?? "", 8));
          if (!c) return { ok: false, message: "沒有這個幫派。" };
          if (mine) return { ok: false, message: `你已經是${mine.name}的人，要先 clan leave。` };
          if (!c.invited.includes(p.id)) return { ok: false, message: "幫主未邀請你。" };
          c.invited = c.invited.filter((x) => x !== p.id);
          c.members.push(p.id);
          p.clan = c.name;
          for (const id of c.members) if (id !== p.id) g.emit({ to: id, text: `${p.name}加入了「${c.name}」。` });
          return { ok: true, message: `你加入了「${c.name}」。` };
        }
        case "leave": {
          if (!mine) return { ok: false, message: "你沒有幫派。" };
          mine.members = mine.members.filter((x) => x !== p.id);
          delete p.clan;
          if (!mine.members.length) g.clans.delete(mine.name);
          else if (mine.leader === p.id) {
            mine.leader = mine.members[0];
            g.emit({ to: mine.leader, text: `你接任了「${mine.name}」幫主。` });
          }
          return { ok: true, message: `你離開了「${mine.name}」。` };
        }
        case "say": {
          if (!mine) return { ok: false, message: "你沒有幫派。" };
          const text = clean(a.name ?? "");
          if (!text) return { ok: false, message: "你想說什麼？" };
          for (const id of mine.members) if (id !== p.id) g.emit({ to: id, text: `【${mine.name}】${p.name}：${text}`, channel: "clan", from: p.id });
          return { ok: true, message: `【${mine.name}】你：${text}` };
        }
      }
      return undefined;
    }
    case "nick": {
      const nick = clean(a.nick, 8);
      if (!nick) { delete p.nick; return { ok: true, message: "你不再用綽號。" }; }
      p.nick = nick;
      return { ok: true, message: `你的綽號現在是「${nick}」。` };
    }
    case "keep": {
      if (!C.items.has(a.item)) return { ok: false, message: "沒有這樣東西。" };
      const list = new Set(p.keep ?? []);
      if (a.on) list.add(a.item); else list.delete(a.item);
      p.keep = [...list];
      if (!p.keep.length) delete p.keep;
      return { ok: true, message: a.on ? `你會保留${C.items.get(a.item)!.name}：不會賣出，也不會跟著 drop all 放下。` : `你不再特別保留${C.items.get(a.item)!.name}。` };
    }
    case "abandon": {
      const s = C.skills.get(a.skill);
      if (!m.skills[a.skill]) return { ok: false, message: "你不會這門武功。" };
      if (a.confirm !== s?.name && a.confirm !== a.skill) return { ok: false, message: `放棄了就不能回頭。確定的話請打：abandon ${a.skill} ${s?.name ?? a.skill}` };
      delete m.skills[a.skill];
      for (const [b, sp] of Object.entries(m.enabled)) if (sp === a.skill || b === a.skill) delete m.enabled[b];
      return { ok: true, message: `你將${s?.name ?? a.skill}忘記得一乾二淨。` };
    }
    case "praise": {
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && x.name === a.target.trim());
      if (!o) return { ok: false, message: "沒有這個玩家。" };
      if (o.praise?.includes(p.id)) return { ok: false, message: `你已經讚過${o.name}。` };
      (o.praise ??= []).push(p.id);
      g.emit({ to: o.id, text: `${p.name}讚你是條好漢！` });
      return { ok: true, message: `你公開稱讚${o.name}。` };
    }
  }
  return undefined;
}
