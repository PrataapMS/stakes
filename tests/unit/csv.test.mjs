// The monthly CSV grid: one row per habit, one column per day, private names masked.
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../../src/daily/engine.js";
import { monthCSV, field } from "../../src/daily/csv.js";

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

test("month CSV: 1 done, 0 missed, skip, blank ahead; private names masked", () => {
  const D = E.D0();
  D.habits = [
    habit("read", { name: "read, 5 pages" }),
    habit("vape", { kind: "quit", priv: true, order: 1 }),
  ];
  D.checks["2026-03-01"] = { read: { s: "done" }, vape: { s: "done" } };
  D.checks["2026-03-02"] = { read: { s: "skip" }, vape: { s: "slip" } };
  D.checks["2026-03-03"] = { read: { s: "done", late: true } };
  const csv = monthCSV(D, "2026-03", "2026-03-04");
  const lines = csv.trimEnd().split("\r\n");
  assert.equal(lines.length, 3);
  const head = lines[0].split(",");
  assert.equal(head.length, 2 + 31 + 3);
  assert.equal(head[2], "2026-03-01");
  assert.equal(head[32], "2026-03-31");
  assert.ok(lines[1].startsWith('"read, 5 pages",build,1,skip,1,,,'));
  assert.ok(lines[1].endsWith(",2,3,67")); // today is scheduled, as on the grid
  assert.ok(lines[2].startsWith("private habit,quit,1,slip,0,,"));
  assert.ok(lines[2].endsWith(",1,4,25"));
  assert.ok(!csv.includes("vape"));
});

test("fields cannot smuggle a spreadsheet formula", () => {
  assert.equal(field("=HYPERLINK(1)"), "'=HYPERLINK(1)");
  assert.equal(field("-1+2"), "'-1+2");
  assert.equal(field('say "hi"'), '"say ""hi"""');
  assert.equal(field(0), "0");
});
