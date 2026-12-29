// 特別場境, the third (owner 2026-12-29: 「呢d係特別場境再加」, 「ok 繼續」): 流沙河 (《西遊記》 第二十二回: 「鵝毛飄不起，蘆花定底沉」). Nothing floats on this water; only the sand goes, in patches, now one way and now the other.
// One crosses from patch to patch, and must not stop: they sink. By night, with the warm skull, the other eight come up and make a raft, as in the book. Rules: rules/drift.ts. Shown through `tr`.
import type { PlaceDef } from "../places.js";

/** A row of the river: patches `len` long with `gap` of water between, going `dir` (1 east, -1 west) one square in every `every` heartbeats. */
export interface DriftRow { dir: 1 | -1; every: number; len: number; gap: number }
export interface DriftRiver {
  id: string;
  /** Its stretches (rooms, blocks `w` wide), each with its rows from the top, and the room whoever sinks there is pulled out to. */
  parts: { room: string; w: number; rows: DriftRow[]; out: string }[];
  /** Both banks: stepping from the water onto the one one did not start from is a crossing. */
  near: string; far: string;
  /** Heartbeats a patch bears one: at `soft` it is felt, at `sinks` it is over. */
  soft: number; sinks: number;
}
export const DRIFTS: DriftRiver[] = [{
  id: "liusha", near: "lsx_an", far: "lsx_bian", soft: 3, sinks: 6,
  parts: [
    { room: "lsx_b", w: 11, out: "lsx_liang", rows: [{ dir: 1, every: 2, len: 3, gap: 3 }, { dir: -1, every: 1, len: 3, gap: 2 }, { dir: 1, every: 2, len: 2, gap: 2 }] },
    { room: "lsx_a", w: 11, out: "lsx_an", rows: [{ dir: -1, every: 2, len: 3, gap: 2 }, { dir: 1, every: 2, len: 3, gap: 3 }, { dir: -1, every: 2, len: 3, gap: 2 }] },
  ],
}];

export const DRIFT_PLACES: PlaceDef[] = [{
  id: "liusha-hexin", name: "流沙河心", kind: "scene", since: 61, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 4 },
  rows: [
    "^^^^^^^^^^^^^^^",
    "^^^^^jjjjjQ^^^^",
    "^^fffffffffff^^",
    "^^bbbbbbbbbbb^^",
    "^^bbbbbbbbbbb^^",
    "^^bbbbbbbbbbb^^",
    "^^^^^iiiii^^^^^",
    "^^aaaaaaaaaaa^^",
    "^^aaaaaaaaaaa^^",
    "^^aaaaaaaaaaa^^",
    "^^nnnnnnnnnnn^^",
    "^^^^^^^I^^^^^^^",
    "^^^^^^^O^^^^^^^",
  ],
  legend: {
    "^": { tile: "stone", room: "lsx_shi" }, a: { tile: "ruoshui", room: "lsx_a" }, b: { tile: "ruoshui", room: "lsx_b" }, n: { tile: "sand", room: "lsx_an" }, i: { tile: "road", room: "lsx_liang" },
    f: { tile: "sand", room: "lsx_bian" }, j: { tile: "sand", room: "lsx_jian" }, Q: { tile: "gate", room: "lsx_yuan", to: "lsh2_path" }, I: { tile: "sand", room: "lsx_in" }, O: { tile: "gate", room: "lsx_out", to: "lsh2_dukou" },
  },
  rooms: {
    lsx_shi: { name: "河邊亂石", desc: "石頭給沙磨得沒有稜角。" },
    lsx_a: { name: "流沙河", desc: "腳下是沙，沙底下是水，水底下看不見。" },
    lsx_b: { name: "流沙河", desc: "這邊的沙走得快。沒有浪，也沒有聲音。" },
    lsx_an: { name: "東岸", desc: "一片葉子掉在水面上，連轉都沒有轉，就沉下去了。河上只有沙在走，一片往東，一片往西。" },
    lsx_liang: { name: "河心石梁", desc: "河中間露出來的一條石頭，不會動。站在這裡，才想起來要喘氣。" },
    lsx_bian: { name: "西岸", desc: "岸上什麼也沒有。回頭看，看不見來的那一邊。" },
    lsx_jian: { name: "劍孔沙地", desc: "沙地上全是孔，又細又深，密密麻麻，都是劍刺出來的。" },
    lsx_yuan: { name: "河源", desc: "河從沙裡鑽出來的地方，一步就跨過去了。可是從對面看，沙都長得一樣，誰也找不到這裡。" },
    lsx_in: { name: "下水的地方", desc: "一根木樁，繫著一張很舊的網，今天是濕的。" },
    lsx_out: { name: "回河岸", desc: "外頭是流沙河岸。" },
  },
}];
