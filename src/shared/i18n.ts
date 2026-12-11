// Languages. The game is written in Traditional Chinese (台灣書面語, `zh-Hant`), and that text is also the key:
//  - code: every line a player reads goes through t("原文 {0}", arg): a language's `strings` maps 原文 -> translation
//    (with the same {0} {1} slots, in any order). Missing ones fall back to the original.
//  - content: a language's `records` overlay fields of registry records by id (npcs.zhanzhao.name, items…), so
//    NPC talk, places, skills and so on are translated next to the records, never by editing them.
// Locales are records too (C.locales, data/locales.ts). Text never changes game state: every copy of a game may
// show a different language and still replay the same.
import { C } from "./content.js";
import type { Rec } from "./registry.js";

export interface LocaleDef {
  id: string;
  /** Its own name, shown in the language list. */
  name: string;
  /** Translations of the code's lines, keyed by the original text. */
  strings?: Record<string, string>;
  /** Field overlays for records, by registry name and record id. */
  records?: Record<string, Record<string, Record<string, unknown>>>;
}

export const DEFAULT_LOCALE = "zh-Hant";
let current: LocaleDef | undefined;
/** Records as written, kept to undo an overlay when the language changes. */
const originals = new Map<string, Map<string, Rec>>();

export function locale(): string { return current?.id ?? DEFAULT_LOCALE; }

/** A line in the current language; {0} {1}… are filled with the arguments. */
export function t(text: string, ...args: unknown[]): string {
  const s = current?.strings?.[text] ?? text;
  return args.length ? s.replace(/\{(\d+)\}/g, (m, i: string) => (Number(i) < args.length ? String(args[Number(i)]) : m)) : s;
}

/** Switch language: overlays from the old one are undone, the new one's put on. Unknown ids fall back to the default. */
export function setLocale(id: string): string {
  for (const [kind, recs] of originals) {
    const reg = (C as unknown as Record<string, { add(r: Rec): unknown }>)[kind];
    for (const r of recs.values()) reg?.add(r);
  }
  originals.clear();
  current = C.locales.get(id) ?? C.locales.get(DEFAULT_LOCALE);
  for (const [kind, byId] of Object.entries(current?.records ?? {})) {
    const reg = (C as unknown as Record<string, { get(id: string): Rec | undefined; add(r: Rec): unknown }>)[kind];
    if (!reg) continue;
    const saved = originals.get(kind) ?? new Map<string, Rec>();
    originals.set(kind, saved);
    for (const [rid, fields] of Object.entries(byId)) {
      const r = reg.get(rid);
      if (!r) continue;
      if (!saved.has(rid)) saved.set(rid, r);
      reg.add({ ...r, ...fields } as Rec);
    }
  }
  return locale();
}

/** Problems in a language's records and strings: unknown registries or ids, and lines whose {n} slots differ. */
export function checkLocale(l: LocaleDef): string[] {
  const bad: string[] = [];
  const slots = (s: string) => [...new Set(s.match(/\{\d+\}/g) ?? [])].sort().join();
  for (const [src, tr] of Object.entries(l.strings ?? {})) if (slots(src) !== slots(tr)) bad.push(`${l.id}: slots differ in "${src}"`);
  for (const [kind, byId] of Object.entries(l.records ?? {})) {
    const reg = (C as unknown as Record<string, { has(id: string): boolean }>)[kind];
    if (!reg) { bad.push(`${l.id}: no registry ${kind}`); continue; }
    for (const rid of Object.keys(byId)) if (!reg.has(rid)) bad.push(`${l.id}: ${kind} ${rid} does not exist`);
  }
  return bad;
}
