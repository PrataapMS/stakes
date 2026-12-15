// Reset -> habits: main quests become suggested habits linked back to the reset.
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../../src/daily/engine.js";
import { suggest, adopt, areaOf, leversOf } from "../../src/daily/suggest.js";

const S0 = () => ({ days: {}, frozen: [], freezes: 1, setup: { anti: "a" }, daily: E.D0() });
const lev = (...t) => ({ levers: t.map((x) => ({ t: x, done: false })) });

test("areas are guessed from the words, discipline by default", () => {
  assert.equal(areaOf("ship the landing page"), "money");
  assert.equal(areaOf("run 2k"), "body");
  assert.equal(areaOf("read a chapter"), "mind");
  assert.equal(areaOf("10 min meditation"), "peace");
  assert.equal(areaOf("cold shower"), "discipline");
});

test("levers come from the latest day nearby, including just after midnight", () => {
  const S = S0();
  S.days["2026-03-01"] = lev("old");
  S.days["2026-03-05"] = lev("new", " ");
  assert.deepEqual(leversOf(S, "2026-03-04"), ["new"]); // tomorrow's calendar day still counts
  assert.deepEqual(leversOf(S, "2026-03-03"), ["old"]);
  assert.deepEqual(leversOf(S, "2026-03-20"), []); // over two weeks old
});

test("suggest up to 3, skipping existing habits and ones turned down", () => {
  const S = S0();
  S.days["2026-03-03"] = lev("ship a feature", "run 2k", "read", "call mum");
  assert.equal(suggest(S, "2026-03-03").length, 3);
  adopt(S, [], "2026-03-03", [{ name: "ship a feature" }]);
  const s = suggest(S, "2026-03-03");
  assert.deepEqual(
    s.map((d) => d.name),
    ["run 2k", "read", "call mum"],
  );
  adopt(S, s.slice(0, 1), "2026-03-03");
  assert.deepEqual(
    suggest(S, "2026-03-03").map((d) => d.name),
    ["read", "call mum"],
  );
});

test("adopting switches daily on gently and links each habit to the reset", () => {
  const S = S0();
  S.days["2026-03-03"] = lev("ship a feature", "run 2k");
  const n = adopt(S, suggest(S, "2026-03-03"), "2026-03-03");
  const D = S.daily;
  assert.equal(n, 2);
  assert.equal(D.on, true);
  assert.equal(D.profile.level, "fresh");
  assert.equal(D.profile.since, "2026-03-03");
  assert.deepEqual(D.profile.areas, ["money", "body"]);
  assert.equal(D.hearts, 5);
  assert.ok(D.habits.every((h) => h.src === "reset:2026-03-03" && h.diff === 1));
  assert.equal(new Set(D.habits.map((h) => h.id)).size, 2);
  assert.ok(D.bosses["2026-03"]);
  // On an existing profile, adopting leaves the settings alone.
  D.profile.level = "locked";
  S.days["2026-03-04"] = lev("stretch");
  adopt(S, suggest(S, "2026-03-04"), "2026-03-04");
  assert.equal(D.profile.level, "locked");
  assert.equal(D.habits.length, 3);
  assert.deepEqual(
    D.habits.map((h) => h.order),
    [0, 1, 2],
  );
});
