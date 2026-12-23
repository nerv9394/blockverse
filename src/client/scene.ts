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
  box.classList.toggle("indoors", s.main === "room" || s.main === "tavern" || s.main === "underwater");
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
  const all = n.desc.slice(0, 90), look = LOOKS.find(([q]) => q.test(n.name))?.[1] ?? {}, ink = "#1f2628", robe = look.robe ?? ROBES[bit(3, ROBES.length)];
  const skin = look.skin ?? (/面如重棗|紅臉|臉色通紅|滿面紅/.test(all) ? "#c9694a" : /黑臉|面黑|臉黑|黑炭|黝黑|皮膚黑/.test(all) ? "#8a6a50" : /臉色蒼白|面白|白淨/.test(all) ? "#f2e2ca" : ["#ecd3b2", "#e3c29b", "#d9b189"][bit(9, 3)]);
  let g = "";
  const p = (d: string, f: string, x = "") => { g += `<path d="${d}" fill="${f}" ${x}/>`; }, l = (d: string, w = 1, c = ink) => { g += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  const kind = species(n.name, !!n.beast, n.desc);
  if (kind) {
    const B = BEASTS[kind], f = B.fur, dark = mix(f), c2 = (x: number, y: number, q: number, col: string) => { g += `<circle cx="${x}" cy="${y}" r="${q}" fill="${col}"/><circle cx="${40 - x}" cy="${y}" r="${q}" fill="${col}"/>`; }, both = (d: string, m: string, col: string) => { p(d, col); p(m, col); };
    if (kind === "snake") { p("M4 40C2 30 14 32 14 25C14 20 11 18 12 13C13 7 27 7 28 13C29 18 26 20 26 25C26 32 38 30 36 40Z", f); for (const q of [26, 30, 34]) l(`M${15 - (q - 26) / 2} ${q}H${25 + (q - 26) / 2}`, 0.9, dark); c2(16, 14, 1.5, "#f0b84a"); c2(16, 14, 0.6, ink); l("M20 18V24M20 24L18 27M20 24L22 27", 0.9, "#b5402f"); }
    else if (kind === "turtle") { g += `<ellipse cx="20" cy="31" rx="19" ry="14" fill="#5c5a3c"/>`; p("M12 24L20 19L28 24V34L20 39L12 34Z", "#7a744c", 'stroke="#3f3e2a" stroke-width="1"'); l("M12 24L4 22M28 24L36 22M12 34L5 38M28 34L35 38", 1, "#3f3e2a"); p("M14 22C12 12 15 6 20 6S28 12 26 22C24 26 16 26 14 22Z", f); c2(17, 12.4, 1.5, "#f4ead0"); c2(17, 12.6, 0.8, ink); l("M17 18Q20 20 23 18", 1, dark); l("M16 9.6L18.6 10.4M24 9.6L21.4 10.4", 1.1, "#d8d4c0"); }
    else if (kind === "bird") { p("M6 41C8 30 14 27 20 27S32 30 34 41Z", f); p("M20 28C11 26 10 8 20 7S29 26 20 28Z", f); p("M16 8C14 3 18 1 20 5C22 0 27 2 24 8Z", "#b5402f"); c2(16, 15, 2.2, "#f4ead0"); c2(16, 15, 1, ink); p("M17 18L23 18L20 27Z", "#d9a441"); }
    else {
      p("M3 41C6 29 12 26 20 26S34 29 37 41Z", f);
      if (B.ears === "point") both("M10 17L7 4L18 11Z", "M30 17L33 4L22 11Z", f), both("M11 13L9.4 7.4L14.6 11Z", "M29 13L30.6 7.4L25.4 11Z", dark); else if (B.ears === "round") c2(10, 11, 4, f), c2(10, 11, 2, dark); else if (B.ears === "side") both("M10 15L2 12C3 18 7 20 11 19Z", "M30 15L38 12C37 18 33 20 29 19Z", f);
      if (B.horns === "ox") l("M12 11C5 11 3 6 5 2", 3, "#d8cba6"), l("M28 11C35 11 37 6 35 2", 3, "#d8cba6"); else if (B.horns === "ram") l("M13 11C6 5 2 12 6 17", 3, "#cdbd98"), l("M27 11C34 5 38 12 34 17", 3, "#cdbd98"); else if (B.horns === "one") p("M18.4 9L20 -1L21.6 9Z", "#e6dabb");
      p("M8 19C8 11 14 8.6 20 8.6S32 11 32 19C32 26.5 27 33 20 33S8 26.5 8 19Z", f); if (B.face) p("M12 20C11 13 17 13 20 16C23 13 29 13 28 20C28 27 25 31 20 31S12 27 12 20Z", B.face);
      if (kind === "tiger") { l("M20 9V13.4M16.6 9.6L17.4 13M23.4 9.6L22.6 13M9 17L12.6 18M31 17L27.4 18M8.8 21.4L12 21.4M31.2 21.4L28 21.4", 1.5); p("M14 26C14 23 17 22 20 22.6S26 23 26 26 23 31.6 20 31.6 14 29 14 26Z", "#f4ead0"); } else if (B.snout === "pig") { g += `<ellipse cx="20" cy="25" rx="5" ry="3.8" fill="${mix(f)}"/><circle cx="18" cy="25" r="1" fill="${ink}"/><circle cx="22" cy="25" r="1" fill="${ink}"/>`; l("M15.4 28.6L14.6 25.4M24.6 28.6L25.4 25.4", 1.5, "#f4ead0"); } else if (B.snout === "long") p("M15 21C15 19 25 19 25 21L24 30C23 33 17 33 16 30Z", dark); else if (!B.face) p("M14.6 25C15 22.6 17 22 20 22S25 22.6 25.4 25 23 31 20 31 14.2 28 14.6 25Z", kind === "fox" ? "#f4ead0" : "#00000030");
      if (B.snout !== "pig") p("M18 24.4H22L20 27Z", ink); if (kind === "oneeye") { g += `<circle cx="20" cy="17" r="3.6" fill="#f4ead0"/><circle cx="20" cy="17" r="1.7" fill="#a03521"/>`; } else { p("M12.6 18.4L17.4 19.4L14 20.9ZM27.4 18.4L22.6 19.4L26 20.9Z", B.eye ?? "#f0b84a"); }
    }
  } else {
    const kid = nm(/童|孩|小兒|娃/), old = t(/老人|老者|老漢|白髮|白鬍|鬚髮皆白|婆婆|老婆|[六七八九]十(多|來|幾|餘)?歲|年過[六七八]旬/) || nm(/老|翁|婆|叟|公公/), girl = n.gender === "female", monk = nm(/和尚|僧|禪師|方丈|頭陀|長老|羅漢|沙彌|智深/), tao = nm(/道士|道長|道人|真人|天師|仙|道童/) || tag("修士"), hat = tag("官府") || nm(/知縣|知府|府尹|大人|丞相|太守|尚書|皇|帝$|包拯|天子/), arms = nm(/將|帥|都頭|統領|校尉|兵|卒|教頭|元帥/) || (!look.robe && tag("梁山") && bit(11, 3) === 0), wok = nm(/漁|樵|農|船|艄|挑|腳夫|獵/), hair = old ? "#c9c8bf" : ink;
    if (girl && !old) p("M8 18C7 7 14 4 20 4S33 7 32 18C32 24 31 28 32 33H8C9 28 8 24 8 18Z", hair);
    p("M3 41C4 32 11 30 15 29H25C29 30 36 32 37 41Z", arms ? "#5a6468" : robe); p("M16 24H24V30L20 34L16 30Z", skin); p("M15 29L20 35L25 29L28 30L20 40L12 30Z", monk ? "#d9a441" : "#efe7d3"); l("M12.5 30L20 39.5", 0.8, "#00000055");
    if (arms) l("M6 37H34M9 33H31", 1, "#8b979a"); g += `<ellipse cx="20" cy="18" rx="${kid ? 8.6 : 7.6}" ry="${kid ? 8.4 : 9.2}" fill="${skin}"/>`;
    if (monk) { p("M12.4 15C12.6 8 16 7 20 7S27.4 8 27.6 15C26 11 24 10 20 10S14 11 12.4 15Z", "#00000022"); if (bit(4, 2)) g += '<circle cx="18" cy="10" r=".7" fill="#7a5a44"/><circle cx="22" cy="10" r=".7" fill="#7a5a44"/>'; }
    else if (girl) { p("M12 18C11 9 16 7.4 20 7.4S29 9 28 18C27 13 24 11.4 20 11.2C16 11.4 13 13 12 18Z", hair); g += `<circle cx="20" cy="4.6" r="3.6" fill="${hair}"/>`; l("M13.6 5.6L26.8 3.4", 1, "#d9a441"); g += `<circle cx="27" cy="3.4" r="1.3" fill="#c2452d"/>`; if (bit(6, 2)) g += '<circle cx="12.4" cy="22.6" r=".8" fill="#3f8a7c"/><circle cx="27.6" cy="22.6" r=".8" fill="#3f8a7c"/>'; }
    else { p("M12 17C11 9 15 7 20 7S29 9 28 17C27.4 13 26 11.6 20 11.4C14 11.6 12.6 13 12 17Z", hair); if (kid) g += `<circle cx="13" cy="7" r="3" fill="${hair}"/><circle cx="27" cy="7" r="3" fill="${hair}"/>`; else if (hat) { p("M11.6 12.5C11.6 6 14 3 20 3S28.4 6 28.4 12.5Z", ink); l("M11 11.4H3.4M29 11.4H36.6", 2.2); }
      else if (arms) { p("M11 14C11 6 15 4 20 4S29 6 29 14L26.6 12H13.4Z", "#6c787c"); l("M20 4V-1", 1.6, "#c2452d"); } else if (wok) p("M5 13L20 2L35 13C30 11 10 11 5 13Z", "#c0a068", 'stroke="#7a6238" stroke-width=".7"'); else if (tao) { p("M14.6 9L16 2.6H24L25.4 9Z", ink); l("M15 5.6H25", 0.8, "#d9a441"); }
      else if (bit(8, 3) === 0) { p("M12 12.4C12 7 15 6 20 6S28 7 28 12.4L20 10.6Z", mix(robe)); g += `<path d="M27.4 11L33 15L31 17Z" fill="${mix(robe)}"/>`; } else { g += `<circle cx="20" cy="4.8" r="3" fill="${hair}"/>`; l("M15.6 6H24.4", 1, "#c49a4a"); } }
    if (look.extra) g += look.extra;
    // eyes, brows, a mouth, a beard
    const by = old ? 0.9 : girl ? 0.8 : 1.3; l("M14.8 15.6L18 15.2M22 15.2L25.2 15.6", by, old ? "#a9a89f" : ink); l("M15.4 18.2Q16.8 17.4 18.2 18.3M21.8 18.3Q23.2 17.4 24.6 18.2", 1.1); l(girl ? "M19 23Q20 23.8 21 23" : "M18.4 23.4H21.6", girl ? 1.3 : 0.9, girl ? "#b5402f" : "#7a4a3a");
    const full = look.beard === "full" || (!look.beard && !girl && !kid && !old && /虬髯|虯髯|絡腮|鬍子拉碴|滿臉鬍|鋼鬚/.test(n.name + all)), long = look.beard === "long" || (!look.beard && !old && /長鬚|長鬍|美髯|三綹/.test(all));
    if (full) { p("M12 18C12.6 21 14 22 17 21.8Q20 20.8 23 21.8C26 22 27.4 21 28 18C30 27 26 32.6 20 33.6S10 27 12 18Z", hair); for (let i = 0; i < 7; i++) l(`M${12.4 + i * 2.5} ${30 - Math.abs(i - 3)}L${11 + i * 3} ${34.5 - Math.abs(i - 3)}`, 1.1, hair); l("M18.4 24.6H21.6", 1.1, "#b5745a"); }
    else if (long) { p("M14.6 21.8C17 21 19 22 20 22.2C21 22 23 21 25.4 21.8C26.6 28 24 37 20 40C16 37 13.4 28 14.6 21.8Z", hair); l("M18 24V35M22 24V35", 0.5, "#ffffff44"); l("M18.6 24H21.4", 0.9, "#b5745a"); }
    else if (!girl && !kid && look.beard !== "none" && (old || bit(10, 5) < 2)) { p(old ? "M15 23C16.4 22.4 18 22.6 20 22.8C22 22.6 23.6 22.4 25 23C25.4 29 22.4 33.4 20 34.6C17.6 33.4 14.6 29 15 23Z" : "M15.6 22.6C17 21.8 19 22.4 20 22.6C21 22.4 23 21.8 24.4 22.6C24.6 26 22.6 28.4 20 29C17.4 28.4 15.4 26 15.6 22.6Z", hair, 'opacity=".92"'); l("M18.8 24.2H21.2", 0.8, "#7a4a3a"); }
  }
  const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${kind ? "#cbbf9d" : "#d8d9c8"}"/>${g}</svg>`)}`;
  made.set(n.id, url); return url;
}
/** How the best known of the old books look, by the books' own words (《三國演義》, 《水滸傳》, 《三俠五義》, 《西遊記》, 《封神演義》). */
const LOOKS: [RegExp, { skin?: string; beard?: "full" | "long" | "none"; robe?: string; extra?: string }][] = [
  [/^關羽|^關公|關帝/, { skin: "#b9543a", beard: "long", robe: "#3f7a5c" }], [/^張飛/, { skin: "#8a6a50", beard: "full", robe: "#3a4650" }], [/^李逵/, { skin: "#6f523f", beard: "full", robe: "#5a3a30" }],
  [/^包拯/, { skin: "#4f4038", beard: "long", robe: "#33344a", extra: '<path d="M21.6 11.4A2.6 2.6 0 1 1 18.6 14A2 2 0 0 0 21.6 11.4Z" fill="#ecd9a0"/>' }],
  [/^諸葛亮/, { beard: "long", robe: "#dfe0d0", extra: '<path d="M11.6 12C12 5 15 3 20 3S28 5 28.4 12L20 10.4Z" fill="#3a5560"/><path d="M16 3.6V10.8M20 3V10.4M24 3.6V10.8" stroke="#dfe0d0" stroke-width=".8"/>' }],
  [/^劉備/, { beard: "none", robe: "#8c7a3c" }], [/^曹操/, { skin: "#f2e2ca", beard: "long", robe: "#8c2f2a" }], [/^趙雲/, { beard: "none", robe: "#dfe3e0" }], [/^姜子牙/, { beard: "long", robe: "#6b5a7a" }],
  [/^魯智深/, { beard: "full", robe: "#4a5763" }], [/^武松/, { beard: "none", robe: "#3a4650" }], [/^林沖/, { skin: "#d9b189", beard: "full", robe: "#3d5f82" }], [/^宋江/, { skin: "#9a7558", robe: "#4c5a4a" }],
  [/^展昭/, { beard: "none", robe: "#a8372c" }], [/^白玉堂/, { skin: "#f2e2ca", beard: "none", robe: "#e4e3da" }], [/^白娘子/, { skin: "#f6ead6", robe: "#e9e8e0" }],
  [/^哪吒/, { beard: "none", robe: "#c2452d", extra: '<path d="M9 33Q20 41 31 33" fill="none" stroke="#e0b04a" stroke-width="1.8"/>' }],
  [/^如來/, { skin: "#e0b45c", beard: "none", robe: "#c08a35", extra: '<circle cx="20" cy="17" r="16" fill="none" stroke="#e0b04a" stroke-width="1.4"/><path d="M12 16C11 8 15 6 17 6A3.4 3.4 0 0 1 23 6C25 6 29 8 28 16C26 11.6 14 11.6 12 16Z" fill="#33507a"/><circle cx="20" cy="13.4" r="1" fill="#b5402f"/>' }],
];
interface Beast { fur: string; ears?: "point" | "round" | "side"; horns?: "ox" | "ram" | "one"; face?: string; snout?: "pig" | "long"; eye?: string }
const BEASTS = {
  tiger: { fur: "#d08a3c", ears: "round" }, dog: { fur: "#8a6a45", ears: "point" }, blackdog: { fur: "#4a4640", ears: "point" }, fox: { fur: "#c4692f", ears: "point" }, ape: { fur: "#6b4f3a", ears: "round", face: "#e3b98f" }, whiteape: { fur: "#d9d6cb", ears: "round", face: "#d98a72", eye: "#a03521" },
  bear: { fur: "#38322e", ears: "round" }, ox: { fur: "#5b4a3c", ears: "side", horns: "ox", snout: "long" }, ram: { fur: "#a39a86", ears: "side", horns: "ram", snout: "long" }, boar: { fur: "#6b4a44", ears: "point", snout: "pig" }, deer: { fur: "#a9743f", ears: "side", snout: "long", eye: "#1f2628" }, unicorn: { fur: "#7a5a4a", ears: "point", horns: "one", eye: "#e0563a" },
  armour: { fur: "#8c7f62", ears: "side", snout: "long" }, oneeye: { fur: "#6a6a66", ears: "side", horns: "ox" }, snake: { fur: "#5d7f55" }, turtle: { fur: "#8a9468" }, bird: { fur: "#5c4a3e" }, horned: { fur: "#8a4a38", ears: "point", horns: "ram" },
} satisfies Record<string, Beast> as Record<string, Beast>;
/** What animal this is, or "" for one drawn as a person. */
function species(name: string, beast: boolean, desc: string): string {
  const q = (r: RegExp) => r.test(name);
  if (q(/老黿|龜$/)) return "turtle"; if (q(/黑熊精|熊$/)) return "bear"; if (q(/牛魔王/)) return "ox"; if (q(/豬剛鬣|八戒/)) return "boar"; if (q(/猿猴|老猴|小猴|獼猴/)) return "ape"; if (q(/大蛇|蛇$|蟒/)) return "snake"; if (q(/狐狸|老狐|九尾狐/)) return "fox"; if (q(/大蟲|老虎|猛虎/)) return "tiger";
  if (!beast) return "";
  if (q(/狗|犬|狼/)) return q(/黑/) ? "blackdog" : "dog"; if (q(/狸力/)) return "boar"; if (q(/犰狳/)) return "armour"; if (q(/^蜚/)) return "oneeye"; if (q(/朱厭/)) return "whiteape"; if (q(/狌狌|舉父|長右/)) return "ape"; if (q(/土螻|猼訑|狍鴞/)) return "ram"; if (q(/諸懷|犀渠|窮奇/)) return "ox"; if (q(/鹿蜀/)) return "deer"; if (q(/^猙/)) return "unicorn"; if (q(/蠱雕/)) return "bird"; if (q(/馬腹/)) return "tiger";
  return /蛇/.test(desc) ? "snake" : /虎|豹/.test(desc) ? "tiger" : /牛/.test(desc) ? "ox" : /羊/.test(desc) ? "ram" : /鳥|翅/.test(desc) ? "bird" : /猴|猿/.test(desc) ? "ape" : "horned";
}
const mix = (c: string) => `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, "0")).join("")}`;
