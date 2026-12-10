// Browser client: a MUD-style text screen. Typed or tapped commands become Actions;
// everything shown is read from the shared game state.
import { ATTRS, GENDERS, RACES, checkDesc, checkName, describeCharacter, rollAttributes, type GenderId } from "../shared/character.js";
import { HELP, parse } from "../shared/commands.js";
import { ITEMS, RECIPES, TILES } from "../shared/content.js";
import { Game, type Action } from "../shared/game.js";
import { DIRS, describeRoom, type DirId } from "../shared/rooms.js";
import { key } from "../shared/world.js";
import { deleteWorld, listWorlds, loadWorld, saveWorld } from "./storage.js";

const ME = "local";
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const logEl = $("log");
const chipsEl = $("chips");
const cmdEl = $<HTMLInputElement>("cmd");
const mapEl = $("minimap");

let game: Game;
let saveTimer = 0;

// ---------- output ----------

function out(text: string, cls = ""): void {
  const p = document.createElement("p");
  if (cls) p.className = cls;
  p.textContent = text;
  logEl.append(p);
  while (logEl.childElementCount > 400) logEl.firstElementChild!.remove();
  logEl.scrollTop = logEl.scrollHeight;
}

const me = () => game.players.get(ME)!;
const pos = () => ({ x: me().x, y: me().y });

function save(): void { if (game) saveWorld(game.save()); }
function scheduleSave(): void { clearTimeout(saveTimer); saveTimer = window.setTimeout(save, 600); }

// ---------- room and views ----------

function showRoom(): void {
  const p = me();
  const v = describeRoom(game.world.seed, p.x, p.y, (x, y) => game.world.get(x, y), game.scenes.get(key(p.x, p.y)));
  out(`【${v.title}】`, "title");
  if (v.desc) out(v.desc);
  if (v.around) out(v.around, "sys");
  const details = v.scene ? Object.keys(v.scene.details) : [];
  if (details.length) out(`你可以仔細睇睇：${details.join("、")}`, "sys");
  for (const other of game.players.values()) {
    if (other.id !== ME && other.x === p.x && other.y === p.y && other.character) out(`${other.character.name}企喺度。`, "say");
  }
  const exits = v.exits.map((d) => DIRS[d].en);
  out(exits.length ? `    呢度明顯嘅出口係 ${joinList(exits)}。` : "    呢度冇明顯嘅出口。", "exits");
  drawMap();
}

function joinList(list: string[]): string {
  return list.length <= 1 ? list.join("") : `${list.slice(0, -1).join("、")} 同 ${list[list.length - 1]}`;
}

function look(target: string): void {
  const p = me();
  const t = target.trim();
  if (t === "me" || t === "自己" || t === p.character?.name) { out(describeCharacter(p.character!)); return; }
  for (const other of game.players.values()) {
    if (other.character?.name === t && other.x === p.x && other.y === p.y) { out(describeCharacter(other.character)); return; }
  }
  const scene = game.scenes.get(key(p.x, p.y));
  if (scene && t in scene.details) { out(scene.details[t]); return; }
  const d = Object.entries(DIRS).find(([id, dir]) => t === id || t === dir.en || t === dir.zh);
  if (d) {
    const tile = TILES[game.world.get(p.x + d[1].dx, p.y + d[1].dy)];
    out(`${d[1].zh}面係${tile?.name ?? "一片模糊"}。`);
    return;
  }
  out("你要睇咩？", "err");
}

function inventory(): void {
  const inv = Object.entries(me().inventory).filter(([, n]) => n > 0);
  out(inv.length ? `你身上帶住：\n${inv.map(([id, n]) => `  ${ITEMS[id]?.name ?? id} × ${n}`).join("\n")}` : "你身上乜都冇。", "box");
}

