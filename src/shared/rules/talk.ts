// Talking beyond the room (ES2 shout, chat channels, tell, whisper). What a player hides (tune, ignore) is up to
// their own screen: every event carries its `channel` and who it is `from`.
import type { Action, Game, Player, Result } from "../game.js";
import { SAY_MAX } from "../game.js";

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
      if (!text) return { ok: false, message: "你想叫咩？" };
      g.emit({ text: `${p.name}大叫：「${text}」`, not: [p.id], channel: "shout", from: p.id });
      return { ok: true, message: `你大叫：「${text}」` };
    }
    case "channel": {
      const ch = CHANNELS[a.channel];
      const text = clean(a.text);
      if (!ch) return { ok: false, message: "冇呢個頻道。" };
      if (!text) return { ok: false, message: "你想講咩？" };
      const who = ch.anonymous ? "某人" : p.name;
      const line = `【${ch.name}】${who}：${text}`;
      if (ch.team) {
        if (!p.team) return { ok: false, message: "你唔喺任何隊伍入面。" };
        for (const o of g.players.values()) if (o.team === p.team && o.id !== p.id) g.emit({ to: o.id, text: line, channel: a.channel, from: p.id });
      } else g.emit({ text: line, not: [p.id], channel: a.channel, from: ch.anonymous ? undefined : p.id });
      return { ok: true, message: `【${ch.name}】你：${text}` };
    }
    case "tell": case "whisper": {
      const text = clean(a.text);
      const o = [...g.players.values()].find((x) => x.id !== p.id && x.character && (x.name === a.target.trim() || x.id === a.target.trim()));
      if (!o) return { ok: false, message: "冇呢個玩家。" };
      if (!text) return { ok: false, message: "你想講咩？" };
      if (a.type === "whisper") {
        if (o.x !== p.x || o.y !== p.y) return { ok: false, message: `${o.name}唔喺度。` };
        g.emit({ to: o.id, text: `${p.name}喺你耳邊細細聲講：「${text}」`, channel: "tell", from: p.id });
        g.emit({ at: [p.x, p.y], not: [p.id, o.id], text: `${p.name}喺${o.name}耳邊講咗啲悄悄話。` });
        return { ok: true, message: `你喺${o.name}耳邊細細聲講：「${text}」` };
      }
      g.emit({ to: o.id, text: `${p.name}話俾你知：「${text}」`, channel: "tell", from: p.id });
      return { ok: true, message: `你話俾${o.name}知：「${text}」` };
    }
  }
  return undefined;
}
