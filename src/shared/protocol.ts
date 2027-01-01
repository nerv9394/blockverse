// Host-in-client multiplayer. The host's game is the authority: guests send actions,
// the host checks them with the shared rules and broadcasts the ones that succeed,
// and every guest applies the same actions in the same order to its own copy.
// A Link is any message pipe (WebRTC data channel, or an in-memory pair in tests).
import { Game, oneLine, type Action, type GameEvent, type Player, type SaveData } from "./game.js";
import { verifyImport, type ImportRequest } from "./journal.js";

import { t as tr } from "./i18n.js";
export interface Link {
  send(msg: Msg): void;
  onMessage(cb: (msg: Msg) => void): void;
  onClose(cb: () => void): void;
  close(): void;
}

export type ChatKind = "say" | "emote";

export type Msg =
  // guest -> host
  /** `pass`: the room's password. `mine`: the guest's own copy of its character from its saved copy of this room's world
   *  (shared rooms), with when it last acted there, so a branch played apart is not lost. */
  | { t: "hello"; uid: string; name: string; pass?: string; mine?: Player; key?: string }
  | { t: "action"; action: Action }
  | { t: "import"; req: ImportRequest }
  | { t: "chat"; kind: ChatKind; text: string }
  // host -> guest
  | { t: "welcome"; you: string; save: SaveData }
  | { t: "join"; uid: string; name: string }
  | { t: "applied"; action: Action; time: number; message?: string }
  | { t: "fail"; message: string }
  | { t: "said"; from: string; kind: ChatKind; text: string; x: number; y: number }
  | { t: "notice"; text: string }
  | { t: "verdict"; ok: boolean; reason?: string }
  /** Refused at the door (wrong password): do not try again by yourself. */
  | { t: "denied"; reason: string }
  /** Who is in the room, in the order they would take over if the host leaves (the host first). */
  | { t: "roster"; order: string[] };

export type SessionEvent =
  | { kind: "ready" }
  | { kind: "applied"; action: Action; mine: boolean; message?: string; events?: GameEvent[] }
  | { kind: "fail"; message: string }
  | { kind: "said"; from: string; chat: ChatKind; text: string; x: number; y: number }
  | { kind: "notice"; text: string }
  | { kind: "verdict"; ok: boolean; reason?: string }
  | { kind: "denied"; reason: string }
  | { kind: "closed" };

/** What the client UI talks to, whether it is the host or a guest. */
export interface Session {
  readonly me: string;
  game(): Game;
  act(a: Action): void;
  chat(kind: ChatKind, text: string): void;
  close(): void;
}

const CHAT_MAX = 200;
/** What a guest may ask for: all that is his own to do. Not what only the host says (HOST_ONLY); every action stands in one of the two (tested: until 2026-12-27 a guest could not read a 話本, use a 法寶, hire, ride or fish). */
export const HOST_ONLY = ["tick", "admit", "restore", "presence", "minds", "utter", "away"];
export const GUEST_ACTIONS = new Set<Action["type"]>(["guest", "wayside", "move", "dig", "place", "craft", "create", "describe", "scene", "retire", "last", "dazuo", "tuna", "sleep", "campfire", "home", "stance", "sigil", "haggle", "trade", "array", "halt", "ask", "apprentice", "farewell", "learn", "practice", "enable", "kill", "fight", "jiali", "exert",
  "buy", "sell", "deposit", "withdraw", "wield", "wear", "unwield", "remove", "temper", "trial", "melee", "night", "picture", "think", "dream", "gift", "eat",
  "quest", "report", "giveup", "dare", "say", "emote", "social",
  "get", "drop", "put", "give", "offer", "deal", "door", "perform", "allyfight", "answer", "choose", "fill",
  "follow", "team", "guard", "charge", "wimpy",
  "shout", "channel", "tell", "whisper",
  "backstab", "berserk", "sneak", "steal", "search", "study", "heal",
  "exam", "teach", "stand", "saga", "use", "hire", "unhire", "tame", "beast", "travel", "ferry", "fly", "transform", "breakthrough", "recall",
  "recruit", "dismiss", "siege", "retreat", "cricket", "gamble", "fish", "buythrone", "tax", "abdicate",
  "post", "clan", "nick", "keep", "abandon", "praise"]);

export class HostSession implements Session {
  readonly me: string;
  private links = new Map<string, Link>();
  /** Each guest's own secret, set on his first visit and never sent to anyone: a player's id is seen by all, so without it anyone could come in
   *  as someone who is offline. */
  readonly keys = new Map<string, string>();
  /** The room's password ("" = none, as in older rooms). */
  private pass: string;

  constructor(private g: Game, me: string, private emit: (e: SessionEvent) => void, private clock: () => number, pass = "", private takeCopies = true) {
    this.me = me;
    this.pass = pass;
  }

  /** Who would take over, in order: the host, then guests by the time they came in. */
  roster(): string[] { return [this.me, ...this.links.keys()]; }

  game(): Game { return this.g; }
  guests(): number { return this.links.size; }
  /** Who is in, and by which link. */
  present(): [string, Link][] { return [...this.links]; }

