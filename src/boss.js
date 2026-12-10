// The one-month boss: HP is "steps you have not hit yet".

import { $, esc, pick } from "./util.js";
import { TAUNTS, HURT } from "./data.js";
import { S } from "./state.js";
import { today, pk } from "./dates.js";
import { bossSVG } from "./svg.js";

export function rBoss() {
  const b = S.setup.boss;
  if (!b.name) {
    $("#bossCard").innerHTML =
      `<p class="lbl">no boss yet</p><h2>pick a one-month project to fight</h2><button class="b-sun" data-x="onboard">summon it</button>`;
    return;
  }
  const tot = b.steps.length || 1,
    left = b.steps.filter((x) => !x.done).length,
    dl = Math.ceil((pk(b.end) - pk(today())) / 864e5),
    dead = b.steps.length && !left;
  $("#bossCard").innerHTML =
    `<div class="bosshead"><div><div class="row"><span class="lbl">boss fight</span><span class="sp"></span><span class="chip" style="background:#141217;color:#fff;border-color:#141217">${dead ? "defeated" : dl >= 0 ? dl + "d left" : Math.abs(dl) + "d late"}</span></div><h2>${esc(b.name)}</h2></div>${bossSVG(left / tot, dead)}</div><div class="hp" id="hp"><i style="width:${(left / tot) * 100}%"></i></div><div class="row" style="margin-top:6px"><span class="lbl">HP ${left}/${tot}</span><span class="sp"></span><span class="lbl">${S.setup.year ? "mission: " + esc(S.setup.year) : ""}</span></div><div class="taunt">${dead ? '"gg. you won."' : esc(left / tot < 0.5 ? pick(HURT) : pick(TAUNTS))}</div><ul class="steps">${b.steps.map((x, i) => `<li class="${x.done ? "d" : ""}"><span class="sp">${esc(x.t)}</span><button class="hit" data-x="hit" data-i="${i}" ${x.done ? "disabled" : ""}>${x.done ? "hit ✓" : "strike"}</button></li>`).join("")}</ul>`;
}
