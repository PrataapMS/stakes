// Every tuning number for daily habits in one place, so balancing the game is a
// one-file change. docs/SPEC.md §3.12 lists the same numbers; keep them in step.

export const T = {
  xp: {
    build: 10, // × difficulty 1–3
    quit: 15, // a clean day on a quit habit
    task: 2,
    taskCap: 20, // task aura per day
    perfect: 25, // every scheduled habit done
    urge: 5,
    urgeCap: 3, // rewarded urges per day
    review: 30, // weekly review, once per week
    mcheck: 20, // monthly reset check, once per month
  },
  combo: { step: 0.1, max: 1.5 }, // habit aura × (1 + 0.1 × perfect days in a row)
  coin: { habit: 1, perfect: 5, level: 20, boss: 100, ghost: 50 },
  levels: {
    fresh: { starter: 3, hearts: 5, thr: 0.5, boss: 0.6, half: true },
    bouncing: { starter: 4, hearts: 5, thr: 0.6, boss: 0.7, half: false },
    locked: { starter: 6, hearts: 3, thr: 0.8, boss: 0.85, half: false },
  },
  chrono: {
    early: { wake: "05:30", remind: "20:00", start: 3 },
    normal: { wake: "07:00", remind: "21:00", start: 4 },
    owl: { wake: "08:30", remind: "23:00", start: 5 },
  },
  comeback: { hearts: 3, days: 3, heal: 0.05 }, // refill to 3 after 3 passed days in a row
  boss: { crit: 3, min: 10, chest: 100 },
  freezeMax: 3, // shared with the reset loop
  softCap: 7, // days after onboarding with the "stack slowly" warning
  resetDay: 3, // the day the reset prompt appears
  urgeSecs: 60,
};

/** Bounty rewards in coins, by key. */
export const BOUNTY = {
  am: ["2 habits before noon", 5],
  tasks: ["clear every task on today's list", 5],
  perfect: ["perfect habit day", 10],
  clean: ["log a quit habit clean", 5],
  early: ["first check-in before your reminder", 5],
  w5: ["5 passed days this week", 30],
  wcombo: ["3 perfect days in a row", 30],
  wreview: ["do the weekly review", 30],
  wevery: ["every habit 3+ times this week", 30],
  mboss: ["defeat this month's boss", 60],
  m14: ["14 days without losing a heart", 60],
};

/** The shop. Coins are earned only, never bought. */
export const SHOP = [
  { id: "freeze", kind: "use", name: "streak freeze", cost: 50 },
  { id: "heart", kind: "use", name: "heart refill (+1)", cost: 40 },
  { id: "reroll", kind: "use", name: "boss re-roll (new name)", cost: 60 },
  { id: "t-mint", kind: "theme", name: "mint condition", cost: 150 },
  { id: "t-sunset", kind: "theme", name: "sunset arc", cost: 250 },
  { id: "t-void", kind: "theme", name: "the void (neon)", cost: 400, needs: "themes.premium" },
  { id: "s-frog", kind: "skin", name: "frog era", cost: 200 },
  { id: "s-gold", kind: "skin", name: "gold standard", cost: 500, needs: "skins.premium" },
];

export const THEMES = {
  "t-mint": { "--bg": "light-dark(#e3fbef, #0f1a15)", "--soft": "light-dark(#eefcf5, #1d2a24)" },
  "t-sunset": { "--bg": "light-dark(#ffe9dc, #1c1210)", "--soft": "light-dark(#fff3ea, #2b1d19)" },
  "t-void": { "--bg": "light-dark(#e6e6f0, #07070c)", "--soft": "light-dark(#f2f2f8, #15151f)" },
};

/** Skin = one body colour used for every mood. */
export const SKINS = { "s-frog": "#7fd36b", "s-gold": "#ffcf33" };

export const BOSSES = [
  "the snooze lord",
  "doomscroll hydra",
  "captain later",
  "the algorithm",
  "sir procrastinot",
  "the comfort zone",
];
