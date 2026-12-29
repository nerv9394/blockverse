// What a line the parser could not read may have meant: a short list of commands that make sense here and now, each explained in plain
// English for a small model (client/ai.ts; owner 2026-12-23: 「用 chrome ai 即可，但之前應該 hints 唔夠，打 cmd 都亂 convert」). The model only picks a
// number from the list. The nearest thirty go in, not every command there is: a small model given two hundred bare lines picks at random.
import { isPupil, takesPupils } from "./rules/school.js";
import { C } from "./content.js";
import type { Game, Player } from "./game.js";
import { DIRS, type DirId } from "./rooms.js";
import { npcTopics } from "./npcs.js";
import { actives } from "./quests.js";
import { t as tr } from "./i18n.js";

export interface Candidate {
  /** The command, as it would be typed. */
  line: string;
  /** What it does, in English, for the model. */
  gloss: string;
  /** The button's words. */
  label: string;
  /** Costs or changes nothing: may be done at once when the model is sure. */
  safe?: boolean;
}

/** Ways of saying each thing that are not command words (those come from C.verbs). */
const CUES: Record<string, string[]> = {
  fight: ["揍", "較量", "切磋", "過招", "教訓", "挑戰", "單挑", "兩招", "幾招", "spar", "duel", "challenge", "punch", "hit"],
  kill: ["幹掉", "做低", "殺死", "宰", "取命", "slay", "murder", "attack"],
  ask: ["打聽", "請問", "聊", "傾", "講吓", "說說", "talk", "tell me", "speak", "chat with", "about"],
  buy: ["買", "想要", "來一", "嚟一", "畀我", "給我", "purchase", "get me", "order"],
  sell: ["賣", "放售", "賣掉", "sell"],
  eat: ["食", "吃", "喝", "飲", "餓", "渴", "敷", "hungry", "thirsty", "drink", "eat"],
  wield: ["拔", "裝備", "拿起", "攞起", "draw", "equip", "hold"],
  wear: ["着", "著", "戴", "披", "put on"],
  apprentice: ["師父", "師傅", "徒弟", "收我", "disciple", "student"],
  quest: ["幫忙", "差事", "有事", "幫手", "job", "work", "errand", "help you"],
  look: ["望", "睇", "瞧", "觀察", "examine", "inspect", "see"],
  list: ["價錢", "賣什麼", "賣乜", "貨", "prices", "for sale", "goods"],
  go: ["往", "向", "走", "行", "去", "出", "walk", "leave", "head"],
  bag: ["身上", "帶了", "行李", "carrying", "bag", "my things"],
  state: ["我的狀態", "身體", "血", "how am i", "my health"],
};
const GESTURES = ["smile", "laugh", "bow", "nod", "shake", "wave", "greet", "thank", "sorry", "hug", "angry", "cry", "sigh", "clap", "thumb", "stare", "poke", "bye"];
/** What the 軍師 can be asked, for questions put in words he does not know. */
const COUNSEL: [string, string, string[]][] = [
  ["", "QUESTION: what should I do now / I am lost or bored", ["悶", "bored"]], ["變強", "QUESTION: how do I become stronger, why do I keep losing", ["弱", "輸", "strong"]],
  ["內力", "QUESTION: how does inner force or meditation work", ["內", "force"]], ["潛能", "QUESTION: what martial art should I learn and from whom", ["武", "學", "learn"]],
  ["裝備", "QUESTION: which weapon or armour should I use", ["甲", "劍", "刀", "weapon"]], ["受傷", "QUESTION: I am wounded or ill, how do I heal", ["痛", "傷", "病", "pain", "ill"]],
  ["賺錢", "QUESTION: how do I get money", ["錢", "窮", "money"]], ["任務", "QUESTION: who has errands or stories for me", ["任務", "故事", "story"]], ["拜師", "QUESTION: how do I find a master or join a sect", ["師", "派", "master"]],
];
export const CANDIDATES_MAX = 30;

