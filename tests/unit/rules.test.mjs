// Unit tests for the rulebook. src/rules.js is pure, so none of this needs a
// browser. Numbers here must match docs/SPEC.md.
import test from "node:test";
import assert from "node:assert/strict";
import * as R from "../../src/rules.js";
import * as D from "../../src/dates.js";

const S = (over = {}) => ({ days: {}, frozen: [], ...over });
const closedDay = (extra = {}) => ({
  levers: [],
  pings: {},
  close: { dir: "Want", at: 1 },
  perfect: false,
  ...extra,
});

test("level curve: 100 aura for level 2, then 100 + 60 x level", () => {
  assert.equal(R.lvlOf(0).l, 1);
  assert.equal(R.lvlOf(99).l, 1);
  assert.equal(R.lvlOf(100).l, 2);
  assert.equal(R.lvlOf(100).into, 0);
  assert.equal(R.lvlOf(100).need, 220); // 100 + 2 * 60
  assert.equal(R.lvlOf(319).l, 2);
  assert.equal(R.lvlOf(320).l, 3);
  // The curve only ever goes up, and never skips a level.
  let prev = 1;
  for (let xp = 0; xp < 50000; xp += 7) {
    const l = R.lvlOf(xp).l;
    assert.ok(l === prev || l === prev + 1);
    prev = l;
  }
});

test("title tops out at the last rank", () => {
  assert.equal(R.title(1), "NPC");
  assert.equal(R.title(999), R.title(9));
});

test("streak counts back from today, or from yesterday if today is open", () => {
  const t = "2026-03-10";
  const s = S();
  ["2026-03-08", "2026-03-09", "2026-03-10"].forEach((k) => (s.days[k] = closedDay()));
  assert.equal(R.streak(s, t), 3);

  const open = S();
  ["2026-03-08", "2026-03-09"].forEach((k) => (open.days[k] = closedDay()));
  assert.equal(R.streak(open, t), 2, "an unclosed today does not break the streak yet");

  const broken = S();
  ["2026-03-06", "2026-03-09"].forEach((k) => (broken.days[k] = closedDay()));
  assert.equal(R.streak(broken, t), 1);
});

test("a freeze bridges a missed day", () => {
  const t = "2026-03-10";
  const s = S({ frozen: ["2026-03-09"] });
  ["2026-03-07", "2026-03-08", "2026-03-10"].forEach((k) => (s.days[k] = closedDay()));
  assert.equal(R.streak(s, t), 4, "frozen days count toward the streak");

  const two = S({ frozen: ["2026-03-08", "2026-03-09"] });
  two.days["2026-03-07"] = closedDay();
  two.days[t] = closedDay();
  assert.equal(R.streak(two, t), 4);
});

test("streak is zero with nothing closed", () => {
  assert.equal(R.streak(S(), "2026-03-10"), 0);
});

test("lastClosed finds the newest closed day", () => {
  const s = S();
  ["2026-01-02", "2026-03-09", "2026-02-11"].forEach((k) => (s.days[k] = closedDay()));
  s.days["2026-03-10"] = { levers: [], pings: {}, close: null };
  assert.equal(R.lastClosed(s), "2026-03-09");
});

test("progress weights quests 45%, three checks 25%, the close 30%", () => {
  const d = { levers: [], pings: {}, close: null };
  assert.equal(R.progress(d), 0);

  const half = { levers: [{ t: "a", done: true }, { t: "b" }], pings: {}, close: null };
  assert.ok(Math.abs(R.progress(half) - 0.225) < 1e-9);

  const checks = { levers: [], pings: { "11:00": "x", "13:30": "y", "15:15": "z" }, close: null };
  assert.ok(Math.abs(R.progress(checks) - 0.25) < 1e-9);

  const full = {
    levers: [
      { t: "a", done: true },
      { t: "b", done: true },
    ],
    pings: { "11:00": "x", "13:30": "y", "15:15": "z", "17:00": "w" },
    close: { dir: "Want" },
  };
  assert.equal(R.progress(full), 1);
  assert.ok(R.progress(full) <= 1, "progress never exceeds 1");

  const one = { levers: [{ t: "a", done: true }], pings: {}, close: null };
  assert.ok(Math.abs(R.progress(one) - 0.225) < 1e-9, "a lone quest counts as half of two");
});

