// The light of the hour (owner 2026-12-27: 「時間場景要漸變」): the page does not jump from day to night. It holds one light at dawn, by day, at evening, at dusk and by night, and between them its paper goes through the colours below; a day is
// about ten minutes long. The ink turns from black to pale, and the picture to its night one, at the moment when the paper is as far from the one as from the other (TURN_*); the picture melts over (scene.ts).
type Rgb = [number, number, number];
const PAPER: [minute: number, colour: string][] = [[0, "#242c3a"], [235, "#242c3a"], [280, "#3f4656"], [308, "#6c6a75"], [325, "#8a8488"], [342, "#b9afae"], [375, "#e4dad2"], [430, "#f3ede4"], [480, "#f4f2ec"], [900, "#f4f2ec"], [975, "#f2e8d5"], [1020, "#dfcaae"], [1042, "#b39c8c"], [1055, "#857672"], [1072, "#5f5459"], [1095, "#4a4350"], [1130, "#3a3642"], [1180, "#242c3a"], [1440, "#242c3a"]];
/** The page turns from dark to pale, and from pale to dark. */
const TURN_DAY = 325, TURN_NIGHT = 1055;
const rgb = (h: string): Rgb => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb;
export function paperAt(minute: number): Rgb { const i = PAPER.findIndex(([m]) => m > minute), [a, from] = PAPER[Math.max(0, (i < 0 ? PAPER.length : i) - 1)]!, [b, to] = PAPER[i < 0 ? PAPER.length - 1 : i]!, t = b > a ? (minute - a) / (b - a) : 0, p = rgb(from), q = rgb(to); return p.map((v, k) => Math.round(v + (q[k]! - v) * t)) as Rgb; }
export const skyAt = (minute: number): "dawn" | "day" | "dusk" | "night" => (minute >= TURN_DAY && minute < 440 ? "dawn" : minute >= 440 && minute < TURN_NIGHT ? "day" : minute >= TURN_NIGHT && minute < 1150 ? "dusk" : "night");
/** How much of the night's sky lies on the page, and of the glow of evening. */
const ramp = (m: number, a: number, b: number): number => Math.max(0, Math.min(1, (m - a) / (b - a)));
/** The light holds still at five moments of the day and goes from one to the next within a few seconds (owner 2026-12-28: 「景色漸變可以快點，數秒內」; before, it crept on for a minute and a half), through all the colours between. */
const HOLDS: [from: number, at: number][] = [[0, 1440], [TURN_DAY, 385], [440, 600], [975, 1020], [TURN_NIGHT, 1100], [1150, 1440]];
export const heldAt = (minute: number): number => HOLDS.filter(([m]) => minute >= m).at(-1)![1];
/** How long it takes, and how often it is repainted meanwhile (a transition in the stylesheet restyled the whole page at every frame, far too much for a phone). */
export const FADE = 4000, STEP = 160;
let was = "", light = -1, to = -1, from = 0, since = 0, timer = 0;
/** In a dream it is the hour of the story (watch.ts), whatever it is outside. */
let hour = 600, dreamt: number | undefined;
/** `now`: one opens one's eyes in it, and it does not grow dark first. */
export function dreamLight(minute?: number, now = false): void { if (dreamt === minute) return; dreamt = minute; if (now) { clearInterval(timer); timer = 0; light = to = -1; } setLight(hour); }
/** Told at every heartbeat. */
export function setLight(minute: number): void {
  hour = minute; minute = dreamt ?? minute;
  const next = heldAt(minute); if (next === to) return; const first = light < 0; to = next;
  if (first || matchMedia("(prefers-reduced-motion: reduce)").matches) { light = next; paint(light % 1440); return; }
  // night is one colour from 1180 to 235: it is stepped over, or the fade would stand still for most of its time
  from = light >= 1180 ? 235 - 1440 : light - 1440; while (from + 1440 <= to) from += 1440; since = performance.now();
  const goal = to === 1440 ? 1180 : to;
  clearInterval(timer); timer = window.setInterval(() => { const t = Math.min(1, (performance.now() - since) / FADE); light = from + (goal - from) * t; paint(((light % 1440) + 1440) % 1440); if (t >= 1) { light = to; clearInterval(timer); timer = 0; } }, STEP);
}
function paint(minute: number): void {
  const [r, g, b] = paperAt(minute), k = `${r}, ${g}, ${b}`, sky = skyAt(minute), dark = sky === "dusk" || sky === "night"; if (document.body.dataset.sky !== sky) document.body.dataset.sky = sky; if (k + sky === was) return; was = k + sky;
  const s = document.body.style, h = dark ? [r * 0.88, g * 0.88, b * 0.88].map(Math.round).join(", ") : k; s.setProperty("--paper", `rgb(${k})`); s.setProperty("--paper-0", `rgba(${k}, 0)`); s.setProperty("--halo", `rgba(${h}, ${dark ? 0.85 : 0.92})`);
  s.setProperty("--dark", String(minute > 720 ? ramp(minute, 1080, 1180) : 1 - ramp(minute, 235, 320))); s.setProperty("--glow", String(ramp(minute, 985, 1050) * (1 - ramp(minute, 1090, 1170))));
  document.documentElement.style.background = `rgb(${k})`; document.querySelector('meta[name="theme-color"]')?.setAttribute("content", `rgb(${k})`);
}