const latin = (s: string) => /^[\x00-\x7f]+$/.test(s);
/** How much of a name stands in the line: all of it 4, a part 2, one character of a short name 1. */
export function nameIn(s: string, name: string): number {
  const n = name.toLowerCase();
  if (s.includes(n)) return 4;
  if (latin(n)) return n.split(/[^a-z]+/).some((w) => w.length > 2 && new RegExp(`\\b${w}`).test(s)) ? 2 : 0;
  const c = [...n];
  if (c.some((x, i) => i + 1 < c.length && s.includes(x + c[i + 1]))) return 2;
  return c.some((x) => s.includes(x)) ? 1 : 0;
}

export function candidates(g: Game, p: Player, input: string): Candidate[] {
  const m = p.martial!, s = input.trim().toLowerCase(), all: { c: Candidate; n: number }[] = [];
  const cue = (verb: string) => {
    const words = [...(C.verbs.get(verb)?.words ?? []).filter((w) => (latin(w) ? w.length > 2 : true)), ...(CUES[verb] ?? [])];
    return words.some((w) => (latin(w) ? new RegExp(`\\b${w}\\b`).test(s) : s.includes(w))) ? 3 : 0;
  };
  const add = (n: number, line: string, gloss: string, label: string, safe = false) => { all.push({ n, c: { line, gloss, label, ...(safe ? { safe } : {}) } }); };
  const here = g.npcsAt(p.x, p.y);
  for (const { def: n } of here) {
    const who = n.name, near = Math.max(nameIn(s, who), n.title ? nameIn(s, n.title) : 0, ...n.ids.map((x) => (s.includes(x) ? 4 : 0)));
    // someone else is named: this one is hardly meant
    const w = (verb: string, base: number) => near + cue(verb) + base;
    add(w("look", 0.5), `look ${who}`, `look at ${who}`, tr("看{0}", who), true);
    add(w("kill", n.beast ? 0.5 : 0), `kill ${who}`, `attack ${who} to the death (only if the player clearly wants to kill)`, tr("殺{0}", who));
    if (n.beast) continue;
    add(w("ask", 0.8), `ask ${who}`, `start a conversation with ${who}, see what they can talk about`, tr("和{0}說話", who), true);
    for (const t of npcTopics(n)) { const k = nameIn(s, t); if (k || near) add(near + (k ? k + 1.5 : 0) + cue("ask"), `ask ${who} about ${t}`, `ask ${who} about the subject 「${t}」`, tr("問{0}「{1}」", who, t), true); }
    add(w("fight", 0), `fight ${who}`, `friendly sparring match with ${who}, nobody dies`, tr("和{0}比試", who));
    if (takesPupils(n) && !isPupil(m, n.id)) add(w("apprentice", 0), `apprentice ${who}`, `beg ${who} to take the player as a disciple`, tr("拜{0}為師", who));
    if (C.quests.find((q) => q.giver === n.id)) add(w("quest", 0.3), `quest ${who}`, `ask ${who} whether there is an errand or job to do`, tr("問{0}有沒有任務", who));
    for (const id of n.sells ?? []) { const it = C.items.get(id); if (it) { const k = nameIn(s, it.name), use = it.food && cue("eat"); if (k || use || cue("buy")) add(k + (k ? 1 : 0) + cue("buy") + (use ? 2 : 0), `buy ${it.name}`, `buy one ${it.name}${it.food ? " (food, drink or medicine)" : it.weapon ? " (a weapon)" : ""} from ${who}`, tr("買{0}", it.name)); } }
    if (n.sells?.length || n.buys || n.bank) add(w("list", 0.4), "list", "see what is for sale here and the prices", tr("看價目"), true);
    for (const id of GESTURES) { const so = C.socials.get(id); if (so) { const k = so.words.some((x) => (latin(x) ? new RegExp(`\\b${x}`).test(s) : s.includes(x))) ? 3 : 0; if (k) add(k + near + 1, `${id} ${who}`, `gesture: ${id} at ${who}`, tr("對{0}：{1}", who, so.words.find((x) => !latin(x)) ?? id), true); } }
  }
  for (const [id, k0] of Object.entries(p.inventory)) {
    const it = C.items.get(id);
    if (!it || !k0) continue;
    const k = nameIn(s, it.name);
    if (it.food) add(k + cue("eat") + 0.3, `eat ${it.name}`, `eat, drink or apply the ${it.name} the player carries`, tr("吃{0}", it.name));
    if (it.weapon) add(k + cue("wield"), `wield ${it.name}`, `take the ${it.name} in hand as weapon`, tr("拿{0}", it.name));
    if (it.armor) add(k + cue("wear"), `wear ${it.name}`, `put on the ${it.name}`, tr("穿{0}", it.name));
    if (k && here.some((n) => n.def.buys)) add(k + cue("sell"), `sell ${it.name}`, `sell one ${it.name}`, tr("賣{0}", it.name));
  }
  const zh: Record<DirId, [string, string]> = { n: ["north", "北"], s: ["south", "南"], e: ["east", "東"], w: ["west", "西"] } as Record<DirId, [string, string]>;
  for (const d of Object.keys(DIRS) as DirId[]) {
    if (!C.tiles.get(g.world.get(p.x + DIRS[d].dx, p.y + DIRS[d].dy))?.walkable) continue;
    const name = g.world.placeAt(p.x + DIRS[d].dx, p.y + DIRS[d].dy)?.text?.name ?? "", k = name ? nameIn(s, name) : 0;
    add((s.includes(zh[d][0]) || s.includes(zh[d][1]) ? 4 : 0) + (k > 1 ? k : 0) + (cue("go") ? 1 : 0), d, `walk one step ${zh[d][0]}${name ? ` to ${name}` : ""}`, tr("往{0}走", tr(DIRS[d].zh)), true);
  }
  for (const so of GESTURES.map((id) => C.socials.get(id))) if (so && so.words.some((x) => (latin(x) ? new RegExp(`\\b${x}`).test(s) : s.includes(x)))) add(3, so.id, `gesture: ${so.id}, at nobody`, tr(so.words.find((x) => !latin(x)) ?? so.id), true);
  add(cue("inventory") + cue("bag") + 0.2, "i", "see what the player is carrying", tr("看背包"), true);
  add(cue("score") + cue("state") + 0.2, "score", "see the player's own character sheet", tr("看狀態"), true);
  add(cue("skills") + 0.1, "skills", "see the martial arts the player knows", tr("看武功"), true);
  add(cue("look") + 0.2, "look", "look around at this place", tr("看四周"), true);
  if (actives(m.quests).length) add(cue("quest") + 0.4, "quest", "see the errands in hand", tr("看任務"), true);
  if (m.neili >= 20 && m.qi.cur < m.qi.eff) add(cue("exert") + 0.2, "exert", "use inner force to restore vitality", tr("運氣"));
  if (m.busy || m.fight) add(cue("halt") + 0.5, "halt", "stop what the player is doing", tr("停下"));
  for (const [q, gloss, words] of COUNSEL) add(0.6 + (words.some((w) => s.includes(w)) ? 2 : 0), `advise ${q}`.trim(), gloss, q ? tr("問軍師：{0}", tr(q)) : tr("問軍師"), true);
  const seen = new Set<string>();
  return all.sort((a, b) => b.n - a.n).filter((x) => !seen.has(x.c.line) && !!seen.add(x.c.line)).slice(0, CANDIDATES_MAX).map((x) => x.c);
}

/** The question put to the model. */
export function promptFor(g: Game, p: Player, input: string, list: Candidate[]): string {
  const m = p.martial!, here = g.npcsAt(p.x, p.y).map((n) => `${n.def.title ?? ""}${n.def.name}${n.def.beast ? " (beast)" : n.def.sells?.length ? " (shopkeeper)" : ""}`);
  const bag = Object.keys(p.inventory).filter((i) => p.inventory[i] > 0).slice(0, 12).map((i) => C.items.get(i)?.name ?? i);
  return [`PLACE: ${g.world.placeAt(p.x, p.y)?.text?.name ?? "the wilds"}`, `PEOPLE HERE: ${here.join(", ") || "nobody"}`, `CARRYING: ${bag.join(", ") || "nothing"}`,
    `STATE: vitality ${Math.round((m.qi.cur / Math.max(1, m.qi.max)) * 100)}%${m.fight ? ", in a fight" : ""}`, "OPTIONS:", "0 = none of these fits, or the player is just talking", ...list.map((c, i) => `${i + 1} = ${c.gloss}`), `PLAYER TYPED: ${input}`].join("\n");
}
