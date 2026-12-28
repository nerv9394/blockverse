// 江湖全圖, painted in ink on the spot from the world itself (rules/atlas.ts says what may be seen). The ground is painted once for a world, a sky and what one knows;
// names and marks are written over it at every move, so they stay the same size however near one looks.
import { hash2 } from "../shared/noise.js";
import { generateTile } from "../shared/world.js";
import { TROD, trodSpot, type Goal, type Mark } from "../shared/rules/atlas.js";
import type { Game, Player } from "../shared/game.js";
import { C } from "../shared/content.js";

type Ctx = CanvasRenderingContext2D;
/** Pixels of the painted ground to a cell. */
const PX = 2, STEP = 4;
const canvas = (w: number, h: number): [HTMLCanvasElement, Ctx] => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext("2d")!]; };
const rgb = (s: string): [number, number, number] => { const [, c] = canvas(1, 1); c.fillStyle = s; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
const mix = (a: number[], b: number[], t: number): string => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(",")})`;

export interface Land { img: HTMLCanvasElement; x0: number; y0: number; w: number; h: number }
let land: (Land & { key: string }) | undefined, ground: (Land & { key: string }) | undefined;

/** The country under it all: water, hills and woods. */
function paintLand(g: Game, ink: number[], paper: number[], dark: boolean, key: string): Land {
  if (land?.key === key) return land;
  const at = g.world.places.where().filter((w) => !C.places.get(w.id)?.inside), pad = 70, seed = g.world.seed;
  const x0 = Math.floor((Math.min(...at.map((p) => p.x)) - pad) / STEP) * STEP, y0 = Math.floor((Math.min(...at.map((p) => p.y)) - pad) / STEP) * STEP;
  const w = Math.ceil((Math.max(...at.map((p) => p.x)) + pad - x0) / STEP) * STEP, h = Math.ceil((Math.max(...at.map((p) => p.y)) + pad - y0) / STEP) * STEP;
  // what lies on each cell, read once; every wash is soft at its edge because it is painted small and drawn large
  const kinds: Record<string, [number[], number]> = {
    water: [dark ? [84, 122, 160] : [104, 136, 152], 0.62], stone: [ink, 0.2], ore: [ink, 0.2], snow: [dark ? [196, 208, 226] : [255, 255, 255], dark ? 0.2 : 0.9], desert: [dark ? [198, 170, 116] : [214, 184, 126], dark ? 0.26 : 0.44],
    sand: [[206, 180, 128], dark ? 0.24 : 0.36], paddy: [[112, 164, 142], dark ? 0.26 : 0.32], field: [[198, 178, 98], dark ? 0.2 : 0.3], tree: [[86, 124, 92], 0.24], bamboo: [[92, 146, 100], 0.26], grass: [[140, 164, 120], 0.12], reed: [[178, 168, 116], 0.26],
  };
  const [wash, wc] = canvas(w, h), px = wc.createImageData(w, h), rim = 40, land1 = new Array<string>(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = land1[y * w + x] = generateTile(seed, x0 + x, y0 + y), k = kinds[t]; if (!k) continue;
    const at4 = (y * w + x) * 4, a = k[1] * Math.min(1, x / rim, y / rim, (w - x) / rim, (h - y) / rim);
    px.data[at4] = k[0][0]; px.data[at4 + 1] = k[0][1]; px.data[at4 + 2] = k[0][2]; px.data[at4 + 3] = a * 255;
  }
  wc.putImageData(px, 0, 0);
  const tile = (x: number, y: number): string => land1[(Math.round(y) - y0) * w + Math.round(x) - x0] ?? "";
  const [img, ctx] = canvas(w * PX, h * PX);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
  // laid down three times a little apart, so that single trees and stones melt into one tone
  for (const [dx, dy, al] of [[0, 0, 0.5], [2, 1, 0.34], [-1, -2, 0.34]]) { ctx.globalAlpha = al; ctx.drawImage(wash, dx, dy, w * PX, h * PX); }
  ctx.globalAlpha = 1;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  const line = `rgb(${ink.join(",")})`, R = (x: number, y: number, n: number) => hash2(seed, x, y, 600 + n), share = (x: number, y: number, kind: string): number => { let n = 0; for (let j = -4; j <= 4; j += 2) for (let i = -4; i <= 4; i += 2) if (tile(x + i, y + j) === kind) n++; return n / 25; };
  // back to front, so that nearer hills stand before the farther ones
  for (let y = y0 + 30; y < y0 + h - 22; y += 7) for (let x = x0 + 24; x < x0 + w - 24; x += 7) {
    const cx = x + (R(x, y, 1) - 0.5) * 6, cy = y + (R(x, y, 2) - 0.5) * 6, t = tile(cx, cy), X = (cx - x0) * PX, Y = (cy - y0) * PX;
    if ((t === "stone" || t === "ore") && R(x, y, 3) < 0.62) {
      const deep = share(cx, cy, "stone"); if (deep < 0.3) continue;
      const tall = (6 + deep * 13 + R(x, y, 4) * 6) * PX * 0.62, half = tall * (0.62 + R(x, y, 5) * 0.3), top = X + (R(x, y, 6) - 0.5) * half * 0.5;
      // the paper shows through the body; shade falls from the ridge on one side
      ctx.beginPath(); ctx.moveTo(X - half, Y); ctx.quadraticCurveTo(top - half * 0.35, Y - tall * 0.55, top, Y - tall); ctx.quadraticCurveTo(top + half * 0.4, Y - tall * 0.5, X + half, Y); ctx.closePath();
      const body = ctx.createLinearGradient(0, Y - tall, 0, Y); body.addColorStop(0, mix(paper, ink, 0.2)); body.addColorStop(1, `rgba(${paper.join(",")},0)`); ctx.fillStyle = body; ctx.globalAlpha = 0.9; ctx.fill();
      ctx.strokeStyle = line; ctx.globalAlpha = 0.62; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(X - half * 0.9, Y - tall * 0.06); ctx.quadraticCurveTo(top - half * 0.35, Y - tall * 0.55, top, Y - tall); ctx.stroke();
      ctx.globalAlpha = 0.34; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(top, Y - tall); ctx.quadraticCurveTo(top + half * 0.4, Y - tall * 0.5, X + half * 0.8, Y - tall * 0.1); ctx.stroke();
      ctx.globalAlpha = 0.24; for (let n = 1; n < 4; n++) { const u = n / 4; ctx.beginPath(); ctx.moveTo(top + half * 0.12 * n, Y - tall * (1 - u * 0.7)); ctx.lineTo(top + half * (0.1 * n - 0.06), Y - tall * (0.72 - u * 0.6)); ctx.stroke(); }
    } else if (t === "water") {
      if (R(x, y, 9) < 0.22) { ctx.strokeStyle = line; ctx.globalAlpha = 0.2; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X - 6, Y); ctx.quadraticCurveTo(X - 3, Y - 2.5, X, Y); ctx.quadraticCurveTo(X + 3, Y + 2.5, X + 7, Y - 0.5); ctx.stroke(); }
    } else if (t === "desert") {
      if (R(x, y, 9) < 0.3) { ctx.strokeStyle = line; ctx.globalAlpha = 0.16; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X - 11, Y); ctx.quadraticCurveTo(X - 2, Y - 7, X + 3, Y - 4); ctx.quadraticCurveTo(X + 8, Y - 1, X + 13, Y); ctx.stroke(); }
    } else if (share(cx, cy, "tree") + share(cx, cy, "bamboo") > 0.17 && R(x, y, 7) < 0.6) {
      for (let n = 0; n < 3; n++) { const a = X + (R(x, y, 8 + n) - 0.5) * 13, b = Y + (R(x, y, 12 + n) - 0.5) * 7; ctx.fillStyle = line; ctx.globalAlpha = 0.15 + R(x, y, 16 + n) * 0.14; ctx.beginPath(); ctx.ellipse(a, b, 2.6 + R(x, y, 20) * 1.4, 1.9, 0, 0, 7); ctx.fill(); }
    }
  }
  // the roads, as a brush touches them in: short, with breath between
  ctx.fillStyle = line; ctx.globalAlpha = 0.38;
  for (const k of g.world.places.roads.keys()) { const [x, y] = k.split(",").map(Number); if ((x + y) % 5 < 3) ctx.fillRect((x - x0) * PX, (y - y0) * PX, 1.7, 1.7); }
  land = { key, img, x0, y0, w, h };
  return land;
}
/** What one knows of it: all, or the ground one has walked, its edge fading into bare paper. */
function paintGround(l: Land, p: Player, marks: Mark[], key: string): Land {
  if (p.martial?.atlas) return l;
  if (ground?.key === key) return ground;
  const n = TROD, [veil, vc] = canvas(l.w / n + 1, l.h / n + 1), spot = (x: number, y: number, r: number) => { const X = (x - l.x0) / n, Y = (y - l.y0) / n, f = vc.createRadialGradient(X, Y, 0, X, Y, r); f.addColorStop(0, "#000"); f.addColorStop(0.55, "rgba(0,0,0,.85)"); f.addColorStop(1, "rgba(0,0,0,0)"); vc.fillStyle = f; vc.fillRect(X - r, Y - r, r * 2, r * 2); };
  for (const k of p.martial?.trod ?? []) { const s = trodSpot(k); spot(s.x + n / 2, s.y + n / 2, 2.6); }
  for (const m of marks) if (m.been && m.kind === "place") spot(m.x, m.y, 2.8);
  spot(p.x, p.y, 2.6);
  const [img, c] = canvas(l.img.width, l.img.height);
  c.drawImage(l.img, 0, 0); c.globalCompositeOperation = "destination-in"; c.imageSmoothingQuality = "high"; c.drawImage(veil, 0, 0, veil.width * n * PX, veil.height * n * PX);
  ground = { ...l, key, img };
  return ground;
}

export interface View { x: number; y: number; k: number }
export interface Words { blank: string; cloud: string }
/** Draw it all on `el` (css pixels w × h) and say where each mark came to stand. */
export function drawAtlas(el: HTMLCanvasElement, g: Game, p: Player, view: View, marks: Mark[], goals: Goal[], picked: string | undefined, words: Words): { l: Land; spots: { m: Mark; x: number; y: number }[] } {
  const css = getComputedStyle(document.body), tone = (n: string) => css.getPropertyValue(n).trim(), paper = rgb(tone("--paper")), ink = rgb(tone("--ink")), hot = tone("--cinnabar") || tone("--hot"), dark = paper[0] < 128;
  const key = `${g.world.seedText}|${g.world.gen}|${paper}|${ink}`, l = paintLand(g, ink, paper, dark, key), known = paintGround(l, p, marks, `${key}|${p.id}|${p.martial?.trod?.length}|${marks.filter((m) => m.been).length}`);
  const r = Math.min(3, devicePixelRatio || 1), W = el.clientWidth, H = el.clientHeight;
  if (el.width !== Math.round(W * r) || el.height !== Math.round(H * r)) { el.width = Math.round(W * r); el.height = Math.round(H * r); }
  const c = el.getContext("2d")!, X = (x: number) => (x - view.x) * view.k + W / 2, Y = (y: number) => (y - view.y) * view.k + H / 2;
  c.setTransform(r, 0, 0, r, 0, 0); c.globalAlpha = 1; c.fillStyle = `rgb(${paper.join(",")})`; c.fillRect(0, 0, W, H);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.drawImage(known.img, X(l.x0), Y(l.y0), l.w * view.k, l.h * view.k);
  const o = g.world.places.outside(p.x, p.y), spots: { m: Mark; x: number; y: number }[] = [], full = `rgb(${ink.join(",")})`, pale = `rgba(${paper.join(",")}`, serif = tone("--serif") || "serif";
  // clouds and blanks lie on the land itself
  for (const m of marks) {
    if (m.kind === "place") continue;
    const x = X(m.x), y = Y(m.y), q = (m.kind === "misty" ? 19 : 18) * view.k;
    if (x < -q * 2 || y < -q * 2 || x > W + q * 2 || y > H + q * 2) continue;
    c.globalAlpha = 1;
    for (let n = 0; n < (m.kind === "misty" ? 7 : 1); n++) {
      const a = n * 0.9 + (m.x & 7), far = n ? q * 0.55 : 0, ax = x + Math.cos(a) * far, ay = y + Math.sin(a) * far * 0.55, f = c.createRadialGradient(ax, ay, 0, ax, ay, q * (n ? 0.62 : 0.95));
      f.addColorStop(0, `${pale},.96)`); f.addColorStop(0.6, `${pale},.8)`); f.addColorStop(1, `${pale},0)`); c.fillStyle = f; c.fillRect(ax - q, ay - q, q * 2, q * 2);
    }
    if (m.kind === "misty") { // two or three turns of a dry brush, as clouds are drawn
      c.strokeStyle = full; c.lineCap = "round"; c.globalAlpha = 0.34; const u = Math.max(9, q * 0.42);
      for (let n = 0; n < 3; n++) { const bx = x + (n - 1) * u * 0.9, by = y + (n % 2 ? -u * 0.42 : u * 0.24); c.lineWidth = 1.2; c.beginPath(); c.moveTo(bx - u * 0.8, by + u * 0.2); c.bezierCurveTo(bx - u * 0.7, by - u * 0.5, bx + u * 0.2, by - u * 0.6, bx + u * 0.35, by - u * 0.1); c.bezierCurveTo(bx + u * 0.4, by + u * 0.2, bx, by + u * 0.2, bx + u * 0.02, by - u * 0.02); c.stroke(); }
    }
  }
  // names: what matters most is written first, and nothing over what is written already
  const taken: [number, number, number, number][] = [], free = (a: number, b: number, w: number, h: number) => !taken.some(([p1, q1, w1, h1]) => a < p1 + w1 && p1 < a + w && b < q1 + h1 && q1 < b + h);
  const write = (text: string, x: number, y: number, size: number, color: string, alpha: number, weight = 400, must = false): boolean => {
    c.font = `${weight} ${size}px ${serif}`; const w = c.measureText(text).width;
    for (const [a, b] of [[x + 7, y - size / 2], [x - 7 - w, y - size / 2], [x - w / 2, y + 7], [x - w / 2, y - 9 - size]]) {
      if (a < 2 || a + w > W - 2 || !free(a - 2, b, w + 4, size + 2)) continue;
      taken.push([a - 2, b, w + 4, size + 2]); c.globalAlpha = 1; c.lineJoin = "round"; c.lineWidth = 3.5; c.strokeStyle = `${pale},.85)`; c.textBaseline = "top"; c.strokeText(text, a, b); c.globalAlpha = alpha; c.fillStyle = color; c.fillText(text, a, b); return true;
    }
    if (must) { c.globalAlpha = alpha; c.fillStyle = color; c.textBaseline = "top"; c.fillText(text, Math.max(2, Math.min(W - w - 2, x + 7)), y - size / 2); }
    return must;
  };
  const seen = (x: number, y: number) => x > -20 && y > -20 && x < W + 20 && y < H + 20;
  taken.push([X(o.x) - 9, Y(o.y) - 9, 18, 18], [W - 62, H - 166, 62, 166]); // (oneself, and the keys)
  for (const q of goals) taken.push([X(q.x) - 7, Y(q.y) - 16, 14, 18]);
  for (const m of marks) { const x = X(m.x), y = Y(m.y); if (seen(x, y)) spots.push({ m, x, y }); }
  const weight = (m: Mark) => (m.id === picked ? 1e6 : 0) + (m.been ? 1e4 : 0) + (m.kind === "misty" ? 3e3 : 0) + m.size;
  spots.sort((a, b) => weight(b.m) - weight(a.m));
  for (const { m, x, y } of spots) if (m.kind === "place") {
    const s = m.size > 200 ? 4.2 : m.size > 70 ? 3.4 : 2.6; c.globalAlpha = 1; c.fillStyle = m.been ? full : `${pale},1)`; c.strokeStyle = full; c.lineWidth = 1.3; c.beginPath();
    if (m.size > 200) c.rect(x - s, y - s, s * 2, s * 2); else c.arc(x, y, s, 0, 7); c.fill(); c.stroke();
    taken.push([x - s - 1, y - s - 1, s * 2 + 2, s * 2 + 2]);
  }
  for (const { m, x, y } of spots) {
    if (m.kind === "blank") { if (view.k > 0.75 || m.id === picked) write(words.blank, x - 7, y, 12, full, 0.5); continue; }
    if (m.kind === "misty") { if (m.been) write(m.place, x - 7, y + 2, 13, full, 0.66); continue; }
    if (view.k < 0.8 && !m.been && m.size < 70 && m.id !== picked) continue;
    write(m.place, x, y, m.size > 200 ? 15 : 13, full, m.been ? 1 : 0.62, m.been ? 600 : 400, m.id === picked);
  }
  // where the errands lead: a small flag
  for (const q of goals) { const x = X(q.x), y = Y(q.y); if (!seen(x, y)) continue; c.globalAlpha = 1; c.strokeStyle = c.fillStyle = (q as { n?: number }).n ? getComputedStyle(el).getPropertyValue((q as { n?: number }).n! < 0 ? "--ink" : ["--way-kuai", "--way-qiao", "--mine", "--gold"][(q as { n?: number }).n! - 1]!).trim() || hot : hot; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 15); c.stroke(); c.beginPath(); c.moveTo(x, y - 15); c.quadraticCurveTo(x + 6, y - 15, x + 10, y - 11); c.quadraticCurveTo(x + 5, y - 9, x, y - 8); c.fill(); }
  // and oneself
  const x = X(o.x), y = Y(o.y); c.globalAlpha = 1; c.lineWidth = 2; c.strokeStyle = hot; c.beginPath(); c.arc(x, y, 7, 0, 7); c.stroke(); c.fillStyle = hot; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill();
  if (picked) { const s = spots.find((v) => v.m.id === picked); if (s) { c.strokeStyle = full; c.lineWidth = 1; c.globalAlpha = 0.7; c.beginPath(); c.arc(s.x, s.y, 12, 0, 7); c.stroke(); } }
  return { l, spots };
}
