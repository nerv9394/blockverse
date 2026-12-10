// Game time (時辰). Time only moves with "tick" actions, so it replays exactly:
// the client (or the host) sends one tick every TICK_MS of real time.

/** Real milliseconds between ticks (the heartbeat). */
export const TICK_MS = 2000;
/** Game minutes per tick: one 時辰 (2 hours) is 24 ticks, about 48 real seconds; a day is about 9.6 minutes. */
export const MINUTES_PER_TICK = 5;
/** Tick 0 is day 1, 08:00 (辰時). */
const START_MINUTE = 8 * 60;

export const SHICHEN = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;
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
    night: shichen <= 2 || shichen >= 10, // 戌 to 寅
  };
}

export function formatClock(time: number): string {
  const c = clockAt(time);
  const ke = c.ke === 0 ? "初" : c.ke === 4 ? "正" : `${KE[c.ke]}刻`;
  return `第${c.day}日 ${SHICHEN[c.shichen]}時${ke}`;
}

/** What players see when a new 時辰 begins (only some of them are announced). */
export const SHICHEN_NEWS: Partial<Record<number, string>> = {
  0: "遠處傳嚟更鼓聲，已經係子時，夜深人靜。",
  3: "天邊泛起魚肚白，雞啼聲此起彼落，天快光喇。",
  4: "太陽升起，街上嘅人漸漸多起嚟。",
  6: "日頭升到正中，已經係午時。",
  9: "夕陽西沉，天邊一片紅霞。",
  10: "天色黑齊，家家戶戶點起油燈。",
};

/** A short line about the sky for room descriptions. */
export function skyLine(time: number): string {
  const c = clockAt(time);
  if (c.shichen === 3) return "天色濛濛光。";
  if (c.shichen === 9) return "天色漸暗。";
  return c.night ? "而家係夜晚，四周黑沉沉。" : "";
}
