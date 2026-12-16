// Progress reads for the dashboard: is this week better than the last, which weekday slips,
// and when in the day check-ins actually happen. Pure reads of the record.

import { add, wk, mk, pk, diff } from "../dates.js";
import { dayStats, streakAt } from "./engine.js";

/** Habit sch/done summed over days a..b (inclusive), only from the start date on. */
export function span(D, a, b) {
  let sch = 0,
    done = 0;
  const from = D.profile.since && D.profile.since > a ? D.profile.since : a;
  for (let k = from; k <= b; k = add(k, 1)) {
    const st = dayStats(D, k);
    sch += st.sch;
    done += st.done;
  }
  return { sch, done, pct: sch ? done / sch : null };
}

/** The last n Monday weeks ending with t's, oldest first; the current week counts up to t. */
export function weeks(D, t, n = 12) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const w = add(wk(t), -7 * i),
      end = add(w, 6) < t ? add(w, 6) : t;
    out.push({
      w,
      ...(D.profile.since && end < D.profile.since
        ? { sch: 0, done: 0, pct: null }
        : span(D, w, end)),
    });
  }
  return out;
}

/**
 * Headline numbers. The week comparison is fair: this week so far against the same days of
 * last week (Monday to the same weekday), not against a full week.
 */
export function kpis(S, t) {
  const D = S.daily,
    w = wk(t),
    n = diff(w, t),
    now = span(D, w, t),
    prev = span(D, add(w, -7), add(w, -7 + n)),
    m = mk(t);
  const perfect = Object.keys(D.perf).filter((k) => mk(k) === m).length;
  return {
    pct: now.pct,
    done: now.done,
    pctPrev: prev.pct,
    donePrev: prev.done,
    streak: streakAt(S, t),
    best: Math.max(S.best || 0, streakAt(S, t)),
    perfect,
  };
}

/** Completion per weekday (0 = Monday) over the n full weeks before today; null with no data. */
export function weekdays(D, t, n = 8) {
  const sch = Array(7).fill(0),
    done = Array(7).fill(0);
  for (let k = add(t, -7 * n); k < t; k = add(k, 1)) {
    if (D.profile.since && k < D.profile.since) continue;
    const st = dayStats(D, k),
      i = (pk(k).getDay() + 6) % 7;
    sch[i] += st.sch;
    done[i] += st.done;
  }
  return sch.map((s, i) => ({ sch: s, done: done[i], pct: s ? done[i] / s : null }));
}

/** On-time check-ins by hour of the day over the last `days` days (late logs left out). */
export function hours(D, t, days = 30) {
  const h = Array(24).fill(0),
    from = add(t, -days + 1);
  for (const k in D.checks) {
    if (k < from || k > t) continue;
    for (const e of Object.values(D.checks[k]))
      if (e.s === "done" && !e.late && e.at > 1e12) h[new Date(e.at).getHours()]++;
  }
  return h;
}

/** The 3-hour window with the most check-ins, as [startHour, count], or null with none. */
export function peak(h) {
  let best = null;
  for (let s = 0; s < 24; s++) {
    const n = h[s] + h[(s + 1) % 24] + h[(s + 2) % 24];
    if (n && (!best || n > best[1])) best = [s, n];
  }
  return best;
}
