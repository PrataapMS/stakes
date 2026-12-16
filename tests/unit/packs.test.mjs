// Onboarding generator: every answer combination must give a valid, duplicate-free starter set
// sized for the chosen level, plus extra ideas (SPEC §3.12), and the life stage must shape it.
import test from "node:test";
import assert from "node:assert/strict";
import {
  generate,
  AREAS,
  PACKS,
  STAGES,
  EXTRA,
  ranked,
  ideas,
  BY_KEY,
} from "../../src/daily/packs.js";
import { T } from "../../src/daily/tune.js";
import * as E from "../../src/daily/engine.js";

const areas = AREAS.map((a) => a[0]);
const choices = [
  ...areas.map((a) => [a]),
  ...areas.flatMap((a, i) => areas.slice(i + 1).map((b) => [a, b])),
];
const stages = ["", ...STAGES.map((s) => s[0])];

test("every library habit is well formed, with a reason", () => {
  const keys = new Set();
  for (const [a, hs] of Object.entries(PACKS)) {
    assert.ok(hs.length >= 8, `${a} has ${hs.length}`);
    for (const h of hs) {
      assert.ok(!keys.has(h.key), "duplicate key " + h.key);
      keys.add(h.key);
      assert.ok(h.why.length > 20 && h.why.length < 100, h.key);
      assert.equal(h.name.includes("{v}"), h.v > 0, h.key);
      for (const s of [...h.boost, ...h.skip]) assert.ok(stages.includes(s), h.key + " " + s);
    }
  }
  assert.ok(keys.size >= 40);
});

test("all 15 × 3 × 3 × 6 answer combinations make a valid starter set and ideas", () => {
  let n = 0;
  for (const ch of choices)
    for (const level of ["fresh", "bouncing", "locked"])
      for (const chrono of ["early", "normal", "owl"])
        for (const stage of stages) {
          const g = generate({ areas: ch, level, chrono, stage }, "2026-03-02");
          n++;
          const L = T.levels[level];
          const all = [...g.habits, ...g.extras];
          assert.equal(g.habits.length, L.starter, `${ch}/${level}/${stage}`);
          assert.equal(g.extras.length, EXTRA);
          assert.equal(new Set(all.map((h) => h.id)).size, all.length);
          // the first habit is the top-ranked habit of the first area for that stage
          assert.equal(g.habits[0].key, ranked(ch[0], stage)[0].key);
          if (ch.length === 2) assert.equal(g.habits[1].key, ranked(ch[1], stage)[0].key);
          for (const h of all) {
            assert.ok(h.name && !h.name.includes("{"), h.name);
            assert.equal(h.priv, h.kind === "quit");
            assert.ok([1, 2, 3].includes(h.diff));
            assert.ok(
              !stage || !BY_KEY[h.key].skip.includes(stage),
              `${h.key} skipped for ${stage}`,
            );
            if (h.key === "wake") assert.ok(h.name.includes(T.chrono[chrono].wake));
          }
          assert.equal(g.profile.stage, stage);
          assert.equal(g.profile.thr, L.thr);
          assert.equal(g.hearts, L.hearts);
        }
  assert.equal(n, 15 * 3 * 3 * 6);
});

test("life stage shapes the defaults: no spending log for students, study first", () => {
  const st = generate(
    { areas: ["money", "mind"], level: "bouncing", chrono: "normal", stage: "study" },
    "x",
  );
  const keys = [...st.habits, ...st.extras].map((h) => h.key);
  assert.ok(!keys.includes("spend"));
  assert.equal(st.habits[0].key, "side");
  assert.equal(st.habits[1].key, "study");
  const ret = generate({ areas: ["body"], level: "fresh", chrono: "early", stage: "free" }, "x");
  assert.equal(ret.habits[0].key, "steps");
  assert.ok(![...ret.habits, ...ret.extras].some((h) => h.key === "strength"));
  // no stage: the classic keystones
  const none = generate({ areas: ["mind", "peace"], level: "fresh", chrono: "normal" }, "x");
  assert.deepEqual(
    none.habits.map((h) => h.key),
    ["read", "outside", "learn"],
  );
});

test("fresh start halves build targets but never a quit limit; weekly habits keep their schedule", () => {
  const f = generate({ areas: ["mind", "discipline"], level: "fresh", chrono: "normal" }, "x");
  assert.equal(f.habits.find((h) => h.key === "read").name, "read 5 pages");
  const l = generate({ areas: ["discipline"], level: "locked", chrono: "normal" }, "x");
  assert.equal(l.habits.find((h) => h.key === "social").target.v, 30);
  const b = generate({ areas: ["body"], level: "locked", chrono: "normal" }, "x");
  assert.deepEqual([...b.habits, ...b.extras].find((h) => h.key === "strength").sched, {
    t: "week",
    n: 2,
  });
});

test("one area is used up first, then topped up from discipline", () => {
  const g = generate({ areas: ["peace"], level: "locked", chrono: "owl" }, "x");
  assert.deepEqual(
    g.habits.map((h) => h.area),
    Array(6).fill("peace"),
  );
  const f = generate({ areas: ["peace"], level: "fresh", chrono: "owl" }, "x");
  assert.deepEqual(
    f.extras.map((h) => h.area),
    Array(4).fill("peace"),
  );
});

test("ideas skip what you have, lead with your areas, alternate between them", () => {
  const D = E.D0();
  D.profile.areas = ["body", "money"];
  D.profile.stage = "study";
  D.habits = [{ key: "move", name: "move 20 min", archived: null }];
  const i = ideas(D, 12);
  assert.equal(i.length, 12);
  assert.ok(!i.some((e) => e.key === "move" || e.key === "spend"));
  assert.deepEqual(
    i.slice(0, 2).map((e) => e.area),
    ["body", "money"],
  );
  assert.equal(i[1].key, "side"); // boosted for students
});

test("bad answers are refused; an unknown stage is ignored", () => {
  assert.throws(() => generate({ areas: [], level: "fresh", chrono: "early" }, "x"));
  assert.throws(() => generate({ areas: ["body"], level: "nope", chrono: "early" }, "x"));
  assert.equal(
    generate({ areas: ["body"], level: "fresh", chrono: "early", stage: "x" }, "x").profile.stage,
    "",
  );
});
