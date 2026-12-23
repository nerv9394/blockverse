// A copy of one's own progress to keep or to carry to another browser (2026-12-23: a save lives in the browser alone, and an iPhone may clear away what a game
// inside another site's page, as on itch.io, has stored). One line of text: a mark, then the JSON gzipped and in base64. Nothing leaves the device but by the player's hand.
import { SAVE_VERSION, type SaveData } from "../shared/game.js";

export interface Backup { v: 1; at: number; /** Missing for one who plays in the public world alone. */ save?: SaveData; /** Places one has been to (去…). */ seen?: string[]; /** Who one is in the public world (the browser's own name and key): whoever has it is that player there. */ me?: { uid: string; key: string } }
const MARK = "FCJH1", PLAIN = "FCJH0"; // the second where the browser cannot compress

const to64 = (b: Uint8Array): string => { let s = ""; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
const from64 = (s: string): Uint8Array<ArrayBuffer> => { const x = atob(s), b = new Uint8Array(new ArrayBuffer(x.length)); for (let i = 0; i < x.length; i++) b[i] = x.charCodeAt(i); return b; };
const through = async (b: Uint8Array<ArrayBuffer>, t: ReadableWritablePair<Uint8Array<ArrayBuffer>, BufferSource>): Promise<Uint8Array> => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());

export async function pack(b: Backup): Promise<string> {
  const raw = new Uint8Array(new TextEncoder().encode(JSON.stringify(b)));
  if (typeof CompressionStream === "undefined") return `${PLAIN}:${to64(raw)}`;
  return `${MARK}:${to64(await through(raw, new CompressionStream("gzip")))}`;
}
/** The backup in a text (a mail or a note may have broken it into lines, or put words before it), or null if there is none whole. */
export async function unpack(text: string): Promise<Backup | null> {
  try {
    const m = /(FCJH[01]):([A-Za-z0-9+/=\s]+)/.exec(text);
    if (!m || text.length > 8_000_000) return null;
    const bytes = from64(m[2].replace(/\s+/g, ""));
    const raw = m[1] === PLAIN ? bytes : await through(bytes, new DecompressionStream("gzip"));
    if (raw.length > 30_000_000) return null;
    const b = JSON.parse(new TextDecoder().decode(raw)) as Backup, s = b?.save;
    if (b?.v !== 1 || (s && (typeof s.seed !== "string" || !s.seed || s.seed.length > 60 || !Number.isInteger(s.version) || s.version < 1 || s.version > SAVE_VERSION || !Array.isArray(s.players)))) return null;
    const me = b.me && /^[a-z0-9-]{6,40}$/i.test(String(b.me.uid)) && /^[\w-]{8,100}$/.test(String(b.me.key)) ? { uid: b.me.uid, key: b.me.key } : undefined;
    if (!s && !me) return null;
    const seen = Array.isArray(b.seen) ? b.seen.filter((x) => typeof x === "string" && x.length < 120).slice(0, 5000) : undefined;
    return { v: 1, at: Number(b.at) || 0, ...(s ? { save: s } : {}), ...(seen ? { seen } : {}), ...(me ? { me } : {}) };
  } catch { return null; }
}
