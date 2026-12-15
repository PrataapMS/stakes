// The monthly reset check.
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../../src/daily/engine.js";
import { mcPending, antiName, mcSave } from "../../src/daily/month.js";

function S0() {
  const D = E.D0();
  D.on = true;
  D.profile.since = "2026-02-20";
  return {
    days: {},
    frozen: [],
    freezes: 1,
    setup: { done: true, anti: "Ten half-built apps." },
    daily: D,
  };
}

test("pending from the second month on, for players who did the reset", () => {
  const S = S0();
  assert.equal(mcPending(S, "2026-02-27"), false); // first month
  assert.equal(mcPending(S, "2026-03-01"), true);
  S.setup.done = false;
  assert.equal(mcPending(S, "2026-03-01"), false);
});

test("boss names come from the bad ending's first line", () => {
  assert.equal(antiName("Ten half-built apps.\nand more"), "ten half-built apps");
  assert.equal(
    antiName("still a senior dev in five years with nothing of my own shipped"),
    "still a senior dev in five years with…",
  );
  assert.equal(antiName(""), "");
});

test("the check pays once, renames a fresh boss, rewrites the bad ending", () => {
  const S = S0();
  E.bossFor(S.daily, "2026-03-01");
  const xp = mcSave(S, "2026-03-01", {
    landed: "half",
    anti: "no users, ever",
    change: "ship weekly",
    name: true,
  });
  assert.equal(xp, 20);
  assert.equal(S.setup.anti, "no users, ever");
  assert.equal(S.daily.bosses["2026-03"].name, "no users, ever");
  assert.deepEqual(S.daily.mchecks["2026-03"], {
    at: "2026-03-01",
    landed: "half",
    change: "ship weekly",
  });
  assert.equal(mcSave(S, "2026-03-02", { landed: "yes" }), 0); // once per month
  assert.equal(mcPending(S, "2026-03-05"), false);
});

test("a rematch keeps its name; a skip pays nothing and stops asking", () => {
  const S = S0();
  const b = E.bossFor(S.daily, "2026-03-01", "sir procrastinot");
  b.rematch = 1;
  mcSave(S, "2026-03-01", { name: true });
  assert.equal(b.name, "sir procrastinot");
  assert.equal(mcSave(S, "2026-04-01", { skip: true }), 0);
  assert.equal(mcPending(S, "2026-04-02"), false);
});
