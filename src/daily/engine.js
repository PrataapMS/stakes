// The daily-habit engine. Deterministic: no DOM, no storage, no clock. Every
// function takes the state and the day it is about explicitly, so `node --test`
// can play whole months of it. Numbers live in tune.js.
//
// Habit data lives in S.daily (see D0). The streak, freezes and aura are shared
// with the reset loop: one economy, one flame.

import { add, pk, mk, wk, monthEnd, diff } from "../dates.js";
import { T, BOSSES } from "./tune.js";
import { has } from "../entitlements.js";

/** How many freezes a player may hold: the third slot is a (currently free) Pro feature. */
export const freezeMax = () => (has("freeze.slot3") ? T.freezeMax : T.freezeMax - 1);

/** A blank S.daily. Add fields here; state.js norm() merges saves over it. */
export const D0 = () => ({
  on: false, // onboarding finished
  profile: {
    areas: [],
    level: "bouncing",
    chrono: "normal",
    stage: "", // optional life stage: study | work | care | free | between
    start: 4, // the hour a new habit day begins
    wake: "07:00",
    remind: "21:00",
    thr: 0.6, // share of scheduled habits that passes a day
    boss: 0.7, // boss HP as a share of the month's scheduled check-ins
    starter: 4,
    since: null, // first habit day
  },
  habits: [],
  checks: {}, // day -> habitId -> { s: "done"|"skip"|"slip", v?, note?, at, late?, x? }
  tasks: {}, // day -> [{ id, t, done, x?, from? }]
  rec: {}, // day -> DayRecord, written once by settle()
  last: null, // last settled day
  hearts: 5,
  maxHearts: 5,
  combo: 0, // perfect habit days in a row, as of the last settled day
  comeback: null, // { since, run } while hearts are at zero
  ledger: [], // coins: [{ d: day, n: delta, r: reason }]
  perf: {}, // day -> 1 once the perfect-day bonus is paid
  bosses: {}, // "YYYY-MM" -> { name, max, heal, dead, at, roll }
  bounty: {}, // periodKey -> { key: claimedDay }
  inv: { own: [], theme: "", skin: "" },
  reviews: {}, // weekKey -> { worked, blocked, change, at }
  urges: { n: 0, days: {} },
  lvPaid: 1, // highest level whose coin bonus was paid
  ghostPaid: {}, // weekKey -> 1
  resetSeen: false, // the day-3 reset prompt was shown
  checks0: null, // first ever check-in day
  taskN: 0, // tasks ever finished (planner badge)
  cbDone: 0, // comebacks completed
  sgNo: [], // main quests offered as habits and turned down (lowercase), never offered again
  mchecks: {}, // "YYYY-MM" -> { at, landed, change } or { at, skip: 1 }: the monthly reset check
});

/* ---------- schedule ---------- */

/** Is habit h on the list for day k? Weekly-target habits are on it every day. */
export function isSched(h, k) {
  if (k < h.created || (h.archived && k >= h.archived)) return false;
  if (h.sched.t === "days") return h.sched.days.includes(pk(k).getDay());
  return true;
}
export const flex = (h) => h.sched.t === "week";

/** Habits on the list for day k, in their order. */
export const habitsOn = (D, k) =>
  D.habits.filter((h) => isSched(h, k)).sort((a, b) => a.order - b.order);

/**
 * Scheduled and done counts for a day. A skipped habit leaves the denominator.
 * A weekly-target habit counts only on the days it is done, so it never fails a day.
 */
export function dayStats(D, k) {
  const c = D.checks[k] || {};
  let sch = 0,
    done = 0;
  for (const h of D.habits) {
    if (!isSched(h, k)) continue;
    const s = c[h.id]?.s;
    if (s === "skip") continue;
    if (flex(h)) {
      if (s === "done") sch++, done++;
      continue;
    }
    sch++;
    if (s === "done") done++;
  }
  return { sch, done, pct: sch ? done / sch : 0 };
}
export const passOf = (st, thr) => st.sch > 0 && st.done / st.sch >= thr - 1e-9;
export const perfectOf = (st) => st.sch > 0 && st.done === st.sch;

