// Insights: the year heatmap, per-habit stats and the weakest habit.
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../../src/daily/engine.js";
import { add } from "../../src/dates.js";
import { yearCells, habitStats, weakest } from "../../src/daily/insights.js";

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
  created: "2026-01-05",
  archived: null,
  ...over,
});
const T = "2026-03-30"; // a Monday
function D0(habits) {
  const D = E.D0();
  D.on = true;
  D.profile.since = "2026-01-05";
  D.habits = habits;
  return D;
}
const doneOn = (D, id, k) => ((D.checks[k] = D.checks[k] || {})[id] = { s: "done" });

test("year heatmap: 53 Monday-first weeks ending this week, blank before the start", () => {
  const D = D0([habit("a")]);
  doneOn(D, "a", "2026-03-29");
  const c = yearCells(D, T);
  assert.equal(c.length, 371);
  assert.equal(c[0].k, add(T, -364));
  assert.equal(c.find((x) => x.k === "2026-03-29").p, 1);
  assert.equal(c.find((x) => x.k === "2026-03-28").p, 0);
  assert.equal(c.find((x) => x.k === "2026-01-01").p, null);
  assert.equal(c.find((x) => x.k === "2026-04-01").p, null);
});

test("per habit: streaks and best vs worst weekday", () => {
  const D = D0([habit("a")]);
  // Done every day for 8 weeks except Fridays.
  for (let k = "2026-02-02"; k < T; k = add(k, 1))
    if (new Date(k + "T12:00").getDay() !== 5) doneOn(D, "a", k);
  const s = habitStats(D, D.habits[0], T);
  assert.equal(s.cur, 2); // Sat, Sun since the last Friday
  assert.equal(s.best, 6);
  assert.equal(s.worstDay, "friday");
  assert.ok(s.bestDay && s.bestDay !== "friday");
  assert.ok(s.month > 0.8 && s.month < 0.9);
});

test("weakest: lowest 14-day %, at least 5 scheduled days, with one suggestion", () => {
  const D = D0([
    habit("a"),
    habit("b", { diff: 2 }),
    habit("c", { created: "2026-03-27" }), // too new to judge
  ]);
  for (let i = 1; i <= 14; i++) {
    doneOn(D, "a", add(T, -i));
    if (i % 2) doneOn(D, "b", add(T, -i));
  }
  assert.deepEqual(weakest(D, T), { id: "b", pct: 0.5, tip: "shrink" });
  D.habits[1].diff = 1;
  assert.equal(weakest(D, T).tip, "move");
  for (let i = 1; i <= 14; i++) delete D.checks[add(T, -i)].b;
  assert.equal(weakest(D, T).tip, "archive");
  D.habits[1].archived = "2026-03-01";
  assert.equal(weakest(D, T), null); // a is perfect, c too new
});
