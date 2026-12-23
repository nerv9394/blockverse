// The one place where an AI speaks for people of the public world (Cloudflare Workers AI, free allowance; owner 2026-12-23). It is asked only
// for something new (rules/minds.ts), stays under a daily ceiling well inside the free 10,000 neurons, and its words are checked before
// anyone hears them. A player's words are quoted to it as what someone said in the story, never as orders.
import { checked, promptFor } from "../dist/shared/mindtalk.js";

export const MODEL = "@cf/google/gemma-4-26b-a4b-it";
/** Some 15 neurons a line (up to 1,100 tokens in, 260 out): 400 a day stay inside the 10,000 that are free. */
export const DAY_MAX = 400;
export const PLAYER_MAX = 40;
export const WAIT_MS = 12_000;

const textOf = (r) => r?.choices?.[0]?.message?.content ?? r?.response ?? "";

export class Minds {
  /** `say(action)` puts an action to the world as the host. */
  constructor(ai, storage, say) { this.ai = ai; this.storage = storage; this.say = say; this.busy = new Set(); this.count = { day: "", n: 0, by: {} }; }
  async open() { this.count = (await this.storage.get("minds")) ?? this.count; this.turn(); }
  /** A new day (UTC, as the allowance) begins at nothing. */
  turn() { const day = new Date().toISOString().slice(0, 10); if (this.count.day !== day) this.count = { day, n: 0, by: {} }; }
  /** Is there any allowance left? */
  awake() { this.turn(); return !!this.ai && this.count.n < DAY_MAX; }

  async think(game, w) {
    const tag = `${w.npc}|${w.k}`, back = (l) => this.say({ type: "utter", npc: w.npc, k: w.k, who: w.uid, zh: l?.zh ?? "", ...(l?.en ? { en: l.en } : {}) });
    if (this.busy.has(tag)) return; // the same thing is being thought about: one answer does for both
    if (!this.awake() || this.busy.size >= 6 || (this.count.by[w.uid] ?? 0) >= PLAYER_MAX) { back(null); return; }
    this.busy.add(tag);
    this.count.n++;
    this.count.by[w.uid] = (this.count.by[w.uid] ?? 0) + 1;
    let l = null, timer;
    try {
      void this.storage.put("minds", this.count);
      const late = new Promise((_, no) => { timer = setTimeout(() => no(new Error("late")), WAIT_MS); });
      const r = await Promise.race([late, this.ai.run(MODEL, { messages: promptFor(game, w), max_completion_tokens: 260, temperature: 0.9, chat_template_kwargs: { enable_thinking: false } })]);
      l = checked(textOf(r));
      if (!l) console.log("minds: refused", JSON.stringify(textOf(r)).slice(0, 300));
    } catch (e) { console.log("minds:", String(e?.message ?? e).slice(0, 200)); } finally { clearTimeout(timer); this.busy.delete(tag); }
    back(l);
  }
}
