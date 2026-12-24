// What stands round the words: the ink picture of the place, or of the one spoken with, changed softly when one gets somewhere else or night falls.
import { ACROSS, DOWN, INK, PEOPLE } from "./ink.js";
import { focusOf, spanOf, pictureOf, whoOf, type Picture, type Sky } from "./sights.js";
import type { NpcDef } from "../shared/npcs.js";

const $ = (id: string) => document.getElementById(id)!;
interface View { pic: Picture; turned: boolean }
let place: View = { pic: "shan", turned: false }, him: { pic: Picture; name: string } | undefined, last = "", spot = "", shownAt = 0, waiting = 0, asked = 0;

/** The place one is in now: its Chinese name, words, the town or land it belongs to, and the ground (artKind). */
export function setScene(name: string, desc: string, town: string, kind: string): void { const at = `${town}|${name}`; if (at !== spot) { spot = at; if (!document.body.classList.contains("fighting")) him = undefined; } place = pictureOf(name, desc, town, kind); repaint(); }
export function setOpening(): void { place = { pic: "shan", turned: false }; him = undefined; repaint(); }
/** While one speaks with somebody (or fights him) the picture is his; nobody: the place again. */
export function setPerson(def?: NpcDef, name = ""): void { const p = def && { pic: `p-${whoOf(def)}` as Picture, name }; if (p?.pic === him?.pic && p?.name === him?.name) return; him = p; requestAnimationFrame(repaint); } // the menu finds its height first

const W = 780, H = 836;
/** A picture as it lies in public/ink: colour on the left, how thickly it covers on the right. Put together here, for the hour. By night the
 *  sheet is a deep blue and the ink stays dark on it, as things are seen under the moon; what is yellow or red glows a little, as if lit from inside (owner 2026-12-24: 「晚上黑白太鬼異」: the ink used to turn white, like the
 *  negative of a photograph). "pale" is that turned ink, only for the strokes of a 絕招 on a dark blot. */
type Light = "day" | "night" | "pale";
function mount(img: CanvasImageSource, w: number, h: number, light: Light): HTMLCanvasElement {
  const a = document.createElement("canvas"); a.width = w * 2; a.height = h; const x = a.getContext("2d", { willReadFrequently: true })!; x.drawImage(img, 0, 0);
  const c = x.getImageData(0, 0, w, h), m = x.getImageData(w, 0, w, h).data, d = c.data, lamp = new Float32Array(light === "night" ? w * h : 0);
  for (let i = 0; i < d.length; i += 4) {
    const cover = m[i + 1]; d[i + 3] = cover < 5 ? 0 : cover; if (light === "day" || cover < 5) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2], hi = Math.max(r, g, b), lo = Math.min(r, g, b), k = Math.max(0, 1 - (hi - lo) / 90) * Math.max(0, 1 - (r + g + b) / 450);
    if (light === "night") {
      const q = 0.3 * k, sat = hi - lo, amber = r === hi && sat > 40 ? Math.max(0, 1 - Math.abs((g - b) / sat - 0.67) / 0.16) * Math.min(1, sat / 90) : 0; if (amber > 0.3) lamp[i / 4] = (amber * cover) / 255;
      d[i] = r * (0.88 - q * 2) + 90 * amber; d[i + 1] = g * (0.82 - q * 2) + 50 * amber; d[i + 2] = b * (0.82 - q * 1.4) + 8 * k; continue;
    }
    d[i] = r + 214 * k; d[i + 1] = g + 209 * k; d[i + 2] = b + 200 * k;
  }
  const o = document.createElement("canvas"); o.width = w; o.height = h; const y = o.getContext("2d")!; y.putImageData(c, 0, 0);
  if (light === "night") { // the lamps: whatever is amber in the picture throws a soft light round itself (made small and drawn large, which every browser can do)
    const n = 12, sw = Math.ceil(w / n), sh = Math.ceil(h / n), sum = new Float32Array(sw * sh); for (let i = 0; i < d.length; i += 4) { const r = lamp[i / 4]!; if (r) { const p = i / 4; sum[Math.floor(Math.floor(p / w) / n) * sw + Math.floor((p % w) / n)]! += r; } }
    y.globalCompositeOperation = "lighter";
    for (let k = 0; k < sum.length; k++) { const v = Math.min(1, sum[k]! / (n * n * 0.35)); if (v < 0.12) continue; const cx = ((k % sw) + 0.5) * n, cy = (Math.floor(k / sw) + 0.5) * n, R = 64, f = y.createRadialGradient(cx, cy, 0, cx, cy, R); f.addColorStop(0, `rgba(255,186,96,${(0.13 * v).toFixed(3)})`); f.addColorStop(0.4, `rgba(236,140,60,${(0.045 * v).toFixed(3)})`); f.addColorStop(1, "rgba(220,120,50,0)"); y.fillStyle = f; y.fillRect(cx - R, cy - R, R * 2, R * 2); }
  }
  return o;
}
const load = (f: string): Promise<HTMLImageElement> => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `ink/${f}.webp?v=${INK}`; });
/** The last few pictures, for going back and forth. */
const kept = new Map<string, HTMLCanvasElement>();
async function picture(pic: Picture | `fx-${string}`, light: Light): Promise<HTMLCanvasElement> {
  const key = pic + light, had = kept.get(key); if (had) { kept.delete(key); kept.set(key, had); return had; }
  const c = mount(await load(pic), W, H, light); kept.set(key, c); if (kept.size > 14) kept.delete(kept.keys().next().value!); return c;
}

