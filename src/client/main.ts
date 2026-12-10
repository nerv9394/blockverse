// Browser client: draws the world, turns taps and keys into Actions, saves locally.
import { ITEMS, RECIPES, TILES } from "../shared/content.js";
import { Game, REACH, type Action, type Dir } from "../shared/game.js";
import { deleteWorld, listWorlds, loadWorld, saveWorld } from "./storage.js";

const PLAYER_ID = "local";
const ITEM_LOOK: Record<string, { glyph: string; color: string; bg: string }> = {
  wood: { glyph: "‖", color: "#e3c08f", bg: "#7a5230" },
  iron: { glyph: "◆", color: "#f2b27a", bg: "#4a4a4a" },
};

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>("map");
const ctx = canvas.getContext("2d")!;
const toastEl = $("toast");
const hotbar = $("hotbar");

let game: Game;
let mode: "dig" | "place" = "dig";
let selected: string | null = null;
let tile = 40;
let saveTimer = 0;

// ---------- world lifecycle ----------

function openWorld(seed: string): void {
  const data = loadWorld(seed);
  game = data ? Game.load(data) : new Game(seed);
  game.addPlayer(PLAYER_ID, "你");
  $("worldLabel").textContent = `seed：${seed}`;
  try { localStorage.setItem("blockverse.last", seed); } catch { /* ignore */ }
  selected = null;
  save();
  refresh();
}

function save(): void {
  if (game) saveWorld(game.save());
}

function scheduleSave(): void {
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(save, 800);
}

function act(a: Action): void {
  const r = game.apply(a);
  if (r.message) toast(r.message);
  if (r.ok) scheduleSave();
  refresh();
}

const me = () => game.players.get(PLAYER_ID)!;

// ---------- drawing ----------

function resize(): void {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  tile = Math.max(30, Math.min(48, Math.floor(rect.width / 11)));
  draw();
}

function view() {
  const rect = canvas.getBoundingClientRect();
  const p = me();
  const ox = rect.width / 2 - (p.x + 0.5) * tile;
  const oy = rect.height / 2 - (p.y + 0.5) * tile;
  return { w: rect.width, h: rect.height, ox, oy };
}

