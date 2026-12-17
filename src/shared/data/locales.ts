// Languages players can pick. The game text is written in zh-Hant, so that one needs no strings.
// To add a language: a record with its `name`, `strings` (original line -> translation, keeping the {0} slots)
// and `records` (registry -> id -> fields to show instead, e.g. npcs: { zhanzhao: { name: "Zhan Zhao", desc: "…" } }).
// Lines missing from a language show in the original. test/i18n.test.mjs checks every language.
import type { LocaleDef } from "../i18n.js";

export const LOCALES: LocaleDef[] = [
  { id: "zh-Hant", name: "繁體中文" },
  // English (owner 2026-12-17): its dictionary (locale_en.ts, about 1 MB) is fetched only when someone picks it
  // (client `loadLocale`), so a start-up never waits for it (owner 2026-12-18: the page timed out after a long break).
  { id: "en", name: "English", dict: {} },
];