/* ---------- the shared streak ---------- */

const closed = (S, k) => !!S.days?.[k]?.close;
/** Did habits pass day k? Settled days use their record, so later edits never rewrite history. */
export function dpass(S, k) {
  const D = S.daily;
  if (!D?.on) return false;
  const r = D.rec[k];
  return r ? r.pass : passOf(dayStats(D, k), D.profile.thr);
}
/** A day that keeps the flame alive: closed, frozen, or habits passed. */
export const counts = (S, k) => closed(S, k) || (S.frozen || []).includes(k) || dpass(S, k);
/** A settled habit day with nothing scheduled: neither passes nor breaks the streak. */
export const neutral = (S, k) => !!S.daily?.on && S.daily.rec[k]?.sch === 0 && !closed(S, k);

/** Days counted in a row ending on k (neutral days are stepped over, not counted). */
export function runTo(S, k) {
  let n = 0;
  for (let i = 0; i < 4000; i++, k = add(k, -1)) {
    if (counts(S, k)) n++;
    else if (!neutral(S, k)) break;
  }
  return n;
}
/** The streak as shown: from today if today counts already, otherwise from yesterday. */
export const streakAt = (S, t) => runTo(S, counts(S, t) ? t : add(t, -1));

/* ---------- coins ---------- */

export const coins = (D) => D.ledger.reduce((a, e) => a + e.n, 0);
/** Append a coin entry. Earnings are halved in comeback mode; spending never is. */
export function earn(D, k, n, r) {
  const v = n > 0 && D.comeback ? Math.floor(n / 2) : n;
  if (v) D.ledger.push({ d: k, n: v, r });
  return v;
}

/* ---------- closing days ---------- */

/** Combo multiplier for habit aura earned on day k. */
export const comboMult = (D) => Math.min(T.combo.max, 1 + T.combo.step * D.combo);

/**
 * Settle every unsettled habit day before `upto` (the current habit day), oldest first.
 * Idempotent: a day with a record is never settled twice. Returns events for the UI.
 */
export function settle(S, upto) {
  const D = S.daily,
    ev = [];
  if (!D?.on || !D.profile.since) return ev;
  let k = D.last ? add(D.last, 1) : D.profile.since;
  // A phone left in a drawer for a year still opens: cap the catch-up at 400 days.
  if (diff(k, upto) > 400) k = add(upto, -400);
  for (; k < upto; k = add(k, 1)) {
    if (!D.rec[k]) closeDay(S, k, ev);
    D.last = k;
  }
  return ev;
}

function closeDay(S, k, ev) {
  const D = S.daily,
    st = dayStats(D, k),
    pass = passOf(st, D.profile.thr),
    perfect = perfectOf(st);
  const r = (D.rec[k] = {
    sch: st.sch,
    done: st.done,
    pct: Math.round(st.pct * 100),
    pass,
    perfect,
    frz: false,
    heart: 0,
  });
  if (!st.sch) return; // nothing scheduled: the day is neutral
  let counted = pass || closed(S, k) || S.frozen.includes(k);
  if (!counted) {
    const before = runTo(S, add(k, -1));
    if (before > 0 && S.freezes > 0) {
      // A freeze only ever spends itself on a streak worth keeping.
      S.freezes--;
      S.frozen.push(k);
      r.frz = true;
      counted = true;
      ev.push({ k: "freeze", day: k, kept: before });
    } else {
      if (D.hearts > 0) {
        D.hearts--;
        r.heart = -1;
      }
      ev.push({ k: "heart", day: k, left: D.hearts, lost: before });
    }
  }
  D.combo = perfect ? D.combo + 1 : 0;
  if (D.comeback) {
    D.comeback.run = counted ? D.comeback.run + 1 : 0;
    const b = D.bosses[mk(k)];
    if (b && !b.dead) b.heal += Math.ceil(b.max * T.comeback.heal);
    if (D.comeback.run >= T.comeback.days) {
      D.comeback = null;
      D.hearts = Math.min(D.maxHearts, Math.max(D.hearts, T.comeback.hearts));
      D.cbDone = (D.cbDone || 0) + 1;
      ev.push({ k: "comebackDone", day: k });
    }
  } else if (D.hearts === 0) {
    D.comeback = { since: k, run: 0 };
    ev.push({ k: "comeback", day: k });
  } else if (perfect && D.hearts < D.maxHearts) {
    D.hearts++;
    r.heart = 1;
  }
  // Ghost rival: a finished week that beats the best week so far pays once.
  if (pk(k).getDay() === 0) {
    const w = wk(k),
      g = ghost(D, w);
    if (g && weekDone(D, w) > g.total && !D.ghostPaid[w]) {
      D.ghostPaid[w] = 1;
      earn(D, k, T.coin.ghost, "ghost");
      ev.push({ k: "ghost", day: k });
    }
  }
}

