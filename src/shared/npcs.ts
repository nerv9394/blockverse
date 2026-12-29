// Non-player characters of 青石鎮 (江湖篇). Data only; Game.apply runs them.
// Heroes come from the public-domain originals 《三俠五義》 and Tang 傳奇 (《虬髯客傳》, 《聶隱娘》,
// 《紅線》, 《崑崙奴》); every line here is written for this game. Town folk are original.
import type { AttrId, Attributes } from "./character.js";
import type { Move } from "./skills.js";
import { C } from "./content.js";

import { names, t as tr } from "./i18n.js";
/** What a master asks of someone who wants to 拜師. */
export interface Apprenticeship {
  /** Name of the line, shown in score, e.g. 南俠門下. */
  family: string;
  needAttr?: { attr: AttrId; min: number; refuse: string };
  needExp?: { min: number; refuse: string };
  /** Takes only 修士 (封神's 闡教 / 截教): `refuse` for mortals. A 修士 may leave a mortal master for such a one. */
  needCultivator?: string;
  /** A quest that must be done first (a 投名狀). */
  needQuest?: { id: string; /** Or this one. */ or?: string; refuse: string };
  /** 正邪: takes only those whose virtue is at least `min` / at most `max`. */
  virtue?: { min?: number; max?: number; refuse: string };
  accept: string;
}

export interface NpcDef {
  id: string;
  name: string;
  /** Shown before the name, like 「南俠」展昭. */
  title?: string;
  /** English words that also pick this NPC in commands (XKX habit), e.g. "kill xiao er". */
  ids: string[];
  gender: "male" | "female";
  /** What `look` shows. */
  desc: string;
  /** Where it stands: a town building (tile id), or out in the wild `dist` steps beyond a town gate. */
  home: { tile: string } | { room: string } | { gate: "n" | "s" | "e" | "w"; dist: number }
    /** The open country: the nearest open ground to this spot (data/sites.ts tells where things lie). */
    | { near: [x: number, y: number] };
  /** Seen by a player who walks in. Starting with 「 means speech, otherwise an action. */
  greet?: string;
  /** Said instead, now and then, to one of these peoples (race id; data/firstsight.ts). */
  greets?: Record<string, string>;
  /** Said instead to one who has done this errand (quest id; the last one done counts). */
  after?: Record<string, string>;
  /** Idle lines, one now and then when someone is there. */
  chat?: string[];
  /** Topics for `ask <npc> about <topic>`. A key may list several words, split by |. */
  ask: Record<string, string>;
  /** Martial skills (id -> level): how it fights and how far it can teach. */
  skills?: Record<string, number>;
  enabled?: Record<string, string>;
  exp?: number;
  /** Takes disciples, who may learn every skill it has. */
  master?: Apprenticeship;
  /** Good as he is, takes no disciples (rules/school.ts: all others who are good at something do). */
  solitary?: boolean;
  /** Teaches its basic skills to anyone, no 拜師 needed (王教頭). */
  teachesAnyone?: boolean;
  /** Other skills it teaches to anyone (crafts: 張鐵匠 鍛造, 楊老闆 木工). */
  teaches?: string[];
  /** A boat: `ferry` (坐船) takes you to `to` (a place room) for `price` 文, with `text` told on the way. */
  ferry?: { to: string; price?: number; text: string; label?: string };
  /** A 車馬行 (owner 2026-12-15): hires out sedan chairs and horses to any other station one has stood at (rules/travel.ts). */
  travel?: boolean;
  /** Has a bed to let: 文 for a sleep (`sleep`, 住店). Every 車馬行 has one too (`bedPrice`). */
  lodge?: number;
  /** Tells the 話本: a player may begin following a book here (rules/saga.ts). */
  sagas?: boolean;
  /** Sells the throne to one with a post and silver enough (`buythrone`, rules/throne.ts). */
  sellsThrone?: boolean;
  /** Sent, ever stronger, against one on the throne when the realm rises (rules/throne.ts). */
  punisher?: boolean;
  /** Comes along and fights at your side for a while (rules/ally.ts; owner 2026-12-16: 名、利、權 three ways):
   *  `fame`: asked by one whose 正邪 is at least `virtue` (it costs `virtue` of it, a debt of honour);
   *  `money`: hired for `price` 文, then `fee` (else a third of it) every hour of play; `power`: called by one holding `degree` (using the office for one's own fights adds taint). */
  /** What he rides in a fight, for the picture (client/arena.ts). */
  mount?: "horse" | "tiger" | "donkey" | "camel" | "ox";
  /** The body of a beast that somebody keeps, of this kind (rules/beasts.ts); nobody sees it till it is called. */
  mateOf?: string;
  ally?: { way: "fame" | "money" | "power" | "beast"; virtue?: number; price?: number; fee?: number; degree?: string; ticks?: number };
  /** Raises troops for you (`recruit`, 募兵): `price` 文 a man; `cap` men at most (else your posts' troops); `needQuest`
   *  done first (else `refuse`). */
  /** Keeps a 大小 table (賭坊): stake limits in 文. */
  dice?: { min: number; max: number };
  /** Keeps a cricket and takes bets (鬥蟲): its name and strength, and the stake limits in 文. */
  cricket?: { name: string; power: number; min: number; max: number };
  /** 正邪 a killer gains from this death (else by tag, data/virtue.ts). */
  karma?: number;
  recruit?: { price: number; cap?: number; needQuest?: string; refuse?: string; text?: string };
  /** Skills it teaches once you have done one of its stories (a 奇遇: no 拜師 needed). */
  teachAfter?: { quest: string; skills: string[] };
  /** Attributes other than the default 15. */
  attrs?: Partial<Attributes>;
  /** Max 氣, instead of the usual one from attributes and experience (for small beasts). */
  qi?: number;
  /** A weapon of its own. */
  weapon?: { name: string; kind: string; damage: number };
  /** Its own attack texts, used when fighting barehanded (beasts). */
  moves?: Move[];
  /** Its own texts for dodging and blocking ($n is itself), instead of the skills' (beasts). */
  defend?: string[];
  /** Attacks anyone who comes near. */
  aggressive?: boolean;
  /** Things it may leave on the ground when killed. */
  /** Fights in many shapes (rules/arena.ts): the 銅人 of the ladder, or whoever steps up at the 門派大比. */
  arena?: "tower" | "dabi" | "night" | "melee";
  /** Takes an empty seat on the stage of this one (rules/melee.ts). */
  seatOf?: string;
  /** Only steps forward for a fight in a tale (`TaleChoice.fight`); no one sees them otherwise. */
  tale?: boolean;
  /** Not of the 高手榜 (a god, a buddha, a general sent by the throne). */
  unranked?: boolean;
  /** Keeps the 高手榜. */
  ranks?: boolean;
  /** A smith: 淬煉 is done here (rules/gear.ts). */
  forge?: boolean;
  drops?: { item: string; chance: number; count?: number }[];
  /** Given to whoever kills it: experience and 潛能, and money (文) found on the body. */
  reward?: { exp: number; money?: number };
  /** One of a pack: killing it counts for errands that want this other one (three 野狗 for 練膽, not one to wait for). */
  countsAs?: string;
  /** One of the common beasts of the country, of this kind: in the world only while somebody is near (rules/dens.ts). */
  den?: string;
  /** Ticks until it comes back after being killed (default 90). */
  respawn?: number;
  /** Items it sells (each needs a price). */
  sells?: string[];
  /** 暗盤: sold to whoever names it (typed `buy`), never listed or offered as a chip; ask topics may hint at it. */
  hiddenSells?: string[];
  /** Prices asked in this item instead of 文 (a 修士's 坊市 counts in 靈石): each costs ceil(price / its price) of it. */
  currency?: string;
  /** Buys anything with a price, for half. */
  buys?: boolean;
  /** Fills flasks with this drink, for this much a sip (店小二: wine). */
  fills?: { liquid: string; price: number };
  /** A pawnshop: buys at PAWN_RATE (more than other shops) and sells again what it bought. */
  pawn?: boolean;
  /** Keeps money for people (錢莊). */
  bank?: boolean;
  /** Groups it belongs to, for reactions shared by many NPCs (鎮民, 商人, 俠客, 師父, 五鼠, 野獸…). */
  tags?: string[];
  /** He comes only once somebody in the world has lived through this errand: before that nobody sees him. */
  comes?: string;
  /** Only about at night (true) or by day (false); missing: always. */
  night?: boolean;
  /** Walks about: each tick this chance of a step, staying within `radius` of home (and inside places if `inPlace`). */
  wander?: { chance: number; radius: number; inPlace?: boolean };
  /** A beast: no speech, no 拜師, not a person. */
  beast?: boolean;
}





