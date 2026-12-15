// Onboarding generator: every one of the 135 answer combinations must give a valid,
// duplicate-free starter set sized for the chosen level (SPEC §3.12).
import test from "node:test";
import assert from "node:assert/strict";
import { generate, AREAS, PACKS } from "../../src/daily/packs.js";
import { T } from "../../src/daily/tune.js";

const areas = AREAS.map((a) => a[0]);
const choices = [
  ...areas.map((a) => [a]),
  ...areas.flatMap((a, i) => areas.slice(i + 1).map((b) => [a, b])),
];

test("all 15 × 3 × 3 = 135 answer combinations make a valid starter set", () => {
  assert.equal(choices.length, 15);
  let n = 0;
  for (const ch of choices)
    for (const level of ["fresh", "bouncing", "locked"])
      for (const chrono of ["early", "normal", "owl"]) {
        const g = generate({ areas: ch, level, chrono }, "2026-03-02");
        n++;
        const L = T.levels[level];
        assert.equal(g.habits.length, L.starter, `${ch}/${level}`);
        assert.equal(new Set(g.habits.map((h) => h.id)).size, g.habits.length);
        assert.equal(new Set(g.habits.map((h) => h.name)).size, g.habits.length);
        // the first habit is always the first (keystone) habit of the first area
        assert.equal(g.habits[0].key, PACKS[ch[0]][0][0]);
        if (ch.length === 2) assert.equal(g.habits[1].key, PACKS[ch[1]][0][0]);
        for (const h of g.habits) {
          assert.ok(h.name && !h.name.includes("{"), h.name);
          assert.equal(h.priv, h.kind === "quit");
          assert.ok([1, 2, 3].includes(h.diff));
          assert.equal(h.created, "2026-03-02");
          if (h.key === "wake") assert.ok(h.name.includes(T.chrono[chrono].wake));
        }
        assert.equal(g.profile.thr, L.thr);
        assert.equal(g.profile.start, T.chrono[chrono].start);
        assert.equal(g.hearts, L.hearts);
      }
  assert.equal(n, 135);
});

test("fresh start halves build targets but never a quit limit", () => {
  const f = generate({ areas: ["mind", "discipline"], level: "fresh", chrono: "normal" }, "x");
  assert.equal(f.habits.find((h) => h.key === "read").name, "read 5 pages");
  const l = generate({ areas: ["discipline"], level: "locked", chrono: "normal" }, "x");
  assert.equal(l.habits.find((h) => h.key === "social").target.v, 30);
});

test("one area is used up first, then topped up from discipline", () => {
  const g = generate({ areas: ["peace"], level: "locked", chrono: "owl" }, "x");
  assert.deepEqual(
    g.habits.map((h) => h.area),
    ["peace", "peace", "peace", "discipline", "discipline", "discipline"],
  );
});

test("bad answers are refused", () => {
  assert.throws(() => generate({ areas: [], level: "fresh", chrono: "early" }, "x"));
  assert.throws(() => generate({ areas: ["body"], level: "nope", chrono: "early" }, "x"));
});