/** A stroke for flash.ts: black at any hour; `turned`, pale, to be seen on a blot. */
export const ink = (n: `fx-${string}`, turned = false): Promise<HTMLCanvasElement> => picture(n, turned ? "pale" : "day");

/** How far down the people and the ways out reach, on the screen: what is said must begin below them. */
export function headWords(): number {
  let y = $("sceneHead").getBoundingClientRect().bottom;
  for (const e of document.querySelectorAll("#scene .scene:not(.wiz) > :is(.folk, .folkline, .pill, .ground, .exits)")) { const r = e.getBoundingClientRect(); if (r.height) y = Math.max(y, r.bottom); }
  return y;
}
/** Shows what one would see if anything of it has changed: the place, the one spoken with, the hour, or the room there is for it. */
export function repaint(): void {
  const box = $("paint"), head = $("sceneHead"), views = head.parentElement!, top = box.parentElement!.getBoundingClientRect().top;
  const w = box.clientWidth, h = Math.round(views.getBoundingClientRect().bottom - top); if (w < 50 || h < 50) return;
  const sky = (document.body.dataset.sky ?? "day") as Sky, night = sky === "night" || sky === "dusk", upright = document.documentElement.lang !== "en";
  const bars = document.querySelector(".tabs")!.getBoundingClientRect().bottom - top, pop = $("popup"), menu = !!him && !pop.hidden, fight = !!him && document.body.classList.contains("fighting"), shown = !!him && !head.hidden && (menu || fight);
  document.body.classList.toggle("withhim", shown); // his name in place of the place's; once his menu is gone the page is the place's again, with him still behind it for a while
  const beside = menu && pop.getBoundingClientRect().left > box.getBoundingClientRect().right - 40, rise = menu && !beside ? pop.getBoundingClientRect().top - top - 24 : h, wizard = !!document.querySelector(".scene.wiz"), whole = document.body.classList.contains("looking"), fit = shown, v: View = him ? { pic: him.pic, turned: false } : place;
  // The picture is the ground of the whole page (owner 2026-12-24, from his phone: 「圖好像太小了，其實可以佔全背景」). Name, people, ways out
  // and what there is to see stand on its sky, in that order (「地方名佔太多位置，而且人物在下方，一入去就被對白擋晒」). With somebody's menu open it keeps to what the menu leaves.
  // All the words stand together at the top (owner 2026-12-24: 「場景文字為何不靠上？」); what is left below them is where the picture is clear, and where people's talk comes.
  let foot = headWords(); for (const e of document.querySelectorAll("#scene .scene:not(.wiz) > *")) { const r = e.getBoundingClientRect(); if (r.height) foot = Math.max(foot, r.bottom); }
  const up = foot, words = document.querySelector("#scene .scene:not(.wiz) > .desc")?.getBoundingClientRect(), g = head.hidden ? bars : menu ? rise : wizard || fight || !words?.height ? head.getBoundingClientRect().bottom - top : Math.max(h, up - top);
  const wide = Math.round(w * 1.12), tallest = (wide * H) / W, open = !fit && !shown && !wizard && !whole, clearing = open && words?.height ? h - (up - top) : 0; // is there a part of the page without words?
  // Somebody's picture is a landscape with him in it: it is brought so near that he himself (`spanOf`) fills the room above his menu, or above the blows
  const [crown, sole] = spanOf(v.pic), near = fit ? Math.round(Math.max(150, Math.min(w * 1.12, ((Math.max(96, g - 72) / (sole - crown)) * W) / H))) : 0, tall = (near * H) / W;
  const from = fit ? Math.round(g - 4 - tall * sole) : open ? Math.round(Math.max(-tallest * 0.45, Math.min(bars - 10, (clearing > 64 ? (up - top + h) / 2 : (bars + h) / 2) - tallest * focusOf(v.pic)))) : Math.round(shown || wizard ? bars * 0.42 : bars - 34), need = h - from;
  const cw = open ? wide : Math.round(fit ? near : Math.min(w * 1.32, Math.max(w * 1.06, (need * W) / H))), high = Math.round((cw * H) / W), clear = fit ? 4000 : whole ? need : g - from, start = whole ? -40 : wizard || shown ? Math.round(bars) - from : Math.round(up - top) - from;
  const side = 0.54, key = [head.hidden ? "" : v.pic, v.turned, shown && him?.name, night, w, cw, from, clear, start].join("|");
  box.style.setProperty("--g", `${g}px`); if (key === last) return;
  const wait = 260 - (performance.now() - shownAt); // walking fast one passes by; the picture is of where one slows down
  if (wait > 0 && last) { clearTimeout(waiting); waiting = window.setTimeout(repaint, wait); return; }
  last = key; shownAt = performance.now(); const turn = ++asked;
  const swap = (n?: HTMLElement) => { const old = [...box.children] as HTMLElement[]; old.forEach((o) => o.classList.add("going")); if (n) { if (old.length) n.classList.add("coming"); box.append(n); } window.setTimeout(() => old.forEach((o) => o.remove()), old.length ? 480 : 0); };
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", { day: "#f4f2ec", dawn: "#f3ede4", dusk: "#3a3642", night: "#242c3a" }[sky] ?? "#f4f2ec");
  if (head.hidden || high < 50) { swap(); return; }
  picture(v.pic, night ? "night" : "day").then((src) => {
    if (turn !== asked) return; const leaf = document.createElement("div"), c = document.createElement("canvas"), k = Math.min(2, window.devicePixelRatio || 1); leaf.className = "leaf";
    c.width = Math.round(cw * k); c.height = Math.round(high * k); c.style.width = `${cw}px`; c.style.height = `${high}px`; c.style.top = `${from}px`; c.style.left = `${Math.round(fit ? w * (upright ? 0.6 : 0.67) - cw / 2 : (w - cw) * side)}px`; c.style.setProperty("--clear", `${clear}px`); if (!fit && !whole && clear - start < 56) { c.style.setProperty("--top", "4000px"); c.style.setProperty("--over", ".18"); } else c.style.setProperty("--top", `${start}px`); /* no room for a clear part: all of it quiet */ if (fit) { const q = `linear-gradient(rgba(0,0,0,.16) ${bars - 52 - from}px, #000 ${bars - 24 - from}px, #000 ${g - from - 22}px, transparent ${g - from + 6}px)`; c.style.setProperty("-webkit-mask-image", q); c.style.setProperty("mask-image", q); if (night) c.classList.add("moonlit"); } else c.classList.add("under"); const x = c.getContext("2d")!; x.imageSmoothingQuality = "high"; if (v.turned) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(src, 0, 0, c.width, c.height); leaf.append(c);
    if (shown && him) { const n = document.createElement("div"); n.className = "himname"; n.textContent = him.name; n.style.top = `${bars + 6}px`; n.style.maxHeight = `${Math.max(80, g - bars)}px`; if (upright) n.style.fontSize = `${Math.max(19, Math.min(32, (g - bars - 12) / (him.name.length * 1.17)))}px`; else if (him.name.length > 26) n.style.fontSize = "18px"; leaf.append(n); }
    swap(leaf);
  }, () => { if (turn === asked) { last = ""; swap(); } });
}
new ResizeObserver(() => { clearTimeout(waiting); waiting = window.setTimeout(repaint, 60); }).observe($("sceneHead").parentElement!);

/** The small pictures beside the names, all on one sheet: put together once and handed to the stylesheet. */
document.documentElement.style.setProperty("--sheet", `${ACROSS * 100}% ${DOWN * 100}%`); // as many rows as there are
load("people").then((img) => mount(img, ACROSS * 128, DOWN * 128, "day").toBlob((b) => { if (b) document.documentElement.style.setProperty("--people-day", `url(${URL.createObjectURL(b)})`); }), () => { /* names alone will do */ });
/** Where on that sheet a person stands. */
export function mark(def: NpcDef): string { const i = PEOPLE.indexOf(whoOf(def)); return `${((i % ACROSS) / (ACROSS - 1)) * 100}% ${(Math.floor(i / ACROSS) / (DOWN - 1)) * 100}%`; }
