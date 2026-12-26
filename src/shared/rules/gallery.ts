// 群英圖 (data/gallery.ts): the pieces turn up by chance, most of all where the people themselves are (what one does with 林沖 brings 林沖 and his friends); a beast and two or three
// people bound to one another make a picture. Making one uses the pieces up; people who have nothing to do with one another simply make none, and nothing is lost by trying.
// 重走舊事 (owner: 「所以玩家亦會有動力打分支、刷獎品」): a tale already done may be gone through again, once a day, for its people alone; an ending not seen before brings more.
import { C } from "../content.js";
import { BEASTS, PEOPLE, PICTURES, facePre, markPre, type BeastDef, type Gift, type Gives, type PictureDef } from "../data/gallery.js";
import type { Rel } from "../data/ties.js";
import type { Action, Game, Player, Result } from "../game.js";
import type { Martial } from "../martial.js";
import { t as tr } from "../i18n.js";
import { actives, addActive, QUEST_MAX, type QuestDef } from "../quests.js";
import { seedFromText } from "../noise.js";
import { clockAt } from "../time.js";
import { allOf, asWord, relation, type As } from "./ties.js";

export interface Picture { beast: string; who: string[] }
type Kind = "man" | "beast";
const face = new Map<string, { grade: number; gift: Gift }>();
for (const [g, by] of Object.entries(PEOPLE)) for (const [k, l] of Object.entries(by)) for (const id of l.split(" ")) face.set(id, { grade: Number(g), gift: k as Gift });
const beastOf = (id: string): BeastDef | undefined => BEASTS.find((b) => b.id === id);
/** What a piece of each grade is worth in a picture, and how often it turns up (a grade as a whole). */
export const WORTH = [0, 6, 4.5, 3, 2, 1.3], OFTEN = [0, 1, 4, 13, 30, 52];
const relOf = (as: As): Rel => (as === "man" ? "lord" : as === "pupil" ? "master" : as);
const sizeOf = (exp: number): number => Math.cbrt(Math.max(0, exp) * 10) / 30;
/** Who is bound to whom among these, and how. */
export function bondsIn(who: string[]): { a: string; b: string; as: As; rel: Rel; war?: boolean }[] {
  const out: { a: string; b: string; as: As; rel: Rel; war?: boolean }[] = [];
  who.forEach((a, i) => who.slice(i + 1).forEach((b) => { const r = relation(a, b); if (r) out.push({ a, b, as: r.as, rel: relOf(r.as), ...(r.war ? { war: true } : {}) }); }));
  return out;
}
const known = (pic: Picture): PictureDef | undefined => PICTURES.find((d) => d.beast === pic.beast && d.who.length === pic.who.length && d.who.every((w) => pic.who.includes(w)));
/** Is it a picture at all: a beast, two or three different people, none of whom stands alone. */
export function sound(pic: Picture): boolean {
  if (!beastOf(pic.beast) || pic.who.length < 2 || pic.who.length > 3 || new Set(pic.who).size !== pic.who.length || pic.who.some((w) => !face.has(w))) return false;
  const b = bondsIn(pic.who);
  return !!known(pic) || pic.who.every((w) => b.some((x) => x.a === w || x.b === w));
}
type Sum = Required<Pick<Gives, "attack" | "dodge" | "parry" | "armor" | "drinks" | "luck">> & { against: Record<string, number>; shuns: string[]; leaves?: Gives["leaves"]; home?: boolean };
/** What a picture gives, for one of this experience. */
export function pictureGives(pic: Picture, exp: number): Sum {
  const s: Sum = { attack: 0, dodge: 0, parry: 0, armor: 0, drinks: 0, luck: 0, against: {}, shuns: [] };
  const beast = beastOf(pic.beast);
  if (!beast) return s;
  const more = (g: Gives, by: number): void => {
    s.attack += (g.attack ?? 0) * by; s.dodge += (g.dodge ?? 0) * by; s.parry += (g.parry ?? 0) * by;
    for (const [t, v] of Object.entries(g.against ?? {})) s.against[t] = (s.against[t] ?? 0) + v;
    for (const c of g.shuns ?? []) if (!s.shuns.includes(c)) s.shuns.push(c);
    if (g.leaves && (g.leaves.chance > (s.leaves?.chance ?? 0))) s.leaves = g.leaves;
  };
  const w = (id: string): number => WORTH[face.get(id)?.grade ?? 5];
  for (const x of bondsIn(pic.who)) {
    const v = (w(x.a) + w(x.b)) * (x.war ? 0.45 : 0.7) * (x.rel === beast.likes ? 1.5 : 1), half = v / 2;
    if (x.rel === "sworn") s.attack += half;
    else if (x.rel === "foe") s.attack += half * 1.15;
    else if (x.rel === "love") s.dodge += half;
    else if (x.rel === "lord") s.parry += half;
    else if (x.rel === "master") { s.dodge += half * 0.55; s.parry += half * 0.55; }
    else if (x.rel === "kin") s.armor += v * 0.12;
    else if (x.rel === "friend") s.drinks += v * 0.18;
    else s.luck += v * 4;
    for (const id of [x.a, x.b]) { const g = face.get(id)?.gift ?? "luck"; if (g === "luck") s.luck += v * 1.5; else s[g] += v / 4; }
  }
  const bw = WORTH[beast.grade];
  more(beast, bw * 1.2); s.armor += (beast.armor ?? 0) * bw * 0.16; s.drinks += (beast.drinks ?? 0) * bw * 0.4;
  const d = known(pic);
  if (d) { more(d, Math.max(5, (pic.who.reduce((n, id) => n + w(id), 0) + bw) * 0.8)); s.armor += d.armor ?? 0; s.drinks += d.drinks ?? 0; s.luck += d.luck ?? 0; if (d.home) s.home = true; }
  s.attack = Math.round(s.attack); s.dodge = Math.round(s.dodge); s.parry = Math.round(s.parry); s.luck = Math.round(s.luck); s.drinks = Math.round(s.drinks); s.armor = Math.round(s.armor * sizeOf(exp));
  return s;
}
const NOTHING: Sum = { attack: 0, dodge: 0, parry: 0, armor: 0, drinks: 0, luck: 0, against: {}, shuns: [] };
/** What the picture one carries does (game.ts `fighter`). */
export const galleryGives = (m: Martial): Sum => (m.picture ? ofTheWay(pictureGives(m.picture, m.exp), m) : NOTHING);
/** The way he goes who carries it (owner 2026-12-26: 「收集……要對不同道都有好處，但對邪道一定有 trade off」), and how far along it he is, 1 to 3. The two ways are the 正邪 of data/virtue.ts, neither the bad one: the straight way
 *  steadies, the crooked one takes more than it is given and pays for it, and who keeps between them is quick and lucky. */
