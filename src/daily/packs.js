// The habit library and the onboarding generator. Pure: a few answers in, a starter set and a
// handful of extra ideas out. Everything it makes can be edited afterwards.
//
// Each habit has a one-line reason grounded in common health and behaviour guidance (WHO
// activity and sleep advice, habit research), written in our own words. `boost` lists the
// life stages it is promoted for; `skip` the stages it is never suggested to.

import { T } from "./tune.js";

export const AREAS = [
  ["body", "body", "💪"],
  ["mind", "mind", "🧠"],
  ["money", "money & career", "💸"],
  ["discipline", "discipline", "⚔️"],
  ["peace", "peace", "🌿"],
];

/** Optional life stage: what most days are filled with. Shapes the defaults, never required. */
export const STAGES = [
  ["study", "studying"],
  ["work", "working"],
  ["care", "caring for others"],
  ["free", "retired"],
  ["between", "in between"],
];

const H = (key, name, icon, o = {}) => ({
  key,
  name,
  icon,
  kind: o.kind || "build",
  v: o.v || 0,
  unit: o.unit || "",
  diff: o.diff || 1,
  sched: o.sched || { t: "daily" },
  boost: o.boost || [],
  skip: o.skip || [],
  why: o.why || "",
});

// Order = priority within an area: the first is its easiest keystone.
export const PACKS = {
  body: [
    H("move", "move {v} min", "🏃", {
      v: 20,
      unit: "min",
      diff: 2,
      why: "about 150 active minutes a week is the adult baseline; 20 a day covers it.",
    }),
    H("water", "drink {v} L water", "💧", {
      v: 2,
      unit: "L",
      why: "most adults need around 2 litres of fluid a day, more in heat or training.",
    }),
    H("lights", "lights out on time", "🌙", {
      diff: 2,
      why: "a steady bedtime sets your body clock better than catching up at weekends.",
    }),
    H("steps", "walk {v} steps", "👟", {
      v: 7000,
      unit: "steps",
      boost: ["free", "care"],
      why: "around 7,000 steps a day is where the big health gains show up in large studies.",
    }),
    H("strength", "strength training", "🏋️", {
      diff: 3,
      sched: { t: "week", n: 2 },
      skip: ["free"],
      why: "muscle-strengthening twice a week is part of the standard activity advice.",
    }),
    H("stretch", "stretch or mobility {v} min", "🤸", {
      v: 10,
      unit: "min",
      boost: ["free", "work"],
      why: "moving every joint daily keeps stiffness away, more so with age or desk days.",
    }),
    H("veg", "fruit or veg at {v} meals", "🥦", {
      v: 2,
      unit: "meals",
      why: "five portions a day is the usual guidance; two meals gets you most of the way.",
    }),
    H("stand", "stand up once an hour", "🧍", {
      boost: ["work", "study"],
      skip: ["free"],
      why: "breaking up long sitting helps your back, energy and blood sugar.",
    }),
    H("daylight", "morning daylight {v} min", "☀️", {
      v: 10,
      unit: "min",
      why: "light early in the day anchors your body clock and helps you sleep at night.",
    }),
  ],
  mind: [
    H("read", "read {v} pages", "📖", {
      v: 10,
      unit: "pages",
      why: "a few pages a day adds up to a dozen books a year.",
    }),
    H("learn", "learn {v} min", "🎓", {
      v: 20,
      unit: "min",
      diff: 2,
      why: "short daily practice beats occasional long sessions for remembering.",
    }),
    H("journal", "journal {v} lines", "✍️", {
      v: 3,
      unit: "lines",
      why: "writing a few lines a day helps you notice patterns and settle your head.",
    }),
    H("study", "study block {v} min, phone away", "📚", {
      v: 25,
      unit: "min",
      diff: 2,
      boost: ["study"],
      skip: ["free"],
      why: "focused blocks with short breaks get more done than long distracted ones.",
    }),
    H("recall", "recall today's lesson {v} min", "🧩", {
      v: 10,
      unit: "min",
      boost: ["study"],
      skip: ["free", "care"],
      why: "testing yourself on what you learned is what makes it stick.",
    }),
    H("language", "practise a language {v} min", "🗣️", {
      v: 10,
      unit: "min",
      why: "ten minutes every day beats an hour once a week.",
    }),
    H("puzzle", "a puzzle or game that makes you think", "♟️", {
      boost: ["free"],
      why: "keeping the mind busy and curious is linked with healthier ageing.",
    }),
    H("podcast", "listen to something that teaches you", "🎧", {
      boost: ["care", "work"],
      why: "a commute or chores can double as learning time.",
    }),
  ],
  money: [
    H("deep", "deep work {v} min, one project", "🎯", {
      v: 45,
      unit: "min",
      diff: 3,
      skip: ["free"],
      why: "one protected block on the thing that matters moves it more than a busy day.",
    }),
    H("impulse", "no impulse buys", "🛑", {
      kind: "quit",
      diff: 2,
      why: "waiting before you buy kills most purchases you'd regret.",
    }),
    H("save", "move money to savings", "🏦", {
      sched: { t: "week", n: 1 },
      why: "paying yourself first, every week, is the most reliable way to save.",
    }),
    H("skill", "career skill {v} min", "🛠️", {
      v: 20,
      unit: "min",
      diff: 2,
      boost: ["work", "between"],
      skip: ["free"],
      why: "a little practice every day compounds into the next job or raise.",
    }),
    H("spend", "log today's spending", "🧾", {
      skip: ["study", "free"],
      why: "writing spending down is the quickest way to see where money leaks.",
    }),
    H("budget", "check the budget", "📊", {
      sched: { t: "week", n: 1 },
      boost: ["care", "free"],
      why: "a weekly look keeps the month from surprising you.",
    }),
    H("reach", "one job application or outreach", "📨", {
      diff: 2,
      boost: ["between"],
      skip: ["free", "study"],
      why: "steady daily outreach beats waiting for the perfect opening.",
    }),
    H("side", "side project {v} min", "🚀", {
      v: 30,
      unit: "min",
      diff: 2,
      boost: ["study"],
      skip: ["free"],
      why: "half an hour a day ships more than a free weekend that never comes.",
    }),
    H("cook", "cook instead of ordering", "🍳", {
      boost: ["study", "work"],
      why: "home cooking is cheaper and usually healthier than delivery.",
    }),
  ],
  discipline: [
    H("wake", "wake at {wake}", "⏰", {
      diff: 2,
      why: "a steady wake time is the strongest single anchor for your sleep.",
    }),
    H("phone", "no phone for the first {v} min", "📵", {
      kind: "quit",
      v: 30,
      unit: "min",
      diff: 2,
      why: "starting the day on your own terms protects your focus.",
    }),
    H("social", "social media under {v} min", "📱", {
      kind: "quit",
      v: 30,
      unit: "min",
      diff: 2,
      why: "a set limit turns endless scrolling into a choice.",
    }),
    H("plan", "plan tomorrow's top 3", "🗒️", {
      boost: ["work", "study"],
      why: "deciding the night before saves willpower for the doing.",
    }),
    H("bed", "make your bed", "🛏️", {
      why: "a two-minute win first thing makes the next one easier.",
    }),
    H("snooze", "no snooze", "🔕", {
      kind: "quit",
      why: "snoozing fragments the last stretch of sleep and makes mornings harder.",
    }),
    H("screens", "screens off {v} min before bed", "🌒", {
      v: 30,
      unit: "min",
      diff: 2,
      why: "less screen time before bed helps you fall asleep faster.",
    }),
    H("tidy", "tidy for {v} min", "🧹", {
      v: 10,
      unit: "min",
      boost: ["care", "free"],
      why: "a short daily reset keeps mess from becoming a project.",
    }),
  ],
  peace: [
    H("outside", "{v} min outside", "🌳", {
      v: 10,
      unit: "min",
      why: "time outdoors lowers stress, even in short doses.",
    }),
    H("meditate", "meditate {v} min", "🧘", {
      v: 5,
      unit: "min",
      why: "a few quiet minutes a day trains attention and calm.",
    }),
    H("grateful", "{v} things you're grateful for", "🙏", {
      v: 3,
      unit: "things",
      why: "naming good things shifts attention away from what's wrong.",
    }),
    H("connect", "message or call someone you care about", "💬", {
      boost: ["free", "between"],
      why: "regular contact with people is one of the strongest predictors of wellbeing.",
    }),
    H("breathe", "slow breathing {v} min", "🌬️", {
      v: 3,
      unit: "min",
      boost: ["study", "work"],
      why: "slow, steady breathing calms the stress response in minutes.",
    }),
    H("family", "phone-free time with family {v} min", "👨‍👩‍👧", {
      v: 20,
      unit: "min",
      boost: ["care"],
      skip: ["study"],
      why: "undivided attention matters more than the number of hours.",
    }),
    H("fun", "{v} min just for fun", "🎨", {
      v: 20,
      unit: "min",
      boost: ["care", "work"],
      why: "play and hobbies refill what work and caring use up.",
    }),
    H("doom", "no doomscrolling in bed", "🛌", {
      kind: "quit",
      why: "bed is for sleep; the scroll can wait until morning.",
    }),
  ],
};