/* ---------- monthly boss ---------- */

/** Scheduled check-ins from k to the end of its month, with the current habits. */
export function schedLeft(D, k) {
  let n = 0;
  const end = monthEnd(k);
  for (let d = k; d <= end; d = add(d, 1))
    for (const h of D.habits) {
      if (!isSched(h, d)) continue;
      n += flex(h) ? h.sched.n / 7 : 1;
    }
  return n;
}

/** The boss for the month of k, spawned on first sight. `roll` picks the name. */
export function bossFor(D, k, name) {
  const m = mk(k);
  if (!D.bosses[m]) {
    const i = [...m].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % BOSSES.length;
    D.bosses[m] = {
      name: name || BOSSES[Math.abs(i)],
      max: Math.max(T.boss.min, Math.round(schedLeft(D, k) * D.profile.boss)),
      heal: 0,
      dead: null,
      at: k,
    };
  }
  return D.bosses[m];
}

/** Damage dealt this month: 1 per rewarded check-in, 3 per perfect-day crit. */
export function bossDmg(D, m) {
  let n = 0;
  for (const k in D.checks) {
    if (mk(k) !== m) continue;
    for (const c of Object.values(D.checks[k])) if (c.x && c.s === "done") n++;
  }
  for (const k in D.perf) if (mk(k) === m) n += T.boss.crit;
  return n;
}
export function bossHp(D, m) {
  const b = D.bosses[m];
  if (!b) return 0;
  return Math.max(0, Math.min(b.max, b.max + b.heal - bossDmg(D, m)));
}

/* ---------- ghost rival ---------- */

/** Check-ins done in the week starting w, optionally only up to day `upto`. */
export function weekDone(D, w, upto = add(w, 6)) {
  let n = 0;
  for (let k = w; k <= upto; k = add(k, 1))
    for (const c of Object.values(D.checks[k] || {})) if (c.s === "done") n++;
  return n;
}
/** The best full week before week w: { w, total, by: [cumulative per weekday] }, or null. */
export function ghost(D, w) {
  if (!D.profile.since) return null;
  let best = null;
  for (let s = wk(D.profile.since); s < w; s = add(s, 7)) {
    const total = weekDone(D, s);
    if (total && (!best || total > best.total)) best = { w: s, total };
  }
  if (!best) return null;
  best.by = [...Array(7)].map((_, i) => weekDone(D, best.w, add(best.w, i)));
  return best;
}

/* ---------- reads for the pet and the confront screen ---------- */

/** Today's habit share 0..1, or null when habits are off or nothing is scheduled. */
export function habitPct(S, k) {
  if (!S.daily?.on) return null;
  const st = dayStats(S.daily, k);
  return st.sch ? st.pct : null;
}
/** The newest day before `before` that counted (closed, frozen or passed). */
export function lastCounted(S, before) {
  const ks = new Set([
    ...Object.keys(S.days || {}),
    ...(S.frozen || []),
    ...Object.keys(S.daily?.rec || {}),
    ...Object.keys(S.daily?.checks || {}),
  ]);
  return [...ks]
    .filter((k) => k < before && counts(S, k))
    .sort()
    .pop();
}

/* ---------- per-habit reads (grid, insights) ---------- */

const st_ = (D, h, k) => D.checks[k]?.[h.id]?.s;

