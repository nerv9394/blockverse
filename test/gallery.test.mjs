import { test } from "node:test";
import assert from "node:assert/strict";
const { Game } = await import("../dist/shared/game.js");
const { C } = await import("../dist/shared/content.js");
const { BEASTS, PICTURES } = await import("../dist/shared/data/gallery.js");
const { bondsIn, checkGallery, drawPiece, endsOf, everyPiece, findPiece, folkOf, galleryGives, givesText, oldTales, ofTheWay, pictureGives, sound, wayOf, wayText, soundGallery, talesOf } = await import("../dist/shared/rules/gallery.js");
const hero = (seed = "gallery") => {
  const g = new Game(seed); g.addPlayer("p", "p");
  g.apply({ type: "create", player: "p", name: "阿試", race: "human", gender: "male", roll: 5, total: true }, 0);
  const p = g.players.get("p"), m = p.martial; m.exp = 60000; for (const k of ["unarmed", "dodge", "parry", "force"]) m.skills[k] = { lv: 70, pts: 0 };
  return { g, p, m, act: (op, more = {}) => g.apply({ type: "picture", player: "p", op, ...more }, 0) };
};

test("群英圖: the data holds, and every known picture is worth more than its pieces", () => {
  assert.deepEqual(checkGallery(), []);
  for (const d of PICTURES) {
    assert.ok(sound(d), d.id); assert.ok(bondsIn(d.who).length, d.id + ": nobody is bound to anybody");
    const other = BEASTS.find((b) => b.id !== d.beast && b.grade === BEASTS.find((x) => x.id === d.beast).grade), s = (x) => x.attack + x.dodge + x.parry;
    assert.ok(s(pictureGives(d, 60000)) > s(pictureGives({ who: d.who, beast: other.id }, 60000)) - 4 , d.id); assert.ok(s(pictureGives(d, 60000)) <= 60, d.id); assert.ok(givesText(pictureGives(d, 60000)));
  }
});

test("群英圖: two who know each other and a beast make a picture; strangers make none and nothing is lost; three of a grade make one of the next", () => {
  const { g, p, m, act } = hero();
  Object.assign(p.inventory, { "xiang-tangyin": 1, "xiang-qiuxiang": 1, "xiang-wudalang": 1, "wen-jiuweihu": 1 });
  assert.equal(act("make", { id: "jiuweihu", text: "tangyin,wudalang" }).ok, false); assert.equal(p.inventory["xiang-tangyin"], 1);
  assert.equal(act("make", { id: "jiuweihu", text: "tangyin,qiuxiang,wudalang" }).ok, false, "one stands apart");
  for (const [id, text] of [["jiuweihu", "tangyin,tangyin"], ["constructor", "tangyin,qiuxiang"], ["jiuweihu", "tangyin,__proto__"], ["kui", "tangyin,qiuxiang"], ["jiuweihu", "tangyin"]]) assert.equal(act("make", { id, text }).ok, false, id + text);
  const before = g.fighter("p").gives.dodge, r = act("make", { id: "jiuweihu", text: "qiuxiang,tangyin" });
  assert.ok(r.ok, r.message); assert.match(r.message, /三笑/); assert.ok(m.lore.includes("pic/三笑") && m.lore.includes("like/jiuweihu")); assert.ok(!p.inventory["xiang-tangyin"] && !p.inventory["wen-jiuweihu"]);
  assert.ok(g.fighter("p").gives.dodge > before); assert.ok(galleryGives(m).luck > 0);
  p.inventory["xiang-wudalang"] = 3; assert.equal(act("grind", { n: 1 }).ok, false); assert.equal(act("grind", { n: 4 }).ok, false);
  const k = C.items.get("xiang-wudalang").piece; assert.ok(act("grind", { n: k }).ok); assert.ok(!p.inventory["xiang-wudalang"]); assert.ok(Object.keys(p.inventory).some((id) => C.items.get(id)?.piece === k - 1));
});

test("群英圖: the famous do not come to a beginner, and those the deed had to do with come oftener", () => {
  const { g, p, m } = hero();
  for (let i = 0; i < 400; i++) assert.ok(C.items.get(drawPiece(g, 1000, i % 2 ? "man" : "beast", ["guanyu"])).piece >= 4);
  let n = 0; for (let i = 0; i < 400; i++) if (drawPiece(g, 60000, "man", ["wudalang"]) === "xiang-wudalang") n++;
  assert.ok(n > 200 && n < 340, String(n));
  assert.equal(findPiece(g, p, 0), undefined); const id = findPiece(g, p, 1); assert.ok(p.inventory[id] === 1 && m.seen.includes(id));
});

