// Local saves, one per world (seed). Storage can be missing or throw, so every call is guarded.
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
    localStorage.setItem(INDEX, JSON.stringify(listWorlds().filter((w) => w.seed !== seed)));
  } catch {
    /* nothing to do */
  }
}