function draw(): void {
  if (!game) return;
  const { w, h, ox, oy } = view();
  const p = me();
  ctx.clearRect(0, 0, w, h);
  const x0 = Math.floor(-ox / tile) - 1, x1 = Math.ceil((w - ox) / tile) + 1;
  const y0 = Math.floor(-oy / tile) - 1, y1 = Math.ceil((h - oy) / tile) + 1;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${Math.round(tile * 0.62)}px system-ui, sans-serif`;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const t = TILES[game.world.get(x, y)] ?? TILES.grass;
      const sx = ox + x * tile, sy = oy + y * tile;
      ctx.fillStyle = t.bg;
      ctx.fillRect(sx, sy, tile + 0.5, tile + 0.5);
      ctx.fillStyle = t.color;
      ctx.fillText(t.glyph, sx + tile / 2, sy + tile / 2 + 1);
    }
  }
  // reach outline
  ctx.strokeStyle = mode === "dig" ? "rgba(255,255,255,.35)" : "rgba(242,193,78,.6)";
  ctx.lineWidth = 2;
  ctx.strokeRect(ox + (p.x - REACH) * tile + 1, oy + (p.y - REACH) * tile + 1, (REACH * 2 + 1) * tile - 2, (REACH * 2 + 1) * tile - 2);
  // players
  for (const pl of game.players.values()) {
    const cx = ox + (pl.x + 0.5) * tile, cy = oy + (pl.y + 0.5) * tile;
    ctx.fillStyle = pl.id === PLAYER_ID ? "#f2c14e" : "#7ec8f2";
    ctx.beginPath();
    ctx.arc(cx, cy, tile * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a2206";
    ctx.font = `bold ${Math.round(tile * 0.6)}px system-ui, sans-serif`;
    ctx.fillText("@", cx, cy + 1);
  }
  $("coords").textContent = `${p.x}, ${p.y}`;
}

// ---------- UI ----------

function look(item: string) {
  const placed = ITEMS[item]?.places;
  return placed ? TILES[placed] : ITEM_LOOK[item] ?? { glyph: "?", color: "#fff", bg: "#555" };
}

function renderHotbar(): void {
  const inv = me().inventory;
  const items = Object.keys(inv).filter((k) => inv[k] > 0);
  if (selected && !inv[selected]) selected = null;
  if (!selected) selected = items.find((i) => ITEMS[i]?.places) ?? null;
  hotbar.replaceChildren();
  if (!items.length) {
    const s = document.createElement("span");
    s.className = "empty";
    s.textContent = "背包係空嘅：揀「掘」，撳框入面嘅樹或者石";
    hotbar.append(s);
    return;
  }
  for (const id of items) {
    const lk = look(id);
    const b = document.createElement("button");
    b.className = "slot" + (id === selected ? " sel" : "");
    b.style.background = lk.bg;
    b.style.color = lk.color;
    b.setAttribute("aria-label", `${ITEMS[id]?.name ?? id} ×${inv[id]}`);
    const g = document.createElement("span"); g.textContent = lk.glyph;
    const n = document.createElement("span"); n.className = "n"; n.textContent = String(inv[id]);
    const nm = document.createElement("span"); nm.className = "nm"; nm.textContent = ITEMS[id]?.name ?? id;
    b.append(g, n, nm);
    b.onclick = () => {
      selected = id;
      if (ITEMS[id]?.places) setMode("place");
      else toast(`${ITEMS[id]?.name} 放唔到，可以用嚟合成`);
      renderHotbar();
    };
    hotbar.append(b);
  }
}

function renderRecipes(): void {
  const inv = me().inventory;
  const list = $("recipes");
  list.replaceChildren();
  for (const r of RECIPES) {
    const can = Object.entries(r.inputs).every(([i, n]) => (inv[i] ?? 0) >= n);
    const b = document.createElement("button");
    b.className = "row";
    b.disabled = !can;
    const name = document.createElement("span"); name.className = "grow";
    name.textContent = `${ITEMS[r.output.item]?.name} ×${r.output.count}`;
    const need = document.createElement("small");
    need.textContent = Object.entries(r.inputs).map(([i, n]) => `${ITEMS[i]?.name} ${inv[i] ?? 0}/${n}`).join("、");
    b.append(name, need);
    b.onclick = () => { act({ type: "craft", player: PLAYER_ID, recipe: r.id }); renderRecipes(); };
    list.append(b);
  }
}

function renderWorlds(): void {
  const list = $("worldList");
  list.replaceChildren();
  const worlds = listWorlds();
  if (!worlds.length) {
    const p = document.createElement("p"); p.className = "hint"; p.textContent = "未有已儲存嘅世界。";
    list.append(p);
  }
  for (const w of worlds) {
    const row = document.createElement("div"); row.className = "row";
    const open = document.createElement("button");
    open.className = "chip grow"; open.style.textAlign = "left";
    open.textContent = w.seed + (game?.world.seedText === w.seed ? "（而家）" : "");
    open.onclick = () => { openWorld(w.seed); closeSheets(); };
    const del = document.createElement("button");
    del.className = "del"; del.textContent = "刪除";
    del.onclick = () => {
      if (del.dataset.confirm) { deleteWorld(w.seed); renderWorlds(); }
      else { del.dataset.confirm = "1"; del.textContent = "確定？"; }
    };
    row.append(open, del);
    list.append(row);
  }
}

function setMode(m: "dig" | "place"): void {
  mode = m;
  $("modeDig").classList.toggle("on", m === "dig");
  $("modePlace").classList.toggle("on", m === "place");
  draw();
}

function refresh(): void {
  renderHotbar();
  draw();
}

let toastTimer = 0;
function toast(msg: string): void {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove("show"), 1400);
}

function openSheet(id: string): void { $(id).hidden = false; }
function closeSheets(): void { document.querySelectorAll<HTMLElement>(".sheet").forEach((s) => (s.hidden = true)); }

// ---------- input ----------

function move(dir: Dir): void { act({ type: "move", player: PLAYER_ID, dir }); }

canvas.addEventListener("pointerdown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const { ox, oy } = view();
  const x = Math.floor((e.clientX - rect.left - ox) / tile);
  const y = Math.floor((e.clientY - rect.top - oy) / tile);
  const p = me();
  const d = Math.max(Math.abs(x - p.x), Math.abs(y - p.y));
  if (d === 0) return;
  if (d > REACH) {
    // tap far away: take one step towards it
    const dx = x - p.x, dy = y - p.y;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "e" : "w") : dy > 0 ? "s" : "n");
    return;
  }
  if (mode === "dig") act({ type: "dig", player: PLAYER_ID, x, y });
  else if (!selected || !ITEMS[selected]?.places) toast("先喺物品欄揀一樣可以放嘅嘢");
  else act({ type: "place", player: PLAYER_ID, x, y, item: selected });
});

let holdTimer = 0;
document.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach((b) => {
  const dir = b.dataset.dir as Dir;
  const stop = () => clearInterval(holdTimer);
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    move(dir);
    stop();
    holdTimer = window.setInterval(() => move(dir), 140);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => b.addEventListener(ev, stop));
});

const KEYS: Record<string, Dir> = { ArrowUp: "n", w: "n", ArrowDown: "s", s: "s", ArrowLeft: "w", a: "w", ArrowRight: "e", d: "e" };
window.addEventListener("keydown", (e) => {
  if ((e.target as HTMLElement).tagName === "INPUT") return;
  const dir = KEYS[e.key];
  if (dir) { e.preventDefault(); move(dir); }
  if (e.key === "1") setMode("dig");
  if (e.key === "2") setMode("place");
});

$("modeDig").onclick = () => setMode("dig");
$("modePlace").onclick = () => setMode("place");
$("craftBtn").onclick = () => { renderRecipes(); openSheet("craftSheet"); };
$("menuBtn").onclick = () => { renderWorlds(); openSheet("worldSheet"); };
document.querySelectorAll<HTMLElement>("[data-close]").forEach((b) => (b.onclick = closeSheets));
document.querySelectorAll<HTMLElement>(".sheet").forEach((s) =>
  s.addEventListener("click", (e) => { if (e.target === s) closeSheets(); }),
);

const randomSeed = () => Math.random().toString(36).slice(2, 8);
$("randomSeed").onclick = () => { $<HTMLInputElement>("seedInput").value = randomSeed(); };
$<HTMLFormElement>("newWorld").addEventListener("submit", (e) => {
  e.preventDefault();
  const seed = $<HTMLInputElement>("seedInput").value.trim() || randomSeed();
  openWorld(seed);
  closeSheets();
});

document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
new ResizeObserver(resize).observe(canvas);

// ---------- start ----------
let last: string | null = null;
try { last = localStorage.getItem("blockverse.last"); } catch { /* ignore */ }
openWorld(last ?? "hello");
resize();
