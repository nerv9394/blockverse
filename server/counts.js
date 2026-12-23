// How the public world is getting on, in numbers only (owner 2026-12-23): how many come, how far they get, how many come back. One browser is one row under a
// scrambled mark: no name, nothing said or done, no address. /stats tells the sums and never a row.
export const ROWS_MAX = 5_000, DAYS_MAX = 60;
/** How far somebody has come. */
export const STAGES = ["進來看看", "開了角色", "做完第 1 個任務", "做完 3 個任務", "做完 10 個任務", "經驗 5000（能上門派大比）"];
/** The owner's day (UTC+8). */
export const dayOf = (now = Date.now()) => Math.floor((now + 8 * 3_600_000) / 86_400_000);
const dateOf = (day) => new Date(day * 86_400_000).toISOString().slice(5, 10);
export const stageOf = (p) => {
  if (!p?.character) return 0;
  const done = Object.values(p.martial?.quests?.done ?? {}).reduce((a, b) => a + (Number(b) || 0), 0);
  return (p.martial?.exp ?? 0) >= 5_000 ? 5 : done >= 10 ? 4 : done >= 3 ? 3 : done >= 1 ? 2 : 1;
};
/** Which page they came from: only whether it is itch.io's, our own, or another. */
export const fromOf = (origin) => { try { const h = new URL(origin ?? "").hostname; return /(^|\.)itch\.(zone|io)$/.test(h) ? "itch" : /\.workers\.dev$/.test(h) ? "site" : "other"; } catch { return "other"; } };
const part = (n, of) => (of ? `${n}（${Math.round((n / of) * 100)}%）` : `${n}`);

export class Counts {
  constructor(storage) { this.storage = storage; this.rows = {}; this.days = {}; this.marks = new Map(); }
  async open() { const x = await this.storage.get("counts"); this.rows = x?.rows ?? {}; this.days = x?.days ?? {}; }
  async mark(uid) {
    let m = this.marks.get(uid);
    if (!m) {
      const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`fangcun:${uid}`)));
      this.marks.set(uid, m = [...h.slice(0, 9)].map((b) => b.toString(16).padStart(2, "0")).join(""));
      if (this.marks.size > 500) this.marks.delete(this.marks.keys().next().value);
    }
    return m;
  }
  /** `uid` is in the world now; `sec` more seconds of it. */
  async see(uid, player, from, sec, now = Date.now()) {
    const k = await this.mark(uid), day = dayOf(now), r = (this.rows[k] ??= { a: day, z: 0, n: 0, s: 0, t: 0, f: from }), d = (this.days[day] ??= { in: 0, new: 0, made: 0, back: 0 });
    if (r.z !== day) { d.in++; if (r.a === day) d.new++; else d.back++; r.z = day; r.n++; }
    const s = stageOf(player);
    if (s > r.s) { if (!r.s) d.made++; r.s = s; }
    r.t += sec;
  }
  async save() {
    const old = Object.keys(this.days).map(Number).sort((a, b) => b - a).slice(DAYS_MAX);
    for (const d of old) delete this.days[d];
    const ks = Object.keys(this.rows);
    if (ks.length > ROWS_MAX) for (const k of ks.sort((a, b) => this.rows[a].z - this.rows[b].z).slice(0, ks.length - ROWS_MAX)) delete this.rows[k];
    await this.storage.put("counts", { rows: this.rows, days: this.days });
  }
  text(now = Date.now()) {
    const all = Object.values(this.rows), n = all.length, day = dayOf(now), before = all.filter((r) => r.a < day), mins = all.filter((r) => r.s > 0).map((r) => r.t / 60).sort((a, b) => a - b);
    const first = Math.min(day, ...Object.keys(this.days).map(Number));
    return [`方寸江湖 公開世界 人數（只計數，不記名；${dateOf(first)} 起，今天 ${dateOf(day)}）`, "", `來過：${n} 個瀏覽器　官方網址 ${all.filter((r) => r.f === "site").length}・itch ${all.filter((r) => r.f === "itch").length}・其他 ${all.filter((r) => r.f === "other").length}`, "",
      "走到哪一步：", ...STAGES.slice(1).map((s, i) => `  ${s}：${part(all.filter((r) => r.s >= i + 1).length, n)}`), "",
      `隔天或以後再來：${part(before.filter((r) => r.n > 1).length, before.length)}（只算昨天或更早第一次來的 ${before.length} 個）`,
      `開了角色的人，一半玩超過 ${mins.length ? Math.round(mins[Math.floor(mins.length / 2)]) : 0} 分鐘`, "",
      "日期\t進來\t新的\t開角色\t回來的", ...Object.keys(this.days).map(Number).sort((a, b) => b - a).slice(0, 14).map((d) => { const x = this.days[d]; return `${dateOf(d)}\t${x.in}\t${x.new}\t${x.made}\t${x.back}`; })].join("\n") + "\n";
  }
}
