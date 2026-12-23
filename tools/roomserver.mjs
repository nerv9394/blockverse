// The room server (server/worker.js) run on this machine, for trying online rooms in a browser without Cloudflare:
//   node tools/roomserver.mjs [port 8791]      then in the page: localStorage["blockverse.server"] = "http://localhost:8791"
// Rooms live in memory only. A bare WebSocket (RFC 6455, text frames) is written here, so nothing has to be installed.
import http from "node:http";
import { createHash } from "node:crypto";

class End { // one end of a pair; the worker holds one, the socket below feeds the other
  constructor() { this.l = { message: [], close: [], error: [] }; this.open = true; }
  addEventListener(k, f) { this.l[k]?.push(f); }
  accept() {}
  send(s) { if (this.open) queueMicrotask(() => this.other.l.message.forEach((f) => f({ data: s }))); }
  close() { if (!this.open) return; this.open = this.other.open = false; queueMicrotask(() => { for (const e of [this, this.other]) e.l.close.forEach((f) => f()); }); }
}
globalThis.WebSocketPair = class { constructor() { this[0] = new End(); this[1] = new End(); this[0].other = this[1]; this[1].other = this[0]; } };
globalThis.Response = class { constructor(body, init = {}) { this.body = body; this.status = init.status ?? 200; this.webSocket = init.webSocket; } };
const { Room } = await import("../server/worker.js");

// FAKE_AI=1: a stand-in for Workers AI, to try learnt answers (rules/minds.ts) in a browser
let asked = 0;
const fakeAi = { run: async (_m, q) => {
  await new Promise((r) => setTimeout(r, 400));
  const by = q.messages[1].content.match(/旁邊的人：\n- (.+?)：/)?.[1], n = ++asked;
  return { choices: [{ message: { content: JSON.stringify({ zh: `$N想了好一會兒：「這話問得新鮮，是第${n}回。」`, en: `$N thinks for a while: "A fresh question, number ${n}."`, mood: 0, by: by && n % 2 ? { name: by, zh: `$N在旁邊笑了：「又來了。」`, en: `$N laughs nearby: "There he goes."` } : null }) } }] };
} };

const rooms = new Map();
const room = (code) => {
  if (!rooms.has(code)) { const m = new Map(); rooms.set(code, new Room({ storage: { get: async (k) => structuredClone(m.get(k)), put: async (k, v) => { m.set(k, structuredClone(v)); } } }, process.env.FAKE_AI ? { AI: fakeAi } : {})); }
  return rooms.get(code);
};
function frame(text) {
  const b = Buffer.from(text), n = b.length;
  const h = n < 126 ? Buffer.from([0x81, n]) : n < 65536 ? Buffer.from([0x81, 126, n >> 8, n & 255]) : Buffer.alloc(10);
  if (n >= 65536) { h[0] = 0x81; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); }
  return Buffer.concat([h, b]);
}
const server = http.createServer(async (req, res) => {
  const r = ["/feedback", "/stats"].includes(req.url) ? await room("public").fetch({ url: `http://x${req.url}` }) : { status: 200, body: "room server" };
  res.writeHead(r.status, { "content-type": "text/plain; charset=utf-8" }); res.end(r.body);
});
server.on("upgrade", async (req, sock) => {
  sock.on("error", () => {});
  const code = req.url.match(/^\/room\/([a-z0-9]{6})/)?.[1];
  const r = code && await room(code).fetch({ url: `http://x${req.url}` });
  if (!r || r.status !== 101) { sock.end("HTTP/1.1 404 Not Found\r\n\r\n"); return; }
  const accept = createHash("sha1").update(req.headers["sec-websocket-key"] + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64");
  sock.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
  const ws = r.webSocket;
  ws.addEventListener("message", (e) => sock.write(frame(e.data)));
  ws.addEventListener("close", () => sock.end());
  let buf = Buffer.alloc(0), parts = [];
  sock.on("data", (d) => {
    buf = Buffer.concat([buf, d]);
    for (;;) {
      if (buf.length < 2) return;
      let n = buf[1] & 127, at = 2;
      if (n === 126) { if (buf.length < 4) return; n = buf.readUInt16BE(2); at = 4; }
      else if (n === 127) { if (buf.length < 10) return; n = Number(buf.readBigUInt64BE(2)); at = 10; }
      if (buf.length < at + 4 + n) return;
      const mask = buf.subarray(at, at + 4), body = Buffer.from(buf.subarray(at + 4, at + 4 + n)), op = buf[0] & 15, fin = buf[0] & 128;
      for (let i = 0; i < n; i++) body[i] ^= mask[i & 3];
      buf = buf.subarray(at + 4 + n);
      if (op === 8) { ws.close(); return; }
      if (op > 2) continue;
      parts.push(body);
      if (fin) { ws.send(Buffer.concat(parts).toString()); parts = []; }
    }
  });
  sock.on("close", () => ws.close());
});
const port = Number(process.argv[2] ?? 8791);
server.listen(port, () => console.log(`room server on http://localhost:${port}`));
