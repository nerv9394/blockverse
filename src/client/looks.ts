// How each one in a fight is drawn (fighter.ts): a player by people, sex and master, somebody else by what he is.
import type { Look } from "./fighter.js";
import { whoOf, type Who } from "./sights.js";
import type { NpcDef } from "../shared/npcs.js";

const MINE = "#1d8a6c", HIS = "#c8371f";
/** Black ink, with a breath of green in mine and of red in his. */
const INK = { me: "#15302b", foe: "#46170f" };
/** The ten peoples: what one tells them by. */
const PEOPLES: Record<string, Look> = {
  human: { hue: "", sash: "" }, hill: { h: 1.02, w: 1.25, hue: "", sash: "", hair: "wild" }, sylvan: { w: 0.92, hue: "", sash: "", ears: "leaf" }, yumin: { w: 0.86, hue: "", sash: "", wings: true },
  jiaoren: { hue: "", sash: "", ears: "fin", tail: "fish", hair: "long" }, longbo: { h: 1.16, w: 1.2, hue: "", sash: "" }, junzi: { hue: "", sash: "", hair: "scholar", skirt: true }, qingqiu: { hue: "", sash: "", ears: "fox", tail: "fox" },
  jiuli: { w: 1.14, hue: "", sash: "", hair: "horns" }, busimin: { hue: "", sash: "", hair: "white" },
};
const KINDS: Partial<Record<Who, Look>> = {
  xia: { hue: "", sash: "" }, dao: { w: 1.12, hue: "", sash: "", hair: "wild", beard: true }, nv: { female: true, hue: "", sash: "", skirt: true }, fu: { female: true, hue: "", sash: "" }, mu: { female: true, hue: "", sash: "" }, seng: { hue: "", sash: "", hair: "bald", skirt: true },
  yi: { hue: "", sash: "", skirt: true, beard: true }, zhou: { hue: "", sash: "", hair: "straw" }, daoshi: { hue: "", sash: "", hair: "taoist", skirt: true, beard: true }, shusheng: { hue: "", sash: "", hair: "scholar", skirt: true }, lao: { hue: "", sash: "", hair: "white", beard: true, skirt: true }, tong: { h: 0.72, hue: "", sash: "", hair: "buns" },
  bing: { hue: "", sash: "", hair: "helm", mail: true }, jiang: { w: 1.1, hue: "", sash: "", hair: "plume", mail: true, cape: true }, guan: { hue: "", sash: "", hair: "scholar", skirt: true }, shang: { w: 1.1, hue: "", sash: "" }, gong: { w: 1.14, hue: "", sash: "", hair: "scarf" }, dian: { hue: "", sash: "", hair: "scarf" }, yue: { hue: "", sash: "", skirt: true },
  gai: { hue: "", sash: "", hair: "wild" }, zei: { hue: "", sash: "", hair: "scarf" }, nong: { hue: "", sash: "", hair: "straw" }, xian: { hue: "", sash: "", skirt: true, hair: "taoist" }, gui: { hue: "", sash: "", ghost: true, pale: true, hair: "long" }, ke: { w: 1.2, h: 1.06, hue: "", sash: "" },
  shou: { beast: "four", hue: "", sash: "" }, she: { beast: "snake", hue: "", sash: "" }, qin: { beast: "bird", hue: "", sash: "" }, yu: { beast: "snake", hue: "", sash: "" }, hl1: { hue: "", sash: "" }, hl2: { hue: "", sash: "" }, hl4: { hue: "", sash: "" },
};
const HELD: Record<string, string> = { archery: "bow" };
const held = (kind?: string): Pick<Look, "arms"> => (kind ? { arms: HELD[kind] ?? kind } : {});
/** A player: his people and sex; a monk's or a Taoist's pupil goes dressed like one, unless his people shows on the head. */
export function lookOfPlayer(p: { character?: { race: string; gender: string }; martial?: { master?: string; cultivator?: boolean } }, teacher: NpcDef | undefined, weapon: string | undefined, foe: boolean): Look {
  const base = PEOPLES[p.character?.race ?? "human"] ?? PEOPLES.human!, w = teacher && whoOf(teacher), dress: Partial<Look> = base.hair ? {} : w === "seng" && p.character?.gender !== "female" ? { hair: "bald", hue: "", skirt: true } : w === "daoshi" || p.martial?.cultivator ? { hair: "taoist", skirt: true } : {};
  return { ...base, ...dress, ...(p.character?.gender === "female" ? { female: true, skirt: true } : {}), ...held(weapon), sash: foe ? HIS : MINE, hue: foe ? INK.foe : INK.me };
}
const WOMAN = /[娘姑婆妃姬姐妹嫂]|夫人|仙子|女|聶隱娘|紅線|公主|丫|嬌/, STOUT = /大蟲|羆|兕|駱駝|窮奇|諸懷|犀渠|狍鴞/, SMALL = /狗|犰狳|狸力/, APE = /狌|猿|朱厭|舉父|長右/;
export function lookOfNpc(def: NpcDef, name: string, weapon: string | undefined, ally = false): Look {
  const who = whoOf(def), base = KINDS[who] ?? KINDS.xia!, dog = base.beast === "four", ape = dog && APE.test(name);
  const own: Partial<Look> = ape ? { beast: undefined, hair: "wild", w: 1.2, h: 0.92 } : dog ? { h: STOUT.test(name) ? 1.3 : SMALL.test(name) ? 0.8 : 1.02 } : { female: base.female || WOMAN.test(name) && !base.beard, ...(/巨|力士|鐵塔|大王/.test(name) ? { h: 1.16, w: 1.25 } : {}) };
  return { ...base, ...own, ...(dog && /狐/.test(name) ? { tail: "fox" as const } : {}), ...(base.beast && !ape ? {} : held(weapon)), sash: ally ? MINE : HIS, hue: dog && /黃|虎|大蟲|狐|駱駝/.test(name) ? "#6b3a16" : dog && /白|雪|駁/.test(name) ? "#6a6462" : INK.foe };
}