function score(): void {
  const c = me().character!;
  const race = RACES.find((r) => r.id === c.race)?.name;
  const gender = GENDERS.find((g) => g.id === c.gender)?.name;
  const rows: string[] = [];
  for (let i = 0; i < ATTRS.length; i += 2) {
    const [a, b] = [ATTRS[i], ATTRS[i + 1]];
    rows.push(`  ${a[1]}：${String(c.attrs[a[0]]).padStart(2)}    ${b[1]}：${String(c.attrs[b[0]]).padStart(2)}`);
  }
  out(`【${c.name}】${race}　${gender}\n${rows.join("\n")}`, "box");
}

function recipes(): void {
  const inv = me().inventory;
  out("合成配方：\n" + RECIPES.map((r) => {
    const need = Object.entries(r.inputs).map(([i, n]) => `${ITEMS[i]?.name}×${n}（有${inv[i] ?? 0}）`).join(" + ");
    return `  ${ITEMS[r.output.item]?.name}×${r.output.count}　←　${need}`;
  }).join("\n"), "box");
}

// ---------- commands ----------

function act(a: Action): boolean {
  const r = game.apply(a);
  if (r.message) out(r.message, r.ok ? "good" : "err");
  if (r.ok) scheduleSave();
  return r.ok;
}

function run(line: string): void {
  if (wizard) { wizardInput(line); return; }
  out(`> ${line}`, "echo");
  const c = parse(line, ME, pos());
  switch (c.kind) {
    case "action": {
      const ok = act(c.action);
      if (c.action.type === "move") { if (ok) showRoom(); else out("嗰邊過唔到。", "err"); }
      else if (c.action.type === "scene" && ok) showRoom();
      else drawMap();
      break;
    }
    case "look": if (c.target) look(c.target); else showRoom(); break;
    case "inventory": inventory(); break;
    case "score": score(); break;
    case "recipes": recipes(); break;
    case "help": out(HELP, "box"); break;
    case "map": toggleMap(); break;
    case "worlds": openWorlds(); break;
    case "say": out(`你講：「${c.text}」`, "say"); break;
    case "emote": out(`${me().character!.name}${c.text}`, "say"); break;
    case "error": out(c.message, "err"); break;
  }
  setChips(mainChips());
}

// ---------- tap chips ----------

type Chip = { label: string; cls?: string; onTap: () => void };

function setChips(list: Chip[]): void {
  chipsEl.replaceChildren(...list.map((c) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (c.cls ? " " + c.cls : "");
    b.textContent = c.label;
    b.onclick = c.onTap;
    return b;
  }));
}

const cmd = (label: string, line: string, cls?: string): Chip => ({ label, cls, onTap: () => run(line) });
const back: Chip = { label: "返回", cls: "back", onTap: () => setChips(mainChips()) };
const dirChips = (verb: string, extra = ""): Chip[] =>
  (["n", "s", "e", "w"] as DirId[]).map((d) => cmd(`${DIRS[d].zh}`, `${verb} ${extra}${d}`.replace(/\s+/g, " "), "dir"));

function mainChips(): Chip[] {
  return [
    cmd("北", "n", "dir"), cmd("南", "s", "dir"), cmd("東", "e", "dir"), cmd("西", "w", "dir"),
    cmd("看", "look"),
    { label: "掘…", onTap: () => setChips([...dirChips("dig"), back]) },
    { label: "放…", onTap: placeChips },
    { label: "合成…", onTap: craftChips },
    cmd("背包", "i"), cmd("狀態", "score"), cmd("說明", "help"),
  ];
}

function placeChips(): void {
  const inv = me().inventory;
  const items = Object.keys(inv).filter((id) => inv[id] > 0 && ITEMS[id]?.places);
  if (!items.length) { out("你冇可以放低嘅方塊。先掘啲嘢，或者合成木板。", "err"); return; }
  setChips([...items.map((id) => ({
    label: `${ITEMS[id].name}×${inv[id]}`,
    onTap: () => setChips([...dirChips("place", ITEMS[id].name + " "), back]),
  })), back]);
}

