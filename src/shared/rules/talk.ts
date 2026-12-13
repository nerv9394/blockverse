// Talking beyond the room (ES2 shout, chat channels, tell, whisper). What a player hides (tune, ignore) is up to
// their own screen: every event carries its `channel` and who it is `from`.
import type { Action, Game, Player, Result } from "../game.js";
import { SAY_MAX } from "../game.js";

import { t as tr } from "../i18n.js";
/** The channels anyone may use, and how they look. rumor hides who spoke. */
export const CHANNELS: Record<string, { name: string; anonymous?: boolean; team?: boolean }> = {
  chat: { name: "閒聊" },
  rumor: { name: "謠言", anonymous: true },
  team: { name: "隊伍", team: true },
};

const clean = (t: string) => String(t ?? "").replace(/\s+/g, " ").trim().slice(0, SAY_MAX);

export function talkRules(g: Game, p: Player, a: Action): Result | undefined {
  switch (a.type) {
    case "shout": {
      const text = clean(a.text);
      if (!text) return { ok: false, message: tr("你想喊什麼？") };
      g.emit({ text: tr("{0}大叫：「{1}」", p.name, text), not: [p.id], channel: "shout", from: p.id });
      g.secretCheck(p, text); // a word shouted is said too (叫衙役取石灰…)
      return { ok: true, message: tr("你大叫：「{0}」", text) };
    }
    case "channel": {
      const ch = CHANNELS[a.channel];
      const text = clean(a.text);
      if (!ch) return { ok: false, message: tr("沒有這個頻道。") };
      if (!text) return { ok: false, message: tr("你想說什麼？") };
      const who = ch.anonymous ? tr("某人") : p.name;
      const line = `【${tr(ch.name)}】${who}：${text}`;
      if (ch.team) {
        if (!p.team) return { ok: false, message: tr("你不在任何隊伍裡。") };
        for (const o of g.players.values()) if (o.team === p.team && o.id !== p.id) g.emit({ to: o.id, text: line, channel: a.channel, from: p.id });
      } else g.emit({ text: line, not: [p.id], channel: a.channel, from: ch.anonymous ? undefined : p.id });
      return { ok: true, message: tr("【{0}】你：{1}", tr(ch.name), text) };
    }
    case "tell": case "whisper": {
      const text = clean(a.text);
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && (x.name === a.target.trim() || x.id === a.target.trim()));
      if (!o) return { ok: false, message: tr("沒有這個玩家。") };
      if (!text) return { ok: false, message: tr("你想說什麼？") };
      if (a.type === "whisper") {
        if (o.x !== p.x || o.y !== p.y) return { ok: false, message: tr("{0}不在那裡。", o.name) };
        g.emit({ to: o.id, text: tr("{0}在你耳邊小聲說：「{1}」", p.name, text), channel: "tell", from: p.id });
        g.emit({ at: [p.x, p.y], not: [p.id, o.id], text: tr("{0}在{1}耳邊說了些悄悄話。", p.name, o.name) });
        return { ok: true, message: tr("你在{0}耳邊小聲說：「{1}」", o.name, text) };
      }
      g.emit({ to: o.id, text: tr("{0}告訴你：「{1}」", p.name, text), channel: "tell", from: p.id });
      return { ok: true, message: tr("你告訴{0}：「{1}」", o.name, text) };
    }
  }
  return undefined;
}
