// How each one in a fight is drawn (fighter.ts): a player by people, sex and master, somebody else by what he is.
import type { Look } from "./fighter.js";
import { whoOf, type Who } from "./sights.js";
import type { NpcDef } from "../shared/npcs.js";

const MINE = "#1d8a6c", HIS = "#c23b22";
/** The ten peoples: what one tells them by. */
const PEOPLES: Record<string, Look> = {
  human: { cloth: "#355e63", sash: "" }, hill: { h: 1.02, w: 1.25, cloth: "#6b5236", sash: "", hair: "wild" }, sylvan: { w: 0.92, cloth: "#4c6b46", sash: "", ears: "leaf" }, yumin: { w: 0.86, cloth: "#6d7b8c", sash: "", wings: true },
  jiaoren: { cloth: "#4d8b92", sash: "", ears: "fin", tail: "fish", hair: "long" }, longbo: { h: 1.16, w: 1.2, cloth: "#44505f", sash: "" }, junzi: { cloth: "#8a8f98", sash: "", hair: "scholar", robe: "long" }, qingqiu: { cloth: "#a2583d", sash: "", ears: "fox", tail: "fox" },
  jiuli: { w: 1.14, cloth: "#5e3a2c", sash: "", hair: "horns" }, busimin: { cloth: "#6c5a49", sash: "", skin: "#5b4336", hair: "white" },
};
const KINDS: Partial<Record<Who, Look>> = {
  xia: { cloth: "#4a5568", sash: "" }, dao: { w: 1.12, cloth: "#4f3f35", sash: "", hair: "wild", beard: true }, nv: { female: true, cloth: "#8a5a6e", sash: "", robe: "long" }, fu: { female: true, cloth: "#6f6a80", sash: "" }, mu: { female: true, cloth: "#58677a", sash: "" }, seng: { cloth: "#9a7038", sash: "", hair: "bald", robe: "long" },
  yi: { cloth: "#5f7560", sash: "", robe: "long", beard: true }, zhou: { cloth: "#6a6f58", sash: "", hair: "straw" }, daoshi: { cloth: "#4c5a68", sash: "", hair: "taoist", robe: "long", beard: true }, shusheng: { cloth: "#7f8794", sash: "", hair: "scholar", robe: "long" }, lao: { cloth: "#83827a", sash: "", hair: "white", beard: true, robe: "long" }, tong: { h: 0.72, cloth: "#4f7a5c", sash: "", hair: "buns" },
  bing: { cloth: "#4a4f58", sash: "", hair: "helm", robe: "mail" }, jiang: { w: 1.1, cloth: "#5b3a35", sash: "", hair: "plume", robe: "mail", cape: true }, guan: { cloth: "#7a3434", sash: "", hair: "scholar", robe: "long" }, shang: { w: 1.1, cloth: "#6b5236", sash: "" }, gong: { w: 1.14, cloth: "#5d4a3a", sash: "", hair: "scarf" }, dian: { cloth: "#4d6b5a", sash: "", hair: "scarf" }, yue: { cloth: "#46626b", sash: "", robe: "long" },
  gai: { cloth: "#6d6250", sash: "", hair: "wild" }, zei: { cloth: "#3f3a38", sash: "", hair: "scarf" }, nong: { cloth: "#7a6844", sash: "", hair: "straw" }, xian: { cloth: "#8fa0ab", sash: "", robe: "long", hair: "taoist" }, gui: { cloth: "#7f8f8a", sash: "", ghost: true, skin: "#c8d2c6", hair: "long" }, ke: { w: 1.2, h: 1.06, cloth: "#7a5a3c", sash: "" },
  shou: { beast: "four", cloth: "#4d4640", sash: "" }, she: { beast: "snake", cloth: "#3f6b57", sash: "" }, qin: { beast: "bird", cloth: "#4b525b", sash: "" }, yu: { beast: "snake", cloth: "#46687c", sash: "" }, hl1: { cloth: "#5a6b7a", sash: "" }, hl2: { cloth: "#5a6b7a", sash: "" }, hl4: { cloth: "#4a5568", sash: "" },
};
const HELD: Record<string, string> = { archery: "bow" };
const held = (kind?: string): Pick<Look, "arms"> => (kind ? { arms: HELD[kind] ?? kind } : {});
/** A player: his people and sex; a monk's or a Taoist's pupil goes dressed like one, unless his people shows on the head. */
export function lookOfPlayer(p: { character?: { race: string; gender: string }; martial?: { master?: string; cultivator?: boolean } }, teacher: NpcDef | undefined, weapon: string | undefined, foe: boolean): Look {
  const base = PEOPLES[p.character?.race ?? "human"] ?? PEOPLES.human!, w = teacher && whoOf(teacher), dress: Partial<Look> = base.hair ? {} : w === "seng" && p.character?.gender !== "female" ? { hair: "bald", cloth: "#9a7038", robe: "long" } : w === "daoshi" || p.martial?.cultivator ? { hair: "taoist", robe: "long" } : {};
  return { ...base, ...dress, ...(p.character?.gender === "female" ? { female: true, robe: dress.robe ?? base.robe ?? "long" } : {}), ...held(weapon), sash: foe ? HIS : MINE };
}
const WOMAN = /[娘姑婆妃姬姐妹嫂]|夫人|仙子|女|聶隱娘|紅線|公主|丫|嬌/, STOUT = /大蟲|羆|兕|駱駝|窮奇|諸懷|犀渠|狍鴞/, SMALL = /狗|犰狳|狸力/, APE = /狌|猿|朱厭|舉父|長右/;
export function lookOfNpc(def: NpcDef, name: string, weapon: string | undefined, ally = false): Look {
  const who = whoOf(def), base = KINDS[who] ?? KINDS.xia!, dog = base.beast === "four", ape = dog && APE.test(name);
  const own: Partial<Look> = ape ? { beast: undefined, hair: "wild", cloth: "#5c4632", skin: "#a98a6c", w: 1.2, h: 0.92 } : dog ? { h: STOUT.test(name) ? 1.35 : SMALL.test(name) ? 0.82 : 1.05, cloth: /白|雪|駁/.test(name) ? "#a7a8a4" : /黃|虎|大蟲|狐|駱駝/.test(name) ? "#a87a3c" : base.cloth } : { female: base.female || WOMAN.test(name) && !base.beard, ...(/巨|力士|鐵塔|大王/.test(name) ? { h: 1.16, w: 1.25 } : {}) };
  return { ...base, ...own, ...(dog && /狐/.test(name) ? { tail: "fox" as const } : {}), ...(base.beast && !ape ? {} : held(weapon)), sash: ally ? MINE : HIS };
}