export type Way = "zheng" | "zhong" | "xie";
export function wayOf(m: Martial): { way: Way; deep: number } {
  const v = m.virtue ?? 0, deep = Math.abs(v) >= 500 ? 3 : Math.abs(v) >= 150 ? 2 : 1;
  return { way: v >= 30 ? "zheng" : v < -30 ? "xie" : "zhong", deep: Math.abs(v) >= 30 ? deep : 1 };
}
export function ofTheWay(s: Sum, m: Martial): Sum {
  const { way, deep: d } = wayOf(m), o: Sum = { ...s, against: { ...s.against }, shuns: [...s.shuns] };
  if (way === "zheng") { o.parry = Math.round(s.parry * (1 + 0.1 * d)) + 1 + d; o.armor = Math.round(s.armor * (1 + 0.1 * d)); o.drinks += d; }
  else if (way === "zhong") { o.dodge = Math.round(s.dodge * 1.1) + 3; o.luck = Math.round(s.luck * 1.2) + 10; }
  else { o.attack = Math.round(s.attack * (1 + 0.2 * d)) + 2 * d; o.drinks += 2 * d; o.parry -= 3 * d + Math.round(s.attack * 0.15); o.armor = Math.round(s.armor * (1 - 0.2 * d)); o.luck -= 10 * d; } // never without its price
  if (m.cultivator) for (const t of ["妖怪", "鬼"]) o.against[t] = (o.against[t] ?? 0) + 6;
  return o;
}
/** What his way does with a picture, in words. */
export function wayText(m: Martial): string {
  const { way } = wayOf(m);
  return (way === "zheng" ? tr("你走的是正道：圖中人替你守著，招架、護甲、回氣更好。") : way === "xie" ? tr("你走的是邪道：你逼圖中人替你殺，攻擊和吸氣更強；可是他們不肯護你，招架、護甲變差，小像也不愛來找你。走得越深，得的越多，欠的也越多。") : tr("你不正不邪：圖中人當你是朋友，閃避更好，小像和獸紋也來得多。"))
    + (m.cultivator ? tr("修仙的人帶著圖，妖怪和鬼會多怕幾分。") : "");
}
export const bringsHome = (m: Martial): boolean => !!galleryGives(m).home;

