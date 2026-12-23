// Optional helper: Chrome's built-in AI (Prompt API, Gemini Nano on the player's own machine).
// Only used when the browser has it and the player turned it on, and only for a line that is no command at all: it picks from the short,
// explained list of shared/suggest.ts, and the pick is offered as a button unless it is sure and harmless.
// The game never needs it.

import { systemSmall } from "../shared/mindtalk.js";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Availability = "unavailable" | "downloadable" | "downloading" | "available";

const api = (): any => (globalThis as any).LanguageModel;

export function aiExists(): boolean {
  return typeof api()?.availability === "function";
}

/** What this browser says about its built-in model ("none" if it has no Prompt API at all). */
export async function aiAvailability(): Promise<Availability | "none"> {
  if (!aiExists()) return "none";
  try { return (await api().availability(OPTIONS)) as Availability; } catch { return "unavailable"; }
}

/** Two sessions: `base` picks commands, `voice` speaks for people (in `voiceEn`'s language). Both have read their rules beforehand; each question goes to a copy. */
let base: any = null, voice: any = null, voiceEn = false, making: Promise<boolean> | null = null;

export function aiReady(): boolean {
  return !!voice;
}

/** English on both sides: the model does not take Chinese officially (en, es, ja, de, fr), so all that explains is in English and only names
 *  and the player's own words are Chinese; the answer is numbers. The same options must go to availability() and create(). */
const OPTIONS = { expectedInputs: [{ type: "text", languages: ["en"] }], expectedOutputs: [{ type: "text", languages: ["en"] }] };

const SYSTEM = `You help a text adventure game set in old China. The game could not understand a line the player typed, in Mandarin Chinese, Cantonese or English. Decide what the player wants to do and pick it from the numbered OPTIONS.
Rules:
- Pick by meaning, never at random. If nothing clearly fits, answer 0. A wrong pick is worse than 0.
- Names may be short or friendly: 昭哥 or 展爺 is 展昭, 小二 is 店小二, 五爺 is 白玉堂.
- The person must match: do not pick an option about somebody the player did not mean.
- Sparring (打, 揍, 切磋, 過招) is friendly. Killing (殺, 斬, 宰, 做低) is to the death. Never pick killing for sparring words.
- A line that asks how, why, where or what to do is a question: pick a QUESTION option, not an action.
- Small talk or something said aloud is 0.
- "second" is another option that might be meant, or 0.
- "sure" is true only if you would bet on "best".
Cantonese help: 食=eat 飲=drink 睇=look 傾偈=chat 畀=give 攞=take 行=walk 瞓=sleep 冇=have not 唔=not 點=how 邊度=where 乜/咩=what 嬲=angry 靚=pretty 肚餓=hungry.`;

const shot = (typed: string, options: string[], best: number, second: number, sure: boolean) => [
  { role: "user", content: `OPTIONS:\n0 = none of these fits, or the player is just talking\n${options.map((o, i) => `${i + 1} = ${o}`).join("\n")}\nPLAYER TYPED: ${typed}` },
  { role: "assistant", content: JSON.stringify({ best, second, sure }) },
];
const SHOTS = [
  ...shot("同昭哥過兩招", ["attack 展昭 to the death (only if the player clearly wants to kill)", "start a conversation with 展昭, see what they can talk about", "friendly sparring match with 展昭, nobody dies"], 3, 0, true),
  ...shot("肚餓到暈", ["buy one 鐵劍 (a weapon) from 張鐵匠", "eat, drink or apply the 饅頭 the player carries", "QUESTION: I am wounded or ill, how do I heal"], 2, 0, true),
  ...shot("今日天氣真好", ["walk one step north to 北大街", "look around at this place"], 0, 2, false),
  ...shot("成日俾人打到仆街", ["friendly sparring match with 王教頭, nobody dies", "QUESTION: how do I become stronger, why do I keep losing"], 2, 1, true),
  ...shot("i wanna hear about the well", ["ask 店小二 about the subject 「古井」", "ask 店小二 whether there is an errand or job to do"], 1, 0, true),
];

/** Start it. The first time call from a tap: this starts downloading the model. The voice comes first; the picker is made ready behind it. A try that gets
 *  nowhere (Chrome may never answer just after a reload) is given up after 30 s without a sign of a download, so the next one can begin. */