  act(a: Action): void {
    const r = this.g.apply({ ...a, player: this.me } as Action, this.clock());
    if (!r.ok) { if (a.type !== "tick") this.emit({ kind: "fail", message: r.message ?? tr("做不到。") }); return; }
    this.emit({ kind: "applied", action: a, mine: true, message: r.message, events: r.events });
    this.broadcast({ t: "applied", action: { ...a, player: this.me } as Action, time: this.now() });
  }

  chat(kind: ChatKind, text: string): void { this.say(this.me, kind, text); }

  /** A guest connected. Nothing is trusted until its hello. */
  accept(link: Link): void {
    let uid: string | null = null;
    link.onMessage((m) => {
      if (!m || typeof m !== "object") return; // hand-made nonsense
      if (!uid) {
        if (m.t !== "hello" || !/^[a-z0-9-]{6,40}$/i.test(m.uid) || this.links.has(m.uid) || m.uid === this.me) { link.close(); return; }
        if (this.pass && m.pass !== this.pass) { link.send({ t: "denied", reason: tr("密碼不對。") }); setTimeout(() => link.close(), 300); return; } // let the word arrive first
        const kept = this.keys.get(m.uid), key = typeof m.key === "string" && /^[a-z0-9]{16,64}$/.test(m.key) ? m.key : "";
        if (kept && kept !== key) { link.send({ t: "denied", reason: tr("這個身份屬於另一部裝置，不能用它進來。") }); setTimeout(() => link.close(), 300); return; }
        if (key) this.keys.set(m.uid, key);
        uid = m.uid;
        this.links.set(uid, link);
        const fresh = !this.g.players.has(uid);
        const p = this.g.addPlayer(uid, String(m.name).slice(0, 8) || tr("旅人"));
        if (fresh) this.broadcast({ t: "join", uid, name: p.name }, uid);
        if (p.away) this.hostAction({ type: "presence", player: uid, online: true }, uid); // before the welcome, which carries it
        link.send({ t: "welcome", you: uid, save: this.g.save(true) });
        // a branch played apart: their own newer copy of their character wins (nobody else's is touched)
        // (owner 2026-12-21: 「入咗人地世界再改能力值有可能？」): a copy is the guest's own file, so it must pass 評定 like a
        // character brought in; and the room server, always the host, never had a branch apart, so it takes no copies at all
        const mine = m.mine;
        if (this.takeCopies && mine && mine.character && typeof mine.last === "number" && mine.last > (p.last ?? -1)
          && !mine.dream && verifyImport({ seed: "", playerId: uid, journal: [], claim: structuredClone(mine) }).ok) {
          this.hostAction({ type: "restore", player: uid, name: mine.character.name, character: mine.character, inventory: mine.inventory ?? {},
            martial: mine.martial, x: mine.x, y: mine.y, last: mine.last });
        }
        this.notice(tr("{0}連線了進來。", p.character?.name ?? tr("一位新來的旅人")));
        this.sendRoster();
        return;
      }
      this.fromGuest(uid, link, m);
    });
    link.onClose(() => {
      if (!uid || this.links.get(uid) !== link) return;
      this.links.delete(uid);
      this.sendRoster();
      this.notice(tr("{0}離線了。", this.g.players.get(uid)?.name ?? tr("有人")));
      if (this.g.players.get(uid)?.character) this.hostAction({ type: "presence", player: uid, online: false });
    });
  }

  /** An action the host itself applies for someone (presence): applied here and sent to everyone. */
  private hostAction(a: Action, except?: string): void {
    const r = this.g.apply(a, this.clock());
    if (!r.ok) return;
    this.broadcast({ t: "applied", action: a, time: this.now() }, except);
    this.emit({ kind: "applied", action: a, mine: false, events: r.events });
  }

  close(): void {
    for (const l of this.links.values()) l.close();
    this.links.clear();
  }

