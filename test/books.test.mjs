import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
test("every chapter of every book can be walked: its place, someone there who tells of it, the day itself, and on", () => {
  const out = execFileSync(process.execPath, ["tools/walkbooks.mjs", "hello"], { cwd: new URL("..", import.meta.url).pathname, encoding: "utf8" });
  assert.match(out, /486 chapters, 0 faults/, out);
});