// ---------- finding ----------
/** The rarest grade that turns up at this strength: the famous do not come to a beginner. */
const bestAt = (exp: number): number => (exp < 3000 ? 4 : exp < 15_000 ? 3 : exp < 60_000 ? 2 : 1);
const idsOf = (kind: Kind, grade: number): string[] => (kind === "beast" ? BEASTS.filter((b) => b.grade === grade).map((b) => b.id) : [...face].filter(([, f]) => f.grade === grade).map(([id]) => id)).filter((id) => C.items.has((kind === "beast" ? markPre : facePre) + id));
export const seenOf = (p: Player): Set<string> => new Set([...(p.martial?.seen ?? []), ...Object.keys(p.inventory).filter((id) => p.inventory[id] > 0 && C.items.get(id)?.piece)]);
/** Every twenty-five one has had make the next a little easier to come by. */
export const luckOf = (p: Player): number => galleryGives(p.martial!).luck + 5 * Math.floor((p.martial!.seen?.length ?? 0) / 25);
/** How often it is one of those the deed had to do with, by his grade. */
const OWN = [0, 0.16, 0.3, 0.45, 0.6, 0.7];
export function drawPiece(g: Game, exp: number, kind: Kind, near: string[] = [], finer = false): string | undefined {
  const top = Math.max(1, bestAt(exp) - (finer ? 1 : 0));
  // one of those the deed had to do with, more often than not
  const own = kind === "man" ? near.filter((id) => (face.get(id)?.grade ?? 0) >= top && C.items.has(facePre + id)) : [];
  if (own.length) { const id = own[Math.floor(g.rand() * own.length)]; if (g.rand() < OWN[face.get(id)!.grade]) return facePre + id; }
  let total = 0;
  for (let k = top; k <= 5; k++) total += OFTEN[k];
  let r = g.rand() * total, grade = 5;
  for (let k = top; k <= 5; k++) if ((r -= OFTEN[k]) < 0) { grade = k; break; }
  const all = idsOf(kind, grade);
  return all.length ? (kind === "beast" ? markPre : facePre) + all[Math.floor(g.rand() * all.length)] : undefined;
}
export function hand(p: Player, id: string): void {
  p.inventory[id] = (p.inventory[id] ?? 0) + 1;
  const m = p.martial!;
  if (!m.seen?.includes(id)) (m.seen ??= []).push(id);
}
/** With this chance something turns up: `near` are those the deed had to do with. Tells of it, and gives the piece's id. */
export function findPiece(g: Game, p: Player, chance: number, opts: { near?: string[]; kind?: Kind; finer?: boolean } = {}): string | undefined {
  const m = p.martial;
  if (!m || g.rand() >= chance * (1 + luckOf(p) / 100)) return undefined;
  const kind = opts.kind ?? (g.rand() < 0.22 ? "beast" : "man"), id = drawPiece(g, m.exp, kind, opts.near, opts.finer);
  if (!id) return undefined;
  const first = !m.seen?.includes(id), it = C.items.get(id)!;
  hand(p, id);
  g.emit({ to: p.id, text: kind === "beast" ? tr("你在地上看見一個印子，拓了下來：{0}（{1}）。", it.name, gradeName(it.piece!)) + (first ? tr("（頭一次見到）") : "") : tr("風裡飄來一張紙，畫著一個人：{0}（{1}）。", it.name, gradeName(it.piece!)) + (first ? tr("（頭一次見到）") : "") });
  return id;
}
export function gradeName(k: number): string { switch (k) { case 1: return tr("絕品"); case 2: return tr("珍品"); case 3: return tr("上品"); case 4: return tr("中品"); default: return tr("常品"); } }

/** Those an errand has to do with: who gives it, who is named in it, and with an ending, who is named in that. */
const casts = new Map<string, string[]>();
export function castOf(q: QuestDef): string[] {
  let l = casts.get(q.id);
  if (!l) {
    const bare = JSON.stringify([q.name, q.intro, q.done, q.goal, q.endings]), ids = new Set<string>([q.giver, ...C.sagas.list().flatMap((b) => b.chapters.filter((c) => c.quests?.includes(q.id)).flatMap((c) => c.people ?? []))]);
    for (const id of face.keys()) { const n = C.npcs.get(id)?.name; if (n && [...n].length > 1 && bare.includes(n)) ids.add(id); }
    casts.set(q.id, l = [...ids].filter((id) => face.has(id)));
  }
  return l;
}
export const nearQuest = (q: QuestDef): string[] => { const own = castOf(q); return own.length > 1 ? own : [...new Set([...own, ...allOf(q.giver).map((x) => x.who.id)])]; };
/** Everyone of the roll is at home in two endings of tales: those are the ones to go through again for him. The famous are in tales for the strong. Each picks his own by a number made of
 *  both names, so that a new tale moves only the few who like it better. */
