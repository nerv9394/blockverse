// 品階 (owner 2026-12-27: 「物品、人物不同等級，可以按運天品階上色？」): the nine grades of the owner's own novel 《運天月影》, one scale for arms, beasts, herbs and arts alike:
// 灰 白 黃 藍 綠 紫 橙 紅 黑, the last three rare. Only the names and the order are used here, nothing of it is explained.
import type { ItemDef } from "../content.js";
import type { NpcDef } from "../npcs.js";

export const PINS = ["灰品", "白品", "黃品", "藍品", "綠品", "紫品", "橙品", "紅品", "黑品"] as const;
const step = (v: number, at: readonly number[]): number => { let n = 0; for (const x of at) if (v >= x) n++; return n; };
/** By 經驗: people, beasts, and the players themselves. */
export const PIN_EXP = [300, 3_000, 15_000, 60_000, 200_000, 600_000, 2_000_000, 8_000_000] as const;
export const pinOfExp = (exp: number): number => step(exp, PIN_EXP);
export const pinOfNpc = (n: NpcDef): number => pinOfExp(n.exp ?? 0);
const DAMAGE = [16, 24, 32, 40, 48, 56, 66, 9999] as const, ARMOR = [2, 4, 7, 11, 16, 22, 30, 9999] as const, PRICE = [40, 200, 900, 3_000, 10_000, 40_000, 200_000, 9e9] as const;
/** Things that stand above all others of their kind. */
const TOP = new Set(["誅仙劍", "番天印", "如意金箍棒", "生死簿"]), TOP_IDS = new Set(["zhuxianjian", "fantianyin"]); // (by id as well: names are put into the reader's language)
export function pinOfItem(it: ItemDef): number {
  if (it.hide !== undefined) return it.hide; if (TOP_IDS.has(it.base ?? it.id) || [...TOP].some((x) => it.name.endsWith(x))) return 8; if (it.piece) return Math.max(1, 8 - it.piece); // (a likeness of the first rank is 紅)
  const base = it.weapon ? step(it.weapon.damage, DAMAGE) : it.armor ? step(it.armor * (it.slot ? 2 : 1), ARMOR) : step(it.price ?? 0, PRICE);
  return Math.min(7, it.story ? Math.max(it.weapon || it.armor ? base + 1 : base, 3) : base);
}
/** 皮: every beast has one, as good as the beast (owner 2026-12-27: 「改作皮，任何動物都有，但有不同等級」). */
export const HIDES: ItemDef[] = [
  { id: "goupi", name: "粗皮", price: 15, desc: "野狗、狌狌一類小獸的皮，毛不齊，味道也重，縫個袋子還行。" }, { id: "jingpi", name: "淨皮", price: 32, desc: "刮乾淨了又輕又韌的皮。鹿蜀、舉父身上的，多半是這一等。" },
  { id: "houpi", name: "厚皮", price: 75, desc: "一張就壓手。刀子要磨過才割得動。" }, { id: "jianpi", name: "堅皮", price: 170, desc: "敲起來有聲音的皮。雪狼、大蟲那一等的獸才有。" },
  { id: "lingpi", name: "靈皮", price: 400, desc: "夜裡摸著是暖的。獵戶說，這種獸看人的眼神不一樣。" }, { id: "yipi", name: "異皮", price: 900, desc: "《山海經》裡吃人的那幾種身上才有。攤在地上，螞蟻會繞路走。" },
].map((x, i) => ({ ...x, places: null, raw: true, hide: i }));
export const hideOf = (n: NpcDef): string => HIDES[Math.min(HIDES.length - 1, pinOfNpc(n))]!.id;
/** Every beast leaves a hide, and how good it is hangs on luck (owner 2026-12-27: 「都會跌，但品級按機率」): most often its own grade, now and then a poorer one, and once in a long while one or two above. In percent, from two below to two above. */
export const HIDE_LUCK = [10, 26, 53, 9, 2] as const;
export function hideLeft(id: string, roll: number): string {
  const own = HIDES.findIndex((h) => h.id === id); if (own < 0) return id; let at = roll * 100, i = 0; while (i < 4 && at >= HIDE_LUCK[i]!) at -= HIDE_LUCK[i++]!; return HIDES[Math.max(0, Math.min(HIDES.length - 1, own + i - 2))]!.id;
}
/** Each beast that is killed leaves its hide. */
export const withHides = (folk: NpcDef[]): NpcDef[] => folk.map((n) => !n.beast || n.mateOf || n.tale || n.drops?.some((d) => HIDES.some((h) => h.id === d.item)) ? n : { ...n, drops: [...(n.drops ?? []), { item: hideOf(n), chance: 1 }] });
