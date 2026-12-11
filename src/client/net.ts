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
  destroy(): void;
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

/** Open a room. Calls onGuest for each guest that connects. */
export function hostRoom(code: string, onGuest: (l: Link) => void, onError: (msg: string) => void): () => void {
  const Peer = (globalThis as unknown as { Peer: PeerCtor }).Peer;
  const peer = new Peer(PREFIX + code);
  peer.on("connection", (c) => c.on("open", () => onGuest(wrap(c))));
  peer.on("error", (e) => onError(e.type === "unavailable-id" ? tr("這個房號正在使用中，請再試一次。") : tr("連線出錯：{0}", e.type ?? e.message ?? "")));
  return () => peer.destroy();
}

/** Join a room by code. */
export function joinRoom(code: string, onOpen: (l: Link) => void, onError: (msg: string) => void): () => void {
  const Peer = (globalThis as unknown as { Peer: PeerCtor }).Peer;
  const peer = new Peer();
  let done = false;
  const timer = setTimeout(() => { if (!done) { onError(tr("連不上房間，可能房號錯了或房主已經離線。")); peer.destroy(); } }, 15000);
  peer.on("open", () => {
    const c = peer.connect(PREFIX + code.toLowerCase(), { reliable: true, serialization: "json" });
    c.on("open", () => { done = true; clearTimeout(timer); onOpen(wrap(c)); });
  });
  peer.on("error", (e) => { if (done) return; done = true; clearTimeout(timer); onError(e.type === "peer-unavailable" ? tr("找不到這個房間。") : tr("連線出錯：{0}", e.type ?? e.message ?? "")); peer.destroy(); });
  return () => peer.destroy();
}