const NEEDS = [0, 9000, 4000, 1200, 0, 0];
let homes: Map<string, string[]> | undefined;
function homesOf(id: string): string[] {
  if (!homes) {
    const all = C.quests.filter(isTale).flatMap((q) => endsOf(q).map((e) => ({ key: `${q.id}/${e}`, exp: q.minExp ?? 0, near: nearQuest(q) })));
    const pick = (who: string, of: typeof all): string[] => of.map((x) => ({ k: x.key, r: seedFromText(`${who}@${x.key}`) })).sort((a, b) => b.r - a.r).map((x) => x.k);
    // the first home in a tale he has to do with, if there is one; the other anywhere
    homes = new Map([...face].map(([who, f]) => { const own = pick(who, all.filter((x) => x.near.includes(who)))[0], any = pick(who, all.filter((x) => x.exp >= NEEDS[f.grade] && x.key !== own)); return [who, own ? [own, any[0]] : any.slice(0, 2)]; }));
  }
  return homes.get(id) ?? [];
}
export const folkOf = (q: QuestDef, ending: string): string[] => [...face.keys()].filter((id) => homesOf(id).includes(`${q.id}/${ending}`));
/** One killed or beaten: himself, and those bound to him. */
export const nearMan = (id: string): string[] => [id, id, ...allOf(id).slice(0, 12).map((x) => x.who.id)];

// ---------- 重走舊事 ----------
const isTale = (q: QuestDef): boolean => "tale" in q.goal && !q.repeat;
const today = (g: Game): number => clockAt(g.time).day;
export const endsOf = (q: QuestDef): string[] => ["", ...Object.keys(q.endings ?? {})].filter((e) => "tale" in q.goal && q.goal.tale.stages.some((s) => s.late === "=" + e || s.choices.some((c) => c.to === "=" + e)));
/** The done tales this one could tell over again, and how many of their endings one has seen. */
export function oldTales(g: Game, p: Player, giver: string): { q: QuestDef; seen: number; all: number; ready: boolean }[] {
  const m = p.martial, done = m?.quests?.done ?? {};
  return C.quests.filter((q) => q.giver === giver && isTale(q) && !!done[q.id] && !actives(m?.quests).some((x) => x.id === q.id))
    .map((q) => { const all = endsOf(q); return { q, seen: all.filter((e) => endSeen(m!, q.id, e)).length, all: all.length, ready: m!.redo?.[q.id] !== today(g) }; });
}
const endSeen = (m: Martial, q: string, e: string): boolean => !!m.endings?.includes(`${q}/${e}`) || (m.quests?.ends?.[q] ?? "") === e;
/** A tale is told to its end (again or for the first time): its people, and more for an ending one had not seen. Called before the ending is noted. */
export function taleOver(g: Game, p: Player, q: QuestDef, ending: string, again: boolean): string[] {
  const m = p.martial!, fresh = again ? !endSeen(m, q.id, ending) : true, own = folkOf(q, ending), near = own.length ? [...new Set([...own, ...castOf(q)])] : nearQuest(q), key = `${q.id}/${ending}`;
  if (!m.endings?.includes(key)) (m.endings ??= []).push(key);
  if (again && m.quests?.ends?.[q.id] === undefined) { const first = `${q.id}/`; if (ending !== "" && !m.endings.includes(first) && endsOf(q).includes("")) m.endings.push(first); }
  const got = [findPiece(g, p, 1, { near, finer: fresh && again }), ...(fresh && again ? [findPiece(g, p, 1, { near }), findPiece(g, p, 1, { kind: "beast" })] : [])];
  return got.filter((x): x is string => !!x);
}

