// The blob. Its mood is computed in rules.js; everything here is voice and pixels.

import { $, esc, pick } from "./util.js";
import { LINES } from "./data.js";
import { S, save, day } from "./state.js";
import { today, hour, nowHM } from "./dates.js";
import { dayStats, perfectOf, passOf } from "./daily/engine.js";
import { DL } from "./daily/copy.js";
import { hk } from "./daily/clock.js";
import { lvlOf, mood, progress, streak } from "./rules.js";
import { habitPct } from "./daily/engine.js";
import { petSVG } from "./svg.js";
import { addXP, award, buzz, sfx } from "./juice.js";

/** The habit-loop state for the pet's line: party, sleeping, worried, hype or chill. */
export function dailyState() {
  const D = S.daily,
    st = dayStats(D, hk()),
    h = hour();
  if (perfectOf(st)) return "party";
  if (h < D.profile.start) return "sleeping";
  if (nowHM() >= D.profile.remind && !passOf(st, D.profile.thr) && streak(S) > 0) return "worried";
  if (h < 11 && !st.done) return "hype";
  return "chill";
}

export function petLine(m) {
  let l = pick(LINES[m]);
  // Habit players hear the habit voice; reset players hear it at the moments that matter.
  if (S.daily.on && m !== "ghost" && m !== "sad") {
    const ds = dailyState();
    if (!S.setup.done || ds === "party" || ds === "worried")
      l = pick(DL[ds]).replace("{start}", D2(S.daily.profile.start));
  }
  if (m === "sad" && Math.random() < 0.3 && S.setup.anti)
    l =
      "remember what we're running from: \"" +
      S.setup.anti.slice(0, 80) +
      (S.setup.anti.length > 80 ? "…" : "") +
      '"';
  return l.replace("{n}", S.pet.name);
}

const D2 = (h) => String(h).padStart(2, "0") + ":00";

export let curLine = "";
export function setLine(t) {
  curLine = t;
}

export function rPet(fresh) {
  const d = day(),
    m = mood(S, d),
    L = lvlOf(S.xp).l,
    p = Math.round(progress(d, habitPct(S, today())) * 100);
  if (fresh || !curLine) curLine = petLine(m);
  $("#petCard").innerHTML =
    `${petSVG(m, L)}<div><div class="petname">${esc(S.pet.name)} · ${m === "ghost" ? "fading" : m}</div><div class="bub" id="bub">${esc(curLine)}</div><div class="vibe" title="today's vibe meter"><i style="width:${p}%"></i></div><div class="lbl" style="color:#141217;margin-top:4px;font-weight:700">vibe meter ${p}%</div></div>`;
  $("#petSvg").addEventListener("click", patPet);
}
export function patPet() {
  const s = $("#petSvg");
  s.classList.remove("boing");
  void s.getBoundingClientRect();
  s.classList.add("boing");
  sfx.boing();
  buzz(10);
  S.pet.pats++;
  if (S.pet.pats >= 20) award("pet");
  curLine = pick([
    "hehe",
    "that tickles",
    "okay one more quest now?",
    "<3",
    "I needed that",
    "you're doing better than you think",
    "we got this",
  ]);
  $("#bub").textContent = curLine;
  if (S.pet.patDay !== today()) {
    S.pet.patDay = today();
    addXP(5, "pet pat");
  }
  save();
}
