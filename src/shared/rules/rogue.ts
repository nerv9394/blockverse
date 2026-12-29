// Skills outside plain fighting (ES2 backstab, berserk, sneak, steal, search, study, acupuncture).
import { pickUp } from "./forage.js";
import { stunFor } from "../martial.js";
import { C } from "../content.js";
import { mealGain, type Action, type Game, type Player, type Result } from "../game.js";
import { canRaise, effLevel, skillLevel } from "../martial.js";
import { power, strike } from "../combat.js";
import { artLevel, deeper, improve, lessonPot, lessonCost, lessonGain, REPEAT_MAX, useArt } from "../skills.js";
import { DIRS, type DirId } from "../rooms.js";

import { t as tr } from "../i18n.js";
/** 神 spent to go berserk, and how long it lasts. */
/** 針灸 level that draws poison out while healing. */
export const ZHENJIU_DRAW = 10;
export const BERSERK_SHEN = 30;
export const BERSERK_TICKS = 10;
/** Ticks a sneaker stays unnoticed. */
export const HIDDEN_TICKS = 6;
/** Ticks before the same tile gives anything to search again (about a game day). */
export const SEARCH_AGAIN = 288;
/** 精 spent on one search or one healing. */
export const SEARCH_JING = 5;
export const HEAL_JING = 15;

/** What searching may turn up, by the tile you stand on (or next to): item, chance. */
export const FINDS: Record<string, [string, number][]> = {
  grass: [["caoyao", 0.3]],
  dirt: [["caoyao", 0.15]],
  sand: [["caoyao", 0.05]],
  tree: [["lingzhi", 0.03], ["caoyao", 0.2]],
  bamboo: [["lingzhi", 0.03], ["caoyao", 0.2]], field: [["caoyao", 0.12]], paddy: [["caoyao", 0.12]], reed: [["caoyao", 0.12]], snow: [["lingzhi", 0.03]], desert: [["lingzhi", 0.01]],
};

const key = (x: number, y: number) => `${x},${y}`;
const chance = (mine: number, theirs: number) => Math.max(0.05, Math.min(0.9, mine / (mine + theirs)));