// ---------- the doing ----------
export type PictureAction = { type: "picture"; player: string; op: "make" | "grind" | "again"; id?: string; text?: string; how?: string; n?: number };
const LOSES = 3;
/** Pieces of this grade one may trade in: the ones one has most of first. */
export const spare = (p: Player, kind: Kind, grade: number): string[] => Object.entries(p.inventory).filter(([id, n]) => n > 0 && C.items.get(id)?.piece === grade && id.startsWith(kind === "beast" ? markPre : facePre)).sort((a, b) => b[1] - a[1]).flatMap(([id, n]) => Array<string>(n).fill(id));
export function galleryRules(g: Game, p: Player, a: Action): Result | undefined {
  if (a.type !== "picture") return undefined;
  const m = p.martial;
  if (!m) return { ok: false, message: tr("做不到。") };
  const use = (id: string): void => { if (!m.seen?.includes(id)) (m.seen ??= []).push(id); if ((p.inventory[id] -= 1) <= 0) delete p.inventory[id]; };
  if (a.op === "again") {
    const q = C.quests.get(a.id ?? ""), old = q && g.npcsAt(p.x, p.y).some((n) => n.def.id === q.giver) ? oldTales(g, p, q.giver).find((x) => x.q.id === q.id) : undefined;
    if (!q || !old) return { ok: false, message: tr("這件舊事，要找當初託你的人，才走得回去。") };
    if (!old.ready) return { ok: false, message: tr("這件舊事今天已經走過一遍了。明天再來。") };
    if (actives(m.quests).length >= QUEST_MAX) return { ok: false, message: tr("你手上已經有 {0} 件任務了，先做完或放棄（giveup）幾件吧。", QUEST_MAX) };
    (m.redo ??= {})[q.id] = today(g);
    addActive(m.quests!, { id: q.id, progress: 0, again: true, ...("tale" in q.goal && q.goal.tale.stages[0].within ? { since: g.time } : {}) });
    if (q.gives && C.items.has(q.gives.id)) p.inventory[q.gives.id] = (p.inventory[q.gives.id] ?? 0) + q.gives.count;
    return { ok: true, message: tr("你和{0}說起那件舊事。說著說著，又回到了那一天。\n（重走「{1}」：不再有經驗和賞錢，辦成了會得到故事裡的人的小像。換一個結局，得到的更多。）", C.npcs.get(q.giver)!.name, q.name) };
  }
  if (m.fight) return { ok: false, message: tr("先顧眼前這一架吧！") };
  if (a.op === "grind") {
    const kind: Kind = a.how === "beast" ? "beast" : "man", k = a.n ?? 0, have = k >= 2 && k <= 5 ? spare(p, kind, k) : [];
    if (have.length < LOSES) return { ok: false, message: tr("要同一品的三張，才換得到高一品的一張。") };
    const pool = idsOf(kind, k - 1);
    have.slice(0, LOSES).forEach(use);
    const id = (kind === "beast" ? markPre : facePre) + pool[Math.floor(g.rand() * pool.length)], it = C.items.get(id)!;
    hand(p, id);
    return { ok: true, message: tr("你把三張疊在一起，對著燈看，看出了另外一張：{0}（{1}）。", it.name, gradeName(it.piece!)) };
  }
  const pic: Picture = { beast: a.id ?? "", who: (a.text ?? "").split(",").filter(Boolean).slice(0, 4) };
  const parts = [markPre + pic.beast, ...pic.who.map((w) => facePre + w)];
  if (!beastOf(pic.beast) || pic.who.length < 2 || pic.who.length > 3 || new Set(pic.who).size !== pic.who.length) return { ok: false, message: tr("一幅圖要一道獸紋，兩個或三個人。") };
  if (parts.some((id) => !Object.prototype.hasOwnProperty.call(p.inventory, id) || !(p.inventory[id] > 0))) return { ok: false, message: tr("你手上沒有這幾張。") };
  if (!sound(pic)) return { ok: false, message: pic.who.length === 2 ? tr("你把兩個人擺在一起，他們互不相識，各看各的。（不成圖，東西沒有少）") : tr("有一個人站在旁邊，跟誰都不相干。（不成圖，東西沒有少）") };
  parts.forEach(use);
  m.picture = pic;
  const d = known(pic), note = (x: string): boolean => { if (m.lore?.includes(x)) return false; (m.lore ??= []).push(x); return true; };
  const pleased = bondsIn(pic.who).some((x) => x.rel === beastOf(pic.beast)!.likes), lines = [tr("你把他們畫在一起，蓋上{0}。", C.items.get(parts[0])!.name)];
  if (pleased) { lines.push(tr("{0}的印子亮了一下：牠喜歡這幾個人。", tr(beastOf(pic.beast)!.name))); note("like/" + pic.beast); }
  if (d) lines.push(note("pic/" + d.id) ? tr("紙上的人動了動，像是認得這一刻。這幅圖有名字，叫《{0}》！", tr(d.id)) : tr("是《{0}》。", tr(d.id)));
  lines.push(tr("這幅圖帶在身上：{0}。", givesText(ofTheWay(pictureGives(pic, m.exp), m))));
  lines.push(wayText(m));
  return { ok: true, message: lines.join("\n") };
}
/** What it gives, in words. */
export function givesText(s: Sum): string {
  const pc = (n: number): string => `${n > 0 ? "+" : ""}${n}%`;
  return [s.attack ? tr("攻擊 {0}", pc(s.attack)) : "", s.dodge ? tr("閃避 {0}", pc(s.dodge)) : "", s.parry ? tr("招架 {0}", pc(s.parry)) : "", s.armor ? tr("護甲 +{0}", s.armor) : "",
    ...Object.entries(s.against).map(([t, v]) => tr("對{0}傷害 {1}", tr(t), pc(v))), s.drinks ? tr("傷人時回氣 {0}%", s.drinks) : "",
    s.leaves ? tr("{0}% 令人{1}", Math.round(s.leaves.chance * 100), C.conditions.get(s.leaves.id)?.name ?? s.leaves.id) : "", s.shuns.length ? tr("不怕{0}", s.shuns.map((c) => C.conditions.get(c)?.name ?? c).join(tr("、"))) : "",
    s.home ? tr("夜路上倒下也全部帶回") : "", s.luck > 0 ? tr("小像和獸紋多 {0}%", s.luck) : s.luck < 0 ? tr("小像和獸紋少 {0}%", -s.luck) : ""].filter(Boolean).join(tr("、")) || tr("沒有什麼特別");
}
/** The ties among those in a picture (or about to be), in words. */
export const tiesText = (who: string[]): string => bondsIn(who).map((x) => tr("{0}與{1}：{2}", C.npcs.get(x.a)!.name, C.npcs.get(x.b)!.name, x.war ? tr("各為其主") : asWord(x.as))).join("\n");
export const pictureName = (pic: Picture): string => { const d = known(pic); return d ? tr("《{0}》", tr(d.id)) : pic.who.map((w) => C.npcs.get(w)?.name ?? w).join(tr("、")); };
/** The word for a bond, as a beast likes it. */
export const likesText = (b: BeastDef): string => { switch (b.likes) { case "master": return tr("師徒"); case "lord": return tr("主公與部下"); default: return asWord(b.likes); } };
/** What came with a character from elsewhere: only what there is (journal.ts). */
export function soundGallery(m: Martial): void {
  const list = (l: unknown): string[] | undefined => (Array.isArray(l) ? [...new Set(l.filter((x): x is string => typeof x === "string"))].slice(0, 2000) : undefined);
  if (m.picture && !(typeof m.picture === "object" && typeof m.picture.beast === "string" && Array.isArray(m.picture.who) && sound(m.picture))) delete m.picture;
  if (m.seen) m.seen = list(m.seen)?.filter((id) => !!C.items.get(id)?.piece) ?? [];
  if (m.lore) m.lore = list(m.lore) ?? [];
  if (m.endings) m.endings = list(m.endings) ?? [];
  if (m.redo && typeof m.redo !== "object") delete m.redo;
}
/** Problems in the data. */
/** Everything one may have a likeness of, and every beast, by grade. */
export const everyPiece = (kind: Kind, grade: number): string[] => idsOf(kind, grade).map((id) => (kind === "beast" ? markPre : facePre) + id);
/** The done tales in which this one may be met again. */
export const talesOf = (p: Player, id: string): QuestDef[] => C.quests.filter((q) => isTale(q) && !!p.martial?.quests?.done[q.id] && homesOf(id).some((k) => k.startsWith(q.id + "/")));
export const pictureKnown = known;
export function checkGallery(): string[] {
  const bad: string[] = [];
  for (const id of face.keys()) if (!C.npcs.has(id)) bad.push(`gallery: no ${id}`);
  for (const d of PICTURES) { if (!beastOf(d.beast)) bad.push(`picture ${d.id}: ${d.beast}`); for (const w of d.who) if (!face.has(w)) bad.push(`picture ${d.id}: ${w}`); if (!!d.hint !== !!d.sign) bad.push(`picture ${d.id}: half a hint`); }
  return bad;
}
