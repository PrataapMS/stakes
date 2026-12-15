// The monthly reset check: on a new month, a player who did the reset answers three short
// questions before the month's boss steps out of the fog. Pure: no DOM.

import { add, mk } from "../dates.js";
import { T } from "./tune.js";
import { bossFor } from "./engine.js";

/** True when month mk(k) still waits for its reset check. Never in the first month. */
export function mcPending(S, k) {
  const D = S.daily,
    m = mk(k);
  if (!D.on || !S.setup?.done || D.mchecks[m]) return false;
  return mk(D.profile.since) < m;
}

/** A boss name from the first line of the bad ending, cut at a word, at most 40 characters. */
export function antiName(anti) {
  let t = String(anti || "")
    .split("\n")[0]
    .trim()
    .replace(/[.!?,;:]+$/, "");
  if (t.length > 40) t = t.slice(0, 40).replace(/\s+\S*$/, "") + "…";
  return t.toLowerCase();
}

/** The month that ended before mk(k)'s and whether its boss went down. */
export function lastMonth(S, k) {
  const pm = mk(add(mk(k) + "-01", -1)),
    b = S.daily.bosses[pm];
  return { m: pm, boss: b || null, slain: !!b?.dead };
}

/**
 * Save the check for the month of k. a = { landed, anti, change, name }. Rewrites the bad ending
 * if it changed, names a fresh (non-rematch) boss after it when asked. Returns the aura to pay:
 * once per month, and nothing for a skip.
 */
export function mcSave(S, k, a) {
  const D = S.daily,
    m = mk(k);
  if (D.mchecks[m]) return 0;
  if (a.skip) {
    D.mchecks[m] = { at: k, skip: 1 };
    return 0;
  }
  const anti = String(a.anti || "").trim();
  if (anti && anti !== S.setup.anti.trim()) S.setup.anti = anti;
  const b = bossFor(D, k);
  const nm = antiName(S.setup.anti);
  if (a.name && nm && !b.rematch) b.name = nm;
  D.mchecks[m] = {
    at: k,
    landed: ["yes", "half", "no"].includes(a.landed) ? a.landed : "",
    change: String(a.change || "")
      .trim()
      .slice(0, 200),
  };
  return T.xp.mcheck;
}
