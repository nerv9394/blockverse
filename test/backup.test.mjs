// 進度備份 (client/backup.ts): out as one line, back whole or not at all.
import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../dist/shared/game.js";
import { pack, unpack } from "../dist/client/backup.js";
test("a backup comes back whole, through a mail's broken lines too, and anything else is refused", async () => {
  const g = new Game("進度", 53); g.addPlayer("p", "x"); g.apply({ type: "create", player: "p", name: "阿甲", race: "yumin", gender: "male", roll: 5, total: true }); for (let i = 0; i < 30; i++) g.apply({ type: "tick", player: "p" });
  const save = JSON.parse(JSON.stringify(g.save())), me = { uid: "g-abcdef", key: "k".repeat(40) }, code = await pack({ v: 1, at: 5, save, seen: ["a|b"], me });
  assert.match(code, /^FCJH1:/); assert.ok(code.length < JSON.stringify(save).length / 2);
  for (const t of [code, `my save\n${code.replace(/(.{70})/g, "$1\r\n")}\n`]) assert.deepEqual(await unpack(t), { v: 1, at: 5, save, seen: ["a|b"], me });
  const back = Game.load((await unpack(code)).save); assert.equal(back.players.get("p").character.name, "阿甲"); assert.equal(back.time, g.time);
  for (const t of ["", "hello", code.slice(0, -40), code.replace("FCJH1", "FCJH9"), await pack({ v: 1, at: 5 }), await pack({ v: 2, at: 5, save }), await pack({ v: 1, at: 5, save: { ...save, version: 99 } }), await pack({ v: 1, at: 5, save: { ...save, players: "x" } })]) assert.equal(await unpack(t), null, t.slice(0, 20));
  assert.deepEqual(await unpack(await pack({ v: 1, at: 5, me })), { v: 1, at: 5, me }, "the public world alone"); assert.equal((await unpack(await pack({ v: 1, at: 5, save, me: { uid: "<b>", key: "x" } }))).me, undefined);
});
