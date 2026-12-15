// The room server (server/worker.js) run in Node with a fake Durable Object state and fake WebSockets.
import test from "node:test";
import assert from "node:assert/strict";
import { GuestSession } from "../dist/shared/protocol.js";

class FakeWS {
  constructor() { this.l = { message: [], close: [], error: [] }; this.other = null; this.open = true; }
  addEventListener(k, f) { this.l[k].push(f); }
  accept() {}
  send(s) { const o = this.other; if (o.open) queueMicrotask(() => o.l.message.forEach((f) => f({ data: s }))); }
  close() { if (!this.open) return; this.open = false; const o = this.other; o.open = false; queueMicrotask(() => { o.l.close.forEach((f) => f()); this.l.close.forEach((f) => f()); }); }
}
globalThis.WebSocketPair = class { constructor() { const a = new FakeWS(), b = new FakeWS(); a.other = b; b.other = a; this[0] = a; this[1] = b; } };
globalThis.Response = class { constructor(body, init = {}) { this.body = body; this.status = init.status ?? 200; this.webSocket = init.webSocket; } };

const { Room } = await import("../server/worker.js");

function storage() { const m = new Map(); return { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); }, m }; }
/** A client WebSocket as a Link for GuestSession. */
function clientLink(ws) {
  return {
    send: (msg) => ws.send(JSON.stringify(msg)),
    onMessage: (cb) => ws.addEventListener("message", (e) => cb(JSON.parse(e.data))),
    onClose: (cb) => ws.addEventListener("close", cb),
    close: () => ws.close(),
  };
}
const wait = (ms = 5) => new Promise((r) => setTimeout(r, ms));

test("room server: made with a password, keeps the world, refuses a wrong password, saves without the journal", async () => {
  const st = storage();
  const room = new Room({ storage: st });
  // no room yet and no create: 404
  assert.equal((await room.fetch({ url: "https://x/room/abc123" })).status, 404);
  // made on first visit with create + pass
  const r = await room.fetch({ url: "https://x/room/abc123?create=1&pass=pw&seed=hello" });
  assert.equal(r.status, 101);
  assert.equal(st.m.get("meta").pass, "pw");
  const ev = [];
  const g = new GuestSession(clientLink(r.webSocket), "guest-aaaaaa", "甲", (e) => ev.push(e), "pw");
  await wait();
  assert.ok(g.ready());
  g.act({ type: "create", name: "阿甲", race: "human", gender: "male", roll: 5 });
  await wait();
  assert.equal(room.game.players.get("guest-aaaaaa").character.name, "阿甲");
  assert.ok(!g.order.length || g.order[0] === "room-server");
  // a heartbeat moves time and reaches the guest
  const t0 = room.game.time;
  room.hs.act({ type: "tick", player: "room-server" });
  await wait();
  assert.equal(room.game.time, t0 + 1);
  assert.equal(g.game().time, t0 + 1);
  // wrong password
  const r2 = await room.fetch({ url: "https://x/room/abc123" });
  const ev2 = [];
  new GuestSession(clientLink(r2.webSocket), "guest-bbbbbb", "乙", (e) => ev2.push(e), "nope");
  await wait(400);
  assert.ok(ev2.some((e) => e.kind === "denied"));
  // saved without its journal, and a fresh object loads it back with the character
  await room.save();
  assert.deepEqual(st.m.get("save").journal, []);
  room.stopBeats();
  const again = new Room({ storage: st });
  const r3 = await again.fetch({ url: "https://x/room/abc123" });
  assert.equal(r3.status, 101);
  assert.equal(again.game.players.get("guest-aaaaaa").character.name, "阿甲");
  assert.ok(again.game.players.get("guest-aaaaaa").away, "marked away until they come back");
  again.stopBeats();
  g.close();
  await wait();
});
