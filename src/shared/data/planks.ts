// 特別場境, the second (owner 2026-12-29: 「呢d係特別場境再加」): 斜谷棧道, a road of planks along the cliff. 張良 burnt it (《史記》), 魏延 burnt it (《三國演義》 第一百五回), and somebody always mended it.
// Every plank has a mark one can read before stepping on it. The rule behind the marks is never told, only hinted at by the old mender. Rules: rules/planks.ts. Shown through `tr`.
import type { PlaceDef } from "../places.js";

export interface PlankRoad {
  id: string;
  /** The stretches of planks (rooms; each a block `w` by `h`, walked from its lowest row to its highest). */
  parts: { room: string; w: number; h: number }[];
  /** Where one lands: so many columns west of the stretch. */
  drop: number;
  /** The near end, where one starts. */
  near: string;
  /** The far side: whoever steps onto it from the planks has crossed. */
  far: string;
}
export const PLANK_ROADS: PlankRoad[] = [{ id: "xiegu", parts: [{ room: "xzd_a", w: 5, h: 5 }, { room: "xzd_b", w: 5, h: 5 }], drop: 2, near: "xzd_tou", far: "xzd_men" }];
/** On planks that hold: people have walked there. */
export const HOLDS = ["板面給腳底磨得發亮。", "中間凹下去一塊，凹得剛好放一隻腳。", "裂了一道縫，縫的兩邊都是乾了的泥腳印。", "又黑又舊，邊上給扁擔磨出一道槽。", "釘子歪歪的，板上有騾子的蹄印，很深。"];
/** On planks that do not: however good they look, nobody has. */
export const BREAKS = ["新換的板，白白淨淨的，一點髒也沒有。", "刷過桐油，亮得照得見人。", "長了一層青苔，綠得很勻。", "落葉一片疊著一片，疊得好好的。", "厚厚的一塊，看來很結實，邊上結了一張蜘蛛網。"];

export const PLANK_PLACES: PlaceDef[] = [{
  id: "xiegu-zhandao", name: "斜谷棧道", kind: "scene", since: 60, inside: true,
  origin: { x: 0, y: 0 }, spawn: { x: 0, y: 6 },
  rows: [
    "^^^^^^^^^^^^^",
    "^^^^^GGG^^^^^",
    "~~r^eeeeeQ^^^",
    "~~r^bbbbb^^^^",
    "~~r^bbbbb^^^^",
    "~~r^bbbbb^^^^",
    "~~r^bbbbb^^^^",
    "~~r^bbbbb^^^^",
    "~~r^..k..^^^^",
    "~~r^aaaaa^^^^",
    "~~r^aaaaa^^^^",
    "~~r^aaaaa^^^^",
    "~~r^aaaaa^^^^",
    "~~r^aaaaa^^^^",
    "~~rcsssss^^^^",
    "^^^^^^I^^^^^^",
    "^^^^^^O^^^^^^",
  ],
  legend: {
    "^": { tile: "stone", room: "xzd_bi" }, "~": { tile: "water", room: "xzd_shui" }, r: { tile: "sand", room: "xzd_di" }, c: { tile: "lane", room: "xzd_pa" },
    s: { tile: "road", room: "xzd_tou" }, a: { tile: "pier", room: "xzd_a" }, b: { tile: "pier", room: "xzd_b" }, ".": { tile: "road", room: "xzd_yao" }, k: { tile: "road", room: "xzd_kan" },
    e: { tile: "road", room: "xzd_men" }, G: { tile: "hut", room: "xzd_ge" }, Q: { tile: "gate", room: "xzd_xia", to: "xgu_path" }, I: { tile: "road", room: "xzd_in" }, O: { tile: "gate", room: "xzd_out", to: "xgu_ground" },
  },
  rooms: {
    xzd_bi: { name: "絕壁", desc: "石壁上一排一排的方孔，都是從前的棧道留下的。" },
    xzd_shui: { name: "褒水", desc: "水從石頭中間擠過去，聲音很大。" },
    xzd_di: { name: "棧道底下", desc: "水邊的一條沙灘，散著斷了的木板，有的已經長了草。抬頭看，棧道只剩一條線。" },
    xzd_pa: { name: "爬上去的小路", desc: "掉下來的人踩出來的，踩得很寬。" },
    xzd_tou: { name: "棧道口", desc: "一堆刨花，一桶釘子。前面的路，是一塊一塊的木板，釘在半空中。" },
    xzd_a: { name: "棧道", desc: "木板在腳底下輕輕地響，縫裡看得見水。" },
    xzd_b: { name: "棧道", desc: "風從底下吹上來，褲腳都鼓起來了。" },
    xzd_yao: { name: "半山腰", desc: "石壁凹進去一塊，剛好讓兩個挑擔的人錯身。" },
    xzd_kan: { name: "石龕", desc: "石壁上鑿了一個小龕，沒有神像，放著一包一包的鹽。" },
    xzd_men: { name: "棧道盡頭", desc: "腳踩到了石頭。回頭看，走過來的地方細得像一根頭髮。" },
    xzd_ge: { name: "棧閣", desc: "靠著山壁搭的一座小閣，屋後幾棵茶樹，長得比人高。" },
    xzd_xia: { name: "溜索", desc: "一根粗繩，斜斜地掛到谷口去。只下得去，上不來。" },
    xzd_in: { name: "棧道入口", desc: "再往前，就沒有土了。" },
    xzd_out: { name: "回谷口", desc: "外頭就是斜谷的谷口。" },
  },
}];
