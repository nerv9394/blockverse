// Optional helper: Chrome's built-in AI (Prompt API, Gemini Nano on the player's own machine).
// Only used when the browser has it and the player turned it on, and only for a line that is no command at all: it picks from the short,
// explained list of shared/suggest.ts, and the pick is offered as a button unless it is sure and harmless.
// The game never needs it.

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

let base: any = null;

export function aiReady(): boolean {
  return !!base;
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

/** Start a session. Call from a tap: the first time, this starts downloading the model. */
export async function aiStart(onProgress?: (share: number) => void): Promise<boolean> {
  if (!aiExists()) return false;
  try {
    base = await api().create({
      ...OPTIONS,
      initialPrompts: [{ role: "system", content: SYSTEM }, ...SHOTS],
      monitor(m: any) { m.addEventListener("downloadprogress", (e: any) => onProgress?.(Number(e.loaded) || 0)); },
    });
    return true;
  } catch {
    base = null;
    return false;
  }
}

export function aiStop(): void {
  aiForget();
  try { base?.destroy(); } catch { /* ignore */ }
  base = null;
}

export interface AiPick { best: number; second: number; sure: boolean }
const WAIT_MS = 15_000;

/** Ask the model for numbers from a list of `count` options (0 = none). Null if it failed or took too long. */
export async function aiPick(prompt: string, count: number): Promise<AiPick | null> {
  if (!base) return null;
  let s: any = null;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), WAIT_MS);
  try {
    // a fresh copy each time: one line must not colour the next
    s = await base.clone({ signal: stop.signal });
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

// ---------- anything else (owner 2026-12-23: 「chrome ai 可以問任何嘢，但 game 優先處理」) ----------

const TALK = `You are a friendly helper inside 方寸江湖, a text game of old China. The player may ask you anything, about the game or about the real world.
- Answer in the language of the question. If it is Chinese, answer in Traditional Chinese.
- Be short: at most four sentences, plain text, no lists, no markdown.
- For a question about the game, use only the GAME FACTS given with it. If they do not say, reply that you do not know and suggest exploring or asking people in the game. Never invent places, people, commands or rewards.
- For other questions, answer from general knowledge, and say so when you are not sure.
- You cannot act in the game or see the internet.`;
let talk: any = null;

/** Drop what was said so far. */
export function aiForget(): void {
  try { talk?.destroy(); } catch { /* ignore */ }
  talk = null;
}
/** A free answer, remembering the talk so far; `onText` gets it as it grows. Null if it failed or said nothing. */
export async function aiTalk(question: string, facts: string, onText: (all: string) => void): Promise<string | null> {
  if (!base) return null;
  const stop = new AbortController();
  let timer = setTimeout(() => stop.abort(), 30_000), all = "";
  try {
    talk ??= await api().create({ ...OPTIONS, initialPrompts: [{ role: "system", content: TALK }] });
    const stream = talk.promptStreaming(`GAME FACTS:\n${facts}\n\nQUESTION: ${question}`, { signal: stop.signal });
    for await (const part of stream) {
      clearTimeout(timer); timer = setTimeout(() => stop.abort(), 30_000);
      all += part;
      onText(all);
      if (all.length > 1_500) { stop.abort(); break; }
    }
  } catch {
    // a talk that broke is begun afresh next time; what came through is still worth reading
    aiForget();
  } finally { clearTimeout(timer); }
  return all.trim() || null;
}

/** A person's own words for something new (rules/minds.ts), thought up by this computer's AI: the raw answer, or "" if none came. */
export async function aiSpeak(messages: { role: string; content: string }[]): Promise<string> {
  if (!base) return "";
  let s: any = null;
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20_000);
  try {
    s = await api().create({ ...OPTIONS, signal: stop.signal, initialPrompts: [messages[0]] });
    return await s.prompt(messages[1].content, { signal: stop.signal,
      responseConstraint: { type: "object", properties: { zh: { type: "string" }, en: { type: "string" } }, required: ["zh", "en"], additionalProperties: false } });
  } catch { return ""; } finally { clearTimeout(timer); try { s?.destroy(); } catch { /* ignore */ } }
}
