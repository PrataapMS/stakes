// Which habit badges the record has earned. Pure: the wall is a read of the record,
// so a badge can't be missed by a crash between earning and saving.

import { streakAt } from "./engine.js";

export function earned(S, k) {
  const D = S.daily,
    out = [];
  if (!D?.on) return out;
  const best = Math.max(S.best || 0, streakAt(S, k));
  for (const [n, id] of [
    [3, "s3"],
    [7, "s7"],
    [14, "s14"],
    [30, "s30"],
    [100, "s100"],
    [365, "s365"],
  ])
    if (best >= n) out.push(id);
  let n = 0,
    night = 0,
    wake = 0;
  const wakeIds = new Set(
    D.habits.filter((h) => h.key === "wake" || /^wake\b/i.test(h.name)).map((h) => h.id),
  );
  for (const day in D.checks)
    for (const [id, c] of Object.entries(D.checks[day])) {
      if (c.s !== "done") continue;
      n++;
      if (c.at && new Date(c.at).getHours() >= 23) night++;
      if (wakeIds.has(id)) wake++;
    }
  if (n) out.push("h1");
  let run = 0,
    top = 0;
  // Settled records are contiguous; days with nothing scheduled are stepped over.
  for (const k2 of Object.keys(D.rec).sort()) {
    const r = D.rec[k2];
    if (r.sch === 0) continue;
    run = r.perfect ? run + 1 : 0;
    top = Math.max(top, run);
  }
  if (top >= 7) out.push("pweek");
  if (D.cbDone) out.push("comeback");
  const dead = Object.values(D.bosses).filter((b) => b.dead).length;
  if (dead >= 1) out.push("slay1");
  if (dead >= 3) out.push("slay3");
  if (dead >= 12) out.push("slay12");
  if ((D.urges?.n || 0) >= 10) out.push("held");
  if (wake >= 20) out.push("early");
  if (night >= 10) out.push("night");
  if ((D.taskN || 0) >= 100) out.push("plan100");
  return out;
}