test("重走舊事: a tale done is gone through again once a day, for its people and nothing else; a new ending brings more", () => {
  const { g, p, m, act } = hero("again"), q = C.quests.find((x) => "tale" in x.goal && !x.repeat && endsOf(x).length > 1 && !x.gives), n = g.npcs.get(q.giver);
  p.x = n.x; p.y = n.y; assert.equal(act("again", { id: q.id }).ok, false, "not done yet");
  m.quests = { done: { [q.id]: 1 }, ends: endsOf(q)[0] ? { [q.id]: endsOf(q)[0] } : {} };
  assert.deepEqual(oldTales(g, p, q.giver).filter((x) => x.q.id === q.id).map((x) => [x.seen, x.all, x.ready]), [[1, endsOf(q).length, true]]);
  const go = (end) => { const r = act("again", { id: q.id }); assert.ok(r.ok, r.message); const a = m.quests.list.find((x) => x.id === q.id); a.progress = 1; if (end) a.ending = end; const was = [m.exp, m.pot, m.money, m.virtue], bag = { ...p.inventory }, d = g.apply({ type: "report", player: "p" }, 0); assert.ok(d.ok, d.message); assert.deepEqual([m.exp, m.pot, m.money, m.virtue], was);
    return Object.entries(p.inventory).reduce((s, [id, k]) => s + (C.items.get(id)?.piece ? k - (bag[id] ?? 0) : 0), 0); };
  assert.equal(go(endsOf(q)[1]), 3, "an ending not seen before"); assert.equal(act("again", { id: q.id }).ok, false, "once a day"); assert.equal(m.quests.done[q.id], 1);
  g.time += 300; assert.equal(go(endsOf(q)[1]), 1); assert.equal(oldTales(g, p, q.giver).find((x) => x.q.id === q.id).seen, 2);
});

test("群英圖: everyone may be met in some old tale, and what comes from elsewhere is looked over", () => {
  const { p, m } = hero(), tales = C.quests.filter((q) => "tale" in q.goal && !q.repeat);
  m.quests = { done: Object.fromEntries(tales.map((q) => [q.id, 1])) };
  for (let k = 1; k <= 5; k++) for (const id of everyPiece("man", k)) { const who = id.slice(6), l = talesOf(p, who); assert.ok(l.length, who); assert.ok(l.some((q) => endsOf(q).some((e) => folkOf(q, e).includes(who))), who); }
  const bad = { exp: 1, picture: { beast: "kui", who: ["tangyin", "nobody"] }, seen: ["xiang-tangyin", 5, "mantou"], lore: "x", redo: 3 };
  soundGallery(bad); assert.equal(bad.picture, undefined); assert.deepEqual(bad.seen, ["xiang-tangyin"]); assert.deepEqual(bad.lore, []); assert.equal(bad.redo, undefined);
});

test("群英圖: every way has its good of a picture, and the crooked one always pays for it, the more the farther it goes", () => {
  const { g, p, m } = hero(), sum = (x) => x.attack + x.dodge + x.parry + x.armor + x.drinks;
  for (const d of PICTURES) {
    const plain = pictureGives(d, 60000), at = (virtue) => ofTheWay(plain, { ...m, virtue });
    for (const v of [30, 200, 900]) { const s = at(v); assert.equal(wayOf({ virtue: v }).way, "zheng"); assert.ok(s.parry > plain.parry && s.drinks > plain.drinks && s.attack === plain.attack && s.dodge === plain.dodge && s.luck === plain.luck, d.id); }
    const mid = at(0); assert.ok(mid.dodge > plain.dodge && mid.luck > plain.luck && mid.attack === plain.attack && mid.parry === plain.parry, d.id);
    let before = plain; for (const v of [-31, -200, -900]) { const s = at(v); assert.ok(s.attack > before.attack && s.drinks > before.drinks, d.id); assert.ok(s.parry < before.parry && s.luck < before.luck && s.armor <= before.armor, d.id + ": no price"); before = s; }
  }
  assert.ok(ofTheWay(pictureGives(PICTURES[0], 60000), { ...m, cultivator: true }).against["妖怪"] >= 6);
  m.picture = { beast: PICTURES[0].beast, who: PICTURES[0].who }; m.virtue = 300; const parry = g.fighter("p").gives.parry; m.virtue = -300; assert.ok(g.fighter("p").gives.parry < parry); assert.ok(wayText(m)); assert.ok(sum(galleryGives(m)));
});
