// Blockverse room server (Cloudflare Workers + Durable Objects; owner 2026-12-15: an always-on host so a room never
// stops or forks). Each room is one Durable Object named by its code; it runs the very same HostSession and Game as a
// player's browser does (dist/shared), keeps the world in its storage, and moves time on only while someone is there.
import { Game } from "../dist/shared/game.js";
import { TICK_MS } from "../dist/shared/time.js";
import { HostSession } from "../dist/shared/protocol.js";
import { CURRENT_GEN } from "../dist/shared/world.js";

/** The server's own place in the room: a player with no character, kept out of the way, whose heartbeats move time. */
const HOST = "room-server";
/** Save the world every this many heartbeats while people are in (5 minutes), and whenever the last one leaves. */
const SAVE_EVERY = 150;

const CODE = /^[a-z0-9]{6}$/;

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const m = url.pathname.match(/^\/room\/([a-z0-9]+)$/);
    if (!m) return new Response("Blockverse room server", { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (!CODE.test(m[1])) return new Response("bad room code", { status: 400 });
    if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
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
    if (!meta) {
      const pass = (url.searchParams.get("pass") ?? "").slice(0, 20);
      if (url.searchParams.get("create") !== "1" || !pass) return false;
      const seed = (url.searchParams.get("seed") ?? "").slice(0, 40) || Math.random().toString(36).slice(2, 10);
      meta = { pass, seed, gen: CURRENT_GEN, created: Date.now() };
      await this.state.storage.put("meta", meta);
    }
    const save = await this.state.storage.get("save");
    this.game = save ? Game.load(save) : new Game(meta.seed, meta.gen);
    const host = this.game.players.get(HOST) ?? this.game.addPlayer(HOST, "江湖");
    host.x = 1_000_000; host.y = 1_000_000; // out of everyone's way
    // anyone still marked as here from before is away until they come back
    for (const p of this.game.players.values()) {
      if (p.id !== HOST && p.character && !p.away) this.game.apply({ type: "presence", player: p.id, online: false }, Date.now());
    }
    this.hs = new HostSession(this.game, HOST, () => {}, () => Date.now(), meta.pass);
    return true;
  }

  async fetch(req) {
    const url = new URL(req.url);
    if (!(await this.open(url))) return new Response("no such room", { status: 404 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    const link = wsLink(server);
    link.onClose(() => {}); // HostSession.accept sets the real handler
    this.hs.accept(link);
    this.startBeats();
    return new Response(null, { status: 101, webSocket: client });
  }

  startBeats() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      if (!this.hs.guests()) { this.stopBeats(); return; }
      this.hs.act({ type: "tick", player: HOST });
      if (++this.beats % SAVE_EVERY === 0) void this.save();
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