test("mood order: ghost beats sleepy beats thriving beats sad beats good beats meh", () => {
  const t = "2026-03-10";
  const empty = { levers: [], pings: {}, close: null };
  const done = {
    levers: [
      { t: "a", done: true },
      { t: "b", done: true },
    ],
    pings: { "11:00": "x", "13:30": "y", "15:15": "z" },
    close: { dir: "Want" },
  };

  const ghosted = S();
  ghosted.days["2026-03-06"] = closedDay();
  assert.equal(R.mood(ghosted, empty, t, 10), "ghost", "three days silent and the pet fades");

  const sleepy = S();
  sleepy.days[t] = closedDay();
  assert.equal(R.mood(sleepy, done, t, 21), "sleepy", "after 20:00 a closed day sleeps");
  assert.equal(R.mood(sleepy, done, t, 10), "thriving", "the same day at 10:00 is thriving");

  const sad = S();
  sad.days["2026-03-08"] = closedDay();
  assert.equal(R.mood(sad, empty, t, 10), "sad", "yesterday missed and nothing done today");

  const good = S();
  good.days["2026-03-09"] = closedDay();
  const warming = {
    levers: [
      { t: "a", done: true },
      { t: "b", done: true },
    ],
    pings: { "11:00": "x" },
    close: null,
  };
  assert.equal(R.mood(good, warming, t, 10), "good");
  assert.equal(R.mood(good, empty, t, 10), "meh");
});

test("missing lists exactly what blocks a perfect day", () => {
  assert.deepEqual(R.missing({ levers: [], pings: {}, close: null }), [
    "add 2 more main quests",
    "3 reality checks",
    "the vibe check at night",
  ]);
  assert.deepEqual(R.missing({ levers: [{ t: "a", done: true }], pings: {}, close: null })[0], "add 1 more main quest");
  assert.deepEqual(
    R.missing({
      levers: [
        { t: "a", done: true },
        { t: "b", done: true },
      ],
      pings: { "11:00": "x", "13:30": "y", "15:15": "z" },
      close: { dir: "Want" },
    }),
    [],
    "nothing missing means a perfect day",
  );
});

test("loot table: the published drop rates hold over many rolls", () => {
  // A deterministic sequence, so the table is checked rather than luck.
  const at = (v) => R.roll(() => v);
  assert.equal(at(0.0).k, "leg");
  assert.equal(at(0.05).k, "frz");
  assert.equal(at(0.2).k, "mult");
  assert.equal(at(0.5).k, "stk");
  assert.equal(at(0.7).k, "card");
  assert.equal(at(0.95).k, "xp");

  let seed = 1;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const n = { leg: 0, frz: 0, mult: 0, stk: 0, card: 0, xp: 0 };
  for (let i = 0; i < 20000; i++) n[R.roll(rnd).k]++;
  const near = (got, want, tol) =>
    assert.ok(Math.abs(got / 20000 - want) < tol, `${got / 20000} vs ${want}`);
  near(n.leg, 0.03, 0.01);
  near(n.frz, 0.1, 0.02);
  near(n.mult, 0.13, 0.02);
  near(n.stk, 0.36, 0.03);
  near(n.card, 0.2, 0.02);
  near(n.xp, 0.18, 0.02);
});

test("day keys follow the local calendar, never UTC", () => {
  // 1 January, 00:30 local. toISOString() would call this 31 December in any
  // timezone east of UTC. dk() must not.
  const d = new Date(2026, 0, 1, 0, 30);
  assert.equal(D.dk(d), "2026-01-01");
  assert.equal(D.add("2026-02-28", 1), "2026-03-01");
  assert.equal(D.add("2028-02-28", 1), "2028-02-29", "leap year");
  assert.equal(D.add("2026-01-01", -1), "2025-12-31");
  assert.equal(D.dk(D.pk("2026-07-04")), "2026-07-04", "round trip");
});
