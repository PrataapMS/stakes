// The daily-habit engine. src/daily/engine.js takes the clock as an argument, so
// whole months can be played here without a browser. Numbers must match SPEC §3.12.
import test from "node:test";
import assert from "node:assert/strict";
import * as E from "../../src/daily/engine.js";
import * as R from "../../src/rules.js";
import { add, hday, wk, mk, monthEnd } from "../../src/dates.js";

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
  created: "2026-01-01",
  archived: null,
  ...over,
});
/** A state with daily habits switched on since `since`. */
function S0(habits = [habit("a"), habit("b")], since = "2026-03-02", over = {}) {
  const D = E.D0();
  D.on = true;
  D.profile.since = since;
  D.habits = habits;
  return { days: {}, frozen: [], freezes: 0, daily: Object.assign(D, over) };
}
const done = (S, k, ...ids) => {
  S.daily.checks[k] = S.daily.checks[k] || {};
  for (const id of ids) S.daily.checks[k][id] = { s: "done", at: 0, x: 1 };
};

test("habit day: before the boundary hour it is still yesterday", () => {
  assert.equal(hday(4, new Date(2026, 2, 10, 0, 30)), "2026-03-09");
  assert.equal(hday(4, new Date(2026, 2, 10, 3, 59)), "2026-03-09");
  assert.equal(hday(4, new Date(2026, 2, 10, 4, 0)), "2026-03-10");
  assert.equal(hday(0, new Date(2026, 2, 10, 0, 0)), "2026-03-10");
  // month and year rollover
  assert.equal(hday(4, new Date(2027, 0, 1, 1, 0)), "2026-12-31");
  assert.equal(hday(5, new Date(2026, 2, 1, 2, 0)), "2026-02-28");
});

test("week and month keys", () => {
  assert.equal(wk("2026-03-11"), "2026-03-09"); // Wednesday -> Monday
  assert.equal(wk("2026-03-15"), "2026-03-09"); // Sunday belongs to the week before
  assert.equal(wk("2026-03-09"), "2026-03-09");
  assert.equal(mk("2026-03-09"), "2026-03");
  assert.equal(monthEnd("2026-02-10"), "2026-02-28");
  assert.equal(monthEnd("2028-02-10"), "2028-02-29");
});

test("schedule: weekdays, archived and not-yet-created habits", () => {
  const h = habit("a", { sched: { t: "days", days: [1, 3] }, created: "2026-03-03" });
  assert.equal(E.isSched(h, "2026-03-02"), false); // before created
  assert.equal(E.isSched(h, "2026-03-04"), true); // Wednesday
  assert.equal(E.isSched(h, "2026-03-05"), false); // Thursday
  h.archived = "2026-03-09";
  assert.equal(E.isSched(h, "2026-03-11"), false);
});

test("day stats: skips leave the denominator; weekly targets only count when done", () => {
  const S = S0([habit("a"), habit("b"), habit("w", { sched: { t: "week", n: 3 } })]);
  const k = "2026-03-02";
  S.daily.checks[k] = { a: { s: "done" }, b: { s: "skip" } };
  assert.deepEqual(E.dayStats(S.daily, k), { sch: 1, done: 1, pct: 1 });
  S.daily.checks[k].w = { s: "done" };
  assert.deepEqual(E.dayStats(S.daily, k), { sch: 2, done: 2, pct: 1 });
});

test("streak: with habits off it is exactly the old closed-or-frozen rule", () => {
  const S = { days: {}, frozen: [] };
  const c = { levers: [], pings: {}, close: { dir: "Want" }, perfect: false };
  S.days["2026-03-08"] = c;
  S.days["2026-03-09"] = c;
  assert.equal(R.streak(S, "2026-03-10"), 2);
  S.daily = E.D0(); // present but switched off
  assert.equal(R.streak(S, "2026-03-10"), 2);
});

test("streak: passed habit days count, neutral days are stepped over", () => {
  const S = S0([habit("a", { sched: { t: "days", days: [1, 2, 3, 4, 5] } })], "2026-03-02");
  for (let k = "2026-03-02"; k <= "2026-03-06"; k = add(k, 1)) done(S, k, "a"); // Mon–Fri
  E.settle(S, "2026-03-10"); // settle through Monday 9th (missed)
  assert.equal(S.daily.rec["2026-03-07"].sch, 0); // Saturday neutral
  assert.equal(R.streak(S, "2026-03-09"), 5); // weekend skipped, today open
  done(S, "2026-03-09", "a");
  // live: today passes before it is settled
  const S2 = S0([habit("a", { sched: { t: "days", days: [1, 2, 3, 4, 5] } })], "2026-03-02");
  for (let k = "2026-03-02"; k <= "2026-03-06"; k = add(k, 1)) done(S2, k, "a");
  E.settle(S2, "2026-03-09");
  done(S2, "2026-03-09", "a");
  assert.equal(R.streak(S2, "2026-03-09"), 6);
});