/**
 * A habit's current streak ending at t: scheduled days done in a row (skips and
 * unscheduled days are stepped over; today does not break it while still open).
 * For an N-times-a-week habit it is weeks in a row that hit N.
 */
export function habitStreak(D, h, t) {
  if (flex(h)) {
    let n = 0,
      w = wk(t);
    if (weekHits(D, h, w) < h.sched.n) w = add(w, -7);
    while (w >= wk(h.created) && weekHits(D, h, w) >= h.sched.n) n++, (w = add(w, -7));
    return n;
  }
  let n = 0,
    k = t;
  if (st_(D, h, k) !== "done") k = add(k, -1);
  for (let i = 0; i < 4000 && k >= h.created; i++, k = add(k, -1)) {
    if (!isSched(h, k)) continue;
    const s = st_(D, h, k);
    if (s === "done") n++;
    else if (s !== "skip") break;
  }
  return n;
}
/** Best run ever, same rules as habitStreak. */
export function habitBest(D, h, t) {
  let best = 0,
    n = 0;
  if (flex(h)) {
    for (let w = wk(h.created); w <= wk(t); w = add(w, 7)) {
      n = weekHits(D, h, w) >= h.sched.n ? n + 1 : 0;
      best = Math.max(best, n);
    }
    return best;
  }
  for (let k = h.created; k <= t; k = add(k, 1)) {
    if (!isSched(h, k)) continue;
    const s = st_(D, h, k);
    if (s === "done") best = Math.max(best, ++n);
    else if (s !== "skip" && k < t) n = 0;
  }
  return best;
}
export const weekHits = (D, h, w) => {
  let n = 0;
  for (let i = 0; i < 7; i++) if (st_(D, h, add(w, i)) === "done") n++;
  return n;
};

/** Done / scheduled for one habit over [a, b] (skips leave the denominator). */
export function habitRange(D, h, a, b) {
  let sch = 0,
    done = 0;
  for (let k = a; k <= b; k = add(k, 1)) {
    if (!isSched(h, k)) continue;
    const s = st_(D, h, k);
    if (s === "skip") continue;
    if (s === "done") done++;
    if (!flex(h)) sch++;
  }
  if (flex(h)) sch = Math.max(done, Math.round(((diff(a, b) + 1) / 7) * h.sched.n));
  return { sch, done, pct: sch ? done / sch : 0 };
}

/* ---------- the shop ---------- */

/**
 * Why item `it` can't be bought right now, or "" if it can. Costs are always shown
 * before buying, and coins are only ever earned (invariant 6).
 */
export function cantBuy(S, it, k) {
  const D = S.daily;
  if (["theme", "skin"].includes(it.kind) && D.inv.own.includes(it.id)) return "owned";
  if (it.needs && !has(it.needs)) return "locked";
  const fmax = freezeMax();
  if (it.id === "freeze" && S.freezes >= fmax) return `you hold the max (${fmax})`;
  if (it.id === "heart" && D.comeback) return "comeback mode: earn them back";
  if (it.id === "heart" && D.hearts >= D.maxHearts) return "hearts are full";
  if (it.id === "reroll") {
    const b = D.bosses[mk(k)];
    if (!b || b.dead) return "no boss to re-roll";
  }
  const c = coins(D);
  if (c < it.cost) return `need ${it.cost - c} more`;
  return "";
}

/** Buy `it` on day k. Returns "" on success, or the reason it can't be bought. */
export function buy(S, it, k, pickName) {
  const why = cantBuy(S, it, k),
    D = S.daily;
  if (why) return why;
  D.ledger.push({ d: k, n: -it.cost, r: "shop:" + it.id });
  if (it.id === "freeze") S.freezes++;
  if (it.id === "heart") D.hearts++;
  if (it.id === "reroll") {
    const b = D.bosses[mk(k)];
    b.name = pickName(b.name);
    b.rematch = 0;
  }
  if (it.kind === "theme" || it.kind === "skin") {
    D.inv.own.push(it.id);
    D.inv[it.kind] = it.id;
  }
  return "";
}
