// Living among others (ES2 board, cestablish / ccmd clans, nick, keep, abandon, praise).
import { useArt } from "../skills.js";
import { C } from "../content.js";
import type { Action, Game, Player, Result } from "../game.js";
import { NOTE_KINDS, SAY_MAX, oneLine } from "../game.js";

import { t as tr } from "../i18n.js";
/** A clan costs this much (文) to found; names are 2 to 8 characters. */
export const CLAN_COST = 5_000;
/** Most notes kept on a board. */
export const BOARD_MAX = 30;
/** Most notes kept in the public world's 意見箱 (owner 2026-12-18: bug reports and ideas, read by the developer). */
export const PUBLIC_BOARD_MAX = 500;

/** What the box under the banyan is in this world: the 意見箱 in the public world, a 留言箱 everywhere else. */
export function boxName(g: { public: boolean }): string { return g.public ? "意見箱" : "留言箱"; }

/** The line on the box itself, saying plainly what it is for. */
export function boxNote(g: { public: boolean }): string {
  return g.public
    ? "樹上掛著【意見箱】：只有這個箱子是給大家報 bug、說哪裡要修、提改善意見的，開發者會來看。（read 看，post <標題> <內容> 投進去）"
    : "樹上掛著【留言箱】：給這個世界裡的人留言用的。報 bug、提改善意見，請到公開世界的意見箱（☰ →「公開世界」）。（read 看，post <標題> <內容> 留言）";
}

const clean = (t: string, max = SAY_MAX) => oneLine(t, max);

