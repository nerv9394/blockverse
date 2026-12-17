// Languages players can pick. The game text is written in zh-Hant, so that one needs no strings.
// To add a language: a record with its `name`, `strings` (original line -> translation, keeping the {0} slots)
// and `records` (registry -> id -> fields to show instead, e.g. npcs: { zhanzhao: { name: "Zhan Zhao", desc: "…" } }).
// Lines missing from a language show in the original. test/i18n.test.mjs checks every language.
import type { LocaleDef } from "../i18n.js";
import { LOCALE_EN } from "./locale_en.js";

export const LOCALES: LocaleDef[] = [
  { id: "zh-Hant", name: "繁體中文" },
  LOCALE_EN,
];
