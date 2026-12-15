// Streak-at-risk banner and the calendar reminder.
import test from "node:test";
import assert from "node:assert/strict";
import { risk, icsFor } from "../../src/daily/remind.js";
import * as E from "../../src/daily/engine.js";

const habit = (id) => ({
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
});
function S0() {
  const D = E.D0();
  D.on = true;
  D.profile.since = "2026-03-01";
  D.habits = [habit("a"), habit("b"), habit("c")];
  return { days: {}, frozen: [], freezes: 0, daily: D };
}

test("risk shows only late, below the threshold, with a streak at stake", () => {
  const S = S0();
  const k = "2026-03-03";
  assert.equal(risk(S, k, "22:00", 22), null); // no streak yet
  S.daily.checks["2026-03-02"] = { a: { s: "done" }, b: { s: "done" } };
  E.settle(S, k);
  assert.equal(risk(S, k, "12:00", 12), null); // too early
  assert.deepEqual(risk(S, k, "21:30", 21), { need: 2, streak: 1 }); // 60% of 3 = 2
  assert.deepEqual(risk(S, k, "01:00", 1), { need: 2, streak: 1 }); // before the boundary
  S.daily.checks[k] = { a: { s: "done" } };
  assert.deepEqual(risk(S, k, "21:30", 21), { need: 1, streak: 1 });
  S.daily.checks[k].b = { s: "done" };
  assert.equal(risk(S, k, "21:30", 21), null); // passed
});

test("the calendar file is a valid daily event at the reminder time", () => {
  const ics = icsFor({ remind: "21:00" }, "2026-03-03", Date.UTC(2026, 2, 3, 10, 0, 0));
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n"));
  assert.ok(ics.includes("DTSTART:20260303T210000\r\n"));
  assert.ok(ics.includes("RRULE:FREQ=DAILY\r\n"));
  assert.ok(ics.includes("DTSTAMP:20260303T100000Z\r\n"));
  assert.equal((ics.match(/BEGIN:/g) || []).length, (ics.match(/END:/g) || []).length);
});
