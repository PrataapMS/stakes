// Insights answer one question: which habit is slipping, and on which days.
// Pure reads of the record, all on the device.

import { add, pk, wk, mk } from "../dates.js";
import { isSched, flex, dayStats, habitRange, habitStreak, habitBest } from "./engine.js";

const WEEKDAY = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** A day's habit %, 0..1, or null when nothing was scheduled. */
export function dayPct(D, k) {
  const st = dayStats(D, k);
  return st.sch ? st.pct : null;
}

/**
 * The year heatmap: 53 Monday-first weeks ending with today's, one cell per day.
 * p is null before the start, ahead of today, or when nothing was scheduled.
 */
export function yearCells(D, t) {
  const start = add(wk(t), -52 * 7),
    since = D.profile.since || t,
    out = [];
  for (let k = start, i = 0; i < 53 * 7; i++, k = add(k, 1))
    out.push({ k, p: k > t || k < since ? null : dayPct(D, k) });
  return out;
}

/** Done over scheduled for each weekday across the last 12 weeks; null with under 2 chances. */
function byWeekday(D, h, t) {
  const sch = Array(7).fill(0),
    done = Array(7).fill(0);
  for (let k = add(t, -83); k < t; k = add(k, 1)) {
    if (k < h.created || !isSched(h, k)) continue;
    const s = D.checks[k]?.[h.id]?.s;
    if (s === "skip") continue;
    const d = pk(k).getDay();
    sch[d]++;
    if (s === "done") done[d]++;
  }
  return sch.map((n, d) => (n >= 2 ? done[d] / n : null));
}

/** Month %, current and best streak, best and worst weekday for one habit. */
export function habitStats(D, h, t) {
  const r = habitRange(D, h, mk(t) + "-01" > h.created ? mk(t) + "-01" : h.created, t);
  const wd = flex(h) ? [] : byWeekday(D, h, t);
  const seen = wd.map((p, d) => [p, d]).filter(([p]) => p !== null);
  let best = null,
    worst = null;
  if (seen.length >= 2) {
    const hi = seen.reduce((a, b) => (b[0] > a[0] ? b : a)),
      lo = seen.reduce((a, b) => (b[0] < a[0] ? b : a));
    if (hi[0] > lo[0]) (best = WEEKDAY[hi[1]]), (worst = WEEKDAY[lo[1]]);
  }
  return {
    month: r.pct,
    cur: habitStreak(D, h, t),
    best: habitBest(D, h, t),
    bestDay: best,
    worstDay: worst,
  };
}

/**
 * The weakest habit: the lowest % over the last 14 days (today excluded) among habits with at
 * least 5 scheduled days and under 100%. Comes with one suggestion: archive it below 25%,
 * shrink it when it has a target or is above easy, otherwise move it to another time.
 */
export function weakest(D, t) {
  const a = add(t, -14),
    b = add(t, -1);
  let low = null;
  for (const h of D.habits) {
    if (h.archived || flex(h)) continue;
    const r = habitRange(D, h, h.created > a ? h.created : a, b);
    if (r.sch < 5 || r.pct >= 1) continue;
    if (!low || r.pct < low.pct) low = { h, pct: r.pct };
  }
  if (!low) return null;
  const { h, pct } = low;
  const tip = pct < 0.25 ? "archive" : h.target || h.diff > 1 ? "shrink" : "move";
  return { id: h.id, pct, tip };
}
