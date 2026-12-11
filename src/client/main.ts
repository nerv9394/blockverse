// Browser client: a MUD-style text screen. Typed or tapped commands become Actions;
// everything shown is read from the shared game state.
import { ATTRS, TRAIT_MAX, traitNames, checkDesc, checkName, describeCharacter, rollAttributes, type GenderId } from "../shared/character.js";
import { HELP, parse, parseNumber, teachWord, verbOf, type Guess } from "../shared/commands.js";
import { C } from "../shared/content.js";
import { Game, seesEvent, type Action, type GameEvent } from "../shared/game.js";
import { formatMoney, healthWord, rankOf, type Pool } from "../shared/martial.js";
import { TICK_MS, formatClock, skyLine } from "../shared/time.js";
import { npcLabel, npcTopics, type NpcDef } from "../shared/npcs.js";
import { basicSkills, isBasic, pointsFor, skillName } from "../shared/skills.js";
import { effLevel } from "../shared/martial.js";
import { GuestSession, HostSession, LocalSession, type Session, type SessionEvent } from "../shared/protocol.js";
import { hostRoom, joinRoom, newRoomCode, peerAvailable } from "./net.js";
import { performsOf } from "../shared/rules/body.js";
import { estimate } from "../shared/rules/party.js";
import { aiAvailability, aiReady, aiStart, aiStop, aiTranslate } from "./ai.js";
import { DIRS, describeRoom, type DirId } from "../shared/rooms.js";
import { key } from "../shared/world.js";
import { deleteWorld, listWorlds, loadWorld, saveWorld } from "./storage.js";

const LOCAL_ID = "local";
let ME = LOCAL_ID;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const logEl = $("log");
const chipsEl = $("chips");
const cmdEl = $<HTMLInputElement>("cmd");
const mapEl = $("minimap");

let game: Game;
let session: Session;
let mode: "local" | "host" | "guest" = "local";
let localSeed = "hello";
let stopNet: (() => void) | null = null;
let roomCode = "";
let saveTimer = 0;
const now = () => Date.now();

function guestUid(): string {
  try {
    let id = localStorage.getItem("blockverse.uid");
    if (!id) { id = "g-" + newRoomCode() + newRoomCode(); localStorage.setItem("blockverse.uid", id); }
    return id;
  } catch { return "g-" + newRoomCode() + newRoomCode(); }
}

// ---------- output ----------

function out(text: string, cls = ""): HTMLParagraphElement {
  const p = document.createElement("p");
  if (cls) p.className = cls;
  p.textContent = text;
  logEl.append(p);
  while (logEl.childElementCount > 400) logEl.firstElementChild!.remove();
  logEl.scrollTop = logEl.scrollHeight;
  return p;
}

// ---------- the 傾偈 page: what players say, kept apart so the game text never washes it away ----------

const chatEl = $("chat");
const CHAT_KEEP = 200;
let chatView = false;
let unread = 0;
let chatLines: { t: number; text: string; cls: string }[] = [];
const chatKey = () => `blockverse.chat.${mode === "guest" ? `room-${roomCode}` : localSeed}`;
function chatLine(l: { t: number; text: string; cls: string }): void {
  const p = document.createElement("p");
  p.className = l.cls;
  const w = document.createElement("span");
  w.className = "when";
  const d = new Date(l.t);
  w.textContent = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  p.append(w, l.text);
  chatEl.append(p);
  while (chatEl.childElementCount > CHAT_KEEP) chatEl.firstElementChild!.remove();
  chatEl.scrollTop = chatEl.scrollHeight;
}
function chatOut(text: string, cls: string): void {
  const l = { t: Date.now(), text, cls };
  chatLines.push(l);
  if (chatLines.length > CHAT_KEEP) chatLines = chatLines.slice(-CHAT_KEEP);
  chatLine(l);
  try { localStorage.setItem(chatKey(), JSON.stringify(chatLines.slice(-100))); } catch { /* ignore */ }
  if (!chatView && cls !== "mine") { unread++; showUnread(); }
}
function loadChat(): void {
  chatEl.replaceChildren();
  try { chatLines = JSON.parse(localStorage.getItem(chatKey()) ?? "[]"); } catch { chatLines = []; }
  for (const l of chatLines) chatLine(l);
  unread = 0;
  showUnread();
}
function showUnread(): void {
  const u = $("unread");
  u.hidden = !unread;
  u.textContent = unread > 99 ? "99+" : String(unread);
}
function showView(chat: boolean): void {
  chatView = chat;
  logEl.hidden = chat;
  chatEl.hidden = !chat;
  $("tabLog").setAttribute("aria-selected", String(!chat));
  $("tabChat").setAttribute("aria-selected", String(chat));
  if (chat) { unread = 0; showUnread(); chatEl.scrollTop = chatEl.scrollHeight; }
  else logEl.scrollTop = logEl.scrollHeight;
  cmdEl.placeholder = chat ? "直接打字就喺 chat 講；指令前面加 /" : "輸入指令，例如 look、dig e、help";
}
const TALK_ACTIONS = new Set(["say", "shout", "channel", "tell", "whisper"]);

/** Clear the old lines; keep where you are in sight. */
function clearLog(): void {
  logEl.replaceChildren();
  if (game?.players.get(ME)?.character && !wizard) showRoom();
}

/** A log line that opens chips when tapped (people in the room). */
function outTap(text: string, cls: string, onTap: () => void): void {
  const p = out(text, `${cls} tap`);
  p.setAttribute("role", "button");
  p.tabIndex = 0;
  p.onclick = onTap;
  p.onkeydown = (e) => { if (e.key === "Enter") onTap(); };
}

// ---------- status line: name, rank, 時辰, 精氣神 bars ----------

function setBar(id: string, cur: number, max: number): void {
  const b = $(id);
  const r = max > 0 ? Math.max(0, Math.min(1, cur / max)) : 0;
  b.style.width = `${Math.round(r * 100)}%`;
  b.className = r < 0.3 ? "low" : r < 0.6 ? "mid" : "";
}

function updateStatus(): void {
  const p = game?.players.get(ME);
  const m = p?.martial;
  const name = p?.character?.name;
  $("who").replaceChildren(document.createTextNode(name ?? "Blockverse"));
  if (m) { const r = document.createElement("small"); r.textContent = rankOf(m.exp); $("who").append(r); }
  $("clock").textContent = game ? formatClock(game.time).replace(/^第\d+日 /, "") : "";
  $("status").hidden = !m;
  if (!m) return;
  setBar("barJing", m.jing.cur, m.jing.max);
  setBar("barQi", m.qi.cur, m.qi.max);
  setBar("barShen", m.shen.cur, m.shen.max);
  $("neili").textContent = `${m.neili}/${m.maxNeili}`;
}

const me = () => game.players.get(ME)!;
const pos = () => ({ x: me().x, y: me().y });

function save(): void { if (game && mode !== "guest") saveWorld(game.save()); }
function scheduleSave(): void { clearTimeout(saveTimer); saveTimer = window.setTimeout(save, 600); }

// ---------- room and views ----------

