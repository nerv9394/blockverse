// Game time (時辰). Time only moves with "tick" actions, so it replays exactly:
// the client (or the host) sends one tick every TICK_MS of real time.

/** Real milliseconds between ticks (the heartbeat). */
export const TICK_MS = 2000;
/** Game minutes per tick: one 時辰 (2 hours) is 24 ticks, about 48 real seconds; a day is about 9.6 minutes. */
export const MINUTES_PER_TICK = 5;
/** Tick 0 is day 1, 08:00 (辰時). */
const START_MINUTE = 8 * 60;

import { C } from "./content.js";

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
  const ke = c.ke === 0 ? tr("初") : c.ke === 4 ? tr("正") : tr("{0}刻", tr(KE[c.ke]));
  return tr("第{0}日 {1}時{2}", c.day, C.shichen.list()[c.shichen]?.name ?? "", ke);
}

/** The announcement when the 時辰 at this time begins, if any. */
export function shichenNews(shichen: number): string | undefined {
  return C.shichen.list()[shichen]?.news;
}

/** A short line about the sky for room descriptions. */
export function skyLine(time: number): string {
  return C.shichen.list()[clockAt(time).shichen]?.sky ?? "";
}