test("settle: threshold decides a pass; a failed day spends a freeze before a heart", () => {
  const S = S0();
  S.freezes = 1;
  done(S, "2026-03-02", "a", "b"); // perfect
  done(S, "2026-03-03", "a"); // 50% < 60%: fail
  const ev = E.settle(S, "2026-03-04");
  assert.equal(S.daily.rec["2026-03-02"].perfect, true);
  assert.equal(S.daily.rec["2026-03-03"].pass, false);
  assert.equal(S.daily.rec["2026-03-03"].frz, true);
  assert.deepEqual(S.frozen, ["2026-03-03"]);
  assert.equal(S.freezes, 0);
  assert.equal(S.daily.hearts, 5);
  assert.equal(ev[0].k, "freeze");
  assert.equal(R.streak(S, "2026-03-04"), 2);
});

test("settle: no freeze is wasted on a zero streak; a heart is lost instead", () => {
  const S = S0();
  S.freezes = 2;
  E.settle(S, "2026-03-03"); // day 1 missed, no streak yet
  assert.equal(S.freezes, 2);
  assert.equal(S.daily.hearts, 4);
});

test("settle: 1, 3 and 40 missed days, and it is idempotent", () => {
  for (const n of [1, 3, 40]) {
    const S = S0([habit("a")], "2026-03-01", { hearts: 5, maxHearts: 5 });
    done(S, "2026-03-01", "a");
    const upto = add("2026-03-02", n);
    E.settle(S, upto);
    assert.equal(S.daily.last, add(upto, -1));
    assert.equal(Object.keys(S.daily.rec).length, n + 1);
    const lost = Math.min(5, n);
    assert.equal(S.daily.hearts, 5 - lost, `after ${n} missed days`);
    const snap = JSON.stringify(S);
    assert.deepEqual(E.settle(S, upto), []);
    assert.equal(JSON.stringify(S), snap);
  }
});

test("settle: a day with nothing scheduled neither passes nor costs a heart", () => {
  const S = S0([habit("a", { sched: { t: "days", days: [1] } })], "2026-03-02");
  done(S, "2026-03-02", "a");
  E.settle(S, "2026-03-09");
  assert.equal(S.daily.hearts, 5);
  assert.equal(R.streak(S, "2026-03-09"), 1);
});

test("settle: a closed reset day protects the streak even if habits failed", () => {
  const S = S0();
  S.days["2026-03-02"] = { levers: [], pings: {}, close: { dir: "Want" }, perfect: false };
  E.settle(S, "2026-03-03");
  assert.equal(S.daily.hearts, 5);
  assert.equal(R.streak(S, "2026-03-03"), 1);
});

test("combo grows on perfect days, resets otherwise, and caps the multiplier at 1.5", () => {
  const S = S0();
  for (let i = 0; i < 7; i++) done(S, add("2026-03-02", i), "a", "b");
  E.settle(S, "2026-03-09");
  assert.equal(S.daily.combo, 7);
  assert.equal(E.comboMult(S.daily), 1.5);
  done(S, "2026-03-09", "a");
  E.settle(S, "2026-03-10");
  assert.equal(S.daily.combo, 0);
  assert.equal(E.comboMult(S.daily), 1);
});

test("hearts: perfect days restore one, up to the max", () => {
  const S = S0([habit("a")], "2026-03-02", { hearts: 3, maxHearts: 5 });
  for (let i = 0; i < 4; i++) done(S, add("2026-03-02", i), "a");
  E.settle(S, "2026-03-06");
  assert.equal(S.daily.hearts, 5);
});

test("comeback: zero hearts halves coins, heals the boss, 3 passed days refill to 3", () => {
  const S = S0([habit("a")], "2026-03-02", { hearts: 1, maxHearts: 5 });
  E.bossFor(S.daily, "2026-03-02");
  const ev = E.settle(S, "2026-03-03");
  assert.equal(S.daily.hearts, 0);
  assert.ok(S.daily.comeback);
  assert.ok(ev.some((e) => e.k === "comeback"));
  assert.equal(E.earn(S.daily, "2026-03-03", 10, "test"), 5);
  assert.equal(E.earn(S.daily, "2026-03-03", -40, "shop"), -40);
  for (let i = 0; i < 3; i++) done(S, add("2026-03-03", i), "a");
  const ev2 = E.settle(S, "2026-03-06");
  assert.equal(S.daily.comeback, null);
  assert.equal(S.daily.hearts, 3);
  assert.ok(ev2.some((e) => e.k === "comebackDone"));
  assert.ok(S.daily.bosses["2026-03"].heal > 0);
});

test("coins always equal the ledger sum", () => {
  const D = E.D0();
  [5, 10, -3, 1, 100, -50].forEach((n, i) => E.earn(D, "2026-03-0" + (i + 1), n, "t"));
  assert.equal(E.coins(D), 63);
});