export async function aiStart(en: boolean, onProgress?: (share: number) => void): Promise<boolean> {
  if (!aiExists()) return false;
  if (voice && voiceEn === en) return true;
  // one that began without a tap may be bound to fail: a tap's own try comes after it
  if (making) { const ok = await making; if (ok || !onProgress) return ok; }
  return making ??= (async () => {
    const stop = new AbortController();
    let timer = setTimeout(() => stop.abort(), 30_000);
    try {
      const made = api().create({ ...OPTIONS, signal: stop.signal, initialPrompts: [{ role: "system", content: systemSmall(en) }],
        monitor(m: any) { m.addEventListener("downloadprogress", (e: any) => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 180_000); onProgress?.(Number(e.loaded) || 0); }); } });
      const v = await Promise.race([made, new Promise((_, no) => stop.signal.addEventListener("abort", () => no(new DOMException("no answer from Chrome", "TimeoutError"))))]);
      try { voice?.destroy(); } catch { /* ignore */ }
      voice = v; voiceEn = en; aiWhy = "";
      usedAt = 0;
      aiWarm();
      return true;
    } catch (e: any) { aiWhy = `${e?.name ?? "Error"}: ${String(e?.message ?? "").slice(0, 80)}`; return false; } finally { clearTimeout(timer); making = null; onChange(); }
  })();
}
/** The first question after a start, or after a rest, waits for the model to be loaded, ten seconds and more (owner 2026-12-23): a word that nobody hears is asked
 *  beforehand, and dropped as soon as it answers. */
let usedAt = 0;
export function aiWarm(): void {
  if (!voice || Date.now() - usedAt < 60_000) return;
  usedAt = Date.now();
  void (async () => {
    let s: any = null;
    const stop = new AbortController();
    try {
      s = await voice.clone();
      if (typeof s.promptStreaming !== "function") return;
      await s.promptStreaming("好", { signal: stop.signal }).getReader().read();
    } catch { /* the question itself will tell */ } finally { stop.abort(); try { s?.destroy(); } catch { /* ignore */ } }
  })();
}
/** Told whenever a try to start has ended, well or not. */
let onChange: () => void = () => {};
export function aiWatch(f: () => void): void { onChange = f; }
async function picker(): Promise<any> {
  return base ??= await api().create({ ...OPTIONS, initialPrompts: [{ role: "system", content: SYSTEM }, ...SHOTS] });
}

export function aiStop(): void {
  for (const x of [base, voice]) try { x?.destroy(); } catch { /* ignore */ }
  base = voice = null;
}

export interface AiPick { best: number; second: number; sure: boolean }
const WAIT_MS = 15_000;

/** Ask the model for numbers from a list of `count` options (0 = none). Null if it failed or took too long. */
export async function aiPick(prompt: string, count: number): Promise<AiPick | null> {
  if (!voice) return null;
  let s: any = null;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), WAIT_MS);
  try {
    // a fresh copy each time: one line must not colour the next
    s = await (await picker()).clone({ signal: stop.signal });
    const n = { type: "integer", minimum: 0, maximum: count };
    const answer: string = await s.prompt(prompt, { signal: stop.signal,
      responseConstraint: { type: "object", properties: { best: n, second: n, sure: { type: "boolean" } }, required: ["best", "second", "sure"], additionalProperties: false } });
    const a = JSON.parse(answer), ok = (x: unknown): number => (Number.isInteger(x) && (x as number) > 0 && (x as number) <= count ? (x as number) : 0);
    return { best: ok(a?.best), second: ok(a?.second) === ok(a?.best) ? 0 : ok(a?.second), sure: a?.sure === true };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    if (s) { try { s.destroy(); } catch { /* ignore */ } }
  }
}

/** Why the last question to it brought nothing ("" when it did): shown in ☰ → 設定. */
export let aiWhy = "";
/** A person's own words for something new (rules/minds.ts), thought up by this computer's AI: the raw answer, or "" if none came. `onText` hears it grow. */
export async function aiSpeak(en: boolean, question: string, onText: (sofar: string) => void): Promise<string> {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 45_000);
  let s: any = null, text = "";
  aiWhy = "";
  try {
    if (!(await aiStart(en))) return "";
    usedAt = Date.now();
    try { s = await voice.clone({ signal: stop.signal }); } catch { voice = null; if (!(await aiStart(en))) return ""; s = await voice.clone({ signal: stop.signal }); }
    if (typeof s.promptStreaming !== "function") return String(await s.prompt(question, { signal: stop.signal }));
    const reader = s.promptStreaming(question, { signal: stop.signal }).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      // newer Chromes send what is new, older ones all of it so far
      text = text && String(value).startsWith(text) ? String(value) : text + String(value);
      onText(text);
      // one line is all that is wanted
      if (/\S[^\n]*\n/.test(text) || /「[^」]+」$/.test(text.trim()) || text.length > 320) { void reader.cancel().catch(() => {}); break; }
    }
    return text;
  } catch (e: any) { aiWhy = stop.signal.aborted ? "timeout" : `${e?.name ?? "Error"}: ${String(e?.message ?? "").slice(0, 80)}`; return ""; } finally { clearTimeout(timer); try { s?.destroy(); } catch { /* ignore */ } }
}
