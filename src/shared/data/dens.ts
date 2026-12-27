// 獸穴 (owner 2026-12-27: 「狗出現的地方太少？其他也是」): there was one of each beast in the whole land, and three dogs. Now the open country has its own beasts, by region, and near the first town by how far one has walked.
// The one named beast of 《山海經》 keeps its place; these are the common ones. Rules: rules/dens.ts.
import type { NpcDef } from "../npcs.js";

/** One kind in a region: how common, how many together at most, and (from the first town) how far off it begins. */
export interface DenKind { id: string; w: number; pack?: number; from?: number }
export const DENS: Record<string, DenKind[]> = {
  zhongyuan: [{ id: "yegou", w: 7, pack: 3, from: 7 }, { id: "xingxing", w: 3, pack: 2, from: 12 }, { id: "lili-shou", w: 2, from: 14 }, { id: "qiuyu", w: 2, from: 18 }, { id: "changyou", w: 2, from: 26 }, { id: "lushu", w: 3, pack: 2, from: 30 }, { id: "jufu", w: 2, from: 38 }, { id: "boyi", w: 1, from: 55 }],
  hebei: [{ id: "yegou", w: 5, pack: 3 }, { id: "lushu", w: 4, pack: 3 }, { id: "jufu", w: 2 }, { id: "tulou", w: 2 }, { id: "xiqu", w: 1 }],
  qilu: [{ id: "yegou", w: 5, pack: 3 }, { id: "xingxing", w: 2, pack: 2 }, { id: "qiuyu", w: 2 }, { id: "lushu", w: 2, pack: 2 }, { id: "boyi", w: 1 }],
  guanzhong: [{ id: "yegou", w: 4, pack: 3 }, { id: "lili-shou", w: 2 }, { id: "tulou", w: 3 }, { id: "lushu", w: 2, pack: 2 }, { id: "xiqu", w: 2 }],
  bashu: [{ id: "sanxiayuan", w: 4, pack: 2 }, { id: "xingxing", w: 3, pack: 2 }, { id: "yegou", w: 3, pack: 2 }, { id: "mo", w: 2 }],
  jingchu: [{ id: "yegou", w: 4, pack: 2 }, { id: "changyou", w: 3 }, { id: "xingxing", w: 2, pack: 2 }, { id: "lushu", w: 2, pack: 2 }, { id: "si", w: 1 }],
  jiangnan: [{ id: "yegou", w: 5, pack: 2 }, { id: "changyou", w: 3 }, { id: "qiuyu", w: 2 }, { id: "xingxing", w: 2, pack: 2 }, { id: "tuo", w: 1 }],
  beidi: [{ id: "xuelang", w: 5, pack: 3 }, { id: "yegou", w: 1, pack: 2 }, { id: "pi", w: 2 }, { id: "bo", w: 1, pack: 2 }],
  xiyu: [{ id: "yeluotuo", w: 5, pack: 3 }, { id: "huangshalang", w: 4, pack: 3 }, { id: "yegou", w: 1, pack: 2 }],
  haibin: [{ id: "yegou", w: 4, pack: 2 }, { id: "daimao", w: 3 }, { id: "xingxing", w: 2, pack: 2 }],
};
/** How many of a kind can be about at once in one world: they are only there where somebody is near. */
export const DEN_BODIES = 9, DEN_FEW = 5;
/** What the common ones teach, against the one of the book: there are many of them. */
const DEN_EXP = 0.4;
export const denBodies = (folk: NpcDef[]): NpcDef[] => [...new Set(Object.values(DENS).flat().map((k) => k.id))].flatMap((id) => {
  const { chat, aggressive: _, ...n } = folk.find((x) => x.id === id)!; void _;
  return Array.from({ length: Object.values(DENS).flat().some((k) => k.id === id && (k.pack ?? 1) > 1) ? DEN_BODIES : DEN_FEW }, (_x, i): NpcDef => ({ ...n, id: `den-${id}-${i + 1}`, countsAs: id, den: id, home: { room: "wuguan" }, wander: { chance: 0.1, radius: 2 }, ...(chat ? { chat: chat.slice(0, 1) } : {}),
    ...(n.reward?.exp ? { reward: { ...n.reward, exp: Math.max(10, Math.round(n.reward.exp * DEN_EXP)) } } : {}) }));
});
