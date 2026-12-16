// Wrapped card data: right numbers, nothing private on the cards.
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../../src/daily/engine.js";
import { wrapData } from "../../src/daily/wrapped.js";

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
  D.habits = [habit("a", { name: "vape free", priv: true }), habit("b", { name: "read" })];
  return {
    days: {},
    frozen: [],
    freezes: 0,
    best: 0,
    xp: 0,
    setup: { anti: "Ten half-built apps." },
    daily: D,
  };
}
const done = (D, id, k) => ((D.checks[k] = D.checks[k] || {})[id] = { s: "done", x: 1 });

test("week numbers and a masked top habit", () => {
  const S = S0();
  for (const k of ["2026-03-09", "2026-03-10", "2026-03-11"]) done(S.daily, "a", k);
  done(S.daily, "b", "2026-03-09");
  const w = wrapData(S, "week", "2026-03-11");
  assert.equal(w.label, "week of 9 mar");
  assert.equal(w.done, 4);
  assert.equal(w.passed, 3);
  assert.equal(w.top.name, "a private habit");
  assert.equal(w.top.streak, 3);
  assert.ok(!JSON.stringify(w).includes("vape"));
});

test("a boss named after the bad ending is masked; the month label reads well", () => {
  const S = S0();
  E.bossFor(S.daily, "2026-03-11", "ten half-built apps");
  const m = wrapData(S, "month", "2026-03-11");
  assert.equal(m.label, "march 2026");
  assert.equal(m.boss.name, "a personal boss");
  assert.equal(m.boss.left, 20);
  assert.ok(!JSON.stringify(m).toLowerCase().includes("half-built"));
  S.daily.bosses["2026-03"].name = "sir procrastinot";
  assert.equal(wrapData(S, "month", "2026-03-11").boss.name, "sir procrastinot");
});