function craftChips(): void {
  const inv = me().inventory;
  setChips([...RECIPES.map((r) => {
    const can = Object.entries(r.inputs).every(([i, n]) => (inv[i] ?? 0) >= n);
    return cmd(`${ITEMS[r.output.item].name}${can ? "" : "（唔夠）"}`, `craft ${ITEMS[r.output.item].name}`, can ? "" : "back");
  }), cmd("配方", "recipes"), back]);
}

// ---------- character creation (ES2 style) ----------

let wizard: null | { step: "name" | "race" | "gender" | "roll" | "desc"; name?: string; race?: string; gender?: GenderId; roll?: number } = null;

function newRoll(): number {
  try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch { return (Date.now() * 2654435761) >>> 0; }
}

function startWizard(): void {
  wizard = { step: "name" };
  out("你嘅意識慢慢清醒過嚟……喺踏入呢個世界之前，請先建立你嘅角色。", "sys");
  out("您的顯示名稱：（最多 8 個字，打好之後撳送出）", "title");
  setChips([]);
  cmdEl.placeholder = "輸入名稱";
  cmdEl.focus();
}

function wizardInput(line: string): void {
  const w = wizard!;
  if (w.step === "name") {
    const err = checkName(line);
    if (err) { out(err, "err"); return; }
    for (const p of game.players.values()) if (p.character?.name === line.trim()) { out("呢個名已經有人用。", "err"); return; }
    w.name = line.trim();
    out(`> ${w.name}`, "echo");
    askRace();
  } else if (w.step === "desc") {
    const err = checkDesc(line);
    if (err) { out(err, "err"); return; }
    out(`> ${line}`, "echo");
    finishWizard(line.replace(/\\n/g, "\n"));
  } else {
    out("請撳下面嘅選項。", "sys");
  }
}

function askRace(): void {
  wizard!.step = "race";
  out("選擇種族：", "title");
  for (const r of RACES) out(`  ${r.name}：${r.hint}`, "sys");
  cmdEl.placeholder = "撳下面揀種族";
  setChips(RACES.map((r) => ({ label: r.name, onTap: () => { wizard!.race = r.id; out(`> ${r.name}`, "echo"); askGender(); } })));
}

function askGender(): void {
  wizard!.step = "gender";
  out("性別：（只影響外觀）", "title");
  setChips(GENDERS.map((g) => ({ label: g.name, onTap: () => { wizard!.gender = g.id; out(`> ${g.name}`, "echo"); askRoll(); } })));
}

function askRoll(): void {
  const w = wizard!;
  w.step = "roll";
  w.roll = newRoll();
  const a = rollAttributes(w.roll, w.race!);
  out("天賦：", "title");
  const rows: string[] = [];
  for (let i = 0; i < ATTRS.length; i += 2) {
    rows.push(`  ${ATTRS[i][1]}：${String(a[ATTRS[i][0]]).padStart(2)}    ${ATTRS[i + 1][1]}：${String(a[ATTRS[i + 1][0]]).padStart(2)}`);
  }
  out(rows.join("\n"), "box");
  setChips([
    { label: "接受", cls: "primary", onTap: () => { out("> 接受", "echo"); askDesc(); } },
    { label: "重擲", onTap: () => { out("> 重擲", "echo"); askRoll(); } },
  ]);
}

function askDesc(): void {
  wizard!.step = "desc";
  out("寫一段外觀描述，等人哋 look 你時見到；可以略過，之後用 describe 再寫。", "title");
  cmdEl.placeholder = "外觀描述（可略過）";
  setChips([{ label: "略過", onTap: () => { out("> 略過", "echo"); finishWizard(""); } }]);
}

function finishWizard(desc: string): void {
  const w = wizard!;
  const ok = act({ type: "create", player: ME, name: w.name!, race: w.race!, gender: w.gender!, roll: w.roll!, desc });
  if (!ok) { startWizard(); return; }
  wizard = null;
  cmdEl.placeholder = "輸入指令，例如 look、dig e、help";
  out("打 help 睇指令，或者用下面嘅掣。", "sys");
  save();
  showRoom();
  setChips(mainChips());
}