/** Every library habit's area, by key. */
export const AREA_OF = Object.fromEntries(
  Object.entries(PACKS).flatMap(([a, hs]) => hs.map((h) => [h.key, a])),
);
/** Every library habit, by key. */
export const BY_KEY = Object.fromEntries(
  Object.values(PACKS).flatMap((hs) => hs.map((h) => [h.key, h])),
);

const ORDER = AREAS.map((a) => a[0]);

/** An area's habits for a life stage: skipped ones out, boosted ones first, then by priority. */
export function ranked(area, stage) {
  const hs = PACKS[area].filter((h) => !stage || !h.skip.includes(stage));
  if (!stage) return hs;
  return [
    ...hs.filter((h) => h.boost.includes(stage)),
    ...hs.filter((h) => !h.boost.includes(stage)),
  ];
}

/**
 * Round-robin over the chosen areas, the first habit of each area first. One area is used up
 * before topping up from discipline (or body). Returns `n` library habits.
 */
export function draw(areas, n, stage = "") {
  const src = [...areas];
  if (src.length === 1) src.push(src[0] === "discipline" ? "body" : "discipline");
  const lists = src.map((a) => ranked(a, stage));
  const out = [];
  if (areas.length === 1) {
    for (const l of lists) for (const h of l) if (out.length < n) out.push(h);
    return out;
  }
  for (let i = 0; out.length < n && i < 12; i++)
    for (const l of lists) if (out.length < n && l[i]) out.push(l[i]);
  return out;
}

