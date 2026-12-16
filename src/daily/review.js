// The weekly review: on Saturday and Sunday (Monday catches up on the week just ended), a stats
// card and three short prompts. Pays once per week and completes the weekly-review bounty.
// Pure: no DOM.

import { add, pk, wk } from "../dates.js";
import { T } from "./tune.js";
import { dpass, flex, habitRange } from "./engine.js";
import { span } from "./progress.js";

/** The week key open for review on day k, or null (not the weekend, done, or before the start). */
export function reviewWeek(S, k) {
  const D = S.daily;
  if (!D.on) return null;
  const dow = pk(k).getDay(); // 0 Sunday … 6 Saturday
  const w = dow === 6 || dow === 0 ? wk(k) : dow === 1 ? add(wk(k), -7) : null;
  if (!w || D.reviews[w] || add(w, 6) < D.profile.since) return null;
  return w;
}

/** What the week looked like, up to day `upto`: the stats card. */
export function weekSummary(S, w, upto) {
  const D = S.daily,
    end = add(w, 6) < upto ? add(w, 6) : upto;
  let passed = 0,
    perfect = 0,
    hits = 0;
  for (let k = w; k <= end; k = add(k, 1)) {
    if (k < D.profile.since) continue;
    if (dpass(S, k)) passed++;
    if (D.perf[k]) perfect++, (hits += T.boss.crit);
    for (const c of Object.values(D.checks[k] || {})) if (c.x && c.s === "done") hits++;
  }
  const coins = D.ledger
    .filter((e) => e.d >= w && e.d <= end && e.n > 0)
    .reduce((a, e) => a + e.n, 0);
  const rated = D.habits
    .filter((h) => !h.archived && !flex(h))
    .map((h) => ({ h, r: habitRange(D, h, h.created > w ? h.created : w, end) }))
    .filter((x) => x.r.sch >= 2);
  const best = rated.reduce((a, b) => (!a || b.r.pct > a.r.pct ? b : a), null);
  const weak = rated.reduce((a, b) => (!a || b.r.pct < a.r.pct ? b : a), null);
  const s = span(D, w, end);
  return {
    w,
    passed,
    perfect,
    hits,
    coins,
    done: s.done,
    sch: s.sch,
    pct: s.pct,
    best: best && { id: best.h.id, pct: best.r.pct },
    weak: weak && weak !== best && weak.r.pct < 1 ? { id: weak.h.id, pct: weak.r.pct } : null,
  };
}

/** Save the review for week w on day k. Returns the aura to pay: once per week. */
export function saveReview(S, w, a, k) {
  const D = S.daily;
  if (D.reviews[w]) return 0;
  const cut = (v) =>
    String(v || "")
      .trim()
      .slice(0, 400);
  D.reviews[w] = { worked: cut(a.worked), blocked: cut(a.blocked), change: cut(a.change), at: k };
  return T.xp.review;
}
