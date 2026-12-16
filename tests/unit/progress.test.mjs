// Progress reads: weekly trend, fair week comparison, weekday pattern, check-in hours.
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../../src/daily/engine.js";
import { add } from "../../src/dates.js";
import { weeks, kpis, weekdays, hours, peak, span } from "../../src/daily/progress.js";

const habit = (id) => ({
  id,
  name: id,
  icon: "•",
  area: "mind",
  kind: "build",
  sched: { t: "daily" },
  diff: 1,
  target: null,
  priv: false,
  order: 0,
  created: "2026-01-05",
  archived: null,
});
const T = "2026-03-25"; // a Wednesday
function S0() {
  const D = E.D0();
  D.on = true;
  D.profile.since = "2026-02-02";
  D.habits = [habit("a"), habit("b")];
  return { days: {}, frozen: [], freezes: 0, best: 0, daily: D };
}
const at = (k, h) => new Date(`${k}T${String(h).padStart(2, "0")}:15:00`).getTime();
const done = (D, id, k, h = 20) =>
  ((D.checks[k] = D.checks[k] || {})[id] = { s: "done", at: at(k, h) });

test("weeks: 12 Monday weeks, blank before the start, current week counted to today", () => {
  const S = S0();
  done(S.daily, "a", "2026-03-23");
  done(S.daily, "b", "2026-03-23");
  done(S.daily, "a", "2026-03-24");
  const w = weeks(S.daily, T);
  assert.equal(w.length, 12);
  assert.equal(w[11].w, "2026-03-23");
  assert.equal(w[11].sch, 6); // Mon–Wed × 2
  assert.equal(w[11].done, 3);
  assert.equal(w[0].pct, null); // the week of Jan 5, before the start
  assert.equal(span(S.daily, "2026-01-01", "2026-01-31").pct, null);
});

test("kpis compare this week with the same days of last week", () => {
  const S = S0();
  for (const k of ["2026-03-16", "2026-03-17", "2026-03-18", "2026-03-19"]) done(S.daily, "a", k);
  for (const k of ["2026-03-23", "2026-03-24"]) done(S.daily, "a", k), done(S.daily, "b", k);
  S.daily.perf["2026-03-23"] = 1;
  S.daily.perf["2026-02-23"] = 1;
  const K = kpis(S, T);
  assert.equal(K.done, 4);
  assert.equal(K.donePrev, 3); // Mon–Wed of last week, not Thursday
  assert.equal(K.pct, 4 / 6);
  assert.equal(K.pctPrev, 3 / 6);
  assert.equal(K.perfect, 1);
});

test("weekdays find the day that slips; hours find when check-ins happen", () => {
  const S = S0();
  for (let k = add(T, -56); k < T; k = add(k, 1)) {
    const dow = new Date(k + "T12:00").getDay();
    if (dow !== 0) done(S.daily, "a", k, dow === 6 ? 9 : 21), done(S.daily, "b", k, 21);
  }
  const wd = weekdays(S.daily, T);
  assert.equal(wd[6].pct, 0); // Sunday
  assert.equal(wd[0].pct, 1);
  const h = hours(S.daily, T);
  assert.equal(h.reduce((a, b) => a + b, 0) > 0, true);
  assert.equal(h[9] > 0 && h[21] > h[9], true);
  assert.deepEqual(peak(h).slice(0, 1), [19]); // 19:00–22:00 holds the 21:00 cluster
  S.daily.checks[add(T, -1)].a.late = true;
  assert.equal(hours(S.daily, T)[21] < h[21], true);
  assert.equal(peak(Array(24).fill(0)), null);
});
