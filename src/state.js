// The single source of truth. `S` is a live binding: importers always see the
// current object, and only this module may replace it (setS).
//
// Invariant 1: the localStorage key stays "stakes.v1" forever. New fields go in
// blank(); norm() merges a loaded save over blank(), so old backups keep opening.

import { today, add } from "./dates.js";
import { D0 } from "./daily/engine.js";

export const KEY = "stakes.v1";

export const blank = () => ({
  v: 4,
  created: today(),
  setup: {
    done: false,
    anti: "",
    vision: "",
    identity: "I am the type of person who ",
    enemy: "",
    year: "",
    rules: "No new app idea until the current one has real users. New ideas go to idea jail.",
    boss: { name: "", end: add(today(), 30), steps: [] },
  },
  days: {},
  xp: 0,
  freezes: 1,
  frozen: [],
  best: 0,
  loot: [],
  ach: {},
  ideas: [],
  exc: { answers: {}, done: null, passes: [] },
  chest: null,
  mult: {},
  broke: 0,
  confronted: null,
  at: 0,
  pet: { name: "mochi", pats: 0, patDay: null },
  stickers: {},
  letter: null,
  exported: null,
  sound: true,
  sides: 0,
  crit: 0,
  daily: D0(),
});

export let S = blank();
export function setS(next) {
  S = next;
  return S;
}

/** Merge a loaded save over a blank one, then migrate older shapes forward. */
export function norm(o) {
  const b = blank();
  const s = Object.assign(b, o);
  s.setup = Object.assign(blank().setup, o.setup || {});
  s.pet = Object.assign(blank().pet, o.pet || {});
  s.stickers = o.stickers || {};
  s.exc = Object.assign({ answers: {}, done: null, passes: [] }, o.exc || {});
  if (!Array.isArray(s.exc.passes)) s.exc.passes = [];
  // v2 -> v3: one undated excavation became a list of dated passes.
  if (s.exc.done && !s.exc.passes.length)
    s.exc.passes = [{ at: s.exc.done, answers: { ...s.exc.answers } }];
  // v3 -> v4: daily habits. Older saves simply gain an empty, switched-off S.daily.
  const d0 = D0(),
    od = o.daily || {};
  s.daily = Object.assign(d0, od);
  s.daily.profile = Object.assign(D0().profile, od.profile || {});
  s.daily.inv = Object.assign(D0().inv, od.inv || {});
  s.daily.urges = Object.assign(D0().urges, od.urges || {});
  s.v = 4;
  return s;
}

export function load() {
  let raw = null,
    o = null;
  try {
    raw = localStorage.getItem(KEY);
    o = JSON.parse(raw);
  } catch (e) {}
  const stale = raw && (o?.v ?? 0) !== blank().v;
  setS(norm(o || blank()));
  // Write a migrated save straight back, but never touch S.at: bumping it would
  // make this device look newer than the cloud copy on every single open.
  if (stale)
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
  return S;
}

/* ---------- cloud sync (optional; absent outside Claude) ---------- */
let cloud = null,
  pushT = null,
  pushing = false;
export let syncState = "saved on this device only.";
const syncSubs = [];
/** Called whenever syncState changes, so the settings card can re-render. */
export function onSync(fn) {
  syncSubs.push(fn);
}
export function setSync(t) {
  syncState = t;
  syncSubs.forEach((f) => f());
}
export function setCloud(doc) {
  cloud = doc;
}

export function save() {
  S.at = Date.now();
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
  clearTimeout(pushT);
  pushT = setTimeout(push, 1500);
}

export async function push() {
  if (!cloud || pushing) return;
  pushing = true;
  try {
    await cloud.set({ json: JSON.stringify(S), at: S.at });
    setSync("synced to your account.");
  } catch (e) {
    setSync("saved on this device. sync will retry.");
  }
  pushing = false;
}

/** The day record for a key, created on first touch. */
export function day(k = today()) {
  return S.days[k] || (S.days[k] = { levers: [], pings: {}, close: null, perfect: false });
}
