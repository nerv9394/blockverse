import test from "node:test";
import assert from "node:assert/strict";
import { C } from "../dist/shared/content.js";
import { pictured } from "../dist/client/signs.js";
test("every sign written on the map in Chinese has a picture for those who don't read it", () => {
  assert.deepEqual([...new Set(C.tiles.list().filter((t) => !t.trap && /[\u3400-\u9fff]/.test(t.glyph)).map((t) => t.glyph))].filter((g) => !pictured(g)), []);
});