export function societyRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  switch (a.type) {
    case "post": {
      if (!g.world.placeAt(p.x, p.y)?.text?.board) return { ok: false, message: tr("這裡沒有留言箱。") };
      const title = clean(a.title, 20), text = clean(a.text, g.public ? 300 : SAY_MAX);
      if (!title || !text) return { ok: false, message: tr("用法：post <標題> <內容>") };
      const id = (g.board[g.board.length - 1]?.id ?? 0) + 1;
      const kind = (NOTE_KINDS as readonly string[]).includes(a.kind ?? "") ? a.kind : undefined;
      g.board.push({ id, author: p.name, title, text, time: g.time, ...(kind ? { kind } : {}) });
      while (g.board.length > (g.public ? PUBLIC_BOARD_MAX : BOARD_MAX)) g.board.shift();
      g.room(p, tr("{0}往{1}裡投了一張字條。", p.name, tr(boxName(g))));
      const notes = p.martial && (p.martial.skills.literate?.lv ?? 0) > 0 ? useArt(p.martial, "shufa", 1, p.character) : [];
      return { ok: true, message: tr("你往{0}裡投了第 {1} 號字條：「{2}」。{3}", tr(boxName(g)), id, title, notes.length ? `\n${notes.join("\n")}` : "") };
    }
    case "clan": {
      const mine = p.clan ? g.clans.get(p.clan) : undefined;
      switch (a.op) {
        case "create": {
          const name = clean(a.name ?? "", 8);
          if ([...name].length < 2) return { ok: false, message: tr("幫派名要 2 至 8 個字。") };
          if (mine) return { ok: false, message: tr("你已經是{0}的人了。", mine.name) };
          if (g.clans.has(name)) return { ok: false, message: tr("這個名字已經有人用了。") };
          if (m.money < CLAN_COST) return { ok: false, message: tr("開幫要 {0} 文（五十兩白銀）。", CLAN_COST) };
          m.money -= CLAN_COST;
          g.clans.set(name, { name, leader: p.id, members: [p.id], invited: [] });
          p.clan = name;
          g.emit({ text: tr("【江湖】{0}開山立派，創立了「{1}」！", p.name, name), channel: "rumor" });
          return { ok: true, message: tr("你創立了「{0}」，自任幫主。", name) };
        }
        case "invite": {
          if (!mine || mine.leader !== p.id) return { ok: false, message: tr("只有幫主才能邀請人入幫。") };
          const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && x.name === (a.name ?? "").trim());
          if (!o) return { ok: false, message: tr("沒有這個玩家。") };
          if (!mine.invited.includes(o.id)) mine.invited.push(o.id);
          g.emit({ to: o.id, text: tr("{0}邀請你加入「{1}」。答應就打：clan join {2}", p.name, mine.name, mine.name) });
          return { ok: true, message: tr("你邀請了{0}加入「{1}」。", o.name, mine.name) };
        }
        case "join": {
          const c = g.clans.get(clean(a.name ?? "", 8));
          if (!c) return { ok: false, message: tr("沒有這個幫派。") };
          if (mine) return { ok: false, message: tr("你已經是{0}的人，要先 clan leave。", mine.name) };
          if (!c.invited.includes(p.id)) return { ok: false, message: tr("幫主未邀請你。") };
          c.invited = c.invited.filter((x) => x !== p.id);
          c.members.push(p.id);
          p.clan = c.name;
          for (const id of c.members) if (id !== p.id) g.emit({ to: id, text: tr("{0}加入了「{1}」。", p.name, c.name) });
          return { ok: true, message: tr("你加入了「{0}」。", c.name) };
        }
        case "leave": {
          if (!mine) return { ok: false, message: tr("你沒有幫派。") };
          mine.members = mine.members.filter((x) => x !== p.id);
          delete p.clan;
          if (!mine.members.length) g.clans.delete(mine.name);
          else if (mine.leader === p.id) {
            mine.leader = mine.members[0];
            g.emit({ to: mine.leader, text: tr("你接任了「{0}」幫主。", mine.name) });
          }
          return { ok: true, message: tr("你離開了「{0}」。", mine.name) };
        }
        case "say": {
          if (!mine) return { ok: false, message: tr("你沒有幫派。") };
          const text = clean(a.name ?? "");
          if (!text) return { ok: false, message: tr("你想說什麼？") };
          for (const id of mine.members) if (id !== p.id) g.emit({ to: id, text: `【${mine.name}】${p.name}：${text}`, channel: "clan", from: p.id });
          return { ok: true, message: tr("【{0}】你：{1}", mine.name, text) };
        }
      }
      return undefined;
    }
    case "nick": {
      const nick = clean(a.nick, 8);
      if (!nick) { delete p.nick; return { ok: true, message: tr("你不再用綽號。") }; }
      p.nick = nick;
      return { ok: true, message: tr("你的綽號現在是「{0}」。", nick) };
    }
    case "keep": {
      if (!C.items.has(a.item)) return { ok: false, message: tr("沒有這樣東西。") };
      const list = new Set(p.keep ?? []);
      if (a.on) list.add(a.item); else list.delete(a.item);
      p.keep = [...list];
      if (!p.keep.length) delete p.keep;
      return { ok: true, message: a.on ? tr("你會保留{0}：不會賣出，也不會跟著 drop all 放下。", C.items.get(a.item)!.name) : tr("你不再特別保留{0}。", C.items.get(a.item)!.name) };
    }
    case "abandon": {
      const s = C.skills.get(a.skill);
      if (!m.skills[a.skill]) return { ok: false, message: tr("你不會這門武功。") };
      if (a.confirm !== s?.name && a.confirm !== a.skill) return { ok: false, message: tr("放棄了就不能回頭。確定的話請打：abandon {0} {1}", a.skill, s?.name ?? a.skill) };
      delete m.skills[a.skill];
      for (const [b, sp] of Object.entries(m.enabled)) if (sp === a.skill || b === a.skill) delete m.enabled[b];
      return { ok: true, message: tr("你將{0}忘記得一乾二淨。", s?.name ?? a.skill) };
    }
    case "praise": {
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && x.name === a.target.trim());
      if (!o) return { ok: false, message: tr("沒有這個玩家。") };
      if (o.praise?.includes(p.id)) return { ok: false, message: tr("你已經讚過{0}。", o.name) };
      (o.praise ??= []).push(p.id);
      g.emit({ to: o.id, text: tr("{0}讚你是條好漢！", p.name) });
      return { ok: true, message: tr("你公開稱讚{0}。", o.name) };
    }
  }
  return undefined;
}
