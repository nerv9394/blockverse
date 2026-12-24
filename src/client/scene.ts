// What stands round the words: the ink picture of the place, or of the one spoken with, changed softly when one gets somewhere else or night falls.
import { ACROSS, DOWN, INK, PEOPLE } from "./ink.js";
import { pictureOf, whoOf, type Picture, type Sky } from "./sights.js";
import type { NpcDef } from "../shared/npcs.js";

const $ = (id: string) => document.getElementById(id)!;
interface View { pic: Picture; turned: boolean }
let place: View = { pic: "shan", turned: false }, him: { pic: Picture; name: string } | undefined, last = "", shownAt = 0, waiting = 0, asked = 0;

/** The place one is in now: its Chinese name, words, the town or land it belongs to, and the ground (artKind). */
export function setScene(name: string, desc: string, town: string, kind: string): void { place = pictureOf(name, desc, town, kind); repaint(); }
export function setOpening(): void { place = { pic: "shan", turned: false }; him = undefined; repaint(); }
/** While one speaks with somebody (or fights him) the picture is his; nobody: the place again. */
export function setPerson(def?: NpcDef, name = ""): void { const p = def && { pic: `p-${whoOf(def)}` as Picture, name }; if (p?.pic === him?.pic && p?.name === him?.name) return; him = p; requestAnimationFrame(repaint); } // the menu finds its height first

const W = 780, H = 836;
/** A picture as it lies in public/ink: colour on the left, how thickly it covers on the right. Put together here, for paper by day or by night:
 *  at night the ink turns pale and the colours stay (owner 2026-12-24: 「還是要有日夜交換」). */
function mount(img: CanvasImageSource, w: number, h: number, night: boolean): HTMLCanvasElement {
  const a = document.createElement("canvas"); a.width = w * 2; a.height = h; const x = a.getContext("2d", { willReadFrequently: true })!; x.drawImage(img, 0, 0);
  const c = x.getImageData(0, 0, w, h), m = x.getImageData(w, 0, w, h).data, d = c.data;
  for (let i = 0; i < d.length; i += 4) {
    const cover = m[i + 1]; d[i + 3] = cover < 5 ? 0 : cover; if (!night || cover < 5) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b), k = Math.max(0, 1 - (hi - lo) / 90) * Math.max(0, 1 - (r + g + b) / 450);
    d[i] = r + 214 * k; d[i + 1] = g + 209 * k; d[i + 2] = b + 200 * k;
  }
  const o = document.createElement("canvas"); o.width = w; o.height = h; o.getContext("2d")!.putImageData(c, 0, 0); return o;
}
const load = (f: string): Promise<HTMLImageElement> => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `ink/${f}.webp?v=${INK}`; });
/** The last few pictures, for going back and forth. */
const kept = new Map<string, HTMLCanvasElement>();
async function picture(pic: Picture | `fx-${string}`, night: boolean): Promise<HTMLCanvasElement> {
  const key = pic + (night ? "*" : ""), had = kept.get(key); if (had) { kept.delete(key); kept.set(key, had); return had; }
  const c = mount(await load(pic), W, H, night); kept.set(key, c); if (kept.size > 14) kept.delete(kept.keys().next().value!); return c;
}

/** A stroke for flash.ts, by the hour; `turned`, the other way about, to be seen on a blot. */
export const ink = (n: `fx-${string}`, turned = false): Promise<HTMLCanvasElement> => { const sky = document.body.dataset.sky; return picture(n, (sky === "night" || sky === "dusk") !== turned); };

