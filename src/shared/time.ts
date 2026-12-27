// Game time (時辰). Time only moves with "tick" actions, so it replays exactly:
// the client (or the host) sends one tick every TICK_MS of real time.

/** Real milliseconds between ticks (the heartbeat). */
export const TICK_MS = 2000;
/** Game minutes per tick: one 時辰 (2 hours) is 24 ticks, about 48 real seconds; a day is about 9.6 minutes. */
export const MINUTES_PER_TICK = 5;
/** Tick 0 is day 1, 08:00 (辰時). */
const START_MINUTE = 8 * 60;

import { C } from "./content.js";
import { hash2 } from "./noise.js";
import { regionOf } from "./land.js";

import { t as tr } from "./i18n.js";
/** One of the twelve 時辰 (C.shichen, in order from 子). */
export interface ShichenDef { id: string; name: string; night: boolean; news?: string; sky?: string }

const KE = ["初", "一", "二", "三", "四", "五", "六", "七"];

export interface Clock {
  day: number;
  /** 0 = 子 (23:00–01:00) … 11 = 亥. */
  shichen: number;
  /** 0–7: quarter inside the 時辰. */
  ke: number;
  night: boolean;
}

/** The minute of the day, from midnight. */
export const minuteOf = (time: number): number => (START_MINUTE + time * MINUTES_PER_TICK) % 1440;
export function clockAt(time: number): Clock {
  const total = START_MINUTE + time * MINUTES_PER_TICK;
  const minute = total % 1440;
  const shifted = (minute + 60) % 1440; // 子時 starts at 23:00
  const shichen = Math.floor(shifted / 120);
  return {
    day: Math.floor((total + 60) / 1440) + 1,
    shichen,
    ke: Math.floor((shifted % 120) / 15),
    night: C.shichen.list()[shichen]?.night ?? false,
  };
}

export function formatClock(time: number): string {
  const c = clockAt(time);
  // 初 / 正 as clock words of their own (「時初」「時正」), so a language can say them apart from the plain words
  const ke = c.ke === 0 ? tr("時初") : c.ke === 4 ? tr("時正") : tr("時{0}刻", tr(KE[c.ke]));
  return tr("第{0}日 {1}{2}", c.day, C.shichen.list()[c.shichen]?.name ?? "", ke);
}

/** The announcement when the 時辰 at this time begins, if any. */
export function shichenNews(shichen: number): string | undefined {
  return C.shichen.list()[shichen]?.news;
}

/** Ticks between changes of weather: three 時辰. */
export const WEATHER_TICKS = 72;
/** The weather at this time in the world with this seed (C.weathers, weighted). */
export function weatherAt(seed: number, time: number): { id: string; name: string; sky: string; nightSky?: string; news: string; hide?: number } | undefined {
  const all = C.weathers.list();
  const total = all.reduce((s, w) => s + w.weight, 0);
  if (!total) return undefined;
  const period = Math.floor(time / WEATHER_TICKS);
  let r = hash2(seed ^ 0x5eed, period, 911) * total;
  for (const w of all) { r -= w.weight; if (r < 0) return w; }
  return all[all.length - 1];
}
/** The weather as it looks at this spot: its name, and whose picture it has (WeatherDef.where). */
export function weatherSeen(seed: number, time: number, x: number, y: number): { name: string; as: string; sky: string } | undefined {
  const w = weatherAt(seed, time); if (!w) return undefined;
  const h = (w as { where?: Record<string, { name: string; as: string; sky: string }> }).where?.[regionOf(x, y).id];
  return h ? { name: tr(h.name), as: h.as, sky: tr(h.sky) } : { name: w.name, as: w.id, sky: clockAt(time).night && w.nightSky ? w.nightSky : w.sky };
}
/** The weather's line for a room under the open sky, or for a spot of the country. */
export function weatherLine(seed: number, time: number, at?: { x: number; y: number }): string {
  if (at) return weatherSeen(seed, time, at.x, at.y)?.sky ?? "";
  const w = weatherAt(seed, time);
  if (!w) return "";
  return clockAt(time).night && w.nightSky ? w.nightSky : w.sky;
}

/** A short line about the sky for room descriptions. */
export function skyLine(time: number): string {
  return C.shichen.list()[clockAt(time).shichen]?.sky ?? "";
}