// ---------- minimap ----------

let mapOn = true;
function toggleMap(): void {
  mapOn = !mapOn;
  mapEl.hidden = !mapOn;
  $("mapBtn").setAttribute("aria-pressed", String(mapOn));
  try { localStorage.setItem("blockverse.map", mapOn ? "1" : "0"); } catch { /* ignore */ }
  drawMap();
}

function drawMap(): void {
  if (!mapOn || !game) return;
  const p = me();
  const cells: HTMLSpanElement[] = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const x = p.x + dx, y = p.y + dy;
      const t = TILES[game.world.get(x, y)] ?? TILES.grass;
      const s = document.createElement("span");
      s.style.background = t.bg;
      s.style.color = t.color;
      s.textContent = t.glyph;
      if (game.scenes.has(key(x, y))) s.textContent = "⌂";
      if (dx === 0 && dy === 0) { s.className = "me"; s.textContent = "@"; }
      else if ([...game.players.values()].some((o) => o.id !== ME && o.x === x && o.y === y)) s.className = "other";
      cells.push(s);
    }
  }
  mapEl.replaceChildren(...cells);
}

// ---------- worlds ----------

function openWorld(seed: string): void {
  const data = loadWorld(seed);
  game = data ? Game.load(data) : new Game(seed);
  game.addPlayer(ME, "你");
  $("worldLabel").textContent = `世界：${seed}`;
  try { localStorage.setItem("blockverse.last", seed); } catch { /* ignore */ }
  logEl.replaceChildren();
  out(`══ Blockverse ══　世界「${seed}」`, "title");
  if (!me().character) startWizard();
  else {
    wizard = null;
    out(`歡迎返嚟，${me().character!.name}。`, "good");
    showRoom();
    setChips(mainChips());
  }
}

function openWorlds(): void {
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
    open.className = "chip grow";
    open.textContent = w.seed + (game?.world.seedText === w.seed ? "（而家）" : "");
    open.onclick = () => { closeSheet(); openWorld(w.seed); };
    const del = document.createElement("button");
    del.className = "del"; del.textContent = "刪除";
    del.onclick = () => {
      if (del.dataset.confirm) { deleteWorld(w.seed); openWorlds(); }
      else { del.dataset.confirm = "1"; del.textContent = "確定？"; }
    };
    row.append(open, del);
    list.append(row);
  }
  $("worldSheet").hidden = false;
}

function closeSheet(): void { $("worldSheet").hidden = true; }

// ---------- wiring ----------

$<HTMLFormElement>("cmdForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const line = cmdEl.value;
  cmdEl.value = "";
  if (!line.trim() && wizard) return;
  run(line);
});
$("menuBtn").onclick = openWorlds;
$("mapBtn").onclick = toggleMap;
document.querySelectorAll<HTMLElement>("[data-close]").forEach((b) => (b.onclick = closeSheet));
$("worldSheet").addEventListener("click", (e) => { if (e.target === $("worldSheet")) closeSheet(); });
const randomSeed = () => Math.random().toString(36).slice(2, 8);
$("randomSeed").onclick = () => { $<HTMLInputElement>("seedInput").value = randomSeed(); };
$<HTMLFormElement>("newWorld").addEventListener("submit", (e) => {
  e.preventDefault();
  const seed = $<HTMLInputElement>("seedInput").value.trim() || randomSeed();
  closeSheet();
  openWorld(seed);
});
document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });

// ---------- start ----------
try { mapOn = localStorage.getItem("blockverse.map") !== "0"; } catch { /* ignore */ }
mapEl.hidden = !mapOn;
$("mapBtn").setAttribute("aria-pressed", String(mapOn));
let last: string | null = null;
try { last = localStorage.getItem("blockverse.last"); } catch { /* ignore */ }
openWorld(last ?? "hello");
