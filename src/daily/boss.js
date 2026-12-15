// The monthly habit boss card. HP is derived from check-ins (engine.bossHp), so
// it can never be farmed by toggling, and a surviving boss is a rematch, not a penalty.

import { $, esc } from "../util.js";
import { S } from "../state.js";
import { mk, monthEnd, diff, add } from "../dates.js";
import { bossFor, bossHp, bossDmg } from "./engine.js";
import { T } from "./tune.js";
import { bossSVG } from "../svg.js";
import { hk } from "./clock.js";
import { mcPending } from "./month.js";

/** Damage dealt on day k alone. */
function dmgOn(D, k) {
  let n = 0;
  for (const c of Object.values(D.checks[k] || {})) if (c.x && c.s === "done") n++;
  return n + (D.perf[k] ? T.boss.crit : 0);
}

/** Spawn this month's boss; a boss that survived last month comes back for a rematch. */
export function spawnBoss() {
  const D = S.daily,
    k = hk(),
    m = mk(k);
  if (D.bosses[m]) return D.bosses[m];
  const prev = D.bosses[mk(add(m + "-01", -1))];
  const b = bossFor(D, k, prev && !prev.dead ? prev.name : null);
  if (prev && !prev.dead) b.rematch = 1;
  return b;
}

export function rBossH() {
  const D = S.daily,
    c = $("#hbossCard");
  c.classList.toggle("hide", !D.on);
  if (!D.on) return;
  if (mcPending(S, hk())) {
    c.innerHTML = `<div class="bosshead"><div><span class="lbl" style="color:#fff">monthly boss</span><h2>??? in the fog</h2></div>${bossSVG(1, false)}</div><p style="margin:8px 0 10px;font-weight:500">a new month. three questions about the last one, then the boss shows its face. your check-ins already hit it.</p><button class="b-lime" style="width:100%" data-x="mcOpen">reset check · 2 min</button>`;
    return;
  }
  const k = hk(),
    m = mk(k),
    b = spawnBoss(),
    hp = bossHp(D, m),
    left = diff(k, monthEnd(k)),
    today = dmgOn(D, k);
  const goal =
    S.setup.boss.name && !S.setup.boss.steps.every((s) => s.done) ? S.setup.boss.name : "";
  c.innerHTML = `<div class="bosshead"><div><div class="row"><span class="lbl" style="color:#fff">monthly boss${b.rematch ? " · REMATCH" : ""}</span><span class="sp"></span><span class="chip" style="background:#141217;color:#fff;border-color:#141217">${b.dead ? "defeated" : left + "d left"}</span></div><h2>${esc(b.name)}</h2></div>${bossSVG(hp / b.max, !!b.dead)}</div><div class="hp"><i style="width:${(hp / b.max) * 100}%"></i></div><div class="row" style="margin-top:6px"><span class="lbl" style="color:#fff">HP ${hp}/${b.max}</span><span class="sp"></span><span class="lbl" style="color:#fff">${today ? `−${today} today` : "no damage yet today"}</span></div><p style="margin:8px 0 0;font-weight:500">${b.dead ? "down. the rest of the month is a victory lap." : `30-day goal: land ${b.max} check-ins. each one is a hit; a perfect day crits for ${T.boss.crit}.`}${b.rematch && !b.dead ? " it survived last month. no penalty, just a rematch." : ""}${goal ? `<br><span class="lbl" style="color:#fff">this month's project: ${esc(goal)}</span>` : ""}</p>`;
}

export { bossDmg };
