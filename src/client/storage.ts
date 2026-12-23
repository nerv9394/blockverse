// Local saves, one per world (seed). Storage can be missing or throw, so every call is guarded.
import type { Learned } from "../shared/rules/minds.js";
import { SAVE_VERSION, type SaveData } from "../shared/game.js";

const INDEX = "blockverse.worlds";
const worldKey = (seed: string) => `blockverse.world.${seed}`;

export interface WorldEntry {
  seed: string;
  updated: number;
}

export function listWorlds(): WorldEntry[] {
  try {
    const list = JSON.parse(localStorage.getItem(INDEX) ?? "[]") as WorldEntry[];
    return Array.isArray(list) ? list.sort((a, b) => b.updated - a.updated) : [];
  } catch {
    return [];
  }
}

export function loadWorld(seed: string): SaveData | null {
  try {
    const raw = localStorage.getItem(worldKey(seed));
    const data = raw ? (JSON.parse(raw) as SaveData) : null;
    // every save version so far (1 to SAVE_VERSION) still loads
    return data && Number.isInteger(data.version) && data.version >= 1 && data.version <= SAVE_VERSION ? data : null;
  } catch {
    return null;
  }
}

export function saveWorld(data: SaveData): boolean {
  try {
    localStorage.setItem(worldKey(data.seed), JSON.stringify(data));
    const list = listWorlds().filter((w) => w.seed !== data.seed);
    list.unshift({ seed: data.seed, updated: Date.now() });
    localStorage.setItem(INDEX, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function deleteWorld(seed: string): void {
  try {
    localStorage.removeItem(worldKey(seed));
    localStorage.removeItem(learnedKey(seed));
    localStorage.setItem(INDEX, JSON.stringify(listWorlds().filter((w) => w.seed !== seed)));
  } catch {
    /* nothing to do */
  }
}

/** What people of a world of one's own have learnt to say through the player's AI (rules/minds.ts): never in the world's save. */
const learnedKey = (seed: string) => `blockverse.learned.${seed}`;
export function loadLearned(seed: string): Record<string, Learned[]> {
  try { const o = JSON.parse(localStorage.getItem(learnedKey(seed)) ?? "{}"); return o && typeof o === "object" && Object.values(o).every(Array.isArray) ? o : {}; } catch { return {}; }
}
export function saveLearned(seed: string, l: Record<string, Learned[]> | null): void {
  try { if (l) localStorage.setItem(learnedKey(seed), JSON.stringify(l)); else localStorage.removeItem(learnedKey(seed)); } catch { /* full or forbidden */ }
}

// ---------- shared rooms: every member keeps a copy of the room's world, so anyone can open it again ----------

const ROOMS = "blockverse.rooms";
const roomKey = (code: string) => `blockverse.room.${code}`;

export interface RoomEntry {
  code: string;
  pass: string;
  /** This browser's player id in the room's world. */
  me: string;
  save: SaveData;
  updated: number;
}

export function listRooms(): { code: string; updated: number }[] {
  try {
    const list = JSON.parse(localStorage.getItem(ROOMS) ?? "[]") as { code: string; updated: number }[];
    return Array.isArray(list) ? list.sort((a, b) => b.updated - a.updated) : [];
  } catch {
    return [];
  }
}

export function loadRoom(code: string): RoomEntry | null {
  try {
    const raw = localStorage.getItem(roomKey(code));
    const e = raw ? (JSON.parse(raw) as RoomEntry) : null;
    return e && e.save && Number.isInteger(e.save.version) && e.save.version >= 1 && e.save.version <= SAVE_VERSION ? e : null;
  } catch {
    return null;
  }
}

export function saveRoom(e: Omit<RoomEntry, "updated">): boolean {
  try {
    localStorage.setItem(roomKey(e.code), JSON.stringify({ ...e, updated: Date.now() }));
    const list = listRooms().filter((r) => r.code !== e.code);
    list.unshift({ code: e.code, updated: Date.now() });
    localStorage.setItem(ROOMS, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function deleteRoom(code: string): void {
  try {
    localStorage.removeItem(roomKey(code));
    localStorage.setItem(ROOMS, JSON.stringify(listRooms().filter((r) => r.code !== code)));
  } catch {
    /* nothing to do */
  }
}
