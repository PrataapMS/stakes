// Bounties: 3 daily, 2 weekly and 1 monthly challenge, drawn from a seed of the
// period key so the same day always gets the same ones. Progress is read from the
// record; claiming pays coins once per bounty per period. No DOM here.

import { add, mk, wk, monthEnd } from "../dates.js";
import { hash } from "../util.js";
import { BOUNTY } from "./tune.js";
import { dayStats, perfectOf, dpass, bossHp, flex, isSched } from "./engine.js";

const DAILY = ["am", "tasks", "perfect", "clean", "early"];
const WEEKLY = ["w5", "wcombo", "wreview", "wevery"];
const MONTHLY = ["mboss", "m14"];

/** Seeded pick of n keys: the same seed always gives the same keys, in the same order. */
export function draw(pool, n, seed) {
  let h = hash(seed) || 1;
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) % 2147483648;
    const j = Math.floor((h / 2147483648) * (i + 1)); // high bits: an LCG's low bits barely vary
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

const hm = (ms) => {
  const d = new Date(ms);
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
};

/** [progress, goal] for one bounty on habit day k. */
export function progressOf(S, key, k) {
  const D = S.daily,
    c = Object.values(D.checks[k] || {}).filter((e) => e.s === "done" && !e.late);
  const w = wk(k),
    m = mk(k);
  const weekDays = [...Array(7)].map((_, i) => add(w, i)).filter((d) => d <= k);
  switch (key) {
    case "am":
      return [c.filter((e) => e.at && new Date(e.at).getHours() < 12).length, 2];
    case "tasks": {
      const ts = D.tasks[k] || [];
      return [ts.filter((t) => t.done).length, Math.max(1, ts.length)];
    }
    case "perfect":
      return [perfectOf(dayStats(D, k)) ? 1 : 0, 1];
    case "clean": {
      const q = D.habits.filter((h) => h.kind === "quit").map((h) => h.id);
      return [q.some((id) => D.checks[k]?.[id]?.s === "done") ? 1 : 0, 1];
    }
    case "early":
      return [c.some((e) => e.at && hm(e.at) < D.profile.remind) ? 1 : 0, 1];
    case "w5":
      return [weekDays.filter((d) => dpass(S, d)).length, 5];
    case "wcombo": {
      let run = 0,
        best = 0;
      for (const d of weekDays) {
        const p = D.rec[d] ? D.rec[d].perfect : perfectOf(dayStats(D, d));
        run = p ? run + 1 : 0;
        best = Math.max(best, run);
      }
      return [best, 3];
    }
    case "wreview":
      return [D.reviews[w] ? 1 : 0, 1];
    case "wevery": {
      const hs = D.habits.filter((h) => !h.archived && h.created <= add(w, 6));
      const ok = hs.filter((h) => {
        const need = flex(h)
          ? Math.min(3, h.sched.n)
          : Math.min(3, [...Array(7)].filter((_, i) => isSched(h, add(w, i))).length);
        const got = [...Array(7)].filter(
          (_, i) => D.checks[add(w, i)]?.[h.id]?.s === "done",
        ).length;
        return got >= need;
      });
      return [ok.length, Math.max(1, hs.length)];
    }
    case "mboss":
      return [D.bosses[m] && bossHp(D, m) === 0 ? 1 : 0, 1];
    case "m14": {
      // Settled days this month in a row, newest first, without losing a heart.
      let n = 0;
      for (let d = add(k, -1); mk(d) === m; d = add(d, -1)) {
        const r = D.rec[d];
        if (!r || r.heart < 0) break;
        n++;
      }
      return [n, 14];
    }
  }
  return [0, 1];
}

/** The bounties live on habit day k, with progress and claim state. */
export function bounties(S, k) {
  const D = S.daily;
  const hasQuit = D.habits.some((h) => h.kind === "quit" && !h.archived);
  const daily = draw(
    DAILY.filter((x) => x !== "clean" || hasQuit),
    3,
    "d" + k,
  );
  const sets = [
    ["daily", k, daily],
    ["weekly", wk(k), draw(WEEKLY, 2, "w" + wk(k))],
    ["monthly", mk(k), draw(MONTHLY, 1, "m" + mk(k))],
  ];
  return sets.flatMap(([period, pk, keys]) =>
    keys.map((key) => {
      const [p, goal] = progressOf(S, key, k);
      return {
        key,
        period,
        pk,
        label: BOUNTY[key][0],
        coins: BOUNTY[key][1],
        p: Math.min(p, goal),
        goal,
        claimed: !!D.bounty[pk]?.[key],
        ends: period === "daily" ? k : period === "weekly" ? add(pk, 6) : monthEnd(k),
      };
    }),
  );
}

/** Claim a finished bounty: pays its coins once. Returns the coins paid, or 0. */
export function claim(S, pk, key, k, earn) {
  const D = S.daily,
    b = bounties(S, k).find((x) => x.pk === pk && x.key === key);
  if (!b || b.claimed || b.p < b.goal) return 0;
  (D.bounty[pk] = D.bounty[pk] || {})[key] = k;
  return earn(D, k, b.coins, "bounty:" + key) || 0;
}
