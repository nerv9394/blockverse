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

const SYSTEM = `你係一個文字武俠遊戲嘅指令翻譯員。玩家用任何講法（廣東話、書面語、英文）講佢想做咩，你就將佢翻譯成「一行」遊戲指令。
只可以用下面列出嘅指令格式同名稱；人名、物品名要照抄提供嘅名單。如果玩家講嘅唔係遊戲動作（例如閒聊），就用 say 指令講返佢講嘅說話。
如果完全唔知點譯，command 就留空。只回覆 JSON：{"command": "..."}`;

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

/** Ask for one command line for `line`, given what the game can do and what is around. Null if no answer. */
export async function aiTranslate(line: string, context: string): Promise<string | null> {
  if (!base) return null;
  let s: any = null;
  try {
    s = typeof base.clone === "function" ? await base.clone() : base;
    const answer: string = await s.prompt(`${context}\n\n玩家輸入：${line}`, {
      responseConstraint: { type: "object", properties: { command: { type: "string" } }, required: ["command"] },
    });
    const cmd = String(JSON.parse(answer)?.command ?? "").trim();
    return cmd && cmd.length <= 80 ? cmd : null;
  } catch {
    return null;
  } finally {
    if (s && s !== base) { try { s.destroy(); } catch { /* ignore */ } }
  }
}
