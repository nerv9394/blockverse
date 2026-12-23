// Blockverse room server (Cloudflare Workers + Durable Objects; owner 2026-12-15: an always-on host so a room never
// stops or forks). Each room is one Durable Object named by its code; it runs the very same HostSession and Game as a
// player's browser does (dist/shared), keeps the world in its storage, and moves time on only while someone is there.
import { Game } from "../dist/shared/game.js";
import { TICK_MS } from "../dist/shared/time.js";
import { HostSession } from "../dist/shared/protocol.js";
import { CURRENT_GEN } from "../dist/shared/world.js";
import { C } from "../dist/shared/content.js";
import { Minds } from "./minds.js";
import { Counts, fromOf } from "./counts.js";
import { UNSAID } from "../dist/shared/data/unsaid.js";
import { LOCALE_EN } from "../dist/shared/data/locale_en.js";
// The server understands every language a player may type or replay a journal in (owner 2026-12-18: a character
// played in English failed 帶入 once the client began fetching the English dictionary only when chosen).
for (const [id, dict] of [["en", LOCALE_EN.dict]]) { const l = C.locales.get(id); if (l && !(l.dict && Object.keys(l.dict).length)) l.dict = dict; }

/** The server's own place in the room: a player with no character, kept out of the way, whose heartbeats move time. */
const HOST = "room-server";
/** Save the world every this many heartbeats while people are in (5 minutes), and whenever the last one leaves. */
const SAVE_EVERY = 150;
/** Who is in is counted every so many beats (server/counts.js). */
const COUNT_EVERY = 5;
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
    // what the people of the public world have learnt to say, for the developer to look over
    if (["/learned", "/learned/try", "/stats"].includes(url.pathname)) return env.ROOMS.get(env.ROOMS.idFromName(PUBLIC)).fetch(req);
    const m = url.pathname.match(/^\/room\/([a-z0-9]+)$/);
    if (!m) return new Response("Blockverse room server", { headers: { "content-type": "text/plain; charset=utf-8" } });
    if (!CODE.test(m[1])) return new Response("bad room code", { status: 400 });
    if (req.headers && req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req);
  },
};

const today = () => Math.floor(Date.now() / 86_400_000);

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
  constructor(state, env = {}) {
    this.state = state;
    this.env = env;
    this.minds = null;
    this.counts = null;
    this.game = null;
    this.hs = null;
    this.timer = null;
    this.beats = 0;
  }

  /** Load the room (or make it, when asked to with a password); false if there is no such room. */
  async open(url) {
    if (this.hs) return true;
    let meta = await this.state.storage.get("meta");
    const isPublic = ["/feedback", "/learned", "/learned/try", "/stats", `/room/${PUBLIC}`].includes(url.pathname);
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
    this.game.minds = false;
    // what people have learnt lies in a drawer of its own, apart from the world and its story
    this.game.learned = (this.public && (await this.state.storage.get("learned"))) || {};
    // lines the developer took back (data/unsaid.ts)
    for (const [id, l] of Object.entries(this.game.learned)) this.game.learned[id] = l.filter((x) => !UNSAID.includes(`${id}|${x.k}`));
    const heard = () => { if (this.minds) for (const w of this.game.wonders.splice(0)) void this.minds.think(this.game, w); };
    const hs = new HostSession(this.game, HOST, heard, () => Date.now(), meta.pass, false);
    if (this.public) {
      // with no AI, or its allowance used up, people still wonder: a player's own Chrome AI may then answer him alone (client/main.ts)
      this.minds = new Minds(this.env?.AI, this.state.storage, (a) => hs.act({ ...a, player: HOST }));
      await this.minds.open();
      this.counts = new Counts(this.state.storage);
      await this.counts.open();
      this.game.minds = true;
      this.game.mindDay = today();
    }
    for (const [k, v] of (await this.state.storage.get("keys")) ?? []) hs.keys.set(k, v);
    this.hs = hs;
    return true;
  }

  async fetch(req) {
    const url = new URL(req.url);
    if (!(await this.open(url))) return new Response("no such room", { status: 404 });
    if (url.pathname === "/feedback") return this.feedback();
    if (url.pathname === "/learned") return this.learnt();
    if (url.pathname === "/stats") { await this.count(0); return new Response(this.counts.text(), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } }); }
    if (url.pathname === "/learned/try") return new Response(await this.minds.tryOut(this.game, Number(url.searchParams.get("n") ?? 0)), { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
    if (req.headers && req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    const link = wsLink(server);
    link.from = fromOf(req.headers?.get("Origin"));
    if (this.public && this.hs.guests() >= PUBLIC_CAP) {
      link.send({ t: "denied", reason: `公開世界人滿了（上限 ${PUBLIC_CAP} 人），請稍後再來。` });
      setTimeout(() => link.close(), 300);
      return new Response(null, { status: 101, webSocket: client });
    }
    link.onClose(() => {}); // HostSession.accept sets the real handler
    this.hs.accept(link);
    if (this.counts) setTimeout(() => void this.count(0), 2_000); // one who is gone again at once was here too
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

  /** Every learnt line, by person: `npc|key`, the Chinese, the English. No names of players. */
  learnt() {
    const rows = Object.entries(this.game.learned).flatMap(([id, l]) => l.map((x) => `${id.startsWith("@") ? "（離線玩家）" : id}|${x.k}\t${x.zh}\t${x.en ?? ""}${x.by ? `\t${x.by.npc}：${x.by.zh}` : ""}`));
    return new Response([`學會的話：${rows.length} 句　AI：${this.minds?.awake() ? "開" : "停"}　今天想了 ${this.minds?.count.n ?? 0} 次`, ...rows].join("\n") + "\n", {
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }

  async count(sec) { for (const [uid, link] of this.hs.present()) await this.counts.see(uid, this.game.players.get(uid), link.from ?? "other", sec); }

  startBeats() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      if (!this.hs.guests()) { this.stopBeats(); return; }
      this.hs.act({ type: "tick", player: HOST });
      if (this.minds && this.game.mindDay !== today()) this.hs.act({ type: "minds", player: HOST, on: true, day: today() });
      // what players did is kept within DIRTY_SAVE beats (owner 2026-12-18: a note in the 意見箱 was gone on coming back:
      // a new deploy or an evicted room loses what was not yet written); quiet time still waits for SAVE_EVERY
      ++this.beats;
      if (this.counts && this.beats % COUNT_EVERY === 0) void this.count(COUNT_EVERY * TICK_MS / 1000);
      const dirty = this.game.journal.some((e) => e.a.type !== "tick"); // (someone asked, so a new answer is saved with it)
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
    if (this.hs) await this.state.storage.put("keys", [...this.hs.keys]);
    if (this.public) await this.state.storage.put("learned", this.game.learned);
    if (this.counts) await this.counts.save();
  }
}