export function rogueRules(g: Game, p: Player, a: Action): Result | undefined {
  const m = p.martial!;
  const attrs = p.character!.attrs;
  switch (a.type) {
    case "backstab": {
      const foe = g.findTarget(p, a.target);
      if (!foe) return { ok: false, message: tr("這裡沒有這個人。") };
      if (foe.m.fight) return { ok: false, message: tr("{0}正在打鬥，四周都提防著，偷襲不了。", foe.name) };
      const me = g.fighter(p.id)!;
      m.fight = { target: foe.id, kill: true };
      foe.m.fight = { target: p.id, kill: true };
      const sneaky = artLevel(m, "stealth") * 3 + attrs.dex * 2;
      const watch = Math.sqrt(power(effLevel(foe.m, "dodge"), foe.m.exp, foe.attrs.dex)) + 20;
      if (g.rand() < chance(sneaky, watch)) {
        g.fightText(me, foe, tr("$N悄悄閃到$n身後，突然出手！"));
        const blow = strike(me, foe, () => g.rand(), { hit: 100, dmg: 100 });
        g.fightText(me, foe, blow.text);
        if (blow.hit) foe.m.stun = Math.max(foe.m.stun ?? 0, stunFor(foe.m, 2));
        useArt(m, "stealth", 2, p.character);
      } else g.fightText(me, foe, tr("$N想偷襲$n，不料$n早已察覺，轉身就擋！"));
      return { ok: true };
    }
    case "berserk": {
      if (m.shen.cur < BERSERK_SHEN) return { ok: false, message: tr("你心神不足，發不起狂。") };
      m.shen.cur -= BERSERK_SHEN;
      m.berserk = BERSERK_TICKS;
      g.room(p, tr("{0}雙眼通紅，大喝一聲，像發了狂一樣！", p.name));
      return { ok: true, message: tr("你雙眼通紅，大喝一聲：拚了！（出手重了，但防守差了）") };
    }
    case "sneak": {
      const d = DIRS[a.dir as DirId];
      const nx = p.x + d.dx, ny = p.y + d.dy;
      if (!C.tiles.get(g.world.get(nx, ny))?.walkable) return { ok: false };
      if (m.fight) return { ok: false, message: tr("正在打鬥，沒辦法偷偷走。") };
      const quiet = g.rand() < chance(artLevel(m, "stealth") * 3 + attrs.dex * 2, 60);
      p.x = nx; p.y = ny;
      if (!quiet) {
        // heard: everyone there notices you come in
        g.visited(p);
        g.room(p, tr("{0}走了過來。", p.name));
        g.react("enter", p);
        return { ok: true, message: tr("你想偷偷走過去，但是腳步聲出賣了你。") };
      }
      m.hidden = HIDDEN_TICKS;
      g.visited(p);
      useArt(m, "stealth", 1, p.character);
      return { ok: true, message: tr("你屏住呼吸，無聲無息地向{0}邊走了過去。", tr(d.zh)) };
    }
    case "steal": {
      const n = g.findNpc(p, a.target);
      if (!n) return { ok: false, message: tr("這裡沒有這個人。") };
      if (n.def.beast) return { ok: false, message: tr("{0}身上沒有東西偷。", n.def.name) };
      if (m.fight || n.s.m?.fight) return { ok: false, message: tr("正在打鬥還偷？") };
      const cool = `steal:${p.id}`;
      if ((n.s.cool?.[cool] ?? 0) > g.time) return { ok: false, message: tr("{0}現在很提防你，過一陣子再說。", n.def.name) };
      (n.s.cool ??= {})[cool] = g.time + 30;
      const wantItem = a.item !== "money" ? a.item : undefined;
      if (wantItem && !n.def.sells?.includes(wantItem)) return { ok: false, message: tr("{0}身上沒有{1}。", n.def.name, C.items.get(wantItem)?.name ?? tr("這樣東西")) };
      const hands = artLevel(m, "pickpocket") * 3 + attrs.dex * 2;
      const eyes = Math.sqrt(n.def.exp ?? 0) / 4 + 30;
      useArt(m, "pickpocket", 1, p.character);
      if (g.rand() < chance(hands, eyes)) {
        if (wantItem) {
          p.inventory[wantItem] = (p.inventory[wantItem] ?? 0) + 1;
          return { ok: true, message: tr("你趁{0}不注意，順手牽羊拿了一件{1}。", n.def.name, C.items.get(wantItem)!.name) };
        }
        const got = 10 + Math.floor(g.rand() * 60);
        m.money += got;
        return { ok: true, message: tr("你趁{0}不注意，摸走了{1}文錢。", n.def.name, got) };
      }
      g.room(p, tr("{0}大叫：「抓賊呀！」一把抓住{1}的手！", n.def.name, p.name));
      if (n.def.skills) {
        n.s.m!.fight = { target: p.id, kill: false };
        m.fight ??= { target: n.s.id, kill: false };
      }
      return { ok: true, message: tr("你伸手往{0}身上摸，誰知被他抓個正著！「抓賊呀！」", n.def.name) };
    }
    case "search": {
      if (m.fight) return { ok: false, message: tr("正在打鬥還找什麼！") };
      { const got = pickUp(g, p); if (got) return got; } // (what lies in plain sight costs nothing)
      if (m.jing.cur < SEARCH_JING) return { ok: false, message: tr("你精神不夠，找不下去。") };
      m.jing.cur -= SEARCH_JING;
      const k = key(p.x, p.y);
      const cell = g.world.placeAt(p.x, p.y);
      const hid = cell?.text?.finds;
      if (hid && C.items.has(hid.item) && !m.found?.includes(cell!.room)) {
        (m.found ??= []).push(cell!.room);
        p.inventory[hid.item] = (p.inventory[hid.item] ?? 0) + 1;
        return { ok: true, message: hid.text };
      }
      if ((g.searched.get(k) ?? -Infinity) > g.time || g.world.isTown(p.x, p.y)) {
        return { ok: true, message: tr("你四處找了一遍，什麼都沒找到。") };
      }
      const here = [g.world.get(p.x, p.y), ...(Object.keys(DIRS) as DirId[]).map((d) => g.world.get(p.x + DIRS[d].dx, p.y + DIRS[d].dy))];
      for (const t of new Set(here)) {
        for (const [item, c] of FINDS[t] ?? []) {
          if (g.rand() < c * (1 + attrs.wis / 30)) {
            g.searched.set(k, g.time + SEARCH_AGAIN);
            p.inventory[item] = (p.inventory[item] ?? 0) + 1;
            return { ok: true, message: tr("你撥開草叢，找到一份{0}！", C.items.get(item)?.name) };
          }
        }
      }
      return { ok: true, message: tr("你四處找了一遍，什麼都沒找到。") };
    }
    case "study": {
      const book = C.items.get(a.item);
      if (!book?.book || !p.inventory[book.id]) return { ok: false, message: tr("你身上沒有這本書。") };
      const b = book.book;
      if (skillLevel(m, "literate") < b.literate) return { ok: false, message: tr("你識字不夠多（讀書識字要 {0} 級），看不懂{1}。", b.literate, book.name) };
      if (m.fight) return { ok: false, message: tr("正在打鬥還讀書？") };
      const times = Math.max(1, Math.min(REPEAT_MAX, Math.floor(a.times ?? 1)));
      const cost = lessonCost(attrs, m.exp);
      let done = 0, why = "";
      for (let i = 0; i < times; i++) {
        const lv = skillLevel(m, b.skill);
        if (lv >= b.max) { why = tr("{0}裡的東西你已經全都明白了。", book.name); break; }
        if (!canRaise(lv, m.exp)) { why = tr("你的實戰經驗不夠，怎麼讀都讀不懂。"); break; }
        if (m.pot < lessonPot(lv)) { why = tr("你的潛能用完了。"); break; }
        if (m.jing.cur < cost) { why = tr("你看得眼花，先休息一下吧。"); break; }
        m.pot -= lessonPot(lv);
        m.jing.cur -= cost;
        const r = improve(m, b.skill, mealGain(m, Math.max(1, Math.floor(deeper(lv, lessonGain(attrs)) * 0.8)), p.character, b.skill));
        done += 1;
        if (r.capped) { why = tr("你的實戰經驗不夠，怎麼讀都讀不懂。"); break; }
      }
      if (!done) return { ok: false, message: why };
      return { ok: true, message: tr("你捧著{0}讀了 {1} 次，{2}有些進步。（現在 {3} 級）{4}", book.name, done, C.skills.get(b.skill)?.name, skillLevel(m, b.skill), why ? `\n${why}` : "") };
    }
    case "heal": {
      const lv = artLevel(m, "medicine");
      if (lv < 5) return { ok: false, message: tr("你不會醫術。（先讀醫書或者找胡大夫學）") };
      if (m.fight) return { ok: false, message: tr("正在打鬥，沒辦法醫人。") };
      if (m.jing.cur < HEAL_JING) return { ok: false, message: tr("你精神不夠，下不了針。") };
      const who = a.target ? g.findTarget(p, a.target) : g.fighter(p.id);
      if (!who) return { ok: false, message: tr("這裡沒有這個人。") };
      m.jing.cur -= HEAL_JING;
      const amount = 10 + lv * 2;
      who.m.qi.eff = Math.min(who.m.qi.max, who.m.qi.eff + amount);
      who.m.qi.cur = Math.min(who.m.qi.eff, who.m.qi.cur + lv);
      let cured = "";
      if (who.m.conditions?.poison && artLevel(m, "zhenjiu") >= ZHENJIU_DRAW) {
        delete who.m.conditions.poison; cured = tr("，順便用針逼走了體內的毒");
        useArt(m, "zhenjiu", 2, p.character);
      } else improve(m, "medicine", 1);
      const self = who.id === p.id;
      if (!self && g.players.has(who.id)) g.emit({ to: who.id, text: tr("{0}替你施針推拿，你覺得傷勢好多了{1}。", p.name, cured) });
      g.room(p, tr("{0}{1}施針推拿。", p.name, self ? tr("幫自己") : tr("幫{0}", who.name)));
      return { ok: true, message: tr("你{0}施針推拿，傷勢好多了{1}。", self ? tr("替自己") : tr("替{0}", who.name), cured) };
    }
  }
  return undefined;
}