/** Shows what one would see if anything of it has changed: the place, the one spoken with, the hour, or the room there is for it. */
export function repaint(): void {
  const box = $("paint"), head = $("sceneHead"), views = head.parentElement!, top = box.parentElement!.getBoundingClientRect().top;
  const w = box.clientWidth, h = Math.round(views.getBoundingClientRect().bottom - top); if (w < 50 || h < 50) return;
  const bars = document.querySelector(".tabs")!.getBoundingClientRect().bottom - top, pop = $("popup"), rise = him && !pop.hidden ? pop.getBoundingClientRect().top - top - 24 : 1e9, g = head.hidden ? bars : Math.min(rise, head.getBoundingClientRect().bottom - top);
  const sky = (document.body.dataset.sky ?? "day") as Sky, night = sky === "night" || sky === "dusk", v: View = him ? { pic: him.pic, turned: false } : place, upright = document.documentElement.lang !== "en";
  const wizard = !!document.querySelector(".scene.wiz"), left = upright && !wizard ? 62 : 0, low = g - bars < 150, up = !upright && !low && !wizard ? -36 : him || low ? 8 : 40, /* an English name stands over the picture, a Chinese one beside it */ high = Math.min(g - bars + up + 22, ((w - left + 14) * H) / W), key = [head.hidden ? "" : v.pic, v.turned, him?.name, night, w, Math.round(high), Math.round(bars)].join("|");
  box.style.height = `${h}px`; box.style.setProperty("--g", `${g}px`); if (key === last) return;
  const wait = 260 - (performance.now() - shownAt); // walking fast one passes by; the picture is of where one slows down
  if (wait > 0 && last) { clearTimeout(waiting); waiting = window.setTimeout(repaint, wait); return; }
  last = key; shownAt = performance.now(); const turn = ++asked;
  const swap = (n?: HTMLElement) => { const old = [...box.children] as HTMLElement[]; old.forEach((o) => o.classList.add("going")); if (n) { if (old.length) n.classList.add("coming"); box.append(n); } window.setTimeout(() => old.forEach((o) => o.remove()), old.length ? 480 : 0); };
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", { day: "#f4f2ec", dawn: "#f3ede4", dusk: "#1b1c21", night: "#12161a" }[sky] ?? "#f4f2ec");
  document.body.classList.toggle("withhim", !!him && !head.hidden);
  if (head.hidden || high < 50) { swap(); return; }
  picture(v.pic, night).then((src) => {
    if (turn !== asked) return; const leaf = document.createElement("div"), c = document.createElement("canvas"), k = Math.min(2, window.devicePixelRatio || 1), cw = (high * W) / H; leaf.className = "leaf";
    c.width = Math.round(cw * k); c.height = Math.round(high * k); c.style.width = `${cw}px`; c.style.height = `${high}px`; c.style.top = `${bars - up}px`; c.style.right = `${low && !wizard ? -2 : Math.max(-6, (w - left - cw) / 2 - 4)}px`; const x = c.getContext("2d")!; x.imageSmoothingQuality = "high"; if (v.turned) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0, c.width, c.height); leaf.append(c);
    if (him) { const n = document.createElement("div"); n.className = "himname"; n.textContent = him.name; n.style.top = `${bars + 6}px`; n.style.maxHeight = `${Math.max(80, high)}px`; if (upright) n.style.fontSize = `${Math.max(19, Math.min(32, (high - 12) / (him.name.length * 1.17)))}px`; leaf.append(n); }
    swap(leaf);
  }, () => { if (turn === asked) { last = ""; swap(); } });
}
new ResizeObserver(() => { clearTimeout(waiting); waiting = window.setTimeout(repaint, 60); }).observe($("sceneHead").parentElement!);

/** The small pictures beside the names, all on one sheet: put together once for day and once for night, and handed to the stylesheet. */
load("people").then((img) => { for (const night of [false, true]) mount(img, ACROSS * 128, DOWN * 128, night).toBlob((b) => { if (b) document.documentElement.style.setProperty(night ? "--people-night" : "--people-day", `url(${URL.createObjectURL(b)})`); }); }, () => { /* names alone will do */ });
/** Where on that sheet a person stands. */
export function mark(def: NpcDef): string { const i = PEOPLE.indexOf(whoOf(def)); return `${((i % ACROSS) / (ACROSS - 1)) * 100}% ${(Math.floor(i / ACROSS) / (DOWN - 1)) * 100}%`; }
