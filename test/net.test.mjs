// Multiplayer and import tests over in-memory links (messages go through JSON, like the network).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { verifyImport } from "../dist/shared/journal.js";
import { HostSession, GuestSession } from "../dist/shared/protocol.js";

function pair() {
  const mk = () => ({ msg: [], close: [], other: null, open: true });
  const a = mk(), b = mk();
  a.other = b; b.other = a;
  const link = (me) => ({
    send(m) { if (!me.open) return; const copy = JSON.parse(JSON.stringify(m)); queueMicrotask(() => me.other.open && me.other.msg.forEach((f) => f(copy))); },
    onMessage(f) { me.msg.push(f); },
    onClose(f) { me.close.push(f); },
    close() { if (!me.open) return; me.open = false; me.other.open = false; [...me.close, ...me.other.close].forEach((f) => f()); },
  });
  return [link(a), link(b)];
}
const tick = () => new Promise((r) => setTimeout(r, 5));

function soloWorld(seed = "hello") {
  let t = 1_000;
  const g = new Game(seed, 1); // wild world (no town) so there is something to dig near spawn
  g.addPlayer("local", "阿明");
  const act = (a) => g.apply({ ...a, player: "local" }, (t += 500));
  assert.equal(act({ type: "create", name: "阿明", race: "hill", gender: "male", roll: 7 }).ok, true);
  return { g, act };
}

/** Dig everything diggable within reach of where the player stands. */
function digSomeWood(g, act) {
  const p = g.players.get("local");
  for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
    for (let i = 0; i < 4; i++) act({ type: "dig", x: p.x + dx, y: p.y + dy });
  }
  assert.ok(Object.keys(p.inventory).length > 0, "test world should give something to dig");
}

test("an honest single-player journal passes verification", () => {
  const { g, act } = soloWorld();
  digSomeWood(g, act);
  act({ type: "describe", text: "一個高大嘅山民。" });
  const save = g.save();
  const claim = save.players.find((p) => p.id === "local");
  const v = verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim });
  assert.equal(v.ok, true, v.reason);
});

test("edited inventory or a forged journal fails verification", () => {
  const { g, act } = soloWorld();
  digSomeWood(g, act);
  const save = g.save();
  const claim = structuredClone(save.players.find((p) => p.id === "local"));
  claim.inventory.iron = 999;
  assert.equal(verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim }).ok, false);

  const forged = structuredClone(save.journal);
  forged.push({ a: { type: "craft", player: "local", recipe: "glass" }, t: forged.at(-1).t + 1000 });
  const claim2 = save.players.find((p) => p.id === "local");
  assert.equal(verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: forged, claim: claim2 }).ok, false);
});

test("too-fast journals are refused", () => {
  const g = new Game("hello");
  g.addPlayer("local", "x");
  g.apply({ type: "create", player: "local", name: "快手", race: "human", gender: "male", roll: 1 }, 0);
  for (let i = 0; i < 40; i++) g.apply({ type: "describe", player: "local", text: "快" + i }, 10 + i * 10);
  const save = g.save();
  const v = verifyImport({ seed: save.seed, gen: save.gen, playerId: "local", journal: save.journal, claim: save.players[0] });
  assert.equal(v.ok, false);
  assert.match(v.reason, /快/);
});

test("host and guest share one world; guest imports a verified character once", async () => {
  const host = new Game("shared");
  host.addPlayer("hostid", "主");
  host.apply({ type: "create", player: "hostid", name: "主人", race: "human", gender: "female", roll: 3 }, 1);
  const hostEvents = [];
  const hs = new HostSession(host, "hostid", (e) => hostEvents.push(e), () => Date.now());

  const [hl, gl] = pair();
  hs.accept(hl);
  const guestEvents = [];
  const gs = new GuestSession(gl, "guest-123456", "客", (e) => guestEvents.push(e));
  await tick();
  assert.ok(gs.ready());
  assert.ok(gs.game().players.has("hostid"));

  // guest brings a verified single-player character
  const { g: solo, act } = soloWorld("elsewhere");
  digSomeWood(solo, act);
  const s = solo.save();
  const req = { seed: s.seed, gen: s.gen, playerId: "local", journal: s.journal, claim: s.players[0] };
  gs.requestImport(req);
  await tick();
  assert.deepEqual(guestEvents.find((e) => e.kind === "verdict"), { kind: "verdict", ok: true, reason: undefined });
  assert.equal(host.players.get("guest-123456").character.name, "阿明");
  assert.equal(gs.game().players.get("guest-123456").character.name, "阿明");

  // guest moves; host and guest copies agree
  for (const dir of ["n", "e", "s", "w", "s"]) gs.act({ type: "move", player: "x", dir });
  hs.act({ type: "describe", player: "hostid", text: "主人家。" });
  await tick();
  const hp = host.players.get("guest-123456"), gp = gs.game().players.get("guest-123456");
  assert.deepEqual([gp.x, gp.y], [hp.x, hp.y]);
  assert.equal(gs.game().players.get("hostid").character.desc, "主人家。");

  // a guest cannot send admit or act as someone else
  gl.send({ t: "action", action: { type: "admit", player: "guest-123456", name: "x", character: {}, inventory: { iron: 64 } } });
  gs.act({ type: "describe", player: "hostid", text: "被改咗" });
  await tick();
  assert.equal(host.players.get("hostid").character.desc, "主人家。");
  assert.equal(host.players.get("guest-123456").character.desc, "被改咗");

  // second guest trying the same character again is refused
  const [hl2, gl2] = pair();
  hs.accept(hl2);
  const ev2 = [];
  const gs2 = new GuestSession(gl2, "guest-999999", "二", (e) => ev2.push(e));
  await tick();
  gs2.requestImport(req);
  await tick();
  assert.equal(ev2.find((e) => e.kind === "verdict").ok, false);

  // chat reaches everyone; closing the link tells the guest
  gs.chat("say", "你好");
  await tick();
  assert.ok(hostEvents.some((e) => e.kind === "said" && e.text === "你好"));
  hs.close();
  await tick();
  assert.ok(guestEvents.some((e) => e.kind === "closed"));
});