test("boss: HP from the month's scheduled check-ins, 1 per check-in, 3 per perfect day", () => {
  const S = S0([habit("a"), habit("b")], "2026-03-01");
  const b = E.bossFor(S.daily, "2026-03-01");
  assert.equal(b.max, Math.round(31 * 2 * 0.7));
  assert.equal(E.bossFor(S.daily, "2026-03-20"), b); // one boss per month
  done(S, "2026-03-01", "a", "b");
  S.daily.perf["2026-03-01"] = 1;
  assert.equal(E.bossDmg(S.daily, "2026-03"), 5);
  assert.equal(E.bossHp(S.daily, "2026-03"), b.max - 5);
  // un-rewarded (late) check-ins deal no damage
  S.daily.checks["2026-03-02"] = { a: { s: "done", late: true } };
  assert.equal(E.bossDmg(S.daily, "2026-03"), 5);
});

test("boss: a full simulated month of perfect days defeats it; a lazy one is a rematch", () => {
  const S = S0([habit("a"), habit("b"), habit("c")], "2026-03-01");
  E.bossFor(S.daily, "2026-03-01");
  for (let k = "2026-03-01"; k <= "2026-03-31"; k = add(k, 1)) {
    done(S, k, "a", "b", "c");
    S.daily.perf[k] = 1;
  }
  E.settle(S, "2026-04-01");
  assert.equal(E.bossHp(S.daily, "2026-03"), 0);
  const L = S0([habit("a"), habit("b"), habit("c")], "2026-03-01");
  E.bossFor(L.daily, "2026-03-01");
  for (let k = "2026-03-01"; k <= "2026-03-31"; k = add(k, 2)) done(L, k, "a");
  E.settle(L, "2026-04-01");
  assert.ok(E.bossHp(L.daily, "2026-03") > 0);
});

test("ghost: best earlier week; beating it pays once when the week settles", () => {
  const S = S0([habit("a"), habit("b")], "2026-03-02");
  for (let i = 0; i < 7; i++) done(S, add("2026-03-02", i), "a"); // week 1: 7
  for (let i = 0; i < 7; i++) done(S, add("2026-03-09", i), "a", "b"); // week 2: 14
  const g = E.ghost(S.daily, "2026-03-09");
  assert.equal(g.total, 7);
  assert.equal(g.by[2], 3);
  const ev = E.settle(S, "2026-03-16");
  assert.ok(ev.some((e) => e.k === "ghost"));
  assert.equal(E.coins(S.daily), 50);
  E.settle(S, "2026-03-16");
  assert.equal(E.coins(S.daily), 50);
});

test("shop: costs come from earned coins only; limits hold; cosmetics are bought once", async () => {
  const { SHOP } = await import("../../src/daily/tune.js");
  const it = (id) => SHOP.find((x) => x.id === id);
  const S = S0();
  S.freezes = 2;
  const k = "2026-03-10";
  assert.equal(E.buy(S, it("freeze"), k), "need 50 more");
  E.earn(S.daily, k, 500, "test");
  assert.equal(E.buy(S, it("freeze"), k), "");
  assert.equal(S.freezes, 3);
  assert.match(E.buy(S, it("freeze"), k), /max/);
  assert.equal(E.buy(S, it("heart"), k), "hearts are full");
  S.daily.hearts = 3;
  assert.equal(E.buy(S, it("heart"), k), "");
  assert.equal(S.daily.hearts, 4);
  S.daily.comeback = { since: k, run: 0 };
  assert.match(E.buy(S, it("heart"), k), /comeback/);
  S.daily.comeback = null;
  E.bossFor(S.daily, k);
  assert.equal(
    E.buy(S, it("reroll"), k, () => "new name"),
    "",
  );
  assert.equal(S.daily.bosses["2026-03"].name, "new name");
  assert.equal(E.buy(S, it("t-mint"), k), "");
  assert.equal(S.daily.inv.theme, "t-mint");
  assert.equal(E.buy(S, it("t-mint"), k), "owned");
  // 500 - 50 - 40 - 60 - 150
  assert.equal(E.coins(S.daily), 200);
  assert.equal(
    E.coins(S.daily),
    S.daily.ledger.reduce((a, e) => a + e.n, 0),
  );
});

test("badges are a read of the record", async () => {
  const { earned } = await import("../../src/daily/badges.js");
  const S = S0([habit("a"), habit("w", { name: "wake at 07:00", key: "wake" })], "2026-03-01");
  assert.deepEqual(earned(S, "2026-03-01"), []);
  for (let i = 0; i < 21; i++) {
    const k = add("2026-03-01", i);
    S.daily.checks[k] = {
      a: { s: "done", at: new Date(2026, 2, 1 + i, 23, 30).getTime() },
      w: { s: "done", at: 0 },
    };
  }
  E.settle(S, "2026-03-22");
  const got = earned(S, "2026-03-22");
  for (const id of ["h1", "s3", "s7", "s14", "pweek", "early", "night"])
    assert.ok(got.includes(id), id);
  assert.ok(!got.includes("s30"));
  assert.ok(!got.includes("slay1"));
  S.daily.bosses["2026-03"] = { dead: "2026-03-20" };
  assert.ok(earned(S, "2026-03-22").includes("slay1"));
});
