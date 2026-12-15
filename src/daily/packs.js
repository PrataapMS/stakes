// Starter habit packs and the onboarding generator. Pure: three answers in,
// a starter set out. Everything it makes can be edited afterwards.

import { T } from "./tune.js";

export const AREAS = [
  ["body", "body", "💪"],
  ["mind", "mind", "🧠"],
  ["money", "money & career", "💸"],
  ["discipline", "discipline", "⚔️"],
  ["peace", "peace", "🌿"],
];

// [key, name template, icon, kind, target value, unit, difficulty]. Order = priority:
// the first habit of each area is its easiest keystone.
export const PACKS = {
  body: [
    ["move", "move {v} min", "🏃", "build", 20, "min", 2],
    ["water", "drink {v} L water", "💧", "build", 2, "L", 1],
    ["lights", "lights out on time", "🌙", "build", 0, "", 2],
  ],
  mind: [
    ["read", "read {v} pages", "📖", "build", 10, "pages", 1],
    ["learn", "learn {v} min", "🎓", "build", 20, "min", 2],
    ["journal", "journal {v} lines", "✍️", "build", 3, "lines", 1],
  ],
  money: [
    ["deep", "deep work {v} min, one project", "🎯", "build", 45, "min", 3],
    ["spend", "log today's spending", "🧾", "build", 0, "", 1],
    ["impulse", "no impulse buys", "🛑", "quit", 0, "", 2],
  ],
  discipline: [
    ["wake", "wake at {wake}", "⏰", "build", 0, "", 2],
    ["phone", "no phone for the first {v} min", "📵", "quit", 30, "min", 2],
    ["social", "social media under {v} min", "📱", "quit", 30, "min", 2],
  ],
  peace: [
    ["outside", "{v} min outside", "🌳", "build", 10, "min", 1],
    ["meditate", "meditate {v} min", "🧘", "build", 5, "min", 1],
    ["grateful", "{v} things you're grateful for", "🙏", "build", 3, "things", 1],
  ],
};

/** Every pack habit's area, by key. */
export const AREA_OF = Object.fromEntries(
  Object.entries(PACKS).flatMap(([a, hs]) => hs.map((h) => [h[0], a])),
);

const ORDER = AREAS.map((a) => a[0]);

/** Round-robin over the chosen areas; one area is topped up from discipline (or body). */
export function draw(areas, n) {
  const src = [...areas];
  if (src.length === 1) src.push(src[0] === "discipline" ? "body" : "discipline");
  const out = [];
  if (src.length === 2 && areas.length === 1) {
    // one area: take all of it first, then fill
    for (const a of src) for (const h of PACKS[a]) if (out.length < n) out.push(h);
    return out;
  }
  for (let i = 0; out.length < n && i < 3; i++)
    for (const a of src) if (out.length < n && PACKS[a][i]) out.push(PACKS[a][i]);
  return out;
}

/** Make a habit object from a pack row. Quit habits stay private by default. */
export function fromPack(row, { half = false, wake = "07:00", since, order = 0 }) {
  const [key, tpl, icon, kind, v0, unit, diff] = row;
  const v = v0 && half ? Math.max(1, Math.round(v0 / 2)) : v0;
  // Quit-habit limits ("under 30 min") are rules, not effort, so they are never halved.
  const val = kind === "quit" ? v0 : v;
  return {
    id: "h-" + key,
    key,
    name: tpl.replace("{v}", String(val)).replace("{wake}", wake),
    icon,
    area: AREA_OF[key],
    kind,
    sched: { t: "daily" },
    target: val ? { v: val, u: unit } : null,
    diff,
    priv: kind === "quit",
    src: null,
    order,
    created: since,
    archived: null,
  };
}

/**
 * Answers -> { profile, habits }.
 * areas: 1–2 of AREAS; level: fresh | bouncing | locked; chrono: early | normal | owl.
 */
export function generate({ areas, level, chrono }, since) {
  const L = T.levels[level],
    C = T.chrono[chrono];
  const pick = areas.filter((a) => ORDER.includes(a)).slice(0, 2);
  if (!pick.length || !L || !C) throw new Error("bad onboarding answers");
  const habits = draw(pick, L.starter).map((row, i) =>
    fromPack(row, { half: L.half, wake: C.wake, since, order: i }),
  );
  return {
    profile: {
      areas: pick,
      level,
      chrono,
      start: C.start,
      wake: C.wake,
      remind: C.remind,
      thr: L.thr,
      boss: L.boss,
      starter: L.starter,
      since,
    },
    habits,
    hearts: L.hearts,
  };
}
