// The reset feeds the habit game: the day's main quests (levers) become suggested
// habits, linked back with `src` so their sheet can say what they are fighting.
// Pure: no DOM.

import { add } from "../dates.js";
import { T } from "./tune.js";
import { bossFor } from "./engine.js";
import { AREAS } from "./packs.js";

const GUESS = [
  ["body", /\b(run|walk|gym|lift|push|stretch|sleep|water|yoga|steps|workout|train|swim|cycle)/i],
  ["peace", /\b(meditat|breath|pray|gratitude|phone|screen|nature|calm|journal)/i],
  ["mind", /\b(read|learn|study|course|book|practi[cs]e|lesson|language)/i],
  ["money", /\b(ship|build|code|apply|client|sell|work|app|job|invoice|budget|save|pitch|post)/i],
];
const ICON = Object.fromEntries(AREAS.map(([k, , i]) => [k, i]));

/** A best guess at a lever's area; discipline when nothing matches. */
export const areaOf = (t) => (GUESS.find(([, re]) => re.test(t)) || ["discipline"])[0];

/** The levers of the latest day within two weeks of k that has any: the quests to suggest from. */
export function leversOf(S, k) {
  const from = add(k, -14),
    to = add(k, 1); // just after midnight the reset's day is already tomorrow's
  const days = Object.keys(S.days)
    .filter((d) => d > from && d <= to)
    .sort()
    .reverse();
  for (const d of days) {
    const l = (S.days[d].levers || []).map((x) => x.t.trim()).filter(Boolean);
    if (l.length) return l;
  }
  return [];
}

/** Up to 3 habit drafts from the levers, skipping any that already exist as a habit. */
export function suggest(S, k) {
  const have = new Set([
    ...S.daily.habits.filter((h) => !h.archived).map((h) => h.name.toLowerCase()),
    ...(S.daily.sgNo || []),
  ]);
  return leversOf(S, k)
    .filter((t) => !have.has(t.toLowerCase().slice(0, 60)))
    .slice(0, 3)
    .map((t) => {
      const area = areaOf(t);
      return { name: t.slice(0, 60), area, icon: ICON[area] };
    });
}

/**
 * Add the chosen drafts as daily habits on day k, linked to the reset. A player who never set up
 * daily habits gets the gentlest settings (fresh start, normal day), all editable later.
 */
export function adopt(S, drafts, k, declined = []) {
  const D = S.daily;
  D.sgNo = [...new Set([...(D.sgNo || []), ...declined.map((d) => d.name.toLowerCase())])];
  if (!drafts.length) return 0;
  if (!D.on) {
    const L = T.levels.fresh,
      C = T.chrono.normal;
    D.on = true;
    Object.assign(D.profile, {
      areas: [...new Set(drafts.map((d) => d.area))].slice(0, 2),
      level: "fresh",
      chrono: "normal",
      start: C.start,
      wake: C.wake,
      remind: C.remind,
      thr: L.thr,
      boss: L.boss,
      starter: drafts.length,
      since: k,
    });
    D.hearts = D.maxHearts = L.hearts;
  }
  let order = Math.max(-1, ...D.habits.map((h) => h.order));
  for (const d of drafts)
    D.habits.push({
      id: "h-r" + k.replace(/-/g, "") + ++order,
      name: d.name,
      icon: d.icon,
      area: d.area,
      kind: "build",
      sched: { t: "daily" },
      target: null,
      diff: 1,
      priv: false,
      src: "reset:" + k,
      order,
      created: k,
      archived: null,
    });
  bossFor(D, k);
  return drafts.length;
}
