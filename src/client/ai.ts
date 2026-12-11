// Optional helper: Chrome's built-in AI (Prompt API, Gemini Nano on the player's own machine).
// Only used when the browser has it and the player turned it on; it only turns a line the parser did not
// understand into a game command, which then goes through the normal parser and rules like anything typed.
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
  try { return (await api().availability()) as Availability; } catch { return "unavailable"; }
}

let base: any = null;

export function aiReady(): boolean {
  return !!base;
}

const SYSTEM = `你是一個文字武俠遊戲的指令助手。玩家會用國語、粵語或英文說他想做什麼，你要在「候選指令」裡選一個最貼切的。
規則：
- 人名可能是暱稱：「昭哥」「展爺」就是展昭，「小二」就是店小二，「五爺」就是白玉堂。
- 笑、拱手、點頭、揮手這類動作選 smile / bow / nod / wave 等，並選對的對象。
- 向人問事情就選 ask，題目選最接近的那個。
- 打、揍、挑戰是比試（fight）；殺、斬是 kill。
- 只是說話、閒聊，就選 say 開頭的那個。
- 真的沒有一個合適，就選 none。
例子：
「笑昭哥」→ smile 展昭
「跟展爺打一場」→ fight 展昭
「展昭是不是御貓」→ ask 展昭 about 御貓
「肚子餓」→ buy 饅頭（如果買得到）或者 eat 饅頭（如果身上有）
「今天天氣真好」→ say 今天天氣真好`;

/** Start a session. Call from a tap: the first time, this starts downloading the model. */
export async function aiStart(onProgress?: (share: number) => void): Promise<boolean> {
  if (!aiExists()) return false;
  try {
    base = await api().create({
      initialPrompts: [{ role: "system", content: SYSTEM }],
      monitor(m: any) { m.addEventListener("downloadprogress", (e: any) => onProgress?.(Number(e.loaded) || 0)); },
    });
    return true;
  } catch {
    base = null;
    return false;
  }
}

export function aiStop(): void {
  try { base?.destroy(); } catch { /* ignore */ }
  base = null;
}

/** Ask the model to pick, for `line`, one of `choices` (full command lines). Null if none fits. */
export async function aiTranslate(line: string, context: string, choices: string[]): Promise<string | null> {
  if (!base) return null;
  let s: any = null;
  try {
    s = typeof base.clone === "function" ? await base.clone() : base;
    const options = [...choices, "none"];
    const answer: string = await s.prompt(`${context}\n候選指令：\n${options.join("\n")}\n\n玩家輸入：${line}`, {
      responseConstraint: { type: "object", properties: { command: { type: "string", enum: options } }, required: ["command"] },
    });
    const cmd = String(JSON.parse(answer)?.command ?? "").trim();
    return cmd && cmd !== "none" && choices.includes(cmd) ? cmd : null;
  } catch {
    return null;
  } finally {
    if (s && s !== base) { try { s.destroy(); } catch { /* ignore */ } }
  }
}
