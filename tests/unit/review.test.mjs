// The weekly review.
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../../src/daily/engine.js";
import { reviewWeek, weekSummary, saveReview } from "../../src/daily/review.js";

const habit = (id, over = {}) => ({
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
  created: "2026-03-02",
  archived: null,
  ...over,
});
function S0() {
  const D = E.D0();
  D.on = true;
  D.profile.since = "2026-03-02";
  D.profile.thr = 0.5;
  D.habits = [habit("a"), habit("b")];
  return { days: {}, frozen: [], freezes: 0, best: 0, daily: D };
}
const done = (D, id, k) => ((D.checks[k] = D.checks[k] || {})[id] = { s: "done", x: 1 });

test("open on Saturday and Sunday for this week, Monday for the last; once per week", () => {
  const S = S0();
  assert.equal(reviewWeek(S, "2026-03-11"), null); // Wednesday
  assert.equal(reviewWeek(S, "2026-03-14"), "2026-03-09"); // Saturday
  assert.equal(reviewWeek(S, "2026-03-15"), "2026-03-09"); // Sunday
  assert.equal(reviewWeek(S, "2026-03-16"), "2026-03-09"); // Monday catches up
  assert.equal(reviewWeek(S, "2026-03-02"), null); // a Monday whose last week was before the start
  assert.equal(
    saveReview(S, "2026-03-09", { worked: " mornings ", change: "x" }, "2026-03-15"),
    30,
  );
  assert.equal(saveReview(S, "2026-03-09", { worked: "again" }, "2026-03-15"), 0);
  assert.equal(S.daily.reviews["2026-03-09"].worked, "mornings");
  assert.equal(reviewWeek(S, "2026-03-15"), null);
});

test("the summary counts passed days, boss hits, coins, best and weakest habit", () => {
  const S = S0(),
    D = S.daily;
  for (const k of ["2026-03-09", "2026-03-10", "2026-03-11", "2026-03-12"]) done(D, "a", k);
  done(D, "b", "2026-03-09");
  D.perf["2026-03-09"] = 1;
  D.ledger.push({ d: "2026-03-09", n: 7, r: "x" }, { d: "2026-03-10", n: -5, r: "shop" });
  const s = weekSummary(S, "2026-03-09", "2026-03-14");
  assert.equal(s.done, 5);
  assert.equal(s.sch, 12);
  assert.equal(s.passed, 4); // 50% passes a fresh start: 1/2 a day
  assert.equal(s.perfect, 1);
  assert.equal(s.hits, 5 + 3);
  assert.equal(s.coins, 7);
  assert.equal(s.best.id, "a");
  assert.equal(s.weak.id, "b");
});
