// Wrapped: the numbers on the three story cards for a week or a month. Pure. Private habit
// names and anything taken from the reset answers are masked: the cards are made to be shared.

import { add, wk, mk, monthEnd, diff } from "../dates.js";
import { dpass, flex, habitRange, habitStreak, streakAt, bossHp } from "./engine.js";
import { span } from "./progress.js";
import { antiName } from "./month.js";
import { lvlOf, title } from "../rules.js";

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/** kind "week" | "month", seen from day t. */
export function wrapData(S, kind, t) {
  const D = S.daily,
    a0 = kind === "month" ? mk(t) + "-01" : wk(t),
    a = D.profile.since && D.profile.since > a0 ? D.profile.since : a0;
  const s = span(D, a, t);
  let passed = 0,
    perfect = 0;
  for (let k = a; k <= t; k = add(k, 1)) {
    if (dpass(S, k)) passed++;
    if (D.perf[k]) perfect++;
  }
  const top = D.habits
    .filter((h) => !h.archived && !flex(h))
    .map((h) => ({ h, r: habitRange(D, h, h.created > a ? h.created : a, t) }))
    .filter((x) => x.r.sch >= 1)
    .sort((x, y) => y.r.pct - x.r.pct || y.r.done - x.r.done)[0];
  const m = mk(t),
    b = D.bosses[m],
    l = lvlOf(S.xp).l;
  const fromReset = b && S.setup?.anti && b.name === antiName(S.setup.anti);
  return {
    kind,
    label:
      kind === "month"
        ? `${MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}`
        : `week of ${a0.slice(8).replace(/^0/, "")} ${MONTHS[+a0.slice(5, 7) - 1].slice(0, 3)}`,
    pct: s.pct,
    done: s.done,
    passed,
    perfect,
    streak: streakAt(S, t),
    best: Math.max(S.best || 0, streakAt(S, t)),
    top: top && {
      icon: top.h.icon,
      name: top.h.priv ? "a private habit" : top.h.name,
      pct: top.r.pct,
      streak: habitStreak(D, top.h, t),
    },
    level: l,
    rank: title(l),
    boss: b && {
      name: fromReset ? "a personal boss" : b.name,
      hp: bossHp(D, m),
      max: b.max,
      dead: !!b.dead,
      left: diff(t, monthEnd(t)),
    },
  };
}
