// The blob. Its mood is computed in rules.js; everything here is voice and pixels.

import { $, esc, pick } from "./util.js";
import { LINES } from "./data.js";
import { S, save, day } from "./state.js";
import { today } from "./dates.js";
import { lvlOf, mood, progress } from "./rules.js";
import { petSVG } from "./svg.js";
import { addXP, award, buzz, sfx } from "./juice.js";

export function petLine(m) {
  let l = pick(LINES[m]);
  if (m === "sad" && Math.random() < 0.3 && S.setup.anti)
    l =
      "remember what we're running from: \"" +
      S.setup.anti.slice(0, 80) +
      (S.setup.anti.length > 80 ? "…" : "") +
      '"';
  return l.replace("{n}", S.pet.name);
}

export let curLine = "";
export function setLine(t) {
  curLine = t;
}

export function rPet(fresh) {
  const d = day(),
    m = mood(S, d),
    L = lvlOf(S.xp).l;
  if (fresh || !curLine) curLine = petLine(m);
  $("#petCard").innerHTML =
    `${petSVG(m, L)}<div><div class="petname">${esc(S.pet.name)} · ${m === "ghost" ? "fading" : m}</div><div class="bub" id="bub">${esc(curLine)}</div><div class="vibe" title="today's vibe meter"><i style="width:${Math.round(progress(d) * 100)}%"></i></div><div class="lbl" style="color:#141217;margin-top:4px;font-weight:700">vibe meter ${Math.round(progress(d) * 100)}%</div></div>`;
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
