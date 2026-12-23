// What stands round the words: the picture of the place (painter.ts), changed softly when one gets somewhere else or the hour turns, and small portraits.
import { paint, sceneryOf, TONES, type Scenery, type Sky } from "./painter.js";
import { asWritten } from "../shared/i18n.js";
import type { NpcDef } from "../shared/npcs.js";

const $ = (id: string) => document.getElementById(id)!;
let last = "", shownAt = 0, waiting = 0, want: { name: string; s: Scenery } = { name: "方寸江湖", s: { main: "terrace", pines: true } };

/** The place one is in now: its Chinese name, words, the town or land it belongs to, and the ground (artKind). */
export function setScene(name: string, desc: string, place: string, kind: string): void { want = { name: `${place}|${name}`, s: sceneryOf(name, desc, place, kind) }; repaint(); }
export function setOpening(): void { want = { name: "方寸江湖", s: { main: "terrace", pines: true } }; repaint(); }

/** Paints if anything one would see has changed: the place, the hour, the weather, or the room there is for it. */
export function repaint(): void {
  const box = $("paint"), head = $("sceneHead"), views = head.parentElement!, top = box.parentElement!.getBoundingClientRect().top;
  const w = box.clientWidth, h = Math.round(views.getBoundingClientRect().bottom - top), hr = head.getBoundingClientRect();
  const g = Math.round((head.hidden ? (document.querySelector(".tabs")!.getBoundingClientRect().bottom + 2) : hr.bottom) - top);
  const bars = document.querySelector(".tabs")!.getBoundingClientRect().bottom - top;
  if (w < 50 || h < 50) return;
  const s: Scenery = head.hidden ? { main: "bare" } : want.s, sky = (document.body.dataset.sky ?? "day") as Sky, weather = document.body.dataset.weather ?? "clear", key = [head.hidden ? "" : want.name, sky, weather, w, h, g].join("|");
  if (key === last) return;
  const wait = 320 - (performance.now() - shownAt); // walking fast one passes by; the picture is of where one slows down
  if (wait > 0 && last) { clearTimeout(waiting); waiting = window.setTimeout(repaint, wait); return; }
  const first = !last; last = key; shownAt = performance.now();
  const c = document.createElement("canvas"); c.style.height = `${h}px`;
  try { paint(c, want.name, s, sky, weather, w, h, g, Math.min(g * 0.4, bars * 0.72), head.childElementCount ? bars + 34 : 0); } catch (e) { console.warn("paint", e); return; }
  box.style.setProperty("--g", `${g}px`); box.style.height = `${h}px`;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", TONES[sky].sky[0]);
  const old = [...box.children].filter((x) => x.tagName === "CANVAS");
  if (!first) c.className = "coming";
  box.append(c);
  window.setTimeout(() => old.forEach((x) => x.remove()), first ? 0 : 520);
}
new ResizeObserver(() => { clearTimeout(waiting); waiting = window.setTimeout(repaint, 60); }).observe($("sceneHead").parentElement!);

