// Bounties: seeded so the same day always gets the same ones; progress read from the record.
import test from "node:test";
import assert from "node:assert/strict";
import * as B from "../../src/daily/bounty.js";
import * as E from "../../src/daily/engine.js";

const habit = (id, over = {}) => ({
  id,
  name: id,
  icon: "•",
  area: "mind",
  kind: "build",
  sched: { t: "daily" },
  diff: 1,
  priv: false,
  order: 0,
  created: "2026-03-01",
  archived: null,
  ...over,
});
function S0(habits = [habit("a"), habit("b")]) {
  const D = E.D0();
  D.on = true;
  D.profile.since = "2026-03-01";
  D.habits = habits;
  return { days: {}, frozen: [], freezes: 0, daily: D };
}

test("the same seed always draws the same bounties", () => {
  const S = S0();
  const a = B.bounties(S, "2026-03-11").map((x) => x.key);
  const b = B.bounties(S, "2026-03-11").map((x) => x.key);
  assert.deepEqual(a, b);
  assert.equal(a.length, 6); // 3 daily + 2 weekly + 1 monthly
  const per = B.bounties(S, "2026-03-11").map((x) => x.period);
  assert.deepEqual(per, ["daily", "daily", "daily", "weekly", "weekly", "monthly"]);
  // different days differ at least sometimes
  const days = new Set();
  for (let d = 1; d <= 28; d++)
    days.add(
      B.bounties(S, `2026-03-${String(d).padStart(2, "0")}`)
        .slice(0, 3)
        .map((x) => x.key)
        .join(),
    );
  assert.ok(days.size > 3);
});

test("no quit habit, no 'log a quit habit clean' bounty", () => {
  const S = S0();
  for (let d = 1; d <= 28; d++) {
    const k = `2026-03-${String(d).padStart(2, "0")}`;
    assert.ok(!B.bounties(S, k).some((x) => x.key === "clean"));
  }
});

test("progress reads the record", () => {
  const S = S0([habit("a"), habit("q", { kind: "quit" })]);
  const k = "2026-03-11";
  const at = new Date(2026, 2, 11, 9, 0).getTime();
  S.daily.checks[k] = { a: { s: "done", at, x: 1 }, q: { s: "done", at, x: 1 } };
  assert.deepEqual(B.progressOf(S, "am", k), [2, 2]);
  assert.deepEqual(B.progressOf(S, "perfect", k), [1, 1]);
  assert.deepEqual(B.progressOf(S, "clean", k), [1, 1]);
  assert.deepEqual(B.progressOf(S, "early", k), [1, 1]);
  S.daily.tasks[k] = [
    { t: "x", done: true },
    { t: "y", done: false },
  ];
  assert.deepEqual(B.progressOf(S, "tasks", k), [1, 2]);
  // a late check-in does not count toward today's bounties
  S.daily.checks[k].a.late = true;
  assert.deepEqual(B.progressOf(S, "am", k), [1, 2]);
});

test("weekly: passed days and a 3-day perfect combo", () => {
  const S = S0();
  for (const k of ["2026-03-09", "2026-03-10", "2026-03-11"])
    S.daily.checks[k] = { a: { s: "done" }, b: { s: "done" } };
  E.settle(S, "2026-03-12");
  assert.deepEqual(B.progressOf(S, "w5", "2026-03-12"), [3, 5]);
  assert.deepEqual(B.progressOf(S, "wcombo", "2026-03-12"), [3, 3]);
});

test("monthly: 14 days without losing a heart counts settled days in a row", () => {
  const S = S0([habit("a")]);
  for (let d = 1; d <= 15; d++)
    S.daily.checks[`2026-03-${String(d).padStart(2, "0")}`] = { a: { s: "done" } };
  E.settle(S, "2026-03-16");
  assert.deepEqual(B.progressOf(S, "m14", "2026-03-16"), [15, 14]); // capped when shown
});

test("claiming pays once, and only when finished", () => {
  const S = S0();
  const earn = (D, d, n, r) => (D.ledger.push({ d, n, r }), n);
  // find a day that drew the perfect-day bounty
  let day = "2026-03-01";
  for (let d = 1; d <= 28 && !B.bounties(S, day).some((x) => x.key === "perfect"); d++)
    day = `2026-03-${String(d).padStart(2, "0")}`;
  assert.equal(B.claim(S, day, "perfect", day, earn), 0); // not done yet
  S.daily.checks[day] = { a: { s: "done" }, b: { s: "done" } };
  assert.equal(B.claim(S, day, "perfect", day, earn), 10);
  assert.equal(B.claim(S, day, "perfect", day, earn), 0); // already claimed
  assert.equal(E.coins(S.daily), 10);
});
