// Pure game rules. Every function takes the state (or a day) explicitly and
// touches no DOM, no storage and no module-level mutable data, so `node --test`
// can exercise the whole rulebook. See docs/SPEC.md for the numbers.

import { TITLES, STK, CARDS, RAR } from "./data.js";
import { add, pk, today, hour } from "./dates.js";
import { streakAt, counts, habitPct, lastCounted } from "./daily/engine.js";

/** Level curve: level 1 costs 100 aura, each level after costs 100 + 60 x level. */
export function lvlOf(xp) {
  let l = 1,
    need = 100,
    base = 0;
  while (xp >= base + need) {
    base += need;
    l++;
    need = 100 + l * 60;
  }
  return { l, base, need, into: xp - base };
}

export const title = (l) => TITLES[Math.min(l - 1, TITLES.length - 1)];

export const closed = (S, k) => !!S.days[k]?.close;

export const lastClosed = (S) =>
  Object.keys(S.days)
    .filter((k) => closed(S, k))
    .sort()
    .pop();

/**
 * Consecutive counted days ending today (or yesterday, if today does not count yet).
 * A day counts when it was closed, frozen, or its habits passed (SPEC §3.3).
 */
export const streak = (S, t = today()) => streakAt(S, t);
export { counts };

/**
 * Today's vibe meter, 0..1: quests 45%, first three reality checks 25%, close 30%.
 * With habits (`hp`, 0..1) they weigh 15% when the reset loop is in use that day,
 * and all of it when it is not, so quests stay the main thing.
 */
export function progress(d, hp = null) {
  const lv = d.levers.filter((x) => x.t.trim());
  const lp = lv.length ? lv.filter((x) => x.done).length / Math.max(2, lv.length) : 0;
  const pp = Math.min(3, Object.keys(d.pings).length) / 3;
  const base = Math.min(1, lp * 0.45 + pp * 0.25 + (d.close ? 0.3 : 0));
  if (hp == null) return base;
  const used = lv.length || Object.keys(d.pings).length || d.close;
  return used ? Math.min(1, base * 0.85 + hp * 0.15) : hp;
}

/** Pet mood, worst first: ghost > sleepy > thriving > sad > good > meh. */
export function mood(S, d, t = today(), h = hour()) {
  const lc = S.daily?.on ? lastCounted(S, t) : lastClosed(S);
  if (lc && (pk(t) - pk(lc)) / 864e5 >= 3 && !counts(S, t)) return "ghost";
  if (d.close && h >= 20) return "sleepy";
  const p = progress(d, habitPct(S, t));
  if (p >= 0.99) return "thriving";
  const y = add(t, -1);
  if (lc && lc < y && !S.frozen.includes(y) && p < 0.3) return "sad";
  if (p >= 0.35) return "good";
  return "meh";
}

/** What still stands between this day and a perfect day. Empty array = perfect. */
export function missing(d) {
  const m = [];
  const lv = d.levers.filter((x) => x.t.trim());
  const un = lv.filter((x) => !x.done).length;
  if (lv.length < 2) m.push(`add ${2 - lv.length} more main quest${lv.length === 1 ? "" : "s"}`);
  else if (un) m.push(`${un} main quest${un > 1 ? "s" : ""}`);
  const p = Object.keys(d.pings).length;
  if (p < 3) m.push(`${3 - p} reality check${3 - p > 1 ? "s" : ""}`);
  if (!d.close) m.push("the vibe check at night");
  return m;
}

/** One chest roll. `rnd` is injectable so the drop table can be tested. */
export function roll(rnd = Math.random) {
  const pickFrom = (a) => a[Math.floor(rnd() * a.length)];
  const r = rnd();
  if (r < 0.03) return { k: "leg", label: "legendary: +250 aura" };
  if (r < 0.13) return { k: "frz", label: "streak freeze" };
  if (r < 0.26) return { k: "mult", label: "2× aura all of tomorrow" };
  if (r < 0.62) {
    const pool = STK.map((s, i) => i).filter((i) => {
      const ra = STK[i][2];
      return (
        ra === "c" ||
        (ra === "r" && rnd() < 0.5) ||
        (ra === "e" && rnd() < 0.2) ||
        (ra === "l" && rnd() < 0.06)
      );
    });
    const i = pickFrom(pool);
    return { k: "stk", i, label: STK[i][0] + " sticker · " + RAR[STK[i][2]] };
  }
  if (r < 0.82) return { k: "card", label: pickFrom(CARDS) };
  return { k: "xp", label: "+40 aura" };
}
