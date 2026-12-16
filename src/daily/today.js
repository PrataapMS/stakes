// Daily habits on the Today tab: the habit list, the HUD's hearts and coins, the
// invite for players who started with the reset, and the day-3 reset prompt.

import { $, esc } from "../util.js";
import { S } from "../state.js";
import { diff } from "../dates.js";
import { habitsOn, dayStats, flex, coins, comboMult } from "./engine.js";
import { T } from "./tune.js";
import { hk } from "./clock.js";
import { risk } from "./remind.js";
import { kpis } from "./progress.js";

/** A small progress ring, 0..1. */
export const ring = (p, size = 34) => {
  const r = 14,
    c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 34 34" width="${size}" height="${size}" aria-hidden="true"><circle cx="17" cy="17" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="5"/>${p > 0 ? `<circle cx="17" cy="17" r="${r}" fill="none" stroke="var(--mint)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c * Math.min(1, p)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 17 17)"/>` : ""}</svg>`;
};

/** XP a habit pays when done today, before the 2× chest multiplier. */
export const habitXP = (h, D = S.daily) =>
  Math.round((h.kind === "quit" ? T.xp.quit : T.xp.build * h.diff) * comboMult(D));

const sub = (h, c) => {
  if (c?.s === "skip") return "skipped today · no penalty";
  if (c?.s === "slip") return "slipped · logged honestly";
  const bits = [];
  if (h.kind === "quit") bits.push("still clean today?");
  if (flex(h)) bits.push(`${h.sched.n}× a week`);
  if (h.target && c?.v != null) bits.push(`${c.v} ${h.target.u}`);
  bits.push(`+${habitXP(h)}`);
  return bits.join(" · ");
};

export function rHabits() {
  const D = S.daily,
    card = $("#habitCard");
  card.classList.toggle("hide", !D.on);
  if (!D.on) return;
  const k = hk(),
    c = D.checks[k] || {},
    hs = habitsOn(D, k),
    st = dayStats(D, k);
  const rows = hs
    .map((h) => {
      const e = c[h.id],
        s = e?.s || "";
      const nm = h.name;
      return `<div class="hrow ${s} ${h.kind}" data-id="${esc(h.id)}"><button class="hb" data-x="hTap" data-id="${esc(h.id)}" aria-pressed="${s === "done"}"><span class="hi" aria-hidden="true">${esc(h.icon)}</span><span class="hn">${esc(nm)}<small>${esc(sub(h, e))}</small></span><span class="htick" aria-hidden="true">${s === "done" ? "✓" : s === "skip" ? "–" : s === "slip" ? "×" : ""}</span></button><button class="hm" data-x="hMore" data-id="${esc(h.id)}" aria-label="more for ${esc(nm)}">⋯</button></div>`;
    })
    .join("");
  const combo = D.combo > 0 ? ` · combo ×${comboMult(D).toFixed(1)}` : "";
  card.innerHTML = `<div class="row"><h3>habits</h3><span class="sp"></span><span class="lbl">${st.done}/${st.sch} done${combo}</span>${ring(st.sch ? st.pct : 0)}</div><p class="lbl" style="margin:2px 0 8px">tap = done · hold or ⋯ for skip, value, notes${D.comeback ? " · <b>comeback mode</b>: 3 passed days refill your hearts" : ""}</p><div class="hlist" id="hlist">${rows || '<p class="lbl">nothing scheduled today. rest is part of it.</p>'}</div><div class="row" style="margin-top:10px"><button class="b-flat" data-x="hAdd">+ habit</button><span class="sp"></span>${weekNote()}</div>`;
}

/** "this week 67% ▲ 12 pts": a fair comparison with the same days of last week. */
function weekNote() {
  const K = kpis(S, hk());
  if (K.pct === null) return "";
  const d = K.pctPrev === null ? null : Math.round((K.pct - K.pctPrev) * 100);
  const cmp =
    d === null
      ? ""
      : d === 0
        ? " · same as last week"
        : ` · <span class="wk${d > 0 ? "up" : "dn"}" aria-hidden="true">${d > 0 ? "▲" : "▼"}</span> ${d > 0 ? "+" : "−"}${Math.abs(d)} pts vs last week`;
  return `<button class="b-flat wknote" data-x="goProg">this week ${Math.round(K.pct * 100)}%${cmp}</button>`;
}

export function rHeartsCoins() {
  const D = S.daily,
    el = $("#hcL");
  el.classList.toggle("hide", !D.on);
  if (!D.on) return;
  const h = "♥".repeat(D.hearts) + "♡".repeat(Math.max(0, D.maxHearts - D.hearts));
  el.innerHTML = `<span class="hearts" aria-label="${D.hearts} of ${D.maxHearts} hearts">${h}</span> · <span aria-label="coins">● ${coins(D)}</span>${D.comeback ? ' · <span class="cb">comeback</span>' : ""}`;
}

/** Players who began with the reset get one card inviting them to habits. */
export function rInvite() {
  const D = S.daily,
    el = $("#dailyInvite");
  const resetNudge =
    D.on && !S.setup.done && !D.resetSeen && diff(D.profile.since, hk()) >= T.resetDay - 1;
  if (!D.on && S.setup.done) {
    el.innerHTML = `<section class="card invite tilt2"><div class="sp"><b class="u">new: daily habits</b><div style="font-size:14px">3 taps, under a minute. habits feed your streak, your pet and a monthly boss.</div></div><button class="b-lime" data-x="hOnb">try it</button></section>`;
  } else if (resetNudge) {
    el.innerHTML = `<section class="card invite tilt2"><div class="sp"><b class="u">day ${T.resetDay}. ready for the deep end?</b><div style="font-size:14px">${esc(S.pet.name)} found the reset: your bad ending, your good ending, a one-month project boss. it unlocks main quests and reality checks.</div></div><div class="row" style="flex-direction:column;align-items:stretch"><button class="b-pink" data-x="hResetGo">open it</button><button class="b-flat" data-x="hResetLater">later</button></div></section>`;
  } else el.innerHTML = "";
}

/** The streak-at-risk banner: real numbers only, shown after the reminder time. */
export function rRisk() {
  const el = $("#riskBar"),
    r = S.daily.on ? risk(S, hk()) : null;
  el.innerHTML = r
    ? `<section class="card risk" role="status"><div class="sp"><b class="u">${r.streak}-day streak on the line</b><div>${r.need} more habit${r.need > 1 ? "s" : ""} and it lives. the day closes at ${S.daily.profile.start}am.</div></div></section>`
    : "";
}

/** Settings row for the calendar reminder; hidden until daily habits are on. */
export function rRemindSet() {
  const el = $("#remindSet");
  el.classList.toggle("hide", !S.daily.on);
  const t = $("#remindT");
  if (S.daily.on && document.activeElement !== t) t.value = S.daily.profile.remind;
}