  private fromGuest(uid: string, link: Link, m: Msg): void {
    switch (m.t) {
      case "action": {
        if (!m.action || !GUEST_ACTIONS.has(m.action.type)) return;
        const a = { ...m.action, player: uid } as Action;
        // a hand-made action that trips a rule must not bring the room down
        let r: ReturnType<Game["apply"]>;
        try { r = this.g.apply(a, this.clock()); } catch { link.send({ t: "fail", message: tr("做不到。") }); return; }
        if (!r.ok) { link.send({ t: "fail", message: r.message ?? tr("做不到。") }); return; }
        link.send({ t: "applied", action: a, time: this.now(), message: r.message });
        this.broadcast({ t: "applied", action: a, time: this.now() }, uid);
        this.emit({ kind: "applied", action: a, mine: false, events: r.events });
        break;
      }
      case "chat": this.say(uid, m.kind, m.text); break;
      case "import": {
        const p = this.g.players.get(uid);
        if (p?.character) { link.send({ t: "verdict", ok: false, reason: tr("你在這個世界已經有角色。") }); return; }
        // the public world takes new characters only (owner 2026-12-18): replays of old journals break with every update
        if (this.g.public) { link.send({ t: "verdict", ok: false, reason: tr("公開世界只能建立新角色。") }); return; }
        const v = verifyImport(m.req);
        if (!v.ok) { link.send({ t: "verdict", ok: false, reason: v.reason }); return; }
        if (this.g.imports.has(v.hash)) { link.send({ t: "verdict", ok: false, reason: tr("這個角色已經帶入過這個世界。") }); return; }
        const a: Action = { type: "admit", player: uid, name: v.player.character!.name, character: v.player.character!, inventory: v.player.inventory, martial: v.player.martial };
        const r = this.g.apply(a, this.clock());
        if (!r.ok) { link.send({ t: "verdict", ok: false, reason: r.message }); return; }
        this.g.imports.add(v.hash);
        link.send({ t: "verdict", ok: true });
        link.send({ t: "applied", action: a, time: this.now(), message: r.message });
        this.broadcast({ t: "applied", action: a, time: this.now() }, uid);
        this.emit({ kind: "applied", action: a, mine: false, events: r.events });
        break;
      }
    }
  }

  private say(uid: string, kind: ChatKind, text: string): void {
    const p = this.g.players.get(uid);
    const clean = oneLine(text, CHAT_MAX);
    if (!p?.character || !clean || (kind !== "say" && kind !== "emote")) return;
    const msg: Msg = { t: "said", from: p.character.name, kind, text: clean, x: p.x, y: p.y };
    this.broadcast(msg);
    this.emit({ kind: "said", from: msg.from, chat: kind, text: clean, x: p.x, y: p.y });
  }

  private sendRoster(): void { this.broadcast({ t: "roster", order: this.roster() }); }

  private notice(text: string): void {
    this.broadcast({ t: "notice", text });
    this.emit({ kind: "notice", text });
  }

  private broadcast(m: Msg, except?: string): void {
    for (const [uid, l] of this.links) if (uid !== except) l.send(m);
  }

  private now(): number { return this.clock(); }
}

export class GuestSession implements Session {
  readonly me: string;
  private g: Game | null = null;

  /** Who takes over if the host leaves (the host first), as last told. */
  order: string[] = [];
  private denied = false;

  constructor(private link: Link, uid: string, name: string, private emit: (e: SessionEvent) => void, pass?: string, mine?: Player, key?: string) {
    this.me = uid;
    link.onMessage((m) => this.onMessage(m));
    link.onClose(() => { if (!this.denied) emit({ kind: "closed" }); });
    link.send({ t: "hello", uid, name, pass, mine, key });
  }

  game(): Game {
    if (!this.g) throw new Error("not ready");
    return this.g;
  }
  ready(): boolean { return !!this.g; }

  act(a: Action): void { this.link.send({ t: "action", action: { ...a, player: this.me } as Action }); }
  chat(kind: ChatKind, text: string): void { this.link.send({ t: "chat", kind, text }); }
  requestImport(req: ImportRequest): void { this.link.send({ t: "import", req }); }
  close(): void { this.link.close(); }

  private onMessage(m: Msg): void {
    switch (m.t) {
      case "welcome": this.g = Game.load(m.save); this.emit({ kind: "ready" }); break;
      case "join": this.g?.addPlayer(m.uid, m.name); break;
      case "applied": {
        if (!this.g) return;
        const r = this.g.apply(m.action, m.time);
        this.emit({ kind: "applied", action: m.action, mine: m.action.player === this.me, message: m.message, events: r.events });
        break;
      }
      case "fail": this.emit({ kind: "fail", message: m.message }); break;
      case "said": this.emit({ kind: "said", from: m.from, chat: m.kind, text: m.text, x: m.x, y: m.y }); break;
      case "notice": this.emit({ kind: "notice", text: m.text }); break;
      case "verdict": this.emit({ kind: "verdict", ok: m.ok, reason: m.reason }); break;
      case "denied": this.denied = true; this.emit({ kind: "denied", reason: m.reason }); break;
      case "roster": if (Array.isArray(m.order)) this.order = m.order.filter((x) => typeof x === "string"); break;
    }
  }
}

/** Single-player: the same Session interface over a local game, so the UI has one code path. */
export class LocalSession implements Session {
  readonly me: string;
  constructor(private g: Game, me: string, private emit: (e: SessionEvent) => void, private clock: () => number) { this.me = me; }
  game(): Game { return this.g; }
  act(a: Action): void {
    const r = this.g.apply({ ...a, player: this.me } as Action, this.clock());
    if (!r.ok) { if (a.type !== "tick") this.emit({ kind: "fail", message: r.message ?? tr("做不到。") }); }
    else this.emit({ kind: "applied", action: a, mine: true, message: r.message, events: r.events });
  }
  chat(kind: ChatKind, text: string): void {
    const p = this.g.players.get(this.me);
    if (p?.character) this.emit({ kind: "said", from: p.character.name, chat: kind, text, x: p.x, y: p.y });
  }
  close(): void { /* nothing */ }
}
