// WebRTC links through PeerJS (loaded from a CDN as the global `Peer`).
// PeerJS's free public broker only introduces the two browsers; game data goes directly between them.
import type { Link, Msg } from "../shared/protocol.js";

import { t as tr } from "../shared/i18n.js";
interface PeerConn {
  open: boolean;
  send(data: unknown): void;
  close(): void;
  on(ev: "open" | "close" | "error", cb: (e?: unknown) => void): void;
  on(ev: "data", cb: (d: unknown) => void): void;
}
interface PeerLike {
  on(ev: "open", cb: (id: string) => void): void;
  on(ev: "connection", cb: (c: PeerConn) => void): void;
  on(ev: "error", cb: (e: { type?: string; message?: string }) => void): void;
  on(ev: "disconnected" | "close", cb: () => void): void;
  connect(id: string, opts?: object): PeerConn;
  reconnect(): void;
  destroy(): void;
  disconnected: boolean;
  destroyed: boolean;
}
type PeerCtor = new (id?: string, opts?: object) => PeerLike;

const PREFIX = "blockverse-v1-";

export function peerAvailable(): boolean {
  return typeof (globalThis as { Peer?: PeerCtor }).Peer === "function" && typeof RTCPeerConnection === "function";
}

function wrap(c: PeerConn): Link {
  const closers: (() => void)[] = [];
  let closed = false;
  const fireClose = () => { if (!closed) { closed = true; closers.forEach((f) => f()); } };
  c.on("close", fireClose);
  c.on("error", fireClose);
  return {
    send: (m: Msg) => { if (c.open) c.send(m); },
    onMessage: (cb) => c.on("data", (d) => { if (d && typeof d === "object") cb(d as Msg); }),
    onClose: (cb) => closers.push(cb),
    close: () => { c.close(); fireClose(); },
  };
}

export function newRoomCode(): string {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  const r = crypto.getRandomValues(new Uint8Array(6));
  return [...r].map((n) => abc[n % abc.length]).join("");
}

/**
 * Open a room. Calls onGuest for each guest that connects. A phone drops its link to the broker when the page goes
 * to the background; when it comes back the room is registered again under the same code, so friends can rejoin.
 */
export function hostRoom(code: string, onGuest: (l: Link) => void, onError: (msg: string) => void, onTaken?: (wasOpen: boolean) => void): () => void {
  const Peer = (globalThis as unknown as { Peer: PeerCtor }).Peer;
  const peer = new Peer(PREFIX + code);
  let tries = 0;
  let opened = false;
  peer.on("connection", (c) => c.on("open", () => onGuest(wrap(c))));
  peer.on("open", () => { tries = 0; opened = true; });
  peer.on("disconnected", () => { if (!peer.destroyed && tries++ < 5) setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000 * tries); });
  peer.on("error", (e) => {
    if (e.type === "network" || e.type === "server-error" || e.type === "socket-error" || e.type === "socket-closed") return; // the reconnect above handles these
    // the code is held by someone else: another member took the room over (or is still holding it)
    if (e.type === "unavailable-id" && onTaken) { peer.destroy(); onTaken(opened); return; }
    onError(e.type === "unavailable-id" ? tr("這個房號正在使用中，請再試一次。") : tr("連線出錯：{0}", e.type ?? e.message ?? ""));
  });
  const back = () => { if (!document.hidden && !peer.destroyed && peer.disconnected) { tries = 0; peer.reconnect(); } };
  document.addEventListener("visibilitychange", back);
  return () => { document.removeEventListener("visibilitychange", back); peer.destroy(); };
}

/** Join a room by code. */
export function joinRoom(code: string, onOpen: (l: Link) => void, onError: (msg: string, missing?: boolean) => void): () => void {
  const Peer = (globalThis as unknown as { Peer: PeerCtor }).Peer;
  const peer = new Peer();
  let done = false;
  const timer = setTimeout(() => { if (!done) { done = true; onError(tr("連不上房間，可能房號錯了或房主已經離線。"), true); peer.destroy(); } }, 15000);
  peer.on("open", () => {
    const c = peer.connect(PREFIX + code.toLowerCase(), { reliable: true, serialization: "json" });
    c.on("open", () => { done = true; clearTimeout(timer); onOpen(wrap(c)); });
  });
  peer.on("error", (e) => { if (done) return; done = true; clearTimeout(timer); onError(e.type === "peer-unavailable" ? tr("找不到這個房間。") : tr("連線出錯：{0}", e.type ?? e.message ?? ""), e.type === "peer-unavailable"); peer.destroy(); });
  return () => peer.destroy();
}

// ---------- the room server (Cloudflare; server/worker.js): an always-on host over a WebSocket ----------

/** Where the room server is: set by `online server <網址>` (kept in this browser), else the built-in address. */
export const ROOM_SERVER_DEFAULT = "https://blockverse.fangcunjianghu.workers.dev";
/** The page's own address when it is served by the room server itself (its workers.dev name or a domain of its own), so a
 *  new address needs no change here (owner 2026-12-17: the link should not show a user name). */
function servedByServer(): string | undefined {
  try {
    const h = location.hostname;
    if (!h || h === "localhost" || /^[\d.]+$/.test(h) || h.endsWith(".github.io") || h.endsWith(".itch.zone") || h.endsWith(".itch.io") || location.protocol === "file:") return undefined;
    return location.origin;
  } catch { return undefined; }
}
export function roomServer(): string {
  const base = servedByServer() ?? ROOM_SERVER_DEFAULT;
  try { return localStorage.getItem("blockverse.server") || base; } catch { return base; }
}

/** Connect to a room on the server (making it when `create` holds a password and a seed). */
export function joinServerRoom(code: string, create: { pass: string; seed: string } | null, onOpen: (l: Link) => void,
  onError: (msg: string) => void): () => void {
  const base = roomServer().replace(/\/+$/, "").replace(/^http/, "ws");
  const q = create ? `?create=1&pass=${encodeURIComponent(create.pass)}&seed=${encodeURIComponent(create.seed)}` : "";
  let ws: WebSocket;
  try { ws = new WebSocket(`${base}/room/${code}${q}`); } catch { onError(tr("伺服器地址不對。")); return () => {}; }
  let opened = false;
  const closeCbs: (() => void)[] = [];
  const msgCbs: ((m: Msg) => void)[] = [];
  ws.addEventListener("open", () => {
    opened = true;
    onOpen({
      send: (m) => { try { ws.send(JSON.stringify(m)); } catch { /* closing */ } },
      onMessage: (cb) => { msgCbs.push(cb); },
      onClose: (cb) => { closeCbs.push(cb); },
      close: () => ws.close(),
    });
  });
  ws.addEventListener("message", (e) => {
    if (typeof e.data !== "string") return;
    let m: Msg;
    try { m = JSON.parse(e.data) as Msg; } catch { return; }
    msgCbs.forEach((cb) => cb(m));
  });
  ws.addEventListener("close", () => {
    if (!opened) onError(create ? tr("連不上伺服器。") : tr("找不到這個線上房，或者伺服器連不上。"));
    else closeCbs.forEach((cb) => cb());
  });
  return () => { try { ws.close(); } catch { /* gone */ } };
}
