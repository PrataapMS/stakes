// The weekly review on screen: a card on Today at the weekend, a sheet with the week's numbers
// and three prompts, then an offer to make the one change straight away.

import { $, esc } from "../util.js";
import { S, save } from "../state.js";
import { add, fmt } from "../dates.js";
import { open, close, addXP } from "../juice.js";
import { reviewWeek, weekSummary, saveReview } from "./review.js";
import { T } from "./tune.js";
import { hk } from "./clock.js";

const pc = (v) => (v === null ? "–" : Math.round(v * 100) + "%");
const habit = (id) => S.daily.habits.find((h) => h.id === id);
const nameOf = (h) => (h.priv ? "private habit" : h.name);
let week = null,
  weak = null;

export function rReview() {
  const c = $("#reviewCard"),
    w = reviewWeek(S, hk());
  c.classList.toggle("hide", !w);
  if (!w) return;
  c.innerHTML = `<div class="sp"><b class="u">weekly review · 2 min</b><div style="font-size:14px">the week of ${esc(fmt(w))} in numbers, three questions, one change. +${T.xp.review} aura.</div></div><button class="b-lime" data-x="rvOpen">start</button>`;
}

function sheet() {
  const s = weekSummary(S, week, hk()),
    b = s.best && habit(s.best.id),
    k = s.weak && habit(s.weak.id);
  weak = k ? k.id : null;
  const stat = (n, l) =>
    `<div class="stat"><div class="lbl">${l}</div><div class="num">${n}</div></div>`;
  open(
    `<p class="lbl" style="font-weight:700">week of ${esc(fmt(week))} – ${esc(fmt(add(week, 6)))}</p><h2>how did it go?</h2><div class="stats">${stat(pc(s.pct), "habits done")}${stat(s.passed, "days passed")}${stat(s.perfect, "perfect days")}${stat(s.hits, "boss hits")}${stat(s.coins, "coins earned")}${stat(`${s.done}/${s.sch}`, "check-ins")}</div>${b ? `<p class="lbl" style="margin:10px 0 0">best: ${esc(b.icon)} ${esc(nameOf(b))} · ${pc(s.best.pct)}${k ? `<br>weakest: ${esc(k.icon)} ${esc(nameOf(k))} · ${pc(s.weak.pct)}` : ""}</p>` : ""}
<div class="f"><label class="lbl" for="rv_w">what worked?</label><textarea id="rv_w" maxlength="400" rows="1" style="min-height:52px"></textarea></div>
<div class="f"><label class="lbl" for="rv_b">what got in the way?</label><textarea id="rv_b" maxlength="400" rows="1" style="min-height:52px"></textarea></div>
<div class="f"><label class="lbl" for="rv_c">one change for next week</label><input id="rv_c" maxlength="400" placeholder="${k ? `make ${esc(nameOf(k))} smaller` : "same time every day"}"></div>
<button class="b-lime" style="width:100%;margin-top:14px" data-x="rvSave">save the review · +${T.xp.review} aura</button>`,
  );
}

/** Handle rv* actions. Returns true when handled. */
export function reviewAct(x) {
  if (x === "rvOpen") {
    week = reviewWeek(S, hk());
    if (week) sheet();
    return true;
  }
  if (x === "rvSave") {
    if (!week) return true;
    const xp = saveReview(
      S,
      week,
      { worked: $("#rv_w").value, blocked: $("#rv_b").value, change: $("#rv_c").value },
      hk(),
    );
    save();
    week = null;
    if (xp) addXP(xp, "weekly review done");
    const h = weak && habit(weak);
    if (h)
      open(
        `<h2>review saved</h2><p>one change beats ten intentions. want to make it now?</p><button class="b-lime" style="width:100%" data-x="hEdit" data-id="${esc(h.id)}">edit ${esc(nameOf(h))}</button><button class="b-flat" style="width:100%;margin-top:8px" data-x="close">later</button>`,
      );
    else close();
    return true;
  }
  return false;
}
