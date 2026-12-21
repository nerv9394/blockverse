// Blockverse room server (Cloudflare Workers + Durable Objects; owner 2026-12-15: an always-on host so a room never
// stops or forks). Each room is one Durable Object named by its code; it runs the very same HostSession and Game as a
// player's browser does (dist/shared), keeps the world in its storage, and moves time on only while someone is there.
import { Game } from "../dist/shared/game.js";
import { TICK_MS } from "../dist/shared/time.js";
import { HostSession } from "../dist/shared/protocol.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { C } from "../dist/shared/content.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
// The server understands every language a player may type or replay a journal in (owner 2026-12-18: a character
// played in English failed 帶入 once the client began fetching the English dictionary only when chosen).
for (const [id, dict] of [["en", LOCALE_EN.dict]]) { const l = C.locales.get(id); if (l && !(l.dict && Object.keys(l.dict).length)) l.dict = dict; }

/** The server's own place in the room: a player with no character, kept out of the way, whose heartbeats move time. */
const HOST = "room-server";
/** Save the world every this many heartbeats while people are in (5 minutes), and whenever the last one leaves. */
const SAVE_EVERY = 150;
const DIRTY_SAVE = 5; // beats (10 s) after something a player did

const CODE = /^[a-z0-9]{6}$/;
/** The public world (owner 2026-12-18): no password, made on its first visit, at most PUBLIC_CAP people in at once.
 *  Its world keeps the generation it was made with, so later updates never redraw its map. */
const PUBLIC = "public";
const PUBLIC_CAP = 50;
const PUBLIC_SEED = "fangcun";

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    // the public world's 意見箱, read-only, for the developer to check (bug reports and ideas)
    if (url.pathname === "/feedback") return env.ROOMS.get(env.ROOMS.idFromName(PUBLIC)).fetch(req);
    const m = url.pathname.match(/^\/room\/([a-z0-9]+)$/);
    if (!m) return new Response("Blockverse room server", { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (!CODE.test(m[1])) return new Response("bad room code", { status: 400 });
    if (req.headers && req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  },
};

/** A WebSocket as the protocol's Link (JSON messages). */
function wsLink(ws) {
  let onMsg = () => {};
  let onClose = () => {};
  let closed = false;
  const done = () => { if (!closed) { closed = true; onClose(); } };
  ws.addEventListener("message", (e) => {
    if (typeof e.data !== "string" || e.data.length > 1_000_000) return;
    let m;
    try { m = JSON.parse(e.data); } catch { return; }
    onMsg(m);
  });
  ws.addEventListener("close", done);
  ws.addEventListener("error", done);
  return {
    send(msg) { try { ws.send(JSON.stringify(msg)); } catch { done(); } },
    onMessage(cb) { onMsg = cb; },
    onClose(cb) { onClose = cb; },
    close() { try { ws.close(1000, "bye"); } catch { /* gone */ } done(); },
  };
}

export class Room {
  constructor(state) {
    this.state = state;
    this.game = null;
    this.hs = null;
    this.timer = null;
    this.beats = 0;
  }

  /** Load the room (or make it, when asked to with a password); false if there is no such room. */
  async open(url) {
    if (this.hs) return true;
    let meta = await this.state.storage.get("meta");
    const isPublic = url.pathname === "/feedback" || url.pathname === `/room/${PUBLIC}`;
    if (!meta && isPublic) {
      meta = { pass: "", seed: PUBLIC_SEED, gen: CURRENT_GEN, created: Date.now(), public: true };
      await this.state.storage.put("meta", meta);
    }
    if (!meta) {
      const pass = (url.searchParams.get("pass") ?? "").slice(0, 20);
      if (url.searchParams.get("create") !== "1" || !pass) return false;
      const seed = (url.searchParams.get("seed") ?? "").slice(0, 40) || Math.random().toString(36).slice(2, 10);
      meta = { pass, seed, gen: CURRENT_GEN, created: Date.now() };
      await this.state.storage.put("meta", meta);
    }
    const save = await this.state.storage.get("save");
    // every room, the public world too, moves up to the newest map on loading (owner 2026-12-21)
    this.game = save ? Game.upgrade(save) : new Game(meta.seed, CURRENT_GEN);
    if (meta.gen !== this.game.world.gen) { meta.gen = this.game.world.gen; await this.state.storage.put("meta", meta); }
    this.public = !!meta.public;
    this.game.public = this.public;
    const host = this.game.players.get(HOST) ?? this.game.addPlayer(HOST, "江湖");
    host.x = 1_000_000; host.y = 1_000_000; // out of everyone's way
    // anyone still marked as here from before is away until they come back
    for (const p of this.game.players.values()) {
      if (p.id !== HOST && p.character && !p.away) this.game.apply({ type: "presence", player: p.id, online: false }, Date.now());
    }
    this.hs = new HostSession(this.game, HOST, () => {}, () => Date.now(), meta.pass, false);
    return true;
  }

  async fetch(req) {
    const url = new URL(req.url);
    if (!(await this.open(url))) return new Response("no such room", { status: 404 });
    if (url.pathname === "/feedback") return this.feedback();
    if (req.headers && req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    const link = wsLink(server);
    if (this.public && this.hs.guests() >= PUBLIC_CAP) {
      link.send({ t: "denied", reason: `公開世界人滿了（上限 ${PUBLIC_CAP} 人），請稍後再來。` });
      setTimeout(() => link.close(), 300);
      return new Response(null, { status: 101, webSocket: client });
    }
    link.onClose(() => {}); // HostSession.accept sets the real handler
    this.hs.accept(link);
    this.startBeats();
    return new Response(null, { status: 101, webSocket: client });
  }

  /** Every note in the 意見箱 as plain text, oldest first (no names of who is online, nothing else of the world). */
  feedback() {
    const notes = this.game.board.map((n) => `#${n.id}\t${n.author}\t${n.kind ? `[${n.kind}] ` : ""}${n.title}\t${n.text}`);
    const head = `方寸江湖 公開世界 意見箱：${notes.length} 張（遊戲時間 ${this.game.time}）`;
    return new Response([head, ...notes].join("\n") + "\n", {
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": "*" },
    });
  }

  startBeats() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      if (!this.hs.guests()) { this.stopBeats(); return; }
      this.hs.act({ type: "tick", player: HOST });
      // what players did is kept within DIRTY_SAVE beats (owner 2026-12-18: a note in the 意見箱 was gone on coming back:
      // a new deploy or an evicted room loses what was not yet written); quiet time still waits for SAVE_EVERY
      ++this.beats;
      const dirty = this.game.journal.some((e) => e.a.type !== "tick");
      if (this.beats % SAVE_EVERY === 0 || (dirty && this.beats % DIRTY_SAVE === 0)) void this.save();
    }, TICK_MS);
  }

  stopBeats() {
    clearInterval(this.timer);
    this.timer = null;
    void this.save();
  }

  /** The world without its journal: the server is the authority here, and the journal would only grow. */
  async save() {
    this.game.journal.length = 0;
    const data = this.game.save();
    data.journal = [];
    await this.state.storage.put("save", data);
  }
}
