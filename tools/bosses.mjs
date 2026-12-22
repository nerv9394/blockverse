// Win rates against the foe of every kill errand, by experience, beside what the errand asks (no 絕招, food or company):
//   node tools/bosses.mjs [id prefix…]      an errand should open where the odds are near a third to a half, not at none
const want = process.argv.slice(2);
const { bout } = await import("./fights.mjs");
const { C } = await import("../dist/shared/content.js");
const T = [10e3, 60e3, 150e3, 300e3, 500e3, 1e6, 2e6, 4e6];
console.log("minExp".padEnd(10) + T.map((t) => `${t / 1e3}k`.padStart(7)).join(""));
for (const q of C.quests.list()) {
  if (!q.goal.kill || (want.length && !want.some((w) => q.id.startsWith(w)))) continue;
  const n = C.npcs.get(q.goal.kill.npc);
  const row = T.map((E) => { let w = 0; for (let i = 0; i < 20; i++) if (bout(E, n, "sword").win) w++; return `${w * 5}%`.padStart(7); }).join("");
  console.log(`${String(q.minExp ?? 0).padEnd(10)}${row}  ${n.name} ${n.exp ?? 0}  ${q.name}`);
}