/** Half, kept to a round number: 25 min -> 10, 10 pages -> 5, 3 min -> 2, 7,000 steps -> 3,500. */
const halve = (v) =>
  v >= 10 ? Math.max(5, Math.floor(v / 10) * 5) : Math.max(1, Math.round(v / 2));

/** Make a habit object from a library entry. Quit habits stay private by default. */
export function fromPack(e, { half = false, wake = "07:00", since, order = 0 }) {
  const v = e.v && half && e.kind !== "quit" ? halve(e.v) : e.v;
  // Quit-habit limits ("under 30 min") are rules, not effort, so they are never halved; neither
  // is a step count rounded oddly: halving 7,000 steps gives 3,500.
  return {
    id: "h-" + e.key,
    key: e.key,
    name: e.name.replace("{v}", String(v)).replace("{wake}", wake),
    icon: e.icon,
    area: AREA_OF[e.key],
    kind: e.kind,
    sched: { ...e.sched },
    target: v ? { v, u: e.unit } : null,
    diff: e.diff,
    priv: e.kind === "quit",
    src: null,
    order,
    created: since,
    archived: null,
  };
}

/** How many extra ideas the starter build offers, switched off, next to the defaults. */
export const EXTRA = 4;

/**
 * Answers -> { profile, habits, extras, hearts }.
 * areas: 1–2 of AREAS; level: fresh | bouncing | locked; chrono: early | normal | owl;
 * stage: one of STAGES or "" (optional).
 */
export function generate({ areas, level, chrono, stage = "" }, since) {
  const L = T.levels[level],
    C = T.chrono[chrono];
  const pick = areas.filter((a) => ORDER.includes(a)).slice(0, 2);
  if (!pick.length || !L || !C) throw new Error("bad onboarding answers");
  if (stage && !STAGES.some(([k]) => k === stage)) stage = "";
  const all = draw(pick, L.starter + EXTRA, stage);
  const make = (e, i) => fromPack(e, { half: L.half, wake: C.wake, since, order: i });
  return {
    profile: {
      areas: pick,
      level,
      chrono,
      stage,
      start: C.start,
      wake: C.wake,
      remind: C.remind,
      thr: L.thr,
      boss: L.boss,
      starter: L.starter,
      since,
    },
    habits: all.slice(0, L.starter).map(make),
    extras: all.slice(L.starter).map((e, i) => make(e, L.starter + i)),
    hearts: L.hearts,
  };
}

/** Alternate between lists: one from each in turn, until all are used up. */
const interleave = (lists) => {
  const out = [];
  for (let i = 0; lists.some((l) => l[i]); i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
};

/**
 * Ideas for a new habit: library habits the player doesn't have yet, alternating between their
 * areas first, then the other areas, each ranked for their life stage. Up to n entries.
 */
export function ideas(D, n = 10) {
  const have = new Set(
    D.habits.filter((h) => !h.archived).map((h) => h.key || h.name.toLowerCase()),
  );
  const stage = D.profile.stage || "",
    mine = (D.profile.areas || []).filter((a) => ORDER.includes(a));
  const list = (a) =>
    ranked(a, stage)
      .filter((e) => !have.has(e.key))
      .map((e) => ({ ...e, area: a }));
  return [
    ...interleave(mine.map(list)),
    ...interleave(ORDER.filter((a) => !mine.includes(a)).map(list)),
  ].slice(0, n);
}