function showRoom(): void {
  const p = me();
  const v = describeRoom(game.world, p.x, p.y, game.scenes.get(key(p.x, p.y)));
  out(`【${v.title}】`, "title");
  if (v.desc) out(v.desc);
  const sky = game.world.isTown(p.x, p.y) || !v.scene ? skyLine(game.time) : "";
  if (sky) out(sky, "sys");
  if (v.around) out(v.around, "sys");
  const details = v.scene ? Object.keys(v.scene.details) : [];
  if (details.length) out(`你可以仔細睇睇：${details.join("、")}`, "sys");
  const pile = Object.entries(game.ground.get(`${p.x},${p.y}`) ?? {});
  if (pile.length) out(`  地上有：${pile.map(([id, n]) => `${C.items.get(id)?.name ?? id}${n > 1 ? ` × ${n}` : ""}`).join("、")}`, "sys");
  for (const n of game.npcsAt(p.x, p.y)) outTap(`  ${npcLabel(n.def)}(${cap(n.def.ids[0])})`, "npc", () => npcChips(n.def));
  for (const other of game.players.values()) {
    if (other.id !== ME && other.x === p.x && other.y === p.y && other.character) out(`${other.character.name}企喺度。`, "say");
  }
  const exits = v.exits.map((d) => `${DIRS[d].zh}(${d})`);
  out(exits.length ? `    出口：${exits.join("、")}` : "    呢度冇明顯嘅出口。", "exits");
  drawMap();
  updateStatus();
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function look(target: string): void {
  const p = me();
  const t = target.trim();
  if (t === "me" || t === "自己" || t === p.character?.name) { out(describeCharacter(p.character!)); return; }
  for (const other of game.players.values()) {
    if (other.character?.name === t && other.x === p.x && other.y === p.y) { out(describeCharacter(other.character)); return; }
  }
  const npc = game.findNpc(p, t);
  if (npc) {
    const f = game.fighter(npc.s.id);
    out(`${npcLabel(npc.def)}\n${npc.def.desc}${f ? `\n佢睇落${f.m.faint ? "暈咗" : healthWord(f.m.qi)}。` : ""}`);
    return;
  }
  const scene = game.scenes.get(key(p.x, p.y));
  if (scene && t in scene.details) { out(scene.details[t]); return; }
  const d = Object.entries(DIRS).find(([id, dir]) => t === id || t === dir.en || t === dir.zh);
  if (d) {
    const tile = C.tiles.get(game.world.get(p.x + d[1].dx, p.y + d[1].dy));
    out(`${d[1].zh}面係${tile?.name ?? "一片模糊"}。`);
    return;
  }
  out("你要睇咩？", "err");
}

function inventory(): void {
  const m = me().martial!;
  const inv = Object.entries(me().inventory).filter(([, n]) => n > 0);
  const mark = (id: string) => (m.wield === id ? "（拎住）" : m.wear === id ? "（著住）" : "");
  const inside = (id: string) => {
    const b = Object.entries(me().bags?.[id] ?? {});
    return b.length ? `（入面：${b.map(([x, k]) => `${C.items.get(x)?.name ?? x} × ${k}`).join("、")}）` : "";
  };
  out((inv.length ? `你身上帶住：\n${inv.map(([id, n]) => `  ${C.items.get(id)?.name ?? id} × ${n}${mark(id)}${inside(id)}`).join("\n")}` : "你身上冇物品。")
    + `\n  錢：${formatMoney(m.money)}`, "box");
}

function questView(): void {
  const log = me().martial!.quests;
  const q = log?.active ? C.quests.get(log.active.id) : undefined;
  const done = Object.entries(log?.done ?? {}).map(([id, n]) => `${C.quests.get(id)?.name ?? id}${n > 1 ? ` ×${n}` : ""}`);
  out((q ? `手上任務：「${q.name}」（${C.npcs.get(q.giver)?.name ?? ""}）\n  ${game.goalOf(q, log!.active!.progress)}`
    : "你手上冇任務。搵人問吓「任務」，例如：問王教頭任務。")
    + (done.length ? `\n做過：${done.join("、")}` : ""), "box");
}

function identify(id: string): void {
  const it = C.items.get(id);
  if (!it) return;
  if (!me().inventory[id] && !Object.keys(game.ground.get(`${me().x},${me().y}`) ?? {}).includes(id)) { out("你身邊冇呢樣嘢。", "err"); return; }
  const lines = [`【${it.name}】`];
  if (it.weapon) lines.push(`  兵器：配合${C.skills.find((s) => !s.basic && s.weapon === it.weapon!.kind)?.name ?? it.weapon.kind}使用，傷害 +${it.weapon.damage}`);
  if (it.armor) lines.push(`  護甲：受傷減 ${it.armor}`);
  const f = it.food;
  if (f) {
    const parts = [f.qi && `氣 +${f.qi}`, f.jing && `精 +${f.jing}`, f.heal && `醫傷 ${f.heal}`, f.cure && `解${C.conditions.get(f.cure)?.name ?? f.cure}`,
      f.condition && `會${C.conditions.get(f.condition.id)?.name ?? f.condition.id}`].filter(Boolean);
    lines.push(`  食用：${parts.join("、")}`);
  }
  if (it.book) lines.push(`  書：讀咗可以將${C.skills.get(it.book.skill)?.name}練到 ${it.book.max} 級（讀書識字要 ${it.book.literate} 級）`);
  if (it.container) lines.push(`  可以裝 ${it.container} 件嘢`);
  if (it.liquid) lines.push(`  可以裝 ${it.liquid} 啖水或者酒`);
  if (it.key) lines.push("  可以開鎖同鎖門");
  if (it.places) lines.push(`  可以放喺地上起建築（${C.tiles.get(it.places)?.name ?? it.places}）`);
  lines.push(`  價值：${it.price ? formatMoney(it.price) : "唔值錢"}`);
  out(lines.join("\n"), "box");
}

function boardView(id?: number): void {
  if (!game.world.placeAt(me().x, me().y)?.text?.board) { out("呢度冇告示板。", "err"); return; }
  if (!game.board.length) { out("告示板上乜都冇。打 post <標題> <內容> 貼一張。", "sys"); return; }
  if (id !== undefined) {
    const n = game.board.find((x) => x.id === id);
    out(n ? `【第 ${n.id} 號】${n.title}　（${n.author}，${formatClock(n.time)}）\n${n.text}` : "冇呢張告示。", n ? "box" : "err");
    return;
  }
  out(`告示板：\n${game.board.slice(-15).map((n) => `  ${String(n.id).padStart(3)}. ${n.title}（${n.author}）`).join("\n")}\n（read <號碼> 睇內容）`, "box");
}

function fingerView(name: string): void {
  const o = [...game.players.values()].find((x) => x.character && (x.name === name || x.id === name));
  if (!o?.character || !o.martial) { out("冇呢個玩家。", "err"); return; }
  const m = o.martial;
  const master = m.master ? C.npcs.get(m.master) : undefined;
  out(`${o.nick ? `「${o.nick}」` : ""}${o.name}　【${rankOf(m.exp)}】${master ? `　${master.master?.family ?? ""}（師父：${master.name}）` : ""}`
    + `${o.clan ? `\n  幫派：${o.clan}${game.clans.get(o.clan)?.leader === o.id ? "（幫主）" : ""}` : ""}`
    + `${o.praise?.length ? `\n  得到 ${o.praise.length} 人稱讚` : ""}${o.character.desc ? `\n  ${o.character.desc}` : ""}`, "box");
}

function clanView(): void {
  const mine = me().clan ? game.clans.get(me().clan!) : undefined;
  const all = [...game.clans.values()];
  const name = (id: string) => game.players.get(id)?.name ?? id;
  out((mine ? `你嘅幫派：「${mine.name}」　幫主：${name(mine.leader)}\n  幫眾：${mine.members.map(name).join("、")}\n` : "你未有幫派。（clan create <名> 開幫，要五十兩）\n")
    + (all.length ? `江湖上嘅幫派：${all.map((c) => `「${c.name}」(${c.members.length}人)`).join("、")}` : "江湖上仲未有人開幫。"), "box");
}

let gainBase: { exp: number; pot: number; skills: Record<string, number> } | null = null;
function gainView(): void {
  const m = me().martial!;
  const now = { exp: m.exp, pot: m.pot, skills: Object.fromEntries(Object.entries(m.skills).map(([id, s]) => [id, s.lv * 10000 + s.pts])) };
  if (gainBase) {
    const lines = [`經驗：${now.exp - gainBase.exp >= 0 ? "+" : ""}${now.exp - gainBase.exp}`, `潛能：${now.pot - gainBase.pot >= 0 ? "+" : ""}${now.pot - gainBase.pot}`];
    for (const [id, v] of Object.entries(now.skills)) {
      const was = gainBase.skills[id] ?? 0;
      if (v !== was) {
        const lv = Math.floor(v / 10000) - Math.floor(was / 10000);
        lines.push(`${skillName(id)}：${lv ? `+${lv} 級` : "有進步"}`);
      }
    }
    out(`由上次 gain 到而家：\n  ${lines.join("\n  ")}`, "box");
  } else out("開始記錄你嘅進度，遲啲再打 gain 睇。", "sys");
  gainBase = now;
}

function shopList(): void {
  const here = game.npcsAt(me().x, me().y).filter((n) => n.def.sells?.length || n.def.buys || n.def.bank);
  if (!here.length) { out("呢度冇人做買賣。", "err"); return; }
  const lines: string[] = [];
  for (const n of here) {
    if (n.def.sells?.length) {
      lines.push(`${n.def.name}賣：`);
      for (const id of n.def.sells) { const it = C.items.get(id); if (it) lines.push(`  ${it.name.padEnd(4, "　")} ${formatMoney(it.price ?? 0)}`); }
    }
    const stock = Object.entries(game.stock.get(n.s.id) ?? {});
    if (stock.length) {
      lines.push(`${n.def.name}當咗落嚟、而家放賣嘅：`);
      for (const [id, k] of stock) { const it = C.items.get(id); if (it) lines.push(`  ${it.name.padEnd(4, "　")} ${formatMoney(it.price ?? 0)}　× ${k}`); }
    }
    if (n.def.buys) lines.push(`${n.def.name}收貨，${n.def.pawn ? "用六成價" : "用半價"}。`);
    if (n.def.bank) lines.push(`${n.def.name}幫人存錢：deposit / withdraw。你存咗${formatMoney(me().martial!.bank)}。`);
  }
  out(lines.join("\n"), "box");
}

function score(): void {
  const c = me().character!;
  const m = me().martial!;
  const race = C.races.get(c.race)?.name;
  const gender = C.genders.get(c.gender)?.name;
  const rows: string[] = [];
  for (let i = 0; i < ATTRS.length; i += 2) {
    const [a, b] = [ATTRS[i], ATTRS[i + 1]];
    rows.push(`  ${a[1]}：${String(c.attrs[a[0]]).padStart(2)}    ${b[1]}：${String(c.attrs[b[0]]).padStart(2)}`);
  }
  const master = m.master ? C.npcs.get(m.master) : undefined;
  out(`【${rankOf(m.exp)}】${c.name}　${race}　${gender}${master ? `　${master.master?.family ?? ""}（師父：${master.name}）` : ""}\n${rows.join("\n")}\n`
    + (c.traits?.length ? `  特質：${traitNames(c.traits)}\n` : c.traits ? "" : "  特質：未決定（第一次 describe 時決定）\n")
    + `  經驗：${m.exp}　　潛能：${m.pot}\n  身上：${formatMoney(m.money)}　　錢莊：${formatMoney(m.bank)}`, "box");
}

function skillsView(target?: string): void {
  if (target) {
    const n = game.findNpc(me(), target);
    if (!n) { out("呢度冇呢個人。", "err"); return; }
    const list = Object.entries(n.def.skills ?? {}).filter(([id]) => n.def.master || (n.def.teachesAnyone && isBasic(id)));
    if (!list.length || !(n.def.master || n.def.teachesAnyone)) { out(`${n.def.name}唔教人武功。`, "sys"); return; }
    out(`${n.def.name}教得：\n${list.map(([id, lv]) => `  ${skillName(id).padEnd(5, "　")}（最高 ${lv} 級）`).join("\n")}`
      + (n.def.master ? `\n（要先拜師：apprentice ${n.def.name}）` : ""), "box");
    return;
  }
  const m = me().martial!;
  const rows = Object.entries(m.skills).filter(([, s]) => s.lv > 0 || s.pts > 0)
    .sort(([a], [b]) => Number(isBasic(b)) - Number(isBasic(a)))
    .map(([id, s]) => `  ${skillName(id).padEnd(5, "　")} ${String(s.lv).padStart(3)} 級　（${s.pts}/${pointsFor(s.lv)}）`);
  const en = basicSkills().filter((b) => m.enabled[b]).map((b) => `  ${skillName(b)} → ${skillName(m.enabled[b])}（有效 ${effLevel(m, b)} 級）`);
  out((rows.length ? `你識嘅武功：\n${rows.join("\n")}` : "你乜武功都未學過。去武館搵王教頭啦。")
    + (en.length ? `\n激發緊：\n${en.join("\n")}` : ""), "box");
}

function poolLine(label: string, p: Pool): string {
  return `  ${label}：${String(p.cur).padStart(4)} / ${String(p.eff).padStart(4)}${p.eff < p.max ? `（受傷，上限 ${p.max}）` : ""}`;
}

function hp(): void {
  const m = me().martial!;
  out(`${poolLine("精", m.jing)}\n${poolLine("氣", m.qi)}\n${poolLine("神", m.shen)}\n`
    + `  內力：${String(m.neili).padStart(4)} / ${String(m.maxNeili).padStart(4)}${m.jiali ? `　（加力 ${m.jiali}）` : ""}\n`
    + `  你而家睇落${healthWord(m.qi)}。`
    + (m.conditions && Object.keys(m.conditions).length ? `\n  狀況：${Object.keys(m.conditions).map((id) => C.conditions.get(id)?.name ?? id).join("、")}` : ""), "box");
}

// what this screen tunes out: channels switched off, players ignored (kept in this browser)
const TUNE_KEY = "blockverse.tuneoff";
const IGNORE_KEY = "blockverse.ignore";
const readList = (k: string): string[] => { try { return JSON.parse(localStorage.getItem(k) ?? "[]") ?? []; } catch { return []; } };
const writeList = (k: string, v: string[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };
let tunedOff = new Set(readList(TUNE_KEY));
let ignored = new Set(readList(IGNORE_KEY));
let lastTeller = "";
const CHANNEL_NAMES: Record<string, string> = { shout: "大叫", chat: "閒聊", rumor: "謠言", team: "隊伍", tell: "私訊" };

function showEvents(events: GameEvent[] | undefined): void {
  const p = game.players.get(ME);
  if (!p || !events) return;
  for (const e of events) {
    if (!seesEvent(e, p)) continue;
    if (e.channel && tunedOff.has(e.channel)) continue;
    if (e.from && ignored.has(e.from)) continue;
    if (e.channel === "tell" && e.to === ME && e.from) lastTeller = e.from;
    out(e.text, e.channel ? "chan" : e.to ? "good" : "say");
    if (e.channel && e.from !== undefined || e.channel === "rumor") chatOut(e.text, e.channel === "say" ? "say" : "chan");
  }
}

function tune(channel?: string): void {
  if (!channel) {
    out(Object.entries(CHANNEL_NAMES).map(([id, n]) => `  ${id}（${n}）：${tunedOff.has(id) ? "閂咗" : "開住"}`).join("\n"), "box");
    return;
  }
  const id = Object.entries(CHANNEL_NAMES).find(([k, n]) => k === channel || n === channel)?.[0];
  if (!id) { out("冇呢個頻道。", "err"); return; }
  if (tunedOff.has(id)) tunedOff.delete(id); else tunedOff.add(id);
  writeList(TUNE_KEY, [...tunedOff]);
  out(`${CHANNEL_NAMES[id]}頻道${tunedOff.has(id) ? "閂咗" : "開返"}。`, "sys");
}

function ignore(name?: string): void {
  if (!name) {
    const names = [...ignored].map((id) => game.players.get(id)?.name ?? id);
    out(names.length ? `你唔聽緊：${names.join("、")}` : "你冇屏蔽任何人。", "sys");
    return;
  }
  const o = [...game.players.values()].find((x) => x.name === name || x.id === name);
  if (!o || o.id === ME) { out("冇呢個玩家。", "err"); return; }
  if (ignored.has(o.id)) ignored.delete(o.id); else ignored.add(o.id);
  writeList(IGNORE_KEY, [...ignored]);
  out(ignored.has(o.id) ? `你唔再聽${o.name}講嘢。` : `你再聽返${o.name}講嘢。`, "sys");
}

function recipes(): void {
  const inv = me().inventory;
  out("合成配方：\n" + C.recipes.list().map((r) => {
    const need = Object.entries(r.inputs).map(([i, n]) => `${C.items.get(i)?.name}×${n}（有${inv[i] ?? 0}）`).join(" + ");
    return `  ${C.items.get(r.output.item)?.name}×${r.output.count}　←　${need}`;
  }).join("\n"), "box");
}

// ---------- commands ----------

function act(a: Action): void { session.act(a); }

// ---------- session events (local, host and guest all arrive here) ----------

function onEvent(e: SessionEvent): void {
  switch (e.kind) {
    case "ready": guestReady(); break;
    case "applied": {
      const a = e.action;
      if (a.type === "tick") {
        showEvents(e.events);
        updateStatus();
        if (onMain && stateKey() !== mainKey) showMain();
        if (game.time % 15 === 0) scheduleSave();
        return;
      }
      scheduleSave();
      if (e.mine) {
        if (e.message) out(e.message, "good");
        if (e.message && (TALK_ACTIONS.has(a.type) || (a.type === "clan" && a.op === "say"))) chatOut(e.message, "mine");
        carryOn();
        if (a.type === "create" || a.type === "admit") { finishCreation(); return; }
        if (a.type === "retire") { save(); startWizard(); return; }
        if (a.type === "move" || a.type === "scene") showRoom(); else drawMap();
        showEvents(e.events);
      } else {
        othersMoved(a);
        showEvents(e.events);
        drawMap();
      }
      break;
    }
    case "fail":
      stopRepeat();
      updateStatus();
      if (wizard) { out(e.message, "err"); startWizard(); return; }
      out(e.message === "做唔到。" ? "嗰邊過唔到。" : e.message, "err");
      break;
    case "said": {
      const p = game?.players.get(ME);
      if (p && Math.max(Math.abs(p.x - e.x), Math.abs(p.y - e.y)) > 4) return;
      out(e.chat === "say" ? `${e.from}講：「${e.text}」` : `${e.from}${e.text}`, "say");
      if (e.chat === "say") chatOut(`${e.from}講：「${e.text}」`, "say");
      break;
    }
    case "notice": out(e.text, "sys"); break;
    case "verdict": out(e.ok ? "評定通過！" : `評定唔通過：${e.reason ?? ""}`, e.ok ? "good" : "err"); if (!e.ok) guestReady(); break;
    case "closed": backHome("同房主嘅連線斷咗，返回你自己嘅世界。"); break;
  }
}

function othersMoved(a: Action): void {
  if (a.type !== "move" || a.player === ME) return;
  const o = game.players.get(a.player), p = game.players.get(ME);
  if (!o?.character || !p) return;
  const d = DIRS[a.dir];
  const near = (x: number, y: number) => Math.abs(x - p.x) <= 1 && Math.abs(y - p.y) <= 1;
  if (near(o.x, o.y) && !near(o.x - d.dx, o.y - d.dy)) out(`${o.character.name}行咗過嚟。`, "say");
  else if (!near(o.x, o.y) && near(o.x - d.dx, o.y - d.dy)) out(`${o.character.name}向${d.zh}面離開。`, "say");
}

// ---------- words the player taught, and their own short commands (kept in this browser) ----------

const WORDS_KEY = "blockverse.words";
const MACROS_KEY = "blockverse.macros";
const readMap = (k: string): Record<string, string> => { try { return JSON.parse(localStorage.getItem(k) ?? "{}") ?? {}; } catch { return {}; } };
const writeMap = (k: string, v: Record<string, string>) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };
let macros = readMap(MACROS_KEY);
for (const [w, v] of Object.entries(readMap(WORDS_KEY))) teachWord(w, v);

function learn(word: string, verb: string): boolean {
  if (!teachWord(word, verb)) return false;
  writeMap(WORDS_KEY, { ...readMap(WORDS_KEY), [word]: verb });
  return true;
}

/** alias: list; alias <word> <command word>: teach a word; alias <name> <a whole command>: a shortcut. */
function alias(rest: string): void {
  const [name, ...more] = rest.trim().split(/\s+/);
  const body = more.join(" ");
  if (!name) {
    const words = Object.entries(readMap(WORDS_KEY)).map(([w, v]) => `  ${w} → ${C.verbs.get(v)?.words.find((x) => !/^[\x00-\x7f]+$/.test(x)) ?? v}`);
    const ms = Object.entries(macros).map(([k, v]) => `  ${k} → ${v}`);
    out(words.length || ms.length ? `你教過嘅字：\n${words.join("\n") || "  （冇）"}\n你嘅快捷指令：\n${ms.join("\n") || "  （冇）"}` : "你未教過我任何字。例如：alias 揍 打，或者 alias kk 殺野狗", "box");
    return;
  }
  if (!body) { out("用法：alias <新字> <指令>，例如 alias 揍 打；alias kk 殺野狗", "err"); return; }
  const verb = more.length === 1 ? verbOf(body) : null;
  if (verb) {
    if (learn(name, verb)) out(`記住咗：「${name}」即係「${body}」。`, "good");
    else out(`「${name}」已經有其他意思，或者唔可以用。`, "err");
    return;
  }
  macros = { ...macros, [name]: body };
  writeMap(MACROS_KEY, macros);
  out(`記住咗：打「${name}」就等於打「${body}」。`, "good");
}

function unalias(name: string): void {
  const w = name.trim();
  const words = readMap(WORDS_KEY);
  if (words[w]) {
    const rec = C.verbs.get(words[w]);
    if (rec) C.verbs.add({ ...rec, words: rec.words.filter((x) => x !== w) });
    delete words[w];
    writeMap(WORDS_KEY, words);
    out(`唔再記住「${w}」。`, "sys");
  } else if (macros[w]) {
    delete macros[w];
    writeMap(MACROS_KEY, macros);
    out(`刪除咗快捷指令「${w}」。`, "sys");
  } else out(`你冇教過「${w}」。`, "err");
}

/** Names that may start a command's target here: NPC names, titles, English ids, other players. */
function peopleHere(): string[] {
  const p = game?.players.get(ME);
  if (!p) return [];
  const names: string[] = [];
  for (const n of game.npcsAt(p.x, p.y)) names.push(n.def.name, ...(n.def.title ? [n.def.title, n.def.title + n.def.name] : []), ...n.def.ids);
  for (const o of game.players.values()) if (o.id !== ME && o.character && o.x === p.x && o.y === p.y) names.push(o.character.name);
  // everyone else in the world too, for tell
  for (const o of game.players.values()) if (o.id !== ME && o.character && !names.includes(o.character.name)) names.push(o.character.name);
  return names;
}

function guessChips(word: string, options: Guess[]): void {
  setChips([
    ...options.map((o) => ({
      label: o.label,
      onTap: () => {
        if (word && learn(word, o.verb)) out(`記住咗：以後「${word}」就係「${o.label.slice(0, 1)}」。`, "good");
        run(o.line);
      },
    })),
    back,
  ]);
}

// ---------- optional AI helper (Chrome's built-in model, only if this browser has it) ----------

const AI_KEY = "blockverse.ai";
let aiOn = false;
try { aiOn = localStorage.getItem(AI_KEY) === "1"; } catch { /* ignore */ }

/** What is around, in a few words, for the AI. */
function aiContext(): string {
  const p = me();
  const v = describeRoom(game.world, p.x, p.y, game.scenes.get(key(p.x, p.y)));
  const people = game.npcsAt(p.x, p.y).map((n) => `${n.def.title ? n.def.title : ""}${n.def.name}`).join("、");
  const items = Object.keys(p.inventory).map((id) => C.items.get(id)?.name ?? id).join("、");
  return `地點：${v.title}\n呢度嘅人：${people || "冇"}\n身上物品：${items || "冇"}`;
}

/** Every command that makes sense here and now, as full lines: the AI only picks one of these. */
function aiChoices(input: string): string[] {
  const p = me();
  const m = p.martial!;
  const out = new Set<string>();
  for (const d of describeRoom(game.world, p.x, p.y, undefined).exits) out.add(d);
  for (const n of game.npcsAt(p.x, p.y)) {
    const who = n.def.name;
    out.add(`look ${who}`);
    if (!n.def.beast) {
      out.add(`ask ${who}`);
      for (const t of npcTopics(n.def)) out.add(`ask ${who} about ${t}`);
      for (const so of C.socials.list()) out.add(`${so.id} ${who}`);
      out.add(`fight ${who}`);
      if (n.def.master && !m.master) out.add(`apprentice ${who}`);
      if (C.quests.find((q) => q.giver === n.def.id)) out.add(`quest ${who}`);
    }
    out.add(`kill ${who}`);
    for (const id of n.def.sells ?? []) { const it = C.items.get(id); if (it) out.add(`buy ${it.name}`); }
    if (n.def.sells?.length || n.def.buys || n.def.bank) out.add("list");
  }
  for (const [id, n] of Object.entries(p.inventory)) {
    const it = C.items.get(id);
    if (!it || !n) continue;
    if (it.food) out.add(`eat ${it.name}`);
    if (it.weapon) out.add(`wield ${it.name}`);
    if (it.armor) out.add(`wear ${it.name}`);
  }
  for (const so of C.socials.list()) out.add(so.id);
  for (const c of ["look", "i", "score", "hp", "skills", "time", "quest", "report", "help", "exert", "halt"]) out.add(c);
  if (m.fight) for (const d of describeRoom(game.world, p.x, p.y, undefined).exits) out.add(d);
  out.add(`say ${input}`);
  return [...out];
}

async function refreshAiRow(): Promise<void> {
  const state = await aiAvailability();
  const row = $("aiRow");
  row.hidden = state === "none" || state === "unavailable";
  if (row.hidden) return;
  const btn = $("aiBtn");
  btn.setAttribute("aria-pressed", String(aiOn));
  btn.textContent = aiOn ? "開" : "關";
  $("aiStatus").textContent = aiOn && aiReady() ? "已開：我唔明你打乜嗰陣，會用部機入面嘅 Chrome AI 自動翻譯成指令。"
    : state === "available" ? "呢部機嘅 Chrome 有內置 AI，可以幫你將自由講法翻譯成指令（唔使上網、免費）。"
      : "呢部機嘅 Chrome 有內置 AI，第一次開要下載模型（幾 GB，要 Wi-Fi）。";
}

async function toggleAi(): Promise<void> {
  if (aiOn) {
    aiOn = false;
    aiStop();
  } else {
    $("aiStatus").textContent = "準備緊 AI……";
    aiOn = await aiStart((share) => { $("aiStatus").textContent = `下載緊 AI 模型……${Math.round(share * 100)}%`; });
    if (!aiOn) out("開唔到 Chrome AI，可能部機唔夠力或者未下載好，遲啲再試。", "err");
  }
  try { localStorage.setItem(AI_KEY, aiOn ? "1" : "0"); } catch { /* ignore */ }
  void refreshAiRow();
}

/** The parser did not understand: ask the AI (if on), else show guesses. */
function notUnderstood(input: string, message: string, word: string, options: Guess[]): void {
  if (!(aiOn && aiReady())) { out(message, "err"); guessChips(word, options); return; }
  out("（AI 幫緊你諗……）", "sys");
  void aiTranslate(input, aiContext(), aiChoices(input)).then((cmd) => {
    const c = cmd ? parse(cmd, ME, pos(), { people: peopleHere() }) : null;
    if (cmd && c && c.kind !== "unknown" && c.kind !== "error") {
      out(`AI 理解為：${cmd}`, "sys");
      run(cmd, true);
    } else { out(message, "err"); guessChips(word, options); }
  });
}

// ---------- doing things again ----------
// 再 / ! repeats the last command that did something; "掘東 4次", "東×5", "#3 練劍" repeat a command (one after
// another as each one lands, stopping at the first failure). Without a count a command runs once (owner's wish).
const REPEAT_MAX = 20;
let lastLine = "";
let repeat: { line: string; left: number } | null = null;
let againTimer = 0;
function stopRepeat(): void { repeat = null; clearTimeout(againTimer); }
function splitRepeat(line: string): { line: string; n: number } | null {
  const t = line.trim();
  const m = t.match(/^#\s*(\d+)\s+(.+)$/);
  const [cmd, num] = m ? [m[2], m[1]]
    : (t.match(/^(.+?)\s*[x×*]\s*(\d+)$/i) ?? t.match(/^(.+?)\s*([0-9一二兩三四五六七八九十廿]+)\s*(?:次|下|遍|回)$/) ?? []).slice(1);
  const n = num ? parseNumber(num) : null;
  if (!cmd?.trim() || !n || n < 2) return null;
  return { line: cmd.trim(), n: Math.min(n, REPEAT_MAX) };
}
/** After one of my actions lands: carry on with a repeat or a dig in progress. */
function carryOn(): void {
  if (repeat && repeat.left > 0) {
    const r = repeat;
    r.left--;
    againTimer = window.setTimeout(() => { if (repeat === r) run(r.line, false, true); }, 260);
  } else repeat = null;
}

function run(input: string, fromAi = false, again = false): void {
  if (wizard) { wizardInput(input); return; }
  if (/^\s*(?:cls|clear|清屏|清除|清畫面|清空)\s*$/i.test(input)) { clearLog(); return; }
  if (!again && !fromAi) {
    stopRepeat();
    if (/^\s*(?:再|再嚟|再來|再做|again|!|！)\s*$/i.test(input)) {
      if (!lastLine) { out("仲未有可以再做嘅指令。", "err"); return; }
      input = lastLine;
    }
    const r = splitRepeat(input);
    // learn / practice / buy already take a count themselves (學…十次, 買兩個): leave those to the parser
    const whole = r ? parse(input, ME, pos(), { people: peopleHere() }) : null;
    const counted = whole?.kind === "action" && ["times", "count", "amount"].some((k) => k in whole.action);
    if (r && !counted && !/[;；]/.test(r.line)) {
      repeat = { line: r.line, left: r.n - 1 };
      out(`（重複 ${r.n} 次：${r.line}，打其他嘢就停）`, "sys");
      run(r.line, false, true);
      return;
    }
  }
  // several commands in one go: n;n;w
  const parts = /^['":]/.test(input.trim()) ? [input] : input.split(/[;；]/).map((x) => x.trim()).filter(Boolean);
  if (parts.length > 1) { for (const p of parts.slice(0, 20)) run(p); return; }
  let line = input.replace(/^\s*[/／]/, "");
  const first = line.trim().split(/\s+/)[0];
  if (macros[first]) line = `${macros[first]} ${line.trim().slice(first.length)}`.trim();
  if (!fromAi) out(`> ${input}`, "echo");
  const [verbWord, ...restWords] = line.trim().split(/\s+/);
  if (verbWord === "alias") { alias(restWords.join(" ")); return; }
  if (verbWord === "unalias") { unalias(restWords.join(" ")); return; }
  const c = parse(line, ME, pos(), { people: peopleHere() });
  // on the 傾偈 page what you type is said on the chat channel, unless it is a talk command or starts with /
  if (chatView && !fromAi && !again) {
    const talk = (c.kind === "action" && (TALK_ACTIONS.has(c.action.type) || (c.action.type === "clan" && c.action.op === "say"))) || c.kind === "reply";
    if (!talk && !/^[/／]/.test(input.trim())) { act({ type: "channel", player: ME, channel: "chat", text: input.trim() }); return; }
    if (!talk) showView(false);
  }
  if (c.kind === "unknown") {
    if (fromAi) { out(c.message, "err"); guessChips(c.word, c.options); return; }
    notUnderstood(input, c.message, c.word, c.options);
    return;
  }
  if (c.kind === "error" && !fromAi && aiOn && aiReady()) { notUnderstood(input, c.message, "", []); return; }
  switch (c.kind) {
    case "action":
      if (!again && !fromAi) lastLine = input.trim();
      else if (again && repeat) lastLine = repeat.line;
      act(c.action);
      break;
    case "host": startHosting(); break;
    case "join": startJoin(c.code); break;
    case "leave": leaveRoom(); break;
    case "who": who(); break;
    case "export": bringCharacter(); break;
    case "look": if (c.target) look(c.target); else showRoom(); break;
    case "inventory": inventory(); break;
    case "score": score(); break;
    case "hp": hp(); break;
    case "skills": skillsView(c.target); break;
    case "list": shopList(); break;
    case "quest": questView(); break;
    case "board": boardView(c.id); break;
    case "finger": fingerView(c.target); break;
    case "clan": clanView(); break;
    case "gain": gainView(); break;
    case "identify": identify(c.item); break;
    case "tune": tune(c.channel); break;
    case "ignore": ignore(c.target); break;
    case "reply": {
      const o = game.players.get(lastTeller);
      if (!o) { out("最近冇人搵過你。", "err"); break; }
      act({ type: "tell", player: ME, target: o.id, text: c.text });
      break;
    }
    case "estimate": {
      const t = game.findNpc(me(), c.target);
      const them = t ? game.fighter(t.s.id) : [...game.players.values()].find((o) => o.id !== ME && o.name === c.target && o.x === me().x && o.y === me().y);
      const f = them && "m" in them ? them : them ? game.fighter((them as { id: string }).id) : undefined;
      if (!f) { out("呢度冇呢個人。", "err"); break; }
      out(estimate(game.fighter(ME)!, f), "sys");
      break;
    }
    case "time": out(`而家係${formatClock(game.time)}。${skyLine(game.time)}`, "sys"); break;
    case "recipes": recipes(); break;
    case "socials":
      out(`表情動作（可以加人名，例如 笑展昭、dunno 小二）：\n${C.socials.list().map((so) => `  ${so.words.find((w) => !/^[\x00-\x7f]+$/.test(w)) ?? so.id}（${so.words.filter((w) => /^[\x00-\x7f]+$/.test(w)).join("/") || so.id}）`).join("\n")}`, "box");
      break;
    case "help": out(HELP, "box"); break;
    case "map": toggleMap(); break;
    case "worlds": openWorlds(); break;
    case "say": act({ type: "say", player: ME, text: c.text }); break;
    case "emote": act({ type: "emote", player: ME, text: c.text }); break;
    case "error": out(c.message, "err"); break;
  }
  showMain();
}

// ---------- tap chips ----------

type Chip = { label: string; cls?: string; onTap: () => void };

let onMain = false;
let mainKey = "";
/** Key of what the main chips depend on, to redraw them when it changes on a heartbeat. */
function stateKey(): string {
  const p = game?.players.get(ME);
  const m = p?.martial;
  return p && m ? `${!!m.fight}|${!!m.busy}|${m.neili >= 20}|${game.npcsAt(p.x, p.y).map((n) => n.s.id).join(",")}|${Object.keys(game.ground.get(`${p.x},${p.y}`) ?? {}).length}` : "";
}
function showMain(): void {
  updateStatus();
  setChips(mainChips());
  onMain = true;
  mainKey = stateKey();
}

function setChips(list: Chip[]): void {
  onMain = false;
  document.querySelector<HTMLElement>(".nav")!.hidden = !!wizard || !game?.players.get(ME)?.character;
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
const back: Chip = { label: "返回", cls: "back", onTap: () => showMain() };
const dirChips = (verb: string, extra = ""): Chip[] =>
  (["n", "s", "e", "w"] as DirId[]).map((d) => cmd(`${DIRS[d].zh}`, `${verb} ${extra}${d}`.replace(/\s+/g, " "), "dir"));

function mainChips(): Chip[] {
  const p = game?.players.get(ME);
  if (!p?.character) return [];
  const m = p.martial!;
  // what is here and now comes first: a fight, then the people in the room
  const now: Chip[] = [];
  if (m.fight) {
    if (m.fight.kill) {
      // a fight to the death cannot just be stopped: walk away (half the time it works)
      const exits = describeRoom(game.world, p.x, p.y, undefined).exits;
      if (exits.length) now.push({ label: "逃走", cls: "fight", onTap: () => run(exits[0]) });
    } else now.push({ label: "停手", cls: "fight", onTap: () => run("halt") });
    if (m.neili >= 20) now.push({ label: "運氣", cls: "fight", onTap: () => run("exert") });
    for (const pf of performsOf(m)) {
      if ((m.skills[pf.skill]?.lv ?? 0) >= pf.p.minLevel) now.push({ label: pf.p.name, cls: "fight", onTap: () => run(`perform ${pf.p.name}`) });
    }
  }
  if (m.busy) now.push({ label: "停止", cls: "fight", onTap: () => run("halt") });
  for (const n of game.npcsAt(p.x, p.y)) now.push({ label: n.def.name, cls: "person", onTap: () => npcChips(n.def) });
  if (m.quests?.active) now.push(cmd("任務", "quest"));
  if (Object.keys(game.ground.get(`${p.x},${p.y}`) ?? {}).length) now.push(cmd("執晒", "get all"));
  if (lastLine) now.push({ label: `↻ ${[...lastLine].slice(0, 6).join("")}`, onTap: () => run("再") });
  return [
    ...now,
    { label: "武功…", onTap: martialChips },
    cmd("背包", "i"), cmd("狀態", "score"),
    { label: "建造…", onTap: buildChips },
    cmd("說明", "help"),
  ];
}

function buildChips(): void {
  setChips([
    { label: "掘…", onTap: () => setChips([...dirChips("dig"), back]) },
    { label: "放…", onTap: placeChips },
    { label: "合成…", onTap: craftChips },
    cmd("配方", "recipes"),
    back,
  ]);
}

function martialChips(): void {
  const m = me().martial!;
  const keep = (line: string) => () => { run(line); martialChips(); };
  const chips: Chip[] = [cmd("技能", "skills")];
  for (const b of basicSkills()) if (m.enabled[b] && b !== "force") chips.push({ label: `練${skillName(m.enabled[b])}`, onTap: keep(`practice ${b} 10`) });
  if (effLevel(m, "force") >= 1) {
    chips.push({ label: "打坐", onTap: keep(`dazuo ${Math.max(10, Math.floor(m.qi.cur / 2))}`) });
    chips.push({ label: "吐納", onTap: keep(`tuna ${Math.max(10, Math.floor(m.jing.cur / 2))}`) });
  }
  // enable choices: every special skill known that is not yet enabled where it fits
  for (const [id, s] of Object.entries(m.skills)) {
    for (const b of C.skills.get(id)?.basic ?? []) if (s.lv > 0 && m.enabled[b] !== id) chips.push({ label: `${skillName(id)}→${skillName(b)}`, onTap: keep(`enable ${b} ${id}`) });
  }
  if (m.busy || m.fight) chips.push({ label: "停", onTap: keep("halt") });
  if (m.neili >= 20) chips.push({ label: "運氣", onTap: keep("exert") });
  for (const [id, n] of Object.entries(me().inventory)) {
    const it = C.items.get(id);
    if (!it || !n) continue;
    if (it.weapon && m.wield !== id) chips.push({ label: `拎${it.name}`, onTap: keep(`wield ${it.name}`) });
    if (it.armor && m.wear !== id) chips.push({ label: `著${it.name}`, onTap: keep(`wear ${it.name}`) });
    if (it.food) chips.push({ label: `食${it.name}`, onTap: keep(`eat ${it.name}`) });
  }
  setChips([...chips, back]);
}

function npcChips(n: NpcDef): void {
  const m = me().martial!;
  const keep = (line: string) => () => { run(line); npcChips(n); };
  const teach: Chip[] = [];
  const mine = m.master === n.id;
  if (n.master && !m.master) teach.push({ label: "拜師", cls: "primary", onTap: keep(`apprentice ${n.name}`) });
  if (mine || n.teachesAnyone) {
    for (const id of Object.keys(n.skills ?? {})) {
      if (mine || isBasic(id)) teach.push({ label: `學${skillName(id)}`, onTap: keep(`learn ${n.name} ${id} 10`) });
    }
  }
  const trade: Chip[] = [];
  for (const id of n.sells ?? []) { const it = C.items.get(id); if (it) trade.push({ label: `買${it.name}`, onTap: keep(`buy ${it.name}`) }); }
  if (n.buys) {
    for (const id of Object.keys(me().inventory)) {
      const it = C.items.get(id);
      if (it?.price && it.price >= 2 && me().inventory[id] > 0) trade.push({ label: `賣${it.name}`, onTap: keep(`sell ${it.name} ${me().inventory[id]}`) });
    }
  }
  if (n.bank) trade.push({ label: "全部存入", onTap: keep("deposit all") }, { label: "全部取出", onTap: keep("withdraw all") });
  const fightChips: Chip[] = n.beast ? [cmd("殺", `kill ${n.name}`, "back")] : [cmd("比試", `fight ${n.name}`), cmd("殺", `kill ${n.name}`, "back")];
  const quests: Chip[] = [];
  if (!n.beast && C.quests.find((q) => q.giver === n.id)) {
    const active = m.quests?.active ? C.quests.get(m.quests.active.id) : undefined;
    if (active?.giver === n.id) quests.push({ label: "交差", cls: "primary", onTap: keep(`report ${n.name}`) });
    else if (!active) quests.push({ label: "攞任務", onTap: keep(`quest ${n.name}`) });
  }
  setChips([
    cmd("睇", `look ${n.name}`),
    ...quests,
    ...trade,
    ...teach,
    ...fightChips,
    ...npcTopics(n).map((t) => ({ label: `問${t}`, onTap: () => { run(`ask ${n.name} about ${t}`); npcChips(n); } })),
    back,
  ]);
}

function placeChips(): void {
  const inv = me().inventory;
  const items = Object.keys(inv).filter((id) => inv[id] > 0 && C.items.get(id)?.places);
  if (!items.length) { out("你冇可以放低嘅方塊。先掘啲嘢，或者合成木板。", "err"); return; }
  setChips([...items.map((id) => ({
    label: `${C.items.get(id)!.name}×${inv[id]}`,
    onTap: () => setChips([...dirChips("place", C.items.get(id)!.name + " "), back]),
  })), back]);
}

function craftChips(): void {
  const inv = me().inventory;
  setChips([...C.recipes.list().map((r) => {
    const can = Object.entries(r.inputs).every(([i, n]) => (inv[i] ?? 0) >= n);
    return cmd(`${C.items.get(r.output.item)?.name ?? r.output.item}${can ? "" : "（唔夠）"}`, `craft ${C.items.get(r.output.item)?.name ?? r.output.item}`, can ? "" : "back");
  }), cmd("配方", "recipes"), back]);
}

// ---------- character creation (ES2 style) ----------

let wizard: null | { step: "name" | "race" | "gender" | "roll" | "desc"; name?: string; race?: string; gender?: GenderId; roll?: number } = null;

function newRoll(): number {
  try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch { return (Date.now() * 2654435761) >>> 0; }
}

function startWizard(): void {
  wizard = { step: "name" };
  updateStatus();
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
  for (const r of C.races.list()) out(`  ${r.name}：${r.hint}`, "sys");
  cmdEl.placeholder = "撳下面嘅掣揀";
  setChips(C.races.list().map((r) => ({ label: r.name, onTap: () => { wizard!.race = r.id; out(`> ${r.name}`, "echo"); askGender(); } })));
}

function askGender(): void {
  wizard!.step = "gender";
  out("性別：（只影響外觀）", "title");
  setChips(C.genders.list().map((g) => ({ label: g.name, onTap: () => { wizard!.gender = g.id; out(`> ${g.name}`, "echo"); askRoll(); } })));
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
  out("寫一段外觀描述，等人哋 look 你時見到。", "title");
  out(`描述會帶出你嘅特質（最多 ${TRAIT_MAX} 項，每項天賦 +1，以最先寫到嘅為準），例如：虎背熊腰、眼神機靈、身手輕盈、`
    + "斯文讀書、性情沉穩、膽大豪氣、一身傷疤、帶點仙氣。特質只會喺第一次寫描述時決定；略過嘅話，之後第一次 describe 先決定。", "sys");
  cmdEl.placeholder = "外觀描述（可略過）";
  setChips([{ label: "略過", onTap: () => { out("> 略過", "echo"); finishWizard(""); } }]);
}

function finishWizard(desc: string): void {
  const w = wizard!;
  act({ type: "create", player: ME, name: w.name!, race: w.race!, gender: w.gender!, roll: w.roll!, desc });
}

function finishCreation(): void {
  wizard = null;
  cmdEl.placeholder = "輸入指令，例如 look、dig e、help";
  out("打 help 睇指令，或者用下面嘅掣。", "sys");
  save();
  showRoom();
  showMain();
}

// ---------- minimap ----------

let mapOn = true;
function toggleMap(): void {
  mapOn = !mapOn;
  mapEl.hidden = !mapOn;
  $("pad").hidden = mapOn;
  $("mapBtn").setAttribute("aria-pressed", String(mapOn));
  try { localStorage.setItem("blockverse.map", mapOn ? "1" : "0"); } catch { /* ignore */ }
  drawMap();
}

function drawMap(): void {
  if (!mapOn || !game) return;
  const p = me();
  const cells: HTMLSpanElement[] = [];
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const x = p.x + dx, y = p.y + dy;
      const t = C.tiles.get(game.world.get(x, y)) ?? C.tiles.get("grass")!;
      const s = document.createElement("span");
      s.style.background = t.bg;
      s.style.color = t.color;
      s.textContent = t.glyph;
      if (game.scenes.has(key(x, y))) s.textContent = "⌂";
      s.dataset.dx = String(dx);
      s.dataset.dy = String(dy);
      if (dx === 0 && dy === 0) { s.className = "me"; s.textContent = "@"; }
      else if ([...game.players.values()].some((o) => o.id !== ME && o.x === x && o.y === y)) s.className = "other";
      cells.push(s);
    }
  }
  mapEl.replaceChildren(...cells);
}

// ---------- worlds ----------

function openWorld(seed: string): void {
  stopNetwork();
  mode = "local";
  ME = LOCAL_ID;
  localSeed = seed;
  const data = loadWorld(seed);
  game = data ? Game.load(data) : new Game(seed);
  game.addPlayer(ME, "你");
  session = new LocalSession(game, ME, onEvent, now);
  $("worldLabel").textContent = `世界：${seed}`;
  try { localStorage.setItem("blockverse.last", seed); } catch { /* ignore */ }
  logEl.replaceChildren();
  loadChat();
  out(`══ Blockverse ══　世界「${seed}」`, "title");
  if (!me().character) startWizard();
  else {
    wizard = null;
    out(`歡迎返嚟，${me().character!.name}。`, "good");
    showRoom();
    showMain();
  }
}

function openWorlds(): void {
  void refreshAiRow();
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

// ---------- multiplayer ----------

function stopNetwork(): void {
  if (session && mode !== "local") session.close();
  stopNet?.();
  stopNet = null;
  roomCode = "";
}

function startHosting(): void {
  if (mode !== "local") { out(mode === "host" ? `你已經開咗房，房號：${roomCode}` : "你而家喺人哋嘅房，先 leave。", "err"); return; }
  if (!peerAvailable()) { out("呢個環境用唔到點對點連線。請用 GitHub Pages 版本：https://nerv9394.github.io/blockverse/", "err"); return; }
  if (!me().character) { out("請先建立角色。", "err"); return; }
  const code = newRoomCode();
  const hs = new HostSession(game, ME, onEvent, now);
  stopNet = hostRoom(code, (link) => hs.accept(link), (msg) => { out(msg, "err"); stopNetwork(); mode = "local"; session = new LocalSession(game, ME, onEvent, now); updateLabel(); });
  session = hs;
  mode = "host";
  roomCode = code;
  updateLabel();
  out(`房已經開咗。房號：${code}\n叫朋友打 join ${code} 加入。開住呢個網頁，房先會繼續開住。`, "good");
  out("提示：有朋友入過嚟之後，呢個世界就唔再係純單機，你喺度嘅角色之後唔可以用 bring 帶去其他世界。", "sys");
}

function startJoin(code: string): void {
  if (mode !== "local") { out("請先 leave 離開而家嘅房。", "err"); return; }
  if (!peerAvailable()) { out("呢個環境用唔到點對點連線。請用 GitHub Pages 版本：https://nerv9394.github.io/blockverse/", "err"); return; }
  save();
  out(`正在連去房 ${code}……`, "sys");
  const uid = guestUid();
  const name = me().character?.name ?? "旅人";
  stopNet = joinRoom(code, (link) => {
    mode = "guest";
    roomCode = code;
    ME = uid;
    session = new GuestSession(link, uid, name, onEvent);
  }, (msg) => { out(msg, "err"); stopNet?.(); stopNet = null; });
}

function guestReady(): void {
  game = session.game();
  updateLabel();
  logEl.replaceChildren();
  loadChat();
  out(`══ 已加入房 ${roomCode} ══　世界「${game.world.seedText}」`, "title");
  const p = game.players.get(ME)!;
  if (p.character) {
    out(`歡迎返嚟，${p.character.name}。`, "good");
    showRoom();
    showMain();
    return;
  }
  out("你喺呢個世界未有角色。可以帶你單機世界嘅角色入嚟（要經評定），或者建立新角色。", "sys");
  setChips([
    { label: "帶入單機角色", cls: "primary", onTap: bringCharacter },
    { label: "建立新角色", onTap: startWizard },
    { label: "離開", cls: "back", onTap: leaveRoom },
  ]);
}

function bringCharacter(): void {
  if (mode !== "guest" || !(session instanceof GuestSession)) { out("要先 join 朋友嘅房，先可以帶入角色。", "err"); return; }
  if (game.players.get(ME)?.character) { out("你喺呢個世界已經有角色。", "err"); return; }
  const data = loadWorld(localSeed);
  const claim = data?.players.find((p) => p.id === LOCAL_ID);
  if (!data || !claim?.character) { out(`你嘅單機世界「${localSeed}」未有角色。`, "err"); return; }
  out(`正在評定「${claim.character.name}」……（伺服器會由頭重播你嘅 ${data.journal?.length ?? 0} 個動作）`, "sys");
  session.requestImport({ seed: data.seed, gen: data.gen ?? 1, playerId: LOCAL_ID, journal: data.journal ?? [], claim });
}

function who(): void {
  const names = [...game.players.values()].filter((p) => p.character).map((p) => p.character!.name + (p.id === ME ? "（你）" : ""));
  const where = mode === "local" ? "單機" : mode === "host" ? `你開嘅房 ${roomCode}` : `房 ${roomCode}`;
  out(`${where}：${names.join("、") || "冇人"}`, "box");
}

function leaveRoom(): void {
  if (mode === "local") { out("你而家喺自己嘅世界。", "sys"); return; }
  if (mode === "host") {
    stopNetwork();
    mode = "local";
    session = new LocalSession(game, ME, onEvent, now);
    save();
    updateLabel();
    out("已經關房，繼續喺你自己嘅世界。", "sys");
    return;
  }
  backHome("已經離開房間。");
}

function backHome(msg: string): void {
  if (mode !== "guest") return;
  mode = "local";
  openWorld(localSeed);
  out(msg, "sys");
}

function updateLabel(): void {
  $("worldLabel").textContent = mode === "local" ? `世界：${game.world.seedText}`
    : mode === "host" ? `開房中 ${roomCode}｜${game.world.seedText}` : `房 ${roomCode}｜${game.world.seedText}`;
}

// ---------- walking: pad (hold to keep walking), map taps, arrow keys ----------

let walkTimer = 0;
function stopWalk(): void { clearInterval(walkTimer); document.querySelectorAll(".pad .held").forEach((b) => b.classList.remove("held")); }
function step(dir: DirId): void {
  if (wizard || !game?.players.get(ME)?.character) return;
  run(dir);
}
document.querySelectorAll<HTMLButtonElement>("#pad [data-dir]").forEach((b) => {
  const dir = b.dataset.dir as DirId;
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    stopWalk();
    b.classList.add("held");
    step(dir);
    walkTimer = window.setInterval(() => step(dir), 320);
  });
  for (const ev of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(ev, stopWalk);
  b.addEventListener("click", (e) => e.preventDefault());
});
document.querySelector<HTMLButtonElement>("#pad [data-look]")!.onclick = () => run("look");

// the map is also the compass. A quick tap steps once when the finger lifts (so a brush on the way to a chip,
// or a finger that slides off, does nothing); holding still for a moment keeps walking; tap yourself to look.
let mapTouch: { dir: DirId | null; x: number; y: number; held: number; walked: boolean } | null = null;
const MAP_SLOP = 12;
mapEl.addEventListener("pointerdown", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>("span[data-dx]");
  if (!t) return;
  e.preventDefault();
  stopWalk();
  const dx = Number(t.dataset.dx), dy = Number(t.dataset.dy);
  const dir: DirId | null = !dx && !dy ? null : Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "e" : "w") : dy > 0 ? "s" : "n";
  t.classList.add("touch");
  // keep the finger's events on the map even if the squares are redrawn under it (iPhone may otherwise drop the
  // tap, so it seemed to need two)
  try { mapEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  const touch = { dir, x: e.clientX, y: e.clientY, held: 0, walked: false };
  mapTouch = touch;
  if (dir) touch.held = window.setTimeout(() => {
    touch.walked = true;
    step(dir);
    walkTimer = window.setInterval(() => step(dir), 320);
  }, 350);
});
function endMapTouch(fire: boolean): void {
  const t = mapTouch;
  mapTouch = null;
  mapEl.querySelectorAll(".touch").forEach((x) => x.classList.remove("touch"));
  if (!t) return;
  clearTimeout(t.held);
  stopWalk();
  if (!fire || t.walked) return;
  if (t.dir) step(t.dir); else run("look");
}
mapEl.addEventListener("pointermove", (e) => {
  if (mapTouch && !mapTouch.walked && Math.hypot(e.clientX - mapTouch.x, e.clientY - mapTouch.y) > MAP_SLOP) endMapTouch(false);
});
mapEl.addEventListener("pointerup", () => endMapTouch(true));
mapEl.addEventListener("pointercancel", () => endMapTouch(false));
// iPhone zooms on a quick second tap; the map (and the page outside text fields) must never zoom
mapEl.addEventListener("dblclick", (e) => e.preventDefault());
mapEl.addEventListener("touchend", (e) => e.preventDefault(), { passive: false });
let lastTouchEnd = 0;
document.addEventListener("touchend", (e) => {
  const t = e.target as HTMLElement;
  const now = Date.now();
  if (now - lastTouchEnd < 350 && !t.closest("input, textarea, .log")) e.preventDefault();
  lastTouchEnd = now;
}, { passive: false });

const ARROWS: Record<string, DirId> = { ArrowUp: "n", ArrowDown: "s", ArrowLeft: "w", ArrowRight: "e" };
window.addEventListener("keydown", (e) => {
  const dir = ARROWS[e.key];
  if (!dir || cmdEl.value) return;
  e.preventDefault();
  step(dir);
});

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
$("clearBtn").onclick = clearLog;
$("tabLog").onclick = () => showView(false);
$("tabChat").onclick = () => showView(true);
$("status").onclick = () => run("hp");
$("aiBtn").onclick = () => { void toggleAi(); };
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
window.addEventListener("pagehide", save);

// the heartbeat: single player and host move time on; a guest follows the host's ticks
window.setInterval(() => {
  if (session && mode !== "guest") session.act({ type: "tick", player: ME });
}, TICK_MS);

// ---------- start ----------
try { mapOn = localStorage.getItem("blockverse.map") !== "0"; } catch { /* ignore */ }
mapEl.hidden = !mapOn;
$("pad").hidden = mapOn;
$("mapBtn").setAttribute("aria-pressed", String(mapOn));
let last: string | null = null;
try { last = localStorage.getItem("blockverse.last"); } catch { /* ignore */ }
openWorld(last ?? "hello");

// the AI helper was on last time and the model is already here: start it quietly (downloads need a tap)
if (aiOn) void aiAvailability().then((st) => { if (st === "available") void aiStart().then((ok) => { aiOn = ok; }); else aiOn = false; });

// ---------- new builds ----------
// Every build serves its scripts from its own folder (scripts/copy-public.mjs). Now and then, and when the page
// comes back to the front, look at index.html without the cache; if it names another folder, offer a reload.
const BUILD = new URL(import.meta.url).pathname.match(/\/(b-[^/]+)\//)?.[1] ?? "";
let newBuildShown = false;
async function checkBuild(): Promise<void> {
  if (!BUILD || newBuildShown || !navigator.onLine) return;
  try {
    const html = await (await fetch(`index.html?r=${Date.now()}`, { cache: "no-store" })).text();
    const other = html.match(/src="(b-[^/"]+)\/client\/main\.js"/)?.[1];
    if (!other || other === BUILD) return;
    newBuildShown = true;
    save();
    outTap("有新版本！撳呢度更新（你嘅進度已經存咗）。", "good", () => location.replace(`${location.pathname}?r=${Date.now()}`));
  } catch { /* offline or blocked: try later */ }
}
window.setInterval(() => { void checkBuild(); }, 3 * 60_000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) void checkBuild(); });