// ---------- portraits ----------
const ROBES = ["#3d6f82", "#4c7f6c", "#9a4a36", "#6b5a7a", "#8a6d3c", "#4a5763", "#7a3f4e", "#56713f"];
const made = new Map<string, string>();
/** A small face in ink, always the same for the same person: hair and hat by what he is, the robe by who he is. */
export function portrait(def: NpcDef): string {
  const had = made.get(def.id); if (had) return had;
  const n = asWritten("npcs", def); // read off the Chinese record, whatever the language
  let h = 7; for (const c of n.id) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  const bit = (k: number, m: number) => (h >>> k) % m, t = (r: RegExp) => r.test(n.name + (n.tags ?? []).join("") + n.desc.slice(0, 60)), nm = (r: RegExp) => r.test(n.name), tag = (s: string) => !!n.tags?.includes(s);
  const robe = ROBES[bit(3, ROBES.length)], ink = "#1f2628", skin = ["#ecd3b2", "#e3c29b", "#d9b189"][bit(9, 3)];
  let g = "";
  const p = (d: string, f: string, x = "") => { g += `<path d="${d}" fill="${f}" ${x}/>`; }, l = (d: string, w = 1, c = ink) => { g += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const animal = !!n.beast || nm(/黿|龜$|虎$|狼$|蛇$|熊$|猿$|猴$|狗$|犬$|鹿$|馬$|牛$|鷹$|狐$/);
  if (animal) {
    const f = ["#4a4640", "#5b3f33", "#33474c", "#6b5a3f"][bit(5, 4)], k = bit(7, 3);
    p("M4 40C6 27 12 24 20 24S34 27 36 40Z", f); if (k === 0) p("M10 17L8 5L17 12ZM30 17L32 5L23 12Z", f); else if (k === 1) { l("M13 13C8 10 7 6 9 3", 2.4, "#cdbd98"); l("M27 13C32 10 33 6 31 3", 2.4, "#cdbd98"); } else p("M9 16C5 10 8 6 12 7L17 13ZM31 16C35 10 32 6 28 7L23 13Z", f);
    p("M8 19C8 11 14 9 20 9S32 11 32 19C32 26 27 33 20 33S8 26 8 19Z", f); p("M14 26C14 23 17 22 20 22S26 23 26 26 23 32 20 32 14 29 14 26Z", "#00000033"); p("M18 25H22L20 27.4Z", ink); p("M12 18L17 19.5L13 21ZM28 18L23 19.5L27 21Z", "#f0b84a");
  } else {
    const kid = nm(/童|孩|小兒|娃/), old = t(/老人|老者|老漢|白髮|白鬍|鬚髮皆白|婆婆|老婆|七十|八十|六十/) || nm(/老|翁|婆|叟|公公/), girl = n.gender === "female", monk = nm(/和尚|僧|禪師|方丈|頭陀|長老|羅漢|沙彌|智深/), tao = nm(/道士|道長|道人|真人|天師|仙|道童/) || tag("修士"), hat = tag("官府") || nm(/知縣|知府|府尹|大人|丞相|太守|尚書|皇|帝/), arms = nm(/將|帥|都頭|統領|校尉|兵|卒|教頭|元帥/) || (tag("梁山") && bit(11, 3) === 0), wok = nm(/漁|樵|農|船|艄|挑|腳夫|獵/), hair = old ? "#c9c8bf" : ink;
    if (girl && !old) p("M8 18C7 7 14 4 20 4S33 7 32 18C32 24 31 28 32 33H8C9 28 8 24 8 18Z", hair);
    p("M3 41C4 32 11 30 15 29H25C29 30 36 32 37 41Z", arms ? "#5a6468" : robe); p("M16 24H24V30L20 34L16 30Z", skin); p("M15 29L20 35L25 29L28 30L20 40L12 30Z", monk ? "#d9a441" : "#efe7d3"); l("M12.5 30L20 39.5", 0.8, "#00000055");
    if (arms) l("M6 37H34M9 33H31", 1, "#8b979a"); g += `<ellipse cx="20" cy="18" rx="${kid ? 8.6 : 7.6}" ry="${kid ? 8.4 : 9.2}" fill="${skin}"/>`;
    if (monk) { p("M12.4 15C12.6 8 16 7 20 7S27.4 8 27.6 15C26 11 24 10 20 10S14 11 12.4 15Z", "#00000022"); if (bit(4, 2)) g += '<circle cx="18" cy="10" r=".7" fill="#7a5a44"/><circle cx="22" cy="10" r=".7" fill="#7a5a44"/>'; }
    else if (girl) { p("M12 18C11 9 16 7.4 20 7.4S29 9 28 18C27 13 24 11.4 20 11.2C16 11.4 13 13 12 18Z", hair); g += `<circle cx="20" cy="4.6" r="3.6" fill="${hair}"/>`; l("M13.6 5.6L26.8 3.4", 1, "#d9a441"); g += `<circle cx="27" cy="3.4" r="1.3" fill="#c2452d"/>`; if (bit(6, 2)) g += '<circle cx="12.4" cy="22.6" r=".8" fill="#3f8a7c"/><circle cx="27.6" cy="22.6" r=".8" fill="#3f8a7c"/>'; }
    else { p("M12 17C11 9 15 7 20 7S29 9 28 17C27.4 13 26 11.6 20 11.4C14 11.6 12.6 13 12 17Z", hair); if (kid) g += `<circle cx="13" cy="7" r="3" fill="${hair}"/><circle cx="27" cy="7" r="3" fill="${hair}"/>`; else if (hat) { p("M11.6 12.5C11.6 6 14 3 20 3S28.4 6 28.4 12.5Z", ink); l("M11 11.4H3.4M29 11.4H36.6", 2.2); }
      else if (arms) { p("M11 14C11 6 15 4 20 4S29 6 29 14L26.6 12H13.4Z", "#6c787c"); l("M20 4V-1", 1.6, "#c2452d"); } else if (wok) p("M5 13L20 2L35 13C30 11 10 11 5 13Z", "#c0a068", 'stroke="#7a6238" stroke-width=".7"'); else if (tao) { p("M14.6 9L16 2.6H24L25.4 9Z", ink); l("M15 5.6H25", 0.8, "#d9a441"); }
      else if (bit(8, 3) === 0) { p("M12 12.4C12 7 15 6 20 6S28 7 28 12.4L20 10.6Z", mix(robe)); g += `<path d="M27.4 11L33 15L31 17Z" fill="${mix(robe)}"/>`; } else { g += `<circle cx="20" cy="4.8" r="3" fill="${hair}"/>`; l("M15.6 6H24.4", 1, "#c49a4a"); } }
    // eyes, brows, a mouth, a beard
    const by = old ? 0.9 : girl ? 0.8 : 1.3; l("M14.8 15.6L18 15.2M22 15.2L25.2 15.6", by, old ? "#a9a89f" : ink); l("M15.4 18.2Q16.8 17.4 18.2 18.3M21.8 18.3Q23.2 17.4 24.6 18.2", 1.1); l(girl ? "M19 23Q20 23.8 21 23" : "M18.4 23.4H21.6", girl ? 1.3 : 0.9, girl ? "#b5402f" : "#7a4a3a");
    if (!girl && !kid && (old || bit(10, 5) < 2)) { p(old ? "M15 23C16.4 22.4 18 22.6 20 22.8C22 22.6 23.6 22.4 25 23C25.4 29 22.4 33.4 20 34.6C17.6 33.4 14.6 29 15 23Z" : "M15.6 22.6C17 21.8 19 22.4 20 22.6C21 22.4 23 21.8 24.4 22.6C24.6 26 22.6 28.4 20 29C17.4 28.4 15.4 26 15.6 22.6Z", hair, 'opacity=".92"'); l("M18.8 24.2H21.2", 0.8, "#7a4a3a"); }
  }
  const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${animal ? "#c3b48e" : "#d8d9c8"}"/>${g}</svg>`)}`;
  made.set(n.id, url); return url;
}
const mix = (c: string) => `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, "0")).join("")}`;
