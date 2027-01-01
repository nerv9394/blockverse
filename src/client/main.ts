// Browser client: a MUD-style text screen. Typed or tapped commands become Actions;
// everything shown is read from the shared game state.
import { readyMoves, showMove } from "./flash.js";
import { PINS, pinOfItem, pinOfNpc } from "../shared/data/pin.js";
import { haveFor, takeFor } from "../shared/rules/craft.js";
import { findWay, nextStep, type Dir4 } from "./path.js";
import { joinSeen, paperBtn, afterBlows, beat, blowSeen, castSeen, closeArena, drawArena, drawArmies, endArena, foeCard, moreBtn, openArena, picked as onFoe, ring as wayRingBtn, whose, type How, type One, type Side } from "./arena.js";
import { SAGE, gearOfNpc, gearOfPlayer } from "./soul.js";
import { showLook } from "./look.js";
import { pictured, signIcon } from "./signs.js";
import { closeWatch, watchBout, watching } from "./watch.js";
import { WATCHES } from "../shared/data/watch.js";
import type { Move, PerformDef } from "../shared/skills.js";
import { wornIds } from "../shared/rules/gear.js";
import { chapterOf, storySoFar, wayTo, whomToAsk } from "../shared/rules/whom.js";
import { QUEST_WORDS } from "../shared/data/quests.js";
import { inRing, ringAt } from "../shared/rules/melee.js";
import { ARRAYS, ARRAY_BUTTON, ARRAY_NAME, arrayClash } from "../shared/array.js";
import { greatOf, whoOf } from "./sights.js";
import { closePad, markOf, openPad, padOpen } from "./pad.js";
import type { Fx } from "../shared/data/looks.js";
import type { SkillDef } from "../shared/skills.js";
import { ANSWERS, MARKS, SIGILS, SIGIL_FX } from "../shared/data/sigils.js";
import { SIGIL_ART, SIGIL_PAPER, answered, givesOf, levelWorth, markHere, sigilOn } from "../shared/rules/sigil.js";
import { JOIN_LINES, JOIN_OWN, type JoinSide, type JoinSort } from "../shared/data/joins.js";
import { attackBasic, movesOf, paceOf, type Fighter } from "../shared/combat.js";
import { hero, headWords, mark, repaint, setHour, setOpening, setPerson, setScene } from "./scene.js";
import { boxName, boxNote } from "../shared/rules/society.js";
import { FEEDBACK_REPLIES } from "../shared/data/feedback.js";
import { ATTRS, TRAIT_MAX, traitNames, checkDesc, checkName, describeCharacter, rollAttributes, type GenderId } from "../shared/character.js";
import { amountOf, gearOf, isWorn, slotOf, smithHere, temperOf } from "../shared/rules/gear.js";
import { ORE } from "../shared/data/gear.js";
import { BEASTS, PICTURES, facePre, markPre } from "../shared/data/gallery.js";
import { everyPiece, gradeName, likesText, givesText as picText, luckOf, ofTheWay, oldTales, pictureGives, pictureName, seenOf, spare, talesOf, tiesText, wayText } from "../shared/rules/gallery.js";
import { inPocket } from "../shared/places.js";
import { VERSES } from "../shared/data/verses.js";
import { DREAM_KITS, DREAM_SIGHTS } from "../shared/data/dream.js";
import { BOONS } from "../shared/data/nightroad.js";
import { EYE_MILES, nightEye, nightFarthest, nightLoad, nightMile, nightOdds } from "../shared/rules/nightroad.js";
import { nextRung, rankIn, ranking, weekOf } from "../shared/rules/arena.js";
import type { Gives, ItemDef } from "../shared/content.js";
import { SENTENCE, helpTopic, parse, parseNumber, teachWord, verbOf, type Guess } from "../shared/commands.js";
import { HELP_TOPICS } from "../shared/data/help.js";
import { C } from "../shared/content.js";
import { localizeAction, type SaveData, Game, NOTE_KINDS, canStep, seesEvent, type Action, type GameEvent, type Player } from "../shared/game.js";
import { BEATS, FORMS, FORM_NAME, formOf, performForm, waysOf, type Form } from "../shared/forms.js";
import { waySign } from "./ways.js";
import { WAIT_MAX, QUEST_MAX, actives, grown, closerOf, type ActiveQuest, type QuestDef } from "../shared/quests.js";
import type { SagaChapter, SagaDef } from "../shared/data/sagas.js";
import { degreeNames, virtueName, formatMoney, healthWord, rankOf, type Martial, type Pool } from "../shared/martial.js";
import { minuteOf, TICK_MS, clockAt, formatClock, skyLine } from "../shared/time.js";
import { setLight } from "./daylight.js";
import { bedPrice, npcLabel, npcTopics, teachesAfter, type NpcDef } from "../shared/npcs.js";
import { lessonCost, artLevel, basicSkills, isBasic, pointsFor, skillName } from "../shared/skills.js";
import { FLY_NEILI, TRIBULATION_KEEP, TRIBULATION_STRIKES, aloft, tribulationToll } from "../shared/rules/xian.js";
import { effLevel, canRaise } from "../shared/martial.js";
import { GuestSession, HostSession, LocalSession, type Session, type SessionEvent } from "../shared/protocol.js";
import { hostRoom, joinRoom, joinServerRoom, newRoomCode, peerAvailable, roomServer } from "./net.js";
import { CROPS, HOUSES, SHAPES, WORKS } from "../shared/data/home.js";
import { FOLK, type Folk } from "../shared/data/neighbours.js";
import { callerOf, finds, folkAt, folkLines, folkOf, giftDue, pairOf, roomFor, stepDue, stepText, strangers, type Living } from "../shared/rules/neighbours.js";
import { DAY as HOME_DAY, FAR_OFF, SHAPE_JING, caravanOf, caravanSum, countOf, cropLeft, cropTime, homeAt, homeOf, homeScene, houseOf, isHouse, lacks, mostOf, needWords, noHome, noShape, storable, storedOf, watered, workAt, workOf } from "../shared/rules/home.js";
import { FIRE_WOOD, bedroll, fireAt, fireGround, noCamp } from "../shared/rules/camp.js";
import { MATE_MAX, MATE_TOP, isHurt, kindOf, mateKind, mateNeed, tameOdds, type Mate } from "../shared/rules/beasts.js";
import { MATE_FOOD } from "../shared/data/mates.js";
import { LORE_POT, loreHeard, loreKind, loreOf, loreTeller, tellsLore } from "../shared/rules/lore.js";
import { chapterMark, lifeShut, oldSelf, ACT_POT, actKey, canCome, heralds, heardOf, witnessSays, witnesses, halves } from "../shared/rules/saga.js";
import type { Play } from "../shared/data/plays.js";
import { performsOf } from "../shared/rules/body.js";
import { AWAY_MAX, AWAY_MIN } from "../shared/rules/away.js";
import { rumours, type Rumour } from "../shared/rules/rumour.js";
import { threadNext } from "../shared/rules/longlife.js";
import { LAST_ASKS, LAST_GONE, LAST_THIRD } from "../shared/data/laststep.js";
import { lastHush, lastShort, WU_MAX } from "../shared/rules/laststep.js";
import { ALL_LIVES, LIFE_ASK, LIVES } from "../shared/data/lives.js";
import { WORTH } from "../shared/data/worthit.js";
import { OLD_SELF_ASIDE, OLD_SELF_YIELDS } from "../shared/data/oldself.js";
import { againText, wayfarer, waysideHere } from "../shared/rules/wayfarers.js";
import { WAYFARERS } from "../shared/data/wayfarers.js";
import { FAR, gapWarn, lagWord, wants } from "../shared/rules/level.js";
import { askWord, mainAsk, mainNow, mainSay, levelAt, mainNext, mainWays, mainWith } from "../shared/rules/mainline.js";
import { nextRoads, roadsOf } from "../shared/rules/roads.js";
import { doneAt, familyOf, isPupil, mainArts, placesFor, placesTaken, refusal, takesPupils, teachersOf, trialOf, tried, wantsExp } from "../shared/rules/school.js";
import { blowsHere, grounded, skySeen } from "../shared/rules/gust.js";
import { brokenAt, plankAt, plankMarks, troddenAt } from "../shared/rules/planks.js";
import { PLANK_ROADS } from "../shared/data/planks.js";
import { driftMarks, rafted, riverAt, sandAt } from "../shared/rules/drift.js";
import { DRIFTS } from "../shared/data/drifts.js";
import { FIND_REACH, findOn, findsNear, growsWhere, isRare, knows, restAt, restOnWay, restsIn, stove } from "../shared/rules/forage.js";
import { LAND } from "../shared/data/land.js";
import { GUESTS, type Guest } from "../shared/data/guests.js";
import { guestHere, guestText } from "../shared/rules/guests.js";
import { WILD_ITEMS } from "../shared/data/forage.js";
import { RARE_LEVEL, kindsOf, regionAt, stuffFor, stuffNews, stuffPrice, stuffSum, takesStuff } from "../shared/rules/stuff.js";
import { atlasOf, coordsOf, goalsOf, type Goal, type Mark } from "../shared/rules/atlas.js";
import { paintSquares } from "./squares.js";
import { drawAtlas, type View as Sight } from "./atlas.js";
import { answersHere, helpLevel, riddleHere, spoken, thoughtOut, waysFor, WISE_PAY, type Riddle } from "../shared/rules/riddle.js";
import { facing, swayOf, swayWords } from "../shared/rules/sway.js";
import { choiceLacks, taleAsks, taleChoices, taleRooms, timeLeft, untilNight } from "../shared/rules/tale.js";
import { FINDS } from "../shared/rules/rogue.js";
import { canTell, unsized, wayTopic } from "../shared/rules/ways.js";
import { GOODS, MARKETS, type Good, type Haggle } from "../shared/data/trade.js";
import { goodName, goodPrice, goodSum, isPlain, loadsMax, loadsOf, marketOf, rateCap, rateWith, sellsGoods, squeeze, talkedWith, tradeLevel, traderName , goodOf } from "../shared/rules/trade.js";
import { estimate, gapOf, sizeUp } from "../shared/rules/party.js";
import { banText, dareName, dareTerms, dareTitle, dareable, sized } from "../shared/rules/dare.js";
import { glimpse, plainSaid, promptSmall, type Said } from "../shared/mindtalk.js";
import { bodyOf, type Wonder } from "../shared/rules/minds.js";
import { candidates, promptFor } from "../shared/suggest.js";
import { allOf, asWord, circlesOf } from "../shared/rules/ties.js";
import { priceTo, standIn, deedText, examList, feeling, memoriesOf, teachList } from "../shared/rules/kin.js";
import { ASKED, advise, gearTip, masters, nearWork, realmTip, practiceLine, trainTip, isQuestion, type Advice, type AdviceCtx } from "../shared/advice.js";
import { aiAvailability, aiReady, aiStart, aiPick, aiSpeak, aiStop, aiWarm, aiWatch, aiWhy } from "./ai.js";
import { DIRS, describeRoom, ownSight, type DirId } from "../shared/rooms.js";
import { CURRENT_GEN, key } from "../shared/world.js";
import { TRAVEL, destinations, quote, stationHere, stationName } from "../shared/rules/travel.js";
import { walledIn } from "../shared/rules/recall.js";
import { pack, unpack, type Backup } from "./backup.js";
import { deleteRoom, deleteWorld, listRooms, listWorlds, loadRoom, loadWorld, saveRoom, loadLearned, saveLearned, saveWorld } from "./storage.js";

import { localize, asWritten, DEFAULT_LOCALE, hear, locale, setLocale, t as tr } from "../shared/i18n.js";
const LOCAL_ID = "local";
let ME = LOCAL_ID;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const logEl = $("log");
const chipsEl = $("chips");
chipsEl.addEventListener("scroll", () => chipsMore(), { passive: true });
$("popChips").addEventListener("scroll", () => chipsMore(), { passive: true });
const cmdEl = $<HTMLInputElement>("cmd");
const mapEl = $("minimap"), bigEl = $("bigmap");

let game: Game;
let session: Session;
let mode: "local" | "host" | "guest" = "local";
let localSeed = "hello";
let stopNet: (() => void) | null = null;
let roomCode = "";
let roomPass = "";
/** In a room on the room server (not one hosted by a player). */
let online = false;
/** When you last did something (real time): a 線上房 lets go of you after ONLINE_IDLE_MS without input, so the server
 *  sleeps while everyone is away from the screen; your next tap or command brings you back in. */
let lastInput = Date.now();
const ONLINE_IDLE_MS = 5 * 60_000;
let idleOut: { code: string; pass: string } | null = null;
/** How many times in a row the room's code was still held when you tried to open it. */
let takeTries = 0;
let saveTimer = 0;
const now = () => Date.now();

/** This browser's own secret beside its public id: rooms keep it at the first visit, so nobody else can come in as you (net/protocol `keys`). */
function uidKey(): string {
  try {
    let k = localStorage.getItem("blockverse.key");
    if (!k) { k = [...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, "0")).join(""); localStorage.setItem("blockverse.key", k); }
    return k;
  } catch { return ""; }
}
function guestUid(): string {
  try {
    let id = localStorage.getItem("blockverse.uid");
    if (!id) { id = "g-" + newRoomCode() + newRoomCode(); localStorage.setItem("blockverse.uid", id); }
    return id;
  } catch { return "g-" + newRoomCode() + newRoomCode(); }
}

// ---------- output ----------

const sceneEl = $("scene");
/** The panel fades at its foot while more of the room lies below (scroll it to read on). */
function sceneMore(): void { requestAnimationFrame(() => {
  sceneEl.classList.toggle("more", sceneEl.scrollHeight - sceneEl.scrollTop - sceneEl.clientHeight > 4);
  // a sliver of the first line of the description under a notice is only a smudge
  const d = sceneEl.querySelector<HTMLElement>(".desc"), left = d ? sceneEl.getBoundingClientRect().bottom - d.getBoundingClientRect().top : 99;
  sceneEl.classList.toggle("sliver", sceneEl.scrollTop === 0 && left < 62);
}); }
sceneEl.addEventListener("scroll", sceneMore, { passive: true });
let sceneFold = (() => { try { return localStorage.getItem("blockverse.fold") === "1"; } catch { return false; } })();
/** While a room is being shown, its lines go into one scene card (owner 2026-12-17: scenes apart from everything else). */
let sink: HTMLElement | null = null;
function out(text: string, cls = ""): HTMLParagraphElement {
  if (hearsOther) text = hear(text);
  const p = document.createElement("p");
  // someone speaking (「…」 near the start of a plain line) reads as speech, set apart from narration
  if (!cls && !sink && /^[^「\n]{1,16}「/.test(text)) cls = "speech";
  if (cls) p.className = cls;
  p.textContent = text;
  (sink ?? logEl).append(p);
  while (logEl.childElementCount > 400) logEl.firstElementChild!.remove();
  toEnd(logEl);
  if (!sink && liveMode()) mirror(p);
  // what your own command answered, also on the open sheet's note line, where the eye is (owner 2026-12-17: 「click 了不知道
  // 學了，字看不到」: the notice under a tall sheet went unseen); kept while the sheet re-opens itself after the tap
  if (!sink && /\b(good|err)\b/.test(cls) && !/\b(tale|hi)\b/.test(cls)) { sheetResult = text; sheetAt = Date.now(); if (!$("popup").hidden && !tapping) showSheetResult(); }
  return p;
}
let sheetResult = "", sheetAt = 0;
/** The parts of the open menu, and the one on show; what stands before the first title is always there. */
let parts: { label: string; n: number; hot: boolean }[] = [], partOn = 0;
/** The part last looked at in each menu, by its title. */
const partWas = new Map<string, string>();
/** A menu's chip is being tapped, and a menu opened (`menuSeq`) or a command given (`ranAt`: the menus there were by then) since. */
let tapping = false, menuSeq = 0, ranAt = -1;
/** Lines being shown now were made by the room's own copy, which speaks Chinese (i18n `hear`). */
let hearsOther = false;
function showSheetResult(): void {
  const note = $("popNote");
  if (!document.body.classList.contains("fighting")) for (const l of [...liveEl.children]) if (l.textContent === sheetResult) l.remove(); // told once, on the sheet
  note.textContent = sheetResult;
  note.hidden = !sheetResult;
  note.classList.toggle("result", !!sheetResult);
  note.classList.remove("flash"); void note.offsetWidth; note.classList.add("flash");
}

// ---------- the live strip (owner 2026-12-17: 「下面的現場文字只要 popup 剛發生，like message；不顯示所有，接 show all 或者去新
// tab 睇，tab 加 history」): under the room panel only what happened since your last command shows, a few lines like
// notices; the whole story is on the 記錄 tab. ----------
const liveEl = $("live");
/** Notices float over the page without taking room, fade after a moment, three at most; in a fight more stay a little
 *  longer (owner 2026-12-17: 「不佔位置，顯示 2 秒後消失，一次最多 3 個，打殺可以更多」). */
const LIVE_MAX = 3, LIVE_MAX_FIGHT = 6, LIVE_MS = 2000;
const mirrors = new WeakMap<HTMLElement, HTMLElement>();
const liveMode = () => !wizard && !!game?.players.get(ME)?.character;
const fighting = () => { const m = game?.players.get(ME)?.martial; return !!(m?.fight || m?.battle || m?.faint && document.body.classList.contains("duel")); };
/** In a fight the notices become one steady panel (owner 2026-12-17: 「戰鬥一個個 promote 好難跟」): the blows run down it in
 *  order and stay; when the fight is over it lingers a moment, then clears. */
const FIGHT_LINES = 40, FIGHT_LINGER = 5600;
let fightPanel = false, fightEndTimer = 0;
function fightMode(): void {
  const on = liveMode() && fighting();
  if (on === fightPanel) return;
  fightPanel = on;
  clearTimeout(fightEndTimer);
  setPerson(); if (on) readyMoves();
  if (on) { document.body.classList.add("fighting"); liveEl.querySelectorAll("p").forEach((x) => x.classList.remove("gone")); return; }
  fightEndTimer = window.setTimeout(leaveFight, FIGHT_LINGER);
}
/** The page again, a moment after the fight or as soon as one goes on. */
function leaveFight(): void {
  clearTimeout(fightEndTimer); duel = undefined; closeArena(); document.body.classList.remove("fighting"); for (const c of [...liveEl.children]) if (!c.classList.contains("tale")) c.remove(); else c.scrollTop = 0; liveEl.scrollTop = 0; wholeLive(); // (what is told at the end is read from its first line)
}
/** The fight on the whole screen (arena.ts): with whom, where, and how the two stood last. */
let wayShown = "";
let duel: { id: string; at: string; mine: number; his: number; faint: boolean; over?: true; war?: { men: number; foe: number }; ring?: number } | undefined, newBeat = false, toldPick = false, present: Set<string> | undefined;
/** What the one with the gong offers: a new stage, a seat on one that waits, or the gong at once. */
function meleeChips(): Chip[] {
  const r = ringAt(game, me()), go = (op: "join" | "begin" | "leave", n?: number) => () => { act({ type: "melee", player: ME, op, ...(n ? { n } : {}) }); showMain(); };
  if (r?.on) return []; if (r?.seats.includes(ME)) return [{ label: tr("馬上敲鑼"), cls: "primary", onTap: go("begin") }, { label: tr("下台"), onTap: go("leave") }];
  return r ? [{ label: tr("上台（{0}／{1}）", r.seats.length, r.size), cls: "primary", onTap: go("join") }] : [3, 5, 8].map((n) => ({ label: n === 3 ? tr("三方混戰") : n === 5 ? tr("五方混戰") : tr("八方混戰"), cls: n === 3 ? "primary" : "", onTap: go("join", n) }));
}
const heroPic = (o: Player) => { const kit = o.dream && !o.dream.page ? DREAM_KITS.find((k) => k.weapon === o.martial?.wield)?.id : undefined; return `h-${kit ? `dream${kit}` : o.character!.race}-${o.character!.gender === "female" ? "f" : "m"}` as const; }; // (in the 夢 in the arms of a great master; heroes.py)
/** Somebody comes into a fight that is going on: who, for whom, and what he calls out (data/joins.ts), on the stage and in the log. */
function comers(list: One[]): void {
  for (const o of list) {
    const s = game.npcs.get(o.id), def = C.npcs.get(o.id), side: JoinSide = o.side === "me" ? "me" : o.side === "foe" ? "foe" : "none", what = side === "me" ? tr("來幫你") : side === "foe" ? tr("幫對手") : tr("闖了進來");
    let line = ""; if (def) { const w = whoOf({ ...def, ...(s?.as ? { name: s.as } : {}) }), sort: JoinSort = ["shou", "she", "qin", "yu"].includes(w) ? "beast" : w === "seng" ? "monk" : w === "daoshi" || w === "xian" ? "dao" : w === "bing" || w === "jiang" ? "soldier" : w === "dao" || w === "zei" ? "rogue" : "folk", own = def.tags?.map((x) => JOIN_OWN[x]).find(Boolean), of = JOIN_LINES[side][sort]; line = tr(own ?? of[Math.floor(Math.random() * of.length)]!); }
    joinSeen({ name: o.name, what, line, side, tone: o.tone }); out(tr("◆ {0}{1}。{2}", o.name, what, line), "sys");
  }
}
/** 符紋 on his weapon, for the eye. */
const sigilFx = (m: Martial): Fx | undefined => { const s = sigilOn(game, m); return s && SIGIL_FX[s.def.id]; };
/** The marks one has seen. */
const marksSeen = () => MARKS.filter((x) => me().martial!.marks?.includes(x.id));
function drawSigil(at?: string): void {
  if (padOpen()) { closePad(); return; } const n = me().inventory[SIGIL_PAPER] ?? 0, foe = me().martial!.fight ? game.fighter(me().martial!.fight!.target) : undefined, his = foe && sigilOn(game, foe.m);
  openPad({ title: tr("黃紙 {0} 張", n), note: typeof at === "string" ? at : his ? tr("他用的是{0}。水剋火，火剋風，風剋水。", tr(his.def.name)) : marksSeen().length ? tr("用手指一筆畫成。兩筆可以疊在一起。") : tr("你還沒看過任何紋路。問說書先生「符紋」。"), seen: marksSeen(), send: (path) => { if (!me().martial!.fight) for (const c of [...liveEl.children]) c.remove(); act({ type: "sigil", player: ME, op: "draw", path }); showMain(); } });
}
paperBtn.onclick = () => drawSigil();
/** Looks at what is to be seen here: a mark can be tried at once. */
function seeMark(): void {
  const h = markHere(game, me()); if (!h) return; act({ type: "sigil", player: ME, op: "see" }); showMain();
  if (h.answer) { if (!me().martial!.marks?.includes(`done-${h.answer.id}`) && me().martial!.skills[SIGIL_ART]?.lv && me().inventory[SIGIL_PAPER]) drawSigil(tr(h.look)); return; }
  if (h.mark) openPad({ mark: h.mark, title: tr(h.mark.name), note: tr(h.look) + "\n" + tr("用手指跟著畫，一筆到底。"), seen: [] });
}
/** 符紋…: how deep one is, what each is worth at that, and the marks to practise. */
function sigilChips(): void {
  const p = me(), m = p.martial!, lv = artLevel(m, SIGIL_ART), learnt = !!m.skills[SIGIL_ART]?.lv, n = p.inventory[SIGIL_PAPER] ?? 0, on = sigilOn(game, m); menuTitle = tr("符紋");
  const now = SIGILS.filter((s) => m.marks?.includes(s.id)).map((s) => { const v = givesOf(s, levelWorth(lv)); return tr("{0}：{1}（{2}）", tr(s.name), tr(s.tells), [v.harm ? tr("傷害 +{0}%", v.harm) : "", v.pace ? tr("行動力 +{0}%", v.pace) : "", v.dodge ? tr("閃避 +{0}%", v.dodge) : "", v.parry ? tr("招架 +{0}%", v.parry) : "", v.drinks ? tr("打中回氣 {0}%", v.drinks) : ""].filter(Boolean).join(tr("、"))); });
  popNote = learnt ? tr("符紋 {0} 級，加成最高 {1}%，畫得越像越多。黃紙 {2} 張。疊兩道同樣的要 15 級，疊兩道不同的要 30 級。水剋火，火剋風，風剋水。", lv, Math.round(levelWorth(lv)), n) + (on ? "\n" + tr("現在兵器上是{0}。", tr(on.def.name)) : "") + (now.length ? "\n" + now.join("\n") : "") + "\n" + tr("有回應的地方 {0}/{1}：有些地方，畫對了會有事發生。", answered(m), ANSWERS.length) : tr("你還沒學過。茶館的說書先生會教，也賣黃紙。");
  const seen = marksSeen(), left = MARKS.filter((x) => !seen.includes(x));
  setChips([...sec(tr("用"), learnt && n ? [{ label: tr("畫符"), cls: "primary", onTap: () => { showMain(); drawSigil(); } }] : []), ...sec(tr("練習（不用紙）"), seen.map((x) => ({ label: tr(x.name), onTap: () => { showMain(); openPad({ mark: markOf(x.id)!, title: tr(x.name), note: tr("用手指跟著畫，一筆到底。"), seen: [] }); } }))),
    ...sec(tr("還沒看過"), left.map((x) => ({ label: tr(x.name), onTap: () => { popNote = tr("{0}要到{1}去看。", tr(x.name), tr(x.where)); sigilNote(); } }))), subBack(martialChips)]);
}
function sigilNote(): void { const n = popNote; showMain(); out(n, "sys"); }
function duelTick(): void {
  const p = game?.players.get(ME), m = p?.martial; if (watching()) { if (liveMode() && !m?.fight) return; closeWatch(); } if (!p || !m || !liveMode()) { if (duel) leaveFight(); return; }
  const at = `${p.x},${p.y}`, foe = m.fight ? game.fighter(m.fight.target) : undefined, share = (x: Pool) => (x.max ? x.cur / x.max : 0);
  const ring = inRing(game, p);
  if (foe) {
    if (!duel || duel.over || duel.war) { if (view !== "here") showView("here"); tones.clear(); present = undefined; openArena(); }
    const who = game.players.get(foe.id), here = game.npcsAt(p.x, p.y), npc = here.find((n) => n.s.id === foe.id), his = foe.player ? foe.m.stance : foe.m.lean?.f, mine = m.stance, mate = game.fighter(ME)!;
    const all = [...game.players.values()].filter((o) => o.id !== ME && o.character && !o.gone && o.x === p.x && o.y === p.y && o.martial?.fight).map((o) => o.id).concat(here.filter((n) => n.s.m?.fight).map((n) => n.s.id)), at0 = (id: string) => (id === ME ? m.fight?.target : game.fighter(id)?.m.fight?.target);
    // whose side everyone is on. On the 混戰台 each is his own; elsewhere whoever is at me or at mine is his, whoever is at him or at his is mine, and one at odds with both is a third
    const team = new Map<string, Side>([[ME, "me"], [foe.id, "foe"]]);
    if (ring.length) game.npcs.get(m.trial!.npc)!.ring!.seats.filter((x) => x !== ME).forEach((x, i) => team.set(x, (["foe", "x1", "x2", "x3", "x4", "x5", "x6", "x7", "x8", "x9", "x10"] as const)[i % 11]!));
    else for (let i = 0; i < 4; i++) for (const o of all) { if (team.has(o)) continue; const near = [team.get(at0(o) ?? ""), ...[ME, ...all].filter((x) => at0(x) === o).map((x) => team.get(x))], a = near.includes("me"), b = near.includes("foe"); if (a || b) team.set(o, a && b ? "x1" : a ? "foe" : "me"); }
    const sage = here.find((n) => n.def.tags?.includes("夢裡的猴子") && n.s.id === foe.id); if (sage) for (const n of here) if (n.def.tags?.includes("夢裡的人") && team.has(n.s.id)) team.set(n.s.id, "x1"); // 大聖 is everybody's foe (owner 2026-12-28: 「敵人要突變，改為大聖」)
    const one = (id: string): One | undefined => {
      const f = game.fighter(id); if (!f) return undefined; const o = game.players.get(id), n = here.find((x) => x.s.id === id), def = n?.def ?? C.npcs.get(id), way = (f.player ? f.m.stance : f.m.lean?.f) ?? f.m.lastForm, t = f.m.fight?.target ?? "";
      return { id: id === ME ? "me" : id, name: f.name, side: team.get(id) ?? "foe", tone: ring.length ? team.get(id) ?? "foe" : n?.def.tags?.includes("夢裡的猴子") ? "x3" : sage && n ? "foe" : toneOf(id, team.get(id) ?? "foe"), share: share(f.m.qi), at: t === ME ? "me" : t, down: !!f.m.faint, windup: !!f.m.windup, gear: o ? gearOfPlayer(o.character!.race, f.weapon, wornIds(o.martial).filter((x) => o.inventory[x] > 0).map((x) => C.items.get(x)!).filter(Boolean), C.items.get(o.martial?.wield ?? ""), sigilFx(o.martial!)) : { ...gearOfNpc({ ...def!, name: n?.s.as ?? def!.name }, f.weapon), ...(n?.def.tags?.some((x) => x === "夢裡的猴子" || x === "大聖") ? SAGE : {}), ...(sigilFx(f.m) ? { fx: sigilFx(f.m)! } : {}) }, way, wayWord: way ?? "", light: !!f.m.enabled.dodge || (f.m.skills.dodge?.lv ?? 0) >= 60, mount: o ? mateKind(f.m.ride ?? "")?.seat : def?.mount, stuck: !!f.m.stun, air: def?.mount || f.m.ride ? undefined : aloft(f.m, f.weapon?.kind) ?? (def && !o ? (whoOf(def) === "xian" ? "cloud" : whoOf(def) === "qin" ? "wings" : undefined) : undefined) };
    };
    const list = [...new Set([ME, foe.id, ...(ring.length ? ring : all.filter((x) => team.has(x)))])].slice(0, 12).map(one).filter((x): x is One => !!x), mates = ring.length ? 0 : list.filter((x) => x.side === "me").length - 1, foes = ring.length ? list.length - 2 : list.filter((x) => x.side === "foe").length - 1;
    duel = { id: foe.id, at, mine: share(m.qi), his: share(foe.m.qi), faint: !!m.faint, ...(ring.length ? { ring: m.melee?.won ?? 0 } : {}) };
    if (present && !ring.length) comers(list.filter((x) => x.id !== "me" && !present!.has(x.id) && !x.down)); present = new Set([...(present ?? []), ...list.map((x) => x.id)]);
    if (foes > 0 && !toldPick) { toldPick = true; window.setTimeout(() => out(tr("（場上不只一個對手：點誰的魂，就打誰。頭上有箭頭的，是你現在的對手。）"), "sys"), 0); }
    // what each fights with: the art he strikes by, and those he blocks and steps aside by
    const artsOf = (f: Fighter): string => { const b = attackBasic(f), nm = (id: string) => C.skills.get(f.m.enabled[id] ?? "")?.name; const s = sigilOn(game, f.m); return [s ? tr("符 {0}", tr(s.def.name)) : "", b ? tr("攻 {0}", nm(b.id) ?? b.name) : "", nm("parry") ? tr("守 {0}", nm("parry")) : "", nm("dodge") ? tr("身 {0}", nm("dodge")) : ""].filter(Boolean).join("　"); };
    drawArena({ name: p.character!.name, pic: heroPic(p), share: duel.mine, word: tr("氣 {0}　內 {1}", `${Math.max(0, Math.floor(m.qi.cur))}${m.qi.max < 10_000 ? `/${m.qi.max}` : ""}`, Math.floor(m.neili)), form: mine, beats: !!mine && !!his && BEATS[mine] === his, down: !!m.faint, ap: m.ap ?? 40, pace: paceOf(mate), arts: artsOf(mate), ...(mates ? { more: mates } : {}) },
      { name: npc?.s.as ?? npc?.def.name ?? foe.name, pic: who?.character ? heroPic(who) : sage || npc?.def.tags?.includes("大聖") ? "h-dasheng-m" : greatOf(npc?.s.as ?? npc?.def.name ?? foe.name) ?? `p-${whoOf({ ...(npc?.def ?? C.npcs.get(foe.id)!), ...(npc?.s.as ? { name: npc.s.as } : {}) })}`, share: duel.his, word: healthWord(foe.m.qi), form: his, beats: !!mine && !!his && BEATS[his] === mine, windup: !!foe.m.windup, down: !!foe.m.faint, ap: foe.m.ap ?? 40, pace: paceOf(foe), arts: artsOf(foe), side: team.get(foe.id), ...(foes && !ring.length ? { more: foes } : {}) }, list, foe.id, (id) => { const f = game.fighter(id); return !!f && !f.m.faint && !game.npcs.get(id)?.dead; }); newBeat = false;
    paperBtn.hidden = !(m.skills[SIGIL_ART]?.lv) || !p.inventory[SIGIL_PAPER] || !!p.dream && p.dream.page !== 0 || !!sage; if (paperBtn.hidden && padOpen()) closePad(); paperBtn.textContent = tr("符"); paperBtn.classList.toggle("on", !!sigilOn(game, m));
    return;
  }
  const act = m.battle && m.army ? actives(m.quests).find((x) => x.id === m.battle) : undefined, q = act && C.quests.get(act.id);
  if (act && q && "siege" in q.goal) { // two armies, seen from above
    const g = q.goal.siege, foes = act.foe ?? g.men, own = m.army!.form ?? "fang", his = act.arr?.f ?? "fang", edge = arrayClash(own, his), wall = (g.wall ?? 1) > 1; if (!duel || !duel.war || duel.over) { if (view !== "here") showView("here"); openArena(true); duel = { id: "", at, mine: 1, his: 1, faint: false, war: { men: Math.max(1, m.army!.men), foe: Math.max(1, g.men) } }; } duel.at = at; const w = duel.war!; w.men = Math.max(w.men, m.army!.men); w.foe = Math.max(w.foe, foes); duel.mine = m.army!.men / w.men; duel.his = foes / w.foe;
    drawArmies({ name: p.character!.name, share: duel.mine, word: tr("兵 {0}　士氣 {1}", m.army!.men, Math.round(m.army!.morale)), men: m.army!.men, form: tr(ARRAY_NAME[own]), beats: edge > 0, array: own, wall: wall && !!g.hold }, { name: g.hold ? tr("來犯的敵軍") : tr("守軍"), share: duel.his, word: tr("兵 {0}", foes) + ((g.waves ?? 1) > 1 ? tr("・") + tr("第 {0} 波，共 {1} 波", act.wave ?? 1, g.waves!) : ""), men: foes, form: tr(ARRAY_NAME[his]), beats: edge < 0, array: his, wall: wall && !g.hold }, newBeat); newBeat = false; return;
  }
  if (duel?.war && !duel.over) { const won = actives(m.quests).some((x) => x.progress && C.quests.get(x.id) && "siege" in C.quests.get(x.id)!.goal); duel = { ...duel, at, over: true }; endArena(won ? "won" : "lost", won); return; }
  if (!duel) return;
  if (duel.ring !== undefined && !duel.over) { if (ring.length) return; const won = (m.melee?.won ?? 0) > duel.ring; duel = { ...duel, at, over: true }; endArena(won ? "won" : "lost", false); return; }
  if (duel.over) { if (at !== duel.at) leaveFight(); return; }
  if (m.faint) { duel.faint = true; return; }
  const n = game.npcs.get(duel.id), won = !!n?.dead || !!n?.m?.faint || at === duel.at && duel.his < 0.5 && duel.his < duel.mine, lost = duel.faint || at === duel.at && !won && duel.mine < 0.5;
  if (!onMain && won) window.setTimeout(showMain, 0); // his menu, were it open, is of no more use
  duel = { ...duel, at, over: true }; endArena(won ? "won" : lost ? "lost" : "", !!n?.dead || !!n?.m?.faint || duel.faint); if (p.dream) window.setTimeout(() => { if (duel?.over) leaveFight(); }, 1500); // out of the clouds he falls at once
}
$("arena").onclick = (e) => { if (duel?.over) leaveFight(); else if (e.target === moreBtn) document.body.classList.toggle("dueldock"); };
onFoe((id) => { const m = me().martial!, d = C.npcs.get(id), f = game.fighter(id); if (f) { act({ type: m.fight?.kill || f.m.fight?.kill ? "kill" : "fight", player: ME, target: d ? (d.ids?.[0] ?? d.name) : id }); showMain(); } });
foeCard.onclick = () => { const n = duel && !duel.over ? game.npcsAt(me().x, me().y).find((x) => x.s.id === duel!.id) : undefined; if (n) { menuTitle = n.def.name; npcChips(n.def); } };
const isSpeech = (el: HTMLElement): boolean => el.classList.contains("learnt") || /[：，]「|: ?["“']/.test(el.textContent ?? "");
/** A notice goes, and what waited behind it has its place. */
function leave(c: HTMLElement): void { c.classList.add("gone"); window.setTimeout(() => { c.remove(); wholeLive(); }, 400); }
function mirror(p: HTMLElement): void {
  const c = p.cloneNode(true) as HTMLElement;
  c.onclick = p.onclick;
  c.classList.add("fresh");
  c.dataset.at = String(Date.now());
  const here = session && me(); if (here) c.dataset.place = `${here.x},${here.y}`;
  if (Date.now() - lastInput < 700) c.dataset.asked = "1"; // it answers a command of yours
  mirrors.set(p, c);
  liveEl.append(c);
  // a story stays until tapped, in a fight too (how one was beaten: newcomer playtest 2026-12-22)
  if (c.classList.contains("tale")) { c.classList.add("stay"); c.onclick = p.onclick ?? (() => { leave(c); }); }
  fightMode();
  if (fightPanel || document.body.classList.contains("fighting")) {
    while (liveEl.childElementCount > FIGHT_LINES) liveEl.firstElementChild!.remove();
    toEnd(liveEl);
    return;
  }
  const max = fighting() ? LIVE_MAX_FIGHT : LIVE_MAX;
  // a story still being read is the last to make room, and what someone said goes after what only happened
  while (liveEl.childElementCount > max) (([...liveEl.children] as HTMLElement[]).slice(0, -1).find((x) => !x.classList.contains("stay") && !x.classList.contains("tale") && !x.classList.contains("thinking") && !isSpeech(x)) ?? liveEl.querySelector(":scope > :not(.tale):not(.thinking):not(.stay)") ?? liveEl.firstElementChild!).remove();
  wholeLive();
  // a table or a long page you asked for (狀態, 說明, 技能…) stays until you tap it or run another command; anything else goes
  // after two seconds, a long line a little later (at most five)
  // (an English line has some two and a half times the letters of the same line in Chinese)
  const long = (c.textContent?.length ?? 0) / (locale() === "en" ? 2.5 : 1);
  if (c.classList.contains("box") || c.classList.contains("tale") || long > 120) {
    c.classList.add("stay");
    c.onclick = p.onclick ?? (() => { leave(c); });
    wholeLive();
    return;
  }
  if (c.classList.contains("thinking")) return; // goes when the answer comes (pendOff)
  // what someone says is to be read (owner 2026-12-23: 「回答跳走太快」): in a talk it waits for your next words, else it has six to twenty seconds by its length
  const words = isSpeech(c) || !fighting() && ofSomeoneHere(c.textContent ?? "");
  if (words) c.onclick = p.onclick ?? (() => { leave(c); });
  if (words && talkTo) return;
  if (words) { reading.set(c, Math.max(12_000, Math.min(45_000, 6000 + long * 280))); return; }
  const ms = Math.min(5000, LIVE_MS + Math.max(0, long - 20) * 40) * (fighting() ? 1.5 : 1);
  window.setTimeout(() => { leave(c); }, ms);
}
/** Words of others, and how long each may still be read. The time runs only while the line is in sight: not under a menu, nor behind a newer line, nor with the page in the
 *  background (owner 2026-12-26: 「主動對話還是消失太快」: a short word had six seconds, and a step or a menu took it away at once). */
const reading = new Map<HTMLElement, number>();
window.setInterval(() => {
  for (const [c, left] of reading) {
    if (!c.isConnected) { reading.delete(c); continue; }
    if (document.hidden || c.classList.contains("cut") || c.classList.contains("aside") || talkTo) continue;
    if (left > 500) { reading.set(c, left - 500); continue; }
    reading.delete(c); leave(c);
  }
}, 500);
/** What somebody here does of himself (「老卒數著駱駝…」) is read like a word of his. */
const ofSomeoneHere = (text: string): boolean => { const p = session && me(); return !!p && game.npcsAt(p.x, p.y).some((n) => text.startsWith(n.def.name) || text.startsWith(tr(n.def.name))); };
/** A history line rewritten in place (the way walked) is rewritten in the live strip too. */
function setLine(p: HTMLElement, text: string): void {
  p.textContent = text;
  const c = mirrors.get(p);
  if (c) c.textContent = text;
}
/** One thing at a time (owner 2026-12-23: 「when menu or other popup click, should close other popped」): a menu or a sheet that opens sends away the notices that were
 *  there before it. What the tap itself said, a fight, and a thought still under way stay; all of it is on the 記錄 tab. */
function clearNotices(): void {
  if (document.body.classList.contains("fighting")) return;
  for (const c of [...liveEl.children] as HTMLElement[]) if (!c.classList.contains("thinking") && Date.now() - Number(c.dataset.at ?? 0) > 250) { if (reading.has(c)) c.classList.add("aside"); else c.remove(); }
}
/** The menu is shut: what somebody was saying is there again. */
function noticesBack(): void {
  const all = liveEl.querySelectorAll(".aside");
  for (const c of all) c.classList.remove("aside");
  wholeLive(); // (under a menu there was less room)
}
/** A new command of yours: what was live becomes history only. Only what somebody said of himself is left for twelve seconds; on leaving he and his words stay behind. */
function freshLive(input = ""): void {
  const walks = /^(?:[nsewud]|north|south|east|west|[東西南北]|go .*|walk .*)$/i.test(input.trim());
  if (!document.body.classList.contains("fighting")) liveEl.replaceChildren(...[...liveEl.children].filter((x) => x.classList.contains("thinking") || !talkTo && reading.has(x as HTMLElement) && !walks && !(x as HTMLElement).dataset.asked && Date.now() - Number((x as HTMLElement).dataset.at ?? 0) < 12_000));
}

/** Bring a text box to its last line now and once more after the page has laid itself out (iPhone Safari sometimes drops
 *  a scroll set mid-layout or during a fling: owner 2026-12-16, "學習後還是會被擋"). */
const endQueued = new WeakSet<HTMLElement>();
function toEnd(el: HTMLElement): void {
  el.scrollTop = el.scrollHeight;
  if (endQueued.has(el)) return;
  endQueued.add(el);
  requestAnimationFrame(() => requestAnimationFrame(() => { endQueued.delete(el); el.scrollTop = el.scrollHeight; }));
  setTimeout(() => { el.scrollTop = el.scrollHeight; }, 120);
}

// the text stays at its last line when its box changes size (the map and the buttons swap, a menu, the typing bar, the
// phone's keyboard; owner 2026-12-15: "有時字沒有拉到底"), unless the player has scrolled up to read
const pinned = new WeakMap<HTMLElement, boolean>();
for (const el of [logEl, $("chat"), $("live")]) {
  pinned.set(el, true);
  // only the player's own finger or wheel unpins it: a scroll the layout causes (the room panel or the map changing size) does not
  let touched = 0;
  for (const ev of ["touchstart", "touchmove", "wheel", "pointerdown"]) el.addEventListener(ev, () => { touched = Date.now(); }, { passive: true });
  el.addEventListener("scroll", () => {
    const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    if (atEnd) pinned.set(el, true);
    else if (Date.now() - touched < 1500) pinned.set(el, false);
  });
  new ResizeObserver(() => { if (pinned.get(el)) toEnd(el); }).observe(el);
}

// ---------- the 傾偈 page: what players say, kept apart so the game text never washes it away ----------

const chatEl = $("chat");
const CHAT_KEEP = 200;
let chatView = false;
let unread = 0;
let chatLines: { t: number; text: string; cls: string }[] = [];
const chatKey = () => `blockverse.chat.${mode !== "local" ? `room-${roomCode}` : localSeed}`;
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
/** Three pages: 江湖 (the room and what just happened), 記錄 (everything), 聊天. */
type View = "here" | "hist" | "chat";
let view: View = "here";
function showView(v: View | boolean): void {
  if (typeof v === "boolean") v = v ? "chat" : "here";
  view = v;
  chatView = v === "chat";
  const live = v === "here" && liveMode();
  logEl.hidden = !(v === "hist" || (v === "here" && !live && !wizard));
  liveEl.hidden = !live;
  chatEl.hidden = v !== "chat";
  sceneEl.hidden = v !== "here" || !sceneEl.childElementCount; $("sceneHead").hidden = sceneEl.hidden; requestAnimationFrame(repaint);
  $("tabLog").setAttribute("aria-selected", String(v === "here"));
  $("tabHist").setAttribute("aria-selected", String(v === "hist"));
  $("tabChat").setAttribute("aria-selected", String(v === "chat"));
  $("tabClear").hidden = v === "here";
  chatEl.dataset.empty = tr("還沒有人說話。在下面打一句，遇見的人就看得到。");
  if (v === "chat") { unread = 0; showUnread(); chatEl.scrollTop = chatEl.scrollHeight; }
  else { toEnd(logEl); toEnd(liveEl); }
  cmdEl.placeholder = v === "chat" ? chatHint() : tr("輸入指令，例如 look、dig e、help");
  if (me()?.character && !wizard) showMain(); // the buttons follow the page: the 聊天 page has its own (owner 2026-12-17)
}

/** Where what you type on the 聊天 page goes (owner 2026-12-17: 「切了去聊天，button 改聊天專用」): a channel, the clan, a
 *  shout, the room, or one person. Chosen by the chat buttons; a leading / still runs a command. */
type ChatTo = { kind: "chat" | "rumor" | "team" | "clan" | "shout" | "say" } | { kind: "tell"; who: string; name: string };
let chatTo: ChatTo = { kind: "chat" };
const CHAT_KINDS: { kind: "chat" | "rumor" | "team" | "clan" | "shout" | "say"; label: string; hint: string }[] = [
  { kind: "chat", label: "閒聊", hint: "所有人看得到" },
  { kind: "say", label: "說話", hint: "同一處的人聽得到" },
  { kind: "rumor", label: "謠言", hint: "不顯示是誰說的" },
  { kind: "team", label: "隊伍", hint: "只有隊友" },
  { kind: "clan", label: "幫派", hint: "只有同幫" },
  { kind: "shout", label: "喊話", hint: "全世界都聽到" },
];
function chatHint(): string {
  if (chatTo.kind === "tell") return tr("私訊 {0}：直接打字；指令前面加 /", chatTo.name);
  const k = CHAT_KINDS.find((c) => c.kind === chatTo.kind)!;
  return tr("{0}（{1}）：直接打字；指令前面加 /", tr(k.label), tr(k.hint));
}
function chatSay(text: string): void {
  const t = chatTo;
  if (t.kind === "tell") act({ type: "tell", player: ME, target: t.who, text });
  else if (t.kind === "clan") act({ type: "clan", player: ME, op: "say", name: text });
  else if (t.kind === "shout") act({ type: "shout", player: ME, text });
  else if (t.kind === "say") act({ type: "say", player: ME, text });
  else act({ type: "channel", player: ME, channel: t.kind, text });
}
function chatChips(): Chip[] {
  const pick = (to: ChatTo) => () => { chatTo = to; cmdEl.placeholder = chatHint(); showMain(); cmdEl.focus(); };
  const list: Chip[] = CHAT_KINDS.map((c) => ({ label: (chatTo.kind === c.kind ? "✓ " : "") + tr(c.label), cls: chatTo.kind === c.kind ? "primary" : "", onTap: pick({ kind: c.kind }) }));
  const others = [...game.players.values()].filter((o) => o.id !== ME && o.character && !o.gone);
  if (chatTo.kind === "tell") list.push({ label: tr("✓ 私訊 {0}", chatTo.name), cls: "primary", onTap: () => {} });
  if (others.length) list.push({ label: tr("私訊…"), onTap: () => setChips([...others.map((o) => ({ label: o.character!.name, cls: "person", onTap: pick({ kind: "tell", who: o.id, name: o.character!.name }) })), subBack(showMain)]) });
  if (lastTeller) list.push({ label: tr("回覆"), onTap: () => { const o = game.players.get(lastTeller); if (o?.character) pick({ kind: "tell", who: o.id, name: o.character.name })(); } });
  const tunes = (): void => { setChips([...Object.entries(CHANNEL_NAMES).map(([id, n]) => ({ label: tr("{0}：{1}", tr(n), tunedOff.has(id) ? tr("關") : tr("開")), cls: tunedOff.has(id) ? "back" : "", onTap: () => { tune(id); tunes(); } })), subBack(showMain)]); };
  list.push({ label: tr("頻道開關…"), onTap: tunes });
  list.push({ label: tr("回江湖"), cls: "back", onTap: () => showView("here") });
  return list;
}
const TALK_ACTIONS = new Set(["say", "shout", "channel", "tell", "whisper"]);

/** Clear the old lines; keep where you are in sight. */
function clearLog(): void {
  logEl.replaceChildren();
  liveEl.replaceChildren();
}

/** A log line that opens chips when tapped (people in the room). */
/** A blow in a fight, set apart by side (owner 2026-12-17: 「敵我的形容文字打時應該不同，招式、狀態、主要字眼要特顯」): your own
 *  blows gold on the left, blows on you red on the right; inside each, the move's name (「…」), the wound (結果…), the
 *  state the one struck is left in (看起來…) and the big moments (心神失守, 反震, 噴血) stand out. */
const HEALTH_LEVEL: Record<string, number> = {};
/** Everyone in a fight has a colour of his own, kept while it lasts: those against me out of the warm ones, those with me out of the cool. */
const tones = new Map<string, Side>(), WARM: Side[] = ["foe", "x4", "x9", "x5", "x3", "x6"], COOL: Side[] = ["x2", "x7", "x10", "x8"];
function toneOf(id: string, side: Side): Side {
  if (id === ME) return "me"; if (side === "x1") return "x3"; const pool = side === "me" ? COOL : WARM, had = tones.get(id); if (had && pool.includes(had)) return had;
  const used = new Set(tones.values()), t = pool.find((x) => !used.has(x)) ?? pool[tones.size % pool.length]!; tones.set(id, t); return t;
}
/** More than the two of us. */
const many = (): boolean => tones.size > 1 || duel?.ring !== undefined;
/** A 絕招 over the page, under the name and in the colour of whoever lets it go. */
function shout(e: GameEvent): void {
  if (!e.art || view !== "here") return; const from = e.blow?.from === ME || e.side === "me" ? "me" : e.blow?.from ?? duel?.id ?? "", w = duel && !duel.over ? whose(from) : undefined;
  showMove(hearsOther ? { ...e.art, name: hear(e.art.name) } : e.art, e.side === "me", w && { hue: w.hue, name: many() ? w.name : "" });
}
function outBlow(text: string, side: "me" | "foe", art?: GameEvent["art"], from?: string): void {
  if (hearsOther) text = hear(text);
  if (!Object.keys(HEALTH_LEVEL).length) ["精神飽滿", "略有倦意", "氣喘吁吁", "腳步踉蹌", "搖搖欲墜", "奄奄一息"].forEach((w, i) => { HEALTH_LEVEL[tr(w)] = i; });
  const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
  const hard = /見骨|慘叫|飛了出去|鮮血狂噴|噴出一口鮮血|心神失守|呆住|反震|震了回來|昏|倒在地/;
  const lines = text.split("\n").map((raw, i) => {
    let h = esc(raw)
      .replace(/「([^」]{2,12})」/g, '<b class="mv">「$1」</b>')
      .replace(/（([^（）]*?)看起來([^（）]+)）/g, (_m, who: string, word: string) => `<span class="st lv${HEALTH_LEVEL[word] ?? 0}">（${who}看起來<b>${word}</b>）</span>`);
    const kind = i === 0 ? "atk" : hard.test(raw) ? "crit" : raw.startsWith(tr("結果")) ? "hit" : "def";
    return `<span class="bl ${kind}">${h}</span>`;
  });
  const p = out(text, `blow ${side === "me" ? "mine" : "foe"}${text.startsWith("◇") ? " cue" : ""}`); // ◇: he changes his way (剛 快 巧)
  p.innerHTML = lines.join("\n");
  if (from && side === "foe" && many()) { const w = whose(from); if (w) for (const e of [p, mirrors.get(p)]) if (e) { e.style.setProperty("--his", w.hue); e.style.setProperty("--his-wash", `color-mix(in srgb, ${w.hue} 13%, transparent)`); } } // among many, in the colour of the one who struck
  const c = mirrors.get(p);
  if (c) c.innerHTML = p.innerHTML;
}

function outTap(text: string, cls: string, onTap: () => void): void {
  const p = out(text, `${cls} tap`);
  p.setAttribute("role", "button");
  p.tabIndex = 0;
  p.onclick = onTap;
  p.onkeydown = (e) => { if (e.key === "Enter") onTap(); };
}

// ---------- status line: name, rank, 時辰, 精氣神 bars ----------

function setBar(id: string, cur: number, max: number, scale = max): void {
  const b = $(id);
  const r = scale > 0 ? Math.max(0, Math.min(1, cur / scale)) : 0;
  b.style.width = `${Math.round(r * 100)}%`;
  b.className = r < 0.3 ? "low" : r < 0.6 ? "mid" : "";
  b.parentElement!.dataset.n = `${Math.max(0, Math.round(cur))}/${max}`; // the numbers, on the bar itself
  b.parentElement!.classList.toggle("wide", max >= 10_000); // (five digits twice: in the dream the first was cut off)
}

function updateStatus(): void {
  const p = game?.players.get(ME);
  const m = p?.martial;
  const name = p?.character?.name;
  $("who").replaceChildren(document.createTextNode(name ?? tr("方寸江湖")));
  if (m) { const r = document.createElement("small"); r.textContent = rankOf(m.exp, m); $("who").append(r); }
  // the 時辰, or how the link to a room stands (斷線 while a guest tries to rejoin)
  // which kind of world this is, plain at a glance (owner 2026-12-18: 「公開、私人、offline 畫面有明顯不同」): a tag and a colour
  const kind = game?.public ? "public" : mode !== "local" || rejoin ? "room" : "solo";
  document.body.dataset.world = kind;
  const tag = $("worldTag");
  const linking = !!rejoin && mode === "local";
  tag.textContent = linking ? tr("重連中…") : kind === "public" ? tr("公開世界") : kind === "room" ? tr("房間 {0}", roomCode) : tr("單機");
  tag.classList.toggle("linking", linking);
  tag.hidden = !game?.players.get(ME)?.character;
  tag.onclick = () => openWorlds();
  const here = game?.players.get(ME), seen = game && here ? skySeen(game, here.x, here.y) : undefined;
  $("clock").textContent = rejoin && mode === "local" ? tr("斷線・重連中")
    : (game ? formatClock(game.time).replace(/^(第\d+日 |Day \d+, hour of )/, "") + (seen ? `・${tr(seen.name)}` : "") : "");
  // your own name comes before the weather (the sky shows that) and the rank (狀態 tells it) where all do not fit
  const who = $("who"), tight = () => who.scrollWidth > who.clientWidth + 1;
  if (tight() && !linking) $("clock").textContent = $("clock").textContent!.split("・")[0].split(" • ")[0];
  if (tight()) who.querySelector("small")?.remove();
  // the picture behind the text follows the hour and the weather (art.css, style.css: body[data-sky], body[data-weather])
  if (game) {
    setLight(minuteOf(game.time));
    document.body.dataset.weather = seen?.as ?? "clear";
    if (here && blowsHere(game, here.x, here.y)) document.body.dataset.gust = "1"; else delete document.body.dataset.gust;
    const now = clockAt(game.time); setHour(minuteOf(game.time), now.day, seen?.as ?? "clear");
  }
  fightMode(); duelTick(); mainBar();
  $("status").hidden = !m;
  if (!m) return;
  setBar("barJing", m.jing.cur, m.jing.max);
  setBar("barQi", m.qi.cur, m.qi.max);
  // 吐納 fills 神 past its maximum too, up to twice it, before the maximum grows: the bar spans that, marked at the maximum
  // (owner 2026-12-15: "精神用了又回到56 / 好像沒更新": a bar full at the maximum never showed the 吐納)
  setBar("barShen", m.shen.cur, m.shen.max, m.shen.max * 2);
  { const r = m.shen.max ? m.shen.cur / m.shen.max : 0; $("barShen").className = r < 0.3 ? "low" : r < 0.6 ? "mid" : ""; }
  // 打坐 fills 內力 up to twice its maximum: the bar spans that, with a mark at the maximum, so every sitting shows
  setBar("barNeili", m.neili, m.maxNeili, m.maxNeili * 2);
  $("barNeili").className = "";
  // a 修士's 內力 is 真元
  // the bars' one-character labels: a language may give a short form (「精（量表）」 → E), else the word itself
  const short = (w: string) => { const k = `${w}（量表）`, t = tr(k); return t === k ? tr(w) : t; };
  const labels = document.querySelectorAll<HTMLElement>(".stat em");
  ["精", "氣", "神", m.cultivator ? "元" : "內"].forEach((w, i) => { if (labels[i]) labels[i].textContent = short(w); });
}

const me = () => game.players.get(ME)!;
const pos = () => ({ x: me().x, y: me().y });

// a room's world is kept by every member (host and guests alike), so anyone can open the room again later
let saveFailed = false;
function save(): void {
  if (!game) return;
  if (mode === "local") {
    const ok = saveWorld(game.save());
    // it used to fail in silence (storage full, or forbidden in this page)
    if (!ok && !saveFailed && me()?.character) out(tr("這個瀏覽器存不了進度，關掉頁面就會不見。可以在 ☰ 的設定裡「備份」，自己收一份。"), "err");
    saveFailed = !ok;
  }
  else if (roomCode && !online && session && (mode === "host" || (session instanceof GuestSession && session.ready()))) saveRoom({ code: roomCode, pass: roomPass, me: ME, save: game.save() });
}
function scheduleSave(): void { clearTimeout(saveTimer); saveTimer = window.setTimeout(save, 600); }

// ---------- room and views ----------

/** Spots of places you have been to in this world (place|room), the only ones 去… offers: helping a newcomer
 *  find the way is fine, but the rest of the world is for finding out. Kept per world in this browser. */
let seen: Set<string> | null = null;
const seenKey = () => `blockverse.seen.${game.world.seedText}`;
function seenSpots(): Set<string> {
  if (!seen) { try { seen = new Set(JSON.parse(localStorage.getItem(seenKey()) ?? "[]")); } catch { seen = new Set(); } }
  return seen;
}
function markSeen(): void {
  const p = me();
  const c = game.world.placeAt(p.x, p.y);
  if (!c?.place) return;
  const k = `${c.place}|${c.room}`;
  const s = seenSpots();
  if (s.has(k)) return;
  s.add(k);
  try { localStorage.setItem(seenKey(), JSON.stringify([...s])); } catch { /* ignore */ }
}
/** Which little seal (art.css) stands beside a room's name, by the ground it is on. */
/** Which picture a spot gets (art.css `data-kind`), by its own ground and, in the wild, by what stands around it
 *  (owner 2026-12-17: 「城的唔同地方同野外唔應該唔同背景？also 山、森」): you never stand on a tree or a rock, so the woods and the
 *  mountains are told by the squares nearby; in a town the square, its streets, its gate and its houses each have their own. */
function artKind(x: number, y: number): string {
  const w = game.world;
  const tile = w.get(x, y);
  const settledHere = w.isTown(x, y) || !!w.placeAt(x, y)?.place;
  if (tile === "pier" && !settledHere) return "bridge";
  if (["water", "pier"].includes(tile)) return "water";
  if (tile === "cave") return "cave";
  if (tile === "temple") return "temple";
  if (["hall", "wuguan", "zhen"].includes(tile)) return "hall";
  if (["gate", "citywall"].includes(tile)) return "gate";
  if (["inn", "bank", "store", "smithy", "teahouse", "herbshop", "pawnshop"].includes(tile)) return "shop";
  if (tile === "square") return "square";
  const settled = w.isTown(x, y) || !!w.placeAt(x, y)?.place;
  if (tile === "lane") return "lane";
  if (tile === "road" && settled) return "street";
  if (["house", "hut", "floor", "planks", "brick", "door", "door_open", "fence", "glass"].includes(tile)) return "town";
  if (settled) return "town";
  let trees = 0, rocks = 0, wet = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const t = w.get(x + dx, y + dy);
    if (t === "tree" || t === "bamboo") trees++;
    else if (["stone", "ore", "lingkuang"].includes(t)) rocks++;
    else if (t === "water") wet++;
  }
  // a road out in the wild takes its picture from what it runs through (owner 2026-12-17: 「路應該要分類，不止一種背景」)
  if (tile === "road") {
    // just outside a town or place: the road in, with the wall ahead (owner 2026-12-17: 「城內城外官道也要不同」)
    for (let r = 1; r <= 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (w.isTown(x + dx, y + dy) || w.placeAt(x + dx, y + dy)?.place) return "outskirts";
    }
    if (rocks >= 3 && rocks >= trees) return "pass";
    if (trees >= 4) return "woodpath";
    if (wet >= 4) return "riverroad";
    return "road";
  }
  if (rocks >= 4 && rocks >= trees) return "mountain";
  if (trees >= 5) return "forest";
  if (wet >= 6 || tile === "sand") return "water";
  return "field";
}
/** While walking by itself, each room passed is only named, on one line: 小巷 → 小巷 → 武館. */
let walkLine: HTMLElement | null = null;
/** Who and what is where you stand: when it changes between your own steps (an NPC wanders off or comes by, someone drops
 *  or picks something up), the room card is redrawn in place (owner 2026-12-17: 「npc 走了沒更新」). */
let lastHere = "";
function hereSig(): string {
  const p = game?.players.get(ME);
  if (!p) return "";
  const folk = game.npcsAt(p.x, p.y).map((n) => n.def.id).sort().join(",");
  const others = [...game.players.values()].filter((o) => o.id !== ME && o.x === p.x && o.y === p.y && o.character && !o.gone).map((o) => `${o.id}${o.stand ? "=" : o.away ? "~" : ""}`).sort().join(",");
  const pile = JSON.stringify(game.ground.get(`${p.x},${p.y}`) ?? {});
  return `${p.x},${p.y}|${folk}|${others}|${pile}|${fireAt(game, p.x, p.y) > 0}|${findsNear(game, p.x, p.y, 5).map((f) => f.item + f.x).join()}|${guestHere(game, p)?.id ?? ""}|${folkState(p.x, p.y)}|${blowsHere(game, p.x, p.y) > 0}|${footing(p).map((b) => b.state).join()}`;
}
function refreshHere(): void {
  if (!me()?.character || wizard || walkGoal) return;
  if (hereSig() !== lastHere) showRoom(true);
}

/** `quiet`: the same room redrawn because who or what is here changed: no fade, no copy into the history, the card kept where
 *  it was scrolled and the people list left open if it was. */
function showRoom(quiet = false): void {
  const p = me();
  const v = describeRoom(game.world, p.x, p.y, sceneOn(p.x, p.y));
  markSeen();
  if (walkGoal) {
    if (walkLine && walkLine === logEl.lastElementChild) setLine(walkLine, `${walkLine.textContent} → ${v.title}`);
    else walkLine = out(tr("（走路中）{0}", v.title), "sys");
    drawMap();
    updateStatus();
    const l = placeCn(p.x, p.y); setScene(l.name, l.desc, l.place, l.kind); // the land goes by as one walks
    return;
  }
  walkLine = null;
  lastHere = hereSig();
  const keepScroll = quiet ? sceneEl.scrollTop : 0;
  // the room you stand in has a panel of its own above the history (owner 2026-12-17: 「history 分開，場景基本上不會再看」);
  // the history only keeps a slim marker of where you went
  const card = document.createElement("div");
  card.className = "scene";
  card.dataset.kind = artKind(p.x, p.y); // which landscape the band shows (art.css, owner 2026-12-17)
  const headEl = $("sceneHead"), sameRoom = headEl.dataset.title === v.title;
  sink = card;
  try { sceneLines(p, v); } finally { sink = null; }
  // your own 座標, always in sight beside the room's name (owner 2026-12-22: 「如何知道現在座標」)
  const at = document.createElement("div");
  at.className = "coord";
  at.textContent = coordText(p.x, p.y);
  at.title = tr("座標：從青石鎮廣場算起");
  card.append(at);
  // the history keeps every room too, whole and still (owner 2026-12-17: 「記錄可以所有都包入去，連場景」): a copy with nothing to tap
  const past = quiet ? null : card.cloneNode(true) as HTMLElement;
  // the name stands on the picture, over the words (owner 2026-12-24); a tap on it puts the words away and shows the picture whole
  const title = card.querySelector<HTMLElement>(".title")!, land = placeCn(p.x, p.y);
  title.textContent = v.title; headEl.dataset.title = v.title;
  at.textContent = [land.place && tr(land.place) !== v.title ? tr(land.place) : "", coordText(p.x, p.y)].filter(Boolean).join("　");
  title.setAttribute("role", "button");
  headEl.onclick = () => { sceneFold = !sceneFold; try { localStorage.setItem("blockverse.fold", sceneFold ? "1" : ""); } catch { /* ignore */ } fold(); };
  headEl.replaceChildren(title, leftEl, at); showLeft();
  sceneEl.replaceChildren(card);
  fold();
  sceneEl.hidden = view !== "here"; headEl.hidden = sceneEl.hidden;
  setScene(land.name || v.title, land.desc || v.desc || "", land.place, land.kind);
  sceneEl.scrollTop = keepScroll;
  // the card fades in only on reaching a room of another name, not at every step along the same street or field
  if (!sameRoom && !quiet) { sceneEl.classList.remove("fresh"); void sceneEl.offsetWidth; sceneEl.classList.add("fresh"); }
  else sceneEl.classList.remove("fresh"); // left on, every redrawing of the same room would fade in again
  if (!quiet) for (const c of reading.keys()) if (c.dataset.place !== `${p.x},${p.y}`) { reading.delete(c); c.remove(); } // who said it is not here any more
  sceneMore(); wholeLive();
  if (quiet) { drawMap(); return; }
  if (!past) return;
  past.classList.add("past");
  past.querySelectorAll("[role=button], [tabindex]").forEach((e) => { e.removeAttribute("role"); e.removeAttribute("tabindex"); });
  logEl.append(past);
  while (logEl.childElementCount > 400) logEl.firstElementChild!.remove();
  toEnd(logEl);
  drawMap();
  updateStatus();
}
let himTimer = 0;
/** The words put away, and the picture alone. */
function fold(): void { document.body.classList.toggle("looking", sceneFold); sceneEl.classList.toggle("fold", sceneFold); sceneMore(); repaint(); }
/** A spot's own Chinese name and words, whatever the language: the picture is read off them. */
function placeCn(x: number, y: number): { name: string; desc: string; place: string; kind: string } {
  const c = game.world.placeAt(x, y), wild = c ? "" : `${C.tiles.get(game.world.get(x, y))?.name ?? ""}${x >> 3},${y >> 3}`;
  const def = c?.place ? C.places.find((q) => q.name === c.place) : undefined, own = def && asWritten("places", def), text = (c && own?.rooms[c.room]) || c?.text;
  return { name: text?.name ?? wild, desc: text?.desc ?? "", place: c?.place ?? "", kind: artKind(x, y) === "town" && ["grass", "dirt", "sand", "tree", "snow", "desert", "field", "paddy", "reed", "bamboo"].includes(game.world.get(x, y)) ? "field" : artKind(x, y) };
}
/** What there is to step on around, where that is the question: the planks of a 棧道, the sand of 流沙河. */
const footing = (p: Player): { dir: DirId; x: number; y: number; text: string; state: string }[] => (inPocket(p.y) ? [...plankMarks(game, p), ...driftMarks(game, p)] : []);
/** Ground one does not walk onto by itself: a plank nobody has trodden, the river. */
const wary = (x: number, y: number): boolean => inPocket(y) && ((!!plankAt(game, x, y) && !troddenAt(game, x, y)) || (!!riverAt(game, x, y) && !rafted(game, me())));
function sceneLines(p: Player, v: ReturnType<typeof describeRoom>): void {
  out(`【${v.title}】`, "title").dataset.kind = artKind(p.x, p.y);
  // the words, clamped to a few lines until tapped; the sky shows in the band and the ways round in the exits, so the panel
  // stays short and is never cut mid-line over the history (owner 2026-12-17: 「太多 overlap」)
  if (v.desc) { const d = out(v.desc, "desc"); d.onclick = () => { d.classList.toggle("open"); sceneMore(); }; }
  // what only one of your people sees here (種族, owner 2026-12-23)
  const own = ownSight(game.world, p.x, p.y, p.character?.race);
  if (own) out(tr("〔{0}所見〕{1}", C.races.get(p.character!.race)?.name, own), "own");
  // the box under the banyan says what it is for (owner 2026-12-18): the 意見箱 in the public world, a 留言箱 elsewhere
  if (game.world.placeAt(p.x, p.y)?.text?.board) {
    const b = out(tr(boxNote(game)), "sys boxnote"); b.onclick = () => run("read");
    // the box by taps (owner 2026-12-18: 「意見箱可以有投入 button popup」): a form to write a note, and the notes inside
    tapRow(tr("{0}：", tr(boxName(game))), [
      { text: tr("投字條…"), onTap: openBox },
      { text: tr("看字條"), onTap: () => run("read") },
    ], "sys exits boxrow");
  }
  const sky = game.world.isTown(p.x, p.y) || !v.scene ? [skyLine(game.time), skySeen(game, p.x, p.y)?.sky ?? ""].filter(Boolean).join(locale() === "en" ? " " : "") : "";
  if (sky && !footing(p).length) out(sky, "sys sky");
  if (v.around) out(v.around, "sys around");
  const details = v.scene ? Object.keys(v.scene.details) : [];
  if (details.length) tapRow(tr("仔細看看："), details.map((d) => ({ text: d, onTap: () => run(`look ${d}`) })), "sys");
  if (fireAt(game, p.x, p.y)) out(tr("旁邊燒著一堆火。"), "sys fire");
  const pile = Object.entries(game.ground.get(`${p.x},${p.y}`) ?? {});
  if (pile.length) tapRow(tr("地上有："), pile.map(([id, n]) => {
    const name = C.items.get(id)?.name ?? id;
    return { text: `${name}${n > 1 ? ` × ${n}` : ""}`, pin: C.items.has(id) ? pinOfItem(C.items.get(id)!) : 0, onTap: () => run(`get ${name}`) };
  }), "sys ground");
  const by = guestHere(game, p);
  if (by) tapRow(tr("火邊坐著："), [{ text: tr(by.who), onTap: () => guestPage(by) }], "sys ground");
  // 鄰里: who lives where one stands, and who waits outside one's own fence
  { const h = homeAt(game, p.x, p.y), mine = !!h && h === homeOf(game, p), l = h && folkAt(h, p.x, p.y), f = l && folkOf(l.id), at = mine ? callerOf(game, h!) : undefined, two = mine ? pairOf(h!) : undefined;
    if (l && f && mine) tapRow(tr("門口："), [{ text: tr(f.name) + (stepDue(game, l) ? tr("（有話跟你說）") : giftDue(game, l) ? tr("（留了東西）") : ""), onTap: () => folkPage(l) }], "sys ground");
    if (at) tapRow(tr("籬笆外站著："), [{ text: tr("{0}人", tr(at.trade)), onTap: () => callerPage(at) }], "sys ground");
    if (two) tapRow(tr("那邊："), [{ text: tr("{0}和{1}在一起", ...(two.who.map((w) => tr(folkOf(w)!.name)) as [string, string])), onTap: () => pairPage(two) }], "sys ground"); }
  // what grows close by: a tap gathers it, or walks up to it first
  const wild = (game.world.placeAt(p.x, p.y) ? [] : findsNear(game, p.x, p.y, 5)).filter((f, i, l) => l.findIndex((x) => x.item === f.item) === i).slice(0, 1); // (the nearest is enough: two took two lines)
  if (wild.length) tapRow(tr("路邊有："), wild.map((f) => { const near = Math.max(Math.abs(f.x - p.x), Math.abs(f.y - p.y)) <= FIND_REACH, it = C.items.get(f.item)!; return { text: near ? tr("採{0}", it.name) : tr("{0}（{1}）", it.name, bearing(f.x, f.y)), pin: pinOfItem(it), onTap: () => { if (near) { run("search"); showRoom(true); } else walkTo(f.x, f.y); } }; }), "sys ground");
  if (restAt(game, p.x, p.y)) out(tr("這裡有屋頂，也有灶：可以睡一覺，也可以煮東西。"), "sys fire");
  // people: one row, whoever has to do with you first (a thing done to hand in, what an errand seeks, one's master, work to be had), and the rest in a menu of their own. A third
  // name took a second row, and unfolding all of them pushed the words off the page (owner 2026-12-26: 「人物多，資訊變多，同場太亂，要 review」; 2026-12-17: 「人物一多就不好看」).
  // The order changes only with one's errands: names that took turns in one place met the wrong tap (owner 2026-12-23: 「為什麼按華佗但是問的是胡大夫」)
  const folk = folkBy(p), letters = (l: typeof folk): number => l.reduce((n, x) => n + npcLabel(x.def).length + (locale() === "en" ? 5 : 3), 0), wide = locale() === "en" ? 32 : 18;
  if (folk.length) {
    const first = letters(folk) <= wide && folk.length <= 3 ? folk : folk.slice(0, letters(folk.slice(0, 2)) <= wide ? 2 : 1);
    const row = tapRow("", first.map((n) => ({ text: npcLabel(n.def), pin: pinOfNpc(n.def), pic: mark(n.def), foe: !!n.def.beast, onTap: () => npcChips(n.def) })), "npc pill folkline");
    if (folk.length > first.length) {
      const more = document.createElement("span");
      more.className = "tapword open";
      more.textContent = tr("還有 {0} 人 ▾", folk.length - first.length);
      more.setAttribute("role", "button");
      more.onclick = (e) => { e.stopPropagation(); folkChips(); };
      row.append(more);
    }
  }
  // other players: a pill each, like the rest (two players tried it, 2026-12-22: they were a line of text, and teaming up had to be typed)
  const mates = [...game.players.values()].filter((o) => o.id !== ME && o.x === p.x && o.y === p.y && o.character && !o.gone);
  if (mates.length) tapRow(tr("玩家："), (mates.length > 3 ? mates.slice(0, 2) : mates).map((o) => ({ text: o.stand ? tr("{0}（離線）", o.character!.name) : o.away ? tr("{0}（斷線中）", o.character!.name) : o.character!.name, onTap: () => playerChips(o.id) })).concat(mates.length > 3 ? [{ text: tr("還有 {0} 人 ▾", mates.length - 2), onTap: folkChips }] : []), "pill folk mates");
  // the ways out, each a tap that walks that way, named by where it leads (owner 2026-12-17: use the text more)
  if (!v.exits.length) { out(tr("這裡沒有明顯的出口。"), "exits"); return; }
  // ways that lead to the same place stand together before its name, one tap each
  // 棧道: what can be read on each plank stands where the way is named, a line to each, before all else
  const boards = footing(p);
  for (const b of boards) tapRow("", [{ dir: tr(DIRS[b.dir].zh), text: b.text, say: `${tr(DIRS[b.dir].zh)} ${b.text}`, ...(b.state === "gap" ? { cls: "shut" } : {}), onTap: () => run(b.dir) }], "exits boards");
  const ways = v.exits.filter((d) => !boards.some((b) => b.dir === d)).map((d) => {
    const to = describeRoom(game.world, p.x + DIRS[d].dx, p.y + DIRS[d].dy, sceneOn(p.x + DIRS[d].dx, p.y + DIRS[d].dy));
    return { text: to.title, dir: tr(DIRS[d].zh), say: "", onTap: () => run(d) };
  });
  const names = [...new Set(ways.map((q) => q.text))];
  if (names.length) tapRow(tr("出口："), names.flatMap((t) => { const l = ways.filter((q) => q.text === t); return l.map((q, i) => ({ ...q, text: i < l.length - 1 ? "" : t, say: `${q.dir} ${t}` })); }), "exits");
}
/** Those here, in the order of what they have to do with you; `tie` is 0 for nothing in particular. */
function folkBy(p: Player): { s: { id: string }; def: NpcDef; tie: number }[] {
  const m = p.martial, held = actives(m?.quests);
  const tie = (n: NpcDef): number => {
    if (!m) return 0;
    if (held.some((x) => { const q = C.quests.get(x.id); return !!q && game.questReady(p, x) && closerOf(q) === n.id; })) return 5;
    if (held.some((x) => { const g = C.quests.get(x.id)?.goal; return !!g && "kill" in g && (g.kill.npc === n.id || n.countsAs === g.kill.npc); })) return 4;
    if (nextGuide()?.giver === n.id || isPupil(m, n.id)) return 3;
    if (held.some((x) => C.quests.get(x.id)?.giver === n.id)) return 2;
    return !n.beast && C.quests.find((q) => q.giver === n.id && !q.askTopic && game.questOpen(p, q) && m.exp >= (q.minExp ?? 0)) ? 1 : 0;
  };
  return game.npcsAt(p.x, p.y).map((n) => ({ ...n, tie: tie(n.def) })).sort((a, b) => b.tie - a.tie);
}
/** Everybody here, as a menu. */
function folkChips(): void {
  const p = me(), folk = folkBy(p), chip = (n: (typeof folk)[number]): Chip => ({ label: npcLabel(n.def), cls: "person", pin: pinOfNpc(n.def), onTap: () => { menuTitle = n.def.name; npcChips(n.def); } });
  menuTitle = tr("這裡的人");
  setChips([...sec(tr("跟你有關"), folk.filter((n) => n.tie).map(chip)), ...sec(tr("其他人"), folk.filter((n) => !n.tie && !n.def.beast).map(chip)), ...sec(tr("野獸"), folk.filter((n) => !n.tie && n.def.beast).map(chip)),
    ...sec(tr("玩家"), [...game.players.values()].filter((o) => o.id !== ME && o.x === p.x && o.y === p.y && o.character && !o.gone).map((o) => ({ label: o.character!.name, cls: "person", onTap: () => playerChips(o.id) }))), back]);
}
/** A line of text whose parts can be tapped. */
function tapRow(label: string, parts: { text: string; pin?: number; dir?: string; say?: string; pic?: string; foe?: boolean; onTap: () => void }[], cls: string): HTMLParagraphElement {
  const p = out(label, cls);
  for (const it of parts) {
    const b = document.createElement("span");
    b.className = "tapword"; if (it.pin) b.dataset.pin = String(it.pin);
    if (it.pic) { const f = document.createElement("i"); f.className = it.foe ? "face foe" : "face"; f.setAttribute("aria-hidden", "true"); f.style.backgroundPosition = it.pic; b.append(f); }
    if (it.dir) { const d = document.createElement("b"); d.className = "dir"; d.textContent = locale() === "en" ? it.dir[0].toUpperCase() : it.dir; b.append(d); }
    if (it.text) b.append(it.text); else b.classList.add("bare");
    if (it.say) b.setAttribute("aria-label", it.say);
    b.setAttribute("role", "button");
    b.tabIndex = 0;
    b.onclick = (e) => { e.stopPropagation(); it.onTap(); };
    b.onkeydown = (e) => { if (e.key === "Enter") it.onTap(); };
    p.append(b);
  }
  return p;
}


/** Offers 說出來 / 做出來 chips for a line of Chinese that is not a command; false when it is not such a line. */
function offerSayDo(input: string): boolean {
  const t = input.trim();
  if ([...t].length > 40 || /^[\x00-\x7f]+$/.test(t)) return false;
  setChips([
    { label: tr("說出來：「{0}」", [...t].slice(0, 8).join("")), cls: "primary", onTap: () => run(`say ${t}`) },
    { label: tr("做出來：{0}", [...t].slice(0, 8).join("")), onTap: () => run(`emote ${t}`) },
    ...askPeople(t),
    back,
  ]);
  return true;
}

/** What this person makes of you, and what players taught him (rules/kin.ts). */
function knowsYou(n: NpcDef): string {
  const mem = memoriesOf(game, n.id, ME), f = feeling(game, n.id, ME), arts = game.lives[n.id]?.arts ?? [];
  return (mem.length ? tr("\n他記得：{0}。", mem.slice(-3).map((x) => deedText(x)).join(tr("；"))) : "") + (f === "+" ? tr("\n他把你當朋友。") : f === "-" ? tr("\n他看你的眼神帶著怨氣。") : "")
    + (arts.length ? tr("\n有人教過他：{0}。", arts.map((x) => tr("{0} {1} 級（{2}教的）", skillName(x.skill), x.lv, x.by)).join(tr("、"))) : "");
}
/** Looks at something; false when there is nothing of that name here. */
function look(target: string): boolean {
  const p = me();
  const t = target.trim();
  if (t === "me" || t === "自己" || t === p.character?.name) { out(describeCharacter(p.character!)); return true; }
  for (const other of game.players.values()) {
    if (other.character?.name === t && !other.gone && other.x === p.x && other.y === p.y) { out(describeCharacter(other.character)); return true; }
  }
  const npc = game.findNpc(p, t);
  if (npc) {
    const f = game.fighter(npc.s.id);
    out(tr("{0}\n{1}{2}", npcLabel(npc.def), npc.def.desc, (f ? tr("\n看起來{0}。", f.m.faint ? tr("暈過去了") : healthWord(f.m.qi)) : "") + knowsYou(npc.def)));
    return true;
  }
  const scene = game.scenes.get(key(p.x, p.y));
  if (scene && t in scene.details) { out(scene.details[t]); return true; }
  const d = Object.entries(DIRS).find(([id, dir]) => t === id || t === dir.en || t === dir.zh);
  if (d) {
    const tile = C.tiles.get(game.world.get(p.x + d[1].dx, p.y + d[1].dy));
    out(tr("{0}邊是{1}。", tr(d[1].zh), tile?.name ?? tr("一片模糊")));
    return true;
  }
  out(tr("你要看什麼？"), "err");
  return false;
}

function inventory(): void {
  const m = me().martial!;
  const inv = Object.entries(me().inventory).filter(([, n]) => n > 0);
  const mark = (id: string) => (m.wield === id ? tr("（拿著）") : isWorn(m, id) ? tr("（穿著）") : "");
  const inside = (id: string) => {
    const b = Object.entries(me().bags?.[id] ?? {});
    return b.length ? tr("（裡面：{0}）", b.map(([x, k]) => `${C.items.get(x)?.name ?? x} × ${k}`).join("、")) : "";
  };
  out((inv.length ? tr("你身上帶著：\n{0}", inv.map(([id, n]) => `  ${C.items.get(id)?.name ?? id} × ${n}${mark(id)}${inside(id)}`).join("\n")) : tr("你身上沒有物品。"))
    + tr("\n  錢：{0}", formatMoney(m.money)), "box");
}

function questView(): void {
  const log = me().martial!.quests;
  const held = actives(log).filter((x) => C.quests.has(x.id));
  const isStory = (id: string) => !!C.quests.get(id)?.askTopic;
  const done = Object.entries(log?.done ?? {}).filter(([id]) => !isStory(id)).map(([id, n]) => `${C.quests.get(id)?.name ?? id}${n > 1 ? ` ×${n}` : ""}`);
  const stories = Object.keys(log?.done ?? {}).filter(isStory).map((id) => C.quests.get(id)!.name);
  // stories in this world (their teller lives here): how many are left to find, never which
  const here = C.quests.filter((x) => !!x.askTopic && game.npcs.has(x.giver)).length;
  out((held.length ? tr("手上任務：\n{0}", held.map((x) => { const q = C.quests.get(x.id)!; return tr("  「{0}」（{1}）{2}\n    {3}", q.name, C.npcs.get(q.giver)?.name ?? "", game.questReady(me(), x) ? tr("✓ 可交差") : "", game.goalOf(q, x.progress, me().martial)) + pointers(q, x).replace(/\n/g, "\n    "); }).join("\n"))
    : tr("你手上沒有任務。找人問問「任務」，例如：問王教頭任務。"))
    + (done.length ? tr("\n做過：{0}", done.join("、")) : "")
    + (stories.length ? tr("\n江湖奇遇：{0}", stories.join("、")) : "")
    + (here > stories.length ? tr("\n（這個江湖還有 {0} 段奇遇，藏在人們的話裡。）", here - stories.length) : ""), "box");
}

/** What a thing adds: 「攻擊 +5%、閃避 +3%」. */
function givesText(g: Gives): string {
  return [g.attack && tr("命中 +{0}%", g.attack), g.dodge && tr("閃避 +{0}%", g.dodge), g.parry && tr("招架 +{0}%", g.parry)].filter(Boolean).join(tr("、"));
}
const slotName = (it: ItemDef) => ({ body: tr("身"), head: tr("頭"), feet: tr("腳"), charm: tr("佩") })[slotOf(it)];
function identify(id: string): void {
  const it = C.items.get(id);
  if (!it) return;
  if (!me().inventory[id] && !Object.keys(game.ground.get(`${me().x},${me().y}`) ?? {}).includes(id)) { out(tr("你身邊沒有這樣東西。"), "err"); return; }
  const lines = [`【${it.name}】`];
  if (it.desc) lines.push(`  ${it.desc}`);
  if (it.weapon) lines.push(tr("  兵器：配合{0}使用，傷害 +{1}", C.skills.find((s) => !s.basic && s.weapon === it.weapon!.kind)?.name ?? it.weapon.kind, it.weapon.damage));
  if (it.armor !== undefined) lines.push(tr("  護甲（{0}）：受傷減 {1}", slotName(it), it.armor));
  if (it.gives) lines.push(`  ${givesText(it.gives)}`);
  if (it.leaves) lines.push(tr("  打中了，有時會讓對手{0}", C.conditions.get(it.leaves.id)?.name));
  for (const [t, n] of Object.entries(it.against ?? {})) lines.push(tr("  對{0}傷害 +{1}%", tr(t), n));
  if (it.drinks) lines.push(tr("  打中了，傷害的 {0}% 化成自己的氣", it.drinks));
  if (it.shuns?.length) lines.push(tr("  不怕：{0}", it.shuns.map((x) => C.conditions.get(x)?.name ?? x).join(tr("、"))));
  const set = C.sets.get(it.set ?? "");
  if (set) lines.push(tr("  套裝「{0}」：{1}", set.name, C.items.filter((x) => x.set === set.id && !x.base).map((x) => x.name).join("、")),
    ...set.steps.map((x) => tr("    {0} 件：{1}", x.n, givesText(x.gives))));
  const next = temperOf(id);
  if (next) lines.push(tr("  可以淬煉成{0}：{1} {2} 塊，{3}，成功 {4}%", next.to.name, C.items.get(ORE)?.name, next.ore, formatMoney(next.money), Math.round(next.chance * 100)));
  const f = it.food;
  if (f) {
    const parts = [f.qi && tr("氣 +{0}", f.qi), f.jing && tr("精 +{0}", f.jing), f.heal && tr("醫傷 {0}", f.heal), f.cure && tr("解{0}", C.conditions.get(f.cure)?.name ?? f.cure),
      f.condition && tr("會{0}", C.conditions.get(f.condition.id)?.name ?? f.condition.id),
      f.meal && C.meals.get(f.meal) && tr("飽食加成「{0}」", C.meals.get(f.meal)!.name)].filter(Boolean);
    lines.push(tr("  食用：{0}", parts.join("、")));
  }
  if (it.book) lines.push(tr("  書：讀了可以把{0}練到 {1} 級（讀書識字要 {2} 級）", C.skills.get(it.book.skill)?.name, it.book.max, it.book.literate));
  if (it.container) lines.push(tr("  可以裝 {0} 件東西", it.container));
  if (it.liquid) lines.push(tr("  可以裝 {0} 口水或者酒", it.liquid));
  if (it.key) lines.push(tr("  可以開鎖和鎖門"));
  if (it.spirit) lines.push(tr("  靈石：修士握在手裡運功，可吸收 {0} 點真元；修士之間也拿它當錢用", it.spirit));
  if (it.charm) lines.push(tr("  符：修士用 {0} 真元催動{1}", it.charm.neili, [it.charm.stun && tr("，定住敵人 {0} 招", it.charm.stun), it.charm.dmg && tr("，燒傷敵人 {0} 氣", it.charm.dmg), it.charm.heal && tr("，回 {0} 氣", it.charm.heal), it.charm.ward && tr("，{0} 招內受傷減半", it.charm.ward), it.charm.recall && tr("，遁回城隍廟")].filter(Boolean).join("")));
  if (it.wading) lines.push(tr("  戴在身上，水會向兩邊分開，可以在水上走"));
  if (it.grounds) lines.push(tr("  佩在身上，大風吹不動"));
  if (it.steady) lines.push(tr("  佩在身上，不會迷路（喝醉了也不會走錯）"));
  if (it.oil) lines.push(tr("  動手以前抹在兵器上：對{0}傷害 +{1}%，約 {2} 分鐘", Object.keys(it.oil.against).map((t) => tr(t)).join(tr("、")), Math.max(...Object.values(it.oil.against)), Math.round(it.oil.ticks * TICK_MS / 60000)));
  if (it.wild) { const g = growsWhere(id), made = C.recipes.list().filter((r) => r.inputs[id] && knows(me().martial, r)).map((r) => C.items.get(r.output.item)!.name); if (g?.region) lines.push(tr("  產地：{0}的野外", tr(LAND.regions.find((r) => r.id === g.region)!.name))); if (made.length) lines.push(tr("  拿來做：{0}", [...new Set(made)].join(tr("、")))); }
  if (it.places) lines.push(tr("  可以放在地上建造（{0}）", C.tiles.get(it.places)?.name ?? it.places));
  lines.push(tr("  價值：{0}", it.price ? formatMoney(it.price) : tr("不值錢")));
  out(lines.join("\n"), "box");
}

function boardView(id?: number): void {
  if (!game.world.placeAt(me().x, me().y)?.text?.board) { out(tr("這裡沒有留言箱。"), "err"); return; }
  if (id !== undefined && !game.board.some((x) => x.id === id)) { out(tr("沒有這張字條。"), "err"); return; }
  // the box opens as a sheet (owner 2026-12-18: 「read list 可以直按 popup 睇？」): the list, newest first, each a tap; a note
  // shows with the developer's answers under it in the public world, like comments under an issue
  openNotes(id);
}

const noteStatus = (id: number) => { const r = game.public ? FEEDBACK_REPLIES[id] : undefined; return r?.length ? tr(r[r.length - 1].status) : ""; };
function openNotes(id?: number): void {
  const body = $("noteBody");
  body.replaceChildren();
  const el = (tag: string, cls: string, text: string) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  $("noteLabel").textContent = tr(boxName(game));
  const n = id !== undefined ? game.board.find((x) => x.id === id) : undefined;
  $("noteBack").hidden = !n;
  if (n) {
    const t = el("div", "note-title", "");
    if (n.kind) t.append(el("span", `note-kind k-${n.kind}`, tr(n.kind)));
    t.append(tr("第 {0} 號・{1}", n.id, n.title));
    body.append(t, el("div", "note-meta", tr("{0}・{1}", n.author, formatClock(n.time))),
      el("div", "note-text", n.text));
    for (const r of game.public ? FEEDBACK_REPLIES[n.id] ?? [] : []) {
      const d = el("div", "note-reply", "");
      d.append(el("span", "note-status", tr(r.status)), el("span", "note-meta", tr("開發者・{0}", r.date)), el("div", "note-text", r.text));
      body.append(d);
    }
    if (game.public && !(FEEDBACK_REPLIES[n.id] ?? []).length) body.append(el("div", "note-meta", tr("開發者還沒有回覆。")));
  } else if (!game.board.length) {
    body.append(el("div", "note-meta", tr("箱裡還是空的。按「投字條…」寫第一張。")));
  } else {
    for (const x of [...game.board].reverse()) {
      const row = document.createElement("button");
      row.className = "note-row";
      const st = noteStatus(x.id);
      const head = el("span", "note-head", "");
      if (x.kind) head.append(el("span", `note-kind k-${x.kind}`, tr(x.kind)));
      head.append(x.title);
      row.append(el("span", "note-no", `${x.id}`), head, ...(st ? [el("span", "note-status", st)] : []),
        el("span", "note-meta", x.author));
      row.onclick = () => openNotes(x.id);
      body.append(row);
    }
  }
  showMain();
  $("noteSheet").hidden = false;
  placeSheet($("noteSheet"));
  body.scrollTop = 0;
}
$("noteClose").onclick = () => { $("noteSheet").hidden = true; };
$("noteSheet").addEventListener("click", (e) => { if (e.target === $("noteSheet")) $("noteSheet").hidden = true; });
$("noteBack").onclick = () => openNotes();
$("notePost").onclick = () => { $("noteSheet").hidden = true; openBox(); };

function fingerView(name: string): void {
  const o = [...game.players.values()].find((x) => x.character && (x.name === name || x.id === name));
  if (!o?.character || !o.martial) { out(tr("沒有這個玩家。"), "err"); return; }
  const m = o.martial;
  const master = m.master ? C.npcs.get(m.master) : undefined;
  out(tr("{0}{1}　【{2}】{3}", o.nick ? `「${o.nick}」` : "", o.name, rankOf(m.exp, m), master ? tr("　{0}（師父：{1}）", familyOf(master), teachersOf(m).map((id) => C.npcs.get(id)!.name).join(tr("、"))) : "")
    + tr("\n  名聲：{0}", virtueName(m.virtue))
    + (degreeNames(m) ? tr("\n  功名：{0}", degreeNames(m)) : "")
    + tr("{0}", o.clan ? tr("\n  幫派：{0}{1}", o.clan, game.clans.get(o.clan)?.leader === o.id ? tr("（幫主）") : "") : "")
    + tr("{0}{1}", o.praise?.length ? tr("\n  得到 {0} 人稱讚", o.praise.length) : "", o.character.desc ? `\n  ${o.character.desc}` : ""), "box");
}

function clanView(): void {
  const mine = me().clan ? game.clans.get(me().clan!) : undefined;
  const all = [...game.clans.values()];
  const name = (id: string) => game.players.get(id)?.name ?? id;
  out((mine ? tr("你的幫派：「{0}」　幫主：{1}\n  幫眾：{2}\n", mine.name, name(mine.leader), mine.members.map(name).join("、")) : tr("你未有幫派。（clan create <名> 開幫，要五十兩）\n"))
    + (all.length ? tr("江湖上的幫派：{0}", all.map((c) => tr("「{0}」({1}人)", c.name, c.members.length)).join("、")) : tr("江湖上還沒有人開幫。")), "box");
}

let gainBase: { exp: number; pot: number; skills: Record<string, number> } | null = null;
function gainView(): void {
  const m = me().martial!;
  const now = { exp: m.exp, pot: m.pot, skills: Object.fromEntries(Object.entries(m.skills).map(([id, s]) => [id, s.lv * 10000 + s.pts])) };
  if (gainBase) {
    const sign = (n: number) => `${n >= 0 ? "+" : ""}${n}`;
    const lines = [tr("經驗：{0}", sign(now.exp - gainBase.exp)), tr("潛能：{0}", sign(now.pot - gainBase.pot))];
    for (const [id, v] of Object.entries(now.skills)) {
      const was = gainBase.skills[id] ?? 0;
      if (v !== was) {
        const lv = Math.floor(v / 10000) - Math.floor(was / 10000);
        lines.push(tr("{0}：{1}", skillName(id), lv ? tr("+{0} 級", lv) : tr("有進步")));
      }
    }
    out(tr("從上次 gain 到現在：\n  {0}", lines.join("\n  ")), "box");
  } else out(tr("開始記錄你的進度，過一陣子再打 gain 看看。"), "sys");
  gainBase = now;
}

/** 說明: a list of pages (chips), or one page. */
function helpView(topic?: string): void {
  if (topic) {
    const t = helpTopic(topic.trim());
    if (!t) { out(tr("沒有「{0}」這一頁。說明有：{1}", topic, HELP_TOPICS.map((x) => tr(x.title)).join("、")), "err"); return; }
    const page = out(`【${tr(t.title)}】\n${t.lines.map((l) => `• ${tr(l)}`).join("\n")}`, "box");
    logEl.scrollTop = page.offsetTop - logEl.offsetTop - 8; // a long page is read from its title down
    return;
  }
  out(tr("說明分成幾頁，按下面的按鈕或打 help <頁名> 看：\n{0}\n（例如 help 武功）", HELP_TOPICS.map((x) => tr(x.title)).join("、")), "box");
  setChips([...HELP_TOPICS.map((t) => ({ label: tr(t.title), onTap: () => helpView(t.id) })), back]);
  stayChips = true;
}

// ---------- 引導劇情: what to do next ----------
/** The next step of the newcomer's story this world can give, or undefined when all are done. */
function nextGuide() {
  const p = me();
  if (!p?.martial) return undefined;
  return C.quests.filter((q) => q.guide !== undefined).sort((a, b) => a.guide! - b.guide!).find((q) => game.questOpen(p, q));
}
/** Where 帶路 takes you now: the quest's target while it is unfinished, else who to report to, else the next guide giver. */
/** The nearest place in the wild to dig `item` from: a cell to stand on, and which way to dig (newcomer playtest 2026-12-22:
 *  「出城挖材料」 left one in the shop with nothing red to press). Kept while you stand still. */
let digSpotFor = "", digSpot: { x: number; y: number; name: string; dig: DirId } | undefined;
function nearestDig(item: string): typeof digSpot {
  const p = me(), key = `${p.x},${p.y},${item},${p.inventory[item] ?? 0},${game.world.seed}`;
  if (key === digSpotFor) return digSpot;
  digSpotFor = key; digSpot = undefined;
  let tries = 0;
  for (let r = 0; r <= 60 && tries < 12; r++) for (let dx = -r; dx <= r && tries < 12; dx++) for (const dy of new Set([r - Math.abs(dx), Math.abs(dx) - r])) {
    const x = p.x + dx, y = p.y + dy;
    if (game.world.placeAt(x, y)?.place || game.world.isTown(x, y) || !canStep(p, game.world.get(x, y)) || !quiet(x, y)) continue;
    const dig = (Object.keys(DIRS) as DirId[]).find((d) => { const t = C.tiles.get(game.world.get(x + DIRS[d].dx, y + DIRS[d].dy)); return t?.drop === item && diggable(x + DIRS[d].dx, y + DIRS[d].dy); });
    if (!dig) continue;
    tries++;
    if (r && !pathStep(p.x, p.y, x, y, Math.max(WALK_SPAN, r + 8))) continue;
    return (digSpot = { x, y, name: tr(C.tiles.get(game.world.get(x + DIRS[dig].dx, y + DIRS[dig].dy))!.name), dig });
  }
  return undefined;
}
/** No beast that attacks lives by here (a newcomer sent to gather herbs walked into 狸力 and died, 2026-12-25). */
const quiet = (x: number, y: number): boolean => ![...game.npcs.values()].some((n) => !n.dead && Math.abs(n.x - x) + Math.abs(n.y - y) < 5 && C.npcs.get(n.id)?.aggressive);
let findFor = "", findSpot: { x: number; y: number; name: string; find: string } | undefined;
/** The nearest open ground where searching may turn up `item` (herbs in the grass), and nobody has found one lately. */
function nearestFind(item: string): { x: number; y: number; name: string; find: string } | undefined {
  const p = me(), key = `${p.x},${p.y},${item},${game.searched.size},${game.world.seed}`; if (key === findFor) return findSpot; findFor = key; findSpot = undefined; const likely = (x: number, y: number) => FINDS[game.world.get(x, y)]?.some(([id, c]) => id === item && c >= 0.2);
  for (let r = 0; r <= 30; r++) for (let dx = -r; dx <= r; dx++) for (const dy of new Set([r - Math.abs(dx), Math.abs(dx) - r])) {
    const x = p.x + dx, y = p.y + dy;
    if (game.world.isTown(x, y) || !canStep(p, game.world.get(x, y)) || !likely(x, y) || (game.searched.get(`${x},${y}`) ?? -Infinity) > game.time || !quiet(x, y)) continue;
    if (r && !pathStep(p.x, p.y, x, y, Math.max(WALK_SPAN, r + 8))) continue;
    return (findSpot = { x, y, name: tr("野外"), find: item });
  }
  return undefined;
}
/** Until this much 經驗 the way is still shown. */
const BEGINNER = 3000;
/** Until this much 指引 still walks one to what is in hand and to work near by (walked 2026-12-26: at 3,200 with one errand in hand there was no 指引 at all; 2026-12-27: past 8,000 only 話本 was left on it, with neighbours still waiting;
 *  past 20,000 the same again: two hundred taps in a circle at the storyteller's). To 一流. */
const SETTLED = 50_000;
/** Until this much the way that beats his is ringed in a fight. */
const RINGED = 8000;
/** Masters one has been led to: once is enough. */
const metMaster = new Map<string, string>();
/** After the newcomer's steps, up to this much 經驗, red still leads about the first town (walked 2026-12-25: at 467 the first errand from the storyteller, 84 steps off, was all there was
 *  to do, with 638 潛能 unspent and six people with work a few steps away). Farther off, one is only told the 座標 (owner 2026-12-22). */
const HOME_EXP = 1000, HOME_SPAN = 25;
const DRILL = "*drill";
/** Lessons: led to a teacher while there is 潛能 to spend and 精 to learn with; at his side until one of them runs out. */
function lessonTarget(): { x: number; y: number; name: string; learn?: string } | undefined {
  const p = me(), m = p.martial!;
  if (drill) return undefined;
  if (m.pot < 60 || m.jing.cur < m.jing.max * 0.3) return undefined;
  const t = trainTip(game, p, adviceCtx()), a = t?.acts[0];
  if (a?.line) return { x: p.x, y: p.y, name: a.label, learn: a.line };
  return a?.go && m.jing.cur >= m.jing.max * 0.6 && stepsTo(a.go) <= HOME_SPAN ? a.go : undefined;
}
const stepsTo = (t: { x: number; y: number }): number => { const p = me(), a = game.world.places.outside(p.x, p.y), b = game.world.places.outside(t.x, t.y); return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); };
/** Those whose work was looked at and not taken: not led to twice. */
const metWork = new Map<string, string>();
type Way = { x: number; y: number; name: string; dig?: DirId; learn?: string; find?: string };
/** Where the nearest of them stands. */
function npcSpot(id: string): { x: number; y: number; name: string } | undefined {
    const p = me();
    let best: { x: number; y: number; name: string } | undefined;
    let bd = Infinity;
    for (const n of game.npcs.values()) {
      const def = C.npcs.get(n.id);
      if ((n.id !== id && def?.countsAs !== id) || n.dead) continue;
      const d = Math.abs(n.x - p.x) + Math.abs(n.y - p.y);
      if (d < bd) { bd = d; best = { x: n.x, y: n.y, name: def?.name ?? id }; }
    }
    return best;
}
/** Where an errand in hand has one go next. */
function spotOf(a: { id: string; progress: number; stage?: number }, q: QuestDef): Way | undefined {
    const p = me();
    const g = q.goal;
    if ("kill" in g && a.progress < g.kill.count) return npcSpot(g.kill.npc);
    if ("bring" in g && amountOf(p.inventory, g.bring.item) < g.bring.count) { const at = nearestDig(g.bring.item) ?? nearestFind(g.bring.item); if (at) return at; }
    if ("visit" in g && !a.progress) { const r = game.world.places.findRoom(g.visit.room); if (r) return { ...r, name: g.visit.name }; }
    if ("tale" in g && !a.progress) { const k = g.tale.stages[a.stage ?? 0]?.room, r = k ? game.world.places.findRoom(k) : undefined; return r ? { ...r, name: q.name } : undefined; }
    if ("siege" in g && !a.progress) { const f = game.world.places.findRoom(g.siege.room); if (f) return { ...f, name: g.siege.name }; } // (walked 2026-12-27: the one errand in hand that said nothing of its place)
    if (!game.questReady(p, a)) return undefined; // a riddle of where to go stays one
    return npcSpot(closerOf(q));
}
/** Where red points: the way on or, with none, what an errand in hand has one do on this very spot, whatever one's 經驗 (walked 2026-12-27: from 3,000 on, one who had come to where the herbs grow or
 *  the iron lies was not told to search or dig, and 指引 sent him off to the next person and back again, thirty times). */
const pointTo = (): Way | undefined => guideTarget() ?? hereToDo();
function hereToDo(): Way | undefined {
  const p = me(), m = p?.martial; if (!m || m.fight || m.battle) return undefined;
  // something to be learnt, and he who teaches it is here: the lesson itself, not 指引 and then the lesson (walked as a newcomer 2026-12-29)
  if (actives(m.quests).some((a) => { const q = C.quests.get(a.id); return !!q && "skill" in q.goal && !game.questReady(p, a); }) && m.exp < BEGINNER && !m.busy) { const x = trainTip(game, p, adviceCtx())?.acts[0]; if (x?.line && !x.go) return { x: p.x, y: p.y, name: x.label, learn: x.line }; }
  for (const a of actives(m.quests)) {
    const q = C.quests.get(a.id); if (!q || game.questReady(p, a) || !("bring" in q.goal || "kill" in q.goal)) continue;
    const at = spotOf(a, q); if (!at || at.x !== p.x || at.y !== p.y) continue;
    if (at.find || at.dig) return at;
    // (a foe far beyond one is not pressed upon him)
    const him = "kill" in q.goal ? game.npcsAt(p.x, p.y).find((n) => n.def.name === at.name) : undefined, f = him && game.fighter(him.s.id);
    if (f && gapOf(game.fighter(ME)!, sized(game, p, f)) <= 1.5) return at;
  }
  return undefined;
}
function guideTarget(): Way | undefined {
  const p = me();
  const m = p?.martial;
  if (!m) return undefined;
  const step = actives(m.quests).find((x) => C.quests.get(x.id)?.guide !== undefined);
  if (step) return spotOf(step, C.quests.get(step.id)!);
  const next = nextGuide();
  if (next) return npcSpot(next.giver);
  const at = `${p.x},${p.y}`, home = m.exp < HOME_EXP;
  if (m.exp < BEGINNER) {
    // what is in hand and near by, first of all what is done; what cannot be dug up or beaten yet is left to him
    for (const a of actives(m.quests)) {
      const q = C.quests.get(a.id); if (!q) continue;
      const ready = game.questReady(p, a), foe = "kill" in q.goal && !ready ? game.npcs.get(q.goal.kill.npc) : undefined, him = foe && game.fighter(foe.id);
      if (!ready && !("kill" in q.goal || "bring" in q.goal)) continue;
      if (him && p.martial!.qi.cur < p.martial!.qi.max * 0.7) continue; // get one's breath back first
      // (with much 潛能 still unspent and a master to go to, only what is easy: walked 2026-12-26, both hard bouts were lost with 900 of it in hand)
      if (him && gapOf(game.fighter(ME)!, sized(game, p, him)) > (m.master && m.pot >= 200 && trainTip(game, p, adviceCtx()) ? 0.67 : 1.5)) continue;
      const t: Way | undefined = ready ? npcSpot(closerOf(q)) : spotOf(a, q);
      if (t && stepsTo(t) <= (t.dig ? 60 : HOME_SPAN) && (ready || foe || t.dig || t.find)) return t;
    }
    // a sword just earned, or a coat, still in the bag
    const wear = home && gearTip(game, p, adviceCtx())?.acts.find((x) => x.line); if (wear) return { x: p.x, y: p.y, name: wear.label, learn: wear.line };
  }
  // lessons go on after that, as long as one's 潛能 lies unspent and a teacher is near
  if (m.exp < BEGINNER) { const l = lessonTarget(); if (l) return l; }
  // the 主線 goes on close by: there first
  if (m.exp < BEGINNER) {
    const a = mainOf(), s = a?.to?.npc && !("master" in a.now.step.want) ? npcSpot(a.to.npc) : undefined, k = `main:${a?.now.step.id}:${a?.to?.npc}`;
    if (s && stepsTo(s) <= HOME_SPAN && (!metWork.has(k) || metWork.get(k) === at)) { if (`${s.x},${s.y}` === at) metWork.set(k, at); return s; }
  }
  // then someone who would take one in, if there is one in the town (walked 2026-12-23: with 500 經驗 nobody said where a master is to be found)
  if (!m.master && m.exp < BEGINNER) {
    const x = masters(game, p)[0], s = x && x.d <= 15 ? npcSpot(x.n.id) : undefined;
    if (s && (!metMaster.has(x!.n.id) || metMaster.get(x!.n.id) === at)) { if (`${s.x},${s.y}` === at) metMaster.set(x!.n.id, at); return s; }
  }
  if (home && actives(m.quests).length < QUEST_MAX) for (const w of nearWork(game, p, 6)) {
    // one who waits for something else first has no more to give
    if (actives(m.quests).some((x) => { const q = C.quests.get(x.id); return !!q && (q.giver === w.n.id || closerOf(q) === w.n.id); })) continue;
    const s = stepsTo(w) <= HOME_SPAN ? npcSpot(w.n.id) : undefined;
    if (!s || (metWork.has(w.quest) && metWork.get(w.quest) !== at)) continue;
    if (`${s.x},${s.y}` === at) metWork.set(w.quest, at);
    return s;
  }
  // nothing to run for just now, and one's master is here: the rest of the 潛能, in one go
  if (m.exp < BEGINNER && !drill && !m.busy && m.pot >= 60 && trainTip(game, p, adviceCtx()) && drillSkill()) return { x: p.x, y: p.y, name: tr("閉門苦練"), learn: DRILL };
  if (actives(m.quests).length) return undefined; // the rest is for finding out
  // the newcomer's steps done, the main stories carry on (owner 2026-12-21: 「大劇情起點要與新手任務接上」): to the
  // storyteller while no book is followed, then to the next chapter of the first book that has one
  const followed = Object.keys(m.sagas ?? {}).filter((id) => C.sagas.has(id));
  // (owner 2026-12-22: 「給坐標比帶路好」) the chapters themselves are found by their 座標, not walked to
  if (!followed.length) { const t = C.npcs.list().find((n) => n.sagas); return t ? npcSpot(t.id) : undefined; }
  return undefined;
}
/** The 主線 (rules/mainline.ts): where it goes on, for the line above the buttons, the page and the maps. Worked out again only when something of it has changed. */
let mainFor = "", mainAt: ReturnType<typeof mainLook>;
function mainLook() {
  const p = me(), m = p.martial!, now = mainNow(p); if (!now) return undefined;
  const w = now.step.want, first = nextGuide() ?? actives(m.quests).map((x) => C.quests.get(x.id)).find((q) => q?.guide !== undefined), ways = mainWays(game, p);
  const spot = (x: number, y: number) => game.world.places.outside(x, y);
  let to: { x: number; y: number; name: string; npc?: string } | undefined;
  if (ways[0]) to = { x: ways[0].x, y: ways[0].y, name: C.npcs.get(ways[0].npc)!.name, npc: ways[0].npc };
  else if ("master" in w) { const n = masters(game, p)[0], s = n && npcSpot(n.n.id); if (s) to = { ...spot(s.x, s.y), name: s.name, npc: n!.n.id }; }
  else if ("lives" in w) {
    const l = nextLife(), nx = l && !l.begin && (l.ahead > 1 ? sagaNext(l.s.id) : undefined), r = l && !l.begin && game.world.places.findRoom(nx ? nx.room : l.s.chapters[l.ch]!.room), t = C.npcs.list().find((n) => n.sagas), s = t && npcSpot(t.id);
    if (r) to = { ...spot(r.x, r.y), name: roomLabel(nx ? nx.room : l!.s.chapters[l!.ch]!.room) }; else if (s) to = { ...spot(s.x, s.y), name: s.name, npc: t!.id };
  }
  else if ("saga" in w) {
    const id = Object.keys(m.sagas ?? {}).find((x) => C.sagas.has(x) && sagaNext(x)), nx = id ? sagaNext(id) : undefined, r = nx && game.world.places.findRoom(nx.room), t = C.npcs.list().find((n) => n.sagas), s = t && npcSpot(t.id);
    if (r) to = { ...spot(r.x, r.y), name: roomLabel(nx!.room) }; else if (s) to = { ...spot(s.x, s.y), name: s.name, npc: t!.id };
  }
  // the newcomer's own steps are the way there, as long as they last
  const guide = now.quest && ["wake", "guard"].includes(now.step.id) ? first : undefined;
  return { now, ways, to: guide ? undefined : to, guide };
}
function mainOf(): typeof mainAt {
  const p = me(), m = p?.martial; if (!m || p.dream) return undefined;
  const k = `${p.x},${p.y}|${m.exp}|${m.lives?.length ?? 0}|${m.master ?? ""}${m.tutors?.length ?? 0}|${JSON.stringify(m.sagas ?? {})}|${actives(m.quests).map((x) => x.id + x.progress + (x.stage ?? "")).join()}|${Object.keys(m.quests?.done ?? {}).length}|${Math.floor(game.time / 20)}|${game.world.seed}`;
  if (k !== mainFor) { mainFor = k; mainAt = mainLook(); }
  return mainAt;
}
/** What it asks for now, in a few words. */
function mainWord(a: NonNullable<typeof mainAt>): string {
  const { now, to } = a, go = to ? tr("去找{0}，{1}", to.name, bearing(to.x, to.y)) : "";
  if (a.guide) return a.guide.name;
  if (now.held) return tr("「{0}」正在辦", now.quest!.name);
  if (now.short) return tr("約 {0} 級去才合適（現在約 {1} 級）", levelAt(now.short), levelAt(me().martial!.exp));
  const early = now.of && !a.ways.some((r) => r.ask) ? mainNext(me()) : undefined; if (early) return tr("問過 {0}/{1} 個人", now.have, now.of!) + tr("，") + tr("約 {0} 級去才合適（現在約 {1} 級）", early.lv, levelAt(me().martial!.exp));
  const there = to && !to.npc ? tr("去{0}，{1}", to.name, bearing(to.x, to.y)) : go;
  // one of those asked for is in hand: that, and not somebody else
  const vol = "volume" in now.step.want ? C.longlife.get(now.step.want.volume)?.notes : undefined, busy = vol && actives(me().martial!.quests).map((x) => C.quests.get(x.id)).find((q) => q && vol.some((n) => n.quest === q.id));
  if (busy) return tr("問過 {0}/{1} 個人", now.have, now.of) + tr("，") + tr("「{0}」正在辦", busy.name);
  if (now.of) return tr("問過 {0}/{1} 個人", now.have, now.of) + (there ? tr("，") + there : "");
  if ("saga" in now.step.want) return there;
  return go;
}
function mainBar(): void {
  wayLine();
  const el = $("mainline"), p = game?.players.get(ME), m = p?.martial, a = !wizard && p?.character && m && !p.dream && !m.fight && !m.battle && !m.night && view !== "chat" ? mainOf() : undefined;
  el.hidden = !a; if (!a) return;
  const [b, s] = [el.querySelector("b")!, el.querySelector("span")!], name = tr("主線・{0}", tr(a.now.step.name)), word = mainWord(a);
  if (b.textContent !== name) b.textContent = name; if (s.textContent !== word) s.textContent = word;
}
/** 主線: why one is here, what one is to do, what comes next and where; and the way come so far. */
function mainPage(): void {
  const p = me(), m = p.martial!, a = mainOf(); tapLabel = ""; menuTitle = tr("主線"); sheetResult = "";
  if (!a) { popNote = tr(C.parts.get("done")!.aim); setChips([{ label: tr("走過的路"), onTap: mainPast }, back]); return; }
  const { now, ways, to, guide } = a, q = now.quest;
  // (a bare name does not say what one would want of him: owner 2026-12-31: 「練武的人，找老婆婆做什麼？」, 「現在問的都不貼題」)
  const lv = levelAt(m.exp), later = ways.some((r) => r.ask) ? undefined : mainNext(p);
  const whys = ways.map((r) => (r.ask ? "\n" + tr("問{0}：「{1}」", C.npcs.get(r.of ?? r.npc)!.name, tr(r.ask)) : "")).join("");
  const next = guide ? tr("➤ 眼前先做「{0}」。", guide.name)
    : now.held ? tr("➤ 「{0}」：{1}", q!.name, game.goalOf(q!, actives(m.quests).find((x) => x.id === q!.id)!.progress, m)) + placeOf(q!)
    : now.short ? tr("➤ 這一步約 {0} 級去才合適，你現在約 {1} 級{2}。想現在就去也可以。或者先做這些，正合你的等級：", levelAt(now.short), lv, levelAt(now.short) - lv >= FAR ? tr("，差得很遠") : "")
    : "lives" in now.step.want ? tr("➤ 問過 {0}/{1} 個人了。", now.have, now.of) + lifeWord() + (to ? "\n" + tr("➤ 下一站：{0}，座標 {1}（{2}）。", to.name, coordText(to.x, to.y), bearing(to.x, to.y)) : "")
    : now.of ? later ? tr("➤ 下一個要問的是{0}，約 {1} 級去才合適（你現在約 {2} 級），想早去也可以。這幾件事正合你的等級：", C.npcs.get(later.npc)!.name, later.lv, lv) : tr("➤ 每個人都有一句話，你想問他。替他把事辦完，他就答你（{0}/{1}）。", now.have, now.of) + whys
    // (where, and then why: a place alone says nothing of what one is to do there)
    : (to ? tr("➤ 去找{0}：座標 {1}（{2}）。", to.name, coordText(to.x, to.y), bearing(to.x, to.y)) : "") + whys + "\n" + tr(now.step.say);
  // (what to do next stands first: at the foot of the page it was below the fold)
  popNote = tr("〔{0}　{1}〕", tr(now.part.name), tr(now.step.name)) + "\n" + next.replace(/^\n/, ""); { const lag = lagWord(m); if (lag) popNote += "\n" + lag; }
  const chips: Chip[] = [];
  if (guide) { const t = guideTarget(); chips.push(t && !(t.x === p.x && t.y === p.y) ? { label: tr("帶路→{0}", t.name), cls: "primary", onTap: () => { showMain(); leadWay(t); } } : { label: tr("指引"), cls: "primary", onTap: () => run("guide") }); }
  else if (now.held) chips.push({ label: `${q!.name}…`, cls: "primary", onTap: () => questOne(q!.id) });
  else if ("master" in now.step.want) chips.push(...masters(game, p).slice(0, 4).flatMap((x): Chip[] => { const s = npcSpot(x.n.id); return s ? [{ label: `${x.n.name}${tr("・")}${stepsTo(s) ? tr("{0} 步", stepsTo(s)) : tr("這裡")}`, cls: "primary", onTap: () => { showMain(); if (stepsTo(s) || s.x !== p.x || s.y !== p.y) leadWay(s); else { menuTitle = x.n.name; npcChips(x.n); } } }] : []; }));
  else if ("saga" in now.step.want || "lives" in now.step.want && !now.short) {
    const books = Object.keys(m.sagas ?? {}).some((id) => C.sagas.has(id)), l = "lives" in now.step.want ? nextLife() : undefined, t = C.npcs.list().find((n) => n.sagas), z = t && npcSpot(t.id);
    if (z && (l ? l.begin : !books)) chips.push(z.x === p.x && z.y === p.y ? { label: tr("話本…"), cls: "primary", onTap: () => openSagas() } : { label: tr("帶路→{0}", t!.name), cls: "primary line", onTap: () => { showMain(); leadWay(z); } });
    if (books && !(l?.begin && z && z.x === p.x && z.y === p.y)) chips.push({ label: tr("話本…"), cls: l?.begin ? "" : "primary", onTap: () => openSagas() });
  }
  else {
    const go = (r: Rumour, early = false): Chip => { const n = C.npcs.get(r.npc)!, s = game.npcs.get(r.npc)!; return { label: (early ? tr("現在就去・") : "") + `${n.name}${tr("・")}${!early && (later || now.short) ? tr(r.quest.name) + tr("・") : ""}${stepsTo(s) ? tr("{0} 步", stepsTo(s)) : tr("這裡")}`, cls: early ? "" : "primary", onTap: () => { if (s.x === p.x && s.y === p.y) { menuTitle = n.name; npcChips(n); } else { showMain(); openAtlas(r); } } }; };
    chips.push(...ways.map((r) => go(r)), ...(later || now.short ? mainWays(game, p, 2, true).filter((r) => !ways.some((w) => w.npc === r.npc)).map((r) => go(r, true)) : []));
    if ("lives" in now.step.want) chips.push({ label: tr("現在就去・") + tr("話本…"), onTap: () => openSagas() });
  }
  if (now.step !== C.main.list().at(-1)) chips.push({ label: tr("直接去最後一步…"), onTap: mainLast });
  setChips([...chips, { label: tr("這一步的由來"), onTap: mainWhy }, { label: tr("走過的路"), onTap: mainPast }, back]);
}
/** Nobody has to go in order: straight to the end, if he likes, and told how far that is beyond him. */
function mainLast(): void {
  const s = C.main.list().at(-1)!, q = "quest" in s.want ? C.quests.get(s.want.quest) : undefined, at = q && game.npcs.get(q.giver); if (!q || !at) { mainPage(); return; }
  const name = C.npcs.get(q.giver)!.name, o = game.world.places.outside(at.x, at.y), here = at.x === me().x && at.y === me().y; menuTitle = tr("主線・{0}", tr(s.name)); sheetResult = "";
  popNote = tr("➤ 去找{0}：座標 {1}（{2}）。", name, coordText(o.x, o.y), bearing(o.x, o.y)) + "\n" + (gapWarn(me(), q) || tr("以你現在的本事，可以去了。"));
  setChips([{ label: here ? name : tr("看地圖"), cls: "primary", onTap: () => { if (here) npcChips(C.npcs.get(q.giver)!); else { showMain(); openAtlas({ quest: q, npc: q.giver, ...o }); } } }, subBack(mainPage)]);
}
/** What the step one is at is about, and the aim of it all: a page of its own, so that the main one is only what to do and where. */
function mainWhy(): void {
  const a = mainOf(); if (!a) { mainPage(); return; } const { step, part } = a.now; menuTitle = tr("主線・{0}", tr(step.name)); sheetResult = "";
  popNote = mainSay(step) + "\n\n" + tr("【要做的事】{0}", tr(part.aim)); setChips([subBack(mainPage)]);
}
/** The steps behind one, part by part; of what is ahead only how much. */
function mainPast(): void {
  const now = mainNow(me()), all = C.main.list(), at = now ? all.indexOf(now.step) : all.length;
  menuTitle = tr("主線・走過的路");
  popNote = C.parts.list().filter((x) => all.some((s) => s.part === x.id)).map((x) => { const own = all.filter((s) => s.part === x.id), been = own.filter((s) => all.indexOf(s) < at); return !been.length && now?.part.id !== x.id ? "" : tr("〔{0}〕{1}/{2}", tr(x.name), been.length, own.length) + been.map((s) => `\n✓ ${tr(s.name)}`).join("") + (now?.part.id === x.id ? `\n➤ ${tr(now.step.name)}` : ""); }).filter(Boolean).join("\n\n");
  setChips([{ label: tr("一生　{0}/{1}", me().martial?.lives?.length ?? 0, ALL_LIVES.length), onTap: livesPage }, { label: tr("長生錄"), onTap: () => longChips() }, subBack(mainPage)]);
}
/** Which way and how far, in words: 「東北邊約 12 步」. */
function bearing(x: number, y: number): string {
  const p = me();
  if (x === p.x && y === p.y) return tr("就在這裡");
  const a = game.world.places.outside(p.x, p.y), b = game.world.places.outside(x, y);
  const dx = b.x - a.x, dy = b.y - a.y;
  if (!dx && !dy) return tr("就在附近");
  const ns = dy < 0 && -dy * 2 >= Math.abs(dx) ? "北" : dy > 0 && dy * 2 >= Math.abs(dx) ? "南" : "";
  const ew = dx > 0 && dx * 2 >= Math.abs(dy) ? "東" : dx < 0 && -dx * 2 >= Math.abs(dy) ? "西" : "";
  return tr("{0}邊約 {1} 步", tr(ew + ns), Math.abs(dx) + Math.abs(dy)); // 西北 as one word, so a language may turn it round
}
/** The time left to an errand held against the clock, beside the 座標. */
const leftEl = document.createElement("div");
leftEl.className = "left"; leftEl.hidden = true;
function showLeft(): void {
  const n = session && me()?.martial ? timeLeft(game, me()) : undefined;
  leftEl.hidden = n === undefined;
  if (n === undefined) return;
  const sec = Math.round(n * TICK_MS / 1000);
  leftEl.textContent = tr("限時 {0}", `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`);
  leftEl.classList.toggle("soon", sec <= 30);
}
window.setInterval(showLeft, 1000);
const coordText = (x: number, y: number): string => coordsOf(game, x, y);
/** Walk to the guide's target by itself. */
function leadWay(t = guideTarget()): void {
  if (!t) { out(tr("現在沒有要去的地方。"), "err"); return; }
  const p = me();
  if (t.x === p.x && t.y === p.y) { out(tr("{0}就在這裡。", t.name), "sys"); return; }
  out(tr("（帶路：往{0}去，{1}）", t.name, bearing(t.x, t.y)), "sys");
  walkTo(t.x, t.y, true);
}
/** 去…: walk by itself to a named spot (shop, hall, temple) of the nearest place, or to another place. */
function goChips(place?: string): void {
  const p = me();
  const known = seenSpots();
  const marks = game.world.places.landmarks(p).filter((l) => known.has(`${l.place}|${l.room}`));
  if (!marks.length) { out(tr("你還沒認得什麼地方，先到處走走吧。"), "err"); return; }
  const here = place ?? marks[0].place;
  const gate = (name: string) => /門$/.test(name) ? 1 : 0;
  const chips: Chip[] = marks.filter((l) => l.place === here).sort((a, b) => gate(a.name) - gate(b.name)).map((l) => {
    return { label: tr(l.name), onTap: () => { out(tr("（往{0}去，{1}）", tr(l.name), bearing(l.x, l.y)), "sys"); walkTo(l.x, l.y, true); showMain(); } };
  });
  const others = new Map<string, (typeof marks)[number]>();
  for (const l of marks) if (l.place !== here && !others.has(l.place)) others.set(l.place, l);
  for (const l of others.values()) chips.push({ label: `${tr(l.place)}…`, onTap: () => goChips(l.place) });
  // 筋斗雲: fly to any spot known, instead of walking
  // (御劍術 flies too, with a sword in hand)
  const mm = p.martial!;
  const flier = mm.cultivator && C.skills.find((sk) => !!sk.fly && artLevel(mm, sk.id) >= sk.fly!
    && (!sk.weapon || (!!mm.wield && C.items.get(mm.wield)?.weapon?.kind === sk.weapon)));
  if (flier && mm.neili >= FLY_NEILI) {
    const mark = flier.weapon ? "🗡" : "☁";
    for (const l of marks.filter((x) => x.place === here)) chips.push({ label: `${mark} ${tr(l.name)}`, onTap: () => { run(`fly ${l.room}`); showMain(); } });
  }
  setChips([...chips, back]);
}
/** The quests in hand, each with a chip to give it up. */
/** 任務 (a dock tab of its own, owner 2026-12-17: menus by use): each errand in hand opens its own choices; the whole log and
 *  the 指引 sit beside them. */
function questChips(): void {
  const p = me();
  const held = actives(p.martial?.quests).filter((x) => C.quests.has(x.id));
  popNote = held.length ? tr("手上 {0} 件任務{1}", held.length, held.some((x) => game.questReady(p, x)) ? tr("，有做完可交差的（✓）") : "") : tr("手上沒有任務。鎮上的人多半有事要人幫忙，問問他們「任務」。");
  setChips([...sec(tr("主線"), [{ label: `${mainOf() ? tr(mainOf()!.now.step.name) : tr("走完了")}…`, cls: "primary", onTap: mainPage }]), ...sec(tr("在辦"), held.map((x): Chip => {
    const q = C.quests.get(x.id)!;
    return { label: `${game.questReady(p, x) ? "✓ " : ""}${x.dare ? `${dareName(x.dare)}${tr("・")}` : ""}${q.name}…`, onTap: () => questOne(x.id) };
  })), ...sec(tr("查看"), [{ label: tr("江湖傳聞"), cls: held.length ? "" : "primary", onTap: () => { menuTitle = tr("江湖傳聞"); rumourChips(); } }, cmd(tr("全部進度"), "quest"), { label: tr("話本…"), onTap: () => openSagas() }, ...(me().martial?.walls?.length ? [{ label: tr("看過的牆（{0}）", me().martial!.walls!.length), onTap: () => versePage(me().martial!.walls!, true) }] : []), { label: tr("遊歷錄"), onTap: () => roadChips() }, { label: tr("長生錄"), onTap: () => longChips() }, ...(me().martial?.lives?.length ? [{ label: tr("一生　{0}/{1}", me().martial!.lives!.length, ALL_LIVES.length), onTap: livesPage }] : [])]), back]);
}
/** 《長生錄》: the lines that stories left, volume by volume; what is still to come is only counted. */
function longChips(open?: string): void {
  const done = me().martial?.quests?.done ?? {}, vols = C.longlife.list();
  const v = vols.find((x) => x.id === open);
  menuTitle = v ? tr("長生錄・{0}", v.name) : tr("長生錄");
  if (!v) {
    popNote = tr("你走過的事，有些留下了一句話。");
    const count = (hou: boolean) => { const all = C.thread.filter((x) => !!x.hou === hou); return [all.filter((x) => !!done[x.id]).length, all.length] as const; };
    setChips([{ label: tr("長生問　{0}/{1}", ...count(false)), cls: "line", onTap: () => threadChips(false) }, ...(done["cs-zhangcheng"] ? [{ label: tr("後來的人　{0}/{1}", ...count(true)), cls: "line", onTap: () => threadChips(true) }] : []), ...vols.map((x) => ({ label: tr("{0}　{1}/{2}", x.name, x.notes.filter((n) => done[n.quest]).length, x.notes.length), cls: "line", onTap: () => longChips(x.id) })), subBack(questChips)]);
    return;
  }
  const got = v.notes.filter((n) => done[n.quest]), left = v.notes.length - got.length;
  popNote = `「${v.about}」` + got.map((n) => `\n\n${n.line}\n　　——${C.quests.get(n.quest)!.name}` + (WORTH[n.quest] ? "\n" + tr("問：{0}\n答：{1}", tr(WORTH[n.quest]!.ask), tr(WORTH[n.quest]!.says)) : "")).join("") + (left ? "\n\n" + tr("（還有 {0} 頁是空的）", left) : "");
  setChips([subBack(() => longChips())]);
}
/** 《長生問》 (or, `hou`, 《後來的人》): the chapters lived through, and where the next is to be found. */
function threadChips(hou: boolean): void {
  const done = me().martial?.quests?.done ?? {}, next = threadNext(me()).filter((x) => !!x.hou === hou);
  menuTitle = hou ? tr("後來的人") : tr("長生問");
  popNote = [hou ? tr("「這樣對不對？」") : tr("「你練功，是為了什麼？」"), C.thread.filter((x) => !!x.hou === hou && !!done[x.id]).map((x) => `・${C.quests.get(x.id)!.name}`).join("\n"),
    ...next.map((x) => x.sign + (x.ready ? "" : "\n" + tr("（約 {0} 級去才合適，想早去也可以。）", levelAt(x.minExp)))), next.length ? "" : hou ? tr("太陽照到石凳上了。") : tr("曲子哼完了。")].filter(Boolean).join("\n\n");
  setChips([subBack(() => longChips())]);
}
/** 遊歷錄: where one has been and what is left to hear there; of the rest only which way and how far, for finding out. */
/** Someone at the same fire (rules/guests.ts). */
function guestPage(x: Guest): void {
  menuTitle = tr(x.who); popNote = guestText(me(), x);
  setChips([...x.ways.map((w, n): Chip => ({ label: tr(w.do), cls: "line", onTap: () => { act({ type: "guest", player: ME, n }); showRoom(true); showMain(); } })), back]);
}
/** What came of a bout in a story: between the blows it was lost (seen 2027-01-01), so it has a page, until it is put away. */
function toldPage(name: string, said: string): void { menuTitle = tr(name); sheetResult = ""; popNote = said; setChips([{ label: tr("知道了"), cls: "primary", onTap: () => { showRoom(true); showMain(); } }]); }
/** Who is by the road, above the buttons for as long as one can still turn back to him: a walk that goes by itself does not redraw the page, and nothing is in its way. */
function wayLine(): void {
  const el = $("wayside"), p = game?.players.get(ME), m = p?.martial, w = !wizard && p?.character && m && !p.dream && !m.fight && !m.battle && !m.night && !m.trial && view !== "chat" ? waysideHere(m) : undefined;
  el.hidden = !w; if (!w) return; const said = w.again ? tr("街邊有人叫你：是{0}，你在路上見過的。", tr(w.x.name)) : tr(w.x.seen);
  if (el.querySelector("b")!.textContent !== said) { el.querySelector("b")!.textContent = said; el.querySelector("span")!.textContent = tr("停下來"); }
}
/** 路上遇人: one stops (and so does a walk that goes by itself), hears him, and answers. */
function wayPage(): void {
  const m = me().martial!, w = waysideHere(m); if (!w) { out(tr("他已經走遠了。"), "sys"); showRoom(true); return; } const to = walkGoal; stopRepeat(); if (to) walkWas = { x: to.x, y: to.y }; const { x, again } = w;
  menuTitle = tr(x.name); sheetResult = ""; const go = (n: number) => (): void => { sheetResult = ""; act({ type: "wayside", player: ME, n }); if (me().martial!.trial) { showMain(); return; } wayDone(x, sheetResult); ranAt = menuSeq; };
  if (again) { popNote = againText(m, x); go(0)(); return; }
  popNote = tr(x.text); const lacks = (y: (typeof x.ways)[number]): string => (y.item && !me().inventory[y.item] ? tr("（你沒有{0}。）", C.items.get(y.item)!.name) : y.money && m.money < y.money ? tr("（你身上的錢不夠。）") : "");
  setChips([...x.ways.map((y, n): Chip => ({ label: tr(y.do) + lacks(y), cls: "line", onTap: lacks(y) ? () => undefined : go(n) })), { label: tr("繼續趕路"), cls: "back", onTap: wayOn }]);
}
/** Where one was walking to when one stopped for him: 「繼續趕路」 goes on there. */
let walkWas: { x: number; y: number } | undefined;
function wayOn(): void { const to = walkWas; walkWas = undefined; showRoom(true); showMain(); const m = me().martial!; if (to && !m.fight && !m.faint) walkTo(to.x, to.y, true); }
/** What he said last, until it is put away. */
function wayDone(x: (typeof WAYFARERS)[number], said: string): void { menuTitle = tr(x.name); sheetResult = ""; popNote = said || tr(x.seen); setChips([{ label: tr("繼續趕路"), cls: "back", onTap: wayOn }]); }
/** 路人錄: those one has met on the road, a line of each. */
function wayBook(): void {
  const met = Object.entries(me().martial!.wayside?.met ?? {}).flatMap(([id, v]) => { const x = wayfarer(id); return x ? [{ x, v }] : []; }); menuTitle = tr("遊歷錄・路人錄");
  popNote = tr("走長路的時候，路邊遇見的人：{0}/{1}。說過話的，過些日子也許會在哪個鎮上再碰見。", met.length, WAYFARERS.length) + met.map(({ x, v }) => "\n" + tr("・{0}：{1}", tr(x.name), tr(x.line)) + (v[2] ? tr("（後來又見過一面）") : "")).join("");
  setChips([subBack(() => roadChips())]);
}
/** 同宿錄: those one has met, a line of each. */
function guestBook(): void {
  const met = me().martial!.guests ?? []; menuTitle = tr("遊歷錄・同宿錄");
  popNote = tr("路上歇腳，跟你坐過同一堆火的人：{0}/{1}。荒村、野店、茶亭、烽火臺，不知道今晚誰在。", met.length, GUESTS.length) + met.map((id) => GUESTS.find((x) => x.id === id)).filter((x): x is Guest => !!x).map((x) => "\n" + tr("・{0}：{1}", tr(x.who), tr(x.line))).join("");
  setChips([subBack(() => roadChips())]);
}
/** 山野圖誌: every wild thing, where it grows and what is made of it; of what one has not met only that there is one. */
function wildChips(): void {
  const m = me().martial!, met = new Set(m.wild ?? []), when = { dawn: tr("天剛亮的時候"), night: tr("夜裡"), rain: tr("下雨的時候"), gust: tr("黃風嶺，大風停了以後") };
  menuTitle = tr("遊歷錄・山野圖誌");
  popNote = tr("野外見過的東西：{0}/{1} 種。走在路上，地圖上有綠葉的地方就有；三天換一批。", met.size, WILD_ITEMS.length) + "\n" + WILD_ITEMS.map((x) => {
    const g = growsWhere(x.id)!, where = g.region ? tr(LAND.regions.find((r) => r.id === g.region)!.name) : when[g.when!]; if (!met.has(x.id)) return tr("・？？？（{0}）", where);
    const made = C.recipes.list().filter((r) => r.inputs[x.id]).map((r) => (knows(m, r) ? C.items.get(r.output.item)!.name : "？"));
    return tr("・{0}（{1}）→ {2}", C.items.get(x.id)!.name, where, [...new Set(made)].join(tr("、")));
  }).join("\n");
  setChips([subBack(() => roadChips())]);
}
function roadChips(page?: "been" | "left"): void {
  const all = roadsOf(game, me()), been = all.filter((r) => r.been), here = coordText(me().x, me().y);
  menuTitle = tr("遊歷錄");
  if (page === "been" || page === "left") {
    const list = page === "left" ? been.filter((r) => r.stories > r.done) : been;
    menuTitle = page === "left" ? tr("遊歷錄・故事未完") : tr("遊歷錄・走過的地方");
    popNote = list.length ? list.map((r) => tr("・{0}（{1}）", tr(r.place), coordText(r.x, r.y)) + (r.stories ? tr("　故事 {0}/{1}", r.done, r.stories) : "")).join("\n") : tr("還沒有。");
    setChips([subBack(() => roadChips())]);
    return;
  }
  // three to look for: the nearest to where one stands, by way and distance only
  const o = game.world.places.outside(me().x, me().y), away = (r: { x: number; y: number }) => Math.abs(r.x - o.x) + Math.abs(r.y - o.y), nearRest = restsIn(game, o.x - 60, o.y - 60, o.x + 60, o.y + 60).filter((r) => away(r) > 2).sort((a, b) => away(a) - away(b))[0];
  const next = nextRoads(game, me(), 3, all), left = been.reduce((n, r) => n + r.stories - r.done, 0);
  popNote = tr("遊歷錄裡記了 {0} 處地方，天下一共 {1} 處。每記一處新地方都長見識，越遠越多。", been.length, all.length)
    + (next.length ? "\n\n" + tr("聽趕路的人說，還有這些地方你沒記過（你在 {0}）：", here) + next.map((r) => "\n" + tr("・{0}，座標 {1}", bearing(r.x, r.y), coordText(r.x, r.y))).join("") : "\n\n" + tr("天下的路，你都走過了。"));
  setChips([{ label: tr("走過的地方　{0}", been.length), cls: "line", onTap: () => roadChips("been") }, { label: tr("故事未完的地方　{0}", left), cls: "line", onTap: () => roadChips("left") }, { label: tr("山野圖誌　{0}/{1}", me().martial!.wild?.length ?? 0, WILD_ITEMS.length), cls: "line", onTap: wildChips }, { label: tr("路人錄　{0}/{1}", Object.keys(me().martial!.wayside?.met ?? {}).length, WAYFARERS.length), cls: "line", onTap: wayBook }, { label: tr("同宿錄　{0}/{1}", me().martial!.guests?.length ?? 0, GUESTS.length), cls: "line", onTap: guestBook }, ...(nearRest ? [{ label: tr("走到最近的歇腳處：{0}（{1}）", nearRest.name, bearing(nearRest.x, nearRest.y)), cls: "line", onTap: () => { walkTo(nearRest.x, nearRest.y, true); showMain(); } }] : []), subBack(questChips)]);
}
/** 江湖傳聞: a few untold stories that suit you, who to see and where. */
function rumourChips(): void {
  const list = rumours(game, me());
  popNote = list.length ? tr("聽說這幾個人近來有心事：") + list.map((r) => {
    const n = C.npcs.get(r.npc)!, place = game.world.placeAt(game.npcs.get(r.npc)!.x, game.npcs.get(r.npc)!.y)?.text?.name ?? "";
    return "\n・" + tr("{0}，在{1}（{2}）。", n.name, place, coordText(r.x, r.y)) + (r.quest.askTopic ? tr("跟他提一提「{0}」。", topicOf(r.quest)) : tr("問問他「任務」。")) + ((n.night ?? undefined) === true ? tr("他夜裡才出來。") : "");
  }).join("") + "\n" + tr("（每天換一批）") : tr("近來江湖上很安靜，沒有什麼你還沒聽過的事。");
  setChips([subBack(questChips)]);
}
/** How the foe of an errand fights, if one can tell, else who would know. */
function foeWay(n: NpcDef): string { const him = game.fighter(n.id), mine = game.fighter(ME); return him && mine ? sizeUp(mine, him, n.id) : ""; }
/** Straight out: whom to ask and where he is, and what to look up (rules/whom.ts). */
function pointers(q: QuestDef, x: ActiveQuest, brief = false): string {
  const book = x.progress || brief ? undefined : chapterOf(q), way = "bring" in q.goal && !game.questReady(me(), x) ? wayTo(q.goal.bring.item) : {};
  return whomToAsk(game, me(), q, x).map((w) => { const at = tr("座標 {0}，{1}", coordText(w.x, w.y), bearing(w.x, w.y)), night = w.npc.night === true ? tr("（他夜裡才出來。）") : "";
    return "\n" + (w.for === "word" ? (w.topic ? tr("➤ 去問{0}（{1}），提「{2}」。", w.npc.name, at, w.topic) : tr("➤ 回去再問問{0}（{1}）。", w.npc.name, at)) : w.for === "art" ? tr("➤ 去跟{0}學「{1}」，練到 {2} 級（{3}）。", w.npc.name, C.skills.get(w.art!.id)!.name, w.art!.lv, at) : w.for === "drop" ? tr("➤ 打{0}可以得到（{1}）。", w.npc.name, at) : w.for === "foe" ? tr("➤ {0}在{1}。", w.npc.name, at) + foeWay(w.npc) : w.for === "ware" ? tr("➤ {0}有賣（{1}）。", w.npc.name, at) : tr("➤ 去找{0}交差（{1}）。", w.npc.name, at)) + night; }).join("")
    + (way.dig ? "\n" + tr("➤ 挖{0}就有。", way.dig) : "") + (way.grows ? "\n" + tr("➤ 長在{0}的野外；也可以向那一帶行商的人買。", tr(LAND.regions.find((r) => r.id === way.grows)!.name)) : "") + (way.make ? "\n" + tr("➤ 可以自己做（動手）。") : "") + (book ? "\n" + tr("➤ 想不通就上網找：《{0}》「{1}」。", book.book, book.title) : "");
}
/** A search for the chapter, in a page of its own. */
function lookUp(q: QuestDef, x: ActiveQuest): Chip[] {
  const c = x.progress ? undefined : chapterOf(q); return c ? [{ label: tr("上網找這一回"), onTap: () => { window.open(`https://www.google.com/search?q=${encodeURIComponent(`${c.book} ${c.title}`)}`, "_blank", "noopener"); } }] : [];
}
function questOne(id: string): void {
  const p = me();
  const x = actives(p.martial?.quests).find((a) => a.id === id);
  const q = C.quests.get(id);
  if (!x || !q) { questChips(); return; }
  const giver = C.npcs.get(closerOf(q));
  // a place it names openly has its 座標 too (a 迷題 keeps its secret)
  const to = x.progress ? undefined : "visit" in q.goal ? game.world.places.findRoom(q.goal.visit.room)
    : taleRooms(q, x)[0] ? game.world.places.findRoom(taleRooms(q, x)[0]!) : undefined;
  popNote = tr("{0}：{1}", q.name, game.goalOf(q, x.progress, p.martial!)) + (to ? taleWays(q, x) || tr("\n在 {0}", coordText(to.x, to.y)) : x.progress ? "" : openPlace(q)) + (game.questReady(p, x) && giver ? tr("\n做完了，回去找{0}交差。", giver.name) : "") + "\n" + pointers(q, x);
  setChips([
    ...(dareable(q) && !game.questReady(p, x) ? [{ label: tr("難度：{0}…", dareName(x.dare)), onTap: () => dareChips(q.id, () => questOne(q.id)) }] : []),
    { label: tr("來龍去脈"), onTap: () => { menuTitle = q.name; popNote = briefText(q, x); setChips([...chapterChip(q, () => questOne(id)), { ...subBack(() => questOne(id)), cls: "back taking" }]); } },
    ...lookUp(q, x),
    { label: tr("放棄"), cls: "fight", onTap: () => { run(`giveup ${q.name}`); questChips(); } },
    { label: tr("返回"), cls: "back", onTap: questChips },
  ]);
}

/** 平 險 絕 (owner 2026-12-25): what each way of doing an errand asks and pays, said before it is chosen (rules/dare.ts). */
const daredSeen = new Set<string>();
function dareChips(id: string, back0?: () => void): void {
  const p = me(), q = C.quests.get(id), x = actives(p.martial?.quests).find((a) => a.id === id);
  if (!x || !dareable(q)) { showMain(); return; }
  daredSeen.add(id);
  const now = x.dare ?? 0, near = game.npcsAt(p.x, p.y).some((n) => n.def.id === q.giver), rest = (x.rest ?? 0) - game.time;
  const may = (n: number) => n <= now || (near && rest <= 0);
  const line = (n: 0 | 1 | 2): string => {
    const t = dareTerms(game, p, q, n), chance = t.odds === undefined ? "" : t.odds ? tr("勝算約 {0} 成", t.odds) : tr("勝算不到一成");
    const pay = n ? tr("經驗潛能 {0} 倍", t.pay) + (t.prize ? tr("，另得「{0}」", C.items.get(t.prize)?.name) : n === 1 ? tr("，也許有{0}", C.items.get(ORE)?.name) : "") : tr("報酬照舊");
    return tr("{0}：{1}", dareName(n), [chance, pay].filter(Boolean).join(tr("，"))) + (n === now ? " ✓" : "") + (t.bans.length ? "\n" + t.bans.map(banText).join(tr("；")) : "");
  };
  // (what he said on giving it has been read: here it would push the choices off a phone's page)
  sheetResult = "";
  menuTitle = tr("難度"); tapLabel = "";
  popNote = (q.goal.kill.count > 1 ? tr("險和絕只算最後一個，要一個人打。") : tr("險和絕都要一個人打。")) + tr("輸了不扣經驗，明天再來。")
    + (rest > 0 ? "\n" + tr("（今天敗過一次，明天才能再會他，大約還要 {0} 分鐘。）", Math.max(1, Math.round(rest * TICK_MS / 60_000))) : "")
    + (near ? "" : "\n" + tr("（要改難一點，得當面跟{0}說；改容易，在這裡就行。）", C.npcs.get(q.giver)?.name));
  setChips([...([0, 1, 2] as const).filter(may).map((n): Chip => ({ label: line(n), cls: n === now ? "line dare primary" : "line dare", onTap: () => { act({ type: "dare", player: ME, id, n }); showMain(); } })), back0 ? subBack(back0) : back]);
}
/** The word to ask an errand's giver for. */
const topicOf = askWord;
/** An errand just taken that nobody walks one to: where its place lies, said at once (newcomer's walk 2026-12-25: after the first one from the storyteller no button said where to go). */
let heldQ: { game: unknown; ids: Set<string> } | undefined;
function tellPlace(): void {
  const now = actives(me()?.martial?.quests), old = heldQ?.game === game ? heldQ.ids : undefined; heldQ = { game, ids: new Set(now.map((x) => x.id)) };
  if (old) for (const x of now) { const q = old.has(x.id) || x.progress || riddleHere(game, me())?.act.id === x.id ? undefined : C.quests.get(x.id), at = q && q.guide === undefined ? placeOf(q).trim() : ""; if (at) out(at, "sys tale"); }
}
/** Where a place one is sent to lies, by its 座標: later errands are not walked to (owner 2026-12-22: 「給坐標比帶路好」). */
/** A 迷題 that names its place openly gives the way to it, not the spot: from the near side of it one looks for oneself (owner 2026-12-26: 「二仙山在那？」, 「山會回話是要去那？」). So do the errands of one's own people. */
function openPlace(q: QuestDef): string {
  if (!("secret" in q.goal)) return "";
  const room = q.goal.secret.room, spot = game.world.places.findRoom(room);
  // the first ones are told to the square: where to go is no riddle for one who is new (owner 2026-12-26: 「初期要有明確指示，否則很容易卡」)
  if (spot && helpLevel(q, me().martial!.exp) < 2) return tr("\n要去的地方在座標 {0}（{1}）。", coordText(spot.x, spot.y), bearing(spot.x, spot.y));
  const pl = C.places.list().find((x) => x.rooms?.[room] && game.world.places.findRoom(room));
  if (!pl || !(asWritten("quests", q).goal as { secret: { hint: string } }).secret.hint.includes(asWritten("places", pl).name) && !q.race) return "";
  let best: { x: number; y: number } | undefined, far = Infinity;
  for (const r of Object.keys(pl.rooms)) { const f = game.world.places.findRoom(r); if (!f || !C.tiles.get(game.world.get(f.x, f.y))?.walkable) continue; const o = game.world.places.outside(f.x, f.y), d = Math.abs(o.x) + Math.abs(o.y); if (d < far) { far = d; best = o; } }
  return best ? tr("\n{0}在座標 {1}（{2}）。", tr(pl.name), coordText(best.x, best.y), bearing(best.x, best.y)) : "";
}
/** A part of a story with several places to go to: each with its 座標, as long as there is something left there. */
function taleWays(q: QuestDef, x?: ActiveQuest): string {
  const all = taleRooms(q, x); if (all.length < 2) return "";
  return "\n" + tr("還有事可做的地方：") + all.map((r) => { const at = game.world.places.findRoom(r); return at ? "\n・" + tr("{0}，座標 {1}", roomLabel(r), coordText(at.x, at.y)) : ""; }).join("");
}
function placeOf(q: QuestDef): string {
  if ("secret" in q.goal) return openPlace(q);
  const at = "visit" in q.goal ? game.world.places.findRoom(q.goal.visit.room) : null;
  if (at && "visit" in q.goal) return tr("\n{0}在座標 {1}（{2}）。", q.goal.visit.name, coordText(at.x, at.y), bearing(at.x, at.y)) + restLine(at.x, at.y);
  // a tale: where its next part happens
  const x = actives(me().martial?.quests).find((a) => a.id === q.id), room = taleRooms(q, x)[0], to = room ? game.world.places.findRoom(room) : null;
  return to ? taleWays(q, x) || tr("\n在 {0}", `${coordText(to.x, to.y)}（${bearing(to.x, to.y)}）`) + restLine(to.x, to.y) : "";
}
/** 修行: the next 境界 and what is still in the way (advice.ts `realmTip`). */
function realmCard(): void {
  const p = me(), t = realmTip(game, p, adviceCtx());
  if (!t) return;
  menuTitle = tr("修行"); sheetResult = ""; popNote = t.text;
  setChips([...t.acts.map((a): Chip => ({ label: a.label, cls: "primary", onTap: () => {
    if (a.go) { out(tr("（帶路：往{0}去，{1}）", a.go.name, bearing(a.go.x, a.go.y)), "sys"); walkTo(a.go.x, a.go.y, true); showMain(); }
    else if (a.line === "breakthrough") breakThrough();
    else { run(a.line!); showMain(); }
  } })), { label: tr("返回"), cls: "back", onTap: () => run("guide") }]);
}
/** Under the lightning: how many are still to come, and all that helps, drawn again after each. Closed by hand it stays closed (「天劫…」 opens it). */
let storm: number | undefined, stormSeq = -1;
function stormCard(): void {
  const p = me(), m = p.martial!, t = m.tribulation, up = menuSeq === stormSeq && !$("popup").hidden;
  if (!t) { if (storm !== undefined) { storm = undefined; if (up) showMain(); } return; }
  if (storm !== undefined && storm !== -1 && !up) return;
  const first = storm === undefined || storm === -1; storm = t.left;
  menuTitle = tr("天劫"); sheetResult = ""; if (first) tapLabel = "";
  popNote = tr("還有 {0} 道天雷。\n氣 {1} / {2}　真元 {3}", t.left, m.qi.cur, m.qi.max, m.neili) + (m.ward ? "\n" + tr("護身符正護著你，雷只剩一半重。") : "");
  const again = (line: string) => () => { run(line); storm = -1; stormCard(); }, low = m.qi.cur < m.qi.max * 0.6;
  const help = Object.keys(p.inventory).map((id) => C.items.get(id)).filter((x) => x && p.inventory[x.id] > 0 && ((x.food?.qi ?? 0) >= 50 && !x.food?.condition || x.charm?.ward && !m.ward)).sort((a, b) => (b!.charm ? 9999 : b!.food!.qi!) - (a!.charm ? 9999 : a!.food!.qi!)).slice(0, 4);
  setChips([{ label: tr("運氣"), cls: low && m.neili >= 10 ? "primary" : "", onTap: again("exert") }, ...help.map((i): Chip => ({ label: tr("{0}×{1}", i!.name, p.inventory[i!.id]), cls: i!.charm || low && m.neili < 10 ? "primary" : "", onTap: again(`${i!.charm ? "use" : "eat"} ${i!.name}`) }))]);
  stormSeq = menuSeq; if (tapping) ranAt = menuSeq; // (a tap in it leaves it open)
}
/** 突破; before a 天劫 one is told what is coming (it cost a fifth of one's 真元 to find out). */
function breakThrough(): void {
  const m = me().martial!, next = C.realms.list()[(m.realm ?? 0) + 1];
  if (!next?.tribulation || m.tribulation || m.neili < m.maxNeili || m.maxNeili < next.need) { run("breakthrough"); showMain(); return; }
  const toll = tribulationToll(m, !!m.ward), wards = Object.keys(me().inventory).filter((i) => C.items.get(i)?.charm?.ward && me().inventory[i] > 0), full = m.qi.cur >= m.qi.max * 0.9;
  menuTitle = tr("天劫"); sheetResult = "";
  popNote = [tr("突破到{0}，要挨過 {1} 道天雷，一道比一道重。", tr(next.name), TRIBULATION_STRIKES), tr("站著不動，大約會掉 {0} 氣；你現在有 {1}，滿了是 {2}。", toll, m.qi.cur, m.qi.max),
    full ? tr("雷落下來的時候，氣低了就按「運氣」，或者吃藥。") : tr("你的氣還沒有養滿，先歇一歇再來。"), m.ward ? tr("護身符正護著你，雷只剩一半重。") : tr("護身符可以擋去一半（畫符：符籙）。"), tr("渡不過，最大真元會散掉 {0}%。", 100 - TRIBULATION_KEEP)].join("\n");
  setChips([{ label: tr("開始渡劫"), cls: full ? "primary" : "", onTap: () => { run("breakthrough"); storm = -1; stormCard(); } },
    ...(m.ward ? [] : wards.slice(0, 1).map((i): Chip => ({ label: tr("先用{0}", C.items.get(i)!.name), onTap: () => { run(`use ${C.items.get(i)!.name}`); breakThrough(); } }))),
    { label: tr("先準備一下"), cls: "back", onTap: () => showMain() }]);
}
/** 指引 as a menu (walked 2026-12-25: on the page only its first two lines could be seen, the 座標 not among them): a few words, and a button for each way there is. */
function guideCard(note: string, held?: { t?: { x: number; y: number; name: string } | null }): void {
  const p = me(), m = p.martial!, young = m.exp < SETTLED;
  const go = (t: { x: number; y: number; name: string }, label: string, cls = ""): Chip => ({ label, cls, onTap: () => {
    if (t.x === p.x && t.y === p.y) { const n = folkHere(p).find((x) => x.name === t.name); if (n) { menuTitle = n.name; npcChips(n); return; } }
    out(tr("（帶路：往{0}去，{1}）", t.name, bearing(t.x, t.y)), "sys"); walkTo(t.x, t.y, true); showMain();
  } });
  const steps = (t: { x: number; y: number }) => stepsTo(t) ? tr("{0} 步", stepsTo(t)) : tr("這裡");
  const spot = (id: string) => [...game.npcs.values()].find((n) => n.id === id && !n.dead), near = (list: { n: NpcDef }[]) => list.flatMap(({ n }) => { const w = spot(n.id); return w && stepsTo(w) <= HOME_SPAN ? [{ n, w: { x: w.x, y: w.y, name: n.name } }] : []; });
  const tip = trainTip(game, p, adviceCtx()), a = tip?.acts[0], followed = Object.keys(m.sagas ?? {}).some((id) => C.sagas.has(id));
  const teller = near(C.npcs.list().filter((n) => n.sagas && spot(n.id)).slice(0, 1).map((n) => ({ n })));
  // of whom one has heard, whatever is in hand: each is shown on the great map (walked 2026-12-27: with one errand held not a word of them, and only a 座標 to remember without)
  const full = actives(m.quests).length >= QUEST_MAX, hearsay = m.exp >= BEGINNER && !full ? rumours(game, p).filter((r) => !actives(m.quests).some((x) => C.quests.get(x.id)?.giver === r.npc)).slice(0, 3) : [];
  // what is in hand, each with the way to it (walked 2026-12-26: only the first of three was told of, and red went round in circles at the storyteller's)
  const inHand = actives(m.quests).flatMap((x) => {
    const q = C.quests.get(x.id), at = q && q.guide === undefined ? spotOf(x, q) : undefined;
    if (!q || !at) return [];
    if (at.x === p.x && at.y === p.y) return at.find ? [{ label: tr("搜索（{0}）", q.name), cls: "primary", onTap: () => { seekHere(at.find!); showMain(); } }] : at.dig ? [{ label: tr("挖{0}・{1}", tr(DIRS[at.dig].zh), at.name), cls: "primary", onTap: () => { run(`dig ${at.dig}`); showMain(); } }] : [];
    return [go({ x: at.x, y: at.y, name: "kill" in q.goal || game.questReady(p, x) ? at.name : q.name }, `${q.name}${tr("・")}${steps(at)}`)];
  });
  menuTitle = tr("指引"); sheetResult = ""; popNote = (inHand.length > 1 ? tr("手上有幾件事，按一件就往那裡走。該做什麼，看「任務」。") : note).replace(/^【[^】]*】|^\[[^\]]*\]\s*/, "") + (full ? "\n" + tr("（手上已經有 {0} 件事，辦完一件，或在「任務」裡放下一件，才接得下新的。）", QUEST_MAX) : "");
  setChips([
    ...(held?.t ? [go(held.t, tr("帶路→{0}", held.t.name), "primary")] : []),
    ...(mainOf() ? sec(tr("主線"), [{ label: `${tr(mainOf()!.now.step.name)}…`, cls: held?.t ? "" : "primary", onTap: mainPage }]) : []),
    ...sec(tr("手上的事"), inHand),
    ...sec(tr("練功（潛能 {0}）", m.pot), a?.go && stepsTo(a.go) <= HOME_SPAN ? [go(a.go, `${a.go.name}${tr("・")}${steps(a.go)}`)] : a?.line ? [...(m.pot >= 60 && !m.busy && drillSkill() ? [{ label: tr("閉門苦練"), cls: "primary", onTap: () => { drillOn(); showMain(); } }] : []), { label: a.label, onTap: () => { run(a.line!); showMain(); } }] : []),
    ...sec(tr("修行"), m.cultivator ? (() => { const t = realmTip(game, p, adviceCtx()); return t ? [{ label: t.ready ? tr("可以突破了") : tr("下一個境界…"), cls: t.ready ? "primary" : "", onTap: realmCard }] : []; })() : []),
    ...sec(tr("拜師"), placesTaken(m) >= placesFor(m) ? [] : near(masters(game, p).slice(0, 3)).map((x) => go(x.w, `${x.n.name}${tr("・")}${steps(x.w)}`))),
    ...sec(tr("差事"), young ? near(nearWork(game, p, 5)).filter((x) => !x.n.sagas).map((x) => go(x.w, `${x.n.name}${tr("・")}${steps(x.w)}`)) : []),
    ...sec(tr("傳聞"), hearsay.map((r): Chip => { const s = game.npcs.get(r.npc)!, n = C.npcs.get(r.npc)!;
      // before him: the word itself, or his work
      if (s.x === p.x && s.y === p.y) { const w = r.quest.askTopic ? topicOf(r.quest) : ""; return { label: w ? tr("跟{0}提「{1}」", n.name, w) : tr("問{0}有什麼事", n.name), cls: "primary", onTap: () => { showMain(); run(w ? `ask ${n.name} about ${w}` : `quest ${n.name}`); } }; }
      return { label: `${C.npcs.get(r.npc)!.name}${tr("・")}${steps(s)}`, onTap: () => { showMain(); openAtlas(r); } }; })),
    ...sec(tr("話本"), followed ? [{ label: tr("話本…"), onTap: () => openSagas() }] : teller.map((x) => go(x.w, `${x.n.name}${tr("・")}${steps(x.w)}`))),
    ...sec(tr("問軍師"), ASKED.slice(0, 4).map((x): Chip => ({ label: tr(x.label), onTap: () => askAdvice(x.ask) }))),
    back,
  ]);
  stayChips = true;
}
/** `plain`: on the page, for one just born. */
function guideView(plain = false): void {
  const p = me(), m = p.martial!;
  const act = actives(m.quests).find((x) => C.quests.get(x.id)?.guide !== undefined) ?? actives(m.quests).find((x) => C.quests.has(x.id));
  const active = act ? C.quests.get(act.id) : undefined;
  const where = (npcId: string) => {
    const n = game.npcs.get(npcId);
    return n ? game.world.placeAt(n.x, n.y)?.text?.name ?? tr("附近") : tr("某處");
  };
  if (active) {
    const giver = C.npcs.get(closerOf(active)), t = active.guide !== undefined ? guideTarget() : undefined, more = actives(m.quests).length - 1;
    guideCard(tr("【指引】你手上的任務是「{0}」：{1}\n做完就回{2}找{3}交差（按{3}→「交差」）。", active.name, game.goalOf(active, act!.progress, m), where(closerOf(active)), giver?.name ?? "")
      + (game.questReady(p, act!) ? "" : placeOf(active)) + (more ? "\n" + tr("（手上還有 {0} 件，看「任務」。）", more) : ""), { t });
    return;
  }
  const next = nextGuide();
  if (next) {
    const giver = C.npcs.get(next.giver), t = guideTarget();
    const text = tr("【指引】下一步：「{0}」\n去{1}找{2}（{3}），按「帶路」自己走過去，到了按{2}→「{4}」。", next.name, where(next.giver), giver?.name ?? "", t ? bearing(t.x, t.y) : tr("某處"), next.askTopic ? tr("問{0}", topicOf(next)) : tr("接任務"));
    if (plain) out(text, "box"); else guideCard(text, { t });
    return;
  }
  const d = p.character?.destiny ? C.destinies.get(p.character.destiny) : undefined;
  const hint = d?.hints.length ? tr("\n冥冥之中，你隱約覺得：{0}（不照做也沒關係）", tr(d.hints[Math.floor(game.time / 30) % d.hints.length])) : "";
  // then the main stories (話本), joined to the newcomer's road
  const id = Object.keys(m.sagas ?? {}).find((x) => C.sagas.has(x) && sagaNext(x)), nx = id ? sagaNext(id) : undefined, room = nx && game.world.places.findRoom(nx.room);
  guideCard([m.exp < BEGINNER ? tr("【指引】入門的幾步你走完了，往後隨你走：") : tr("【指引】江湖這麼大，隨你走："),
    room ? tr("・故事：《{0}》下一站在{1}，座標 {2}。", tr(C.sagas.get(id!)!.name), roomLabel(nx!.room), coordText(room.x, room.y)) : "",
    ""].filter(Boolean).join("\n") + hint);
}

function shopList(): void {
  const here = game.npcsAt(me().x, me().y).filter((n) => n.def.sells?.length || n.def.buys || n.def.bank);
  if (!here.length) { out(tr("這裡沒有人做買賣。"), "err"); return; }
  const lines: string[] = [];
  for (const n of here) {
    if (n.def.sells?.length) {
      const f = feeling(game, n.def.id, ME);
      lines.push(tr("{0}賣：", n.def.name) + (n.def.currency ? "" : f === "+" ? tr("（朋友價，九折）") : f === "-" ? tr("（他記恨你，貴兩成）") : "") + (!n.def.currency && squeeze(me().martial!) >= 1 ? tr("（看你一身功夫，貴 {0}%）", Math.round(squeeze(me().martial!))) : "") + (!n.def.currency && rateWith(game, me().martial!, n.def.id) ? tr("（今天談好 {0}%）", rateWith(game, me().martial!, n.def.id)) : ""));
      const cur = n.def.currency ? C.items.get(n.def.currency) : undefined;
      for (const id of n.def.sells) {
        const it = C.items.get(id);
        if (it) lines.push(`  ${it.name.padEnd(4, "　")} ${cur ? tr("{0} 塊{1}", Math.ceil((it.price ?? 0) / (cur.price ?? 1)), cur.name) : formatMoney(priceTo(game, n.def.id, ME, it.price ?? 0, it.id))}`);
      }
    }
    const stock = Object.entries(game.stock.get(n.s.id) ?? {});
    if (stock.length) {
      lines.push(tr("{0}收當後、現在放售的：", n.def.name));
      for (const [id, k] of stock) { const it = C.items.get(id); if (it) lines.push(`  ${it.name.padEnd(4, "　")} ${formatMoney(priceTo(game, n.def.id, ME, it.price ?? 0, it.id))}　× ${k}`); }
    }
    if (kindsOf(n.def).length) lines.push(tr("{0}收{1}，價錢看行情。{2}。", n.def.name, kindWords(n.def), stuffNews(game, regionAt(game, n.def.id))));
    if (n.def.buys) lines.push(tr("{0}收貨，{1}。", n.def.name, n.def.pawn ? tr("用六成價") : tr("用半價")));
    if (n.def.bank) lines.push(tr("{0}替人存錢：deposit / withdraw。你存了{1}。", n.def.name, formatMoney(me().martial!.bank)));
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
    rows.push(`  ${tr(a[1])}：${String(c.attrs[a[0]]).padStart(2)}    ${tr(b[1])}：${String(c.attrs[b[0]]).padStart(2)}`);
  }
  const master = m.master ? C.npcs.get(m.master) : undefined;
  out(tr("【{0}】{1}　{2}　{3}{4}\n{5}\n", rankOf(m.exp, m), c.name, race, gender, master ? tr("　{0}（師父：{1}）", familyOf(master), teachersOf(m).map((id) => C.npcs.get(id)!.name).join(tr("、"))) : "", rows.join("\n"))
    + tr("  正邪：{0}（{1}）\n", virtueName(m.virtue), m.virtue ?? 0)
    + (degreeNames(m) ? tr("  功名：{0}\n", degreeNames(m)) : "")
    + (c.traits?.length ? tr("  特質：{0}\n", traitNames(c.traits)) : c.traits ? "" : tr("  特質：未決定（第一次 describe 時決定）\n"))
    + (rankIn(game, ME) ? tr("  高手榜：第 {0} 位\n", rankIn(game, ME)) : "") + (m.tower ? tr("  銅人陣：第 {0} 尊\n", m.tower) : "") + (m.nightBest ? tr("  夜路：最遠 {0} 里（攻守加 {1}%）\n", m.nightBest, nightEye(m)) : "") + (m.dabi?.won ? tr("  門派大比：奪魁 {0} 次\n", m.dabi.won) : "")
    + (dareTitle(m.quests) ? tr("  稱號：{0}（絕境中辦成 {1} 件）\n", dareTitle(m.quests), Object.values(m.quests?.feats ?? {}).filter((x) => x === 2).length) : "")
    + (m.insight ? tr("  心得：{0}（打鬥時慢慢化成經驗）\n", m.insight) : "")
    + tr("  經驗：{0}　　潛能：{1}\n  身上：{2}　　錢莊：{3}", m.exp, m.pot, formatMoney(m.money), formatMoney(m.bank)), "box");
}

/** 高手榜: the first ten, those about you, and whom to look for next. */
function rankView(): void {
  const list = ranking(game), at = list.findIndex((r) => r.player === ME);
  const next = at < 0 ? [...list].reverse().find((r) => r.npc) : list.slice(0, at).reverse().find((r) => r.npc);
  const show = new Set([...list.keys()].filter((i) => i < 10 || Math.abs(i - (at < 0 ? list.length - 1 : at)) <= 2));
  const lines: string[] = [];
  let gap = false;
  list.forEach((r, i) => {
    if (!show.has(i)) { if (!gap) lines.push("  ……"); gap = true; return; }
    gap = false;
    lines.push(`${i === at ? "▶" : "　"}${String(i + 1).padStart(2)}　${r.name}`);
  });
  const foe = next?.npc ? game.npcs.get(next.npc) : undefined;
  out(tr("【高手榜】") + "\n" + (at < 0 ? tr("你還沒有上榜。") : tr("你排第 {0}。", at + 1))
    + (next && foe ? tr("想往上走，下一個要勝的是{0}（{1}）。", next.name, coordText(foe.x, foe.y)) : tr("放眼江湖，再也沒有人在你上面。"))
    + "\n" + lines.join("\n") + "\n" + tr("和榜上的人「比試」贏了，就排在他上面；榜上有名的人，每七天可以找說書先生領一次賀禮。"), "box");
}

/** 分類 (owner 2026-12-28: 「學技可以分類，比較好看，現在好難找」, 「技能分類可以拆到掌、腳、輕功等，同一行第一個是基本，之後是武功」): a line for each kind, the basic skill first and the arts on it after; the same lines, in the same order, wherever arts are listed. */
const KINDS: [title: string, lines: [name: string, basic: string | undefined, of: (s: SkillDef) => boolean][]][] = [
  ["兵器拳腳", [["拳", "unarmed", (s) => bare(s) && !s.hand], ["掌", "unarmed", (s) => s.hand === "palm"], ["腿", "unarmed", (s) => s.hand === "leg"], ["擒拿", "unarmed", (s) => s.hand === "grip"], ["摔跤", "unarmed", (s) => s.hand === "throw"],
    ...([["劍", "sword"], ["刀", "blade"], ["槍", "spear"], ["棍", "staff"], ["鞭", "whip"], ["錘", "hammer"], ["射", "archery"]] as const).map(([n, w]): [string, string, (s: SkillDef) => boolean] => [n, w, (s) => s.weapon === w])]],
  ["內功身法", [["內功", "force", (s) => !fights(s) && !!s.basic?.includes("force")], ["輕功", "dodge", (s) => !fights(s) && !!s.basic?.includes("dodge") && !s.basic.includes("force")], ["招架", "parry", (s) => !fights(s) && !!s.basic?.includes("parry") && !s.basic.includes("dodge") && !s.basic.includes("force")]]],
  ["技藝", [...([["讀書", "literate"], ["醫術", "medicine"], ["工藝", "craft"], ["巧技", "knack"], ["兵法", "bingfa"], ["水性", "shuixing"], ["釣魚", "diaoyu"]] as const).map(([n, b]): [string, string, (s: SkillDef) => boolean] => [n, b, (s) => !fights(s) && !!s.basic?.includes(b)]), ["神通", undefined, (s) => !!s.cultivator && !s.basic?.length]]],
];
const fights = (s: SkillDef): boolean => !!s.moves?.length || !!s.weapon, bare = (s: SkillDef): boolean => fights(s) && !s.weapon;
/** The arts of `ids`, by line. The basic of a line stands first in it, also where only an art on it is in the list (`all`: of the arts one could learn anywhere). */
function byKind(ids: string[], all = false): { title: string; lines: { name: string; ids: string[] }[] }[] {
  const have = new Set(ids), basics = new Set(KINDS.flatMap(([, l]) => l.map(([, b]) => b)));
  return KINDS.map(([title, lines]) => ({ title, lines: lines.map(([name, basic, of], i) => { const arts = ids.filter((x) => !basics.has(x) && of(C.skills.get(x)!)), first = basic && have.has(basic) && (arts.length || lines.findIndex(([, b]) => b === basic) === i) ? [basic] : []; return { name, ids: [...first, ...(all ? arts : arts.sort((a, b) => (me().martial!.skills[b]?.lv ?? 0) - (me().martial!.skills[a]?.lv ?? 0)))] }; }).filter((x) => x.ids.length) })).filter((x) => x.lines.length);
}
/** Such lines as chips: the name of the kind, and in the same line what is of it. */
function kindRows(ids: string[], chip: (id: string) => Chip, all = false, head = mid): Chip[] {
  return byKind(ids, all).flatMap(({ title, lines }) => head(tr(title), lines.every((l) => l.ids.length === 1) ? lines.map((l) => chip(l.ids[0]!)) // (one of each kind, as at 王教頭's: no lines for them)
    : lines.map((l): Chip => ({ label: tr(l.name), cls: "kind", onTap: () => {}, row: l.ids.map((id, i): Chip => { const c = chip(id); return i === 0 && isBasic(id) ? { ...c, cls: `${c.cls ?? ""} root`.trim() } : c; }) }))));
}
/** Again the same page, where one was in it. */
function stay(again: () => void): void { const at = $("popChips").scrollTop; again(); $("popChips").scrollTop = at; }
/** 哪裡學…: every art by its kind, and who teaches it where. */
function whereChips(): void {
  const m = me().martial!, p = me(); menuTitle = tr("哪裡學"); popNote ||= tr("想學哪一門？按一下，看誰教、在哪裡。");
  setChips([...kindRows(C.skills.list().map((s) => s.id), (id): Chip => { const s = C.skills.get(id)!; return { label: m.skills[id]?.lv ? `${skillName(id)} ${m.skills[id]!.lv}` : skillName(id), cls: m.skills[id]?.lv ? "on" : s.cultivator && !m.cultivator ? "far" : "", onTap: () => {
    // (first those who teach it for nothing, then those who would have one as one is)
    const frees = (n: NpcDef): boolean => isPupil(m, n.id) || !!n.teaches?.includes(s.id) || (!!n.teachesAnyone && isBasic(s.id)) || teachesAfter(n, m, s.id), closed = (n: NpcDef): string | undefined => refusal(game, p, n);
    const who = C.npcs.filter((n) => !!n.skills?.[s.id] && (takesPupils(n) || !!n.teachesAnyone && isBasic(s.id) || !!n.teaches?.includes(s.id) || !!n.teachAfter?.skills.includes(s.id)) && !n.tale && !!game.npcs.get(n.id)).map((n) => ({ n, z: game.npcs.get(n.id)! })).sort((a, b) => Number(!frees(b.n)) * -1 + Number(!frees(a.n)) || Number(!!closed(a.n)) - Number(!!closed(b.n)) || Math.abs(a.z.x - p.x) + Math.abs(a.z.y - p.y) - Math.abs(b.z.x - p.x) - Math.abs(b.z.y - p.y)).slice(0, 3);
    const need = Object.entries(s.requires ?? {}).map(([x, lv]) => tr("{0} {1} 級", skillName(x), lv)).join(tr("、"));
    popNote = tr("【{0}】", s.name) + "\n" + (who.length ? who.map(({ n, z }) => tr("{0}：{1}，最高教到 {2} 級{3}", n.name, placeWord(z), n.skills![s.id], frees(n) ? "" : (n.teachAfter?.skills.includes(s.id) ? tr("（替他辦完「{0}」就教，或者拜師）", C.quests.get(n.teachAfter.quest)?.name) : tr("（要先拜師）")) + (m.exp < wantsExp(n, m) ? tr("（經驗要 {0}）", wantsExp(n, m)) : ""))).join("\n") : tr("沒聽說有誰肯教。也許是哪個故事走到最後，才有人傳。")) + (s.cultivator && !m.cultivator ? "\n" + tr("（修士才學得到）") : "") + (need ? "\n" + tr("（先要{0}）", need) : "");
    stay(whereChips); } }; }, true, sec), subBack(martialChips)]);
}
/** 技能: what one can do, by its kind; a tap tells how far it is. */
function skillPage(): void {
  const m = me().martial!, known = Object.entries(m.skills).filter(([, s]) => s.lv > 0 || s.pts > 0).map(([id]) => id), used = new Set(Object.values(m.enabled)); menuTitle = tr("技能");
  popNote ||= known.length ? tr("第一個是基本功，後面是上面的武功。亮著的正在用。") : tr("你什麼武功都還沒學過。去武館找王教頭吧。");
  setChips([...kindRows(known, (id): Chip => ({ label: `${skillName(id)} ${m.skills[id]!.lv}`, cls: used.has(id) ? "on" : "", onTap: () => { const s = C.skills.get(id)!, v = m.skills[id]!;
    popNote = tr("【{0}】", s.name) + tr("{0} 級，再 {1} 點熟練升級。", v.lv, Math.max(1, pointsFor(v.lv) - v.pts)) + (isBasic(id) && !s.art && m.enabled[id] ? tr("用著{0}，合起來 {1} 級。", skillName(m.enabled[id]!), effLevel(m, id)) : s.art && s.basic ? tr("合起來 {0} 級。", artLevel(m, id)) : "") + (s.performs?.length ? "\n" + tr("絕招：{0}", s.performs.map((x) => (v.lv >= x.minLevel ? x.name : tr("{0}（{1} 級）", x.name, x.minLevel))).join(tr("、"))) : "");
    stay(skillPage); } })), subBack(martialChips)]);
}
/** Where a person stands, in words and by the map. */
function placeWord(z: { x: number; y: number }): string { const at = game.world.placeAt(z.x, z.y), town = at?.place ? C.places.get(at.place)?.name : undefined, room = at?.text?.name; return [...new Set([town, room].filter(Boolean))].join(tr("・")) + tr("（{0}）", coordsOf(game, z.x, z.y)); }
function skillsView(target?: string): void {
  if (target) {
    const n = game.findNpc(me(), target);
    if (!n) { out(tr("這裡沒有這個人。"), "err"); return; }
    const list = Object.entries(n.def.skills ?? {}).filter(([id]) => takesPupils(n.def) || (n.def.teachesAnyone && isBasic(id)) || n.def.teaches?.includes(id));
    if (!list.length) { out(tr("{0}不教人武功。", n.def.name), "sys"); return; }
    out(tr("{0}教得：\n{1}", n.def.name, list.map(([id, lv]) => tr("  {0}（最高 {1} 級）", skillName(id).padEnd(5, "　"), lv)).join("\n"))
      + (takesPupils(n.def) && !isPupil(me().martial, n.def.id) ? tr("\n（要先拜師：apprentice {0}）", n.def.name) : ""), "box");
    return;
  }
  const m = me().martial!;
  const line = ([id, s]: [string, { lv: number; pts: number }]) => tr("  {0} {1} 級　（{2}/{3}）", skillName(id).padEnd(5, "　"), String(s.lv).padStart(3), s.pts, pointsFor(s.lv));
  const known = Object.entries(m.skills).filter(([, s]) => s.lv > 0 || s.pts > 0)
    .sort(([a], [b]) => Number(isBasic(b)) - Number(isBasic(a)));
  const rows = known.filter(([id]) => !C.skills.get(id)?.art).map(line);
  // 技藝 by family: the basic, then the advanced ones on it with the level that counts
  const arts = known.filter(([id]) => C.skills.get(id)?.art);
  const families = [...new Set(arts.map(([id]) => C.skills.get(id)?.basic?.[0] ?? id))];
  const crafts = families.flatMap((b) => [
    ...arts.filter(([id]) => id === b).map(line),
    ...arts.filter(([id]) => C.skills.get(id)?.basic?.[0] === b).map((e) => tr("{0}（有效 {1}）", line(e), artLevel(m, e[0]))),
  ]);
  const en = basicSkills().filter((b) => m.enabled[b]).map((b) => tr("  {0} → {1}（有效 {2} 級）", skillName(b), skillName(m.enabled[b]), effLevel(m, b)));
  out((rows.length ? tr("你會的武功：\n{0}", rows.join("\n")) : tr("你什麼武功都還沒學過。去武館找王教頭吧。"))
    + (en.length ? tr("\n激發中：\n{0}", en.join("\n")) : "")
    + (crafts.length ? tr("\n你會的技藝：\n{0}", crafts.join("\n")) : ""), "box");
}

function poolLine(label: string, p: Pool): string {
  return tr("  {0}：{1} / {2}{3}", label, String(p.cur).padStart(4), String(p.eff).padStart(4), p.eff < p.max ? tr("（受傷，上限 {0}）", p.max) : "");
}

function hp(): void {
  const m = me().martial!;
  out(tr("{0}\n{1}\n{2}\n", poolLine(tr("精"), m.jing), poolLine(tr("氣"), m.qi), poolLine(tr("神"), m.shen))
    + (m.cultivator ? tr("  真元：{0} / {1}{2}\n", String(m.neili).padStart(4), String(m.maxNeili).padStart(4), m.jiali ? tr("　（加力 {0}）", m.jiali) : "")
      : tr("  內力：{0} / {1}{2}\n", String(m.neili).padStart(4), String(m.maxNeili).padStart(4), m.jiali ? tr("　（加力 {0}）", m.jiali) : ""))
    + (m.tribulation ? tr("  天劫：還有 {0} 道天雷！（真元護體；可以吃藥、運氣）\n", m.tribulation.left) : "")
    + (m.cultivator && C.realms.list()[(m.realm ?? 0) + 1] ? tr("  境界：{0}（下一境界{1}要最大真元 {2}）\n", tr(C.realms.list()[m.realm ?? 0].name), tr(C.realms.list()[(m.realm ?? 0) + 1].name), C.realms.list()[(m.realm ?? 0) + 1].need) : "")
    + (m.army ? tr("  兵馬：{0} 人，士氣 {1}{2}\n", m.army.men, m.army.morale, m.battle ? tr("（正在攻打）") : "") : "")
    + tr("  你現在看起來{0}。", healthWord(m.qi))
    + (m.conditions && Object.keys(m.conditions).length ? tr("\n  狀況：{0}", Object.keys(m.conditions).map((id) => C.conditions.get(id)?.name ?? id).join("、")) : "")
    + (m.meal && C.meals.get(m.meal.id) ? tr("\n  飽食：{0}（還有約 {1} 分鐘）", C.meals.get(m.meal.id)!.name, Math.max(1, Math.round(m.meal.left * TICK_MS / 60000))) : "")
    + (m.oil && C.items.get(m.oil.id) ? tr("\n  兵器上抹著：{0}（還有約 {1} 分鐘）", C.items.get(m.oil.id)!.name, Math.max(1, Math.round(m.oil.left * TICK_MS / 60000))) : ""), "box");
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

/** Words an AI thought up for a person, with the small print under the last of them (owner 2026-12-23: 「要加小字，內容只是遊戲回應，不能作真實參考」). */
function learntOut(text: string, last = true): void {
  out(text, `say learnt${last ? " fine" : ""}`);
}
/** 「想了想……」 stands there, with the seconds, till the answer comes (owner 2026-12-23: 「想了想 消失，好像沒有下文」); an AI on this computer writes into it as it goes. */
let pending: { el: HTMLElement; timer: number; told: boolean } | null = null;
function pendOn(text: string): void {
  pendOff();
  const el = out(text, "say thinking"), began = Date.now();
  pending = { el, told: false, timer: window.setInterval(() => {
    const s = Math.round((Date.now() - began) / 1000);
    if (s > 60) pendOff(); else if (s >= 3 && pending && !pending.told) setLine(el, `${text}${tr("（{0} 秒）", s)}`);
  }, 1000) };
}
function pendText(text: string): void { if (!pending) pendOn(text); pending!.told = true; pending!.el.classList.add("learnt"); mirrors.get(pending!.el)?.classList.add("learnt"); setLine(pending!.el, text); wholeLive(); }
function pendOff(): void { if (!pending) return; clearInterval(pending.timer); mirrors.get(pending.el)?.remove(); pending.el.remove(); pending = null; }
function showEvents(events: GameEvent[] | undefined): void {
  const p = game.players.get(ME);
  if (!p || !events) return;
  const lastLearnt = events.filter((e) => e.learnt && seesEvent(e, p)).at(-1);
  if (duel) events = [...events].sort((x, y) => Number(!x.blow) - Number(!y.blow)); // (what a blow did to him is told before the blow in the rules)
  for (const e of events) {
    if (!seesEvent(e, p)) continue;
    if (e.channel && tunedOff.has(e.channel)) continue;
    if (e.from && ignored.has(e.from)) continue;
    if (e.channel === "tell" && e.to === ME && e.from) lastTeller = e.from;
    if (e.blow && duel) { blowSeen({ from: e.blow.from === ME ? "me" : e.blow.from, to: e.blow.at === ME ? "me" : e.blow.at, how: e.blow.form as How, end: e.blow.end, big: (e.blow.grade ?? 0) > 1, name: hearsOther ? hear(e.blow.name) : e.blow.name, by: hearsOther ? hear(e.blow.by) : e.blow.by, ...(e.blow.far ? { far: e.blow.far } : {}),
      // the words come with the blow, not before it (owner 2026-12-27: 「攻擊好像死了才攻擊」)
      ...(e.text && e.side ? { begin: () => shout(e), tell: () => outBlow(e.text, e.side!, e.art, e.blow!.from) } : {}) }); if (e.side) continue; }
    if (e.cast) { const it = C.items.get(e.cast.item), n = it?.name ?? ""; if (duel && !duel.over) castSeen({ from: e.cast.from === ME ? "me" : e.cast.from, ...(e.cast.at ? { to: e.cast.at === ME ? "me" : e.cast.at } : {}), name: n, glyph: /[一-鿿]$/.test(n) ? n.at(-1)! : "✦", how: e.cast.how, hurts: e.cast.hurts }); }
    if (e.wall) { versePage([e.wall]); continue; }
    if (!e.text) continue;
    if (e.blow && !e.side && duel && !duel.over) { sink = logEl; try { out(e.text, "say"); } finally { sink = null; } continue; } // two others at each other: seen on the line, told in the log
    if (e.side && !e.blow && !e.art && duel) { const { text, side } = e; afterBlows(() => outBlow(text, side)); continue; }
    if (e.side) { outBlow(e.text, e.side, e.art); shout(e); continue; }
    if (e.scene && !e.told && e.to === ME) { out(e.text, "good tale"); continue; }
    if (e.told && e.to === ME) { const said = e.text, q = C.quests.get(e.told) ?? C.sagas.get(e.told); out(said, "good tale"); if (q) afterBlows(() => toldPage(q.name, said)); continue; }
    if (e.way && e.to === ME) { const said = e.text, x = wayfarer(e.way); out(said, "good tale"); if (x) afterBlows(() => wayDone(x, said)); continue; }
    if (e.life && e.to === ME) { const s = C.sagas.get(e.life.id), { ch } = e.life; out(e.text, "good tale"); const said = e.text; if (s) afterBlows(() => lifePage(s, ch, 1, -1, [], [], said)); continue; }
    if (e.saga && e.to === ME) { if (e.text) out(e.text, "good"); readSaga(e.saga.id, e.saga.ch, true); continue; }
    if (e.pending) { pendOn(e.text); continue; }
    if (e.learnt) { learntOut(e.text, e === lastLearnt); continue; }
    if (duel && !e.channel) { afterBlows(() => out(e.text, e.to ? (e.hi ? "good hi" : "good") : "say")); continue; }
    out(e.text, e.channel ? "chan" : e.to ? (e.hi ? "good hi" : "good") : "say");
    if (e.channel && e.from !== undefined || e.channel === "rumor") chatOut(e.text, e.channel === "say" ? "say" : "chan");
  }
}

function tune(channel?: string): void {
  if (!channel) {
    out(Object.entries(CHANNEL_NAMES).map(([id, n]) => tr("  {0}（{1}）：{2}", id, tr(n), tunedOff.has(id) ? tr("關閉") : tr("開啟"))).join("\n"), "box");
    return;
  }
  const id = Object.entries(CHANNEL_NAMES).find(([k, n]) => k === channel || n === channel || tr(n) === channel)?.[0];
  if (!id) { out(tr("沒有這個頻道。"), "err"); return; }
  if (tunedOff.has(id)) tunedOff.delete(id); else tunedOff.add(id);
  writeList(TUNE_KEY, [...tunedOff]);
  out(tr("{0}頻道{1}。", tr(CHANNEL_NAMES[id]), tunedOff.has(id) ? tr("已關閉") : tr("已開啟")), "sys");
}

function ignore(name?: string): void {
  if (!name) {
    const names = [...ignored].map((id) => game.players.get(id)?.name ?? id);
    out(names.length ? tr("你不聽這些人說話：{0}", names.join("、")) : tr("你沒有屏蔽任何人。"), "sys");
    return;
  }
  const o = [...game.players.values()].find((x) => x.name === name || x.id === name);
  if (!o || o.id === ME) { out(tr("沒有這個玩家。"), "err"); return; }
  if (ignored.has(o.id)) ignored.delete(o.id); else ignored.add(o.id);
  writeList(IGNORE_KEY, [...ignored]);
  out(ignored.has(o.id) ? tr("你不再聽{0}說話。", o.name) : tr("你重新聽{0}說話。", o.name), "sys");
}

function recipes(): void {
  const inv = me().inventory;
  out(tr("合成配方：\n") + C.recipes.list().filter((r) => knows(me().martial, r)).map((r) => {
    const need = Object.entries(r.inputs).map(([i, n]) => tr("{0}×{1}（有{2}）", C.items.get(i)?.name, n, haveFor(inv, i))).join(" + ");
    const skill = r.skill && r.level ? tr("　〔{0} {1} 級，你有 {2}〕", skillName(r.skill), r.level, artLevel(me().martial!, r.skill)) : "";
    return `  ${C.items.get(r.output.item)?.name}×${r.output.count}　←　${need}${skill}${r.fire ? tr("　〔要有火〕") : ""}`;
  }).join("\n"), "box");
}

// ---------- commands ----------

function act(a: Action): void {
  lastInput = Date.now();
  // a step on the map or the keys also brings you back into a 線上房 you were let go of
  if (idleOut && mode === "local") { const r = idleOut; idleOut = null; out(tr("重新連回線上房 {0}……", r.code), "sys"); joinOnline(r.code, r.pass, null); return; }
  if ((a.type === "ask" || a.type === "quest") && !briefed && briefing(a)) return;
  session.act(a);
  if (tapping) ranAt = menuSeq;
}
/** What an errand is about, before one takes it (owner 2026-12-27: 「有一種接不上的感覺…要看了 npc 對白才接任務，或者要有一些前置，否則一頭霧水」): how it came to this, what he asks, what is to be done and where, and what it brings; then yes or not yet. */
let briefed = false, justTaken = "";
function briefText(q: QuestDef, x?: ActiveQuest): string {
  const s = storySoFar(q), n = C.npcs.get(q.giver), book = chapterOf(q), against = facing(q).filter((o) => game.npcs.has(o.giver)), held = x ?? { id: q.id, progress: 0 }, r = q.reward, pay = grown(r, me().martial!.exp), part = (h: string, t?: string) => (t ? tr("【{0}】", h) + "\n" + t : "");
  const got = [pay.exp ? tr("經驗 {0}", pay.exp) : "", pay.pot ? tr("潛能 {0}", pay.pot) : "", r.money ? formatMoney(r.money) : "", ...(r.item ? [r.item] : []).concat(r.items ?? []).map((i) => C.items.get(i.id)?.name ?? "")].filter(Boolean).join(tr("、"));
  const far = x ? "" : gapWarn(me(), q);
  return [far, part(tr("來龍去脈"), [s.after ? tr("接著「{0}」之後的事。", s.after) : "", s.before ? tr(s.before) : "", s.told ?? "", book ? tr("（這是《{0}》「{1}」那一回。）", book.book, book.title) : ""].filter(Boolean).join("\n")), part(tr("{0}託你", n?.name ?? ""), q.intro), part(tr("要做的事"), game.goalOf(q, held.progress, me().martial!) + placeOf(q) + pointers(q, held, true)), part(tr("正邪"), swayWords(q) + (against.length ? (swayWords(q) ? "\n" : "") + tr("和{0}正好相反：辦成一件，另一件就關上了。", against.map((o) => tr("「{0}」（{1}）", o.name, C.npcs.get(o.giver)?.name ?? "")).join(tr("、"))) : "")), got ? part(tr("報酬"), got) : ""].filter(Boolean).join("\n\n");
}
function chapterChip(q: QuestDef, back1: () => void): Chip[] {
  for (const s of C.sagas.list()) { const i = s.chapters.findIndex((c) => c.quests?.includes(q.id)); if (i >= 0) return [{ label: tr("先讀這一回"), onTap: () => { menuTitle = tr(s.chapters[i]!.title); popNote = tr(s.chapters[i]!.text); setChips([{ ...subBack(back1), cls: "back taking" }]); } }]; }
  return [];
}
function briefing(a0: Extract<Action, { type: "ask" | "quest" }>): boolean {
  const a = localizeAction(a0) as typeof a0, p = me(), n = p.character && !p.martial?.fight && !p.dream ? game.findNpc(p, a.target)?.def : undefined; if (!n || n.beast) return false;
  const topic = a.type === "ask" ? a.topic.trim().slice(0, 60) : undefined, q = game.wouldTake(p, n, topic === undefined || QUEST_WORDS.includes(topic.toLowerCase()) || QUEST_WORDS.includes(localize(topic)) ? undefined : topic); if (!q || !!q.repeat && !!p.martial?.quests?.done[q.id]) return false;
  const show = (): void => {
    menuTitle = q.name; popNote = briefText(q); sheetResult = "";
    setChips([{ label: tr("接下"), cls: "primary taking", onTap: () => { briefed = true; justTaken = q.id; try { act(a); } finally { briefed = false; } showMain(); } }, ...chapterChip(q, show), { label: tr("再想想"), cls: "back", onTap: () => npcChips(n) }]);
  };
  window.setTimeout(show, 0); return true;
}

// ---------- session events (local, host and guest all arrive here) ----------

let hitBefore = false, spotBefore = "";
function onEvent(e: SessionEvent): void {
  hearsOther = mode === "guest" && locale() !== DEFAULT_LOCALE;
  try { onEventIn(e); } finally { hearsOther = false; }
}
function onEventIn(e: SessionEvent): void {
  switch (e.kind) {
    case "ready": guestReady(); break;
    case "applied": {
      const a = e.action;
      if (mode === "local" && game.wonders.length) for (const w of game.wonders.splice(0)) void thinkFor(w);
      if (game.public && mode === "guest" && a.player === ME) for (const w of game.wonders) mineToAnswer.set(`${w.npc}|${w.k}`, w);
      // your own Chrome AI has no draw of one in ten (owner 2026-12-23: 「如果係 chrome ai，無 10 次才 1 次的限制」): in the public world it takes over whenever
      // the person would only have passed the time of day
      if (game.public && mode === "guest" && a.player === ME && game.shrugged.length && !thinking && aiOn && aiReady()) {
        const w = game.shrugged[0], usual = e.events?.filter((x) => x.idle);
        e = { ...e, events: e.events?.filter((x) => !x.idle) };
        window.setTimeout(() => { pendOn(tr("{0}想了想……", bodyOf(game, w.npc)?.def.name ?? "")); void answerMe(w, usual); }, 0);
      }
      if (a.type === "minds") return;
      if (a.type === "utter" && game.public && a.who === ME) {
        const w = mineToAnswer.get(`${a.npc}|${a.k}`);
        mineToAnswer.delete(`${a.npc}|${a.k}`);
        // the world's AI had nothing: yours may, for your ears only
        if (!a.zh && w && aiOn && aiReady()) { void answerMe(w, e.events); return; }
      }
      if (a.type === "utter") { pendOff(); showEvents(e.events); if (mode === "local") saveLearned(game.world.seedText, game.learned); return; }
      if (a.type === "tick") {
        newBeat = true; beat();
        showEvents(e.events);
        updateStatus();
        if (mapSig() !== lastMapSig) drawMap(); // people and beasts move about between your own steps
        refreshHere();
        riddleTick();
        dreamTick();
        if (duel && !duel.over) { const w = `${game.fighter(duel.id)?.m.lean?.f}`; if (w !== wayShown) { wayShown = w; if (onMain) showMain(); } }
        if (drill) drillOn();
        if (me()?.martial?.tribulation || storm !== undefined) stormCard();
        // set upon, or carried off beaten, with a menu open: it goes, so 逃走 is there and nobody left behind is still offered
        // (newcomer playtest 2026-12-22)
        const hit = fighting(), spot = `${me().x},${me().y}`;
        if (!onMain && !wizard && ((hit && !hitBefore) || (hitBefore && !hit && spot !== spotBefore))) showMain();
        else if ((onMain && stateKey() !== mainKey) || (taleOpen && taleGone())) showMain();
        else underMap();
        hitBefore = hit; spotBefore = spot;
        if (game.time % 15 === 0) scheduleSave();
        return;
      }
      scheduleSave();
      if (e.mine) {
        // what is said when an errand is taken or reported is story: it stays until tapped (newcomer playtest 2026-12-22: the
        // menu closed with it, so nobody ever saw it)
        // (he has just read it all on the page before he said yes)
        if (e.message && justTaken) { const i = e.message.indexOf("\n（"); e = { ...e, message: i >= 0 ? e.message.slice(i + 1) : e.message }; }
        justTaken = "";
        if (e.message) out(e.message, a.type === "quest" || a.type === "report" || (a.type === "picture" && a.op === "again") || a.type === "dream" || a.type === "farewell" || a.type === "apprentice" ? "good tale" : "good");
        tellPlace();
        // the next thing with a new master is to learn from him (newcomer's walk 2026-12-25: the way led straight on to the storyteller)
        if (a.type === "apprentice" && teachersOf(me().martial).length) out(tr("（往後想學本門武功，就回來找{0}，按「學…」；潛能就是用在這裡的。）", C.npcs.get([...(me().martial!.tutors ?? [])].at(-1) ?? me().martial!.master!)!.name), "sys tale");
        if (e.message && (TALK_ACTIONS.has(a.type) || (a.type === "clan" && a.op === "say"))) chatOut(e.message, "mine");
        carryOn();
        if (a.type === "report") window.setTimeout(remindBackup, 4000);
        if (a.type === "create" || a.type === "admit") { finishCreation(); return; }
        if (a.type === "retire") { save(); startWizard(); return; }
        if (a.type === "last" && a.op === "yes") { save(); lastGone(); return; }
        if (a.type === "dream") { showRoom(); showMain(); dreamOver(); if (a.op === "start" && !me().dream) dreamOver(); }
        if (a.type === "move" || a.type === "scene") showRoom(); else { drawMap(); refreshHere(); }
        showEvents(e.events);
      } else {
        othersMoved(a);
        showEvents(e.events);
        drawMap();
        refreshHere();
      }
      // in a room the answer comes a moment after the tap: the buttons follow it (two players tried it, 2026-12-22)
      if ((onMain && !wizard && stateKey() !== mainKey) || (taleOpen && taleGone())) showMain(); else underMap();
      break;
    }
    case "fail":
      stopRepeat();
      updateStatus();
      if (wizard) { startWizard(); wizErr(e.message); return; }
      out(e.message === tr("做不到。") ? tr("那邊過不去。") : e.message, "err");
      break;
    case "said": {
      const p = game?.players.get(ME);
      if (p && Math.max(Math.abs(p.x - e.x), Math.abs(p.y - e.y)) > 4) return;
      out(e.chat === "say" ? tr("{0}說：「{1}」", e.from, e.text) : `${e.from}${e.text}`, "say");
      if (e.chat === "say") chatOut(tr("{0}說：「{1}」", e.from, e.text), "say");
      break;
    }
    case "notice": out(e.text, "sys"); break;
    case "verdict": out(e.ok ? tr("評定通過！") : tr("評定不通過：{0}", e.reason ?? ""), e.ok ? "good" : "err"); if (!e.ok) guestReady(); break;
    case "denied": rejoin = null; curtainDown(); out(tr("進不了房間：{0}", e.reason), "err"); backHome(tr("回到你自己的世界。")); break;
    case "closed": lostHost(); break;
  }
}

function othersMoved(a: Action): void {
  if (a.type !== "move" || a.player === ME) return;
  const o = game.players.get(a.player), p = game.players.get(ME);
  if (!o?.character || !p) return;
  const d = DIRS[a.dir];
  const near = (x: number, y: number) => Math.abs(x - p.x) <= 1 && Math.abs(y - p.y) <= 1;
  if (near(o.x, o.y) && !near(o.x - d.dx, o.y - d.dy)) out(tr("{0}走了過來。", o.character.name), "say");
  else if (!near(o.x, o.y) && near(o.x - d.dx, o.y - d.dy)) out(tr("{0}往{1}邊離開了。", o.character.name, tr(d.zh)), "say");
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
    out(words.length || ms.length ? tr("你教過的字：\n{0}\n你的快捷指令：\n{1}", words.join("\n") || tr("  （沒有）"), ms.join("\n") || tr("  （沒有）")) : tr("你未教過我任何字。例如：alias 揍 打，或者 alias kk 殺野狗"), "box");
    return;
  }
  if (!body) { out(tr("用法：alias <新字> <指令>，例如 alias 揍 打；alias kk 殺野狗"), "err"); return; }
  const verb = more.length === 1 ? verbOf(body) : null;
  if (verb) {
    if (learn(name, verb)) out(tr("記住了：「{0}」就是「{1}」。", name, body), "good");
    else out(tr("「{0}」已經有其他意思，或者不可以用。", name), "err");
    return;
  }
  macros = { ...macros, [name]: body };
  writeMap(MACROS_KEY, macros);
  out(tr("記住了：打「{0}」就等於打「{1}」。", name, body), "good");
}

function unalias(name: string): void {
  const w = name.trim();
  const words = readMap(WORDS_KEY);
  if (words[w]) {
    const rec = C.verbs.get(words[w]);
    if (rec) C.verbs.add({ ...rec, words: rec.words.filter((x) => x !== w) });
    delete words[w];
    writeMap(WORDS_KEY, words);
    out(tr("不再記住「{0}」。", w), "sys");
  } else if (macros[w]) {
    delete macros[w];
    writeMap(MACROS_KEY, macros);
    out(tr("刪除了快捷指令「{0}」。", w), "sys");
  } else out(tr("你沒有教過「{0}」。", w), "err");
}

/** Names that may start a command's target here: NPC names, titles, English ids, other players. */
function peopleHere(): string[] {
  const p = game?.players.get(ME);
  if (!p) return [];
  const names: string[] = [];
  for (const n of game.npcsAt(p.x, p.y)) names.push(n.def.name, ...(n.def.title ? [n.def.title, n.def.title + n.def.name] : []), ...n.def.ids);
  for (const o of game.players.values()) if (o.id !== ME && o.character && !o.gone && o.x === p.x && o.y === p.y) names.push(o.character.name);
  // everyone else in the world too, for tell
  for (const o of game.players.values()) if (o.id !== ME && o.character && !names.includes(o.character.name)) names.push(o.character.name);
  return names;
}

function guessChips(word: string, options: Guess[]): void {
  setChips([
    ...options.map((o) => ({
      label: o.label,
      onTap: () => {
        if (word && learn(word, o.verb)) out(tr("記住了：以後「{0}」就是「{1}」。", word, o.label.slice(0, 1)), "good");
        run(o.line);
      },
    })),
    back,
  ]);
}

// ---------- 軍師 (shared/advice.ts): answers questions in one's own words, on any phone, with no model and no network ----------

const adviceCtx = (): AdviceCtx => {
  const places = new Set([...seenSpots()].map((k) => k.split("|")[0]));
  return { seen: (pl) => places.has(pl), where: (x, y) => { const b = bearing(x, y), p = me(); return x === p.x && y === p.y ? b : `${b}（${coordText(x, y)}）`; } };
};
/** The next line typed is a question for the 軍師, whatever its words. */
let asking = false;
/** Words that say something to somebody: a question in them is not for the 軍師. */
const TALK_VERBS = new Set(["ask", "say", "tell", "reply", "chat", "rumor", "shout", "team", "clan", "emote", "post", "describe", "nick", "alias", "unalias", "help", "choose"]);
function adviceView(a: Advice, asked = ""): void {
  menuTitle = tr("軍師"); sheetResult = "";
  popNote = a.text;
  setChips([
    ...a.acts.map((x, i): Chip => ({ label: x.label, cls: i ? "" : "primary", onTap: () => {
      if (x.ask) askAdvice(x.ask);
      else if (x.go) { const g = x.go; out(tr("（帶路：往{0}去，{1}）", g.name, bearing(g.x, g.y)), "sys"); walkTo(g.x, g.y, true); showMain(); }
      else if (x.line) run(x.line);
    } })).filter((x, i, all) => all.findIndex((y) => y.label === x.label) === i),
    ...sec(tr("問別的"), [...ASKED.filter((x) => !a.acts.some((y) => y.ask === x.ask)).map((x): Chip => ({ label: tr(x.label), onTap: () => askAdvice(x.ask) })), { label: tr("⌨ 自己問"), cls: "kb", onTap: () => { asking = true; showMain(); setTyping(true); out(tr("想問什麼？用平常的話打就行，例如「哪裡買劍」「我打得過山賊嗎」。"), "sys"); } }]),
    ...(asked ? sec(tr("問問這裡的人"), askPeople(asked)) : []),
    // a riddle's answer may sound like a question
    ...(asked && !/^[\x00-\x7f]+$/.test(asked) && [...asked].length <= 40 ? sec(tr("還是你想"), [{ label: tr("說出來：「{0}」", [...asked].slice(0, 8).join("")), onTap: () => run(`say ${asked}`) }]) : []),
    back,
  ]);
  stayChips = true;
}
function askAdvice(q: string, typed = ""): boolean {
  const a = advise(game, me(), q, adviceCtx());
  if (!a) return false;
  adviceView(a, typed);
  return true;
}
/** In talk with someone here (⌨ 聊別的): what is typed is said to him until you walk off, tap 停, or give a command (owner 2026-12-23: AI people should feel
 *  like a conversation, not one question at a time). */
let talkTo = "";
/** 開口回答…: the next line typed is said aloud, to the riddle that waits here. */
let answering = false;
function startAnswer(): void {
  endTalk(); showMain(); setTyping(true);
  answering = true; cmdEl.value = ""; cmdEl.placeholder = tr("說出你的答案……"); cmdEl.focus();
}
function endAnswer(): void { answering = false; cmdEl.placeholder = tr("輸入指令，例如 look、dig e、help"); }
function startTalk(name: string): void {
  showMain(); setTyping(true);
  if (aiOn) aiWarm();
  talkTo = name; cmdEl.value = ""; cmdEl.placeholder = tr("對{0}說……", name); cmdEl.focus();
  showMain();
}
function endTalk(): void {
  if (!talkTo) return;
  talkTo = "";
  // what was said last is left a while to finish reading
  for (const c of [...liveEl.children]) if (isSpeech(c as HTMLElement) && !c.classList.contains("stay")) window.setTimeout(() => c.remove(), 6000);
  cmdEl.placeholder = tr("輸入指令，例如 look、dig e、help"); }
const hereIs = (name: string): boolean => !!game.findNpc(me(), name) || !!standIn(game, me(), name);
function talkOn(input: string): boolean {
  const t = input.trim();
  if (!talkTo) return false;
  if (!hereIs(talkTo) || me().martial?.fight) { endTalk(); return false; }
  if (!t || /^['":/／]/.test(t)) return false;
  // a plain command still is one: 買饅頭, 笑, 北
  const c = parse(t, ME, pos(), { people: peopleHere() }), aim = c.kind === "action" && "target" in c.action ? c.action.target : undefined;
  // a gesture made in a talk is made to him (owner 2026-12-23: 「聊別的出華佗，但 hi 是向大家？」); hi, thanks and goodbye are words said to him, and answered
  if (c.kind === "action" && c.action.type === "social" && !c.action.target && !["hi", "thank", "bye"].includes(c.action.social)) { act({ ...c.action, target: talkTo }); showMain(); return true; }
  const word = c.kind === "action" && c.action.type === "social" && !c.action.target;
  if (!word && !isQuestion(t) && [...t].length <= 12 && (!!verbOf(t) || (c.kind === "action" && c.action.type !== "say" && (typeof aim !== "string" || !!game.findTarget(me(), aim))))) return false;
  act({ type: "ask", player: ME, target: talkTo, topic: t });
  showMain();
  return true;
}
/** A typed line that is a question: answered before the parser can take it for a command (「拜師要點做」 was 拜「要點做」). */
function questionTyped(input: string): boolean {
  const t = input.trim();
  if (/^['":/／]/.test(t) || TALK_VERBS.has(leadVerb(t) ?? "") || !isQuestion(t)) return false;
  // someone here is being asked: 「向小二問…」
  return !/^(?:向|同|跟|對).+(?:問|說|講)/.test(t) && askAdvice(t, t);
}

// ---------- optional AI helper (Chrome's built-in model, only if this browser has it) ----------

const AI_KEY = "blockverse.ai";
let aiOn = false;
try { aiOn = localStorage.getItem(AI_KEY) === "1"; } catch { /* ignore */ }

/** How often your own Chrome AI answered for someone since the page was opened, and how often nothing usable came. */
const aiTold = { ok: 0, none: 0, why: "", sec: 0 };
let aiState: Awaited<ReturnType<typeof aiAvailability>> = "none";
void aiAvailability().then((x) => { aiState = x; });
/** Offered where one talks to people, while this browser has an AI that is not on. */
const aiChip = (): Chip[] => (aiOn || aiState === "none" || aiState === "unavailable" ? [] : [{ label: tr("✧ 開 Chrome AI"), cls: "kb", onTap: () => { showMain(); out(tr("正在準備 Chrome AI……第一次要下載模型，可能要好一會兒。"), "sys"); void toggleAi().then(() => { if (aiOn && aiReady()) out(tr("Chrome AI 開好了。沒有現成答案的話，會由它來回答，前面有「✧ AI」。"), "good"); }); } }]);
async function refreshAiRow(): Promise<void> {
  const n = mode === "local" && game ? Object.values(loadLearned(game.world.seedText)).reduce((a, b) => a + b.length, 0) : 0;
  $("learntRow").hidden = !n;
  $("learntNote").textContent = tr("這個世界的人向 AI 學了 {0} 句話。這些話和原本的劇情分開存放，清除後不影響存檔。", n);
  const state = await aiAvailability();
  const row = $("aiRow");
  const btn = $("aiBtn");
  row.hidden = false;
  btn.hidden = state === "none" || (state === "unavailable" && !aiOn);
  // said plainly, not hidden (owner 2026-12-23: 「我不確定有沒有觸發 ai」)
  if (btn.hidden) { $("aiStatus").textContent = tr("這台裝置用不到 Chrome AI（要電腦版 Chrome，而且電腦夠快）。公開世界的人照樣會用伺服器的 AI，大約十次有一次。"); return; }
  btn.setAttribute("aria-pressed", String(aiOn));
  btn.textContent = !aiOn ? tr("沒開・按此開") : aiReady() ? tr("✓ 開著") : tr("叫醒中……");
  $("aiStatus").textContent = aiOn && aiReady() ? tr("已開啟：指令照常執行，不經過 AI。只有完全看不懂的句子，才請這台電腦的 Chrome AI 猜你的意思，會動手或花錢的事先問過你。你問人的話沒有現成答案時，也由它來回答，前面有「✧ AI」。") + tr("\n這次開頁之後：答了 {0} 句，{1} 次沒答成。", aiTold.ok, aiTold.none) + (aiTold.sec ? tr("最近一句用了 {0} 秒。", aiTold.sec) : "") + (aiTold.why ? tr("\n上次沒答成：{0}", aiTold.why) : "")
    : aiOn ? tr("已開啟，正在叫醒 AI……過幾秒就好。") + (aiWhy ? tr("\n上次沒答成：{0}", aiWhy) : "")
    : state === "available" ? tr("這台裝置的 Chrome 有內建 AI，可以幫你把自由的說法轉成指令（不用上網、免費）。")
      : tr("這台裝置的 Chrome 有內建 AI，第一次開啟要下載模型（數 GB，請用 Wi-Fi）。");
}

/** The switch is the player's wish and only his tap changes it: a start that fails is tried again (wakeAi), never written down as "off" (owner 2026-12-23:
 *  「after reload, the chrome ai will auto disconnect」). */
async function toggleAi(): Promise<void> {
  aiOn = !aiOn;
  try { localStorage.setItem(AI_KEY, aiOn ? "1" : "0"); } catch { /* ignore */ }
  if (!aiOn) { aiStop(); void refreshAiRow(); return; }
  $("aiBtn").textContent = tr("叫醒中……");
  $("aiStatus").textContent = tr("正在準備 AI……");
  const ok = await aiStart(locale() === "en", (share) => { $("aiStatus").textContent = tr("正在下載 AI 模型……{0}%", Math.round(share * 100)); });
  if (!ok && aiOn) out(tr("Chrome AI 還沒醒，會自動再試。原因可以在 ☰ 的設定裡看。"), "err");
  void refreshAiRow();
}

/** Who here could be asked something the game has no answer to (owner 2026-12-23: 「問 AI 額外問題要對 npc 問，再按 npc 性格回應，不是自由 AI chat」). */
const askable = (): string[] => (game.minds ? [...game.npcsAt(me().x, me().y).filter((n) => !n.def.beast).map((n) => n.def.name), ...[...game.players.values()].filter((o) => o.stand && !o.gone && o.x === me().x && o.y === me().y).map((o) => o.name)] : []);
const askPeople = (q: string): Chip[] => askable().slice(0, 4).map((n) => ({ label: tr("問{0}", n), onTap: () => { act({ type: "ask", player: ME, target: n, topic: q }); startTalk(n); } }));
/** The parser did not understand: ask the AI (if on), else show guesses (`plain`). A line that starts with a command word never comes here
 *  (owner 2026-12-23: 「打 cmd 都亂 convert」): what was wrong with it is told instead. */
let aiTurn = 0;
function askAi(input: string, plain: () => void): void {
  const turn = ++aiTurn, at = lastInput, list = candidates(game, me(), input);
  out(tr("（AI 正在幫你想……）"), "sys");
  void aiPick(promptFor(game, me(), input, list), list.length).then((a) => {
    // something else was typed or tapped meanwhile: too late to speak
    if (turn !== aiTurn || lastInput !== at || !me()?.character) return;
    const picks = a ? [a.best, a.second].filter((n) => n > 0).map((n) => list[n - 1]) : [];
    if (!picks.length) { plain(); return; }
    if (a!.sure && a!.best && picks[0].safe) { out(tr("AI 理解為：{0}", picks[0].label), "sys"); run(picks[0].line, true); return; }
    menuTitle = tr("你是想……"); sheetResult = "";
    popNote = tr("AI 猜你想做的是這個。對的話按一下，不對就不用理會。");
    setChips([...picks.map((c, i): Chip => ({ label: c.label, cls: i ? "line" : "primary line", onTap: () => run(c.line, true) })),
      ...(/^[\x00-\x7f]+$/.test(input) ? [] : [{ label: tr("說出來：「{0}」", [...input.trim()].slice(0, 8).join("")), cls: "line", onTap: () => run(`say ${input.trim()}`) }]), back]);
  });
}
const aiFor = (input: string): boolean => aiOn && aiReady() && !/^\s*[/／]/.test(input) && !leadVerb(input) && !/^\s*[a-z]+\s*$/i.test(input);
function notUnderstood(input: string, message: string, word: string, options: Guess[]): void {
  const plain = () => { out(message, "err"); guessChips(word, options); };
  if (aiFor(input)) askAi(input, plain); else plain();
}

// ---------- doing things again ----------
// 再 / ! repeats the last command that did something; "掘東 4次", "東×5", "#3 練劍" repeat a command (one after
// another as each one lands, stopping at the first failure). Without a count a command runs once (owner's wish).
const REPEAT_MAX = 20;
let lastLine = "";
/** What ↻ shows for lastLine: the chip that ran it, or the line typed. */
let lastLabel = "";
/** The last few commands run (owner 2026-12-15: 按鍵 history up to 5), newest first, each a ↻ chip; kept per browser.
 *  Walking and looking are left out, they would wash everything else away. */
const HISTORY_MAX = 5;
let history: { line: string; label: string }[] = [];
try { history = JSON.parse(localStorage.getItem("blockverse.history") ?? "[]").slice(0, HISTORY_MAX); } catch { history = []; }
let historyTap: { line: string; label: string } | null = null;
function remember(line: string, label: string): void {
  history = [{ line, label }, ...history.filter((h) => h.line !== line)].slice(0, HISTORY_MAX);
  try { localStorage.setItem("blockverse.history", JSON.stringify(history)); } catch { /* ignore */ }
}
/** Label of the chip being tapped, while its command runs. */
let tapLabel = "";
let repeat: { line: string; left: number } | null = null;
let againTimer = 0;
/** 搜索 pressed where an errand sent one: again and again until something is found (walked 2026-12-26: 25 taps for eight herbs). */
let seek: { item: string; had: number; left: number } | null = null;
function seekHere(item: string): void { const had = amountOf(me().inventory, item); run("search"); seek = { item, had, left: 8 }; if (mode !== "guest") seekOn(); }
function seekOn(): boolean {
  const s = seek; if (!s) return false;
  const t = pointTo(), p = me();
  if (amountOf(p.inventory, s.item) > s.had || s.left-- <= 0 || !t?.find || t.x !== p.x || t.y !== p.y) { seek = null; return false; }
  clearTimeout(againTimer); againTimer = window.setTimeout(() => { if (seek === s) run("search", false, true); }, 450);
  return true;
}
/** 歇到天黑, in a world of one's own (walked 2026-12-27: a hundred and twenty errands want the night, and by day one stood there for up to five minutes): the hours go by quickly, until dark, a
 *  fight, or anything else he does. */
let restTo: string | null = null;
function restTillDark(): void {
  const p = me(); restTo = `${p.x},${p.y}`;
  out(tr("（你找個不礙事的角落坐下來，看著日影慢慢移過去。想做別的事，隨時去做就好。）"), "sys");
  const go = (): void => {
    const q = me(), m = q?.martial;
    if (!restTo) return;
    if (mode !== "local" || !m || m.fight || m.faint || m.busy || restTo !== `${q.x},${q.y}` || untilNight(game, q) === undefined) { restTo = null; showMain(); return; }
    session!.act({ type: "tick", player: ME, n: 4 }); window.setTimeout(go, 100);
  };
  window.setTimeout(go, 300);
}
/** 閉門苦練: at one's own master's, learning and sleeping by turns until the 潛能 is spent, and then practising what is enabled till it is level with its basic (walked 2026-12-26: it took eighty taps, one after another). */
let drill: { at: string; pot: number; now: string; idle: number; lv: Record<string, number> } | null = null;
const drillSkill = (): string | undefined => { const p = me(), m = p.martial!; if (!folkHere(p).some((n) => isPupil(m, n.id))) return undefined; return trainTip(game, p, adviceCtx(), true)?.acts.find((x) => x.line?.startsWith("learn "))?.line ?? practiceLine(m); };
function drillOn(): void {
  const p = me(), m = p.martial!;
  if (!drill) { if (!drillSkill()) return; out(tr("（閉門苦練：學累了就睡，睡醒再學；潛能用完，再練激發了的武功，追上基本功為止。想做別的事，隨時去做就會停。）"), "sys"); drill = { at: `${p.x},${p.y}`, pot: m.pot, now: "", idle: 0, lv: Object.fromEntries(Object.entries(m.skills).map(([k, s]) => [k, s.lv])) }; hurryDrill(drill); }
  if (m.fight || m.faint || m.journey || drill.at !== `${p.x},${p.y}`) { drill = null; return; }
  if (m.busy) return;
  const now = `${m.pot}|${Object.values(m.skills).map((s) => `${s.lv}.${s.pts}`).join()}`; if (now !== drill.now) { drill.now = now; drill.idle = 0; } else if (++drill.idle > 4) { drill = null; showMain(); return; } // refused, one way or another
  const line = drillSkill();
  if (!line) {
    const up = Object.entries(m.skills).filter(([k, s]) => s.lv > (drill!.lv[k] ?? 0)).map(([k, s]) => tr("{0} {1} 級", skillName(k), s.lv));
    out(tr("（苦練完了，用了 {0} 點潛能。{1}）", drill.pot - m.pot, up.join(tr("、"))), "good"); drill = null; showMain(); return;
  }
  run(m.jing.cur < m.jing.max * 0.3 || line.startsWith("practice") && m.qi.cur < m.qi.max * 0.3 ? "sleep" : line, false, true);
}
/** In a world of one's own the hours of 閉門苦練 go by quickly (walked 2026-12-27: 1,600 潛能 took ten minutes of looking on); every rule of learning and sleeping is as before, only the clock runs. */
function hurryDrill(d: typeof drill): void {
  const go = (): void => {
    if (!drill || drill !== d || mode !== "local") return;
    session!.act({ type: "tick", player: ME, n: 1 }); window.setTimeout(go, 100);
  };
  window.setTimeout(go, 600);
}
function stopRepeat(): void { follow = undefined; repeat = null; seek = null; drill = null; restTo = null; digWalk = null; clearTimeout(againTimer); if (walkGoal) { walkGoal = null; drawMap(); } }
/** Commands that take a count of their own (學…十次, 買兩個, 打坐 30): never split into repeats. */
const COUNTED = new Set(["learn", "practice", "buy", "sell", "dazuo", "tuna", "study", "deposit", "withdraw", "get", "drop", "give", "put"]);
function leadVerb(line: string): string | null {
  if (SENTENCE.test(line.trim())) return null;
  const t = line.trim();
  const en = t.split(/\s+/)[0];
  for (let n = Math.min(5, t.length); n >= 1; n--) { const v = verbOf(t.slice(0, n)); if (v) return v; }
  return verbOf(en);
}
function splitRepeat(line: string): { line: string; n: number } | null {
  const t = line.trim();
  const m = t.match(/^#\s*(\d+)\s+(.+)$/);
  const [cmd, num] = m ? [m[2], m[1]]
    : (t.match(/^(.+?)\s*[x×*]\s*(\d+)$/i) ?? t.match(/^(.+?)\s*([0-9一二兩三四五六七八九十廿]+)\s*(?:次|下|遍|回)$/) ?? []).slice(1);
  const n = num ? parseNumber(num) : null;
  if (!cmd?.trim() || !n || n < 2) return null;
  // only a command is repeated: 「叩樹三下」 is something to say or do once
  const c = parse(cmd.trim(), ME, pos(), { people: peopleHere() });
  if (c.kind === "error" || c.kind === "unknown" || c.kind === "say" || c.kind === "emote") return null;
  return { line: cmd.trim(), n: Math.min(n, REPEAT_MAX) };
}
// walking to a map square: a fresh path from where you stand before every step (drink may make you stagger)
const WALK_MAX = 80, WALK_SPAN = 14;
let walkGoal: { x: number; y: number; left: number; span: number } | null = null;
/** Ground one could dig through on the way (outside towns and places, anything with hardness). */
function diggable(x: number, y: number): boolean {
  const t = game.world.get(x, y);
  return t !== "void" && !game.world.isTown(x, y) && (C.tiles.get(t)?.hardness ?? 0) > 0;
}
/** How wide one passes those that attack. */
const BERTH = 2;
/** The way last found, and to where: followed until something stands in it. */
let route: { key: string; way: Map<number, Dir4>; shy: boolean } | undefined;
/** One step of the way there: round whatever attacks and is a match for you, if there is a way round; else the shortest. */
function pathStep(fx: number, fy: number, tx: number, ty: number, span = WALK_SPAN, dig = false): DirId | null {
  const exp = me().martial?.exp ?? 0, off = (n: { x: number; y: number }, x: number, y: number) => Math.max(Math.abs(n.x - x), Math.abs(n.y - y));
  const foes = [...game.npcs.values()].filter((n) => { const d = C.npcs.get(n.id); return !!d?.aggressive && !d.tale && !n.dead && (d.exp ?? 0) * 2 > exp && off(n, tx, ty) > BERTH && off(n, fx, fy) <= span; });
  const key = `${tx},${ty},${dig}`, open = (x: number, y: number) => ((x === tx && y === ty) && (!wary(x, y) || Math.abs(x - fx) + Math.abs(y - fy) === 1)) || (!wary(x, y) && canStep(me(), game.world.get(x, y))) || (dig && diggable(x, y));
  if (route?.key === key) {
    const d = nextStep(route.way, fx, fy), nx = d && fx + DIRS[d].dx, ny = d && fy + DIRS[d].dy;
    if (d && nx !== undefined && ny !== undefined && open(nx, ny) && !(route.shy && foes.some((n) => off(n, nx, ny) <= BERTH && off(n, nx, ny) <= off(n, fx, fy)))) return d;
  }
  if (!canStep(me(), game.world.get(tx, ty)) && !(dig && diggable(tx, ty))) return null;
  const near = foes.length ? wayTo_(fx, fy, tx, ty, span, open, (x, y) => foes.some((n) => off(n, x, y) <= BERTH && off(n, x, y) <= off(n, fx, fy))) : undefined, way = near ?? wayTo_(fx, fy, tx, ty, span, open);
  route = way && { key, way, shy: !!near }; return (way && nextStep(way, fx, fy)) ?? null;
}
function wayTo_(fx: number, fy: number, tx: number, ty: number, span: number, open: (x: number, y: number) => boolean, shy?: (x: number, y: number) => boolean): Map<number, Dir4> | undefined {
  const places = game.world.places, a = places.outside(fx, fy), b = places.outside(tx, ty);
  return findWay(fx, fy, tx, ty, {
    open: (x, y) => (x === tx && y === ty) || (!shy?.(x, y) && open(x, y)),
    // a door (圖中圖) puts you somewhere else: the step lands on its far side
    land: (x, y) => { const to = game.world.placeAt(x, y)?.to, t = to ? places.doorTarget(to) : null; return t ? [t.x, t.y] : [x, y]; },
    near: (x, y) => (Math.abs(x - fx) <= span && Math.abs(y - fy) <= span) || (Math.abs(x - tx) <= span && Math.abs(y - ty) <= span),
    plain: a.x === fx && a.y === fy && b.x === tx && b.y === ty,
  });
}
/** Weapon and armour off, for a bout that wants it. */
function bareHands(): void { const m = me().martial!; if (m.wield) act({ type: "unwield", player: ME }); if (m.wear) act({ type: "remove", player: ME, item: m.wear }); }
/** Who would take one over to a square no road leads to, if one can walk to him. */
function boatman(x: number, y: number): { x: number; y: number; name: string } | undefined {
  const p = me(), out = (ax: number, ay: number) => game.world.places.outside(ax, ay);
  const joined = (ax: number, ay: number, bx: number, by: number) => { const a = out(ax, ay), b = out(bx, by); return (ax === bx && ay === by) || !!pathStep(ax, ay, bx, by, Math.max(WALK_SPAN, Math.abs(a.x - b.x) + 8, Math.abs(a.y - b.y) + 8)); };
  for (const n of C.npcs.list()) {
    const s = n.ferry && game.npcs.get(n.id), to = s && !s.dead ? game.world.places.findRoom(n.ferry!.to) : undefined;
    // (only a landing near by is worth the search)
    if (!s || !to || Math.abs(out(to.x, to.y).x - out(x, y).x) + Math.abs(out(to.x, to.y).y - out(x, y).y) > 60) continue;
    // (from the island first: it is soon walked over, where a search from this side runs through the whole country: 3 seconds)
    if (joined(to.x, to.y, x, y) && !joined(to.x, to.y, p.x, p.y) && joined(p.x, p.y, s.x, s.y)) return { x: s.x, y: s.y, name: n.name };
  }
  return undefined;
}
/** The near end of the plank road this spot belongs to. */
function plankRoadOf(x: number, y: number): { x: number; y: number } | undefined {
  if (!inPocket(y)) return undefined; const w = game.world.places, here = game.world.placeAt(x, y)?.place;
  for (const r of [...PLANK_ROADS, ...DRIFTS]) { const s = w.findRoom(r.near); if (s && game.world.placeAt(s.x, s.y)?.place === here) return s; }
  return undefined;
}
function walkTo(x: number, y: number, far = false): void {
  if (wizard || !game?.players.get(ME)?.character) return;
  stopRepeat();
  const p = me();
  // measured on the world map: an interior counts as where its door stands
  const a = game.world.places.outside(p.x, p.y), b = game.world.places.outside(x, y);
  const span = far ? Math.max(WALK_SPAN, Math.abs(b.x - a.x) + 8, Math.abs(b.y - a.y) + 8) : WALK_SPAN;
  if (far) {
    // over water: to the one with a boat (walked 2026-12-27: 李逵 and 湯隆 live on 梁山, and 「找不到路走過去」 was all that was said, time after time)
    const b = boatman(x, y);
    if (b && b.x === p.x && b.y === p.y) { out(tr("（那裡隔著水。{0}就在這裡，按他，看他肯不肯送你過去。）", b.name), "sys"); return; }
    if (b) { out(tr("（那裡隔著水，走不過去。先去找{0}，他有辦法送你過去：座標 {1}。）", b.name, coordText(b.x, b.y)), "sys"); walkTo(b.x, b.y, true); return; }
  }
  const d = pathStep(p.x, p.y, x, y, span);
  if (!d && inPocket(y) && plankRoadOf(x, y)) {
    // (one's own footprints one may follow; an untried plank one looks at first)
    const start = plankRoadOf(x, y)!; out(DRIFTS.some((d) => game.world.placeAt(start.x, start.y)?.room === d.near) ? tr("（要過流沙河。河上得自己走，看準了沙再踩。）") : tr("（要過棧道。棧道得自己一步一步走，先看清楚腳邊的板。）"), "sys");
    if (plankRoadOf(p.x, p.y)?.x !== start.x) walkTo(start.x, start.y, true); return;
  }
  if (!d) {
    // no way round: a second tap on the same square digs a way there (owner 2026-12-17: 「過不去但再按同一位置可否自動行 dig」)
    const canDig = !!pathStep(p.x, p.y, x, y, span, true);
    const again = digAsk && digAsk.x === x && digAsk.y === y && Date.now() - digAsk.at < 10000;
    if (canDig && again) {
      digAsk = null;
      digWalk = { x, y, left: DIG_WALK_MAX, span };
      out(tr("（一路挖過去……按其他指令就停）"), "sys");
      drawMap();
      digOn();
      return;
    }
    digAsk = canDig ? { x, y, at: Date.now() } : null;
    out((canStep(me(), game.world.get(x, y)) ? tr("找不到路走過去。") : tr("那一格走不進去。")) + (canDig ? tr("再按一次同一格，就一路挖過去。") : ""), "err");
    return;
  }
  walkGoal = { x, y, left: far ? WALK_MAX * 3 : WALK_MAX, span };
  drawMap();
  run(d, false, true);
}
/** Digging a way: step where one can, dig where one cannot, until there. */
const DIG_WALK_MAX = 300;
let digWalk: { x: number; y: number; left: number; span: number } | null = null;
let digAsk: { x: number; y: number; at: number } | null = null;
function digOn(): boolean {
  const g = digWalk;
  if (!g) return false;
  const p = me();
  const d = g.left-- > 0 ? pathStep(p.x, p.y, g.x, g.y, g.span, true) : null;
  if (!d) { digWalk = null; drawMap(); if (p.x === g.x && p.y === g.y) out(tr("（挖到了。）"), "sys"); return true; }
  const nx = p.x + DIRS[d].dx, ny = p.y + DIRS[d].dy;
  const line = canStep(p, game.world.get(nx, ny)) ? d : `dig ${d}`;
  againTimer = window.setTimeout(() => { if (digWalk === g) run(line, false, true); }, 220);
  return true;
}
/** Said once as one walks by something worth stopping for; the map shows where. */
const notedFinds = new Set<string>();
function noteFinds(): void {
  const p = me(); for (const f of findsNear(game, p.x, p.y, 3)) { const k = `${f.x},${f.y},${f.item}`; const roof = restAt(game, f.x, f.y); if (notedFinds.has(k) || (!roof && !isRare(f.item) && p.martial!.wild?.includes(f.item))) continue; notedFinds.add(k); // (of the common things one knows, the leaf on the map is enough)
    out(roof ? tr("（路過{0}，可以歇一歇：{1}）", roof, bearing(f.x, f.y)) : tr("（路邊有{0}：{1}）", C.items.get(f.item)!.name, bearing(f.x, f.y)), "sys"); }
}
/** On a long way, where one might rest (owner 2026-12-29: 「可考慮有中轉」). */
function restLine(x: number, y: number): string {
  const p = me(), a = game.world.places.outside(p.x, p.y), b = game.world.places.outside(x, y), r = restOnWay(game, a, b);
  return r ? tr("\n路遠，中途可以在{0}歇腳：座標 {1}（{2}）。", r.name, coordText(r.x, r.y), bearing(r.x, r.y)) : "";
}
/** Whom the walk is to, if to a person. */
let follow: { npc: string; left: number } | undefined;
let standing = false;
function walkOn(): boolean {
  const g = walkGoal;
  if (!g) return false;
  const p = me();
  // in the wind of 黃風嶺 one who walks by himself has the sense to stand still
  if (blowsHere(game, p.x, p.y) && !grounded(p)) {
    if (!standing) { standing = true; out(tr("（風太大，先站住，等它過去再走。）"), "sys"); }
    againTimer = window.setTimeout(() => { if (walkGoal === g) walkOn(); }, 500); return true;
  }
  standing = false;
  const d = g.left-- > 0 ? pathStep(p.x, p.y, g.x, g.y, g.span) : null;
  if (!d) {
    walkGoal = null; drawMap();
    // he has gone on a few steps meanwhile, or the way was long (walked 2026-12-28: 磨勒 never was where one had been sent)
    const f = follow, s = f && game.npcs.get(f.npc);
    if (f && s && f.left > 0 && (s.x !== p.x || s.y !== p.y)) { walkTo(s.x, s.y, true); if (walkGoal) follow = { npc: f.npc, left: f.left - 1 }; }
    return true;
  }
  noteFinds();
  againTimer = window.setTimeout(() => { if (walkGoal === g) run(d, false, true); }, 200);
  return true;
}

/** After one of my actions lands: carry on with a walk, a repeat or a dig in progress. */
function carryOn(): void {
  if (walkOn()) return;
  if (digOn()) return;
  if (seekOn()) return;
  if (repeat && repeat.left > 0) {
    const r = repeat;
    r.left--;
    againTimer = window.setTimeout(() => { if (repeat === r) run(r.line, false, true); }, 260);
  } else repeat = null;
}

/** The line comes from the typing bar. Only what is typed is said to the one you are talking with: a button's command is a command (owner 2026-12-23: a tap on
 *  胡大夫's 問草藥 came out as 「你向華佗打聽『ask 胡大夫 about 草藥』」). */
let typedNow = false;
function run(input: string, fromAi = false, again = false): void {
  try { runLine(input, fromAi, again); } finally { if (tapping) ranAt = menuSeq; }
}
function runLine(input: string, fromAi: boolean, again: boolean): void {
  lastInput = Date.now();
  // let go of a 線上房 while idle: this first command takes you back in
  if (idleOut && mode === "local") { const r = idleOut; idleOut = null; out(tr("重新連回線上房 {0}……", r.code), "sys"); joinOnline(r.code, r.pass, null); return; }
  if (wizard) { wizardInput(input); return; }
  if (/^\s*(?:cls|clear|清屏|清除|清畫面|清空)\s*$/i.test(input)) { clearLog(); return; }
  if (!again && !fromAi) {
    stopRepeat();
    rejoin = null;
    if (/^\s*(?:再|再嚟|再來|再做|again|!|！)\s*$/i.test(input)) {
      if (!lastLine) { out(tr("還沒有可以再做的指令。"), "err"); return; }
      input = lastLine;
    }
    const r = splitRepeat(input);
    // learn / practice / buy already take a count themselves (學…十次, 買兩個): leave those to the parser
    const whole = r ? parse(input, ME, pos(), { people: peopleHere() }) : null;
    const counted = (whole?.kind === "action" && ["times", "count", "amount"].some((k) => k in whole.action)) || COUNTED.has(leadVerb(input) ?? "");
    if (r && !counted && !/[;；]/.test(r.line)) {
      repeat = { line: r.line, left: r.n - 1 };
      out(tr("（重複 {0} 次：{1}，輸入其他指令就停止）", r.n, r.line), "sys");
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
  if (!again && liveMode()) freshLive(input);
  // a plain step is not echoed: the history marks where you went (— 廣場邊 → 北大街 —)
  if (!fromAi && !(again && (walkGoal || digWalk)) && !/^\s*(?:[nsew]|北|南|東|西)\s*$/i.test(input)) out(`> ${input}`, "echo");
  const [verbWord, ...restWords] = line.trim().split(/\s+/);
  if (verbWord === "alias") { alias(restWords.join(" ")); return; }
  if (verbWord === "unalias") { unalias(restWords.join(" ")); return; }
  if (!fromAi && !again && !chatView && me().character) {
    const was = asking;
    asking = false;
    if (was && !/^['":/／]/.test(line.trim())) { if (!askAdvice(line.trim())) adviceView({ text: tr("這個我答不上來。換個說法，或者看看下面的。"), acts: [] }, line.trim()); stayChips = false; return; }
    if (typedNow && answering) { // a riddle is answered in one's own words, whatever they are
      const asked = riddleHere(game, me())?.words;
      endAnswer();
      if (asked && line.trim() && !/^['":/／]/.test(line.trim())) { act({ type: "say", player: ME, text: line.trim().replace(/^(?:說|say)\s+/i, "") }); stayChips = false; showMain(); return; }
    }
    // what a place waits for may be typed as it is, without 說 (owner 2026-12-26: 「結果要拍到命令，很難中」)
    if (typedNow && answersHere(game, me(), line) && !/^\s*(?:說|say|叫|喊)\s/i.test(line)) { act({ type: "say", player: ME, text: line.trim().replace(/^['":]\s*/, "") }); stayChips = false; return; }
    if (typedNow && talkOn(line)) { stayChips = false; return; }
    if (questionTyped(line)) { stayChips = false; return; }
  }
  const c = parse(line, ME, pos(), { people: peopleHere() });
  // on the 傾偈 page what you type is said on the chat channel, unless it is a talk command or starts with /
  if (chatView && !fromAi && !again) {
    const talk = (c.kind === "action" && (TALK_ACTIONS.has(c.action.type) || (c.action.type === "clan" && c.action.op === "say"))) || c.kind === "reply";
    if (!talk && !/^[/／]/.test(input.trim())) { chatSay(input.trim()); return; }
    if (!talk) showView(false);
  }
  // a question the 軍師 has no answer to: say so, and offer what can be asked
  if (!fromAi && (c.kind === "unknown" || c.kind === "error") && isQuestion(input) && !leadVerb(input)) {
    const none = () => adviceView({ text: tr("這個我答不上來。換個說法，或者看看下面的。"), acts: [] }, input.trim());
    if (aiFor(input)) askAi(input, none); else none();
    stayChips = false; return;
  }
  if (typedNow && !fromAi && !again && !chatView && (c.kind === "unknown" || c.kind === "error") && riddleHere(game, me())?.words) { act({ type: "say", player: ME, text: line.trim() }); return; }
  if (c.kind === "unknown") {
    if (fromAi) { out(c.message, "err"); guessChips(c.word, c.options); return; }
    notUnderstood(input, c.message, c.word, c.options);
    return;
  }
  if (c.kind === "error" && !fromAi && aiFor(input)) { askAi(input, () => { out(c.message, "err"); offerSayDo(input); }); return; }
  switch (c.kind) {
    case "action":
      if (!again && !fromAi) {
        lastLine = input.trim();
        lastLabel = historyTap?.line === lastLine ? historyTap.label : (tapLabel.startsWith("↻") ? lastLabel : tapLabel) || lastLine;
        if (!["move", "look"].includes(c.action.type)) remember(lastLine, lastLabel);
      }
      else if (again && repeat) lastLine = repeat.line;
      act(c.action);
      break;
    case "host": startHosting(c.pass); break;
    case "join": startJoin(c.code, c.pass); break;
    case "leave": leaveRoom(); break;
    case "online": onlineCmd(c); break;
    case "who": who(); break;
    case "export": bringCharacter(); break;
    case "look":
      // 看準消息, 看清楚燈草… : a line that only starts like 看 may be meant to be done or said
      if (!c.target) showRoom();
      else if (!look(c.target) && offerSayDo(input)) stayChips = true;
      break;
    case "inventory": inventory(); break;
    case "score": score(); break;
    case "hp": hp(); break;
    case "skills": skillsView(c.target); break;
    case "list": shopList(); break;
    case "home": homePage(); break;
    case "quest": questView(); break;
    case "board": boardView(c.id); break;
    case "sagas": openSagas(c.id && C.sagas.has(c.id) ? c.id : undefined); break;
    case "finger": fingerView(c.target); break;
    case "clan": clanView(); break;
    case "gain": gainView(); break;
    case "rank": rankView(); break;
    case "identify": identify(c.item); break;
    case "tune": tune(c.channel); break;
    case "ignore": ignore(c.target); break;
    case "reply": {
      const o = game.players.get(lastTeller);
      if (!o) { out(tr("最近沒有人找過你。"), "err"); break; }
      act({ type: "tell", player: ME, target: o.id, text: c.text });
      break;
    }
    case "estimate": {
      const t = game.findNpc(me(), c.target);
      const them = t ? game.fighter(t.s.id) : [...game.players.values()].find((o) => o.id !== ME && o.name === c.target && o.x === me().x && o.y === me().y);
      const f = them && "m" in them ? them : them ? game.fighter((them as { id: string }).id) : undefined;
      if (!f) { out(tr("這裡沒有這個人。"), "err"); break; }
      out(estimate(game.fighter(ME)!, sized(game, me(), f)) + (t ? sizeUp(game.fighter(ME)!, f, t.def.id) : "") + (t ? tr("（{0}）", tr(PINS[pinOfNpc(t.def)]!)) : ""), "good");
      break;
    }
    case "time": out(tr("現在是{0}。{1}{2}", formatClock(game.time), skyLine(game.time), skySeen(game, me().x, me().y)?.sky ?? ""), "sys"); break;
    case "recipes": recipes(); break;
    case "socials":
      out(tr("表情動作（可以加人名，例如 笑展昭、dunno 小二）：\n{0}", C.socials.list().map((so) => `  ${so.words.find((w) => !/^[\x00-\x7f]+$/.test(w)) ?? so.id}（${so.words.filter((w) => /^[\x00-\x7f]+$/.test(w)).join("/") || so.id}）`).join("\n")), "box");
      break;
    case "help": helpView(c.topic); break;
    case "advise": if (!askAdvice(c.text)) adviceView({ text: tr("這個我答不上來。換個說法，或者看看下面的。"), acts: [] }); break;
    case "mainline": mainPage(); break;
    case "guide": guideView(); break;
    case "map": bigMap(); break;
    case "worlds": openWorlds(); break;
    case "say": act({ type: "say", player: ME, text: c.text }); break;
    case "emote": act({ type: "emote", player: ME, text: c.text }); break;
    case "error":
      out(c.message, "err");
      // words that are not a command may be meant to be said or done (a riddle's answer, knocking on a tree…)
      if (!fromAi && !leadVerb(input) && offerSayDo(input)) stayChips = true;
      break;
  }
  // a step with the large map open leaves it open
  const map = !$("popup").hidden && !bigEl.hidden && /^\s*(?:[nsew]|北|南|東|西)\s*$/i.test(input);
  if (stayChips) stayChips = false; else { showMain(); if (map && walking()) bigMap(); }
}
/** Set by a view that put up its own chips (說明's pages), so run() does not put the main chips back. */
let stayChips = false;

// ---------- tap chips ----------

/** `pin`: the 品階 its name is coloured by (data/pin.ts). */
type Chip = { label: string; cls?: string; pin?: number; /** 剛 快 巧, drawn after the words, or before them (ways.ts). */ ways?: Form[]; wayFirst?: boolean; /** A line of its own: `label`, and these after it (`kindRows`). */ row?: Chip[]; onTap: () => void };

let staying = false; // plays on inside another site's page (ownPage)
let onMain = false;
/** The choices of a tale that lie open: which errand, and at which stage. They are shut when the story goes on without one (a stage with a time limit; 2026-12-26: a tap on the old list chose from the new one). */
let taleOpen: { quest: string; stage: number } | undefined;
const taleGone = (): boolean => { const x = taleOpen && actives(me().martial?.quests).find((a) => a.id === taleOpen!.quest); return !!taleOpen && (!x || !!x.progress || (x.stage ?? 0) !== taleOpen.stage); };
let mainKey = "";
/** Key of what the main chips depend on, to redraw them when it changes on a heartbeat. */
function stateKey(): string {
  const p = game?.players.get(ME);
  const m = p?.martial;
  return p && m ? `${actives(m.quests).map((x) => x.id + (game.questReady(p, x) ? "!" : x.progress) + (x.stage ? "s" + x.stage : "")).join(",")}|${Object.keys(m.quests?.done ?? {}).length}|${[...game.players.values()].filter((o) => o.id !== ME && o.x === p.x && o.y === p.y).map((o) => o.id + (o.teamAsk === ME ? "t" : "") + (o.offer?.to === ME ? "o" + o.offer.price : "")).join(",")}|${!!m.fight}|${untilNight(game, p) !== undefined}|${taleChoices(game, p).map((x) => x.quest + x.n).join(",")}|${taleAsks(game, p)?.act.id ?? ""}|${m.night ? `${m.night.n}${m.night.offer ? "o" : ""}` : ""}|${m.fight ? !!game.fighter(m.fight.target)?.m.windup : ""}|${m.answer ?? ""}|${!!m.busy}|${!!m.journey}|${m.ally?.npc ?? ""}|${m.neili >= 20}|${quickEat(p, m)?.label ?? ""}|${m.jiali}|${game.npcsAt(p.x, p.y).map((n) => n.s.id).join(",")}|${Object.keys(game.ground.get(`${p.x},${p.y}`) ?? {}).length}|${history.map((h) => h.line).join("\u0001")}` : "";
}
for (const b of document.querySelectorAll<HTMLButtonElement>("#dock button")) b.onclick = () => openTab(b.dataset.tab ?? "");

/** 夜路 (rules/nightroad.ts): after each mile the three things by the road, and the way back. It opens by itself once a mile. */
let nightSeen = "";
function nightChips(): void {
  const p = me(), run = p.martial!.night!, odds = nightOdds(game, p), take = (id: string) => () => { run2("take " + id); };
  nightSeen = `${run.day}/${run.n}`; menuTitle = tr("夜路・走完 {0} 里", run.n); tapLabel = "";
  popNote = nightMile(game, p, run) + "\n" + tr("帶著：{0}\n再走一里，勝算約 {1} 成。", nightLoad(run), odds);
  sheetResult = "";
  setChips([{ label: tr("回頭，全部帶走"), cls: "line", onTap: () => run2("back") }, ...run.offer!.map((id): Chip => { const b = BOONS.find((x) => x.id === id)!, k = run.has[id]; return { label: tr("{0}：{1}", tr(b.name), tr(b.text)) + (k ? tr("（已有 {0}）", k) : ""), cls: "primary line", onTap: take(id) }; })]);
}
/** The man with the lamps: the rules in three lines, how far one has got, and off one goes. */
const nightNote = (m: Martial): string => tr("一里打一場，一里比一里難。贏了揀一樣東西，隨時可以回頭；倒在路上只帶回一半。")
  + (m.nightBest ? "\n" + tr("你最遠走過 {0} 里。", m.nightBest) + (nightEye(m) ? tr("攻守都加 {0}%。", nightEye(m)) : "") + tr("每多 {0} 里再加 1%，到一成為止。", EYE_MILES) : "\n" + tr("每走遠 {0} 里，往後攻守都加 1%，到一成為止。", EYE_MILES))
  + (nightFarthest(game).length > 1 ? "\n" + tr("這裡走得最遠的：{0}", nightFarthest(game).map((x) => tr("{0} {1} 里", x.name, x.n)).join(tr("、"))) : "");
const run2 = (what: string): void => { const [op, id] = what.split(" "); act({ type: "night", player: ME, op: op as "start" | "take" | "back", ...(id ? { id } : {}) }); showMain(); };
function showMain(): void {
  const road = game?.players.get(ME)?.martial;
  if (!wizard && road?.night?.offer && !road.fight && view === "here" && nightSeen !== `${road.night.day}/${road.night.n}`) { updateStatus(); layoutNav(); nightChips(); onMain = false; return; }
  updateStatus();
  if (forgets && game?.players.get(ME)?.character) staying = true; // one who plays here already is not asked again
  layoutNav();
  dockTab = "here";
  menuTitle = "";
  setChips(view === "chat" ? chatChips() : deckChips(), true);
  onMain = true;
  mainKey = stateKey();
}

// ---------- the menu: a header with the open menu's name (tap = back), a grid of chips, and the dock below ----------
/** The open menu's name, shown in the header: set when a chip that opens a menu (…, a person, a dock tab) is tapped. */
let menuTitle = "";
/** A line of information shown at the top of the next menu (money in the bag, what a menu is for), instead of printing it. */
let popNote = "";
/** The dock tab the menu belongs to. */
let dockTab = "here";
let tapCls = "";

/** Shows chips: the 眼前 row (`inline`), or a menu popping up over the map. */
/** How many of a menu's six columns each chip takes: a third for a short label, a half for a longer one, the whole row for a very long one; each row is
 *  filled to its end and no chip is left alone under three (owner 2026-12-23: improve the menus). 0: its own style says. */
function fillRows(list: Chip[]): number[] {
  const out = list.map(() => 0);
  const room = (s: string): number => [...s].reduce((n, ch) => n + (ch.codePointAt(0)! > 0x2e7f ? 15 : 7.4), s.endsWith("…") ? 4 : 0);
  let part: number[] = [];
  const lay = (): void => {
    const rows: { at: number; need: number }[][] = [];
    for (const at of part) {
      const w = room(list[at].label), need = w <= 98 ? 2 : w <= (locale() === "en" ? 250 : 152) ? 3 : 6, row = rows[rows.length - 1];
      if (row && row.reduce((n, x) => n + x.need, need) <= 6) row.push({ at, need }); else rows.push([{ at, need }]);
    }
    const last = rows[rows.length - 1], before = rows[rows.length - 2];
    if (before?.length === 3 && last.length === 1 && last[0].need < 6) last.unshift(before.pop()!);
    for (const row of rows) for (const x of row) out[x.at] = row.length === 1 ? (x.need === 6 ? 6 : 3) : 6 / row.length;
    part = [];
  };
  list.forEach((c, at) => { if (c.cls === "sec" || c.cls === "mid") lay(); else if (c.cls !== "gap" && !(c.cls ?? "").split(" ").includes("line") && !c.row) part.push(at); });
  lay();
  return out;
}
/** The buttons under the open map follow what is here, as they do without it; set upon, the map goes. */
function underMap(): void { if (bigEl.hidden || $("popup").hidden || wizard || stateKey() === mainKey) return; showMain(); if (walking()) bigMap(); }
/** The next menu is the large map. */
let wantBig = false;
/** 地圖: the land round about, large, above the dock. Tapping a square walks there and puts the map away. */
function bigMap(): void { tapLabel = ""; tapCls = ""; dockTab = "map"; menuTitle = tr("地圖　{0}", coordText(me().x, me().y)); popNote = tr("按一格就走過去；按住一格，看看能做什麼。"); wantBig = true; setChips([{ label: tr("江湖全圖…"), cls: "line", onTap: () => openAtlas() }, back]); }

/** 江湖全圖 (rules/atlas.ts; painted by client/atlas.ts): dragged, drawn nearer with two fingers or ＋ －; a place tapped says what one knows of it. */
let sight: Sight = { x: 0, y: 0, k: 1 }, picked: string | undefined, atlasSpots: { m: Mark; x: number; y: number }[] = [], atlasDue = 0;
const atlasEl = $("atlas") as HTMLCanvasElement;
function paintAtlas(): void {
  if (atlasDue) return;
  atlasDue = requestAnimationFrame(() => {
    atlasDue = 0;
    if ($("atlasSheet").hidden || !me()) return;
    const { l, spots } = drawAtlas(atlasEl, game, me(), sight, atlasOf(game, me()), [...heardFlags(), ...leadsOf()], picked, { blank: tr("空白"), cloud: "" });
    atlasSpots = spots;
    // never dragged off the paper
    const x = Math.max(l.x0, Math.min(l.x0 + l.w, sight.x)), y = Math.max(l.y0, Math.min(l.y0 + l.h, sight.y));
    if (x !== sight.x || y !== sight.y) { sight.x = x; sight.y = y; paintAtlas(); }
  });
}
/** One of the 江湖傳聞, looked at on the map. */
let heard: Rumour | undefined;
const heardFlags = (): Goal[] => heard ? [{ quest: heard.quest.id, name: C.npcs.get(heard.npc)!.name, x: heard.x, y: heard.y, ready: false }] : [];
function openAtlas(of?: Rumour): void {
  heard = of; const o = of ?? game.world.places.outside(me().x, me().y);
  sight = { x: o.x, y: o.y, k: me().martial?.atlas ? 1.1 : 1.8 }; picked = undefined;
  $("atlasSheet").hidden = false; placeSheet($("atlasSheet")); sayAtlas(); paintAtlas();
}
function sayAtlas(): void {
  const p = me(), goals = leadsOf(), all = atlasOf(game, p), m = all.find((x) => x.id === picked), row = $("atlasRow"); row.replaceChildren();
  $("atlasLabel").textContent = p.martial?.atlas ? tr("江湖全圖") : tr("走過的江湖");
  const chip = (label: string, cls: string, go: () => void) => { const b = document.createElement("button"); b.type = "button"; b.className = `chip ${cls}`; b.textContent = label; b.onclick = go; row.append(b); };
  let text: string;
  if (m?.kind === "blank") text = tr("這裡是一片空白。畫圖的老人說，他自己也沒有到過。");
  else if (m?.kind === "misty") text = m.been ? tr("{0}：你去過，可是雲霧太重，畫不準在哪裡。", m.place) : tr("雲霧遮著，圖上沒有寫名字。");
  else if (m) {
    text = tr("{0}　{1}（{2}）", m.place, coordText(m.x, m.y), bearing(m.x, m.y)) + (m.been ? (m.stories ? "\n" + tr("故事 {0}/{1}", m.done, m.stories) : "") : "\n" + tr("還沒有去過。"));
    if (game.world.places.landmarks(p).some((l) => l.place === m.place && seenSpots().has(`${l.place}|${l.room}`))) chip(tr("去{0}", m.place), "primary", () => { $("atlasSheet").hidden = true; menuTitle = tr("去{0}", m.place); goChips(m.place); });
  } else if (heard && game.npcs.has(heard.npc)) {
    const s = game.npcs.get(heard.npc)!, n = C.npcs.get(heard.npc)!, place = game.world.placeAt(s.x, s.y)?.text?.name ?? "";
    text = tr("聽說{0}近來有心事：在{1}，{2}（{3}）。", n.name, place, coordText(heard.x, heard.y), bearing(heard.x, heard.y)) + "\n" + (heard.quest.askTopic ? tr("跟他提一提「{0}」。", topicOf(heard.quest)) : tr("問問他「任務」。")) + (n.night === true ? tr("他夜裡才出來。") : "");
    chip(tr("走過去"), "primary", () => { $("atlasSheet").hidden = true; out(tr("（帶路：往{0}去，{1}）", n.name, bearing(s.x, s.y)), "sys"); walkTo(s.x, s.y, true); if (walkGoal) follow = { npc: heard!.npc, left: 4 }; showMain(); });
  } else text = p.martial?.atlas ? tr("拖動看四周，按地名看詳情。實心的去過，空心的沒有。") : tr("走到哪裡，圖就畫到哪裡。想要一張畫好的，聽說清風茶館有個老人在畫。");
  if (!m) for (const q of goals) chip(tr("⚑ {0}", leadName(q)), `flagged ${leadTint(q)}`, () => { sight.x = q.x; sight.y = q.y; paintAtlas(); $("atlasSay").textContent = goalText1(q); });
  $("atlasSay").textContent = text;
}
/** `book`: the next chapter of a 話本 one follows, and not an errand. */
type Lead = Goal & { n: number; book?: string; main?: true };
const leadTint = (q: Lead): string => (q.main ? "em" : q.n < 0 ? "eb" : `e${q.n}`);
const leadName = (q: Lead): string => q.main || q.book ? q.name : tr(C.quests.get(q.quest)?.name ?? q.name);
/** All that the maps mark: where the errands in hand lead, the next chapter of each book one follows (「包括話本等」; the `near`est of them), and, for things to be fetched, the nearest place to dig or search for them. `n`: which of those in hand it is, and so its colour. */
function leadsOf(near = 9): Lead[] {
  const p = me(), list = actives(p.martial?.quests), all = goalsOf(game, p);
  for (const a of list) { const q = C.quests.get(a.id); if (!q || !("bring" in q.goal) || all.some((x) => x.quest === q.id) || amountOf(p.inventory, q.goal.bring.item) >= q.goal.bring.count) continue; const at = nearestDig(q.goal.bring.item) ?? nearestFind(q.goal.bring.item); if (at) all.push({ quest: q.id, name: at.name, x: at.x, y: at.y, ready: false }); }
  const books: Lead[] = Object.keys(p.martial?.sagas ?? {}).flatMap((id) => { const nx = sagaNext(id), at = nx && !inPocket(p.y) ? game.world.places.findRoom(nx.room) : undefined; if (!nx || !at) return []; const o = game.world.places.outside(at.x, at.y), s = C.sagas.get(id)!; return [{ quest: id, name: tr("《{0}》", tr(s.name)), book: tr(s.chapters[nx.i]!.title), x: o.x, y: o.y, ready: false, n: -1 }]; });
  // and the 主線, unless it is one of those in hand
  const a = mainOf(), line: Lead[] = a?.to && (a.to.x !== p.x || a.to.y !== p.y) ? [{ quest: a.now.step.id, name: tr("主線・{0}", a.to.name), main: true, x: a.to.x, y: a.to.y, ready: false, n: -2 }] : [];
  return [...line, ...all.map((x) => ({ ...x, n: Math.max(0, list.findIndex((a) => a.id === x.quest)) % 5 })), ...books.sort((a, b) => stepsTo(a) - stepsTo(b)).slice(0, near)];
}
/** An errand's flag in words. */
const goalText1 = (q: Lead): string => (q.main ? tr("{0}：{1}（{2}）", q.name, coordText(q.x, q.y), bearing(q.x, q.y)) : q.book ? tr("{0}下一回「{1}」：{2}（{3}）", q.name, q.book, coordText(q.x, q.y), bearing(q.x, q.y)) : q.ready ? tr("「{0}」辦好了，回來找{1}：{2}（{3}）", tr(C.quests.get(q.quest)?.name ?? ""), q.name, coordText(q.x, q.y), bearing(q.x, q.y)) : tr("「{0}」要去的地方：{1}（{2}）", tr(C.quests.get(q.quest)?.name ?? ""), coordText(q.x, q.y), bearing(q.x, q.y)));
{
  const ZOOM = [0.45, 6], fingers = new Map<number, { x: number; y: number }>(); let moved = 0, apart = 0;
  const zoom = (by: number, cx = atlasEl.clientWidth / 2, cy = atlasEl.clientHeight / 2) => { const k = Math.max(ZOOM[0], Math.min(ZOOM[1], sight.k * by)), dx = cx - atlasEl.clientWidth / 2, dy = cy - atlasEl.clientHeight / 2; sight.x += dx / sight.k - dx / k; sight.y += dy / sight.k - dy / k; sight.k = k; paintAtlas(); };
  $("atlasIn").onclick = () => zoom(1.6); $("atlasOut").onclick = () => zoom(1 / 1.6);
  $("atlasMe").onclick = () => { const o = game.world.places.outside(me().x, me().y); sight.x = o.x; sight.y = o.y; picked = undefined; sayAtlas(); paintAtlas(); };
  $("atlasClose").onclick = () => { $("atlasSheet").hidden = true; };
  atlasEl.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!fingers.size) moved = 0; fingers.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); try { atlasEl.setPointerCapture(e.pointerId); } catch { /* ignore */ } });
  atlasEl.addEventListener("pointermove", (e) => {
    const was = fingers.get(e.pointerId); if (!was) return;
    const now = { x: e.offsetX, y: e.offsetY }; moved += Math.hypot(now.x - was.x, now.y - was.y);
    fingers.set(e.pointerId, now);
    if (fingers.size > 1) { const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (apart) zoom(d / apart, (a.x + b.x) / 2, (a.y + b.y) / 2); apart = d; moved = 99; }
    else { sight.x -= (now.x - was.x) / sight.k; sight.y -= (now.y - was.y) / sight.k; paintAtlas(); }
  });
  const up = (e: PointerEvent, tap: boolean) => {
    if (!fingers.delete(e.pointerId)) return; apart = 0;
    if (!tap || moved > 9 || fingers.size) return;
    const hit = atlasSpots.map((s) => ({ s, d: Math.hypot(s.x - e.offsetX, s.y - e.offsetY) - (s.m.kind === "place" ? 0 : 12) })).sort((a, b) => a.d - b.d)[0];
    picked = hit && hit.d < 26 ? hit.s.m.id : undefined; sayAtlas(); paintAtlas();
  };
  atlasEl.addEventListener("pointerup", (e) => up(e, true)); atlasEl.addEventListener("pointercancel", (e) => up(e, false));
  atlasEl.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY); }, { passive: false });
  new ResizeObserver(paintAtlas).observe(atlasEl);
}
function setChips(list: Chip[], inline = false): void {
  if (!inline) { showLook(lookNext); lookNext = []; }
  onMain = false; taleOpen = undefined;
  const fresh = !!$("popup").hidden;
  // a chip that opens a menu names it
  if (tapLabel && (tapLabel.endsWith("…") || tapCls.includes("person"))) menuTitle = tapLabel.replace(/…$/, "");
  // the way back goes in the header, never among the chips
  const backAt = list.findIndex((c) => c.cls === "back" && (c.label === tr("返回") || c.label === tr("‹ 返回")));
  const backChip = backAt >= 0 ? list[backAt] : undefined;
  if (backAt >= 0) list = [...list.slice(0, backAt), ...list.slice(backAt + 1)];
  const playing = !wizard && !!game?.players.get(ME)?.character;
  // making a character needs the typing bar (a name, a description); once playing it shows only if chosen
  $("cmdForm").hidden = !!wizard || (playing && !typingOn);
  $("kbHide").hidden = !playing;
  // making a character: the last world's row of buttons must not linger under its questions (owner 2026-12-17 screenshot:
  // 帶路 and 接任務 still showing over 你的顯示名稱)
  if (!playing && !inline) chipsEl.replaceChildren();
  document.body.classList.toggle("typing-off", playing && !typingOn && view !== "chat");
  // a menu without a way back (character making, a riddle's 說出來 / 做出來) still pops up, closing to 眼前
  const popup = $("popup");
  // nothing to choose (a name to type, an empty bag): no menu at all
  popup.hidden = inline || (!list.length && !popNote);
  bigEl.hidden = !wantBig; if (!wantBig) $("mapkey").hidden = true; if (wantBig) drawMap(); wantBig = false;
  if (popup.hidden) { liftLive(); noticesBack(); }
  renderDock(playing);
  if (!inline) {
    // making a character: no way out of the menu but its own choices
    $("headBack").hidden = !playing;
    $("popClose").hidden = !playing;
    $("headTitle").textContent = menuTitle || (backChip ? tr("返回") : "");
    // the menu of someone here wears his face
    const him = menuTitle ? game.npcsAt(me().x, me().y).find((n) => menuTitle === n.def.name || menuTitle === npcLabel(n.def)) : undefined, face = $("headFace"); face.hidden = !him; if (him) { face.style.backgroundPosition = mark(him.def); face.classList.toggle("foe", !!him.def.beast); } // seen while his menu is open, and nine seconds more to read what he said; then, or on walking away, the place again
    if (!popup.hidden) { clearTimeout(himTimer); himTimer = 0; if (!duel) setPerson(him?.def, him?.def.name); } else if (!himTimer) himTimer = window.setTimeout(() => { himTimer = 0; if (popup.hidden && !fighting()) setPerson(); }, 9000);
    // a menu opened straight from the dock or the deck has nowhere to go back to but out (✕)
    $("headBack").classList.toggle("top", !backChip || backChip === back);
    $("headBack").onclick = () => { tapLabel = ""; tapCls = ""; (backChip ?? back).onTap(); };
    $("popClose").onclick = () => { showMain(); if (!fighting()) setPerson(); };
  }
  if (!inline) {
    if (playing && !popup.hidden) clearNotices();
    menuSeq++;
    const note = $("popNote");
    // what a tap just did is told first, the menu's own line after it
    if (!sheetResult || Date.now() - sheetAt > 4000) { note.textContent = popNote; note.hidden = !popNote; note.classList.remove("result", "flash"); sheetResult = ""; }
    else if (tapping) { note.textContent = popNote; note.hidden = !popNote; }
    else { showSheetResult(); if (popNote) note.textContent += `\n${popNote}`; }
  }
  popNote = "";
  const target = inline ? chipsEl : $("popChips");
  target.classList.toggle("play", inline && view !== "chat");
  const spans = inline ? [] : fillRows(list);
  const make = (c: Chip, at: number): HTMLElement => {
    if (c.row) { const d = document.createElement("div"), n = document.createElement("b"), l = document.createElement("div"); d.className = "kind"; n.textContent = c.label; l.append(...c.row.map((x) => make(x, -1))); d.append(n, l); return d; }
    // a part's title, or an empty place in the deck (so the lower row never moves)
    if (c.cls === "sec" || c.cls === "gap" || c.cls === "mid") { const d = document.createElement("div"); d.className = c.cls; d.textContent = c.label; return d; }
    const b = document.createElement("button");
    b.type = "button";
    const sub = c.label.endsWith("…");
    b.className = "chip" + (c.cls ? " " + c.cls : "") + (sub ? " sub" : "");
    b.textContent = sub ? c.label.slice(0, -1) : c.label; if (c.pin) b.dataset.pin = String(c.pin);
    if (c.ways?.length) { const signs = c.ways.map(waySign); if (c.wayFirst) b.prepend(...signs); else b.append(...signs); }
    if (spans[at]) b.style.gridColumn = `span ${spans[at]}`;
    b.onclick = () => {
      tapLabel = c.label; tapCls = c.cls ?? "";
      const before = menuSeq;
      if (!inline && playing) { tapping = true; ranAt = -1; }
      try { c.onTap(); } finally { tapLabel = ""; tapCls = ""; tapping = false; }
      if (inline || !playing || $("popup").hidden) return;
      // the typing bar is what was asked for, or the chip led nowhere: nothing left to choose
      if (ranAt < 0) { if (c.cls === "kb" || menuSeq === before) { if (!asking) showMain(); } return; }
      // something was done: the menu has served and goes (owner 2026-12-23: 「popup button menu click 左自動收會好 d」), and what came of it is told on the page;
      // ↻ in the deck does it again. A menu that the command itself opened (a choice to make) stays.
      if (ranAt > before && menuSeq === ranAt) { if (sheetResult && Date.now() - sheetAt < 4000) { const more = $("popNote").textContent; showSheetResult(); if (more) $("popNote").textContent += `\n${more}`; } }
      else showMain();
    };
    return b;
  };
  target.replaceChildren(...list.map(make));
  target.scrollTop = 0;
  target.scrollLeft = 0;
  if (!inline) newParts(list, fresh);
  placePopup();
  chipsMore();
}
// ---------- a menu too long for the page comes in parts, one at a time, with a tab for each (owner 2026-12-26: 「現在都集中一起，有時會 missing，或者要試 scroll 先知有無其他」) ----------
const partName = (l: string): string => l.replace(/[（(　].*$/, "").trim();
function newParts(list: Chip[], fresh: boolean): void {
  parts = [];
  for (const c of list) if (c.cls === "sec") parts.push({ label: partName(c.label), n: 0, hot: false }); else if (parts.length && c.cls !== "gap" && c.cls !== "mid") { const x = parts[parts.length - 1]; x.n += c.row?.length ?? 1; if (c.cls?.split(" ").includes("primary")) x.hot = true; }
  const was = parts.findIndex((x) => x.label === partWas.get(menuTitle)), hot = parts.findIndex((x) => x.hot);
  partOn = was >= 0 && !(fresh && hot >= 0 && !parts[was].hot) ? was : Math.max(0, hot);
}
/** All in one page if there is room for it; if not, the tabs. The sheet is as tall as its tallest part, so the tabs stay where they are. */
function fitParts(): void {
  const tabs = $("popTabs"), chips = $("popChips"), pop = $("popup"), kids = [...chips.children] as HTMLElement[];
  tabs.hidden = true; pop.classList.remove("tabbed");
  for (const k of kids) k.classList.remove("off");
  if (parts.length < 2 || !bigEl.hidden || wizard || chips.scrollHeight - chips.clientHeight <= 6) return;
  const show = (at: number): void => { let i = -1; for (const k of kids) { if (k.classList.contains("sec")) i++; k.classList.toggle("off", i >= 0 && (i !== at || k.classList.contains("sec"))); } };
  tabs.hidden = false; pop.classList.add("tabbed");
  tabs.replaceChildren(...parts.map((x, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(i === partOn)); b.className = x.hot && i !== partOn ? "hot" : "";
    b.append(x.label); const n = document.createElement("i"); n.textContent = String(x.n); b.append(n);
    b.onclick = () => { partOn = i; partWas.set(menuTitle, x.label); chips.scrollTop = 0; fitParts(); chipsMore(); };
    return b;
  }));
  let tall = 0; chips.style.flex = "none";
  for (let i = 0; i < parts.length; i++) { show(i); tall = Math.max(tall, chips.scrollHeight); }
  chips.style.flex = ""; show(partOn);
  const rest = [...pop.children].filter((x) => x !== chips && !(x as HTMLElement).hidden && x.id !== "popMore").reduce((h, x) => { const c = getComputedStyle(x); return h + x.getBoundingClientRect().height + parseFloat(c.marginTop) + parseFloat(c.marginBottom); }, 0), c = getComputedStyle(pop);
  pop.style.height = `${Math.ceil(Math.min(parseFloat(pop.style.maxHeight) || 1e4, rest + tall + parseFloat(c.paddingTop) + parseFloat(c.paddingBottom)))}px`;
}

/** A sheet (☰ worlds and settings, the join form) covers the button area and the map, not the text (owner 2026-12-15:
 *  盡量文字區不要遮擋); it keeps at least 250px to work in, scrolling inside. */
function placeSheet(el: HTMLElement): void {
  // the 世界 / join sheets take the whole screen (owner 2026-12-17: 「世界 popup 為何不 full screen？」): a list of worlds
  // and rooms is read on its own, nothing behind it needs to show
  el.style.top = "0px";
  for (const id of SHEETS) if ($(id) !== el) $(id).hidden = true;
  if (!$("popup").hidden && !wizard && me()?.character) showMain();
  clearNotices();
}
const SHEETS = ["saveSheet", "worldSheet", "joinSheet", "boxSheet", "noteSheet", "sagaSheet", "atlasSheet"];
// a tap on the page beside an open menu puts it away (a name or a road there does what it always does)
$("scene").addEventListener("click", (e) => { if (!$("popup").hidden && !wizard && !(e.target as HTMLElement).closest(".tapword, button, a")) showMain(); });

/** A menu opens in the button area and nowhere else (owner 2026-12-15: 按鍵維持在按鍵區，不要擋文字): over the buttons and
 *  the dock, or over the map when the map has their place; it scrolls inside. */
function placePopup(): void {
  const pop = $("popup");
  if (pop.hidden) return;
  // a sheet rising from just above the dock (or the foot of the map), as tall as its choices need and never cut: at least the
  // button area, at most 65% of the screen, scrolling inside past that (owner 2026-12-17: 「menus 也是」太差, rows were cut)
  const deck = document.querySelector<HTMLElement>(".deck")!;
  const dock = $("dock");
  const ctl = document.querySelector<HTMLElement>(".controls")!.getBoundingClientRect();
  const floor = !dock.hidden && dock.getBoundingClientRect().height > 0 ? dock.getBoundingClientRect().top : ctl.bottom;
  const area = deck.getBoundingClientRect();
  // the large map stands above the buttons, so the arrows go on working while it is open (owner 2026-12-24: 「地圖跳左出黎，都要可以繼續控制方向」)
  const over = !bigEl.hidden && walking() && area.top > 330, foot = over ? area.top - 6 : floor;
  pop.style.top = "auto";
  pop.style.height = "auto";
  pop.style.bottom = `${Math.round(innerHeight - foot)}px`;
  pop.style.minHeight = over ? "0" : `${Math.max(0, Math.round(floor - area.top))}px`;
  pop.style.maxHeight = `${Math.round(Math.min(innerHeight * (!bigEl.hidden ? 1 : $("headFace").hidden ? 0.65 : 0.52), foot - 8))}px`; // one spoken with is to be seen above his menu
  pop.style.left = `${Math.round(ctl.left)}px`;
  pop.style.width = `${Math.round(ctl.width)}px`;
  // the words leave room for the buttons: three rows of them, or all if they are fewer (owner 2026-12-30: 「hard to control」: in Safari, with the line for typing open, a long note left a strip of 15 px)
  { const note = $("popNote"), list = $("popChips"), max = parseFloat(pop.style.maxHeight); note.style.maxHeight = "";
    if (!note.hidden && bigEl.hidden && $("look").hidden && !list.querySelector(".taking")) { const c = getComputedStyle(pop), head = document.querySelector<HTMLElement>(".pophead")!.offsetHeight, tabs = $("popTabs").offsetHeight; note.style.maxHeight = `${Math.max(96, Math.floor(max - head - tabs - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) - 16 - Math.min(list.scrollHeight, 172)))}px`; }
    moreBelow(note); }
  fitParts();
  liftLive();
}

/** Notices and the fight panel are lifted above an open menu sheet, so what a tap did is never hidden under the buttons
 *  (owner 2026-12-17: 「下面按鍵會擋 promote，click 完唔知發生咩事」). */
function liftLive(): void {
  const pop = $("popup");
  const views = document.querySelector<HTMLElement>(".views")!.getBoundingClientRect();
  const over = pop.hidden ? 0 : Math.max(0, views.bottom - pop.getBoundingClientRect().top);
  // under the open map there is no room for them: they wait in 記錄, and what a tap did is told in the map's own first line
  liveEl.classList.toggle("wait", over > 0 && views.bottom - over - document.querySelector<HTMLElement>(".tabs")!.getBoundingClientRect().bottom < (bigEl.hidden ? 44 : 80));
  liveEl.style.bottom = over ? `${Math.round(over + 8)}px` : "";
  const tabs = document.querySelector<HTMLElement>(".tabs")!.getBoundingClientRect(); // the tabs stay clear
  if (over) liveEl.style.maxHeight = `${Math.max(80, Math.round(views.bottom - tabs.bottom - over - 10))}px`;
  wholeLive();
}
/** Words that go on below fade out at the foot, until one has scrolled to their end. */
function moreBelow(p: HTMLElement): void { p.classList.toggle("goeson", p.scrollHeight - p.scrollTop - p.clientHeight > 6); }
$("popNote").addEventListener("scroll", () => moreBelow($("popNote")), { passive: true });
/** Only notices that fit whole are shown, the newest first; an older one would be a cut strip at the top (owner 2026-12-23: improve the screen). */
function wholeLive(): void {
  const all = ([...liveEl.children] as HTMLElement[]).filter((x) => !x.classList.contains("aside"));
  const read = new Map(all.map((p) => [p, p.scrollTop])); // how far each has been scrolled: measuring them anew would throw them back to the top
  for (const p of all) { p.classList.remove("cut"); p.style.maxHeight = p.style.overflowY = ""; }
  if (document.body.classList.contains("fighting")) { liveEl.style.maxHeight = ""; return; }
  // never over the people and the ways out (owner 2026-12-24: 「人物在下方，一入去就被對白擋晒」)
  if ($("popup").hidden) liveEl.style.maxHeight = sceneEl.hidden || sceneEl.querySelector(".scene.wiz") ? "" : `${Math.max(84, Math.round(document.querySelector(".views")!.getBoundingClientRect().bottom - headWords()))}px`;
  if (!all.length) return;
  const style = getComputedStyle(liveEl), max = parseFloat(style.maxHeight), limit = (style.maxHeight.endsWith("%") ? (liveEl.parentElement!.clientHeight * max) / 100 : max) - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  // one that waits for a tap is being read: what is muttered meanwhile never takes its place
  // Of several, all from one tap, the first is read first: an errand's story lay hidden behind the line with its 座標 (seen 2026-12-26); what follows stands under it if there is room for both, else it comes when the story is tapped away
  const stays = all.filter((x) => x.classList.contains("stay") && !x.classList.contains("gone")), newest = stays[0] ?? all[all.length - 1];
  const after = stays.slice(1).reduce((n, x) => n + x.offsetHeight + 6, 0), pads = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  const most = sceneEl.hidden ? limit : Math.round(document.querySelector(".views")!.getBoundingClientRect().bottom - sceneEl.getBoundingClientRect().top) - pads, tail = after && newest.scrollHeight + after + 14 <= most ? after + 6 : 0;
  // what stays until it is tapped away may lie over the people meanwhile, up to the name of the place, as far as it needs: two lines and a half of an answer are no
  // answer (owner 2026-12-26: 「王教頭問打法 會有一半被擋左」). They are there again when it goes.
  let room = limit;
  if (newest.classList.contains("stay") && newest.scrollHeight + 6 + tail > limit && $("popup").hidden && !sceneEl.hidden) {
    newest.style.maxHeight = "none"; room = Math.max(limit, Math.min(most, newest.offsetHeight + 8 + tail)); liveEl.style.maxHeight = `${Math.ceil(room + pads)}px`; newest.style.maxHeight = "";
  }
  // one still too long is read by scrolling, from its first line
  if (newest.classList.contains("stay") || newest.offsetHeight > room) { newest.style.maxHeight = `${Math.max(60, Math.floor(room - tail))}px`; newest.style.overflowY = "auto"; newest.scrollTop = read.get(newest) ?? 0; moreBelow(newest); newest.onscroll = () => moreBelow(newest); }
  let used = newest.offsetHeight + 6;
  for (const p of [...stays.slice(1), ...all.filter((x) => !stays.includes(x)).reverse()]) if (p !== newest) { used += p.offsetHeight + 6; if (used > room) p.classList.add("cut"); }
}

/** The dock: 武功 背包 任務 地圖 更多, the open one lit. */
function renderDock(playing: boolean): void {
  const dock = $("dock");
  dock.hidden = !playing;
  const open = !$("popup").hidden;
  for (const b of dock.querySelectorAll<HTMLButtonElement>("button")) b.classList.toggle("on", open && b.dataset.tab === dockTab);
}

function openTab(tab: string): void {
  // the open tab again closes its menu
  if (tab === dockTab && !$("popup").hidden) { showMain(); return; }
  dockTab = tab;
  sheetResult = "";
  tapLabel = ""; tapCls = "";
  const names: Record<string, string> = { go: tr("去"), martial: tr("武功"), bag: tr("背包"), quest: tr("任務"), more: tr("更多") };
  menuTitle = names[tab] ?? "";
  if (tab === "go") goChips();
  else if (tab === "quest") questChips();
  else if (tab === "martial") martialChips();
  else if (tab === "bag") bagChips();
  else if (tab === "more") moreChips();
  else if (tab === "map") bigMap();
  else showMain();
}

/** 更多: everything that is not about what is in front of you. */
function moreChips(): void {
  const m = me().martial!;
  setChips([
    ...sec(tr("我自己"), [cmd(tr("狀態"), "score"), cmd(tr("近來長進"), "gain"), cmd(tr("高手榜"), "rank"), cmd(tr("看四周"), "look"), ...(m.beasts?.length ? [{ label: tr("異獸…"), onTap: () => beastChips() }] : []), ...(m.army ? [cmd(tr("兵馬"), "hp")] : [])]),
    ...(mode === "guest" ? sec(tr("離線以後"), [cmd(me().noStand ? tr("角色會消失・改為留下") : tr("角色留在鎮上・改為消失"), me().noStand ? "standin on" : "standin off")]) : []),
    ...sec(tr("幫忙"), [cmd(tr("問軍師"), "advise", "primary"), cmd(tr("說明"), "help"), cmd(tr("指引"), "guide"), cmd(tr("脫困"), "recall"), { label: tr("夢回那一戰"), onTap: () => { act({ type: "dream", player: ME, op: "start" }); } }]),
    ...sec(tr("遊戲"), [cmd(tr("誰在"), "who"), { label: tr("世界…"), onTap: () => { showMain(); openWorlds(); } },
      typingOn ? { label: tr("⌨ 收起打字"), cls: "kb", onTap: () => { setTyping(false); moreChips(); } } : { label: tr("⌨ 打字"), cls: "kb", onTap: () => setTyping(true) }]),
    back,
  ]);
}

/** 異獸 (rules/beasts.ts): those one keeps, and what one may do with each. */
function beastChips(open?: string): void {
  const m = me().martial!, b = m.beasts?.find((x) => x.kind === open), food = me().inventory[MATE_FOOD] ?? 0; menuTitle = tr("異獸");
  const state = (x: Mate): string => isHurt(game, x) ? tr("養傷") : m.ride === x.kind ? tr("騎著") : m.ally?.mate === x.kind ? tr("跟著") : tr("歇著");
  if (!b) { popNote = tr("你養了 {0} 隻，最多三隻。獸糧 {1} 份。", m.beasts?.length ?? 0, food); setChips([...(m.beasts ?? []).map((x): Chip => ({ label: tr("{0}　{1} 級・{2}", C.npcs.get(x.kind)!.name, x.lv, state(x)), cls: "line", onTap: () => beastChips(x.kind) })), subBack(moreChips)]); return; }
  const k = mateKind(b.kind)!, n = C.npcs.get(b.kind)!, go = (op: "call" | "rest" | "ride" | "feed" | "free") => () => { act({ type: "beast", player: ME, op, id: b.kind }); if (op === "feed") beastChips(b.kind); else showMain(); }, near = m.ride === b.kind || m.ally?.mate === b.kind;
  menuTitle = n.name; popNote = tr(k.nature) + "\n" + tr("{0} 級・{1}", b.lv, state(b)) + (b.lv < MATE_TOP ? tr("・長進 {0}/{1}", b.pts, mateNeed(b.lv)) : "") + (isHurt(game, b) ? "\n" + tr("還要養一陣子，餵牠好得快些。") : "");
  setChips([...(isHurt(game, b) ? [] : [...(m.ally?.mate === b.kind ? [] : [{ label: tr("帶在身邊（替你打）"), cls: "primary", onTap: go("call") }]), ...(k.seat && m.ride !== b.kind ? [{ label: tr("騎上去"), cls: "primary", onTap: go("ride") }] : []), ...(near ? [{ label: tr("讓牠歇著"), onTap: go("rest") }] : [])]),
    { label: tr("餵獸糧（{0}）", food), onTap: go("feed") }, { label: tr("放牠走…"), onTap: () => { popNote = tr("放走了就不會回來。真的嗎？"); setChips([{ label: tr("放牠走"), cls: "fight", onTap: go("free") }, subBack(() => beastChips(b.kind))]); } }, subBack(() => beastChips())]);
}
/** The small form for a room: join (code + password), or open one with your own password (host / online). */
let joinKind: "join" | "host" | "online" = "join";
function openJoin(kind: "join" | "host" | "online"): void {
  joinKind = kind;
  const join = kind === "join";
  $("joinLabel").textContent = join ? tr("加入房間") : kind === "online" ? tr("開房間") : tr("用手機開房");
  $("joinCode").hidden = !join;
  $("joinHint").textContent = join ? tr("填上朋友給你的房號和密碼。") : tr("自己定一個密碼，朋友要用它才進得來。");
  $("joinGo").textContent = join ? tr("加入") : tr("開房");
  ($("joinPass") as HTMLInputElement).value = "";
  ($("joinCode") as HTMLInputElement).value = "";
  showMain();
  $("joinSheet").hidden = false;
  placeSheet($("joinSheet"));
  (join ? $("joinCode") : $("joinPass")).focus();
}
$("joinClose").onclick = () => { $("joinSheet").hidden = true; };
$("joinSheet").addEventListener("click", (e) => { if (e.target === $("joinSheet")) $("joinSheet").hidden = true; });
$("joinForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const code = ($("joinCode") as HTMLInputElement).value.trim().toLowerCase();
  const pass = ($("joinPass") as HTMLInputElement).value.trim().replace(/\s+/g, "");
  if (joinKind === "join" && !/^[a-z0-9]{6}$/.test(code)) { $("joinHint").textContent = tr("房號是 6 個英文字母或數字。"); return; }
  $("joinSheet").hidden = true;
  if (joinKind === "join") run(pass ? `join ${code} ${pass}` : `join ${code}`);
  else run(`${joinKind === "online" ? "online new" : "host"}${pass ? ` ${pass}` : ""}`);
});

// ---------- 話本 (owner 2026-12-21: follow a main story like a novel; rules/saga.ts) ----------
/** Where a room is, as words: 「景陽岡・三碗不過岡」. */
function roomLabel(key: string): string {
  const gen = game.world.gen;
  const pl = C.places.list().find((x) => x.rooms?.[key] && (x.since ?? 0) <= gen && (x.until ?? Infinity) >= gen);
  return pl ? tr("{0}・{1}", tr(pl.name), tr(pl.rooms[key].name)) : key;
}
/** The next chapter of a book followed, if any is left in this world. */
function sagaNext(id: string): { i: number; room: string } | undefined {
  const s = C.sagas.get(id), read = me().martial?.sagas?.[id];
  if (!s || read === undefined) return undefined;
  let i = read;
  while (i < s.chapters.length && !game.world.places.findRoom(s.chapters[i].room)) i++;
  return i < s.chapters.length ? { i, room: s.chapters[i].room } : undefined;
}
function sagaEl(tag: string, cls: string, text: string): HTMLElement { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; }
function sagaButton(label: string, cls: string, onTap: () => void): HTMLButtonElement {
  const b = document.createElement("button"); b.type = "button"; b.className = `chip ${cls}`; b.textContent = label; b.onclick = onTap; return b;
}
/** The line that says where the next chapter is, with a 帶路 button. */
function sagaNextLine(id: string): HTMLElement[] {
  const nx = sagaNext(id);
  if (!nx) return [sagaEl("div", "note-meta", tr("全書讀完了。"))];
  const at = game.world.places.findRoom(nx.room)!;
  const c = C.sagas.get(id)!.chapters[nx.i]!, way = c.way, who = heralds(game, C.sagas.get(id)!, nx.i).map((x) => C.npcs.get(x)!.name), en = document.documentElement.lang === "en";
  const p = me();
  // the storyteller says beforehand what it is about and whom to see (owner 2026-12-27: 「說書先生有簡介，在那發生什麼事，再去」), but only the first half of it (rules/saga.ts `halves`)
  const brief = halves(tr(c.text), en)[0];
  return [sagaEl("div", "saga-links-head", tr("說書先生道：下一回「{0}」", tr(c.title))), ...(c.link ? [sagaEl("div", "note-text saga-between", tr(c.link))] : []), sagaEl("div", "note-text saga-text", brief + tr("……後來怎麼樣，到了那裡便知。")), sagaEl("div", "saga-next", tr("下一回在{0}", roomLabel(nx.room)) + (who.length ? tr("，到了先找{0}", who.join(tr("、"))) : "") + "\n" + tr("座標：{0}（你在 {1}，{2}）", coordText(at.x, at.y), coordText(p.x, p.y), bearing(at.x, at.y)) + (way ? `\n${tr(way)}` : "") + restLine(at.x, at.y))];
}
function showSagaSheet(title: string, body: HTMLElement[], buttons: HTMLButtonElement[]): void {
  $("sagaLabel").textContent = title;
  $("sagaBody").replaceChildren(...body);
  $("sagaRow").replaceChildren(...buttons);
  showMain();
  $("sagaSheet").hidden = false;
  placeSheet($("sagaSheet"));
  $("sagaBody").scrollTop = 0;
}
/** Is the NPC (by record id) somewhere in this world, and in the player's room now? */
function npcWhere(id: string): { x: number; y: number; here: boolean } | undefined {
  const n = [...game.npcs.values()].find((x) => x.id === id && !x.dead);
  if (!n) return undefined;
  const p = me(), room = game.world.placeAt(p.x, p.y)?.room;
  return { x: n.x, y: n.y, here: (n.x === p.x && n.y === p.y) || (!!room && game.world.placeAt(n.x, n.y)?.room === room) };
}
/** On a book's contents page: is there something to do in this chapter, or was it done (owner 2026-12-22: 「先整理」)? */
function sagaMark(s: SagaDef, c: SagaChapter): string {
  const m = chapterMark(game, me(), s, s.chapters.indexOf(c)), at = m.dreamed ? tr("夢過") : tr("已讀");
  if (m.full) return tr("✓ 完成");
  return m.of ? at + tr("・任務 {0}/{1}", m.done, m.of) + (actives(me().martial?.quests).some((x) => c.quests?.includes(x.id)) ? tr("・在辦") : "") : at;
}
/** The chapter's own episode, offered and never pressed (owner 2026-12-21: 「可以接到任務，亦應該可以互動，不過不是強制參加」):
 *  each of its quests with whom to see (a walk there, or, standing by them, the word or 接任務 that starts it), and its people. */
function sagaLinks(s: SagaDef, c: SagaChapter): HTMLElement[] {
  const m = me().martial!;
  const rows: HTMLElement[] = [];
  const row = (text: string, btn?: HTMLButtonElement) => { const d = document.createElement("div"); d.className = "saga-link"; d.append(sagaEl("span", "", text)); if (btn) d.append(btn); rows.push(d); };
  // 親歷: first those who were there, then the thing itself
  const ch = s.chapters.indexOf(c), p = me(), done = m.acts?.includes(actKey(s, ch)), heard = heardOf(p, s, ch), who = witnesses(game, c), spot = game.world.places.findRoom(c.room), here = game.world.placeAt(p.x, p.y)?.room === c.room;
  const first = heralds(game, s, ch);
  for (const id of who) {
    const n = C.npcs.get(id)!, at = npcWhere(id), before = first.includes(id) && !done; if (!at || (!before && c.act && !done)) continue; // (before the day itself, how it came to it; after it, what became of it)
    row((before ? (heard ? "✓ " : "") + tr("先聽聽當事人：{0}", n.name) : tr("{0}怎麼說這件事", n.name)) + (at.here ? "" : tr("（座標 {0}）", coordText(at.x, at.y))), at.here || canCome(game, p, c, at) ? sagaButton(tr("聽{0}說", n.name), "", () => { act({ type: "saga", player: ME, op: "hear", id: s.id, ch, target: id }); witnessPage(s, ch, id); }) : undefined);
  }
  if (c.act) {
    const knows = heard || !first.length;
    if (here) row(done ? tr("✓ 親歷過了") : knows ? tr("你就在故事發生的地方。可以在夢裡回到那一天，親身走一遍（第一次，潛能 +{0}）", ACT_POT) : tr("聽過當事人的話，就能在夢裡回到那一天，親身走一遍"), knows ? sagaButton(done ? tr("再夢一次") : tr("入夢，回到那一天"), done ? "" : "primary", () => sleepPage(s, ch)) : undefined);
    else if (done) row(tr("✓ 親歷過了"));
    else if (spot) row(tr("再到故事發生的地方（座標 {0}），在夢裡回到那一天，親身走一遍", coordText(spot.x, spot.y)));
  }
  const lk = actKey(s, ch), dying = LIVES[lk] ?? [], asked = dying.filter((_, n) => m.lives?.includes(`${lk}/${n}`)).length;
  if (dying.length && done) row(asked === dying.length ? tr("✓ 問過{0}：「{1}」", dying.map((x) => tr(x.who)).join(tr("、")), tr(LIFE_ASK)) : here ? tr("夢的最後，還有人可以問一句：「{0}」（{1}/{2}）", tr(LIFE_ASK), asked, dying.length) : tr("再到那裡（座標 {0}）做夢，夢的最後，還有人可以問：「{1}」", spot ? coordText(spot.x, spot.y) : "", tr(LIFE_ASK)), asked === dying.length ? sagaButton(tr("再看一次"), "", livesPage) : here ? sagaButton(tr("問他"), "primary", () => lifePage(s, ch, 1)) : undefined);
  const tales = loreOf(s, ch);
  if (tales.length) {
    const by = loreTeller(game, p, s, ch), told = loreHeard(p, s, ch), open = (): void => { if (by) act({ type: "saga", player: ME, op: "lore", id: s.id, ch }); lorePage(s, ch, by); };
    if (told) row(tr("✓ 聽過後人怎麼說"), sagaButton(tr("再聽一次"), "", open));
    else if (by) row(tr("{0}正說起後人怎麼看這件事（第一次，潛能 +{1}）", by, LORE_POT * tales.length), sagaButton(tr("聽聽"), "", open));
    else if (spot) row(tr("到了那裡（座標 {0}），附近的人會說起後人怎麼看這件事", coordText(spot.x, spot.y)));
  }
  const lived = rows.splice(0), mark = chapterMark(game, me(), s, ch);
  for (const qid of c.quests ?? []) {
    const q = C.quests.get(qid);
    if (!q || m.quests?.failed?.includes(qid)) continue;
    const giver = C.npcs.get(q.giver);
    const at = giver && npcWhere(giver.id);
    if (!giver || !at) continue;
    if (m.quests?.done?.[qid] && !q.repeat) { row(tr("✓ {0}（辦過了）", tr(q.name))); continue; }
    if (actives(m.quests).some((x) => x.id === qid)) { row(tr("{0}（在辦）", tr(q.name))); continue; }
    const topic = q.askTopic?.split("|")[0];
    const act = at.here
      ? sagaButton(topic ? tr("問{0}「{1}」", tr(giver.name), tr(topic)) : tr("向{0}接任務", tr(giver.name)), "", () => { $("sagaSheet").hidden = true; run(topic ? `ask ${giver.name} ${topic}` : `quest ${giver.name}`); })
      : undefined;
    row(tr("「{0}」：{1}", tr(q.name), tr(giver.name)) + (swayWords(q) ? tr("（{0}）", swayWords(q)) : "") + (at.here ? "" : tr("（座標 {0}）", coordText(at.x, at.y))), act);
  }
  return [...(lived.length ? [sagaEl("div", "saga-links-head", done ? tr("這一回還有") : tr("親歷這一回（隨你）")), ...lived] : []), ...(rows.length ? [sagaEl("div", "saga-links-head", tr("這一回的任務") + (mark.full ? tr("（✓ 都辦好了，這一回完成了）") : mark.of ? tr("（辦好 {0}/{1}，全部辦好，這一回才算完成）", mark.done, mark.of) : "")), ...rows] : [])];
}
/** What one who was there has to tell of it. */
function witnessPage(s: SagaDef, ch: number, id: string): void {
  const c = s.chapters[ch]!, n = C.npcs.get(id)!, says = witnessSays(c, id, !!me().martial?.acts?.includes(actKey(s, ch))), p = me(), ready = c.act && game.world.placeAt(p.x, p.y)?.room === c.room;
  showSagaSheet(tr("《{0}》", tr(s.name)), [sagaEl("div", "note-title", n.name), ...(says.asked ? [sagaEl("div", "note-meta", tr("你問起「{0}」。", says.asked))] : []), sagaEl("div", "note-text saga-text", says.told), ...(ready ? [dreamIn(s, ch, n.name)] : [])], [sagaButton(tr("‹ 回到這一回"), "", () => readSaga(s.id, ch, coming === actKey(s, ch))), ...(ready ? [sagaButton(tr("入夢，回到那一天"), "primary", () => playPage(s, ch, 0))] : [])]);
}
/** The plays are long: fetched when a book is first opened, not with the game. */
/** What later ages made of a chapter: each by its kind, history apart from legend (data/lore.ts). */
function lorePage(s: SagaDef, ch: number, by = ""): void {
  showSagaSheet(tr("《{0}》", tr(s.name)), [sagaEl("div", "note-title", tr("後人怎麼說")), sagaEl("div", "note-meta", (by ? by + tr("・") : "") + tr("第 {0} 回・{1}", ch + 1, tr(s.chapters[ch]!.title))),
    ...loreOf(s, ch).flatMap((l) => [sagaEl("div", "note-meta lore-kind", loreKind(l)), sagaEl("div", "note-text saga-text", tr(l.text))])], [sagaButton(tr("‹ 回到這一回"), "", () => readSaga(s.id, ch))]);
}
let plays: Record<string, Play> | undefined;
/** Their words in another language are fetched with them (a third of the whole dictionary), into its dictionary. */
const PLAY_WORDS: Record<string, () => Promise<Record<string, string>>> = { en: () => import("../shared/data/locale_en_plays.js").then((m) => m.PLAYS_EN) };
const playWords = new Set<string>();
const playsReady = (): boolean => !!plays && (!PLAY_WORDS[locale()] || playWords.has(locale()));
async function fetchPlays(): Promise<void> {
  const id = locale(), words = PLAY_WORDS[id], def = C.locales.get(id);
  const [m, w] = await Promise.all([plays === undefined ? import("../shared/data/plays.js") : undefined, words !== undefined && !playWords.has(id) ? words() : undefined, loadLocale(id)]);
  if (w && def) { def.dict = Object.assign(def.dict ?? {}, w); playWords.add(id); }
  if (m) plays = m.PLAYS;
}
/** A chapter is lived through in a dream (owner 2026-12-29: 「突然成了別的角色很奇怪」「用夢回過去解釋會不會好一點」): how one falls asleep, and whom one will be, said before it begins. */
function dreamIn(s: SagaDef, ch: number, teller = ""): HTMLElement {
  const box = sagaEl("div", "saga-dream", ""), fill = (): void => {
    const as = plays?.[actKey(s, ch)]?.as;
    box.append(sagaEl("div", "note-text saga-text", (teller ? tr("{0}說著說著，聲音遠了。", teller) : "") + tr("你坐下來歇一歇，眼皮越來越重。夢裡不是今天，是那一天；")
      + (as ? tr("你也不是{0}，是當時在場的一個人。", me().name) : tr("你站在一旁，看著事情發生。"))), ...(as ? [sagaEl("div", "saga-who", tr("夢裡，你是{0}。", tr(as)))] : []));
  };
  if (playsReady()) fill(); else void fetchPlays().then(fill, fill);
  return box;
}
function sleepPage(s: SagaDef, ch: number): void {
  showSagaSheet(tr("《{0}》", tr(s.name)), [sagaEl("div", "note-title", tr("第 {0} 回・{1}", ch + 1, tr(s.chapters[ch]!.title))), dreamIn(s, ch)], [sagaButton(tr("‹ 回到這一回"), "", () => readSaga(s.id, ch, coming === actKey(s, ch))), sagaButton(tr("入夢，回到那一天"), "primary", () => playPage(s, ch, 0))]);
}
/** A famous fight, watched from the first row (data/watch.ts, watch.ts): who one is and how it came to this; then the fight, which goes by itself; then the chapter's own small deed. */
function watchPage(s: SagaDef, ch: number, seen = false): void {
  if (!playsReady()) { void fetchPlays().then(() => watchPage(s, ch, seen), () => playPage(s, ch, 0, "", true)); return; }
  const c = s.chapters[ch]!, k = actKey(s, ch), w = WATCHES[k]!, play = plays![k]!, title = tr("《{0}》・夢中", tr(s.name)), wake = sagaButton(tr("‹ 醒來"), "", () => readSaga(s.id, ch, coming === k));
  const head = [sagaEl("div", "note-title", tr("第 {0} 回・{1}", ch + 1, tr(c.title))), sagaEl("div", "saga-as", tr("夢中・你是{0}", tr(play.as)))];
  const look = (): void => { $("sagaSheet").hidden = true; watchBout(w, () => watchPage(s, ch, true), () => readSaga(s.id, ch, coming === k)); };
  if (!seen) { showSagaSheet(title, [...head, sagaEl("div", "note-text saga-text", tr(play.open))], [wake, sagaButton(tr("站到第一排，看"), "primary", look)]); return; }
  const ways = document.createElement("div"); ways.className = "saga-ways";
  ways.append(sagaButton(upper(tr(c.act!.do)), "", () => { const first = !me().martial?.acts?.includes(k); act({ type: "saga", player: ME, op: "act", id: s.id, ch }); if (LIVES[k]) lifePage(s, ch, first ? 2 : 1); else sagaEnd(s, ch, first ? 2 : 1); }));
  showSagaSheet(title, [...head, sagaEl("div", "note-text saga-text", tr(w.end)), ways], [wake, sagaButton(tr("再看一次"), "", look)]);
}
/** The chapter lived through, a page at a time: who one is, what happens, what one does, and at the last its own small deed. */
function playPage(s: SagaDef, ch: number, i: number, came = "", plain = false, past: HTMLElement[] = [], way = -1): void {
  // (if they cannot be had, the chapter is told by its own text)
  if (!plain && !i && !came && WATCHES[actKey(s, ch)]) { watchPage(s, ch); return; }
  if (!plain && !playsReady()) { void fetchPlays().then(() => playPage(s, ch, i, came), () => playPage(s, ch, i, came, true)); return; }
  const c = s.chapters[ch]!, play = plain ? undefined : plays![actKey(s, ch)], who = witnesses(game, c)[0], beat = play?.beats[i];
  const para = (t: string, cls = "note-text saga-text"): HTMLElement => sagaEl("div", cls, t), body: HTMLElement[] = past.length ? past : [para(tr("第 {0} 回・{1}", ch + 1, tr(c.title)), "note-title"), para(play ? tr("夢中・你是{0}", tr(play.as)) : tr("夢中・你在一旁看著"), "saga-as")];
  if (came) body.push(para(came));
  if (!i && !came) { if (play) body.push(para(tr(play.open))); else body.push(para(tr(c.text)), ...(who ? [para(tr("（{0}說過的話，你還記得。）", C.npcs.get(who)!.name), "note-meta")] : [])); }
  const last = !beat || i === play!.beats.length - 1, ways = document.createElement("div"); ways.className = "saga-ways"; if (beat) { if (beat.since && way !== beat.since[0]) body.push(para(tr(beat.since[1]))); body.push(para(tr(beat.text))); }
  const offer = (label: string, on: () => void): void => { const b = sagaButton(label, "", on); ways.append(b); };
  if (last) offer(upper(tr(c.act!.do)), () => { const first = !me().martial?.acts?.includes(actKey(s, ch)); act({ type: "saga", player: ME, op: "act", id: s.id, ch }); if (LIVES[actKey(s, ch)]) lifePage(s, ch, first ? 2 : 1); else sagaEnd(s, ch, first ? 2 : 1); });
  else for (const [n, [say, then]] of beat!.ways.entries()) offer(tr(say), () => { ways.remove(); const did = para(tr(say), "saga-did"); playPage(s, ch, i + 1, tr(then), false, [...body.filter((x) => x !== ways), did], n); requestAnimationFrame(() => { const b = $("sagaBody"); b.scrollTop += did.getBoundingClientRect().top - b.getBoundingClientRect().top - 52; }); });
  body.push(ways); showSagaSheet(tr("《{0}》・夢中", tr(s.name)), body, [sagaButton(tr("‹ 醒來"), "", () => readSaga(s.id, ch, coming === actKey(s, ch)))]);
}
/** What one has understood, in one's own words; then the four (rules/laststep.ts). */
function ownWords(go: () => void): void {
  menuTitle = tr("你悟了什麼"); sheetResult = ""; popNote = tr("你修了一生，到底悟了什麼？用自己的話說，最多 {0} 個字。", WU_MAX);
  let said = false; const box = wizField(tr("我悟了……"), WU_MAX, true, (v) => { if (said || !v.trim()) return; said = true; act({ type: "last", player: ME, op: "say", text: v }); if (me().martial?.wu) go(); });
  setChips([back]); $("popChips").prepend(box); box.classList.add("own"); box.querySelector("button")!.textContent = tr("說出來");
}
/** 最後一步: open until it is answered. 是 is asked three times (owner 2026-12-30: 「要三思」), and the last time wants one's name written down; neither way is the black one. */
function lastPage(asked = 0): void {
  const p = me(), name = p.character!.name, text = asked < 3 ? tr(LAST_ASKS[asked]!) : tr(LAST_THIRD), body: HTMLElement[] = text.split("\n\n").map((t) => sagaEl("div", "note-text saga-text", t));
  if (!asked && mode === "local") body.push(sagaEl("div", "note-meta", tr("（想留個底，先選「否」，到 ☰ 的設定裡「備份」。選了「是」，遊戲不會替你留。）")));
  const no = sagaButton(asked ? tr("否，我回去") : tr("否，回青石鎮"), "", () => { act({ type: "last", player: ME, op: "no" }); $("sagaSheet").hidden = true; showRoom(true); showMain(); });
  if (asked < 3) { showSagaSheet(tr("最後一步"), body, [no, sagaButton(asked ? tr("是，我要走") : tr("是"), "", () => lastPage(asked + 1))]); return; }
  const box = document.createElement("input"); box.className = "note-input"; box.maxLength = 16; box.placeholder = name; box.setAttribute("aria-label", tr("你的名字")); body.push(box);
  const yes = sagaButton(tr("踏出去"), "fight", () => { act({ type: "last", player: ME, op: "yes", confirm: box.value.trim() }); }); yes.disabled = true; box.oninput = () => { yes.disabled = box.value.trim() !== name; };
  showSagaSheet(tr("最後一步"), body, [no, yes]);
}
/** Nothing is left but the snow; then somebody else is born. */
function lastGone(): void { for (const el of [logEl, liveEl]) el.replaceChildren(); startWizard(); showSagaSheet("", LAST_GONE.split("\n\n").map((_, i) => sagaEl("div", "note-text saga-text", tr(LAST_GONE).split("\n\n")[i] ?? "")), [sagaButton("……", "", () => { $("sagaSheet").hidden = true; })]); }
/** One answer of the book of lives. */
function lifeLines(k: string, n: number, further = LIVES[k]![n]!.more?.map((_, i) => i) ?? []): HTMLElement[] {
  const x = LIVES[k]![n]!; return [sagaEl("div", "life-says", tr(x.says)), ...further.flatMap((i) => [sagaEl("div", "note-text saga-did", tr(x.more![i]!.ask)), sagaEl("div", "life-says more", tr(x.more![i]!.says))]), sagaEl("div", "life-later", tr("後人說　{0}", tr(x.later)))];
}
/** The last thing in a dream (owner 2026-12-30): time stands still, and he who dies here may be asked what his life was for. One who has walked the chapter may come back to it (`lived` 1). `now`: the one asked just now. */
function lifePage(s: SagaDef, ch: number, lived: 1 | 2, now = -1, seen: number[] = [], further: number[] = [], after = ""): void {
  const k = actKey(s, ch), all = LIVES[k]!, c = s.chapters[ch]!, body: HTMLElement[] = [sagaEl("div", "note-title", tr("第 {0} 回・{1}", ch + 1, tr(c.title)))];
  if (now < 0 && !seen.length) body.push(sagaEl("div", "note-text saga-did", upper(tr(c.act!.do))), sagaEl("div", "note-text saga-text", tr(c.act!.text)), sagaEl("div", "saga-wake", tr("夢快要醒了。這時候，什麼都停了下來。")), ...(after ? [sagaEl("div", "note-text saga-text", after)] : []));
  else { const x = all[now]!; body.push(sagaEl("div", "note-text saga-text", tr(x.at)), sagaEl("div", "note-text saga-did", tr("你問{0}：「{1}」", tr(x.who), tr(LIFE_ASK))), ...lifeLines(k, now, further)); }
  const left = all.map((_, n) => n).filter((n) => n !== now && !seen.includes(n)), ways = document.createElement("div"); ways.className = "saga-ways";
  // nobody answers a passer-by: something done for the people of this chapter, or past the man one used to be (data/oldself.ts)
  if (now < 0 && lifeShut(me(), s, ch)) {
    const m = me().martial!, can = lifeErrands(s, ch); body.pop(); // (what was done there has been read; who stands in the way matters now)
    if (lived === 1) body.splice(1); body.push(sagaEl("div", "note-text saga-text", tr(oldSelf(m).stands)), sagaEl("div", "note-meta", can.length ? tr("要過去，有兩條路：打贏他；或者先替這一回的人辦成一件事，再回來做這個夢，他就不攔你了。") : tr("要過去，就要打贏他。輸了也不要緊，養好了再來。")));
    ways.append(sagaButton(tr("打贏從前的自己"), "primary", () => { $("sagaSheet").hidden = true; act({ type: "saga", player: ME, op: "past", id: s.id, ch }); }));
    for (const x of can.slice(0, 3)) ways.append(sagaButton(tr("先去辦「{0}」：{1}，座標 {2}", tr(x.q.name), x.name, coordText(x.x, x.y)), "", () => { $("sagaSheet").hidden = true; showMain(); openAtlas({ quest: x.q, npc: x.q.giver, x: x.x, y: x.y }); }));
    body.push(ways); showSagaSheet(tr("《{0}》・夢中", tr(s.name)), body, [sagaButton(tr("醒過來"), "", () => sagaEnd(s, ch, lived))]); return;
  }
  if (now < 0 && !seen.length && !after && (me().martial?.lives?.length ?? 0) >= OLD_SELF_YIELDS) body.push(sagaEl("div", "note-text saga-text", tr(OLD_SELF_ASIDE)));
  // the great ones may be asked further, in what order one likes; what is answered stays on the page
  for (const [i, x] of (all[now]?.more ?? []).entries()) if (!further.includes(i)) ways.append(sagaButton(tr(x.ask), "", () => { lifePage(s, ch, lived, now, seen, [...further, i]); requestAnimationFrame(() => { const b = $("sagaBody"), at = b.querySelectorAll<HTMLElement>(".life-says.more"), q = at[at.length - 1]?.previousElementSibling; if (q) b.scrollTop += q.getBoundingClientRect().top - b.getBoundingClientRect().top - 12; }); }));
  for (const n of left) ways.append(sagaButton(tr("問{0}：「{1}」", tr(all[n]!.who), tr(LIFE_ASK)), "", () => { act({ type: "saga", player: ME, op: "life", id: s.id, ch, n }); lifePage(s, ch, lived, n, now < 0 ? seen : [...seen, now]); $("sagaBody").scrollTop = 0; }));
  body.push(ways); showSagaSheet(tr("《{0}》・夢中", tr(s.name)), body, [sagaButton(tr("醒過來"), left.length || (all[now]?.more?.length ?? 0) > further.length ? "" : "primary", () => sagaEnd(s, ch, lived))]);
}
/** The errands of a chapter one may do now, and where to ask for them. */
function lifeErrands(s: SagaDef, ch: number): { q: QuestDef; name: string; x: number; y: number }[] {
  const p = me(), m = p.martial!; return (s.chapters[ch]!.quests ?? []).flatMap((id) => {
    const q = C.quests.get(id), n = q && C.npcs.get(q.giver), at = n && npcWhere(n.id); if (!q || !n || !at || m.quests?.done[id] || m.quests?.failed?.includes(id) || wants(p, q) || !(actives(m.quests).some((x) => x.id === id) || game.questOpen(p, q))) return [];
    return [{ q, name: n.name, x: at.x, y: at.y }];
  });
}
/** 一生: all those one has asked, and what they said. */
function livesPage(): void {
  const got = me().martial?.lives ?? [], body: HTMLElement[] = [sagaEl("div", "note-meta", tr("「{0}」你問過 {1} 個人，一共有 {2} 個人可以問。", tr(LIFE_ASK), got.length, ALL_LIVES.length))];
  let book = "";
  for (const [k, n] of ALL_LIVES) { if (!got.includes(`${k}/${n}`)) continue; const id = k.split(":")[0]!, s = C.sagas.get(id), ch = s ? s.chapters.findIndex((_, i) => actKey(s, i) === k) : -1; if (!s || ch < 0) continue; if (book !== id) { book = id; body.push(sagaEl("div", "saga-links-head", tr("《{0}》", tr(s.name)))); } body.push(sagaEl("div", "note-title", tr("{0}　{1}", tr(LIVES[k]![n]!.who), tr(s.chapters[ch]!.title))), ...lifeLines(k, n)); }
  showSagaSheet(tr("一生"), body, []);
}
/** Where the next one is who may be asked: the fewest chapters away, in a book one follows, or (`begin`) in one still to be begun at the storyteller's, whose way there counts as a few chapters. A chapter come to already, or the next that is still ahead. */
type NextLife = { s: SagaDef; ch: number; ahead: number; begin?: boolean };
const BEGIN_COST = 3;
function lifeWays(): NextLife[] {
  const m = me().martial!, got = new Set(m.lives ?? []), out: NextLife[] = [];
  for (const id of new Set(ALL_LIVES.map(([k]) => k.split(":")[0]!))) { const s = C.sagas.get(id); if (!s) continue; const read = m.sagas?.[id], ch = s.chapters.findIndex((c, i) => (LIVES[actKey(s, i)] ?? []).some((_, n) => !got.has(`${actKey(s, i)}/${n}`)) && !!game.world.places.findRoom(c.room)); if (ch >= 0) out.push({ s, ch, ahead: Math.max(0, ch - (read ?? 0) + 1), ...(read === undefined ? { begin: true } : {}) }); }
  const cost = (l: NextLife): number => l.ahead + (l.begin ? BEGIN_COST : 0); return out.sort((a, b) => cost(a) - cost(b));
}
const nextLife = (): NextLife | undefined => lifeWays()[0];
/** Where to go for the next answer, in words; and, when a new book is the shorter way, how far it is in the one in hand. */
function lifeWord(): string {
  const all = lifeWays(), l = all[0]; if (!l) return "";
  const book = (x: NextLife): string => tr(x.s.name), title = (x: NextLife): string => tr(x.s.chapters[x.ch]!.title), on = (x: NextLife): string => x.ahead > 1 ? tr("➤ 《{0}》再走 {1} 回，就到「{2}」。", book(x), x.ahead, title(x)) : tr("➤ 《{0}》第 {1} 回「{2}」，夢的最後有人可以問。", book(x), x.ch + 1, title(x));
  // (who has done nothing for its people finds somebody in the way)
  const can = lifeShut(me(), l.s, l.ch) ? lifeErrands(l.s, l.ch) : [], first = can.length ? "\n" + tr("➤ 那一回的人，先替他們辦成一件事，才肯答你：找{0}（座標 {1}），「{2}」。不然，夢裡就要先打贏從前的自己。", can[0]!.name, coordText(can[0]!.x, can[0]!.y), tr(can[0]!.q.name)) : "";
  if (!l.begin) return "\n" + on(l) + first;
  const hand = all.find((x) => !x.begin); return "\n" + tr("➤ 去找說書先生，追讀《{0}》：第 {1} 回就有人可以問。", book(l), l.ch + 1) + first + (hand ? "\n" + tr("（想先走手上的書也可以。）") + "\n" + on(hand) : "");
}
/** What is written on the wall here (data/verses.ts): always the Chinese, in brush, in columns from the right; under it what it says, and in another language each line put into it. */
function versePage(rooms: string[], all_ = false): void {
  const all = rooms.flatMap((r) => VERSES.filter((v) => v.room === r)), body: HTMLElement[] = all_ ? [sagaEl("div", "note-meta", tr("看過 {0} 面寫著字的牆。故事裡寫過字的，不只這些；走到了，記得看看牆。", rooms.length))] : [];
  for (const v of all) {
    const wall = document.createElement("div"); wall.className = "verse"; wall.lang = "zh-Hant"; wall.setAttribute("role", "img"); wall.setAttribute("aria-label", v.lines.join("")); for (const l of v.lines.flatMap((x) => x.split(/(?<=，)/))) wall.append(sagaEl("span", "", l.replace(/[，。？！、]/g, ""))); // (nobody put stops on a wall)
    body.push(sagaEl("div", "note-title", tr(v.title)), sagaEl("div", "note-meta", tr(v.by)), wall);
    if (tr(v.lines[0]!) !== v.lines[0]) { const t = document.createElement("div"); t.className = "note-text verse-in"; for (const l of v.lines) t.append(sagaEl("div", "", tr(l))); body.push(t); }
    body.push(sagaEl("div", "note-text saga-text", tr(v.note)));
  }
  showSagaSheet(tr("牆上的字"), body, []);
}
/** The chapter whose place one has just come to, and which is not told to its end yet: `actKey`. */
let coming = "";
/** Come to where a chapter happened (owner 2026-12-28: 「故事說書說了，去到又重複就沒意義」「劇情好像跳來跳去」): nothing of its end is told here. What the storyteller said, then those who were there, then the thing itself lived
 *  through, and only then how it ended (`sagaEnd`), with the way to the next. Whoever would sooner read may have the end at once. */
function sagaCome(s: SagaDef, ch: number, told: string): void {
  const c = s.chapters[ch]!, heard = heardOf(me(), s, ch), who = heralds(game, s, ch).map((x) => ({ x, at: npcWhere(x)! })).filter((w) => w.at), knows = heard || !who.length, body: HTMLElement[] = [sagaEl("div", "note-title", tr("第 {0} 回・{1}", ch + 1, tr(c.title)))];
  if (told) body.push(sagaEl("div", "note-meta", tr("（說書先生講到：「{0}」）", told))); else if (c.link) body.push(sagaEl("div", "note-text saga-between", tr(c.link)));
  body.push(sagaEl("div", "note-text saga-text", knows ? tr("你就站在故事發生的地方。") : tr("你到了故事發生的地方。先聽聽這裡的人怎麼說。")));
  if (knows) body.push(dreamIn(s, ch));
  const ways = document.createElement("div"); ways.className = "saga-ways"; if (knows) ways.append(sagaButton(tr("入夢，回到那一天"), "primary", () => playPage(s, ch, 0)));
  for (const w of who) { const n = C.npcs.get(w.x)!.name; if (w.at.here || canCome(game, me(), c, w.at)) ways.append(sagaButton(knows ? tr("再聽{0}說說", n) : w.at.here ? tr("聽{0}說", n) : tr("請{0}過來說", n), knows ? "" : "primary", () => { act({ type: "saga", player: ME, op: "hear", id: s.id, ch, target: w.x }); witnessPage(s, ch, w.x); })); else if (!knows) body.push(sagaEl("div", "note-meta", tr("{0}也記得（座標 {1}）。", n, coordText(w.at.x, w.at.y)))); }
  body.push(ways); showSagaSheet(tr("《{0}》", tr(s.name)), body, [sagaButton(tr("‹ 話本"), "", () => openSagas(s.id)), sagaButton(tr("不走了，直接讀完"), "", () => sagaEnd(s, ch, 0))]);
}
/** How it ended: after it was lived through (1; 2 the first time), or read only (0). Then what else there is to it, and the next chapter. */
/* (in English the small deeds are written as they stand in a sentence) */
function upper(t: string): string { return t.charAt(0).toUpperCase() + t.slice(1); }
function sagaEnd(s: SagaDef, ch: number, lived: 0 | 1 | 2): void {
  const after = !!lived && !!LIVES[actKey(s, ch)]; // (what one did there stood on the page before, where he was asked)
  const c = s.chapters[ch]!, en = document.documentElement.lang === "en", [told, rest] = halves(tr(c.text), en), next = ch + 1, read = me().martial?.sagas?.[s.id] ?? 0; coming = "";
  const body: HTMLElement[] = [sagaEl("div", "note-title", tr("第 {0} 回・{1}", ch + 1, tr(c.title)))];
  if (lived) body.push(...(after ? [] : [sagaEl("div", "note-text saga-did", upper(tr(c.act!.do))), sagaEl("div", "note-text saga-text", tr(c.act!.text))]), sagaEl("div", "saga-wake", tr("你醒過來。你還是{0}，還在{1}。", me().name, roomLabel(c.room))), ...(lived > 1 ? [sagaEl("div", "note-meta", tr("（走過這一回，潛能 +{0}）", ACT_POT))] : []), sagaEl("div", "saga-links-head", tr("這一回，書上只寫了這幾句")));
  body.push(sagaEl("div", lived ? "note-text saga-between" : "note-text saga-text", told ? rest : tr(c.text)), ...(next < read ? [] : me().martial?.sagas?.[s.id] !== undefined ? sagaNextLine(s.id) : []), ...sagaLinks(s, c));
  showSagaSheet(tr("《{0}》", tr(s.name)), body, [sagaButton(tr("‹ 話本"), "", () => openSagas(s.id)), ...(next < read && next < s.chapters.length ? [sagaButton(tr("下一回 ›"), "primary", () => { coming = actKey(s, next); readSaga(s.id, next, true); })] : [])]);
}
/** Read one chapter (-1: the book's opening), with the way on to the next. */
function readSaga(id: string, ch: number, fresh = false): void {
  const s = C.sagas.get(id);
  if (!s) return;
  fetchPlays().catch(() => undefined);
  const c = ch >= 0 ? s.chapters[ch] : undefined;
  const following = me().martial?.sagas?.[id] !== undefined;
  // just come to the place: only what the storyteller kept back (he told the first half); read again from the contents, the whole of it
  const en = document.documentElement.lang === "en", [told, rest] = c && fresh ? halves(tr(c.text), en) : ["", ""], cut = told.length > (en ? 110 : 40) ? "…" + (en ? told.slice(-100).replace(/^\S* /, "") : told.slice(-44).replace(/^[^，。；：！？]*[，。；：！？][」』]?/, "")) : told;
  if (c?.act && fresh && !me().martial?.acts?.includes(actKey(s, ch)) && game.world.placeAt(me().x, me().y)?.room === c.room) { coming = actKey(s, ch); sagaCome(s, ch, cut); return; }
  const between = c?.link && !(fresh && told) ? [sagaEl("div", "note-text saga-between", tr(c.link))] : [];
  const story = c && told ? [sagaEl("div", "note-meta", tr("（說書先生講到：「{0}」）", cut)), sagaEl("div", "note-text saga-text", rest), sagaButton(tr("從頭讀這一回"), "line small", () => readSaga(id, ch))] : [sagaEl("div", "note-text saga-text", tr(c ? c.text : s.intro))];
  const body = [
    sagaEl("div", "note-title", c ? tr("第 {0} 回・{1}", ch + 1, tr(c.title)) : tr("開篇")),
    ...between, ...story,
    ...(c ? sagaLinks(s, c) : []),
    ...(following && !(ch + 1 < (me().martial?.sagas?.[id] ?? 0)) ? sagaNextLine(id) : []),
  ];
  // page like a book through the chapters read (a chapter's room may hold several in a row)
  const read = me().martial?.sagas?.[id] ?? 0;
  const prev = ch - 1, next = ch + 1;
  const buttons = [sagaButton(tr("‹ 話本"), "", () => openSagas(id))];
  if (ch >= 0 && prev >= -1) buttons.push(sagaButton(prev < 0 ? tr("‹ 開篇") : tr("‹ 上一回"), "", () => readSaga(id, prev)));
  if (next < read && next < s.chapters.length) buttons.push(sagaButton(tr("下一回 ›"), "primary", () => readSaga(id, next)));
  showSagaSheet(tr("《{0}》", tr(s.name)), body, buttons);
}
/** Chapters complete and not only read (`chapterMark`). */
const walked = (s: SagaDef, read: number): number => s.chapters.slice(0, read).filter((_, i) => chapterMark(game, me(), s, i).full).length;
/** The books: those followed with their chapters read, the rest to begin at the storyteller. One book opened: `id`. */
/** How far off a book begins, to choose by. */
function firstAt(s: { chapters: { room: string }[] }): string {
  const r = s.chapters.map((c) => game.world.places.findRoom(c.room)).find((x) => !!x);
  if (!r) return "";
  const a = game.world.places.outside(me().x, me().y), b = game.world.places.outside(r.x, r.y);
  return tr("・頭一站離這裡約 {0} 步", Math.abs(a.x - b.x) + Math.abs(a.y - b.y));
}
function openSagas(id?: string): void {
  const m = me().martial;
  const sagas = m?.sagas ?? {};
  if (id) {
    const s = C.sagas.get(id)!;
    const read = sagas[id];
    const body: HTMLElement[] = [sagaEl("div", "note-text", tr(s.intro))];
    if (read !== undefined) {
      body.push(sagaEl("div", "note-meta", tr("讀過 {0}/{1} 回", s.chapters.slice(0, read).filter((c) => game.world.places.findRoom(c.room)).length, s.chapters.filter((c) => game.world.places.findRoom(c.room)).length) + tr("・完成 {0} 回", walked(s, read)) + "\n" + tr("（讀過、夢過，都只是已讀。把那一回的任務辦好，才算完成；沒有任務的，夢過就算。）")));
      const row = (label: string, ch: number) => {
        const b = document.createElement("button"); b.className = "note-row"; b.append(sagaEl("span", "note-head", label));
        const mark = ch >= 0 ? sagaMark(s, s.chapters[ch]) : ""; if (mark) b.append(sagaEl("span", "note-status", mark));
        b.onclick = () => readSaga(id, ch); return b;
      };
      body.push(row(tr("開篇"), -1));
      s.chapters.forEach((c, i) => { if (i < read) body.push(row(tr("第 {0} 回・{1}", i + 1, tr(c.title)), i)); });
      body.push(...sagaNextLine(id));
    }
    const buttons = [sagaButton(tr("‹ 書目"), "", () => openSagas())];
    if (read === undefined) {
      // begun at the storyteller: here, a button; elsewhere, the way to him
      const teller = [...game.npcs.values()].find((n) => C.npcs.get(n.id)?.sagas && !n.dead);
      const p = me(), room = game.world.placeAt(p.x, p.y)?.room;
      const here = !!teller && ((teller.x === p.x && teller.y === p.y) || (!!room && game.world.placeAt(teller.x, teller.y)?.room === room));
      if (here) buttons.push(sagaButton(tr("開始追讀"), "primary", () => { run(`saga follow ${id}`); }));
      else if (teller) {
        body.push(sagaEl("div", "saga-next", tr("到{0}找說書先生，就能開始追讀（座標 {1}，{2}）。", roomLabel(game.world.placeAt(teller.x, teller.y)?.room ?? ""), coordText(teller.x, teller.y), bearing(teller.x, teller.y))));
      }
    }
    showSagaSheet(tr("《{0}》", tr(s.name)), body, buttons);
    return;
  }
  const body: HTMLElement[] = [sagaEl("div", "note-meta", tr("在說書先生那裡選一部書開始追讀，然後照著指引一回一回走過去，到了就能讀。只看故事，不用接任務；把一回的任務辦好，那一回才標「✓ 完成」。"))];
  let tales = false;
  // (for one who follows none yet, the book that begins nearest stands first: walked 2026-12-29, the first of the list was 331 steps away and the nearest 115)
  const fresh = !Object.keys(sagas).length, off = (x: { chapters: { room: string }[] }) => { const r = x.chapters.map((c) => game.world.places.findRoom(c.room)).find((r) => !!r); return r ? stepsTo(r) : 9999; };
  for (const s of [...C.sagas.list()].sort((a, b) => Number(!!a.tales) - Number(!!b.tales) || (fresh ? off(a) - off(b) : 0))) {
    if (!!s.tales !== tales) { tales = true; body.push(sagaEl("div", "note-meta", tr("短一些的書，和一篇一篇的故事"))); }
    const read = sagas[s.id];
    const total = s.chapters.filter((c) => game.world.places.findRoom(c.room)).length;
    const done = s.chapters.slice(0, read ?? 0).filter((c) => game.world.places.findRoom(c.room)).length;
    const b = document.createElement("button");
    b.className = "note-row";
    b.append(sagaEl("span", "note-head", tr("《{0}》", tr(s.name))),
      sagaEl("span", "note-status", read === undefined ? tr("未開始") + (s.lv ? tr("・宜約 {0} 級起", s.lv) : "") + firstAt(s) : (done >= total ? tr("讀完") : tr("讀過 {0}/{1} 回", done, total)) + tr("・完成 {0} 回", walked(s, read))));
    b.onclick = () => openSagas(s.id);
    body.push(b);
  }
  showSagaSheet(tr("話本"), body, []);
}
$("sagaClose").onclick = () => { $("sagaSheet").hidden = true; };
$("sagaSheet").addEventListener("click", (e) => { if (e.target === $("sagaSheet")) $("sagaSheet").hidden = true; });

/** The form for a note in the square's box: a title and the text, sent as `post`. */
let boxKind: string = NOTE_KINDS[0];
function openBox(): void {
  const pub = game.public;
  $("boxLabel").textContent = tr("投進{0}", tr(boxName(game)));
  $("boxHint").textContent = pub ? tr("報 bug 請寫清楚：發生了什麼、在哪裡、用什麼手機或瀏覽器。開發者會在字條下面回覆。")
    : tr("這是這個世界的留言箱，只有這個世界裡的人看得到。報 bug 和意見請到公開世界的意見箱。");
  ($("boxTitle") as HTMLInputElement).value = "";
  ($("boxText") as HTMLTextAreaElement).value = "";
  ($("boxText") as HTMLTextAreaElement).maxLength = pub ? 300 : 200;
  // in the public 意見箱 a note says what it is (owner 2026-12-18: 「留言類型 一般 bug 許願」)
  const kinds = $("boxKinds");
  kinds.hidden = !pub;
  kinds.replaceChildren(...NOTE_KINDS.map((k) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip kind" + (k === boxKind ? " on" : ""); b.textContent = tr(k);
    b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(k === boxKind));
    b.onclick = () => { boxKind = k; for (const c of kinds.children) { c.classList.toggle("on", c === b); c.setAttribute("aria-checked", String(c === b)); } };
    return b;
  }));
  showMain();
  $("boxSheet").hidden = false;
  placeSheet($("boxSheet"));
  $("boxTitle").focus();
}
$("boxClose").onclick = () => { $("boxSheet").hidden = true; };
$("boxSheet").addEventListener("click", (e) => { if (e.target === $("boxSheet")) $("boxSheet").hidden = true; });
$("boxRead").onclick = () => { $("boxSheet").hidden = true; run("read"); };
$("boxForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = ($("boxTitle") as HTMLInputElement).value.replace(/\s+/g, "").trim();
  const text = ($("boxText") as HTMLTextAreaElement).value.replace(/\s+/g, " ").trim();
  if (!title) { $("boxHint").textContent = tr("要寫一個標題。"); $("boxTitle").focus(); return; }
  if (!text) { $("boxHint").textContent = tr("要寫內容。"); $("boxText").focus(); return; }
  $("boxSheet").hidden = true;
  // straight as an action: through the parser 「，」 and a closing 「。」 would be taken for separators and lost
  act({ type: "post", player: ME, title, text, ...(game.public ? { kind: boxKind } : {}) });
});

/** A fade at the bottom of the chips while more of them are below. */
function chipsMore(): void {
  chipsEl.classList.toggle("more", chipsEl.scrollWidth - chipsEl.scrollLeft - chipsEl.clientWidth > 4);
  const pop = $("popChips");
  const under = pop.scrollHeight - pop.scrollTop - pop.clientHeight > 4, foot = pop.getBoundingClientRect().bottom;
  pop.classList.toggle("more", under);
  // how many are out of sight below, in so many words; a tap brings them up
  const left = under ? [...pop.querySelectorAll<HTMLElement>(".chip:not(.off)")].filter((x) => { const r = x.getBoundingClientRect(); return r.height > 0 && r.top + r.height * 0.6 > foot; }).length : 0, more = $("popMore");
  more.hidden = !left || $("popup").hidden; more.textContent = left ? tr("▾ 下面還有 {0} 樣", left) : "";
  more.onclick = () => pop.scrollBy({ top: pop.clientHeight - 60, behavior: "smooth" });
}
const cmd = (label: string, line: string, cls?: string): Chip => ({ label, cls, onTap: () => run(line) });
const back: Chip = { get label() { return tr("返回"); }, cls: "back", onTap: () => showMain() };
const dirChips = (verb: string, extra = ""): Chip[] =>
  (["n", "s", "e", "w"] as DirId[]).map((d) => cmd(tr(DIRS[d].zh), `${verb} ${extra}${d}`.replace(/\s+/g, " "), "dir"));

// ---------- typing bar: hidden by default use of chips; tucking it away gives the map more rows ----------
let typingOn = true;
try { typingOn = localStorage.getItem("blockverse.typing") === "1"; } catch { /* ignore */ }
function setTyping(on: boolean): void {
  typingOn = on;
  try { localStorage.setItem("blockverse.typing", on ? "1" : "0"); } catch { /* ignore */ }
  // while making a character the bar stays (a name, a description), and its ▾ is not offered (owner 2026-12-17: in a new world the
  // input could be hidden and never come back)
  const playing = !wizard && !!game?.players.get(ME)?.character;
  $("cmdForm").hidden = !!wizard || (playing && !on);
  document.body.classList.toggle("typing-off", playing && !on);
  drawMap();
  if (onMain) showMain();
  if (on) cmdEl.focus();
}

/** Food or medicine worth a quick chip now: medicine when hurt, food when 氣 is low. */
function quickEat(p: Player, m: Martial): Chip | undefined {
  const have = Object.keys(p.inventory).filter((id) => p.inventory[id] > 0).map((id) => C.items.get(id)).filter((it) => it?.food);
  const hurt = m.qi.eff < m.qi.max * 0.8;
  const med = hurt ? have.find((it) => it!.food!.heal) : undefined;
  if (med) return cmd(tr("敷{0}", med.name), `eat ${med.name}`);
  const food = m.qi.cur < m.qi.eff * 0.6 ? have.find((it) => it!.food!.qi && !it!.food!.heal) : undefined;
  // out of 精 there is no learning (newcomer's walk 2026-12-23): what brings it back, if one has it
  const wake = food ?? (m.jing.cur < Math.min(30, m.jing.max * 0.3) ? have.find((it) => !!it!.food!.jing && !it!.food!.heal) : undefined);
  return wake ? cmd(tr("吃{0}", wake.name), `eat ${wake.name}`, "primary") : undefined;
}

/** Name of the starting town (searching there finds nothing). */
function homeTown(): string | undefined {
  const sp = game.world.places.spawnSpot();
  return sp ? game.world.placeAt(sp.x, sp.y)?.place : undefined;
}
function mainChips(): Chip[] {
  const p = game?.players.get(ME);
  if (!p?.character) return [];
  const m = p.martial!;
  // what is here and now comes first: a fight, then the people in the room
  const now: Chip[] = [];
  if (p.dream) return dreamChips(p, m);
  if (m.fight) {
    // a 絕招 is coming: how to meet it, before anything else
    if (game.fighter(m.fight.target)?.m.windup) for (const [how, label] of [["block", tr("招架")], ["evade", tr("閃避")], ["rush", tr("搶攻")]] as const) now.push({ label, cls: m.answer === (how === "evade" ? "dodge" : how) ? "primary answer" : "fight", onTap: () => run(how) });
    if (game.fighter(m.fight.target)?.m.windup) now.push({ label: tr("招式…"), cls: "fight", onTap: () => { menuTitle = tr("招式"); setChips([...stanceChips(m, m.exp < RINGED), ...performsOf(m).filter((pf) => (m.skills[pf.skill]?.lv ?? 0) >= pf.p.minLevel).map((pf): Chip => ({ ...ofForm(pf.p.name, pf.p), cls: "fight", onTap: () => { run(`perform ${pf.p.name}`); showMain(); } })), back]); } });
    else {
      // 剛 快 巧, each with what it beats; tapped again, one fights as it comes
      // (the one that beats what he does now is marked for a beginner)
      now.push(...stanceChips(m, m.exp < RINGED));
      const own = performsOf(m).filter((pf) => (m.skills[pf.skill]?.lv ?? 0) >= pf.p.minLevel).map((pf): Chip => ({ ...ofForm(pf.p.name, pf.p), cls: pf.p.name.length > 11 ? "fight long" : "fight", onTap: () => { run(`perform ${pf.p.name}`); showMain(); } }));
      const swap = swapChips(p, m), change = (): void => { menuTitle = tr("換武功"); popNote = tr("換一套要花掉下一招的工夫。"); setChips([...swap, back]); };
      // a way this art does not hold leaves a place: there one may take up another
      if (swap.length && now.length < 3) now.push({ label: tr("換武功…"), cls: "fight", onTap: change });
      const more = swap.length && now.length === 3 && !now.some((c) => c.label === tr("換武功…"));
      if (own.length === 1 && !more) now.push({ ...own[0]!, cls: "fight mv" });
      else if (own.length || more) now.push({ label: own.length ? tr("絕招…") : tr("換武功…"), cls: "fight", onTap: own.length ? () => { menuTitle = tr("絕招"); popNote = tr("同一招連著使，對方就有了防備。"); setChips([...(more ? [...sec(tr("絕招"), own), ...sec(tr("換武功（花掉下一招）"), swap)] : own), back]); } : change });
    }
    // a 修士's charms, one chip each
    if (m.cultivator) for (const id of Object.keys(p.inventory)) {
      const it = C.items.get(id);
      if (it?.charm && p.inventory[id] > 0 && m.neili >= it.charm.neili) now.push({ label: tr("{0}×{1}", it.name, p.inventory[id]), cls: "fight", onTap: () => run(`use ${it.name}`) });
    }
  }
  { const f = m.fight ? game.fighter(m.fight.target) : game.npcsAt(p.x, p.y).filter((n) => mateKind(n.def.id) && n.s.m?.faint).map((n) => game.fighter(n.s.id))[0]; if (f && mateKind(f.id) && !m.beasts?.some((x) => x.kind === kindOf(f.id)) && (m.beasts?.length ?? 0) < MATE_MAX && p.inventory[MATE_FOOD] && tameOdds(m, f.m)) now.push({ label: tr("馴服（{0} 成）", Math.max(1, Math.round(tameOdds(m, f.m) * 10))), cls: "primary", onTap: () => run(`tame ${f.name}`) }); }
  if (m.tribulation) now.push({ label: tr("天劫…"), cls: "fight", onTap: () => { storm = -1; stormCard(); } });
  if (m.busy || drill) now.push({ label: drill ? tr("停止苦練") : tr("停止"), cls: "fight", onTap: () => { if (m.busy) run("halt"); else { stopRepeat(); showMain(); } } });
  if (m.journey) now.push({ label: m.journey.how === "jiao" ? tr("下轎") : tr("下馬"), cls: "fight", onTap: () => run("halt") });
  if (m.ally) { const an = C.npcs.get(m.ally.npc); if (an) now.push(m.fight ? { label: m.ally.mate ? (m.ally.out ? tr("讓牠再上") : tr("叫牠退下")) : m.ally.out ? tr("{0}再上", an.name) : tr("叫{0}退下", an.name), cls: "fight", onTap: () => { act({ type: "allyfight", player: ME, how: m.ally!.out ? "on" : "back" }); showMain(); } } : { label: m.ally.mate ? tr("讓{0}歇著", an.name) : tr("請{0}回去", an.name), onTap: () => run("unhire") }); }
  if (!m.fight && (m.trial?.kind === "melee" || !m.trial && ringAt(game, p) && !ringAt(game, p)!.on)) now.push(...meleeChips());
  // 陣形, each with what it beats
  if (m.battle) for (const f of ARRAYS) now.push({ label: tr(ARRAY_BUTTON[f]), cls: (m.army?.form ?? "fang") === f ? "stance on" : "stance", onTap: () => { act({ type: "array", player: ME, form: f }); showMain(); } });
  else if (m.army?.men) {
    const war = actives(m.quests).map((x) => ({ x, q: C.quests.get(x.id) })).find(({ x, q }) => !!q && "siege" in q.goal && !x.progress && q.goal.siege.room === game.world.placeAt(p.x, p.y)?.room);
    if (war?.q && "siege" in war.q.goal) now.push({ label: war.q.goal.siege.hold ? tr("守城") : tr("攻城"), cls: "fight", onTap: () => run("siege") });
  }
  // the first fight: nothing need be pressed for the blows to come
  if (m.fight && !foughtOnce) { foughtOnce = true; if (m.exp < 40) window.setTimeout(() => out(tr("（會自己打：名字底下的細線是行動力，滿了就出一招。小人身上的記號是他現在的打法，左上角的圓環畫著誰剋誰，按一下有說明。挑一招剋得住他的，下一招就算；不管它也行。氣快見底了，就按「逃走」。）"), "sys"), 0); }
  if (talkTo && !hereIs(talkTo)) { const n = talkTo; endTalk(); window.setTimeout(() => out(tr("{0}不在你身邊了，話先說到這裡。", n), "sys"), 0); }
  { const h = m.fight ? undefined : markHere(game, p); if (h && !m.marks?.includes(h.answer ? `done-${h.answer.id}` : h.id)) now.push({ label: tr(h.do), onTap: seeMark }); } // (seen once, it stands in 動手)
  if (talkTo && !m.fight) now.push({ label: tr("不聊了"), cls: "back", onTap: () => { endTalk(); showMain(); } });
  const lead = !m.fight && !m.battle ? pointTo() : undefined;
  if (lead && (lead.x !== p.x || lead.y !== p.y)) now.push({ label: tr("帶路→{0}", lead.name), cls: "primary", onTap: () => leadWay(lead) }); // where the button said, though it be weighed anew by now
  // arrived where 帶路 led (playtest 2026-12-17: the one you came for was hidden in the room card's turning name line): a
  // button of their own, opening what you can do with them
  else if (lead?.learn) now.push({ label: lead.name, cls: "primary", onTap: () => { if (lead.learn === DRILL) drillOn(); else { tapLabel = lead.name; run(lead.learn!); } showMain(); } });
  else if (lead?.find) now.push({ label: tr("搜索"), cls: "primary", onTap: () => seekHere(lead.find!) });
  else if (lead?.dig) now.push({ label: tr("挖{0}・{1}", tr(DIRS[lead.dig].zh), lead.name), cls: "primary", onTap: () => run(`dig ${lead.dig}`) });
  else if (lead && !m.fight) {
    const who = game.npcsAt(p.x, p.y).find((n) => n.def.name === lead.name);
    if (who && isPrey(who.def)) now.push(cmd(tr("殺{0}", who.def.name), `kill ${who.def.name}`, "primary"));
    else if (who) now.push({ label: tr("{0}…", who.def.name), cls: "primary", onTap: () => { menuTitle = who.def.name; npcChips(who.def); } });
  }
  if (!lead && !m.fight) for (const x of actives(m.quests)) { // done, and the one who waits for it is here
    const q = C.quests.get(x.id), who = q && game.questReady(p, x) ? folkHere(p).find((n) => n.id === closerOf(q)) : undefined;
    if (who) { now.push({ label: tr("{0}…", who.name), cls: "primary", onTap: () => { menuTitle = who.name; npcChips(who); } }); break; }
  }
  // someone here waits for an answer: to team up, or to buy
  if (!m.fight) for (const o of game.players.values()) {
    if (o.id === ME || !o.character || o.gone || o.x !== p.x || o.y !== p.y || (o.teamAsk !== ME && o.offer?.to !== ME)) continue;
    now.unshift({ label: tr("{0}在等你…", o.character.name), cls: "primary", onTap: () => playerChips(o.id) });
  }
  // a tale in hand: what can be done here (rules/tale.ts)
  // one short thing is a button of its own; several are laid out in full, a line each, with the story over them
  const can = m.fight ? [] : taleChoices(game, p), pick = (x: (typeof can)[number]) => () => {
    if (!taleChoices(game, me()).some((y) => y.quest === x.quest && y.c === x.c)) out(tr("事情已經起了變化，再看一眼。")); else run(`choose ${x.quest} ${x.n}`);
    showMain();
  };
  const asks = m.fight ? undefined : taleAsks(game, p), say: Chip = { label: tr("開口回答…"), cls: "primary line", onTap: () => riddleChips() }; // (there one may say it, or ask for a hint)
  if (asks && !can.length) now.unshift({ ...say, cls: "primary" });
  // an errand that wants something said or done right here: told outright to a newcomer, thought over by the others (rules/riddle.ts)
  const rid = m.fight ? undefined : riddleHere(game, p);
  if (rid && stood?.quest !== rid.act.id + (rid.act.stage ?? "")) {
    stood = { quest: rid.act.id + (rid.act.stage ?? ""), at: game.time };
    if (rid.level < 2 && !asks) { const line = tr("（就是這裡了。任務「{0}」：{1}）", rid.q.name, game.goalOf(rid.q, 0, m)); window.setTimeout(() => out(line, "sys"), 0); }
  }
  if (!rid) stood = undefined;
  if (rid) {
    if (rid.level === 0 && rid.words && !rid.lacks.length && !asks) { const w = waysFor(rid)[0], right = rid.words.find((x) => !/^[0-9]+$/.test(x)) ?? w; now.unshift({ label: tr("說「{0}」", spoken(right)), cls: "primary", onTap: () => { act({ type: "think", player: ME }); act({ type: "say", player: ME, text: spoken(right) }); showMain(); } }); }
    else if (rid.waits !== undefined && !rid.lacks.length && !rid.words && rid.level < 3) now.unshift({ label: tr("靜靜等著…"), cls: "primary waiting", onTap: riddleChips });
    else if (!asks) now.unshift({ label: tr("想一想…"), cls: "primary", onTap: riddleChips });
  }
  if (can.length === 1 && !asks && [...can[0].c.do].length <= 9 && !choiceLacks(m, can[0].c) && !swayOf(C.quests.get(can[0].quest)!, can[0].c)) now.unshift({ label: can[0].c.do, cls: "primary", onTap: pick(can[0]) });
  else if (can.length) now.unshift({ label: tr("怎麼辦？（{0}）", can.length), cls: "primary", onTap: () => {
    const q = C.quests.get(can[0].quest)!, act = actives(me().martial?.quests).find((x) => x.id === q.id);
    if (!act || !taleChoices(game, me()).some((y) => y.c === can[0].c)) { showMain(); return; }
    const st = "tale" in q.goal ? q.goal.tale.stages[act.stage ?? 0] : undefined;
    menuTitle = q.name; const goal = game.goalOf(q, 0, m);
    popNote = [st?.text, st?.text ? goal.replace(st.hint, "").trim() : goal, can.some((x) => x.c.last) && lastShort(me()) ? tr("（還差 {0} 個人的答案。現在答，四師徒會一起動手，沒有人擋得住。）", lastShort(me())) : ""].filter(Boolean).join("\n"); // (what sent one here need not be said once one is here)
    setChips([...(asks?.act.id === q.id ? [say] : []), ...can.map((x) => { if (x.c.own) return { label: x.c.do, cls: "primary line", onTap: () => ownWords(pick(x)) }; const no = choiceLacks(me().martial!, x.c); const v = swayOf(C.quests.get(x.quest)!, x.c); return { label: x.c.do + (v ? tr("（{0}）", v > 0 ? tr("正氣 +{0}", v) : tr("邪氣 +{0}", -v)) : "") + (no ? tr("（{0}）", no) : x.c.money ? tr("（{0}）", formatMoney(x.c.money)) : ""), cls: no ? "line" : "primary line", onTap: pick(x) }; }),
      // a bout with bare hands: everything off with one tap
      ...(can.some((x) => x.c.bare) && (m.wield || m.wear) ? [{ label: tr("收起兵器，脫下護甲"), cls: "primary line", onTap: () => { bareHands(); showMain(); } }] : []), back]);
    taleOpen = { quest: q.id, stage: act.stage ?? 0 };
  } });
  // just taken, and its giver still here: how hard to make it
  if (!m.fight) for (const x of actives(m.quests)) {
    const q = C.quests.get(x.id);
    if (dareable(q) && !x.dare && !x.progress && !daredSeen.has(q.id) && (dareTerms(game, p, q, 0).odds ?? 0) > 5 && game.npcsAt(p.x, p.y).some((n) => n.def.id === q.giver)) now.unshift({ label: tr("選難度…"), cls: "primary", onTap: () => dareChips(q.id) });
  }
  if (lastHush(p)) now.splice(0, now.length, { label: tr("聽完了，再打"), cls: "primary", onTap: () => { act({ type: "last", player: ME, op: "on" }); showMain(); } });
  if (m.last === "open" && !m.fight) now.unshift({ label: tr("最後一步…"), cls: "primary", onTap: () => lastPage() });
  else if (m.last === "back" && !m.fight && game.npcsAt(p.x, p.y).some((n) => C.quests.list().some((q) => q.dream && q.giver === n.def.id))) now.unshift({ label: tr("踏出最後一步…"), cls: "primary", onTap: () => { act({ type: "last", player: ME, op: "again" }); lastPage(); } });
  if (m.night && !m.fight) now.unshift(m.night.offer ? { label: tr("夜路・下一里…"), cls: "primary", onTap: nightChips } : { label: tr("接著走夜路"), cls: "primary", onTap: () => run2("take") });
  const dusk = m.fight ? undefined : untilNight(game, p);
  if (dusk !== undefined && mode === "local") now.unshift({ label: restTo ? tr("不等了") : tr("歇到天黑"), cls: restTo ? "fight" : "primary", onTap: () => { if (restTo) stopRepeat(); else restTillDark(); showMain(); } });
  else if (dusk !== undefined) now.push({ label: tr("等天黑"), cls: "back", onTap: () => out(tr("這件事要入夜才行，大約還要等 {0} 分鐘。你可以在這裡歇著，或者先去辦別的事。", Math.max(1, Math.round(dusk * TICK_MS / 60_000))), "sys") });
  if (!m.fight && Object.keys(game.ground.get(`${p.x},${p.y}`) ?? {}).length) now.push(cmd(tr("全部撿起"), "get all"));
  if (!m.fight && !m.journey && walledIn(game, p)) now.push(cmd(tr("脫困"), "recall", "primary"));
  const eat = !m.fight && !drill ? quickEat(p, m) : undefined;
  if (eat) now.push(lead ? { ...eat, cls: "" } : eat); // beside 帶路 a small one, so both are in sight
  // worn out where there is a bed
  else if (!m.fight && !m.busy && !drill && m.jing.cur < Math.min(30, m.jing.max * 0.3) && folkHere(p).some((n) => isPupil(m, n.id) || (bedPrice(n) !== undefined && m.money >= bedPrice(n)!))) now.push(cmd(folkHere(p).some((n) => isPupil(m, n.id)) ? tr("在師父家歇宿") : tr("睡一覺"), "sleep", lead ? "" : "primary"));
  // by one's own fire, with a bedroll
  else if (!m.fight && !m.busy && !drill && (fireAt(game, p.x, p.y) || restAt(game, p.x, p.y)) && m.jing.cur < m.jing.eff * 0.8 && !noCamp(game, p)) now.push(cmd(restAt(game, p.x, p.y) ? tr("歇一覺") : tr("露宿"), "sleep", lead ? "" : "primary"));
  else if (!m.fight && !m.busy && !drill && p.inventory.yinghuo && bedroll(p) && !fireAt(game, p.x, p.y) && m.jing.cur < m.jing.eff * 0.8 && fireGround(game, p.x, p.y)) now.push(cmd(tr("點火"), "campfire", lead ? "" : "primary"));
  // a beginner always has the way shown, also with an errand in hand that is not walked to
  if (!m.fight && !m.battle && !drill && (actives(m.quests).length ? !(lead && nextGuideHeld(m)) : true)) now.push(cmd(tr("指引"), "guide", m.exp < BEGINNER && !now.some((x) => x.cls?.includes("primary")) ? "primary" : ""));
  return now;
}
/** Since when one stands where an errand wants something. */
let stood: { quest: string; at: number } | undefined;
/** The open 想一想 page, and what it had to say: it is written anew when time brings something. */
let thinking0: { seq: number; key: string } | undefined;
const riddleKey = (r: Riddle | undefined): string => r ? `${r.act.id}|${r.lacks.join()}|${!!r.words && thoughtOut(r, game.time - (stood?.at ?? game.time))}|${Math.ceil((r.waits ?? 0) / 3)}` : "";
function riddleTick(): void {
  // the wait is seen to pass, on the button itself
  const w = document.querySelector<HTMLElement>("#deck .chip.waiting, .deck .chip.waiting"), r = w && riddleHere(game, me()); if (w && r?.waits !== undefined) w.style.setProperty("--w", `${Math.min(100, (1 - (r.waits - 1) / WAIT_MAX) * 100)}%`);
  if (thinking0?.seq === menuSeq && !$("popup").hidden && riddleKey(riddleHere(game, me())) !== thinking0.key) riddleChips(); }
/** 想一想: what is wanting, and the ways to try, as many as the errand allows (rules/riddle.ts). */
function riddleChips(): void {
  const r = riddleHere(game, me());
  if (!r) { showMain(); return; }
  const beats = game.time - (stood?.at ?? game.time), can = !!r.words && (thoughtOut(r, beats) || !!r.act.helped), open = can && !!r.act.helped, say = (w: string): Chip => ({ label: tr("說「{0}」", spoken(w)), cls: "line", onTap: () => { act({ type: "say", player: ME, text: spoken(w) }); if (riddleHere(game, me())) { riddleChips(); ranAt = menuSeq; } } });
  menuTitle = r.q.name;
  const lines = [game.goalOf(r.q, 0, me().martial!)];
  if (r.lacks.length) lines.push(r.level < 3 ? tr("還差：{0}。", r.lacks.join(tr("、"))) : tr("還欠一點什麼，再看看上面的話。"));
  if (r.waits !== undefined && !r.words) lines.push(r.lacks.length ? "" : r.level < 3 ? tr("就在這裡。別走開，也別說話，大約還要 {0} 秒。", Math.ceil(r.waits * TICK_MS / 1000)) : tr("就在這裡，不用急。"));
  else if (r.words) lines.push(can && !open ? tr("這裡要說一句話，或者把要做的事說出來：在下面打字就行。自己想到的，交差時經驗潛能多 {0}%。", Math.round((WISE_PAY - 1) * 100)) : open ? (r.level < 3 ? tr("這裡要說一句話，或者把要做的事說出來。是哪一樣？") : tr("這裡要說一句話。開頭好像是「{0}」。", firstOf(r))) : tr("這裡要說一句話，或者把要做的事說出來。再待一會，或者多試幾次，也許會有頭緒。"));
  else if (!r.lacks.length) lines.push(tr("就是這裡，四周走走看看。"));
  popNote = lines.filter(Boolean).join("\n") + pointers(r.q, r.act);
  const own: Chip[] = r.words ? [{ label: tr("自己說…"), cls: open ? "line" : "primary line", onTap: startAnswer }] : [];
  setChips([...(open && r.level < 3 ? waysFor(r).map(say) : own), ...(open && r.level < 3 ? own : can && !open ? [{ label: tr("想不到，給我提示（沒有加成）"), cls: "line", onTap: () => { act({ type: "think", player: ME }); riddleChips(); ranAt = menuSeq; } }] : []), ...lookUp(r.q, r.act), back]);
  thinking0 = { seq: menuSeq, key: riddleKey(r) };
}
const firstOf = (r: Riddle): string => { const w = tr(r.words![0]); return /^[a-z]/i.test(w) ? w[0] : [...w][0]; };
wayRingBtn.onclick = () => { out(tr("一座山是剛，三道斜劃是快，一個旋是巧。快破剛，剛破巧，巧破快：箭頭指著誰，就剋誰。剋住了，容易中也打得重；被剋住，兩樣都吃虧。"), "sys"); };
/** What one can strike with now: a move of the art in hand for each way it goes (owner 2026-12-28: 「猜拳與招式合拼」); a way it does not hold is not offered.
 *  `ring`: the one that beats what he does now is marked. Tapped again, one fights as it comes. */
function stanceChips(m: Martial, ring: boolean): Chip[] {
  const him = game.fighter(m.fight?.target ?? ""), his = him && (him.player ? him.m.stance : him.m.lean?.f), mine = game.fighter(ME), own = mine ? movesOf(mine) : [];
  const ways = own.length ? waysOf(own) : FORMS;
  return (["kuai", "gang", "qiao"] as const).filter((f) => ways.includes(f)).map((f): Chip => ({ label: moveLabel(own.filter((x) => formOf(x) === f), f), ways: [f], wayFirst: true, cls: `mv ${m.stance === f ? "stance on" : "stance"}${ring && his && BEATS[f] === his ? " best" : ""}`, onTap: () => { act({ type: "stance", player: ME, form: m.stance === f ? null : f }); showMain(); } }));
}
function moveLabel(of: Move[], f: Form): string {
  for (const x of of) { const n = x.name ? tr(x.name) : /[「"“]([^」"”]{1,18})[」"”]/.exec(tr(x.text))?.[1]; if (n) return (n.charAt(0).toUpperCase() + n.slice(1)).replace(/[,.，]$/, ""); }
  return tr(FORM_NAME[f]);
}
/** The other arts one could take up at once: known, with their weapon at hand (or none wanted). */
function swapChips(p: Player, m: Martial): Chip[] {
  const now = attackBasic(game.fighter(ME)!)?.id ?? "", out: Chip[] = [];
  for (const id of Object.keys(m.skills)) {
    const s = C.skills.get(id); if (!s?.moves?.length || !s.basic || s.art || !(m.skills[id]!.lv > 0)) continue;
    const basic = s.basic.find((b) => C.skills.get(b)?.moves?.length); if (!basic || basic === now && m.enabled[basic] === id) continue;
    const held = m.wield ? C.items.get(m.wield) : undefined;
    const arm = !s.weapon ? undefined : held?.weapon?.kind === s.weapon ? held : Object.keys(p.inventory).filter((x) => p.inventory[x]! > 0).map((x) => C.items.get(x)).filter((x) => x?.weapon?.kind === s.weapon).sort((a, b) => b!.weapon!.damage - a!.weapon!.damage)[0];
    if (s.weapon && !arm) continue;
    out.push({ label: s.name, ways: waysOf(s.moves), cls: "fight long", onTap: () => {
      if (arm && arm.id !== m.wield) act({ type: "wield", player: ME, item: arm.id }); else if (!s.weapon && m.wield) act({ type: "unwield", player: ME });
      act({ type: "enable", player: ME, basic, special: id }); showMain(); } });
  }
  return out;
}
/** A 絕招 with the way it counts for against his (owner 2026-12-28: 「還是要改到招式上」). */
const ofForm = (name: string, p: PerformDef): Pick<Chip, "label" | "ways" | "wayFirst"> => ({ label: name, ways: [performForm(p)], wayFirst: true });
/** In a dream (rules/dream.ts) there is only the dream to be done: his 絕招, an answer when one is wanted, on, or awake. */
function dreamChips(p: Player, m: Martial): Chip[] {
  const out0: Chip = { label: tr("醒來"), cls: "back", onTap: () => { act({ type: "dream", player: ME, op: "wake" }); } };
  if (p.dream!.page < 0) return [...DREAM_KITS.map((k): Chip => ({ label: tr(k.take), cls: "fight", onTap: () => { for (const c of [...liveEl.children]) c.remove(); act({ type: "dream", player: ME, op: "next", id: k.id }); } })), out0];
  if (p.dream!.page) return [{ label: p.dream!.page < DREAM_SIGHTS.length ? tr("往下掉") : tr("睜開眼睛"), cls: "primary", onTap: () => { for (const c of [...liveEl.children]) c.remove(); act({ type: "dream", player: ME, op: "next" }); } }, ...(p.dream!.page < DREAM_SIGHTS.length ? [out0] : [])];
  const ways = stanceChips(m, true); while (ways.length < 3) ways.push({ label: "", cls: "gap", onTap: () => {} });
  if (m.fight && game.fighter(m.fight.target)?.m.windup) return [...(["block", "dodge", "rush"] as const).map((how): Chip => ({ label: how === "block" ? tr("招架") : how === "dodge" ? tr("閃避") : tr("搶攻"), cls: m.answer === how ? "stance on" : "fight", onTap: () => { act({ type: "answer", player: ME, how }); showMain(); } })), out0, ...ways, { label: "", cls: "gap", onTap: () => {} }];
  const kit = DREAM_KITS.find((k) => k.weapon === m.wield) ?? DREAM_KITS[0]!;
  return [...ways, ...performsOf(m).slice(0, 3).map((x, i): Chip => ({ ...ofForm(tr(kit.short[i] ?? x.p.name), x.p), cls: "fight mv", onTap: () => { run(`perform ${x.p.name}`); showMain(); } })), out0];
}
let dreamPage = -1;
/** The dream turns its pages by itself (the bout is over, one has slept too long): the page follows. */
function dreamTick(): void {
  const at = me()?.dream ? me().dream!.page : -1;
  if (at === dreamPage) return;
  dreamPage = at; showRoom(); showMain();
  if (at < 0) dreamOver();
}
/** One of the newcomer's own steps is in hand. */
const nextGuideHeld = (m: Martial) => actives(m.quests).some((x) => C.quests.get(x.id)?.guide !== undefined);
const folkHere = (p: Player) => game.npcsAt(p.x, p.y).map((n) => n.def);
let foughtOnce = false;
/** Buttons in one row of the deck. */
const DECK_COLS = 4;
/** A red one takes two places, so its words are never cut (帶路→店小二). */
const deckSpan = (c: Chip): number => (c.cls?.includes("primary") || (walking() && padOn) ? 2 : 1); // beside the arrows there is room for two
/** The deck (owner 2026-12-22: 「button 還是沒有條理，不好用」): two rows, each with one job. Above, 此刻: only what this moment
 *  calls for, then what you just did (↻) to do again. Below, four buttons that never change place: 去 動手 休養 練功, or in a
 *  fight 運氣 療傷 加力 逃走. Nothing here is also in the dock's menus. */
function deckChips(): Chip[] {
  const p = game?.players.get(ME);
  if (!p?.character) return [];
  const now = mainChips();
  // (in a dream there is no second row of breath and medicine, so his ways stand above and his arts below)
  if (p.dream && !p.dream.page && p.martial?.fight && now.length === 8) return now;
  if (p.dream && !p.dream.page && p.martial?.fight && now.length === 7) return [...now.slice(0, 3), now[6]!, ...now.slice(3, 6), { label: "", cls: "gap", onTap: () => {} }];
  // what one is told to press stands first, whatever else the place offers (walked as a newcomer 2026-12-29: 看老榕樹 had pushed 帶路 into 其他, on the very first screen)
  if (!me().martial?.fight && !me().martial?.battle && !me().martial?.busy) now.sort((a, b) => Number(!!b.cls?.includes("primary")) - Number(!!a.cls?.includes("primary")));
  const top: Chip[] = [];
  let used = 0;
  while (now.length && used + deckSpan(now[0]) <= DECK_COLS) { used += deckSpan(now[0]); top.push(now.shift()!); }
  if (now.length) {
    const more = deckSpan({ label: "", onTap: () => {} });
    while (used > DECK_COLS - more) { const c = top.pop()!; used -= deckSpan(c); now.unshift(c); }
    top.push({ label: tr("其他…"), onTap: () => { menuTitle = tr("其他"); setChips([...now, back]); } });
    used += more;
  }
  if (!p.martial!.fight && !p.martial!.battle) for (const h of history) {
    const w = deckSpan({ label: "", onTap: () => {} }); if (used + w > DECK_COLS) break;
    if (!canAgain(h.line)) continue;
    top.push({ label: `↻ ${h.label}`, cls: "again", onTap: () => again(h) });
    used += w;
  }
  for (; used < DECK_COLS; used++) top.push({ label: "", cls: "gap", onTap: () => {} });
  return [...top, ...footChips(p)];
}
/** The deck's lower row: always these four, in these places; one that can do nothing now is dimmed and says why. */
function footChips(p: Player): Chip[] {
  const m = p.martial!;
  if (p.dream) return [];
  if (m.fight) {
    const med = Object.keys(p.inventory).filter((id) => p.inventory[id] > 0).map((id) => C.items.get(id)!).filter((it) => it?.food && (it.food.heal || it.food.qi));
    const best = med.sort((a, b) => (b.food!.heal ?? 0) + (b.food!.qi ?? 0) - (a.food!.heal ?? 0) - (a.food!.qi ?? 0))[0];
    const exits = describeRoom(game.world, p.x, p.y, undefined).exits;
    const no = (label: string, why: string): Chip => ({ label, cls: "foot dim", onTap: () => out(why, "err") });
    return [
      m.neili >= 20 ? cmd(tr("運氣"), "exert", "foot") : no(tr("運氣"), tr("你的內力不夠運氣。")),
      best ? cmd(tr("療傷"), `eat ${best.name}`, "foot") : no(tr("療傷"), tr("你身上沒有藥，也沒有吃的。")),
      effLevel(m, "force") >= 2 ? { label: tr("加力…"), cls: "foot", onTap: jialiChips } : no(tr("加力"), tr("內功還淺，加不了力。")),
      // a fight to the death cannot just be stopped: walk away (half the time it works)
      !m.fight.kill ? cmd(m.trial?.kind === "melee" ? tr("下台") : tr("停手"), "halt", "foot fight") : exits.length ? { label: tr("逃走"), cls: m.fight.kill && m.exp < BEGINNER && m.qi.cur < m.qi.max * 0.35 ? "foot fight primary" : "foot fight", onTap: () => run(exits[0]) } : no(tr("逃走"), tr("四面都沒有路，逃不了！")),
    ];
  }
  if (m.battle) return [{ label: tr("撤兵"), cls: "foot fight wide", onTap: () => run("retreat") }, { label: tr("陣形怎麼用"), cls: "foot wide", onTap: () => run("help 陣形") }];
  const open = (label: string, to: () => void): Chip => ({ label: `${label}…`, cls: "foot", onTap: () => { menuTitle = label; sheetResult = ""; to(); } });
  return [open(tr("去"), goChips), open(tr("動手"), handChips), open(tr("休養"), restChips), open(tr("練功"), practiceChips)];
}
/** May a recent command be offered again here: not what only shows something, nor what needs someone who is not here. */
function canAgain(line: string): boolean {
  const verb = line.split(" ")[0];
  if (/^(perform|use|exert|halt|score|skills|hp|help|guide|recall|retreat|siege|report|team|follow|guard|estimate|choose|block|evade|rush|giveup|sleep|quest|apprentice|saga|post|read|inventory|recipes|gain|who|rank|gift)$/.test(verb)) return false;
  const p = me();
  const here = game.npcsAt(p.x, p.y);
  if (/^(ask|learn|fight|kill|apprentice|hire|gamble|cricket|recruit|ferry|give)$/.test(verb)) return here.some((n) => line.includes(n.def.name));
  if (verb === "dig") { const d = DIRS[(line.split(" ")[1] ?? "") as DirId]; return !!d && diggable(p.x + d.dx, p.y + d.dy); }
  if (/^(buy|sell|deposit|withdraw|list)$/.test(verb)) return here.some((n) => n.def.sells || n.def.buys || n.def.bank);
  return true;
}
function again(h: (typeof history)[number]): void { historyTap = h; try { run(h.line); } finally { historyTap = null; } showMain(); }
/** A titled part of a menu; nothing at all when it holds nothing. */
function sec(label: string, chips: Chip[]): Chip[] { return chips.length ? [{ label: label.charAt(0).toUpperCase() + label.slice(1), cls: "sec", onTap: () => {} }, ...chips] : []; }

/** A smaller title within a part: all on the one page (owner 2026-12-28: 「學技不用分開兩頁，在同頁分類」). */
function mid(label: string, chips: Chip[]): Chip[] { return chips.length ? [{ label, cls: "mid", onTap: () => {} }, ...chips] : []; }

/** A word on a button that needs more said in another language than in Chinese (owner 2026-12-30: 「一個中文字可以代表，但英文一個英文字有時很難明白」): the line 「word（鈕）」 of the dictionary, if there is one. */
const onButton = (w: string): string => { const k = `${w}（鈕）`, t = tr(k); return t === k ? tr(w) : t; };
/** 動手: what your hands can do where you stand (pick up, search, fish, dig), and what you can make. */
function handChips(): void {
  const p = me(), m = p.martial!;
  const keep = (line: string) => () => { run(line); menuTitle = tr("動手"); handChips(); };
  const near = Object.values(DIRS).map((d) => C.tiles.get(game.world.get(p.x + d.dx, p.y + d.dy)));
  const town = game.world.isTown(p.x, p.y);
  const at = game.world.placeAt(p.x, p.y);
  const here: Chip[] = [];
  if (Object.keys(game.ground.get(`${p.x},${p.y}`) ?? {}).length) here.push({ label: tr("全部撿起"), onTap: keep("get all") });
  { const h = markHere(game, p); if (h && !h.answer && m.marks?.includes(h.id)) here.push({ label: tr(h.do), onTap: seeMark }); }
  if (!town || (at?.place && !at.text?.board && at.place !== homeTown())) here.push({ label: tr("搜索"), onTap: keep("search") });
  if (Object.keys(p.inventory).some((id) => p.inventory[id] > 0 && C.items.get(id)?.rod) && near.some((t) => t?.id === "water")) here.push({ label: tr("釣魚"), onTap: keep("fish") });
  const dig: Chip[] = [];
  (Object.keys(DIRS) as DirId[]).forEach((d, i) => {
    const t = near[i];
    if (t && ((t.mine && (!t.cultivator || m.cultivator)) || (!town && !at?.place && (t.hardness ?? 0) > 0))) dig.push({ label: tr("挖{0}・{1}", tr(DIRS[d].zh), tr(t.name)), onTap: keep(`dig ${d}`) });
  });
  if (!here.length && !dig.length) popNote = town ? tr("鎮上不能挖也不能蓋，出了城門才行。") : tr("這裡沒有什麼好動手的。");
  setChips([...sec(tr("這裡"), here), ...sec(tr("挖"), dig),
    ...sec(tr("製作"), [{ label: tr("合成…"), onTap: craftChips }, { label: tr("放…"), onTap: placeChips }, cmd(tr("配方"), "recipes")]), ...sec(tr("立業"), [{ label: homeOf(game, p) ? `${homeOf(game, p)!.name}…` : tr("自己的地方…"), cls: "line", onTap: homePage }]), back]);
}
/** What a cell is called and looks like: what somebody wrote of it, or what stands there on somebody's own ground. */
const sceneOn = (x: number, y: number): ReturnType<typeof homeScene> => game.scenes.get(key(x, y)) ?? homeScene(game, x, y);
/** What of the neighbours shows where one stands, in short: the page is drawn again when it changes. */
const folkState = (x: number, y: number): string => { const h = homeAt(game, x, y); if (!h) return ""; const l = folkAt(h, x, y); return `${callerOf(game, h)?.id ?? ""}${pairOf(h)?.id ?? ""}${l ? `${l.id}${l.step}${!!stepDue(game, l)}${giftDue(game, l)}` : ""}`; };
function callerPage(f: Folk): void {
  menuTitle = tr("籬笆外"); sheetResult = ""; popNote = tr(f.comes) + "\n" + tr("（{0}，{1}。會住在你的地上，還可以再住 {2} 戶。）", tr(f.name), tr(f.trade), roomFor(homeOf(game, me())!));
  setChips([{ label: tr("請進來住"), cls: "primary", onTap: homeAct({ op: "welcome", id: f.id, n: 0 }) }, { label: tr("這裡不方便"), onTap: homeAct({ op: "welcome", id: f.id, n: 1 }) }, back]);
}
/** A neighbour at his door: his story when it is time for the next of it, what he has left, and if neither, what he is about. */
/** `after`: what he has just answered or left; it stays till one puts the page away (owner, more than once: what people say is gone too soon). */
function folkPage(l: Living, after = ""): void {
  sheetResult = "";
  const f = folkOf(l.id)!, s = stepDue(game, l), p = me(), short = s?.wants && haveFor(p.inventory, s.wants.item) < s.wants.count; menuTitle = tr(f.name); const gift: Chip[] = giftDue(game, l) && !!folkAt(homeOf(game, p)!, l.x, l.y) ? [{ label: tr("收下門口的東西"), cls: s ? "" : "primary", onTap: homeAct({ op: "gift", id: l.id }, () => folkPage(l, sheetResult || tr(f.gift.says))) }] : [];
  if (!s || after) { popNote = after || tr(f.home) + (l.step < f.steps.length ? "\n" + tr("{0}正忙著，過些日子再來坐坐。", tr(f.name)) : ""); setChips([...gift, back]); return; }
  popNote = stepText(l, s) + (s.wants ? "\n" + tr("（要{0} {1}/{2}）", C.items.get(s.wants.item)!.name, haveFor(p.inventory, s.wants.item), s.wants.count) : "");
  setChips([...(short ? [] : s.ways.map((w, n): Chip => ({ label: tr(w.do), cls: "line", onTap: () => { sheetResult = ""; act({ type: "home", player: ME, op: "talk", id: l.id, n }); folkPage(l, sheetResult || tr(w.text)); ranAt = menuSeq; } }))), ...gift, back]);
}
function pairPage(t: NonNullable<ReturnType<typeof pairOf>>): void {
  menuTitle = tr("那邊"); sheetResult = ""; popNote = tr(t.text); setChips([{ label: tr("在旁邊看一會兒"), cls: "primary", onTap: () => { act({ type: "home", player: ME, op: "pair", id: t.id }); showMain(); } }, back]);
}
function folkBook(): void {
  const h = homeOf(game, me())!, l = folkLines(h), left = FOLK.length - l.length; menuTitle = tr("鄰里錄"); popNote = l.map((x) => `・${x.name}${x.here ? "" : tr("（搬走了）")}\n　${x.line}`).join("\n") + (left ? (l.length ? "\n\n" : "") + tr("（還有 {0} 戶人家的事，沒有聽完。）", left) : ""); setChips([subBack(homePage)]);
}
type HomeAct = Omit<Extract<Action, { type: "home" }>, "type" | "player">;
/** 立業 (rules/home.ts; owner 2026-12-31): one's own ground, all of it from one page, and only what can be done where one stands. */
const homeAct = (a: HomeAct, then: () => void = homePage) => (): void => { act({ type: "home", player: ME, ...a }); then(); ranAt = menuSeq; };
const minutes = (ticks: number): string => tr("約 {0} 分鐘", Math.max(1, Math.ceil(ticks * 2 / 60)));
const thing = (id: string): string => tr(goodOf(id)?.name ?? C.items.get(id)?.name ?? id);
function homePage(): void {
  const p = me(), h = homeOf(game, p), up = subBack(handChips); menuTitle = h ? h.name : tr("自己的地方");
  if (!h) {
    const why = noHome(game, p), few = lacks(p, HOUSES[0]!.needs).length > 0;
    popNote = tr("在城外的野地裡，可以有一塊自己的地：蓋屋、種藥、存貨、挖池、種樹。離城鎮和有名字的地方要 {0} 步以上，一個人只有一塊。", FAR_OFF) + "\n" + tr("先蓋一間茅屋：{0}。", needWords(p, HOUSES[0]!.needs)) + "\n" + (why ? tr("➤ 這裡不行：{0}", why) : few ? tr("➤ 這裡可以。材料還不夠：木頭挖樹就有，再合成木板。") : tr("➤ 這裡可以，材料也夠了。給它起個名字："));
    if (why || few) { setChips([{ label: tr("合成…"), onTap: craftChips }, up]); return; }
    let said = false; const box = wizField(tr("名字"), 12, false, (v) => { if (said || !v.trim()) return; said = true; homeAct({ op: "found", name: v })(); }); setChips([up]); $("popChips").prepend(box); box.classList.add("own"); box.querySelector("button")!.textContent = tr("蓋起來"); return;
  }
  const here = homeAt(game, p.x, p.y) === h, on = here ? workAt(h, p.x, p.y) : undefined, house = here && isHouse(h, p.x, p.y), van = caravanOf(game, h), beds = h.works.filter((w) => w.id === "pu"), ripe = beds.filter((w) => w.crop && !cropLeft(game, h, w)).length, idle = beds.filter((w) => !w.crop).length;
  popNote = tr("{0}，地從屋子往外 {1} 步。", tr(houseOf(h).name), houseOf(h).reach) + (beds.length ? "\n" + tr("藥圃 {0} 塊：{1} 塊熟了，{2} 塊空著。", beds.length, ripe, idle) : "") + (countOf(h, "cang") ? "\n" + tr("倉房 {0}/{1}。", storedOf(h), houseOf(h).holds) : "") + (van ? "\n" + tr("今天有{0}的商隊停在貨棧。", van.town) : countOf(h, "zhan") ? "\n" + tr("今天沒有商隊，明天來看看。") : "");
  const at = callerOf(game, h), wish = strangers(h).filter((f) => !finds(game, h, f)).slice(0, 2);
  popNote += h.lv < 2 ? "\n" + tr("蓋成瓦房以後，會有人想來作鄰居。") : at ? "\n" + tr("籬笆外站著一個人。") : roomFor(h) > 0 && wish.length ? "\n" + tr("聽過路的人說：{0}。", wish.map((f) => tr(f.rumour)).join(tr("；"))) : "";
  if (!here) { popNote += "\n" + tr("➤ 在{0}（{1}）。", coordText(h.x, h.y), bearing(h.x, h.y)); setChips([{ label: tr("帶路→{0}", h.name), cls: "primary line", onTap: () => { showMain(); leadWay({ x: h.x, y: h.y, name: h.name }); } }, up]); return; }
  const now: Chip[] = [];
  if (on?.id === "pu") {
    if (!on.crop) now.push({ label: tr("種…"), cls: "primary", onTap: sowPage });
    else if (cropLeft(game, h, on)) popNote += "\n" + tr("➤ 這塊種著{0}，還要{1}。", thing(on.crop), minutes(cropLeft(game, h, on)));
    else now.push({ label: tr("收{0}", thing(on.crop)), cls: "primary", onTap: homeAct({ op: "reap" }) });
  }
  if (on?.id === "cang") now.push({ label: tr("放進去…"), cls: "primary", onTap: () => storePage(true) }, { label: tr("拿出來…"), cls: "primary", onTap: () => storePage(false) });
  if (on?.id === "zhan" && van) now.push({ label: tr("見商隊…"), cls: "primary", onTap: caravanPage });
  if (on?.id === "zao" || on?.id === "fang") now.push({ label: tr("合成…"), cls: "primary", onTap: craftChips });
  if (house) { now.push({ label: tr("睡一覺"), onTap: () => { run("sleep"); showMain(); } }); const next = HOUSES[h.lv]; if (next) now.push({ label: tr("蓋成{0}…", tr(next.name)), cls: lacks(p, next.needs).length ? "" : "primary", onTap: raisePage }); }
  const by = here ? folkAt(h, p.x, p.y) : undefined;
  if (at) now.push({ label: tr("去籬笆邊看看…"), cls: "primary", onTap: () => callerPage(at) });
  if (by) now.push({ label: tr("找{0}…", tr(folkOf(by.id)!.name)), cls: "primary", onTap: () => folkPage(by) });
  if (!on && !house && !by) now.push({ label: tr("在這一格蓋…"), cls: "primary", onTap: buildPage });
  const go = [...(house ? [] : [{ x: h.x, y: h.y, name: tr("屋子") }]), ...(h.folk ?? []).filter((l) => l !== by).map((l) => ({ x: l.x, y: l.y, name: tr("{0}家", tr(folkOf(l.id)!.name)) + (stepDue(game, l) ? tr("・有話說") : giftDue(game, l) ? tr("・有東西") : "") })), ...h.works.filter((w) => w !== on).map((w) => ({ x: w.x, y: w.y, name: tr(workOf(w.id)!.name) + (w.id === "pu" ? (w.crop ? (cropLeft(game, h, w) ? tr("・{0}", thing(w.crop)) : tr("・熟了")) : tr("・空")) : "") }))];
  setChips([...sec(tr("這一格"), now), ...sec(tr("走到"), go.map((t) => ({ label: t.name, onTap: () => { showMain(); walkTo(t.x, t.y); } }))),
    ...sec(tr("這塊地"), [...(h.folk?.length || h.past?.length ? [{ label: tr("鄰里錄…"), onTap: folkBook }] : []), { label: tr("改地…"), onTap: () => shapePage() }, { label: tr("改名…"), onTap: renamePage }, ...(on ? [{ label: tr("拆掉{0}", tr(workOf(on.id)!.name)), cls: "fight", onTap: () => { menuTitle = tr("拆掉{0}", tr(workOf(on.id)!.name)); popNote = tr("拆了只撿得回一半材料。") + (on.crop ? tr("地裡種的也沒有了。") : ""); setChips([{ label: tr("拆"), cls: "fight", onTap: homeAct({ op: "unbuild" }) }, subBack(homePage)]); } }] : []), ...(house ? [{ label: tr("不要這塊地了…"), cls: "fight", onTap: leavePage }] : [])]), up]);
}
function buildPage(): void {
  const p = me(), h = homeOf(game, p)!; menuTitle = tr("在這一格蓋"); popNote = tr("一格蓋一樣，走到哪一格，就蓋在哪一格。");
  setChips([...WORKS.flatMap((w): Chip[] => { const full = countOf(h, w.id) >= mostOf(h, w); if (full && !w.many) return []; const small = h.lv < w.from, ok = !small && !full && !lacks(p, w.needs).length;
    return [{ label: tr("{0}：{1}", tr(w.name), tr(w.does)), cls: ok ? "line" : "line back", onTap: () => { menuTitle = tr(w.name); popNote = tr(w.desc) + "\n" + tr("用處：{0}。", tr(w.does)) + "\n" + tr("材料：{0}", needWords(p, w.needs)) + (small ? "\n" + tr("要先把屋子蓋成{0}。", tr(HOUSES[w.from - 1]!.name)) : full ? "\n" + tr("這裡最多 {0} 塊{1}。屋子大了，還可以再開。", mostOf(h, w), tr(w.name)) : ""); setChips([...(ok ? [{ label: tr("蓋{0}", tr(w.name)), cls: "primary", onTap: homeAct({ op: "build", id: w.id }) }] : []), subBack(buildPage)]); } }]; }), subBack(homePage)]);
}
function raisePage(): void {
  const p = me(), next = HOUSES[homeOf(game, p)!.lv]!; menuTitle = tr("蓋成{0}", tr(next.name));
  popNote = tr(next.desc) + "\n" + tr("地寬到 {0} 步，藥圃 {1} 塊，倉房放 {2} 份。", next.reach, next.beds, next.holds) + "\n" + tr("材料：{0}", needWords(p, next.needs)); setChips([...(lacks(p, next.needs).length ? [] : [{ label: tr("動工"), cls: "primary", onTap: homeAct({ op: "raise" }) }]), subBack(homePage)]);
}
function sowPage(): void {
  const p = me(), h = homeOf(game, p)!, on = workAt(h, p.x, p.y)!, have = Object.keys(CROPS).filter((id) => (p.inventory[id] ?? 0) > 0); menuTitle = tr("種什麼");
  popNote = have.length ? (watered(game, h, on) ? tr("這裡近水，多收一半。") : tr("離水遠。兩步以內挖個池，或者蓋口水井，多收一半。")) : tr("身上沒有種得活的東西。草藥、靈芝，還有野外採的各地藥草和果子，都種得活。");
  setChips([...have.map((id) => ({ label: tr("{0}：{1}，收 {2} 份", thing(id), minutes(cropTime(h, id)), Math.ceil(CROPS[id]!.yield * (watered(game, h, on) ? 1.5 : 1))) + (cropTime(h, id) > CROPS[id]!.days * HOME_DAY ? tr("（水土不合，慢一倍）") : ""), cls: "line", onTap: homeAct({ op: "sow", item: id }) })), subBack(homePage)]);
}
function storePage(into: boolean): void {
  const p = me(), h = homeOf(game, p)!, from = into ? p.inventory : h.store, ids = Object.keys(from).filter((id) => from[id]! > 0 && (!into || storable(p, id))); menuTitle = into ? tr("放進倉房") : tr("從倉房拿"); popNote = tr("倉房 {0}/{1}。", storedOf(h), houseOf(h).holds) + (ids.length ? "" : tr("沒有東西。"));
  const much = (id: string): void => { const n = from[id]!; menuTitle = thing(id); popNote = ""; setChips([...[...new Set([1, 5, 10, n])].filter((k) => k <= n).map((k) => ({ label: k === n && n > 1 ? tr("全部 {0}", n) : String(k), cls: k === n ? "primary" : "", onTap: homeAct({ op: into ? "put" : "get", item: id, count: k }, () => storePage(into)) })), subBack(() => storePage(into))]); };
  setChips([...ids.map((id) => ({ label: `${thing(id)}×${from[id]}`, onTap: () => (from[id] === 1 ? homeAct({ op: into ? "put" : "get", item: id, count: 1 }, () => storePage(into))() : much(id)) })), subBack(homePage)]);
}
function caravanPage(): void {
  const p = me(), h = homeOf(game, p)!, c = caravanOf(game, h); if (!c) { homePage(); return; } menuTitle = tr("{0}的商隊", c.town); popNote = c.says;
  const line = (x: (typeof c.wants)[number], buying: boolean): Chip => { const own = (p.inventory[x.id] ?? 0) + (h.store[x.id] ?? 0), n = Math.min(x.left, buying ? 99 : own); return { label: buying ? tr("買{0}　一份{1}，還有 {2} 份", thing(x.id), formatMoney(caravanSum(p, x.price, 1, true)), Math.max(0, x.left)) : tr("賣{0}　一份{1}，還要 {2} 份，你有 {3}", thing(x.id), formatMoney(caravanSum(p, x.price, 1, false)), Math.max(0, x.left), own), cls: n > 0 ? "line" : "line back", onTap: () => { if (n <= 0) return; menuTitle = thing(x.id); popNote = tr(C.items.get(x.id)?.desc ?? ""); setChips([...[...new Set([1, 5, n])].filter((k) => k <= n).map((k) => ({ label: tr("{0} 份　{1}", k, formatMoney(caravanSum(p, x.price, k, buying))), cls: k === n ? "primary line" : "line", onTap: homeAct({ op: buying ? "buy" : "sell", item: x.id, count: k }, caravanPage) })), subBack(caravanPage)]); } }; };
  setChips([...sec(tr("他們要的（倉房裡的也算）"), c.wants.map((x) => line(x, false))), ...sec(tr("他們帶來的"), c.brings.map((x) => line(x, true))), subBack(homePage)]);
}
/** The ground: first what, then which side; the same page stays for the next side. */
function shapePage(id?: string): void {
  const p = me(), h = homeOf(game, p)!, s = SHAPES.find((x) => x.id === id); menuTitle = s ? tr(s.name) : tr("改地");
  if (!s) { popNote = tr("改身邊的一格，每次費精 {0}。水要用沙 3 份填。樹、竹、石頭，用「挖」就去掉；種的樹竹挖了會再長。", SHAPE_JING); setChips([...SHAPES.map((x) => ({ label: tr(x.name) + (Object.keys(x.needs).length ? tr("（{0}）", needWords(p, x.needs)) : ""), cls: "line", onTap: () => shapePage(x.id) })), subBack(homePage)]); return; }
  popNote = tr("精 {0}/{1}", Math.floor(m0().jing.cur), m0().jing.max) + (Object.keys(s.needs).length ? tr("　材料：{0}", needWords(p, s.needs)) : "") + "\n" + tr("改哪一邊？");
  setChips([...(["n", "s", "w", "e"] as DirId[]).map((d) => { const x = p.x + DIRS[d].dx, y = p.y + DIRS[d].dy, bad = noShape(game, h, p, x, y, s); return { label: tr("{0}邊・{1}", tr(DIRS[d].zh), tr(C.tiles.get(game.world.get(x, y))?.name ?? "")), cls: bad ? "back" : "primary", onTap: () => { if (bad) { popNote = bad; shapeAgain(s.id, bad); return; } homeAct({ op: "shape", id: s.id, dir: d }, () => shapePage(s.id))(); } }; }), subBack(() => shapePage())]);
}
const m0 = (): Martial => me().martial!;
function shapeAgain(id: string, why: string): void { shapePage(id); const n = $("popNote"); n.textContent = why; n.hidden = false; }
function renamePage(): void {
  menuTitle = tr("改名"); popNote = ""; let said = false; const box = wizField(tr("名字"), 12, false, (v) => { if (said || !v.trim()) return; said = true; homeAct({ op: "name", name: v })(); }); setChips([subBack(homePage)]); $("popChips").prepend(box); box.classList.add("own"); box.querySelector("button")!.textContent = tr("就叫這個");
}
function leavePage(): void {
  const h = homeOf(game, me())!; menuTitle = tr("不要這塊地了"); popNote = tr("屋子、作坊、種的、改過的地，全部都沒有了，只撿得回茅屋的一半材料。以後可以到別處再立業。"); setChips([{ label: tr("真的不要了"), cls: "fight", onTap: () => { act({ type: "home", player: ME, op: "leave", name: h.name }); showRoom(true); showMain(); } }, subBack(homePage)]);
}
/** 休養: everything that mends you, with how you stand on top. */
function restChips(): void {
  const p = me(), m = p.martial!;
  const keep = (line: string) => () => { run(line); menuTitle = tr("休養"); restChips(); };
  popNote = tr("氣 {0}/{1}　精 {2}/{3}", Math.floor(m.qi.cur), m.qi.max, Math.floor(m.jing.cur), m.jing.max) + (m.qi.eff < m.qi.max ? tr("　受了傷（要敷藥或運氣）") : "");
  const have = Object.keys(p.inventory).filter((id) => p.inventory[id] > 0).map((id) => C.items.get(id)!).filter((it) => it?.food);
  const one = (label: (n: string) => string) => (it: (typeof have)[number]): Chip => ({ label: `${label(tr(it.name))}×${p.inventory[it.id]}`, onTap: keep(`eat ${it.name}`) });
  const med = have.filter((it) => it.food!.heal || it.food!.cure).map(one((n) => tr("敷{0}", n))), food = have.filter((it) => !it.food!.heal && !it.food!.cure).map(one((n) => tr("吃{0}", n)));
  if (!med.length && !food.length && m.neili < 20) popNote += tr("\n身上沒有吃的，也沒有藥。站著不動，氣和精也會慢慢回復；到客店、車馬行或者自己師父那裡睡一覺，回得最快。");
  const bed: Chip[] = folkHere(p).some((n) => isPupil(m, n.id) || bedPrice(n) !== undefined) ? [{ label: folkHere(p).some((n) => isPupil(m, n.id)) ? tr("在師父家歇宿") : tr("睡一覺"), onTap: () => { run("sleep"); showMain(); } }] : [];
  // out in the open: a fire, and a bedroll beside it
  if (!bed.length && !m.fight && !noCamp(game, p)) bed.push({ label: restAt(game, p.x, p.y) ? tr("在{0}歇一覺", restAt(game, p.x, p.y)) : tr("鋪開睡袋睡一覺"), onTap: () => { run("sleep"); showMain(); } });
  // (it is always to be seen that one has it, and what is wanting: owner 2026-12-27: 「睡袋不見了？」, when the fire had gone out)
  else if (!bed.length && !m.fight && bedroll(p)) bed.push({ label: fireGround(game, p.x, p.y) ? tr("{0}・要先生火", tr(C.items.get(bedroll(p)!)!.name)) : tr("{0}・要到野外", tr(C.items.get(bedroll(p)!)!.name)), cls: "back", onTap: keep("sleep") });
  const burn = fireAt(game, p.x, p.y);
  if (!m.fight && fireGround(game, p.x, p.y) && burn < 36 && p.inventory.yinghuo) bed.push({ label: burn ? tr("添柴（營火 ×{0}）", p.inventory.yinghuo) : tr("點起營火（×{0}）", p.inventory.yinghuo), onTap: keep("campfire") });
  else if (!m.fight && fireGround(game, p.x, p.y) && burn < 36 && (p.inventory.wood ?? 0) >= FIRE_WOOD) bed.push({ label: tr("合成營火（木頭 {0}）", FIRE_WOOD), onTap: keep(`craft ${C.items.get("yinghuo")!.name}`) });
  else if (!m.fight && fireGround(game, p.x, p.y) && noCamp(game, p)) popNote += "\n" + noCamp(game, p);
  setChips([...sec(tr("歇息"), bed), ...sec(tr("藥"), med), ...sec(tr("吃的"), food), ...sec(tr("內功"), m.neili >= 20 ? [{ label: tr("運氣療傷"), onTap: keep("exert") }] : []), back]);
}


/** 坐轎 / 騎馬: every other 車馬行 stood at, with its fare. */
function rideChips(n: NpcDef, how: "jiao" | "ma"): void {
  const p = me();
  const here = stationHere(game, p);
  const list = here ? destinations(game, p) : [];
  if (!here || !list.length) { out(tr("車馬行掌櫃道：「別處的車馬行您都還沒去過，小號不認得路。」"), "sys"); return; }
  setChips([...list.map((d) => {
    const q = quote(here, d, how);
    return { label: tr("{0} {1}", stationName(game, d), formatMoney(q.price)), onTap: () => { run(`${tr(TRAVEL[how].name)} ${stationName(game, d)}`); showMain(); } };
  }), subBack(() => npcChips(n))]);
}


// ---------- 武功: everything about fighting skills by taps ----------
function martialChips(): void {
  const m = me().martial!;
  const keep = (line: string) => () => { run(line); martialChips(); };
  const set: Chip[] = [], act: Chip[] = [];
  if (Object.entries(m.skills).some(([id, s]) => s.lv > 0 && C.skills.get(id)?.basic && !C.skills.get(id)?.art)) set.push({ label: tr("激發…"), onTap: enableChips });
  if (effLevel(m, "force") >= 1) set.push({ label: tr("加力 {0}…", m.jiali), onTap: jialiChips });
  set.push({ label: tr("逃命線 {0}%…", m.wimpy ?? 0), onTap: wimpyChips });
  const pfs = performsOf(m).filter((pf) => (m.skills[pf.skill]?.lv ?? 0) >= pf.p.minLevel);
  if (pfs.length) act.push({ label: tr("絕招…"), onTap: () => setChips([...pfs.map((pf) => ({ label: pf.p.name, cls: "fight", onTap: () => run(`perform ${pf.p.name}`) })), { label: tr("返回"), cls: "back", onTap: martialChips }]) });
  if (m.skills[SIGIL_ART]?.lv || m.marks?.length) act.push({ label: tr("符紋…"), onTap: sigilChips });
  if (m.cultivator && C.skills.find((sk) => !!sk.disguise && artLevel(m, sk.id) >= sk.disguise!)) act.push({ label: tr("七十二變"), onTap: keep("transform") });
  if (m.army?.men && !m.battle) act.push({ label: tr("遣散兵馬"), onTap: keep("dismiss") });
  if (!m.master && !Object.keys(m.skills).some((id) => !isBasic(id) && !C.skills.get(id)?.art)) mastersNote();
  setChips([...sec(tr("看"), [{ label: tr("技能…"), onTap: skillPage }, cmd(tr("氣血"), "hp"), { label: tr("哪裡學…"), onTap: whereChips }, { label: tr("師父 {0}/{1}…", placesTaken(m), placesFor(m)), onTap: teachersPage }]), ...sec(tr("設定"), set), ...sec(tr("施展"), act), back]);
}
/** How I look with what I have on; with `it` as well, in its place. */
function lookOf(it?: ItemDef): ReturnType<typeof gearOfPlayer> {
  const p = me(), m = p.martial!, held = it?.weapon ? it : m.wield && p.inventory[m.wield] > 0 ? C.items.get(m.wield) : undefined;
  const worn = wornIds(m).filter((x) => p.inventory[x] > 0).map((x) => C.items.get(x)!).filter((x) => x && !(it && !it.weapon && slotOf(x) === slotOf(it)));
  return gearOfPlayer(p.character!.race, held?.weapon, it && !it.weapon ? [...worn, it] : worn, held);
}
/** What he can strike with it, a move for each way, for the wooden man (look.ts). */
function drillOf(it?: ItemDef): { way: Form; name: string }[] {
  const f = game.fighter(ME); if (!f) return []; const own = movesOf(it?.weapon ? { ...f, weapon: { ...it.weapon, name: it.name } as Fighter["weapon"] } : f);
  return waysOf(own).map((way) => ({ way, name: moveLabel(own.filter((x) => formOf(x) === way), way) }));
}
/** What the next menu shows of one's looks. */
let lookNext: Parameters<typeof showLook>[0] = [];
/** 裝備…: weapons and armour you carry, to take up or put away. */
function gearChips(): void {
  const p = me();
  const m = p.martial!;
  const on: Chip[] = [], off: Chip[] = [], better: Chip[] = [];
  const keep = (line: string) => () => { run(line); menuTitle = tr("裝備"); gearChips(); };
  for (const id of Object.keys(p.inventory).filter((x) => p.inventory[x] > 0)) {
    const it = C.items.get(id);
    if (!it || (!it.weapon && it.armor === undefined)) continue;
    if (it.weapon) (m.wield === id ? on : off).push(m.wield === id ? { label: `✓ ${it.name}`, pin: pinOfItem(it), onTap: keep("unwield") } : { label: it.name, cls: "primary", pin: pinOfItem(it), onTap: keep(`wield ${it.name}`) });
    if (it.armor !== undefined) (isWorn(m, id) ? on : off).push(isWorn(m, id) ? { label: tr("✓ {0}（{1}）", it.name, slotName(it)), pin: pinOfItem(it), onTap: keep(`remove ${it.name}`) } : { label: tr("{0}（{1}）", it.name, slotName(it)), cls: "primary", pin: pinOfItem(it), onTap: keep(`wear ${it.name}`) });
    const t = temperChip(id, () => { menuTitle = tr("裝備"); gearChips(); });
    if (t) better.push({ ...t, label: tr("{0}（{1} 塊，{2}%）", temperOf(id)!.to.name, temperOf(id)!.ore, Math.round(temperOf(id)!.chance * 100)) });
  }
  if (!on.length && !off.length) out(tr("你身上沒有兵器或護甲。沒錢買的話，鐵匠鋪的張鐵匠常常缺人跑腿，說不定肯拿兵器當工錢。"), "sys");
  const g = gearOf(p);
  popNote = [tr("護甲 {0}", g.armor), givesText(g.gives), ...g.sets.map((x) => tr("套裝「{0}」{1} 件", x.set.name, x.n))].filter(Boolean).join("　");
  lookNext = [{ gear: lookOf(), label: "", ways: drillOf() }];
  setChips([...sec(tr("用著（按一下收起）"), on), ...sec(tr("帶著（按一下用上）"), off), ...sec(tr("淬煉（{0}塊鑌鐵）", p.inventory[ORE] ?? 0), better), subBack(() => { menuTitle = tr("背包"); bagChips(); })]);
}
/** 淬煉 a thing one grade higher: offered beside a smith, or to someone who can do it alone. */
function temperChip(id: string, then: () => void): Chip | undefined {
  const p = me(), w = temperOf(id), it = C.items.get(id)!;
  if (!w || (!smithHere(game, p) && !(p.inventory[ORE] >= w.ore && artLevel(p.martial!, "smithing") >= w.level))) return undefined;
  const have = p.inventory[ORE] ?? 0;
  return { label: tr("淬煉（{0} 塊，{1}%）", w.ore, Math.round(w.chance * 100)), cls: have >= w.ore ? "primary" : "back", onTap: () => { run(`temper ${it.name}`); then(); } };
}
function subBack(to: () => void): Chip { return { label: tr("返回"), cls: "back", onTap: to }; }
function practiceChips(): void {
  const m = me().martial!;
  const keep = (line: string) => () => { run(line); menuTitle = tr("練功"); practiceChips(); };
  const inner: Chip[] = [];
  if (effLevel(m, "force") >= 1) {
    inner.push({ label: onButton("打坐"), onTap: keep(`dazuo ${Math.max(10, Math.floor(m.qi.cur * 0.6))}`) });
    inner.push({ label: onButton("吐納"), onTap: keep(`tuna ${Math.max(10, Math.floor(m.jing.cur * 0.6))}`) });
  }
  if (m.cultivator && C.realms.list()[(m.realm ?? 0) + 1]) inner.push({ label: tr("突破"), cls: m.maxNeili >= C.realms.list()[(m.realm ?? 0) + 1].need ? "primary" : undefined, onTap: breakThrough });
  if (m.busy) inner.push({ label: tr("停"), cls: "fight", onTap: keep("halt") });
  if (!m.busy && !m.fight && drillSkill()) inner.unshift({ label: tr("閉門苦練"), onTap: () => { drillOn(); showMain(); } });
  const chips: Chip[] = [];
  for (const b of basicSkills()) {
    const sp = m.enabled[b];
    if (!sp || b === "force") continue;
    chips.push(...sec(tr("{0} {1} 級", skillName(sp), m.skills[sp]?.lv ?? 0), [5, 10, 20].map((n) => ({ label: tr("練 {0} 次", n), onTap: () => { tapLabel = tr("練{0}×{1}", skillName(sp), n); keep(`practice ${b} ${n}`)(); } }))));
  }
  popNote = inner.length || chips.length
    ? tr("氣 {0}/{1}　精 {2}/{3}　內力 {4}/{5}", Math.floor(m.qi.cur), m.qi.max, Math.floor(m.jing.cur), m.jing.max, Math.floor(m.neili), m.maxNeili)
    : Object.keys(m.skills).length ? tr("學會的武功要先激發才能練（武功 → 激發）。") : tr("你還沒學過武功。基本功可以向武館的王教頭學。");
  setChips([...sec(tr("內功"), inner), ...chips, back]);
}
/** 激發: one chip per basic that has something to enable (what it uses now), each opening its own choices (owner 2026-12-16:
 *  "學多左武功會好亂"). */
function enableChips(): void {
  const m = me().martial!;
  const chips: Chip[] = [];
  for (const b of basicSkills()) {
    if (!enableOptions(b).length) continue;
    const on = m.enabled[b];
    chips.push({ label: `${skillName(b)}：${on ? skillName(on) : tr("未激發")}…`, ...(on ? { cls: "primary" } : {}), onTap: () => enableBasicChips(b) });
  }
  setChips([...chips, subBack(martialChips)]);
}
function enableOptions(b: string): string[] {
  const m = me().martial!;
  return Object.entries(m.skills).filter(([id, s]) => s.lv > 0 && C.skills.get(id)?.basic?.includes(b) && !C.skills.get(id)?.art).map(([id]) => id);
}
/** The arts one basic may use; an art serving several basics can take them all in one tap. */
function enableBasicChips(b: string): void {
  const m = me().martial!;
  const chips: Chip[] = [];
  for (const id of enableOptions(b)) {
    chips.push({ label: `${m.enabled[b] === id ? "✓ " : ""}${skillName(id)}`, ways: C.skills.get(b)?.moves?.length && C.skills.get(id)?.moves?.length ? waysOf(C.skills.get(id)!.moves!) : undefined, ...(m.enabled[b] === id ? { cls: "primary" } : {}), onTap: () => { run(`enable ${b} ${id}`); enableBasicChips(b); } });
    const d = C.skills.get(id)!;
    if ((d.basic?.length ?? 0) > 1 && d.basic!.some((x) => m.enabled[x] !== id)) {
      chips.push({ label: tr("{0}全部激發（{1}）", skillName(id), d.basic!.map((x) => skillName(x)).join("、")), onTap: () => { run(`enable ${d.name}`); enableBasicChips(b); } });
    }
  }
  if (m.enabled[b]) chips.push({ label: tr("不用"), onTap: () => { run(`enable ${b} none`); enableBasicChips(b); } });
  setChips([...chips, subBack(enableChips)]);
}
function jialiChips(): void {
  const m = me().martial!;
  const top = Math.max(0, Math.floor(effLevel(m, "force") / 2));
  const steps = [...new Set([0, Math.floor(top / 4), Math.floor(top / 2), top])];
  setChips([...steps.map((n) => ({ label: `${m.jiali === n ? "✓ " : ""}${tr("加力 {0}", n)}`, onTap: () => { run(`jiali ${n}`); jialiChips(); } })), subBack(martialChips)]);
}
function wimpyChips(): void {
  const m = me().martial!;
  setChips([...[0, 20, 30, 50].map((n) => ({ label: `${(m.wimpy ?? 0) === n ? "✓ " : ""}${n ? tr("氣低於 {0}% 就逃", n) : tr("不逃")}`, onTap: () => { run(`wimpy ${n}`); wimpyChips(); } })), subBack(martialChips)]);
}

// ---------- 背包: every thing you carry, and what you can do with it, by taps ----------
function bagChips(): void {
  const p = me();
  const m = p.martial!;
  const items = Object.entries(p.inventory).filter(([id, n]) => n > 0 && !C.items.get(id)?.piece);
  popNote = items.length ? tr("錢：{0}　共 {1} 樣東西", formatMoney(m.money), items.length) : tr("錢：{0}　身上沒有別的東西。", formatMoney(m.money));
  const kinds: Record<string, Chip[]> = { gear: [], food: [], stuff: [], other: [] };
  for (const [id, n] of items) {
    const it = C.items.get(id);
    const mark = m.wield === id ? tr("（拿著）") : isWorn(m, id) ? tr("（穿著）") : "";
    const kind = it?.weapon || it?.armor !== undefined ? "gear" : it?.food || it?.liquid || it?.charm ? "food" : it?.places ? "stuff" : "other";
    kinds[kind].push({ label: `${it?.name ?? id}${n > 1 ? `×${n}` : ""}${mark}`, ...(mark ? { cls: "on" } : {}), ...(it ? { pin: pinOfItem(it) } : {}), onTap: () => itemChips(id) });
  }
  const all = C.items.filter((i) => !!i.story && !i.base);
  setChips([...sec(tr("兵器護甲"), [...(kinds.gear.length ? [{ label: tr("換裝・看自己的樣子…"), cls: "line", onTap: () => { menuTitle = tr("裝備"); gearChips(); } }] : []), ...kinds.gear, { label: tr("兵器譜　{0}/{1}", (m.keeps ?? []).length, all.length), cls: "line", onTap: () => armsBook() }, { label: tr("群英圖　{0}/{1}", seenOf(p).size, allPieces().length), cls: "line", onTap: () => gallery() }]), ...sec(tr("吃喝藥符"), kinds.food), ...sec(tr("材料"), kinds.stuff), ...sec(tr("雜物"), kinds.other), back]);
}
/** 兵器譜: the things with a story one has had, kind by kind, each with what is told of it. What is still to be found is only counted. */
function armsBook(kind?: string): void {
  const kept = new Set(me().martial?.keeps ?? []), all = C.items.filter((i) => !!i.story && !i.base);
  const kindOf = (i: ItemDef) => i.weapon?.kind ?? slotOf(i), kinds = [...new Set(all.map(kindOf))];
  const nameOf = (k: string) => { const s = C.skills.find((x) => !s0(x) && x.weapon === k); return s ? tr(s.name) : tr("穿戴・{0}", ({ body: tr("身"), head: tr("頭"), feet: tr("腳"), charm: tr("佩") } as Record<string, string>)[k] ?? k); };
  const s0 = (x: { basic?: unknown }) => !!x.basic;
  menuTitle = kind ? tr("兵器譜・{0}", nameOf(kind)) : tr("兵器譜");
  if (!kind) {
    popNote = tr("有故事的兵器和穿戴，得到過的都記在這裡。它們不在店裡，在故事裡。");
    setChips([...kinds.map((k) => { const of = all.filter((i) => kindOf(i) === k); return { label: tr("{0}　{1}/{2}", nameOf(k), of.filter((i) => kept.has(i.id)).length, of.length), cls: "line", onTap: () => armsBook(k) }; }), subBack(bagChips)]);
    return;
  }
  const of = all.filter((i) => kindOf(i) === kind), got = of.filter((i) => kept.has(i.id)), left = of.length - got.length;
  popNote = [...got.map((i) => `【${i.name}】${i.weapon ? tr("傷害 +{0}", i.weapon.damage) : tr("護甲 {0}", i.armor ?? 0)}\n${i.desc ?? ""}`), left ? tr("（還有 {0} 樣沒見過）", left) : ""].filter(Boolean).join("\n\n");
  setChips([subBack(() => armsBook())]);
}
/** 群英圖 (rules/gallery.ts): the picture one carries, the pieces, the riddles, and the making of a new one. */
const allPieces = (): string[] => [1, 2, 3, 4, 5].flatMap((k) => [...everyPiece("man", k), ...everyPiece("beast", k)]);
const pieceName = (id: string): string => (id.startsWith(markPre) ? tr(BEASTS.find((b) => markPre + b.id === id)?.name ?? "") : C.npcs.get(id.slice(facePre.length))?.name ?? id);
const paint = (a: { op: "make" | "grind" | "again"; id?: string; text?: string; how?: string; n?: number }): void => { act({ type: "picture", player: ME, ...a }); };
function gallery(told = false): void {
  const p = me(), m = p.martial!, seen = seenOf(p), pic = m.picture, held = (pre: string) => Object.keys(p.inventory).filter((id) => p.inventory[id] > 0 && id.startsWith(pre)).length;
  menuTitle = tr("群英圖");
  popNote = pic ? tr("帶在身上：{0}", pictureName(pic)) + "\n" + tr("{0}的印子，{1}", tr(BEASTS.find((b) => b.id === pic.beast)!.name), pic.who.map((w) => C.npcs.get(w)!.name).join(tr("、"))) + "\n" + picText(ofTheWay(pictureGives(pic, m.exp), m)) + "\n" + wayText(m)
    : tr("一道獸紋，加兩三個有牽連的人，合成一幅圖帶在身上，打起架來有用。小像和獸紋要碰運氣：打鬥、辦事、走夜路、重走舊事，都可能遇上。") + "\n" + wayText(m);
  const count = (k: "man" | "beast") => { const all = [1, 2, 3, 4, 5].flatMap((g) => everyPiece(k, g)); return [all.filter((x) => seen.has(x)).length, all.length] as const; };
  const people = count("man"), beasts = count("beast"), can = held(markPre) > 0 && held(facePre) > 1, luck = luckOf(p);
  const trades = [5, 4, 3, 2].flatMap((g) => (["man", "beast"] as const).filter((k) => spare(p, k, g).length >= 3)).length;
  if (told) popNote = ""; // (what came of it was just said)
  else if (luck) popNote += "\n" + tr("運氣：小像和獸紋多 {0}%", luck);
  setChips([{ label: can ? tr("合一幅圖…") : tr("合一幅圖・還不夠（要一道獸紋、兩個人）"), cls: can ? "primary line" : "back line", onTap: () => (can ? makeBeast() : gallery()) },
    { label: tr("人物　{0}/{1}", people[0], people[1]), cls: "line", onTap: () => pieces("man") }, { label: tr("神獸　{0}/{1}", beasts[0], beasts[1]), cls: "line", onTap: () => pieces("beast") },
    { label: tr("圖譜　{0}/{1}", (m.lore ?? []).filter((x) => x.startsWith("pic/")).length, PICTURES.length), cls: "line", onTap: () => riddles() },
    ...(trades ? [{ label: tr("三張換一張…"), cls: "line", onTap: () => grindChips() }] : []), subBack(bagChips)]);
}
/** The pieces of one kind, rarest first: those in the bag can be tapped, those had once are pale, the rest are counted. */
function pieces(kind: "man" | "beast"): void {
  const p = me(), seen = seenOf(p);
  menuTitle = kind === "man" ? tr("群英圖・人物") : tr("群英圖・神獸"); popNote = kind === "man" ? tr("淺色的見過，現在不在手上。按名字，看他和誰有牽連。") : tr("每種獸都有牠喜歡的關係。牠喜歡的，畫上去更有力。");
  setChips([...[1, 2, 3, 4, 5].flatMap((g) => { const all = everyPiece(kind, g), got = all.filter((x) => seen.has(x));
    return got.length ? sec(tr("{0}　{1}/{2}", gradeName(g), got.length, all.length), got.map((id) => ({ label: pieceName(id) + ((p.inventory[id] ?? 0) > 1 ? `×${p.inventory[id]}` : ""), cls: p.inventory[id] > 0 ? "" : "back", onTap: () => onePiece(id) }))) : []; }), subBack(() => gallery())]);
}
function onePiece(id: string): void {
  const p = me(), m = p.martial!, seen = seenOf(p), it = C.items.get(id)!, b = BEASTS.find((x) => markPre + x.id === id), up = () => pieces(b ? "beast" : "man");
  menuTitle = it.name;
  if (b) popNote = tr("{0}・手上 {1} 張", gradeName(b.grade), p.inventory[id] ?? 0) + "\n" + tr(b.line) + ((m.lore ?? []).includes("like/" + b.id) ? "\n" + tr("牠喜歡：{0}", likesText(b)) : "");
  else {
    const who = id.slice(facePre.length), all = allOf(who).filter((x) => C.items.has(facePre + x.who.id)), met = all.filter((x) => seen.has(facePre + x.who.id)), old = talesOf(p, who).slice(0, 4);
    popNote = tr("{0}・手上 {1} 張", gradeName(it.piece!), p.inventory[id] ?? 0)
      + "\n" + (met.length ? tr("和他有牽連的：{0}", met.map((x) => tr("{0}（{1}）", x.who.name, asWord(x.as))).join(tr("、"))) + (all.length > met.length ? tr("，還有 {0} 個沒見過", all.length - met.length) : "") : all.length ? tr("和他有牽連的有 {0} 個，都還沒見過。", all.length) : tr("看不出他和誰有牽連。"))
      + (old.length ? "\n" + tr("重走這些舊事，可能再遇見他：{0}", old.map((q) => tr("「{0}」（找{1}）", q.name, C.npcs.get(q.giver)!.name)).join(tr("、"))) : "");
  }
  // what it is for, and what is still wanting (owner 2026-12-28: 「小像是手上有的？怎樣用？」)
  const marks = BEASTS.filter((x) => p.inventory[markPre + x.id] > 0).length, mine = p.inventory[id] > 0, near = b ? 0 : friendsInHand(p, [id.slice(facePre.length)]).length;
  const wants = b ? (Object.keys(p.inventory).filter((x) => x.startsWith(facePre) && p.inventory[x] > 0).length < 2 ? tr("還差兩個人的小像。") : "") : [!marks ? tr("一道獸紋") : "", !near ? tr("一個和他有牽連的人的小像") : ""].filter(Boolean).join(tr("、"));
  if (mine) popNote += "\n" + tr("用法：一道獸紋，加兩三個有牽連的人，合成一幅圖帶在身上，打架時就有好處。") + (wants ? (b ? wants : tr("還差{0}。", wants)) : "");
  setChips([...(mine && !wants ? [{ label: tr("拿來合一幅圖…"), cls: "primary line", onTap: () => (b ? makePeople(b.id, []) : makeBeast([id.slice(facePre.length)])) }] : []), ...(mine ? [{ label: tr("給人、丟掉…"), onTap: () => itemChips(id) }] : []), subBack(up)]);
}
/** Those in hand who have something to do with one of these. */
function friendsInHand(p: Player, who: string[]): string[] {
  return [...new Set(who.flatMap((w) => allOf(w).map((x) => x.who.id)))].filter((w) => !who.includes(w) && p.inventory[facePre + w] > 0);
}
function makeBeast(who: string[] = []): void {
  const p = me(), held = BEASTS.filter((b) => p.inventory[markPre + b.id] > 0);
  menuTitle = tr("合一幅圖"); popNote = tr("先揀一道獸紋。");
  setChips([...held.map((b) => ({ label: tr("{0}（{1}）", tr(b.name), gradeName(b.grade)), onTap: () => makePeople(b.id, who) })), subBack(() => gallery())]);
}
function makePeople(beast: string, who: string[]): void {
  const p = me(), b = BEASTS.find((x) => x.id === beast)!, m = p.martial!, ties = tiesText(who);
  menuTitle = tr("合一幅圖・{0}", tr(b.name));
  popNote = tr(b.line) + ((m.lore ?? []).includes("like/" + beast) ? tr("（牠喜歡：{0}）", likesText(b)) : "") + "\n" + (who.length ? tr("圖上：{0}", who.map((w) => C.npcs.get(w)!.name).join(tr("、"))) + (who.length > 1 ? "\n" + (ties || tr("他們互不相識。")) : "") : tr("再揀兩個或三個人，要彼此有牽連的。"));
  const on = who.map((w) => ({ label: tr("{0} ✕", C.npcs.get(w)!.name), cls: "on", onTap: () => makePeople(beast, who.filter((x) => x !== w)) }));
  const make: Chip[] = who.length > 1 ? [{ label: m.picture ? tr("合成（身上那幅就沒了）") : tr("合成這幅圖"), cls: "primary line", onTap: () => { paint({ op: "make", id: beast, text: who.join(",") }); const now = me(); if ([markPre + beast, ...who.map((w) => facePre + w)].every((x) => now.inventory[x] > 0)) makePeople(beast, who); else gallery(true); ranAt = menuSeq; } }] : [];
  const kin = who.length > 2 ? [] : friendsInHand(p, who), rest = who.length > 2 ? [] : [1, 2, 3, 4, 5].flatMap((g) => sec(gradeName(g), everyPiece("man", g).filter((id) => p.inventory[id] > 0 && !who.includes(id.slice(facePre.length)) && !kin.includes(id.slice(facePre.length))).map((id) => ({ label: pieceName(id), onTap: () => makePeople(beast, [...who, id.slice(facePre.length)]) }))));
  setChips([...make, ...on, ...sec(tr("和他有牽連的"), kin.map((w) => ({ label: pieceName(facePre + w), onTap: () => makePeople(beast, [...who, w]) }))), ...rest, subBack(() => makeBeast(who))]);
}
/** The known pictures: what is found by name, the rest as riddles, one for the people and one for the beast. Book by book, or it is too much to read at once. */
function riddles(book?: string): void {
  const m = me().martial!, got = new Set((m.lore ?? []).filter((x) => x.startsWith("pic/")).map((x) => x.slice(4))), dark = PICTURES.filter((d) => !d.hint && !got.has(d.id)).length;
  menuTitle = book ? tr(book) : tr("群英圖・圖譜");
  const known = (d: (typeof PICTURES)[number]) => tr("《{0}》", tr(d.id)) + "\n" + tr("{0}的印子，{1}", tr(BEASTS.find((b) => b.id === d.beast)!.name), d.who.map((w) => C.npcs.get(w)!.name).join(tr("、"))) + "\n" + picText(ofTheWay(pictureGives(d, m.exp), me().martial!));
  if (book) {
    popNote = PICTURES.filter((d) => d.book === book).map((d) => got.has(d.id) ? known(d) : tr("〔{0} 個人〕", d.who.length) + tr(d.hint!) + "\n" + tr("獸：{0}", tr(d.sign!))).join("\n\n");
    setChips([subBack(() => riddles())]); return;
  }
  popNote = [tr("有些圖有名字，力量比別的大得多。人和獸都要對。"), ...PICTURES.filter((d) => !d.hint && got.has(d.id)).map(known), ...(dark ? [tr("還有 {0} 幅，沒有人說起過。", dark)] : [])].join("\n\n");
  const books = [...new Set(PICTURES.flatMap((d) => d.book ? [d.book] : []))];
  setChips([...books.map((b) => { const of = PICTURES.filter((d) => d.book === b); return { label: tr("{0}　{1}/{2}", tr(b), of.filter((d) => got.has(d.id)).length, of.length), cls: "line", onTap: () => riddles(b) }; }), subBack(() => gallery())]);
}
function grindChips(): void {
  const p = me();
  menuTitle = tr("三張換一張"); popNote = tr("同一品的三張，換高一品的一張，換到誰看運氣。先用重複得最多的。");
  setChips([...[5, 4, 3, 2].flatMap((g) => (["man", "beast"] as const).flatMap((k): Chip[] => { const all = spare(p, k, g); return all.length < 3 ? [] : [{ label: (k === "man" ? tr("三張{0}小像，換一張{1}", gradeName(g), gradeName(g - 1)) : tr("三道{0}獸紋，換一道{1}", gradeName(g), gradeName(g - 1))) + tr("（手上 {0}）", all.length), cls: "line", onTap: () => { paint({ op: "grind", n: g, how: k }); grindChips(); ranAt = menuSeq; } }]; })), subBack(() => gallery())]);
}
/** 重走舊事: the tales this one once gave, told over again for the people in them. */
function againChips(n: NpcDef): void {
  menuTitle = tr("{0}・舊事", n.name); popNote = tr("做完的故事，每天可以再走一遍。不再有經驗和賞錢，只得故事裡的人的小像；走到沒見過的結局，得到的更多更好。");
  setChips([...oldTales(game, me(), n.id).map((x) => ({ label: tr("{0}　結局 {1}/{2}", x.q.name, x.seen, x.all) + (x.ready ? "" : tr("（明天再來）")), cls: x.ready ? "primary line" : "back line", onTap: () => { paint({ op: "again", id: x.q.id }); showMain(); } })), subBack(() => npcChips(n))]);
}
function itemChips(id: string): void {
  const p = me();
  const m = p.martial!;
  const it = C.items.get(id);
  const n = p.inventory[id] ?? 0;
  if (!it || n <= 0) { if (it?.piece) onePiece(id); else bagChips(); return; }
  const name = it.name;
  const keep = (line: string) => () => { tapLabel += tr(name); run(line); itemChips(id); };
  const chips: Chip[] = [];
  if (it.bedroll) chips.push({ label: tr("鋪開來睡"), cls: "primary", onTap: () => { const ok = !noCamp(game, p); run("sleep"); if (ok) showMain(); else itemChips(id); } });
  if (it.campfire) chips.push({ label: tr("點起來"), cls: "primary", onTap: keep("campfire") });
  if (it.food) chips.push({ label: it.food.heal ? tr("敷") : tr("吃"), cls: "primary", onTap: keep(`eat ${name}`) });
  if (it.oil) chips.push({ label: tr("抹在兵器上"), cls: "primary", onTap: keep(`use ${name}`) });
  if (it.charm) chips.push({ label: tr("用"), cls: "primary", onTap: keep(`use ${name}`) });
  if (it.spirit && me().martial?.cultivator) chips.push({ label: tr("吸收"), cls: "primary", onTap: keep(`use ${name}`) });
  if (it.liquid) {
    if (p.liquids?.[id]?.sips) chips.push({ label: tr("喝"), cls: "primary", onTap: keep(`eat ${name}`) });
    chips.push({ label: tr("裝水／裝酒"), onTap: keep(`fill ${name}`) });
  }
  if (it.weapon) chips.push(m.wield === id ? { label: tr("收起"), onTap: keep("unwield") } : { label: tr("拿在手上"), cls: "primary", onTap: keep(`wield ${name}`) });
  if (it.armor !== undefined) chips.push(isWorn(m, id) ? { label: tr("脫下"), onTap: keep(`remove ${name}`) } : { label: tr("穿上"), cls: "primary", onTap: keep(`wear ${name}`) });
  const temper = it.weapon || it.armor !== undefined ? temperChip(id, () => itemChips(id)) : undefined;
  if (temper) chips.push(temper);
  if (it.book) chips.push({ label: tr("讀×5"), cls: "primary", onTap: keep(`study ${name} 5`) });
  if (it.places) chips.push({ label: tr("放在地上…"), onTap: () => setChips([...dirChips("place", `${name} `), subBack(() => itemChips(id))]) });
  if (it.container) {
    for (const [x, k] of Object.entries(p.bags?.[id] ?? {})) chips.push({ label: tr("拿出{0}", C.items.get(x)?.name ?? x), onTap: keep(`get ${C.items.get(x)?.name ?? x} ${k} from ${name}`) });
  } else {
    for (const bag of Object.keys(p.inventory).filter((b) => p.inventory[b] > 0 && C.items.get(b)?.container)) chips.push({ label: tr("放進{0}", C.items.get(bag)!.name), onTap: keep(`put ${name} in ${C.items.get(bag)!.name}`) });
  }
  const use = chips.splice(0); popNote = tr(PINS[pinOfItem(it)]!) + (it.desc ? `　${tr(it.desc)}` : "");
  // give to someone here
  const here = [...game.players.values()].filter((o) => o.id !== ME && o.character && !o.gone && o.x === p.x && o.y === p.y).map((o) => o.character!.name)
    .concat(game.npcsAt(p.x, p.y).filter((x) => !x.def.beast).map((x) => x.def.name));
  if (here.length) chips.push({ label: tr("給…"), onTap: () => setChips([...here.map((who) => ({ label: tr("給{0}", who), onTap: () => { run(`give ${name} to ${who}`); itemChips(id); } })), subBack(() => itemChips(id))]) });
  const buyer = it.wild ? undefined : game.npcsAt(p.x, p.y).find((x) => x.def.buys), taker = it.wild ? game.npcsAt(p.x, p.y).filter((x) => takesStuff(x.def, id)).sort((a, b) => +!!marketOf(b.def.id) - +!!marketOf(a.def.id))[0] : undefined;
  if (taker) chips.push({ label: tr("賣給{0}…", taker.def.name), onTap: () => stuffCount(taker.def, id, false, () => itemChips(id)) });
  if (buyer && it.price) chips.push({ label: tr("賣給{0}", buyer.def.name), onTap: keep(`sell ${name} ${n}`) });
  const away = chips.splice(0);
  away.push({ label: tr("放下"), onTap: keep(`drop ${name}`) });
  chips.push(p.keep?.includes(id) ? { label: tr("不再保留"), onTap: keep(`unkeep ${name}`) } : { label: tr("保留"), onTap: keep(`keep ${name}`) });
  chips.push({ label: tr("鑑定"), onTap: () => identify(id) });
  if (it.weapon || it.armor !== undefined) lookNext = m.wield === id || isWorn(m, id) ? [{ gear: lookOf(), label: "", ways: drillOf() }] : [{ gear: lookOf(), label: tr("現在"), ways: drillOf() }, { gear: lookOf(it), label: tr("換上"), ways: drillOf(it) }];
  setChips([...sec(tr("用"), use), ...sec(tr("交出去"), away), ...sec(tr("其他"), chips), subBack(it.piece ? () => onePiece(id) : bagChips)]);
}

/** A hint about masters, no more: who takes disciples and what they want is for the player to find out. */
function mastersNote(): void {
  out(tr("基本功可以向武館的王教頭學；進階武功要拜師。鎮上和附近都有高人，各有各的脾氣，收不收你要自己去問。（不知道找誰的話，問問王教頭）"), "sys");
}
/** Is this one what an errand in hand asks you to fight, with some still to go? */
function isPrey(n: NpcDef): boolean {
  return actives(me().martial!.quests).some((x) => { const g = C.quests.get(x.id)?.goal; return !!g && "kill" in g && (g.kill.npc === n.id || g.kill.npc === n.countsAs) && x.progress < g.kill.count; });
}
/** What one player can do with another standing here. */
function playerChips(id: string): void {
  const p = me(), o = game.players.get(id);
  if (!o?.character || o.gone || o.x !== p.x || o.y !== p.y) { showMain(); return; }
  const n = o.character.name, keep = (f: () => void) => () => { f(); if (tapping) ranAt = menuSeq; playerChips(id); };
  menuTitle = n;
  if (o.stand) {
    // offline, and living among the people (rules/kin.ts)
    popNote = tr("{0}離線了，角色留在這裡過日子。可以說話、比試、送東西，他回來會知道。", n);
    setChips([...sec(tr("問話"), [cmd(tr("問候"), `ask ${n} about ${tr("近來可好")}`), { label: tr("⌨ 聊別的"), cls: "kb", onTap: () => startTalk(n) }]),
      ...sec(tr("其他"), [{ label: tr("看"), onTap: keep(() => { look(n); }) }, { label: tr("估量"), onTap: keep(() => run(`estimate ${n}`)) }, cmd(tr("比試"), `fight ${n}`, "fight"), { label: tr("給東西…"), onTap: () => goodsChips(id, false) }]), back]);
    return;
  }
  const same = !!p.team && p.team === o.team;
  const go: Chip[] = [], give: Chip[] = [];
  if (o.teamAsk === ME) go.push({ label: tr("答應組隊"), cls: "primary", onTap: keep(() => run(`team with ${n}`)) });
  else if (!same) go.push({ label: p.teamAsk === id ? tr("等他答應…") : tr("邀他組隊"), cls: p.teamAsk === id ? "back" : "", onTap: keep(() => run(`team with ${n}`)) });
  if (same) go.push({ label: tr("離開隊伍"), onTap: keep(() => run("team leave")) });
  go.push(p.follow === id ? { label: tr("不跟了"), onTap: keep(() => act({ type: "follow", player: ME })) } : { label: tr("跟著他走"), onTap: keep(() => run(`follow ${n}`)) });
  go.push({ label: tr("保護他"), onTap: keep(() => run(`guard ${n}`)) });
  const f = o.offer?.to === ME ? o.offer : undefined;
  if (f) give.push({ label: tr("買{0}×{1}・{2}", C.items.get(f.item)?.name ?? f.item, f.count, formatMoney(f.price)), cls: "primary wide", onTap: keep(() => act({ type: "deal", player: ME, target: n, item: f.item, count: f.count, price: f.price })) });
  give.push({ label: tr("給東西…"), onTap: () => goodsChips(id, false) }, { label: tr("賣東西給他…"), onTap: () => goodsChips(id, true) }, { label: tr("給錢…"), onTap: () => {
    const m = me().martial!; popNote = tr("你身上有 {0}。", formatMoney(m.money));
    setChips([...[10, 100, 1000, 10000, 100000].filter((x) => x <= m.money).map((x) => ({ label: formatMoney(x), onTap: keep(() => act({ type: "give", player: ME, target: n, item: "money", count: x })) })), subBack(() => playerChips(id))]);
  } });
  if (p.offer?.to === id) give.push({ label: tr("收回開價"), onTap: keep(() => act({ type: "offer", player: ME })) });
  setChips([...sec(tr("一起走"), go), ...sec(tr("交易"), give),
    ...sec(tr("其他"), [{ label: tr("看"), onTap: keep(() => { look(n); }) }, { label: tr("估量"), onTap: keep(() => run(`estimate ${n}`)) }, { label: tr("拱手"), onTap: keep(() => run(`bow ${n}`)) }, cmd(tr("比試"), `fight ${n}`)]), back]);
}
/** 經商 (rules/trade.ts; owner 2026-12-28: 「加入經商，可以講價」): what one is in the trade, and what this dealer thinks of one's looks. */
function traderText(n: NpcDef): string {
  const p = me(), m = p.martial!, sq = Math.round(squeeze(m)), rate = rateWith(game, m, n.id);
  return tr("行當：{0}（{1} 級）　挑著 {2}/{3} 擔　身上{4}", traderName(m), tradeLevel(m), loadsOf(p), loadsMax(m), formatMoney(m.money)) + (sq > 0 ? "\n" + tr("他看你一身功夫，每筆壓你 {0}%。", sq) : isPlain(m) ? "\n" + tr("你看起來就是個老實做買賣的，他不防你。") : "")
    + (rate > 0 ? "\n" + tr("今天談好了：給你好 {0}%。", rate) : rate < 0 ? "\n" + tr("今天談壞了：差 {0}%。", -rate) : talkedWith(game, m, n.id) ? "\n" + tr("今天談過了，照老價錢。") : "");
}
function tradePage(n: NpcDef): void {
  const p = me(), m = p.martial!, back0 = subBack(() => npcChips(n)); menuTitle = tr("行商・{0}", n.name); popNote = traderText(n) + "\n" + stuffNews(game, regionAt(game, n.id)) + tr("。"); const up = () => tradePage(n);
  const one = (g0: Good, buying: boolean): Chip => { const have = p.inventory[g0.id] ?? 0, each = goodSum(game, m, n.id, g0, 1, buying), cost = m.trade?.cost[g0.id], low = buying && tradeLevel(m) < g0.level;
    return { label: `${goodName(g0.id)}${have ? `×${have}` : ""}　${formatMoney(each)}` + (low ? tr("（要 {0} 級）", g0.level) : !buying && cost ? (each >= cost ? tr("（一擔賺{0}）", formatMoney(each - cost)) : tr("（一擔虧{0}）", formatMoney(cost - each))) : ""), cls: low ? "back line" : "line", onTap: () => loadsPage(n, g0, buying) }; };
  const mine = GOODS.filter((x) => (p.inventory[x.id] ?? 0) > 0 && x.from !== n.id);
  setChips([...sec(tr("進貨（這裡出的）"), sellsGoods(n.id).map((x) => one(x, true))), ...sec(tr("出貨（你挑著的）"), mine.map((x) => one(x, false))), ...sec(tr("進材料（這一帶有的）"), stuffFor(game, n.id).map((id) => stuffLine(n, id, true, up))), ...sec(tr("出材料"), stuffHeld(n).map((id) => stuffLine(n, id, false, up))), ...sec(tr("其他"), [...(talkedWith(game, m, n.id) ? [] : [{ label: tr("講價…"), onTap: () => hagglePage(n) }]), { label: tr("行情簿…"), onTap: () => pricesPage(n) }]), back0]);
}
const kindWords = (n: NpcDef): string => { const k = kindsOf(n); return k.length === 3 ? tr("各種材料") : k.map((x) => ({ herb: tr("藥材"), food: tr("山海吃食"), craft: tr("工料") })[x]).join(tr("、")); };
/** One wild thing at a shop, with today's price (rules/stuff.ts). */
function stuffLine(n: NpcDef, id: string, buying: boolean, from: () => void): Chip {
  const m = me().martial!, have = me().inventory[id] ?? 0, each = stuffSum(game, m, n, id, 1, buying), cost = m.trade?.cost[id], it = C.items.get(id)!, low = buying && isRare(id) && tradeLevel(m) < RARE_LEVEL;
  return { label: `${tr(it.name)}${have ? `×${have}` : ""}　${formatMoney(each)}` + (low ? tr("（要 {0} 級）", RARE_LEVEL) : !buying && cost ? (each >= cost ? tr("（一件賺{0}）", formatMoney(Math.round(each - cost))) : tr("（一件虧{0}）", formatMoney(Math.round(cost - each)))) : ""), pin: pinOfItem(it), cls: low ? "back line" : "line", onTap: () => stuffCount(n, id, buying, from) };
}
const stuffHeld = (n: NpcDef): string[] => WILD_ITEMS.map((x) => x.id).filter((id) => (me().inventory[id] ?? 0) > 0 && takesStuff(n, id));
/** What a shop that is no dealer's takes. */
function stuffPage(n: NpcDef): void {
  const up = () => stuffPage(n), held = stuffHeld(n); if (!held.length) { npcChips(n); return; }
  menuTitle = tr("賣材料・{0}", n.name); popNote = stuffNews(game, regionAt(game, n.id)) + tr("。\n賣得越多越便宜，過幾天才回來。行商的人出價比店鋪高。");
  setChips([...held.map((id) => stuffLine(n, id, false, up)), subBack(() => npcChips(n))]);
}
/** How many. */
function stuffCount(n: NpcDef, id: string, buying: boolean, from: () => void): void {
  const p = me(), m = p.martial!, have = p.inventory[id] ?? 0, it = C.items.get(id)!, low = buying && isRare(id) && tradeLevel(m) < RARE_LEVEL; menuTitle = tr(it.name);
  let most = Math.min(200, have); if (buying) { most = 0; while (most < 60 && !low && stuffSum(game, m, n, id, most + 1, true) <= m.money) most++; }
  popNote = tr(it.desc ?? "") + "\n" + stuffNews(game, regionAt(game, n.id)) + tr("。") + "\n" + (low ? tr("行當要 {0} 級，他才肯讓你進。", RARE_LEVEL) : buying ? (most ? tr("進得越多，價錢越往上走。") : tr("錢不夠。")) : tr("賣得越多，價錢越往下走。"));
  setChips([...[...new Set([1, 5, 10, 20, most].filter((k) => k > 0 && k <= most))].map((k) => ({ label: tr("{0} 件　{1}", !buying && k === most && k > 1 ? tr("全部 {0}", k) : k, formatMoney(stuffSum(game, m, n, id, k, buying))), cls: k === most ? "primary line" : "line", onTap: () => { act({ type: "trade", player: ME, target: n.name, item: id, count: k, op: buying ? "buy" : "sell" }); if ((me().inventory[id] ?? 0) > 0 || buying) from(); else if (marketOf(n.id)) tradePage(n); else stuffPage(n); ranAt = menuSeq; } })), subBack(from)]);
}
function loadsPage(n: NpcDef, g0: Good, buying: boolean): void {
  const p = me(), m = p.martial!, have = p.inventory[g0.id] ?? 0, up = subBack(() => tradePage(n)); menuTitle = goodName(g0.id);
  let most = have; if (buying) { most = 0; const room = loadsMax(m) - loadsOf(p); while (most < room && goodSum(game, m, n.id, g0, most + 1, true) <= m.money) most++; }
  popNote = tr(g0.desc) + "\n" + (buying && tradeLevel(m) < g0.level ? tr("行當要 {0} 級，他才肯讓你進。", g0.level) : buying ? (most ? tr("進得越多，價錢越往上走。") : tr("錢不夠，或者挑不動了。")) : tr("出得越多，價錢越往下走，隔天才回來。")) ;
  const counts = buying && tradeLevel(m) < g0.level ? [] : [...new Set([1, 5, 10, 20, most].filter((k) => k > 0 && k <= most))];
  setChips([...counts.map((k) => ({ label: tr("{0} 擔　{1}", k === most && k > 1 ? tr("全部 {0}", k) : k, formatMoney(goodSum(game, m, n.id, g0, k, buying))), cls: k === most ? "primary line" : "line", onTap: () => { act({ type: "trade", player: ME, target: n.name, item: g0.id, count: k, op: buying ? "buy" : "sell" }); tradePage(n); ranAt = menuSeq; } })), up]);
}
/** Prices today in the towns one has dealt in, the best first for each thing. */
function pricesPage(n: NpcDef): void {
  const p = me(), m = p.martial!, seen = MARKETS.filter((x) => m.trade?.seen.includes(x.npc)); menuTitle = tr("行情簿");
  const rows = GOODS.map((x) => { const at = seen.map((k) => ({ k, v: Math.round(goodPrice(game, k.npc, x)) })).sort((a, b) => b.v - a.v), src = MARKETS.find((k) => k.npc === x.from)!, known = seen.includes(src); return { x, known, src, at: at.filter((a) => a.k.npc !== x.from).slice(0, 3) }; }).filter((x) => x.known || (p.inventory[x.x.id] ?? 0) > 0);
  popNote = tr("只記得你做過買賣的地方（{0}/{1}）。數目是今天的公道價，壓不壓你另說。", seen.length, MARKETS.length) + rows.map((x) => "\n" + tr("・{0}（{1}出，{2}）：", goodName(x.x.id), tr(x.src.town), x.known ? formatMoney(Math.round(goodPrice(game, x.src.npc, x.x))) : tr("不知道多少")) + (x.at.length ? x.at.map((a) => `${tr(a.k.town)} ${formatMoney(a.v)}`).join(tr("、")) : tr("還不知道哪裡要")).toString()).join("")
    + "\n\n" + tr("材料：") + [...new Set(seen.map((k) => regionAt(game, k.npc)))].map((r) => "\n・" + stuffNews(game, r)).join("")
    + stuffHeld(n).map((id) => { const at = seen.map((k) => ({ k, v: Math.round(stuffPrice(game, regionAt(game, k.npc), id)) })).sort((a, b) => b.v - a.v).slice(0, 3); return "\n" + tr("・{0}：{1}", goodName(id), at.map((a) => `${tr(a.k.town)} ${formatMoney(a.v)}`).join(tr("、"))); }).join("")
    + "\n\n" + tr("沒去過的：{0}", MARKETS.filter((x) => !seen.includes(x)).map((x) => { const s = game.npcs.get(x.npc); return tr(x.town) + (s ? tr("（{0}）", coordText(s.x, s.y)) : ""); }).join(tr("、")) || tr("都去過了"));
  setChips([subBack(() => tradePage(n))]);
}
/** Talking it over: how far he has come, and how much patience is left him. */
function hagglePage(n: NpcDef): void {
  const m = me().martial!; let k = m.trade?.talk, begun = false; const step = (op: "start" | Haggle) => (): void => { act({ type: "haggle", player: ME, target: n.name, op }); const now = me().martial!.trade?.talk; if (now?.npc === n.id) hagglePage(n); else if (marketOf(n.id)) tradePage(n); else npcChips(n); ranAt = menuSeq; };
  if (k?.npc !== n.id) { if (talkedWith(game, m, n.id)) { menuTitle = tr("講價・{0}", n.name); popNote = traderText(n); setChips([subBack(() => npcChips(n))]); return; } act({ type: "haggle", player: ME, target: n.name, op: "start" }); k = me().martial!.trade?.talk; begun = true; }
  menuTitle = tr("講價・{0}", n.name); if (k?.npc !== n.id) { popNote = ""; setChips([subBack(() => npcChips(n))]); ranAt = menuSeq; return; }
  popNote = tr("談到現在：好 {0}%（他最多讓到 {1}%）　他的耐性：{2}", Math.round(k.rate), rateCap(m), "●".repeat(Math.max(0, k.temper)) + "○".repeat(Math.max(0, 3 - k.temper))) + (k.rate || k.temper < 3 ? "" : "\n" + tr("慢慢磨，穩，讓得少。攔腰砍，讓得多，容易惹惱他。轉身就走，賭他喊你回來。") + (m.wield ? tr("亮兵器，他會怕，也會記恨。") : ""));
  setChips([{ label: tr("慢慢磨"), onTap: step("soft") }, { label: tr("攔腰砍"), onTap: step("hard") }, { label: tr("轉身就走"), onTap: step("walk") },
    ...(m.wield ? [{ label: tr("亮兵器"), cls: "fight", onTap: step("show") }] : []), { label: k.rate >= 1 ? tr("成交") : tr("不談了，照老價錢"), cls: k.rate >= 1 ? "primary line" : "back line", onTap: step("take") }]);
  if (begun) ranAt = menuSeq;
}
/** What one carries, to give to or sell to another player; to sell, then how much for. */
function goodsChips(id: string, sell: boolean): void {
  const p = me(), n = game.players.get(id)?.character?.name;
  if (!n) { showMain(); return; }
  const items = Object.keys(p.inventory).filter((x) => p.inventory[x] > 0 && !p.keep?.includes(x) && p.martial?.wield !== x && !isWorn(p.martial, x));
  popNote = items.length ? (sell ? tr("賣什麼給{0}？", n) : tr("給{0}什麼？", n)) : tr("你沒有可以拿出來的東西。");
  setChips([...items.map((x) => { const name = C.items.get(x)?.name ?? x, have = p.inventory[x];
    return { label: `${name}×${have}`, onTap: () => {
      const counts = [...new Set([1, 5, have].filter((k) => k <= have))];
      const price = (k: number) => {
        const base = Math.max(1, C.items.get(x)?.price ?? 0) * k;
        popNote = tr("{0}×{1}，開價多少？（店裡賣 {2}）", name, k, formatMoney(base));
        setChips([...[0.5, 0.8, 1, 1.5, 2, 5].map((r) => Math.max(1, Math.round(base * r))).filter((v, i, a) => a.indexOf(v) === i).map((v) => ({ label: formatMoney(v), onTap: () => { act({ type: "offer", player: ME, target: n, item: x, count: k, price: v }); playerChips(id); } })), subBack(() => goodsChips(id, true))]);
      };
      const done = (k: number) => sell ? price(k) : (act({ type: "give", player: ME, target: n, item: x, count: k }), playerChips(id));
      if (counts.length === 1) { done(counts[0]); return; }
      popNote = tr("{0}，幾件？", name);
      setChips([...counts.map((k) => ({ label: k === have ? tr("全部（{0}）", k) : String(k), onTap: () => done(k) })), subBack(() => goodsChips(id, sell))]);
    } }; }), subBack(() => playerChips(id))]);
}
/** Before one bows: what he teaches, what he wants, and how many teachers one has; after it, how far one is with him. */
function schoolPage(n: NpcDef): void {
  const p = me(), m = p.martial!, mine = isPupil(m, n.id), no = mine ? undefined : refusal(game, p, n), own = new Set(mainArts(n)), trial = mine || tried(m, n) ? undefined : C.quests.get(trialOf(n) ?? ""), held = !!trial && actives(m.quests).some((x) => x.id === trial.id), here = folkHere(p).some((x) => x.id === n.id);
  menuTitle = mine ? tr("師父・{0}", n.name) : tr("拜師・{0}", n.name);
  const arts = Object.entries(n.skills ?? {}).filter(([id]) => C.skills.has(id)).sort((a, b) => Number(own.has(b[0])) - Number(own.has(a[0])) || b[1] - a[1]);
  const line = ([id, lv]: [string, number]): string => "\n" + tr("・{0}：最高教到 {1} 級，你 {2} 級", skillName(id), lv, m.skills[id]?.lv ?? 0) + (mine && own.has(id) && !m.grads?.includes(n.id) ? tr("（{0} 級出師）", doneAt(n, id)) : "");
  popNote = (no ? no + "\n\n" : "") + tr("【{0}】", familyOf(n)) + "\n" + tr("他教得：") + arts.map(line).join("") + "\n" + (mine ? (m.grads?.includes(n.id) ? tr("你已經出師，隨時可以回來再學，不佔名額。") : tr("學到上面的級數就出師，讓出名額。"))
    : tr("你現在有 {0} 位師父，最多 {1} 位；段位每升一級多一位，出師的不算。", placesTaken(m), placesFor(m)));
  setChips([...(mine ? (m.grads?.includes(n.id) ? [] : [{ label: bidding === n.id ? tr("真的辭別（潛能少一成）") : tr("辭別師父"), cls: "fight", onTap: () => { if (bidding !== n.id) { bidding = n.id; schoolPage(n); return; } bidding = ""; run(`farewell ${n.name}`); showMain(); } }])
    : no ? (trial && here ? [{ label: held ? tr("試煉「{0}」…", trial.name) : tr("接受試煉「{0}」", trial.name), cls: "primary", onTap: () => { if (held) { menuTitle = tr("任務"); questChips(); } else run(`ask ${n.name} about ${topicOf(trial)}`); } }] : []) : [{ label: tr("磕頭拜師"), cls: "primary", onTap: () => { run(`apprentice ${n.name}`); showMain(); } }]), subBack(() => (folkHere(p).some((x) => x.id === n.id) ? npcChips(n) : teachersPage()))]);
}
let bidding = "";
/** 師父: all who have taught one, and where they are. */
function teachersPage(): void {
  const p = me(), m = p.martial!, l = teachersOf(m).map((id) => C.npcs.get(id)!); menuTitle = tr("師父");
  popNote = tr("現在跟著 {0} 位，最多 {1} 位；段位每升一級多一位，出師的不算。", placesTaken(m), placesFor(m)) + (l.length ? "" : "\n" + tr("會打的、有手藝的，差不多都收徒弟。走到他面前，按「拜師…」，先看看他教什麼、要什麼。想學某一門，到「哪裡學…」找人。"))
    + l.map((n) => { const s = game.npcs.get(n.id); return "\n" + tr("・{0}{1}{2}", n.name, n.master ? tr("（{0}）", familyOf(n)) : "", m.grads?.includes(n.id) ? tr("（已出師）") : "") + (s ? tr("：{0}", placeWord(s)) : ""); }).join("");
  setChips([...l.map((n): Chip => ({ label: n.name, onTap: () => schoolPage(n) })), subBack(martialChips)]);
}
let dared = "";
function npcChips(n: NpcDef, group?: string): void {
  if (talkTo && talkTo !== n.name) endTalk(); // turning to someone else
  const m = me().martial!;
  const keep = (line: string) => () => { run(line); npcChips(n, group); };
  const teach: Chip[] = [], ofWhat = new Map<Chip, string>();
  const mine = isPupil(m, n.id);
  // (black only before one with an art of his own: a newcomer has one place, and had it been the carpenter's, it was gone)
  if (takesPupils(n)) teach.push(mine ? { label: m.grads?.includes(n.id) ? tr("師父・已出師") : tr("師父…"), onTap: () => schoolPage(n) } : { label: tr("拜師…"), cls: m.master || m.exp < 100 || !mainArts(n).some((id) => !isBasic(id) && !C.skills.get(id)?.art) || refusal(game, me(), n) ? "" : "primary", onTap: () => schoolPage(n) });
  if (mine || n.teachesAnyone || n.teaches?.length || n.teachAfter) {
    for (const id of Object.keys(n.skills ?? {})) {
      if (mine || (n.teachesAnyone && isBasic(id)) || n.teaches?.includes(id) || teachesAfter(n, m, id)) {
        // how far you are, and why it stops (playtest 2026-12-17: tapping on at the cap just repeated 經驗不夠)
        const lv = m.skills[id]?.lv ?? 0;
        const stop = lv >= (n.skills?.[id] ?? 0) ? tr("師已盡") : !canRaise(lv + 1, m.exp) ? tr("經驗不足") : "";
        teach.push({ label: stop ? tr("學{0} {1}・{2}", skillName(id), lv, stop) : tr("學{0} {1}", skillName(id), lv), cls: stop ? "back" : "", onTap: () => { tapLabel = tr("學{0}", skillName(id)); keep(`learn ${n.name} ${id} 10`)(); } }); ofWhat.set(teach.at(-1)!, id);
      }
    }
  }
  const trade: Chip[] = [];
  for (const id of n.sells ?? []) { const it = C.items.get(id); if (it) trade.push({ label: tr("買{0}", it.name), pin: pinOfItem(it), onTap: keep(`buy ${it.name}`) }); }
  if (n.buys) {
    for (const id of Object.keys(me().inventory)) {
      const it = C.items.get(id);
      if (it?.price && it.price >= 2 && !it.piece && !it.good && !it.wild && me().inventory[id] > 0) trade.push({ label: tr("賣{0}", it.name), onTap: keep(`sell ${it.name} ${me().inventory[id]}`) });
    }
  }
  if (!marketOf(n.id) && kindsOf(n).length && WILD_ITEMS.some((x) => (me().inventory[x.id] ?? 0) > 0 && takesStuff(n, x.id))) trade.push({ label: tr("賣材料…"), onTap: () => stuffPage(n) });
  if (marketOf(n.id)) trade.unshift({ label: tr("行商…"), cls: "primary", onTap: () => tradePage(n) });
  if (!n.currency && (n.sells?.length || n.buys || marketOf(n.id))) trade.push({ label: tr("講價…"), onTap: () => hagglePage(n) });
  if (n.bank) trade.push({ label: tr("全部存入"), onTap: keep("deposit all") }, { label: tr("全部取出"), onTap: keep("withdraw all") });
  // one far stronger is not fallen upon by a slip of the thumb: the first tap says how strong, the second strikes
  const foe = game.npcsAt(me().x, me().y).find((x) => x.def.id === n.id), raw = foe ? game.fighter(foe.s.id) : undefined, sizeOf = raw && sized(game, me(), raw);
  const far = !!sizeOf && !m.fight && gapOf(game.fighter(ME)!, sizeOf) > 4;
  const blow: Chip = !far || dared === n.id ? { ...cmd(far ? tr("殺・真的動手") : tr("殺"), `kill ${n.name}`, isPrey(n) ? "primary" : "fight") }
    : { label: tr("殺"), cls: "fight", onTap: () => { dared = n.id; out(estimate(game.fighter(ME)!, sizeOf!) + sizeUp(game.fighter(ME)!, sizeOf!, n.id) + tr("真的要動手的話，再按一次。"), "good"); npcChips(n, group); } };
  dared = "";
  // the players' own rules (rules/kin.ts): try him in an art, pass one on
  const pick = (verb: "exam" | "teach", ids: string[], note: string) => () => { menuTitle = verb === "exam" ? tr("考武功") : tr("教武功"); popNote = note; setChips([...ids.map((x) => ({ label: verb === "teach" ? `${skillName(x)} ${m.skills[x].lv}` : skillName(x), onTap: () => { act({ type: verb, player: ME, target: n.name, skill: x }); npcChips(n, group); } })), subBack(() => npcChips(n, group))]); };
  const tries = examList(game, n).filter((x) => m.skills[x]), pupil = teachList(game, me(), n);
  const kin: Chip[] = [...(tries.length ? [{ label: tr("考武功…"), onTap: pick("exam", tries, tr("考{0}哪一門？他是高是低，一試便知。", n.name)) }] : []),
    ...(pupil.length ? [{ label: tr("教武功…"), onTap: pick("teach", pupil, tr("教{0}哪一門？每次花 5 點潛能；他學會了，自己會天天練。", n.name)) }] : [])];
  const fightChips: Chip[] = n.arena || n.tale ? [] : n.beast ? [blow] : [cmd(tr("比試"), `fight ${n.name}`), blow];
  const quests: Chip[] = [];
  const heldHere = actives(m.quests).filter((x) => { const q = C.quests.get(x.id); return !!q && (closerOf(q) === n.id || (q.giver === n.id && !game.questReady(me(), x))); });
  // taking an errand or reporting closes the menu (playtest 2026-12-17: it stayed open over the 帶路 that the errand brings)
  const done = (line: string) => () => { run(line); showMain(); };
  // red only when it is done; until then the red one is what is left to do here (newcomer playtest 2026-12-22: 王教頭's 交差 was
  // red from the start, and tapping it over and over led nowhere)
  if (heldHere.some((x) => game.questReady(me(), x) && closerOf(C.quests.get(x.id)!) === n.id)) quests.push({ label: tr("交差"), cls: "primary", onTap: done(`report ${n.name}`) });
  else if (heldHere.length) {
    const goal = C.quests.get(heldHere[0].id)!.goal;
    const lesson = "skill" in goal ? teach.find((c) => c.label.startsWith(tr("學{0} {1}", skillName(goal.skill.id), m.skills[goal.skill.id]?.lv ?? 0))) : undefined;
    // too worn out for more than one lesson at a time: what brings 精 back comes first, if it is in the bag (newcomer's walk 2026-12-25: a dozen taps, a lesson each)
    const bite = lesson && lesson.cls !== "back" && m.jing.cur < lessonCost(me().character!.attrs, m.exp) * 2 ? Object.keys(me().inventory).map((id) => C.items.get(id)).find((it) => it && me().inventory[it.id] > 0 && !!it.food?.jing && !it.food.heal) : undefined;
    if (bite) quests.push({ label: tr("吃{0}", bite.name), cls: "primary", onTap: keep(`eat ${bite.name}`) });
    if (lesson) { teach.splice(teach.indexOf(lesson), 1); quests.push({ ...lesson, cls: lesson.cls === "back" ? "back" : bite ? "" : "primary" }); }
    for (const x of heldHere) { const q = C.quests.get(x.id); if (dareable(q) && !game.questReady(me(), x)) quests.push({ label: heldHere.length > 1 ? tr("難度・{0}…", q.name) : tr("難度：{0}…", dareName(x.dare)), onTap: () => dareChips(q.id, () => npcChips(n)) }); }
    quests.push({ label: tr("交差・還沒辦成"), cls: "back", onTap: keep(`report ${n.name}`) });
  }
  else if (!n.beast && actives(m.quests).length < QUEST_MAX && C.quests.find((q) => q.giver === n.id && !q.askTopic && game.questOpen(me(), q) && !wants(me(), q))) quests.push({ label: tr("接任務"), cls: "primary", onTap: done(`quest ${n.name}`) });
  // the newcomer's next step may be one that is asked for by a word
  const step = heldHere.length ? undefined : nextGuide();
  if (step?.askTopic && step.giver === n.id && !actives(m.quests).length) quests.push({ label: tr("問{0}", topicOf(step)), cls: "primary", onTap: done(`ask ${n.name} about ${topicOf(step)}`) });
  // whom the main line sent one to is asked with one tap (owner 2026-12-31: 「所以老婆婆我要問咩？」)
  const asked = heldHere.length || n.beast ? undefined : mainAsk(game, me(), n.id);
  if (asked && !quests.some((c) => c.label === tr("問{0}", asked))) quests.push({ label: tr("問{0}", asked), cls: "primary", onTap: done(`ask ${n.name} about ${asked}`) });
  for (const x of unsized(game, me())) if (canTell(n, x)) quests.push({ label: tr("問{0}", wayTopic(x.foe)), cls: x.giver === n.id ? "primary" : "", onTap: keep(`ask ${n.name} about ${wayTopic(x.foe)}`) });
  const asks: Chip[] = npcTopics(n).filter((t) => !quests.some((c) => c.label === tr("問{0}", t))).map((t) => ({ label: tr("問{0}", t), onTap: keep(`ask ${n.name} about ${t}`) }));
  if (tellsLore(game, n)) asks.push({ label: tr("問{0}", tr("這裡的傳說")), onTap: keep(`ask ${n.name} about ${tr("這裡的傳說")}`) });
  // anything else you heard of: type it after the name
  // one way to ask in one's own words: where people think for themselves that is 聊別的, below (the two side by side were taken for each other)
  if (!n.beast && !game.minds) asks.push({ label: tr("問別的…"), onTap: () => { if (!typingOn) setTyping(true); cmdEl.value = tr("問{0}", n.name); cmdEl.focus(); } });
  // the others he can be asked about (data/ties.ts)
  const friends = allOf(n.id).slice(0, 18), bands = circlesOf(n.id).map((c) => tr(c.name));
  if (friends.length) asks.push({ label: tr("問起別人…"), onTap: () => { menuTitle = tr("問{0}・別人", n.name); popNote = (bands.length ? tr("他是{0}的人。", bands.join(tr("、"))) : "") + tr("他認得這些人："); setChips([...friends.map((b) => ({ label: tr("{0}・{1}", tr(b.who.name), asWord(b.as)), onTap: () => act({ type: "ask", player: ME, target: n.name, topic: b.who.name }) })), subBack(() => npcChips(n))]); } });
  const apprentice = teach.filter((c) => c.cls === "primary");
  const lessons = teach.filter((c) => c.cls !== "primary");
  // a line for each kind, the basic first; what cannot be learnt further stands pale in its place
  const lessonOf = new Map(lessons.map((c) => [ofWhat.get(c) ?? "", c])), learnRows: Chip[] = lessons.length <= 3 ? lessons : [...lessons.filter((c) => !ofWhat.has(c)), ...kindRows([...lessonOf.keys()].filter(Boolean), (id) => { const c = lessonOf.get(id)!; return { ...c, label: `${skillName(id)} ${m.skills[id]?.lv ?? 0}`, cls: c.cls === "back" ? "far" : "", onTap: c.cls === "back" ? () => { popNote = c.label.includes(tr("師已盡")) ? tr("{0}能教的你都學會了，去找更高明的人。", n.name) : tr("你的實戰經驗還不夠，先去歷練。"); npcChips(n, group); } : c.onTap }; }, true)];
  const groups: Record<string, { label: string; list: Chip[] }> = {
    trade: { label: tr("買賣…"), list: trade }, teach: { label: tr("學藝…"), list: lessons }, ask: { label: tr("問話…"), list: asks },
  };
  if (group && groups[group]) { menuTitle = `${n.name}・${groups[group].label.replace("…", "")}`; setChips([...(group === "teach" ? learnRows : groups[group].list), subBack(() => npcChips(n))]); return; }
  menuTitle = n.name; // a person's menu says whose it is, however it was opened (the room card's names are not chips)
  // by what you come for, the everyday first and blows last, apart, so none is hit by mistake (owner 2026-12-22); a long part
  // folds into one button
  const part = (id: string): Chip[] => groups[id].list.length <= (id === "teach" ? 14 : 9) ? groups[id].list : [{ label: tr("{0}（{1} 樣）…", groups[id].label.replace("…", ""), groups[id].list.length), onTap: () => npcChips(n, id) }];
  if (n.arena === "night") popNote = nightNote(m);
  // how he stands to the main line, said as one opens him (owner 2026-12-31: 「好似同任務無關 or 已完成」)
  const main = !n.beast && !n.tale ? mainWith(game, me(), n.id) : undefined;
  if (main && !popNote) popNote = tr("〔主線・{0}〕", tr(main.now.step.name)) + "\n" + (main.is === "held" && actives(m.quests).some((x) => x.id === main.quest.id && game.questReady(me(), x)) ? tr("「{0}」辦成了，交差就會答你。", main.quest.name) : main.is === "held" ? tr("「{0}」還沒辦完：{1}", main.quest.name, game.goalOf(main.quest, actives(m.quests).find((x) => x.id === main.quest.id)!.progress, m))
    : main.is === "done" ? tr("{0}你已經問過了（{1}/{2}）。", n.name, main.now.have ?? 0, main.now.of ?? 0)
    : (main.ask ? tr("你想問{0}：「{1}」", C.npcs.get(main.of ?? n.id)!.name, tr(main.ask)) + "\n" : "") + (gapWarn(me(), main.quest) ? gapWarn(me(), main.quest) + "\n" : "") + (!main.ask ? tr("這一步要找的就是{0}。", n.name) + (main.word ? tr("按「問{0}」，聽聽怎麼回事。", main.word) : "") : main.word ? tr("按「問{0}」接下{1}的事，辦完了，就會答你。", main.word, n.name) : tr("接下任務，辦完了，就會答你。")));
  setChips([
    ...sec(tr("找他辦事"), [
    ...quests,
    ...(n.ferry ? [{ label: tr(n.ferry.label ?? "坐船"), cls: "primary", onTap: () => { run(`ferry ${n.name}`); showMain(); } }] : []),
    ...(!isPupil(m, n.id) && bedPrice(n) !== undefined ? [{ label: tr("睡一覺 {0}", formatMoney(bedPrice(n)!)), onTap: done("sleep") }] : []),
    ...(n.travel ? [{ label: tr("坐轎…"), onTap: () => rideChips(n, "jiao") }, { label: tr("騎馬…"), onTap: () => rideChips(n, "ma") }] : []),
    ...(n.arena === "night" ? [{ label: tr("走夜路"), cls: "primary", onTap: () => run2("start") }] : n.arena === "melee" ? meleeChips() : n.arena ? [{ ...cmd(n.arena === "tower" ? tr("闖陣・第 {0} 尊", nextRung(m)) : m.dabi?.week === weekOf(game.time) && m.dabi.round > 0 ? tr("上台・第 {0} 場", m.dabi.round + 1) : tr("上台"), "trial"), cls: "primary" }] : []),
    ...(n.ranks ? [cmd(tr("高手榜"), "rank"), ...(rankIn(game, ME) ? [{ label: tr("領賀禮"), cls: m.gifted === weekOf(game.time) ? "back" : "primary", onTap: keep("gift") }] : [])] : []),
    ...(oldTales(game, me(), n.id).length ? [{ label: tr("重走舊事…"), onTap: () => againChips(n) }] : []),
    ...(n.sagas ? [{ label: tr("話本…"), cls: "primary", onTap: () => openSagas() }] : []),
    ...(n.ally && !m.ally ? [{ label: n.ally.way === "fame" ? tr("邀同行") : n.ally.way === "money" ? tr("僱用 {0}", formatMoney(n.ally.price ?? 10_000)) : tr("調派"), onTap: keep(`hire ${n.name}`) }] : []),
    ...(n.dice ? [{ label: tr("押大 {0}", formatMoney(n.dice.min)), onTap: keep(`gamble ${n.name} 大 ${n.dice.min}`) }, { label: tr("押小 {0}", formatMoney(n.dice.min)), onTap: keep(`gamble ${n.name} 小 ${n.dice.min}`) },
      { label: tr("押大 {0}", formatMoney(n.dice.max)), onTap: keep(`gamble ${n.name} 大 ${n.dice.max}`) }, { label: tr("押小 {0}", formatMoney(n.dice.max)), onTap: keep(`gamble ${n.name} 小 ${n.dice.max}`) }] : []),
    ...(n.cricket ? [{ label: tr("鬥蟲 {0}", formatMoney(n.cricket.min)), onTap: keep(`cricket ${n.name} ${n.cricket.min}`) }, { label: tr("鬥蟲 {0}", formatMoney(n.cricket.max)), onTap: keep(`cricket ${n.name} ${n.cricket.max}`) }] : []),
    ...(n.recruit ? [{ label: tr("募兵 100"), onTap: keep(`recruit ${n.name} 100`) }, { label: tr("募滿"), onTap: keep(`recruit ${n.name}`) }] : []),
    ...apprentice,
    ]),
    ...sec(tr("問話"), game.minds && !n.beast ? [...part("ask"), { label: tr("⌨ 聊別的"), cls: "kb", onTap: () => startTalk(n.name) }, ...aiChip()] : [...part("ask"), ...(n.beast ? [] : aiChip())]),
    ...sec(tr("學藝"), lessons.length > 3 ? [...learnRows, ...mid(tr("考教"), kin)] : [...lessons, ...kin]),
    ...sec(tr("買賣"), part("trade")),
    // a disciple may rest at his master's: said in so many words, and only when tired (owner 2026-12-24: 「為什麼展昭有睡一覺的選擇？」)
    ...sec(tr("其他"), [cmd(tr("看"), `look ${n.name}`), { label: tr("估量"), onTap: keep(`estimate ${n.name}`) }, ...(isPupil(m, n.id) && (m.jing.cur < m.jing.eff || m.qi.cur < m.qi.max || m.shen.cur < m.shen.eff) ? [{ label: tr("在師父家歇宿"), onTap: done("sleep") }] : []), ...fightChips]),
    back,
  ]);
}

function placeChips(): void {
  const inv = me().inventory;
  const items = Object.keys(inv).filter((id) => inv[id] > 0 && C.items.get(id)?.places);
  if (!items.length) { out(tr("你沒有可以放下的方塊。先挖些東西，或者合成木板。"), "err"); return; }
  setChips([...items.map((id) => ({
    label: `${C.items.get(id)!.name}×${inv[id]}`,
    onTap: () => setChips([...dirChips("place", C.items.get(id)!.name + " "), back]),
  })), back]);
}

function craftChips(): void {
  const inv = me().inventory;
  const can: Chip[] = [], not: Chip[] = [], m = me().martial!, all = C.recipes.list(), think = all.filter((r) => knows(m, r)), hot = stove(game, me().x, me().y);
  if (think.length < all.length) popNote = tr("還有 {0} 樣東西想不出來怎麼做：先到野外，找到沒見過的材料。", all.length - think.length);
  for (const r of think) {
    const name = C.items.get(r.output.item)?.name ?? r.output.item;
    const out1 = C.items.get(r.output.item), ok = !!takeFor(inv, r.inputs) && (!r.skill || !r.level || artLevel(me().martial!, r.skill) >= r.level);
    (ok ? can : not).push({ label: tr(name) + (r.fire && !hot ? tr("（要有火）") : ""), cls: ok ? "" : "back", ...(out1 ? { pin: pinOfItem(out1) } : {}), onTap: () => { tapLabel = tr("合成{0}", name); run(`craft ${name}`); craftChips(); } });
  }
  setChips([...sec(tr("現在做得到"), can), ...sec(tr("材料或手藝還不夠"), not), subBack(handChips)]);
}

// ---------- character creation (ES2 style) ----------

let wizard: null | { step: "name" | "race" | "roll" | "desc"; name?: string; race?: string; gender?: GenderId; roll?: number } = null;

function newRoll(): number {
  try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch { return (Date.now() * 2654435761) >>> 0; }
}

// ---------- making a character: one card, a step at a time (owner 2026-12-17: 「new character ui 怪怪，ui ux 唔好」). The card sits
// where the room will be, with its own input and big choices; the typing bar and the menus stay out of the way. ----------
const WIZ_STEPS = ["名字", "出身", "天賦", "外觀"];
function wizCard(step: number, title: string, hint: string, body: HTMLElement[]): void {
  const card = document.createElement("div");
  card.className = "scene wiz";
  card.dataset.kind = "mountain";
  const dots = WIZ_STEPS.map((n, i) => `<span class="${i < step ? "done" : i === step ? "on" : ""}">${tr(n)}</span>`).join("");
  card.innerHTML = `<p class="wizhead">${tr("建立你的角色")}</p><div class="wizsteps">${dots}</div><h2 class="wiztitle"></h2><p class="wizhint"></p><p class="wizerr" hidden></p>`;
  card.querySelector(".wiztitle")!.textContent = title;
  card.querySelector(".wizhint")!.textContent = hint;
  card.append(...body);
  sceneEl.replaceChildren(card);
  $("sceneHead").replaceChildren(); document.body.classList.remove("looking"); setOpening();
  setChips([]);
  showView("here");
  updateStatus();
}
function wizErr(msg: string): void {
  const e = sceneEl.querySelector<HTMLElement>(".wizerr");
  if (e) { e.textContent = msg; e.hidden = false; } else out(msg, "err");
}
function wizButton(label: string, onTap: () => void, cls = ""): HTMLButtonElement {
  const b = document.createElement("button");
  b.type = "button";
  b.className = `chip wizbtn ${cls}`.trim();
  b.textContent = label;
  b.onclick = onTap;
  return b;
}
/** A field with its own 下一步 (a name, or the description). */
function wizField(placeholder: string, max: number, multi: boolean, onDone: (v: string) => void, skip?: () => void): HTMLElement {
  const f = document.createElement("form");
  f.className = "wizform";
  const input = document.createElement(multi ? "textarea" : "input") as HTMLInputElement;
  input.placeholder = placeholder;
  input.maxLength = max;
  input.autocomplete = "off";
  input.spellcheck = false;
  if (multi) (input as unknown as HTMLTextAreaElement).rows = 4;
  const row = document.createElement("div");
  row.className = "wizrow";
  if (skip) row.append(wizButton(tr("略過"), skip));
  const go = wizButton(tr("下一步"), () => onDone(input.value), "primary");
  go.type = "submit";
  row.append(go);
  f.onsubmit = (ev) => { ev.preventDefault(); onDone(input.value); };
  f.append(input, row);
  window.setTimeout(() => input.focus(), 50);
  return f;
}

/** Inside another site's page (itch.io) Safari, and every browser on an iPhone, throws away what a game has stored as soon as it is closed (owner 2026-12-25: 「itch update 過要重建人物？」).
 *  There a new player is offered this very page in a tab of its own, where it is remembered. It stays the copy on itch.io's own server: itch.io does not want its players
 *  led off to another site (its quality guidelines; owner 2026-12-25: 「itch 可以咁 redirect 走？」). */
const forgets = ((): boolean => { try { if (window.self === window.top) return false; } catch { /* another site's page */ } const a = navigator.userAgent; return /iP(?:hone|ad|od)/.test(a) || (/Safari\//.test(a) && !/Chrom|Android|Edg/.test(a)); })();
/** The whole page is the one tap a browser asks for before a page may open another (owner 2026-12-25: 「無得一接 start run 就行新？」); whoever wants to stay may. */
function ownPage(): void {
  const gate = document.createElement("div"), a = document.createElement("a"), h = document.createElement("b"), go = document.createElement("span"), p = document.createElement("small"), stay = document.createElement("button"), shut = (): void => { gate.remove(); document.body.classList.remove("gated"); };
  document.getElementById("gate")?.remove(); gate.id = "gate"; document.body.classList.add("gated");
  a.href = location.href.split("#")[0]!; a.target = "_blank"; a.rel = "noopener"; h.textContent = tr("方寸江湖"); go.className = "chip primary"; go.textContent = tr("開始遊戲"); p.textContent = tr("會在新分頁打開，那裡才記得住你的進度。玩過的人，也從這裡回去。"); a.append(h, go, p);
  stay.type = "button"; stay.className = "chip"; stay.textContent = tr("就在這裡玩（關掉就不見）"); stay.onclick = () => { staying = true; shut(); };
  gate.append(a, stay); document.body.append(gate);
}
/** For one who has played before and kept a copy (client/backup.ts). Nothing of a player's own world is kept on a server (owner 2026-12-25: 「我唔太想 save 咁多 private」). */
function haveBackup(): HTMLElement { const b = document.createElement("button"); b.type = "button"; b.className = "chip havebackup"; b.textContent = tr("讀回備份"); b.onclick = () => { openBackup(); $("saveText").scrollIntoView({ block: "center" }); }; return b; }
function startWizard(): void {
  if (forgets && !staying) ownPage();
  wizard = { step: "name" };
  cmdEl.placeholder = tr("輸入名稱");
  wizCard(0, tr("你叫什麼名字？"), tr("你的意識慢慢清醒過來……在踏入這個世界之前，先說說你是誰。最多 8 個字（英文字母 16 個），不能有空格或符號。"),
    [langRow(), wizField(tr("名字"), 16, false, (v) => wizardInput(v)), ...(mode === "local" ? [haveBackup()] : [])]);
  { const r = document.querySelector(".wiz .langrow"); r?.closest(".wiz")?.prepend(r); } // the first thing one sees
}

/** The same step again in the language just chosen, with what was typed or rolled so far. */
function redrawWizard(): void {
  const w = wizard!, typed = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(".wizform input, .wizform textarea")?.value ?? "";
  if (w.step === "name") startWizard(); else if (w.step === "race") askRace();
  else if (w.step === "roll") askRoll(true); else askDesc();
  const field = document.querySelector<HTMLInputElement | HTMLTextAreaElement>(".wizform input, .wizform textarea");
  if (field && typed) field.value = typed;
}

function wizardInput(line: string): void {
  const w = wizard!;
  if (w.step === "name") {
    const err = checkName(line);
    if (err) { wizErr(err); return; }
    if (!game.public) for (const p of game.players.values()) if (p.character?.name === line.trim()) { wizErr(tr("這個名字已經有人用了。")); return; }
    w.name = line.trim();
    out(`> ${w.name}`, "echo");
    askRace();
  } else if (w.step === "desc") {
    const err = checkDesc(line);
    if (err) { wizErr(err); return; }
    out(`> ${line}`, "echo");
    finishWizard(line.replace(/\\n/g, "\n"));
  } else {
    wizErr(tr("請按上面的選項。"));
  }
}

/** People and sex on one page, all of them in ink at once (owner 2026-12-27: 「同時列出應該都夠吧」): tap one and see below what it brings; tap 男 or 女 and all change. */
function askRace(): void {
  const w = wizard!; w.step = "race"; w.race ??= C.races.list()[0]!.id; w.gender ??= C.genders.list()[0]!.id;
  const sexes = document.createElement("div"), grid = document.createElement("div"), told = document.createElement("div"), row = document.createElement("div"); sexes.className = "wizsexes"; grid.className = "wizfolk"; told.className = "wiztold"; row.className = "wizrow"; told.innerHTML = "<p></p><p class=\"gain\"></p>"; told.setAttribute("aria-live", "polite");
  const sex = C.genders.list().map((g) => ({ id: g.id, b: wizButton(g.name, () => { w.gender = g.id; show(); }, "opt") }));
  const folk = C.races.list().map((r) => { const b = wizButton("", () => { w.race = r.id; show(); }, "opt"), pic = document.createElement("span"), n = document.createElement("b"); pic.className = "folkpic"; n.textContent = r.name; b.append(pic, n); return { r, b, pic }; });
  const show = (): void => {
    const k = w.gender === "female" ? "f" : "m"; for (const x of sex) { x.b.classList.toggle("on", x.id === w.gender); x.b.setAttribute("aria-pressed", String(x.id === w.gender)); }
    for (const { r, b, pic } of folk) {
      b.classList.toggle("on", r.id === w.race); b.setAttribute("aria-pressed", String(r.id === w.race));
      if (pic.dataset.sex !== k) { pic.dataset.sex = k; void hero(`h-${r.id}-${k}`).then((src) => { if (pic.dataset.sex !== k) return; const c = document.createElement("canvas"); c.width = src.width; c.height = src.height; c.getContext("2d")!.drawImage(src, 0, 0); pic.replaceChildren(c); }, () => undefined); }
    }
    // what it comes to, plainly: the gifts, and what is learnt a little faster
    const r = C.races.get(w.race!)!, gifts = ATTRS.filter(([a]) => r.bonus[a]).sort(([x], [y]) => r.bonus[y]! - r.bonus[x]!).map(([a, name]) => `${tr(name)}${r.bonus[a]! > 0 ? "+" : "−"}${Math.abs(r.bonus[a]!)}`).join(" ");
    told.children[0]!.textContent = r.hint; told.children[1]!.textContent = [gifts, r.perk ? tr("學{0}快一點", r.perk.skills.map((x) => tr(C.skills.get(x)?.name ?? x).replace(/^(?:基本|Basic )/, "")).join(tr("、"))) : ""].filter(Boolean).join("・");
  };
  sexes.append(...sex.map((x) => x.b)); grid.append(...folk.map((x) => x.b)); row.className = "wizrow foot"; row.append(told, wizButton(tr("就是他"), () => { out(`> ${C.races.get(w.race!)!.name}・${C.genders.get(w.gender!)!.name}`, "echo"); askRoll(); }, "primary"));
  wizCard(1, tr("{0}，你出身哪一族？", w.name ?? ""), "", [sexes, grid, row]); sceneEl.querySelector(".wiz")?.classList.add("origin"); show();
}

function askRoll(keep = false): void {
  const w = wizard!;
  w.step = "roll";
  if (!keep || w.roll === undefined) w.roll = newRoll();
  const a = rollAttributes(w.roll, w.race!, true);
  const grid = document.createElement("div");
  grid.className = "wizattrs";
  for (const [id, name] of ATTRS) {
    const cell = document.createElement("div");
    const v = a[id];
    cell.className = v >= 15 ? "hi" : v <= 8 ? "lo" : "";
    cell.innerHTML = `<span></span><b></b>`;
    cell.querySelector("span")!.textContent = tr(name);
    cell.querySelector("b")!.textContent = String(v);
    grid.append(cell);
  }
  const row = document.createElement("div");
  row.className = "wizrow";
  row.append(wizButton(tr("重擲"), () => askRoll()), wizButton(tr("就這樣"), () => { out(tr("> 接受"), "echo"); askDesc(); }, "primary"));
  const sum = ATTRS.reduce((t, [id]) => t + a[id], 0), trial = trialSheet(w.race!);
  wizCard(2, tr("天賦"), tr("天生的資質，總和 {0}。重擲只會重新分配高低，總和大致不變。", sum), [grid, ...trial.body, row]); sceneEl.querySelector(".wiz")?.classList.add("gifts"); trial.show();
}
/** 試身手 (owner 2026-12-28: 「起始會有簡單版，讓新手試人像效果？」): the little one he will be, at the wooden man, before anything is chosen for good: a plain weapon, and with 日後 the famous one of that kind and all that goes with it.
 *  Only a picture: nothing of it is given, and nothing depends on it. */
let trialArm = "sword", trialLater = false;
function trialSheet(race: string): { body: HTMLElement[]; show: () => void } {
  const canvas = document.createElement("canvas"), row = document.createElement("div"); canvas.className = "wiztrial"; canvas.setAttribute("aria-hidden", "true"); row.className = "wizarms";
  const plain = (kind: string): ItemDef | undefined => C.items.list().filter((i) => i.weapon?.kind === kind).sort((x, y) => x.weapon!.damage - y.weapon!.damage)[0];
  const show = (): void => {
    const kit = trialLater ? DREAM_KITS.find((k) => k.id === trialArm) ?? DREAM_KITS[0]! : undefined, held = trialArm === "unarmed" ? undefined : kit ? C.items.get(kit.weapon) : plain(trialArm), worn = kit ? [kit.wear, ...Object.values(kit.worn)].map((x) => C.items.get(x)!).filter(Boolean) : [];
    for (const b of row.children) { const on = (b as HTMLElement).dataset.v === "later" ? trialLater : (b as HTMLElement).dataset.v === trialArm; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }
    showLook([{ gear: gearOfPlayer(race, held?.weapon, worn, held), label: "", ways: (["kuai", "qiao", "gang"] as Form[]).map((way) => ({ way, name: tr(FORM_NAME[way]) })) }], canvas);
  };
  const arms: [string, string][] = [["unarmed", tr("空手")], ["sword", tr("劍")], ["blade", tr("刀")], ["spear", tr("槍")], ["later", tr("日後")]];
  for (const [v, label] of arms) { const b = wizButton(label, () => { if (v === "later") trialLater = !trialLater; else trialArm = v; show(); }, "opt"); b.dataset.v = v; row.append(b); }
  return { body: [canvas, row], show };
}

function askDesc(): void {
  wizard!.step = "desc";
  cmdEl.placeholder = tr("外觀描述（可略過）");
  wizCard(3, tr("別人看見你時，看見什麼？"),
    tr("寫一段外觀描述。寫得具體貼切，會帶出你的特質（最多 {0} 項，每項天賦 +1）：例如虎背熊腰、眼神機靈、身手輕盈、斯文讀書、膽大豪氣、帶點仙氣。只在第一次寫時決定；略過也可以，以後隨時可以補寫。", TRAIT_MAX),
    [wizField(tr("例如：一身粗布短打，眼神機靈，走路輕得沒有聲音。"), 400, true, (v) => wizardInput(v), () => { out(tr("> 略過"), "echo"); finishWizard(""); })]);
}

function finishWizard(desc: string): void {
  const w = wizard!;
  act({ type: "create", player: ME, name: w.name!, race: w.race!, gender: w.gender!, roll: w.roll!, desc, total: true });
}

function finishCreation(): void {
  wizard = null;
  showView(view);
  cmdEl.placeholder = tr("輸入指令，例如 look、dig e、help");
  save();
  // one's first life here begins with a dream (rules/dream.ts); later ones may dream it from 更多
  let dreamt = false; try { dreamt = !!localStorage.getItem("blockverse.dreamt"); localStorage.setItem("blockverse.dreamt", "1"); } catch { /* ignore */ }
  if (!dreamt) { afterDream = begin; act({ type: "dream", player: ME, op: "start" }); return; }
  begin();
}
/** What is to come when one wakes. */
let afterDream: (() => void) | undefined;
function dreamOver(): void { if (me()?.dream) return; const f = afterDream; afterDream = undefined; f?.(); }
/** The first page of a life. */
function begin(): void {
  out(tr("打 help 看指令，或者用下面的按鈕。不知道做什麼的時候，打「指引」（guide）。"), "sys");
  save();
  showRoom();
  { const a = mainOf(); if (a) out(tr("〔主線〕") + "\n" + mainSay(a.now.step), "box"); }
  guideView(true);
  // those of the old books have a story of their own (身世)
  const race = me().character?.race;
  if (C.quests.list().some((q) => q.race?.includes(race ?? ""))) window.setTimeout(() => out(tr("（你這一族的來歷，茶館的說書先生好像知道一些。問他「身世」。）"), "sys"), 6000);
  showMain();
}

// ---------- minimap ----------

// ---------- language: the page's own words, and the game's through tr() and record overlays ----------
const pageText = new WeakMap<Node, string>();
const pageAttr = new WeakMap<Element, Record<string, string>>();
/** Put the page's fixed words (buttons, hints, placeholders) in the current language. */
function translatePage(): void {
  const walk = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) {
      const orig = pageText.get(n) ?? n.textContent ?? "";
      if (/[\u3400-\u9fff]/.test(orig)) { pageText.set(n, orig); n.textContent = orig.replace(/\S.*\S|\S/s, (w) => tr(w)); }
      return;
    }
    if (n instanceof Element) {
      if (n.id === "log" || n.id === "chat" || n.id === "chips" || n.id === "minimap" || n.id === "scene") return; // game output
      if (n.tagName === "EM" && n.parentElement?.classList.contains("stat")) return; // the bars' labels: updateStatus
      const saved = pageAttr.get(n) ?? {};
      for (const at of ["placeholder", "aria-label", "title"]) {
        const orig = saved[at] ?? n.getAttribute(at);
        if (orig && /[\u3400-\u9fff]/.test(orig)) { saved[at] = orig; n.setAttribute(at, tr(orig)); }
      }
      pageAttr.set(n, saved);
    }
    n.childNodes.forEach(walk);
  };
  walk(document.body);
  document.documentElement.lang = locale();
  document.documentElement.style.setProperty("--fine", JSON.stringify(tr("遊戲角色的虛構回應，由 AI 產生，不可作真實參考")));
  $("langBtn").textContent = C.locales.get(locale())?.name ?? locale();
}
/** Languages whose dictionary is a module of its own, fetched the first time it is chosen. */
const LOCALE_MODULES: Record<string, () => Promise<Record<string, string> | undefined>> = {
  en: () => import("../shared/data/locale_en.js").then((m) => m.LOCALE_EN.dict),
};
/** What a room is called: the public world has a name, not a number. */
const roomName = (code: string): string => (code === "public" ? tr("公開世界") : tr("房 {0}", code));
async function loadLocale(id: string): Promise<void> {
  const def = C.locales.get(id), get = LOCALE_MODULES[id];
  if (!def || !get || (def.dict && Object.keys(def.dict).length)) return;
  try { def.dict = (await get()) ?? {}; } catch { /* offline: the language stays as far as it is */ }
}
/** Every language's dictionary, so this copy understands names typed or replayed in any of them (a room hosted on this
 *  phone, a guest or a journal from someone playing in another language). */
async function loadAllLocales(): Promise<void> {
  const before = C.locales.list().filter((l) => l.dict && Object.keys(l.dict).length).length;
  await Promise.all(Object.keys(LOCALE_MODULES).map(loadLocale));
  const after = C.locales.list().filter((l) => l.dict && Object.keys(l.dict).length).length;
  if (after !== before) setLocale(locale()); // rebuilds the phrases localize() reads
}
async function cycleLang(): Promise<void> {
  const ids = C.locales.ids();
  await chooseLang(ids[(ids.indexOf(locale()) + 1) % ids.length]!);
  if (ids.length < 2) out(tr("現在只有繁體中文。之後加入其他語言，就可以在這裡切換。"), "sys");
}
/** The languages, each by its own name, over the first question (owner 2026-12-26: 「新玩一開始可以先選語言？」). */
function langRow(): HTMLElement {
  const row = document.createElement("div"); row.className = "langrow"; row.setAttribute("role", "group"); row.setAttribute("aria-label", "語言 Language");
  row.append(...C.locales.list().map((l) => { const b = document.createElement("button"), on = l.id === locale(); b.type = "button"; b.className = `chip${on ? " primary" : ""}`; b.textContent = l.name; b.setAttribute("aria-pressed", String(on)); b.onclick = () => { if (l.id !== locale()) void chooseLang(l.id); }; return b; }));
  return row;
}
async function chooseLang(next: string): Promise<void> {
  await loadLocale(next);
  setLocale(next);
  try { localStorage.setItem("blockverse.lang", next); } catch { /* ignore */ }
  translatePage();
  layoutNav();
  // what is on screen now follows the new language; the history keeps the words it was written in
  if (game?.players.get(ME)?.character) { showMain(); showRoom(true); updateStatus(); }
  else if (wizard) redrawWizard();
  if (game) updateLabel();
  if (!$("worldSheet").hidden) openWorlds(); // the ☰ sheet, where the language is chosen, is written by code too
}
/** A first visit's language from the browser's (owner 2026-12-21: 「新用家會可按地區預設 default language」): Chinese of any
 *  region keeps the written Chinese; another language we have is used as it is; anything else gets English, the one the
 *  most players share. Not saved, so a language added later is picked up; choosing one in ☰ 語言 is kept. */
function browserLang(): string {
  const wants = (navigator.languages?.length ? navigator.languages : [navigator.language ?? ""]).map((l) => l.toLowerCase());
  const have = Object.keys(LOCALE_MODULES);
  for (const w of wants) {
    if (w.startsWith("zh")) return "";
    const hit = have.find((id) => w === id || w.startsWith(id + "-"));
    if (hit) return hit;
  }
  return have.includes("en") ? "en" : "";
}
{ let lang: string | null = null; try { lang = localStorage.getItem("blockverse.lang"); } catch { /* ignore */ }
  if (lang === null) lang = browserLang();
  if (lang && lang !== locale()) await loadLocale(lang);
  setLocale(lang); }

/** The small map stands in the upper right corner, as phone games have it, and a tap on it opens the large one (owner 2026-12-24: 「地圖同按鍵切換還是很煩，可以同時顯示嗎？」, then 「地圖放右上角可行？」). ☰ puts it away. */
let mapOn = true;
try { mapOn = localStorage.getItem("blockverse.mapside") !== "off"; } catch { /* ignore */ }
/** The arrow keys can be put away, since a drag on the page walks too (owner 2026-12-24: 「圖面可拉方向，下面就可選不用上下左」). */
let padOn = true;
try { padOn = localStorage.getItem("blockverse.pad") !== "off"; } catch { /* ignore */ }
/** The deck while one walks about: what to do now, the four doors under it, and the arrow keys on the right. A fight and the chat need no ways and take the whole width. */
const walking = (): boolean => { const p = game?.players.get(ME); return !wizard && !!p?.character && !p.dream && !p.martial?.fight && !p.martial?.battle && view !== "chat"; };
function layoutNav(): void {
  const deck = document.querySelector<HTMLElement>(".deck")!, on = walking();
  deck.classList.toggle("walk", on); deck.classList.toggle("fight", !on && !!game?.players.get(ME)?.martial?.fight && view !== "chat");
  mapEl.hidden = !on || !mapOn || view !== "here"; document.body.classList.toggle("mapon", !mapEl.hidden); $("pad").hidden = !on || !padOn; deck.classList.toggle("nopad", !padOn);
  $("padBtn").textContent = padOn ? tr("開") : tr("關");
  $("sideBtn").textContent = mapOn ? tr("開") : tr("關");
  drawMap();
  placePopup();
}
$("wayside").onclick = () => wayPage();
$("mainline").onclick = () => { if (!$("popup").hidden && menuTitle === tr("主線")) showMain(); else mainPage(); };
$("sideBtn").onclick = () => { mapOn = !mapOn; try { localStorage.setItem("blockverse.mapside", mapOn ? "on" : "off"); } catch { /* ignore */ } showMain(); };
$("padBtn").onclick = () => { padOn = !padOn; try { localStorage.setItem("blockverse.pad", padOn ? "on" : "off"); } catch { /* ignore */ } showMain(); };
mapEl.onclick = () => bigMap();

/** Who stands where around you (and how the tiles are), so the map is redrawn only when that changes. */
let lastMapSig = "";
const driftNear = (p: { x: number; y: number }): boolean => { if (!inPocket(p.y)) return false; const at = game.world.placeAt(p.x, p.y)?.place; return !!at && DRIFTS.some((d) => { const s = game.world.places.findRoom(d.near); return !!s && game.world.placeAt(s.x, s.y)?.place === at; }); };
function mapSig(): string {
  if (!game || !me()) return "";
  const p = me();
  const near = (x: number, y: number) => Math.abs(x - p.x) <= BIG_X && Math.abs(y - p.y) <= BIG_Y;
  const npcs = [...game.npcs.entries()].filter(([, n]) => near(n.x, n.y) && game.npcsAt(n.x, n.y).some((v) => v.s === n)).map(([id, n]) => `${id}@${n.x},${n.y}`);
  const players = [...game.players.values()].filter((o) => near(o.x, o.y)).map((o) => `${o.id}@${o.x},${o.y}${o.away ? "z" : ""}${o.gone ? "g" : ""}`);
  return `${document.body.dataset.sky}|${blowsHere(game, p.x, p.y) > 0}${findsNear(game, p.x, p.y, SIGHT_WILD).length}${inPocket(p.y) ? [...game.searched.keys()].filter((k) => k[0] === "k").length : ""}${driftNear(p) ? game.time : ""}|${p.x},${p.y}|${npcs.join(";")}|${players.join(";")}|${game.world.edits.size}|${[...game.ground.keys()].filter((k) => { const [x, y] = k.split(",").map(Number) as [number, number]; return Math.max(Math.abs(x - p.x), Math.abs(y - p.y)) <= LOOT_FAR; }).join(";")}`;
}
/** How far the maps reach from where one stands. */
const BIG_X = 6, BIG_Y = 4, LOOT_FAR = 14, SIGHT_WILD = 6;
const inHouse = (p: { x: number; y: number }): boolean => { const o = game.world.places.outside(p.x, p.y); return o.x !== p.x || o.y !== p.y; };
function drawMap(): void {
  if (!game || !me()) return;
  lastMapSig = mapSig(); markWays();
  if (!mapEl.hidden) fillMap(mapEl, 3, 2);
  if (!bigEl.hidden) fillMap(bigEl, BIG_X, BIG_Y);
}
/** A way one cannot take from here is dimmed on the keys. */
function markWays(): void {
  const p = me(); for (const b of document.querySelectorAll<HTMLButtonElement>("#pad [data-dir]")) { const d = DIRS[b.dataset.dir as DirId]; b.classList.toggle("shut", !canStep(p, game.world.get(p.x + d.dx, p.y + d.dy))); }
}
function fillMap(mapEl: HTMLElement, rx: number, ry: number): void {
  const p = me();
  const cells: HTMLSpanElement[] = [], dust = blowsHere(game, p.x, p.y) > 0;
  const seen: { id: string; name: string }[] = [];
  // who does not read Chinese has pictures for signs, and faces for people; and under the large map what they are
  const pics = document.documentElement.lang === "en", named = new Map<string, [Node, string]>(), faceOf = (d: NpcDef): HTMLElement => { const f = document.createElement("i"); f.className = "mapface"; f.style.backgroundPosition = mark(d); return f; };
  mapEl.style.setProperty("--cols", String(rx * 2 + 1));
  for (let dy = -ry; dy <= ry; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      const x = p.x + dx, y = p.y + dy;
      const t = C.tiles.get(game.world.get(x, y)) ?? C.tiles.get("grass")!;
      const s = document.createElement("span");
      // the ground is painted under it (client/squares.ts); only a sign is written
      const sign = /[\u3400-\u9fff]/.test(t.glyph) && !t.trap;
      if (sign) { s.className = "sign"; if (pics && pictured(t.glyph)) { s.append(signIcon(t.glyph)); s.title = t.name; named.set(t.glyph, [signIcon(t.glyph), t.name]); } else s.textContent = t.glyph; }
      if (game.scenes.has(key(x, y))) { s.textContent = "⌂"; s.className = "sign"; }
      s.dataset.dx = String(dx);
      s.dataset.dy = String(dy);
      if (walkGoal && walkGoal.x === x && walkGoal.y === y) s.classList.add("goal");
      if (inPocket(y) && plankAt(game, x, y)) { if (brokenAt(game, x, y)) s.classList.add("gap"); else if (troddenAt(game, x, y)) s.classList.add("trod"); }
      if (inPocket(y) && sandAt(game, x, y)) { s.classList.add("bar"); s.dataset.go = riverAt(game, x, y)!.row.dir > 0 ? "e" : "w"; }
      // sand in the air: one sees only what one could touch
      if (dust && Math.max(Math.abs(dx), Math.abs(dy)) > 1) { s.className = "dust"; s.textContent = ""; cells.push(s); continue; }
      const others = [...game.players.values()].filter((o) => o.id !== ME && o.character && !o.gone && o.x === x && o.y === y);
      const npcs = game.npcsAt(x, y);
      if (dx === 0 && dy === 0) { s.className = s.dataset.go ? "me bar" : "me"; s.textContent = ""; }
      else if (others.length) {
        // other players: the first character of their name on their own colour, so each can be told apart
        s.className = others.every((o) => o.away) ? "other away" : "other";
        s.style.background = others.every((o) => o.away) ? "#8a8a8a" : playerColor(others[0].id);
        s.style.color = "#1a1a1a";
        s.textContent = [...others[0].name][0] ?? "?";
        if (others.length > 1) s.dataset.more = String(others.length);
        s.title = others.map((o) => o.name).join("、");
        for (const o of others) if (!seen.some((x) => x.id === o.id)) seen.push(o);
      } else if (npcs.length) {
        s.title = npcs.map((n) => n.def.name).join("、"); if (!sign) named.set(npcs[0].s.id, [faceOf(npcs[0].def), npcs[0].def.name]);
        // a shop or hall keeps its sign (客 鐵 藥…); people in it show as a small dot
        if (sign) s.classList.add("hasnpc", ...(npcs.some((n) => n.def.beast) ? ["beast"] : []));
        else {
          s.className = npcs[0].def.beast ? "npc beast" : "npc";
          if (pics) s.replaceChildren(faceOf(npcs[0].def)); else s.textContent = [...npcs[0].def.name][0] ?? "?";
        }
      }
      cells.push(s);
    }
  }
  if (mapEl === bigEl) { const k = $("mapkey"); k.hidden = !pics || !named.size; k.replaceChildren(...[...named.values()].slice(0, 14).map(([pic, name]) => { const e = document.createElement("span"); e.append(pic, name.charAt(0).toUpperCase() + name.slice(1)); return e; })); }
  if (seen.length && mapEl === bigEl) {
    // who the coloured squares are
    const key = document.createElement("div");
    key.className = "legend";
    for (const o of seen) {
      const dot = document.createElement("b");
      const away = game.players.get(o.id)?.away;
      dot.style.background = away ? "#8a8a8a" : playerColor(o.id);
      dot.textContent = [...o.name][0] ?? "?";
      key.append(dot, away ? tr(" {0}（斷線）　", o.name) : ` ${o.name}　`);
    }
    cells.push(key as unknown as HTMLSpanElement);
  }
  // what lies on the ground (owner 2026-12-28: 「有掉落物，地圖要顯示」): a small bag in the corner of the square, in the colour of the best thing in it; just off the map, on the edge towards it
  let lies = 0; for (const [k, pile] of game.ground) {
    const [x, y] = k.split(",").map(Number) as [number, number], dx = x - p.x, dy = y - p.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > LOOT_FAR) continue;
    const things = Object.entries(pile).filter(([, n]) => n > 0).map(([id]) => C.items.get(id)).filter((i): i is ItemDef => !!i); if (!things.length) continue;
    const cx = Math.max(-rx, Math.min(rx, dx)), cy = Math.max(-ry, Math.min(ry, dy)), cell = cells[(cy + ry) * (rx * 2 + 1) + cx + rx], off = cx !== dx || cy !== dy; if (!cell || cell.querySelector(".loot")) continue;
    const bag = document.createElement("i"); bag.className = off ? "loot off" : "loot"; bag.dataset.pin = String(Math.max(...things.map(pinOfItem))); cell.append(bag); cell.title = [cell.title, things.map((i) => i.name).join(tr("、"))].filter(Boolean).join("・"); if (!off) lies++;
  }
  // what one could pick up out in the country, and where one may rest (owner 2026-12-29: 「行唔中間可以搵野」)
  let grows = 0; if (!inHouse(p)) for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) > (dust ? 1 : SIGHT_WILD)) continue; const id = findOn(game, p.x + dx, p.y + dy), cell = cells[(dy + ry) * (rx * 2 + 1) + dx + rx]; if (!id || !cell || cell.querySelector(".loot")) continue;
    const leaf = document.createElement("i"), it = C.items.get(id)!; leaf.className = "loot wild"; leaf.dataset.pin = String(pinOfItem(it)); cell.append(leaf); cell.title = [cell.title, it.name].filter(Boolean).join("・"); grows++;
  }
  if (grows && mapEl === bigEl) { const key = document.createElement("div"), leaf = document.createElement("i"); key.className = "legend"; leaf.className = "loot wild"; leaf.dataset.pin = "1"; key.append(leaf, tr(" 可以採的東西")); cells.push(key as unknown as HTMLSpanElement); }
  if (lies && mapEl === bigEl) { const key = document.createElement("div"), bag = document.createElement("i"); key.className = "legend"; bag.className = "loot"; bag.dataset.pin = "0"; key.append(bag, tr(" 地上有東西")); cells.push(key as unknown as HTMLSpanElement); }
  // where the errands in hand lead, every one in a colour of its own: a frame round the square, or, beyond the map, a flag on its edge that points there; on the large map with its name and the steps
  const put: [number, number][] = [], big = mapEl === bigEl, w = rx * 2 + 1, h = ry * 2 + 1, ox = big ? document.documentElement.lang === "en" ? 37 : 25 : 13, oy = big ? 11 : 17;
  for (const q of leadsOf(big ? 9 : 3)) {
    const dx = q.x - p.x, dy = q.y - p.y, label = leadName(q), tint = leadTint(q);
    if (!dx && !dy) continue;
    if (Math.abs(dx) <= rx && Math.abs(dy) <= ry) { const cell = cells[(dy + ry) * w + dx + rx]!; cell.classList.add("errand", tint); cell.title = [cell.title, label].filter(Boolean).join("・"); continue; }
    const far = Math.max(Math.abs(dx) / (rx + 0.5), Math.abs(dy) / (ry + 0.5)), flag = document.createElement("button"), side = Math.abs(dx) / (rx + 0.5) >= Math.abs(dy) / (ry + 0.5);
    // several one way: side by side along the edge, never one upon another
    let X = 50 + dx / far / w * 100, Y = 50 + dy / far / h * 100; const X0 = X, Y0 = Y; for (let k = 1; k < 12 && put.some(([a, b]) => Math.abs(a - X) < ox && Math.abs(b - Y) < oy); k++) { const by = Math.ceil(k / 2) * (k % 2 ? 1 : -1); if (side) Y = Math.max(4, Math.min(96, Y0 + by * oy)); else X = Math.max(4, Math.min(96, X0 + by * ox)); } put.push([X, Y]);
    flag.type = "button"; flag.className = `errandway ${tint}`; flag.style.left = `${X}%`; flag.style.top = `${Y}%`; flag.style.setProperty("--sx", String(-X)); flag.style.setProperty("--sy", String(-Y));
    const arrow = document.createElement("i"); arrow.style.transform = `rotate(${Math.round(Math.atan2(dy, dx) * 180 / Math.PI)}deg)`; flag.append(arrow);
    if (big) { const en = document.documentElement.lang === "en", n = document.createElement("b"); n.textContent = `${label.length > (en ? 12 : 6) ? `${label.slice(0, en ? 11 : 5)}…` : label} ${Math.abs(dx) + Math.abs(dy)}`; flag.append(n); flag.title = goalText1(q); flag.onclick = (e) => { e.stopPropagation(); out(goalText1(q), "sys"); }; } else flag.tabIndex = -1;
    cells.push(flag as unknown as HTMLSpanElement);
  }
  if (mapEl === bigEl) $("headTitle").textContent = tr("地圖　{0}", coordText(p.x, p.y));
  const ground = mapEl.querySelector<HTMLCanvasElement>(":scope > canvas") ?? document.createElement("canvas");
  mapEl.replaceChildren(ground as unknown as HTMLSpanElement, ...cells);
  paintGroundOf(mapEl);
}

/** The painted ground under a map's squares; again whenever the map changes its size (a menu that has just opened has none yet). */
function paintGroundOf(el: HTMLElement): void {
  const c = el.querySelector<HTMLCanvasElement>(":scope > canvas");
  if (c && game && me()) paintSquares(c, game.world, me().x, me().y, el === bigEl ? BIG_X : 3, el === bigEl ? BIG_Y : 2);
}
new ResizeObserver((all) => { for (const e of all) paintGroundOf(e.target as HTMLElement); }).observe(mapEl);
new ResizeObserver(() => paintGroundOf(bigEl)).observe(bigEl);

/** A steady colour for each player, so the same friend always looks the same on the map. */
const PLAYER_COLORS = ["#7fd6b2", "#8fb8ff", "#f2a5c9", "#f5c96b", "#b9a2f5", "#ff9e7a", "#9be07f", "#7fd3e8"];
function playerColor(id: string): string {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PLAYER_COLORS[h % PLAYER_COLORS.length];
}

// ---------- worlds ----------

// 換世界 (owner 2026-12-21: 「換世界時 full screen」): a full-screen curtain like the loading page covers the change of
// world, so the old world's card and buttons never show under the new one; it lifts once the new world is drawn.
let curtainAt = 0, curtainTimer = 0;
// (owner 2026-12-21: 「連線中包括？現在不明顯」) it also stands while a lost link is being made again, with a way out, and when
// an idle player has been let go of a 線上房, as a page to tap to go back in; `sub` is a second line, `button` a choice.
function curtainUp(label: string, opts: { sub?: string; button?: { label: string; run: () => void }; sticky?: boolean; tap?: () => void } = {}): void {
  let c = document.getElementById("curtain");
  if (!c) {
    c = document.createElement("div");
    c.id = "curtain";
    c.className = "veil"; // scripts/splash/veil.css
    c.setAttribute("role", "status");
    c.innerHTML = '<div class="veil-moon"></div><div class="veil-hills"></div><div class="veil-in"><div class="veil-label"></div><p class="msg"></p><div class="veil-bar run"><i></i></div><div class="cu-row"></div></div>';
    document.body.append(c);
  }
  c.querySelector(".veil-label")!.textContent = label;
  const sub = c.querySelector<HTMLElement>(".msg")!;
  sub.textContent = opts.sub ?? "";
  sub.hidden = !opts.sub;
  const row = c.querySelector<HTMLElement>(".cu-row")!;
  row.replaceChildren();
  if (opts.button) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = opts.button.label;
    const run = opts.button.run;
    b.onclick = (e) => { e.stopPropagation(); run(); };
    row.append(b);
  }
  c.querySelector<HTMLElement>(".veil-bar")!.hidden = !!opts.tap;
  c.onclick = opts.tap ? () => opts.tap!() : null;
  c.classList.toggle("tap", !!opts.tap);
  c.classList.remove("done");
  c.hidden = false;
  curtainAt = Date.now();
  clearTimeout(curtainTimer);
  if (!opts.sticky && !opts.tap) curtainTimer = window.setTimeout(curtainDown, 15000); // never stuck behind it
}
function curtainDown(): void {
  const c = document.getElementById("curtain");
  if (!c || c.hidden) return;
  clearTimeout(curtainTimer);
  const wait = Math.max(0, 450 - (Date.now() - curtainAt));
  curtainTimer = window.setTimeout(() => { c.classList.add("done"); curtainTimer = window.setTimeout(() => { c.hidden = true; }, 350); }, wait);
}
/** Cover the screen, let it paint, change world, then lift the curtain. */
function changeWorld(label: string, run: () => void): void {
  curtainUp(label);
  requestAnimationFrame(() => requestAnimationFrame(() => { try { run(); } finally { if (mode === "local") curtainDown(); } }));
}

function openWorld(seed: string, note?: string): void {
  stopNetwork();
  mode = "local";
  ME = LOCAL_ID;
  localSeed = seed;
  const data = loadWorld(seed);
  const oldGen = data ? data.gen ?? 1 : CURRENT_GEN;
  game = data ? Game.upgrade(data) : new Game(seed);
  game.addPlayer(ME, tr("你"));
  session = new LocalSession(game, ME, onEvent, now);
  $("worldLabel").textContent = tr("世界：{0}", seed);
  try { localStorage.setItem("blockverse.last", seed); } catch { /* ignore */ }
  logEl.replaceChildren();
  seen = null;
  loadChat();
  { const b = document.createElement("div"); b.className = "banner"; b.setAttribute("aria-hidden", "true"); logEl.append(b); }
  out(tr("══ 方寸江湖 ══　世界「{0}」", seed), "title");
  if (note) out(note, "sys");
  if (oldGen < 54) { out(tr("天下重新畫過了：江河、群山、大漠、雪原，各處城鎮也搬回了該在的地方，舊的座標不作準了。你的武功、物品和任務都還在。"), "sys"); save(); }
  liveEl.replaceChildren();
  if (!me().character) { startWizard(); showView(view); }
  else {
    wizard = null;
    showView(view);
    out(tr("歡迎回來，{0}。", me().character!.name), "sys");
    showRoom();
    showMain();
    remindBackup();
  }
}

function openWorlds(): void {
  void refreshAiRow();
  const list = $("worldList");
  list.replaceChildren();
  const worlds = listWorlds();
  if (!worlds.length) {
    const p = document.createElement("p"); p.className = "hint"; p.textContent = tr("還沒有已儲存的世界。");
    list.append(p);
  }
  for (const w of worlds) {
    const here = mode !== "guest" && game?.world.seedText === w.seed;
    const row = document.createElement("div"); row.className = here ? "row wrow here" : "row wrow";
    const open = document.createElement("button");
    open.className = "chip grow";
    // the seed, and under it who lives there (the world you are in) or when it was last played
    const name = document.createElement("span"); name.className = "wname"; name.textContent = w.seed;
    const sub = document.createElement("span"); sub.className = "wsub";
    const who = here ? game?.players.get(ME)?.character?.name : undefined;
    sub.textContent = here ? (who ? tr("目前・{0}", who) : tr("目前")) : whenText(w.updated);
    open.append(name, sub);
    open.onclick = () => { closeSheet(); if (!here) changeWorld(tr("前往世界「{0}」……", w.seed), () => openWorld(w.seed)); };
    const del = document.createElement("button");
    del.className = "del"; del.textContent = tr("刪除");
    del.onclick = () => {
      if (del.dataset.confirm) { removeWorld(w.seed); }
      else { del.dataset.confirm = "1"; del.textContent = game?.world.seedText === w.seed && mode !== "guest" ? tr("確定？要重生") : tr("確定？"); }
    };
    row.append(open, del);
    list.append(row);
  }
  roomRows();
  $("worldSheet").hidden = false;
  placeSheet($("worldSheet"));
}

/** When a world was last played, in plain words (今天 14:30, 昨天, 12 月 3 日). */
function whenText(ms: number): string {
  if (!ms) return "";
  const d = new Date(ms), now = new Date();
  const day = (x: Date) => Math.floor((x.getTime() - x.getTimezoneOffset() * 60000) / 86400000);
  const gap = day(now) - day(d);
  const hm = `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  if (gap <= 0) return tr("今天 {0}", hm);
  if (gap === 1) return tr("昨天 {0}", hm);
  return tr("{0} 月 {1} 日", d.getMonth() + 1, d.getDate());
}

/** 多人房間 in the ☰ sheet (owner 2026-12-15: worlds and rooms are the same kind of thing, so they sit together). */
function roomRows(): void {
  const list = $("roomList");
  list.replaceChildren();
  const button = (label: string, cls: string, onTap: () => void) => {
    const b = document.createElement("button");
    b.className = `chip ${cls}`; b.type = "button"; b.textContent = label;
    b.onclick = () => { closeSheet(); onTap(); };
    return b;
  };
  const row = (...els: HTMLElement[]) => { const r = document.createElement("div"); r.className = "row"; r.append(...els); list.append(r); };
  if (mode !== "local") {
    const info = document.createElement("p"); info.className = "hint";
    info.textContent = game.public ? tr("你在公開世界（不用密碼，最多 {0} 人）。", 50) : tr("你在房間 {0}（密碼 {1}）{2}", roomCode, roomPass, online ? tr("，開在伺服器上") : mode === "host" ? tr("，開在你的手機上") : "");
    list.append(info);
    row(button(tr("誰在"), "", () => run("who")), button(tr("離開房間"), "back", () => run("leave")));
    return;
  }
  const server = !!roomServer();
  // the two everyday ways side by side, the rarer ones smaller under them, then rooms you have been in
  // the public world first (owner 2026-12-18): no password, for chatting and the 意見箱
  if (server) row(button(tr("公開世界（聊天・意見箱）"), "primary grow", () => run("online public")));
  row(...(server ? [button(tr("開房間"), "grow", () => run("online new"))] : []), button(tr("加入房間…"), "grow", () => openJoin("join")));
  if (server) {
    const r = document.createElement("div"); r.className = "row minor";
    r.append(button(tr("自訂密碼開房…"), "ghost", () => openJoin("online")), button(tr("用手機開房（不經伺服器）"), "ghost", () => run("host")));
    list.append(r);
  }
  // rooms you have been in: on the server, then on phones
  const kept = [...onlineRooms().map((r) => ({ code: r.code, online: true })), ...listRooms().map((r) => ({ code: r.code, online: false }))];
  for (const r of kept.slice(0, 10)) {
    const del = document.createElement("button");
    del.className = "del"; del.textContent = tr("忘記");
    del.onclick = () => {
      if (!del.dataset.confirm) { del.dataset.confirm = "1"; del.textContent = tr("確定？"); return; }
      if (r.online) { try { localStorage.setItem("blockverse.online", JSON.stringify(onlineRooms().filter((x) => x.code !== r.code))); } catch { /* ignore */ } }
      else deleteRoom(r.code);
      roomRows();
    };
    const open = button(tr("房間 {0}{1}", r.code, r.online ? "" : tr("（手機直連）")), "grow", () => run(r.online ? `online ${r.code}` : `join ${r.code}`));
    open.classList.add("wrow-open");
    const r2 = document.createElement("div"); r2.className = "row wrow"; r2.append(open, del); list.append(r2);
  }
}

/**
 * Delete a saved world. Deleting the world you are in ends it for good: your character goes with it and you are
 * reborn in a new world (a new seed, character creation again); it is never saved back.
 */
function removeWorld(seed: string): void {
  const current = mode !== "guest" && game?.world.seedText === seed;
  deleteWorld(seed);
  try { localStorage.removeItem(`blockverse.chat.${seed}`); localStorage.removeItem(`blockverse.seen.${seed}`); } catch { /* ignore */ }
  if (!current) { openWorlds(); return; }
  stopRepeat();
  stopNetwork();
  const fresh = randomSeed();
  closeSheet();
  changeWorld(tr("重生於新世界「{0}」……", fresh), () => openWorld(fresh, tr("世界「{0}」已經刪除，你的角色也隨之消逝。你在新世界「{1}」重新出生。", seed, fresh)));
}

function closeSheet(): void { $("worldSheet").hidden = true; }

// ---------- multiplayer ----------

function stopNetwork(): void {
  void keepAwake(false);
  if (session && mode !== "local") session.close();
  stopNet?.();
  stopNet = null;
  roomCode = "";
  online = false;
}

// ---------- 線上房: rooms on the room server (always on; the world lives there) ----------

const ONLINE_KEY = "blockverse.online";
function onlineRooms(): { code: string; pass: string }[] {
  try { const l = JSON.parse(localStorage.getItem(ONLINE_KEY) ?? "[]"); return Array.isArray(l) ? l : []; } catch { return []; }
}
function keepOnlineRoom(code: string, pass: string): void {
  try { localStorage.setItem(ONLINE_KEY, JSON.stringify([{ code, pass }, ...onlineRooms().filter((r) => r.code !== code)].slice(0, 10))); } catch { /* full */ }
}

function onlineCmd(c: { op: "list" | "new" | "join" | "server"; code?: string; pass?: string; url?: string }): void {
  if (c.op === "server") {
    if (!/^https?:\/\/[\w.-]+(?::\d+)?\/?$/i.test(c.url ?? "")) { out(tr("網址要像 https://blockverse.名字.workers.dev"), "err"); return; }
    try { localStorage.setItem("blockverse.server", c.url!); } catch { /* ignore */ }
    out(tr("線上房伺服器設為 {0}。", c.url!), "good");
    return;
  }
  if (c.op === "list") {
    const rooms = onlineRooms();
    out(tr("線上房（房間開在伺服器上，誰都不在也不會停）：\n  online new [密碼]　開一間\n  online <房號> <密碼>　加入\n{0}",
      rooms.length ? rooms.map((r) => tr("  去過：{0}", r.code)).join("\n") : tr("  （還沒去過）")), "box");
    if (!roomServer()) out(tr("伺服器還沒設定好。"), "sys");
    return;
  }
  if (c.op === "new") {
    const code = newRoomCode();
    const pass = c.pass || newRoomCode().slice(0, 4);
    joinOnline(code, pass, { pass, seed: game.world.seedText });
    return;
  }
  joinOnline(c.code!, c.pass ?? onlineRooms().find((r) => r.code === c.code)?.pass ?? "", null);
}

/** Go into a room on the server (making it with `create`). Your character there is a new one, or bring yours. */
function joinOnline(code: string, pass: string, create: { pass: string; seed: string } | null): void {
  void loadAllLocales(); // names from players of every language
  if (mode !== "local") { out(tr("請先 leave 離開現在的房間。"), "err"); return; }
  if (!roomServer()) { out(tr("線上房的伺服器還沒設定好。"), "err"); return; }
  save();
  out(create ? tr("正在伺服器上開房……") : tr("正在連去線上房 {0}……", code), "sys");
  if (rejoin?.code === code) reconnectCurtain(code);
  else curtainUp(code === "public" ? tr("前往公開世界……") : create ? tr("正在開房……") : tr("前往房間 {0}……", code));
  const uid = guestUid();
  const name = me().character?.name ?? tr("旅人");
  const token = rejoin;
  stopNet = joinServerRoom(code, create, (link) => {
    mode = "guest";
    online = true;
    roomCode = code;
    roomPass = pass;
    ME = uid;
    keepOnlineRoom(code, pass);
    session = new GuestSession(link, uid, name, onEvent, pass, undefined, uidKey());
    if (create) out(tr("房間開好了。\n房號：{0}　密碼：{1}\n把房號和密碼給朋友，他們在 ☰ →「多人房間」→「加入房間」填上就能進來。大家都下線了房間也還在，下次在 ☰ 的「多人房間」按那個房間就行。", code, pass), "good");
  }, (msg) => {
    stopNet = null;
    if (token !== rejoin) { curtainDown(); return; }
    out(msg, "err");
    if (rejoin?.code === code && rejoin.left-- > 0) {
      const r = rejoin;
      reconnectCurtain(code, msg);
      setTimeout(() => { if (rejoin === r && mode === "local") joinOnline(code, pass, null); }, 3000);
    } else curtainDown();
  });
}

/** A copy of a save where one player id is another (every string equal to it, as a value or a key). */
function renameId<T>(v: T, from: string, to: string): T {
  const walk = (x: unknown): unknown => {
    if (x === from) return to;
    if (Array.isArray(x)) return x.map(walk);
    if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, y]) => [k === from ? to : k, walk(y)]));
    return x;
  };
  return walk(v) as T;
}

/**
 * Open a shared room from the world you are in. The room's world is a copy of it, with your character under your
 * browser's id (so it is yours in the room whoever hosts it); your own world goes on as it was.
 */
function startHosting(pass?: string): void {
  if (mode !== "local") { out(mode === "host" ? tr("你已經開了房，房號：{0}　密碼：{1}", roomCode, roomPass) : tr("你現在在別人的房間，請先 leave。"), "err"); return; }
  if (!peerAvailable()) { out(tr("這個環境無法使用點對點連線。請改用「開房間」（經伺服器），或在一般瀏覽器開這個遊戲。"), "err"); return; }
  if (!me().character) { out(tr("請先建立角色。"), "err"); return; }
  save();
  const uid = guestUid();
  const code = newRoomCode();
  const word = pass || newRoomCode().slice(0, 4);
  const g = Game.load(renameId(game.save(), LOCAL_ID, uid));
  openHost(code, word, g, uid);
  out(tr("房間已經開好（開在你的手機上）。\n房號：{0}　密碼：{1}\n朋友在 ☰ →「多人房間」→「加入房間」填上就能進來。", code, word), "good");
  out(tr("房間的世界是從你現在的世界複製出來的，之後和你的單機世界分開。每個加入過的人都會存一份：你離線了，朋友照樣可以繼續玩；之後誰先上線，誰就重新開房，房號密碼不變。"), "sys");
  out(tr("手機要留意：切去其他 App 或鎖機，你的連線會斷，房間會自動交給下一位朋友。開房時螢幕會保持不關。"), "sys");
}

/** Host a room (a new one, or one taken over / opened again from your own copy). */
function openHost(code: string, pass: string, g: Game, uid: string): void {
  void loadAllLocales(); // names from players of every language
  stopNetwork();
  game = g;
  ME = uid;
  game.addPlayer(ME, me()?.name ?? tr("你"));
  if (me().away) game.apply({ type: "presence", player: ME, online: true }, now());
  const hs = new HostSession(game, ME, onEvent, now, pass);
  // all the guests that were away are marked so (they rejoin by themselves)
  for (const p of game.players.values()) if (p.id !== ME && p.character && !p.away) game.apply({ type: "presence", player: p.id, online: false }, now());
  stopNet = hostRoom(code, (link) => hs.accept(link),
    (msg) => { out(msg, "err"); leaveRoom(); },
    // someone else holds the code: the room was handed over while you were away (join them), or the last host's
    // link has not let go of it yet (try again shortly)
    (wasOpen) => {
      save();
      stopNetwork();
      mode = "local";
      if (wasOpen) { out(tr("房間已經由別人接手，你改為加入。"), "sys"); startJoin(code, pass); return; }
      if (++takeTries > 12) { takeTries = 0; out(tr("房號 {0} 一直被佔用，暫時開不了。稍後再打 join {0} 試試。", code), "err"); openWorld(localSeed); return; }
      out(tr("房號還沒有放出來，稍後再試……"), "sys");
      setTimeout(() => { if (mode === "local") startJoin(code, pass); }, 5000);
    });
  session = hs;
  mode = "host";
  roomCode = code;
  roomPass = pass;
  rejoin = null;
  save();
  updateLabel();
  void keepAwake(true);
  logEl.replaceChildren();
  seen = null;
  loadChat();
  out(tr("══ 開房中 {0} ══　世界「{1}」", code, game.world.seedText), "title");
  if (me().character) { showRoom(); showMain(); }
}

/** Join a room by code (and password). If nobody is hosting it and you keep a copy, you open it yourself. */
function startJoin(code: string, pass?: string): void {
  void loadAllLocales(); // names from players of every language
  if (mode !== "local") { out(tr("請先 leave 離開現在的房間。"), "err"); return; }
  // one word for both kinds of room: a 線上房 you have been in goes to the server
  const onlineKept = onlineRooms().find((r) => r.code === code);
  if (onlineKept && roomServer()) { joinOnline(code, pass ?? onlineKept.pass, null); return; }
  if (!peerAvailable()) { out(tr("這個環境無法使用點對點連線。請改用「開房間」（經伺服器），或在一般瀏覽器開這個遊戲。"), "err"); return; }
  save();
  const kept = loadRoom(code);
  const word = pass ?? kept?.pass ?? "";
  out(tr("正在連去房 {0}……", code), "sys");
  const uid = kept?.me ?? guestUid();
  const name = me().character?.name ?? tr("旅人");
  const mine = kept?.save.players.find((p) => p.id === uid);
  const token = rejoin;
  stopNet = joinRoom(code, (link) => {
    mode = "guest";
    roomCode = code;
    roomPass = word;
    ME = uid;
    session = new GuestSession(link, uid, name, onEvent, word, mine?.character ? mine : undefined, uidKey());
  }, (msg, missing) => {
    stopNet?.(); stopNet = null;
    if (token !== rejoin) return; // stopped meanwhile
    // nobody hosts it now: open it from your own copy
    if (missing && kept) { out(tr("房 {0} 現在沒有人開，你用自己存的那一份重新開房。", code), "sys"); openHost(code, kept.pass, Game.upgrade(kept.save), kept.me); return; }
    // no friend's room by that code: perhaps it is a 線上房
    if (missing && !kept && roomServer() && token === null) { joinOnline(code, word, null); return; }
    out(msg, "err");
    if (rejoin?.code === code && rejoin.left-- > 0) { out(tr("稍後再試……"), "sys"); const r = rejoin; setTimeout(() => { if (rejoin === r && mode === "local") startJoin(code, word); }, 3000); }
  });
}

function guestReady(): void {
  curtainDown();
  game = session.game();
  takeTries = 0;
  save();
  updateLabel();
  logEl.replaceChildren();
  seen = null;
  loadChat();
  rejoin = null;
  out(game.public ? tr("══ 公開世界 ══") : tr("══ 已加入房 {0} ══　世界「{1}」", roomCode, game.world.seedText), "title");
  // the public world is for talking (owner 2026-12-18): say what it is, and where bug reports and ideas go
  if (game.public) out(tr("這裡是公開世界，主要給大家聊天交朋友（同時最多 {0} 人）。按上面的「聊天」就能跟大家說話。\n青石鎮廣場中間的老榕樹上掛著意見箱：只有那個箱子是收 bug、修正和改善意見的，開發者會定期來看、在字條下面回覆。其他世界的同一個箱子只是留言箱。", 50), "sys");
  if (game.public) out(tr("你離線幾分鐘以後，角色會留在鎮上像其他人一樣過日子：別人可以跟他說話、比試、送他東西，但不能殺他或拿走什麼。不想的話，到「更多」改。"), "sys");
  if (game.public && game.minds) out(tr("這裡的人有時會說出沒有寫在劇情裡的話，前面有「✧ AI」：那是由 Cloudflare 的 AI 按他的性情想出來的虛構回應，不可作真實參考。你對他們說的話可能會送去 Cloudflare 處理，也可能留在這個世界，請不要寫個人資料。伺服器會數有多少人來、走到哪一步，只計數，不記名。"), "sys");
  // the top bar and map are the room's now, not your own world's (owner 2026-12-15: the old character showed while making a new one)
  updateStatus();
  drawMap();
  const p = game.players.get(ME)!;
  if (p.character) {
    // whoever had been asked for a name in a world of his own is asked no more (three browsers in one world, 2026-12-31: one who only ever played the public world came back to it without map, keys or a way to walk)
    if (wizard) { wizard = null; cmdEl.placeholder = tr("輸入指令，例如 look、dig e、help"); showView(view); }
    if (p.news?.length) out(tr("你離線的時候：") + p.news.map((x) => `\n・${deedText(x, true)}`).join(""), "good tale");
    out(tr("歡迎回來，{0}。", p.character.name), "sys");
    showRoom();
    showMain();
    return;
  }
  if (game.public) {
    // the public world takes new characters only (owner 2026-12-18)
    out(tr("公開世界只能建立新角色（單機角色不能帶進來）。"), "sys");
    setChips([
      { label: tr("建立新角色"), cls: "primary", onTap: startWizard },
      { label: tr("離開"), cls: "back", onTap: leaveRoom },
    ]);
    return;
  }
  out(tr("你在這個世界還沒有角色。可以把單機世界的角色帶進來（要經過驗證），或者建立新角色。"), "sys");
  setChips([
    { label: tr("帶入單機角色"), cls: "primary", onTap: bringCharacter },
    { label: tr("建立新角色"), onTap: startWizard },
    { label: tr("離開"), cls: "back", onTap: leaveRoom },
  ]);
}

function bringCharacter(): void {
  if (mode !== "guest" || !(session instanceof GuestSession)) { out(tr("要先 join 朋友的房間，才能帶入角色。"), "err"); return; }
  if (game.players.get(ME)?.character) { out(tr("你在這個世界已經有角色。"), "err"); return; }
  const data = loadWorld(localSeed);
  const claim = data?.players.find((p) => p.id === LOCAL_ID);
  if (!data || !claim?.character) { out(tr("你的單機世界「{0}」還沒有角色。", localSeed), "err"); return; }
  out(tr("正在評定「{0}」……（看看能力有沒有超出經驗所容許的上限）", claim.character.name), "sys");
  session.requestImport({ seed: data.seed, gen: data.gen ?? 1, playerId: LOCAL_ID, journal: [], claim });
}

function who(): void {
  const names = [...game.players.values()].filter((p) => p.character).map((p) => p.character!.name + (p.id === ME ? tr("（你）") : p.gone ? tr("（離線）") : p.stand ? tr("（離線・留在鎮上）") : p.away ? tr("（斷線）") : ""));
  const where = mode === "local" ? tr("單機") : mode === "host" ? tr("你開的房間 {0}", roomCode) : roomName(roomCode);
  out(tr("{0}：{1}", where, names.join("、") || tr("沒有人")), "box");
}

function leaveRoom(): void {
  if (mode === "local") { out(tr("你現在在自己的世界。"), "sys"); return; }
  if (mode === "host") {
    save(); // your copy of the room stays, so it can be opened again
    stopNetwork();
    mode = "local";
    changeWorld(tr("回到自己的世界……"), () => openWorld(localSeed, tr("你離開了房間，回到自己的世界。房間交給還在的朋友；之後可以在 ☰ 的「多人房間」再進去。")));
    return;
  }
  backHome(tr("已經離開房間。"));
}

// A phone puts the page to sleep when you switch apps or lock the screen, and the link to the room breaks. A guest
// tries to rejoin the same room by itself (the host keeps your character there); a host keeps the screen awake.
let rejoin: { code: string; left: number } | null = null;
const REJOIN_TRIES = 20;
/** The link to the host broke. Whoever is next in the room's order takes over (from their own copy); the others try
 *  to join again a little later, by which time the room is back under the same code. */
/** The curtain while a lost link is made again: which room, how many more tries, and a way to stop waiting. */
function reconnectCurtain(code: string, why?: string): void {
  curtainUp(tr("連線中斷，正在重新連線……"), {
    sub: (why ? why + "\n" : "") + tr("{0}・還會再試 {1} 次", roomName(code), Math.max(0, rejoin?.left ?? 0)), sticky: true,
    button: { label: tr("不等了，回自己的世界"), run: () => { rejoin = null; stopNetwork(); curtainDown(); updateLabel(); updateStatus(); out(tr("不再重連。要回房間，可以在 ☰ 的「多人房間」再進去。"), "sys"); } },
  });
}

function lostHost(): void {
  const code = roomCode, pass = roomPass;
  if (mode !== "guest") return;
  if (online) {
    // the server is always there: just connect again
    save();
    if (!rejoin || rejoin.code !== code) rejoin = { code, left: REJOIN_TRIES };
    backHome(tr("和伺服器的連線斷了，正在重連線上房 {0}……（打其他指令就停止）", code));
    reconnectCurtain(code);
    updateLabel(); updateStatus();
    const r = rejoin;
    const go = () => { if (rejoin === r && mode === "local") joinOnline(code, pass, null); };
    if (document.hidden) document.addEventListener("visibilitychange", function once() { if (!document.hidden) { document.removeEventListener("visibilitychange", once); setTimeout(go, 500); } });
    else setTimeout(go, 2000);
    return;
  }
  const order = session instanceof GuestSession ? session.order : [];
  const place = Math.max(1, order.indexOf(ME)); // 1 = next in line
  save();
  if (!rejoin || rejoin.code !== code) rejoin = { code, left: REJOIN_TRIES };
  backHome(tr("和房主的連線斷了，房 {0} 正在交給下一位……（打其他指令就停止）", code));
  reconnectCurtain(code);
  updateLabel(); updateStatus();
  const r = rejoin;
  const go = () => { if (rejoin === r && mode === "local") startJoin(code, pass); };
  const wait = place === 1 ? 1500 : 1500 + (place - 1) * 5000;
  if (document.hidden) document.addEventListener("visibilitychange", function once() { if (!document.hidden) { document.removeEventListener("visibilitychange", once); setTimeout(go, 500); } });
  else setTimeout(go, wait);
}

let wakeLock: { release(): Promise<void> } | null = null;
async function keepAwake(on: boolean): Promise<void> {
  try {
    if (on && !wakeLock && !document.hidden) wakeLock = await (navigator as unknown as { wakeLock?: { request(t: string): Promise<{ release(): Promise<void> }> } }).wakeLock?.request("screen") ?? null;
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { wakeLock = null; }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && mode === "host") { wakeLock = null; void keepAwake(true); } });

function backHome(msg: string): void {
  if (mode !== "guest") return;
  mode = "local";
  openWorld(localSeed);
  out(msg, "sys");
}

function updateLabel(): void {
  $("worldLabel").textContent = rejoin && mode === "local" ? tr("斷線中，正在重連房 {0}……", rejoin.code)
    : mode === "local" ? tr("世界：{0}", game.world.seedText)
    : mode === "host" ? tr("開房中 {0}｜{1}", roomCode, game.world.seedText) : tr("房 {0}｜{1}", roomCode, game.world.seedText);
}

// ---------- walking: the arrow keys on the page, a drag anywhere, map taps, a keyboard's arrows ----------

let walkTimer = 0, heading: DirId | null = null;
/** Walk that way, and keep walking while it is held. */
function head(dir: DirId | null): void {
  if (dir === heading) return;
  heading = dir; clearInterval(walkTimer);
  for (const b of document.querySelectorAll<HTMLElement>("#pad [data-dir]")) b.classList.toggle("held", b.dataset.dir === dir);
  const blind = (): boolean => { const p = me(), d = dir && DIRS[dir]; return !!d && wary(p.x + d.dx, p.y + d.dy); }; // (an untried plank, or the next patch of sand, wants a tap of its own)
  if (dir) { step(dir); walkTimer = window.setInterval(() => { if (heading && !blind() && !document.querySelector(`#pad .shut[data-dir=${heading}]`)) step(heading); }, 300); } // against a wall once is enough
}
function stopWalk(): void { heading = null; clearInterval(walkTimer); document.querySelectorAll("#pad .held").forEach((b) => b.classList.remove("held")); }
function step(dir: DirId): void {
  if (wizard || !game?.players.get(ME)?.character) return;
  run(dir);
}
{ // the arrows: a finger may slide from one to another without letting go
  const pad = $("pad");
  const at = (e: PointerEvent): void => { const b = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("#pad [data-dir]"); if (b) head(b.dataset.dir as DirId); };
  pad.addEventListener("pointerdown", (e) => { e.preventDefault(); stopWalk(); try { pad.setPointerCapture(e.pointerId); } catch { /* ignore */ } at(e); });
  pad.addEventListener("pointermove", (e) => { if (heading) at(e); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(ev, stopWalk);
  pad.addEventListener("pointerup", (e) => { try { if (e.pointerType !== "touch" || localStorage.getItem("blockverse.dragtold")) return; localStorage.setItem("blockverse.dragtold", "1"); } catch { return; } out(tr("（不用按鍵也行：在畫面任何地方按住一拉，就往那邊走。方向鍵可以在 ☰ 關掉。）"), "sys"); });
  pad.addEventListener("touchend", (e) => e.preventDefault(), { passive: false });
  pad.addEventListener("contextmenu", (e) => e.preventDefault());
}
/** A drag that begins anywhere on the page walks that way, as phone games have it (owner 2026-12-24: 「有無可能好似有 d app，隨意一個地方拉？」): a ring comes up
 *  under the finger and trails after it. A tap is still a tap. Where the words are longer than their place a plain swipe scrolls them, and a finger held still a moment first walks. */
{ const ring = $("ring"), knob = ring.firstElementChild as HTMLElement, START = 14, REACH = 46;
  let from: { id: number; x: number; y: number; on: boolean; scrolls: boolean; still: number } | null = null, justDragged = 0;
  const drag = (x: number, y: number): boolean => {
    if (!from) return false;
    let dx = x - from.x, dy = y - from.y, far = Math.hypot(dx, dy);
    if (!from.on) {
      if (far < START) return false;
      if (from.scrolls) { clearTimeout(from.still); from = null; return false; }
      from.on = true; stopWalk(); document.body.classList.add("dragging"); ring.hidden = false;
    }
    if (far > REACH) { const k = 1 - REACH / far; from.x += dx * k; from.y += dy * k; dx = x - from.x; dy = y - from.y; far = REACH; }
    ring.style.transform = `translate(${from.x}px, ${from.y}px)`; knob.style.transform = `translate(${dx}px, ${dy}px)`;
    if (far >= START) head(Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "e" : "w") : dy > 0 ? "s" : "n");
    return true;
  };
  const end = (): void => { if (!from) { ring.hidden = true; return; } clearTimeout(from.still); if (from.on) { justDragged = Date.now(); stopWalk(); } from = null; ring.hidden = true; document.body.classList.remove("dragging"); };
  const held = (e: TouchEvent): void => { const t = e.touches[0]; if (from && t && drag(t.clientX, t.clientY) && e.cancelable) e.preventDefault(); };
  document.addEventListener("pointerdown", (e) => {
    end(); const t = e.target as HTMLElement;
    if (e.pointerType === "mouse" || !e.isPrimary || !walking() || view !== "here" || (!$("popup").hidden && bigEl.hidden) || !(t.closest("#bigmap") || (t.closest("#app") && !t.closest(".popup"))) || t.closest("input, textarea, #pad, #log, #chat, [class*=sheet]")) return;
    // (a long word scrolls within itself, not the strip it lies on: a pull at it walked; owner 2026-12-26: 「對話想下拉，又變成走路」)
    const longer = (b: HTMLElement | null): boolean => !!b && b.scrollHeight > b.clientHeight + 6, onWords = !!t.closest("#live > *"), scrolls = onWords || longer(t.closest<HTMLElement>("#scene"));
    const f = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, scrolls, still: 0 }; from = f;
    // the ring under the finger says that a pull walks now. (170 ms was less than a finger rests before a slow scroll: the place was left, and with it all one was reading; owner 2026-12-26: 「很多地方 scroll 會消失」)
    if (scrolls && !onWords) f.still = window.setTimeout(() => { f.scrolls = false; ring.hidden = false; ring.style.transform = `translate(${f.x}px, ${f.y}px)`; knob.style.transform = ""; }, 450);
    t.addEventListener("touchmove", held, { passive: false }); // the word under the finger may be gone after the first step, and its touches with it
    t.addEventListener("touchend", end); t.addEventListener("touchcancel", end);
  }, true);
  document.addEventListener("pointermove", (e) => { if (from?.id === e.pointerId) drag(e.clientX, e.clientY); }, true);
  document.addEventListener("pointerup", (e) => { if (from?.id === e.pointerId) end(); }, true);
  document.addEventListener("pointercancel", (e) => { if (from?.id === e.pointerId) end(); }, true);
  document.addEventListener("click", (e) => { if (Date.now() - justDragged < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
}

// the map: tap a square and you walk there by yourself (a path round walls and water, one step at a time, each
// step a normal move); tap yourself to look. A finger that slides off does nothing. Any other command stops the walk.
let mapTouch: { dx: number; dy: number; x: number; y: number } | null = null;
const MAP_SLOP = 12;
bigEl.addEventListener("pointerdown", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>("span[data-dx]");
  if (!t) return;
  e.preventDefault();
  stopWalk();
  t.classList.add("touch");
  // keep the finger's events on the map even if the squares are redrawn under it
  try { bigEl.setPointerCapture(e.pointerId); } catch { /* ignore */ }
  mapTouch = { dx: Number(t.dataset.dx), dy: Number(t.dataset.dy), x: e.clientX, y: e.clientY };
});
// Doing things from the map without going back to the buttons (owner 2026-12-17): tap yourself opens 眼前 (看 first)
// over the map; hold a square (MAP_HOLD) for what can be done to it. People are met in the text (the scene's pills).
const MAP_HOLD = 450;
let holdTimer = 0;
function endMapTouch(fire: boolean): void {
  const t = mapTouch;
  mapTouch = null;
  clearTimeout(holdTimer);
  document.querySelectorAll(".minimap .touch").forEach((x) => x.classList.remove("touch"));
  if (!t || !fire) return;
  if (!t.dx && !t.dy) { hereMenu(); return; }
  const p = me();
  const x = p.x + t.dx, y = p.y + t.dy;
  walkTo(x, y);
}
bigEl.addEventListener("pointermove", (e) => {
  if (mapTouch && Math.hypot(e.clientX - mapTouch.x, e.clientY - mapTouch.y) > MAP_SLOP) endMapTouch(false);
});
bigEl.addEventListener("pointerdown", () => {
  clearTimeout(holdTimer);
  holdTimer = window.setTimeout(() => {
    const t = mapTouch;
    if (!t) return;
    mapTouch = null;
    document.querySelectorAll(".minimap .touch").forEach((x) => x.classList.remove("touch"));
    try { navigator.vibrate?.(15); } catch { /* ignore */ }
    if (!t.dx && !t.dy) hereMenu(); else squareMenu(t.dx, t.dy);
  }, MAP_HOLD);
});
/** 眼前 as a menu over the map. */
function hereMenu(): void {
  tapLabel = ""; tapCls = "";
  menuTitle = tr("眼前");
  setChips([...mainChips(), ...footChips(me()).map((c) => ({ ...c, cls: c.cls?.replace("foot", "").trim() }))]);
}
/** What can be done to one square of the map: walk there, dig it, or look that way. */
function squareMenu(dx: number, dy: number): void {
  const p = me();
  const x = p.x + dx, y = p.y + dy;
  const tile = game.world.get(x, y);
  const def = C.tiles.get(tile);
  const room = describeRoom(game.world, x, y, sceneOn(x, y));
  const near = Math.abs(dx) + Math.abs(dy) === 1;
  const dir = (Object.entries(DIRS) as [DirId, { dx: number; dy: number }][]).find(([, v]) => v.dx === dx && v.dy === dy)?.[0];
  void dir;
  const list: Chip[] = [];
  if (canStep(p, tile)) list.push({ label: tr("走過去"), onTap: () => { walkTo(x, y); showMain(); } });
  if (near && dir && !game.world.isTown(x, y) && (def?.hardness ?? 0) > 0) list.push({ label: tr("挖這格"), onTap: () => { run(`dig ${dir}`); squareMenu(dx, dy); } });
  list.push({ label: tr("看那邊"), onTap: () => { out(`【${room.title}】`, "title").dataset.kind = artKind(x, y); if (room.desc) out(room.desc); const folk = game.npcsAt(x, y).map((n) => n.def.name); if (folk.length) out(tr("那裡有：{0}", folk.join("、")), "sys"); showMain(); } });
  tapLabel = ""; tapCls = "";
  menuTitle = room.title || def?.name || "";
  setChips(list);
}

bigEl.addEventListener("pointerup", () => endMapTouch(true));
bigEl.addEventListener("pointercancel", () => endMapTouch(false));
// iPhone zooms on a quick second tap: the map never zooms (the page has touch-action: manipulation)
bigEl.addEventListener("dblclick", (e) => e.preventDefault());
bigEl.addEventListener("touchend", (e) => e.preventDefault(), { passive: false });
// a quick second tap anywhere else (the strip around the map, the 按鈕 button, the chips) must not zoom the page either
// (owner 2026-12-15: "double click 地圖又會放大"): the second touch's default is dropped and a button still gets its tap
// (a swipe is left alone: it scrolls, and must not press the button it ends on)
let lastTouchEnd = 0, touchX = 0, touchY = 0;
document.addEventListener("touchstart", (e) => { touchX = e.touches[0]?.clientX ?? 0; touchY = e.touches[0]?.clientY ?? 0; }, { passive: true });
document.addEventListener("touchend", (e) => {
  const t = e.target as HTMLElement;
  const c = e.changedTouches[0];
  const moved = !!c && Math.abs(c.clientX - touchX) + Math.abs(c.clientY - touchY) > 10;
  const quick = e.timeStamp - lastTouchEnd < 400;
  lastTouchEnd = e.timeStamp;
  if (moved || !quick || e.defaultPrevented || t.closest("input, textarea, select")) return;
  e.preventDefault();
  t.closest<HTMLElement>("button, [role=button]")?.click();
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
  typedNow = true;
  try { run(line); } finally { typedNow = false; }
});
$("menuBtn").onclick = openWorlds;

// ---------- 進度備份 (client/backup.ts) ----------
/** What would be backed up: this world of one's own, or from inside a room the one last played. */
const ownWorld = (): SaveData | null => (mode === "local" ? (me()?.character ? game.save() : null) : loadWorld(localSeed));
const heroOf = (s: SaveData): string => { const p = s.players.find((x) => x.character); return p?.character ? tr("{0}（{1}）・經驗 {2}", p.character.name, s.seed, p.martial?.exp ?? 0) : tr("還沒有角色（{0}）", s.seed); };
let codeReady: Promise<string> | null = null;
function openBackup(): void {
  const s = ownWorld();
  let mine: Backup["me"], been: string[] | undefined;
  try { const uid = localStorage.getItem("blockverse.uid"), key = localStorage.getItem("blockverse.key"); if (uid && key) mine = { uid, key }; been = JSON.parse(localStorage.getItem(`blockverse.seen.${s?.seed}`) ?? "[]"); } catch { /* ignore */ }
  // made ready before the tap: a phone lets a page copy or share only straight after one
  $("saveWhat").textContent = [s ? heroOf(s) : "", mine ? tr("公開世界的身分") : ""].filter(Boolean).join(tr("、")) || tr("現在沒有進度可以備份。");
  for (const id of ["saveFile", "saveCopy"]) $<HTMLButtonElement>(id).disabled = !s && !mine;
  codeReady = s || mine ? pack({ v: 1, at: Date.now(), ...(s ? { save: s } : {}), ...(been?.length ? { seen: been } : {}), ...(mine ? { me: mine } : {}) }) : null;
  $<HTMLTextAreaElement>("saveText").value = "";
  $("saveNote").textContent = "";
  delete $("saveLoad").dataset.sure;
  $("saveSheet").hidden = false;
  placeSheet($("saveSheet"));
}
const saveNote = (t: string): void => { $("saveNote").textContent = t; $("saveNote").scrollIntoView({ block: "nearest" }); };
$("backupBtn").onclick = openBackup;
$("saveClose").onclick = () => { $("saveSheet").hidden = true; };
$("saveCopy").onclick = async () => {
  const code = await codeReady;
  if (!code) return;
  try { await navigator.clipboard.writeText(code); saveNote(tr("複製好了（{0} KB）。貼到備忘錄或電郵裡收著。", Math.ceil(code.length / 1024))); }
  catch { const t = $<HTMLTextAreaElement>("saveText"); t.value = code; t.focus(); t.select(); saveNote(tr("這裡不讓自動複製。進度碼已經放在框裡並選好，長按就能複製。")); }
};
$("saveFile").onclick = async () => {
  const code = await codeReady;
  if (!code) return;
  const name = `fangcun-${new Date().toISOString().slice(0, 10)}.txt`, file = new File([code], name, { type: "text/plain" });
  // a phone's own share sheet can put it into 檔案 or a mail; elsewhere, or where the page may not, a plain download
  if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); saveNote(tr("收好「{0}」，要用時在這裡選它讀回。", name)); return; } catch (e) { if ((e as DOMException)?.name === "AbortError") return; }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file); a.download = name; a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
  saveNote(tr("收好「{0}」，要用時在這裡選它讀回。", name) + tr("沒有下載的話，請改用「複製進度碼」。"));
};
$("savePick").onclick = () => $("savePicker").click();
$<HTMLInputElement>("savePicker").onchange = async (e) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (f && f.size < 8_000_000) { $<HTMLTextAreaElement>("saveText").value = await f.text(); void restore(); }
  (e.target as HTMLInputElement).value = "";
};
$("saveText").addEventListener("input", () => { delete $("saveLoad").dataset.sure; });
$("saveLoad").onclick = () => void restore();
/** Read one back. Asked again first where it would take the place of a world that is here. */
async function restore(): Promise<void> {
  const b = await unpack($<HTMLTextAreaElement>("saveText").value), go = $("saveLoad");
  if (!b) { saveNote(tr("這不是完整的進度碼。請整段貼上，從 FCJH 開頭到最後一個字。")); return; }
  const w = b.save, takeMe = (): void => { if (b.me) try { localStorage.setItem("blockverse.uid", b.me.uid); localStorage.setItem("blockverse.key", b.me.key); } catch { /* the world itself is in */ } };
  if (!w) { takeMe(); saveNote(tr("公開世界的身分讀回來了。再進公開世界，就是你原來的角色。")); return; }
  const old = mode === "local" && game.world.seedText === w.seed ? ownWorld() : loadWorld(w.seed);
  if (old?.players.some((p) => p.character) && go.dataset.sure !== w.seed) {
    go.dataset.sure = w.seed;
    saveNote(tr("備份：{0}\n這裡現有的：{1}\n讀回會蓋掉現有的。確定的話，再按一次「讀回」。", heroOf(w), heroOf(old)));
    return;
  }
  try { Game.upgrade(structuredClone(w)); } catch { saveNote(tr("這份備份讀不出來，沒有改動任何東西。")); return; }
  clearTimeout(saveTimer);
  if (!saveWorld(w)) { saveNote(tr("這個瀏覽器存不了進度，沒有改動任何東西。")); return; }
  try { if (b.seen) localStorage.setItem(`blockverse.seen.${w.seed}`, JSON.stringify(b.seen)); } catch { /* ignore */ }
  takeMe();
  $("saveSheet").hidden = true;
  // written once more at the very moment: a heartbeat of the old world of that name may have saved over it
  changeWorld(tr("讀回進度……"), () => { saveWorld(w); openWorld(w.seed, tr("進度讀回來了。")); });
}
/** Told once, when there is something to lose: a browser may clear what a page has stored (an iPhone after a week away). */
function remindBackup(): void {
  const open = mode === "guest" && game.public;
  if ((mode !== "local" && !open) || (me()?.martial?.exp ?? 0) < 40) return;
  if (open) { // there the character lives on the server, and only the key to him in this browser
    try { if (localStorage.getItem("blockverse.toldKey")) return; localStorage.setItem("blockverse.toldKey", "1"); } catch { return; }
    out(tr("你的角色住在公開世界裡，不會不見；可是認得你的鑰匙只在這個瀏覽器。到 ☰ → 設定 →「備份」收一份，瀏覽器忘了你，也能讀回來。"), "sys box"); return;
  }
  try { if (localStorage.getItem("blockverse.toldBackup")) return; localStorage.setItem("blockverse.toldBackup", "1"); } catch { return; }
  void navigator.storage?.persist?.().catch(() => false);
  if (forgets) { out(tr("這個瀏覽器一關掉，進度就會不見。離開前，請到 ☰ → 設定 →「備份」收一份；下次建立角色時按「讀回備份」。"), "sys box"); return; }
  out(tr("進度存在這個瀏覽器裡，太久沒來有可能被手機清掉。☰ → 設定 →「備份」可以自己收一份，也能搬到別的裝置。"), "sys box");
}
$("kbHide").onclick = () => setTyping(false);
$("langBtn").onclick = cycleLang;
// 清屏 left the top bar (owner 2026-12-17: 「清屏還有必要？history 同聊天分開清？」): the 記錄 and 聊天 pages each have a 清除 of
// their own on the tab row, clearing only that page; 江湖 has nothing to clear (the room and fading notices)
$("tabClear").onclick = () => {
  if (view === "chat") { chatLines = []; chatEl.replaceChildren(); try { localStorage.removeItem(chatKey()); } catch { /* ignore */ } }
  else clearLog();
};
$("tabLog").onclick = () => showView("here");
$("tabHist").onclick = () => showView("hist");
$("tabChat").onclick = () => showView("chat");
$("status").onclick = () => run("hp");
$("learntBtn").onclick = () => { saveLearned(game.world.seedText, null); if (mode === "local") game.learned = {}; void refreshAiRow(); };
$("aiBtn").onclick = () => { void toggleAi(); };
document.querySelectorAll<HTMLElement>("[data-close]").forEach((b) => (b.onclick = closeSheet));
$("worldSheet").addEventListener("click", (e) => { if (e.target === $("worldSheet")) closeSheet(); });
const randomSeed = () => Math.random().toString(36).slice(2, 8);
$("randomSeed").onclick = () => { $<HTMLInputElement>("seedInput").value = randomSeed(); };
$<HTMLFormElement>("newWorld").addEventListener("submit", (e) => {
  e.preventDefault();
  const seed = $<HTMLInputElement>("seedInput").value.trim() || randomSeed();
  closeSheet();
  changeWorld(tr("開闢新世界「{0}」……", seed), () => openWorld(seed));
});
document.addEventListener("visibilitychange", () => { if (document.hidden) save(); });
window.addEventListener("pagehide", save);

// a 線上房 lets go of whoever has been idle for a while (nothing in a fight, a sitting or a battle), so the server sleeps
window.setInterval(() => {
  if (!online || mode !== "guest" || Date.now() - lastInput < ONLINE_IDLE_MS) return;
  const m = me()?.martial;
  if (m?.fight || m?.busy || m?.battle || m?.tribulation) return;
  idleOut = { code: roomCode, pass: roomPass };
  rejoin = null;
  backHome(tr("你閒置了一陣子，暫時離開線上房 {0}（世界照樣在）。按任何按鈕或打任何指令就會連回去。", roomCode));
  const back = idleOut;
  curtainUp(tr("你閒置了一陣子，暫時離線"), {
    sub: tr("{0}照樣在。點一下畫面就連回去。", roomName(back.code)),
    tap: () => { if (idleOut !== back) { curtainDown(); return; } idleOut = null; out(tr("重新連回線上房 {0}……", back.code), "sys"); joinOnline(back.code, back.pass, null); },
    button: { label: tr("留在自己的世界"), run: () => { idleOut = null; curtainDown(); } },
  });
}, 30_000);

// the heartbeat: single player and host move time on; a guest follows the host's ticks
window.setInterval(() => {
  if (session && mode === "local") { backFromAway(); openMinds(); }
  if (session && mode !== "guest") session.act({ type: "tick", player: ME });
}, TICK_MS);
/** People of a world of one's own learn new answers too (owner 2026-12-23: 「玩家的 chrome ai 都可以有同效果」) while the player's Chrome AI is on. What they learn
 *  is stored beside the world, not in it, and can be cleared (☰ → 設定). */
function openMinds(): void {
  const on = aiOn && aiReady();
  if (game.minds === on || !me()?.character) return;
  if (on) game.learned = loadLearned(game.world.seedText);
  session!.act({ type: "minds", player: ME, on, free: true, day: Math.floor(Date.now() / 86_400_000) });
}
let thinking = false;
/** In the public world (owner 2026-12-23: 「公開都可以用 chrome ai」) the server's AI is asked first; when it has nothing (allowance used up, a failure), the
 *  asker's own Chrome AI answers, on his screen alone. The world does not learn it: words made on a player's computer could be anything. */
const mineToAnswer = new Map<string, Wonder>();
/** What this player's own Chrome AI makes of it, or null; shown as it is being written. Why nothing came, and how long it took, is kept for ☰ → 設定. */
async function ownThought(g: Game, w: Wonder): Promise<Said | null> {
  if (thinking) return null;
  thinking = true;
  const en = locale() === "en", name = bodyOf(g, w.npc)?.def.name ?? "", began = Date.now();
  try {
    for (let n = 0; n < 2 && game === g && bodyOf(g, w.npc); n++) {
      const raw = await aiSpeak(en, promptSmall(g, w, en)[1].content, (sofar) => {
        const t = game === g ? glimpse(sofar, name) : "";
        if (t) pendText(`${t} …`);
      }), l = plainSaid(raw, name, en);
      if (l) { aiTold.ok++; aiTold.why = ""; aiTold.sec = Math.round((Date.now() - began) / 100) / 10; return l; }
      aiTold.why = raw ? tr("答案不合用：{0}", raw.slice(0, 80)) : aiWhy;
      if (aiWhy || Date.now() - began > 6000) break; // a second try only when the first was quick
    }
    aiTold.none++;
    return null;
  } finally { thinking = false; }
}
async function answerMe(w: Wonder, otherwise: GameEvent[] | undefined): Promise<void> {
  const g = game, l = await ownThought(g, w);
  pendOff();
  if (game !== g) return;
  if (!l) { showEvents(otherwise); return; }
  const line = locale() === "en" && l.en ? l.en : l.zh;
  learntOut(line.replace(/\$N/g, () => bodyOf(g, w.npc)?.def.name ?? "").replace(/\$P/g, () => me().name) + tr("（只有你聽到）"));
}
async function thinkFor(w: Wonder): Promise<void> {
  const g = game, l = await ownThought(g, w);
  // the world may have been left meanwhile
  if (game === g && mode === "local") session?.act({ type: "utter", player: ME, npc: w.npc, k: w.k, who: w.uid, zh: l?.zh ?? "", ...(l?.en ? { en: l.en } : {}), ...(l?.by ? { by: l.by } : {}), ...(l?.mood ? { mood: l.mood } : {}) });
}

/** 靜修 (rules/away.ts): the page was shut, or the phone lay dark, while one's own world stood still. */
function backFromAway(): void {
  const k = `blockverse.beat.${game.world.seedText}`, now = Date.now();
  let was = NaN;
  try { was = Number(localStorage.getItem(k) ?? NaN); localStorage.setItem(k, String(now)); } catch { return; }
  const mins = Math.floor((now - was) / 60_000);
  if (!(mins >= AWAY_MIN) || !me()?.character) return;
  const m = me().martial;
  if (!m || m.fight || m.tribulation || m.journey || m.battle) return;
  session!.act({ type: "away", player: ME, n: Math.min(mins, AWAY_MAX) });
}

// ---------- start ----------
$("cmdForm").hidden = false;
document.body.classList.toggle("typing-off", !typingOn);
translatePage();
layoutNav();
{ const replace = () => { placePopup(); wholeLive(); for (const id of SHEETS) if (!$(id).hidden) placeSheet($(id)); if (pinned.get(logEl)) toEnd(logEl); };
  addEventListener("resize", replace); visualViewport?.addEventListener("resize", replace); }
let last: string | null = null;
try { last = localStorage.getItem("blockverse.last"); } catch { /* ignore */ }
openWorld(last ?? "hello");

// the AI helper was on last time and the model is already here: start it quietly (downloads need a tap)
// it often is not awake yet just after a reload, and that used to turn it off (owner 2026-12-23: 「after reload, i need to disable and enable the ai once」):
// tried again every few seconds, and at each tap (a tap is what Chrome may be waiting for)
let wakeAt = 0;
function wakeAi(): void {
  if (!aiOn || aiReady() || Date.now() - wakeAt < 2500) return;
  wakeAt = Date.now();
  void aiStart(locale() === "en");
}
// the switch in ☰ follows as it wakes
aiWatch(() => { if (!$("worldSheet").hidden) void refreshAiRow(); });
wakeAi();
window.setInterval(wakeAi, 2600);
for (const ev of ["pointerup", "keydown"]) document.addEventListener(ev, wakeAi, { passive: true });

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
    outTap(tr("有新版本！按這裡更新（你的進度已經存好了）。"), "good", () => location.replace(`${location.pathname}?r=${Date.now()}`));
  } catch { /* offline or blocked: try later */ }
}
window.setInterval(() => { void checkBuild(); }, 3 * 60_000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) void checkBuild(); });
// the page's watchdog (scripts/copy-public.mjs) shows a reload button if this line is never reached
(window as unknown as { __booted?: boolean }).__booted = true;