/** 「南俠」展昭 */
export function npcLabel(n: NpcDef): string {
  return n.title ? tr("「{0}」{1}", n.title, n.name) : n.name;
}

/** Does `word` name this NPC (name, title + name, id or an English id)? */
export function npcMatches(n: NpcDef, word: string): boolean {
  const w = word.trim().toLowerCase();
  return !!w && (w === n.name || w === n.title || w === n.id || w === `${n.title ?? ""}${n.name}` || n.ids.includes(w));
}

/** The answer to `ask <npc> about <topic>`, or null if it knows nothing of it. */
/** What a sleep costs under this one's roof; undefined: no bed here. */
export const bedPrice = (n: NpcDef): number | undefined => n.lodge ?? (n.travel ? 60 : undefined);
export function npcAnswer(n: NpcDef, topic: string): string | null {
  const hit = (k: string) => names(topic, k);
  for (const c of C.topics.list()) {
    if (hit(c.id)) return c.answer.replace("{name}", n.name).replace("{titled}", n.title ? tr("，江湖朋友叫我一聲{0}", n.title) : "");
  }
  for (const [k, v] of Object.entries(n.ask)) if (hit(k)) return v;
  return null;
}

/** Topics to suggest when someone asks without saying what about. */
export function npcTopics(n: NpcDef): string[] {
  // a topic written "~…" is answered but never offered: someone else's story has to lead you to it
  return Object.keys(n.ask).filter((k) => !k.startsWith("~")).map((k) => k.split("|")[0]);
}

/** Does n teach `skill` to someone who has done its story (`teachAfter`)? */
export function teachesAfter(n: NpcDef, m: { quests?: { done: Record<string, number> } }, skill: string): boolean {
  return !!n.teachAfter && !!m.quests?.done[n.teachAfter.quest] && n.teachAfter.skills.includes(skill);
}
