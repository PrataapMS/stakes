// The Habits tab: the planner (week strip + day board) and the monthly grid.
// The grid is read-only; logging an older day happens on the day board, where
// it is recorded as late and pays nothing.

import { $, esc } from "../util.js";
import { S } from "../state.js";
import { add, pk, mk, wk, monthEnd, fmt } from "../dates.js";
import {
  isSched,
  habitsOn,
  dayStats,
  habitStreak,
  habitRange,
  flex,
  ghost,
  weekDone,
} from "./engine.js";
import { ring } from "./today.js";
import { tasksOf, tasksHTML } from "./tasks.js";
import { hk } from "./clock.js";

let month = null, // "YYYY-MM" on show
  sel = null; // the day on the board

export const setMonth = (d) => {
  const [y, m] = (month || mk(hk())).split("-").map(Number);
  const n = new Date(y, m - 1 + d, 1);
  month = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}`;
};
export const selDay = (k) => (sel = k);

const WD = ["S", "M", "T", "W", "T", "F", "S"];
export const monthName = (m) =>
  new Date(+m.slice(0, 4), +m.slice(5) - 1, 1)
    .toLocaleDateString(undefined, { month: "long" })
    .toLowerCase();

/** Habits and tasks done over planned for a day, 0..1, or null when nothing is planned. */
function dayPct(k) {
  const st = dayStats(S.daily, k),
    ts = tasksOf(k);
  const tot = st.sch + ts.length;
  return tot ? (st.done + ts.filter((x) => x.done).length) / tot : null;
}

function rPlanner() {
  const D = S.daily,
    t = hk();
  if (!sel) sel = t;
  const w = wk(sel);
  const g = ghost(D, wk(t));
  const strip = [...Array(7)]
    .map((_, i) => {
      const k = add(w, i),
        p = dayPct(k);
      return `<button class="wday ${k === sel ? "on" : ""} ${k === t ? "t" : ""}" data-x="pDay" data-k="${k}" aria-label="${esc(fmt(k))}"><small>${WD[pk(k).getDay()]}</small>${ring(p || 0, 30)}<b>${pk(k).getDate()}</b></button>`;
    })
    .join("");
  // Ghost rival: this week so far against your best week, up to the same weekday.
  let gl = "";
  if (g) {
    const i = Math.min(6, Math.round((pk(t) - pk(wk(t))) / 864e5)),
      me = weekDone(D, wk(t), t),
      them = g.by[i],
      d = me - them;
    gl = `<p class="ghost">👻 ${d < 0 ? `you're ${-d} check-in${d === -1 ? "" : "s"} behind your ghost` : d > 0 ? `ahead of your ghost by ${d}` : "neck and neck with your ghost"} <span class="lbl">(best week: ${g.total})</span></p>`;
  }
  const k = sel,
    c = D.checks[k] || {},
    fut = k > t,
    hs = habitsOn(D, k);
  const habits = fut
    ? hs.map((h) => `<li>${esc(h.icon)} ${esc(h.priv ? "private habit" : h.name)}</li>`).join("")
    : hs
        .map((h) => {
          const s = c[h.id]?.s || "";
          return `<div class="hrow ${s}"><button class="hb" data-x="hTap" data-k="${k}" data-id="${esc(h.id)}" aria-pressed="${s === "done"}"><span class="hi" aria-hidden="true">${esc(h.icon)}</span><span class="hn">${esc(h.name)}${c[h.id]?.late ? "<small>logged late · no rewards</small>" : ""}</span><span class="htick" aria-hidden="true">${s === "done" ? "✓" : s === "skip" ? "–" : s === "slip" ? "×" : ""}</span></button><button class="hm" data-x="hMore" data-k="${k}" data-id="${esc(h.id)}" aria-label="more for ${esc(h.name)}">⋯</button></div>`;
        })
        .join("");
  $("#planCard").innerHTML =
    `<div class="row"><h3>planner</h3><span class="sp"></span><button class="tmini" data-x="pWeek" data-d="-7" aria-label="previous week">‹</button><button class="tmini" data-x="pWeek" data-d="7" aria-label="next week">›</button></div>${gl}<div class="wstrip">${strip}</div><h4 class="board">${k === t ? "today" : esc(fmt(k))}${k < t ? ' <span class="lbl">· past days log late, for the record</span>' : ""}</h4>${fut ? `<ul class="futh">${habits || "<li>nothing scheduled</li>"}</ul><p class="lbl">habits show up on their days by themselves. plan tasks here.</p>` : habits || '<p class="lbl">nothing scheduled.</p>'}<div class="lbl" style="margin-top:12px">tasks</div><div>${tasksHTML(k, true) || '<p class="lbl">none.</p>'}</div>${k >= t ? `<div class="row" style="flex-wrap:nowrap;margin-top:8px"><input id="pIn" placeholder="add a task for ${k === t ? "today" : esc(fmt(k))}" maxlength="120"><button class="b-lime" data-x="tAdd" data-k="${k}">add</button></div>` : ""}`;
}

function rGrid() {
  const D = S.daily,
    t = hk(),
    m = month || mk(t),
    first = m + "-01",
    last = monthEnd(first),
    upto = last < t ? last : t;
  const days = [];
  for (let k = first; k <= last; k = add(k, 1)) days.push(k);
  const hs = D.habits
    .filter((h) => h.created <= last && (!h.archived || h.archived > first))
    .sort((a, b) => !!a.archived - !!b.archived || a.order - b.order);
  let doneAll = 0,
    schAll = 0;
  const rows = hs
    .map((h) => {
      const r = habitRange(D, h, first, upto);
      doneAll += r.done;
      schAll += r.sch;
      const cells = days
        .map((k) => {
          const e = D.checks[k]?.[h.id],
            s = e?.s;
          let c = "";
          if (k > t) c = "fut";
          else if (!isSched(h, k)) c = "off";
          else if (s === "done") c = e.late ? "done late" : "done";
          else if (s === "skip") c = "skip";
          else if (s === "slip") c = "slip";
          else if (flex(h)) c = "off";
          else if (k < t) c = "miss";
          return `<td class="${k === t ? "t" : ""} ${pk(k).getDay() === 1 ? "wk" : ""}"><i class="${c}"></i></td>`;
        })
        .join("");
      const name = h.priv ? "" : esc(h.name);
      return `<tr class="${h.archived ? "arch" : ""}"><th class="hname"><button data-x="hEdit" data-id="${esc(h.id)}" aria-label="edit ${h.priv ? "private habit" : name}"><span aria-hidden="true">${esc(h.icon)}</span> ${name}</button></th>${cells}<td class="tail">${Math.round(r.pct * 100)}%</td><td class="tail">${habitStreak(D, h, t)}🔥</td></tr>`;
    })
    .join("");
  const dayRow = (lab, f) =>
    `<tr class="foot"><th class="hname">${lab}</th>${days.map((k) => `<td class="${k === t ? "t" : ""}">${k > t ? "" : f(k)}</td>`).join("")}<td class="tail"></td><td class="tail"></td></tr>`;
  const frz = new Set(S.frozen);
  const head = `<tr><th class="hname">${esc(monthName(m))}</th>${days.map((k) => `<th class="${k === t ? "t" : ""} ${pk(k).getDay() === 1 ? "wk" : ""}">${frz.has(k) ? "❄" : WD[pk(k).getDay()]}<br>${pk(k).getDate()}</th>`).join("")}<th class="tail">%</th><th class="tail">now</th></tr>`;
  const done = dayRow("done", (k) => dayStats(D, k).done || "");
  const miss = dayRow("missed", (k) => {
    const st = dayStats(D, k);
    return k < t && st.sch - st.done ? st.sch - st.done : "";
  });
  // Daily % line for the month, the same chart as a habit spreadsheet.
  const pts = days
    .filter((k) => k <= t)
    .map((k, i) => [i, dayStats(D, k)])
    .filter(([, st]) => st.sch);
  const W = 300,
    H = 70,
    x = (i) => 6 + (i * (W - 12)) / Math.max(1, days.length - 1),
    y = (p) => H - 6 - p * (H - 12);
  const line = pts.length
    ? `<svg viewBox="0 0 ${W} ${H}" class="mline" preserveAspectRatio="none" aria-label="daily completion this month"><line x1="0" x2="${W}" y1="${y(D.profile.thr)}" y2="${y(D.profile.thr)}" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="4 5"/><polyline points="${pts.map(([i, st]) => x(i) + "," + y(st.pct)).join(" ")}" fill="none" stroke="var(--pink)" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`
    : "";
  const canBack = D.profile.since && m > mk(D.profile.since),
    canFwd = m < mk(t);
  const pct = schAll ? Math.round((doneAll / schAll) * 100) : 0;
  const arch = D.habits.filter((h) => h.archived);
  $("#gridCard").innerHTML =
    `<div class="row"><button class="tmini" data-x="gMon" data-d="-1" aria-label="previous month" ${canBack ? "" : "disabled"}>‹</button><h3 class="sp" style="text-align:center">${esc(monthName(m))} ${m.slice(0, 4)}</h3><button class="tmini" data-x="gMon" data-d="1" aria-label="next month" ${canFwd ? "" : "disabled"}>›</button></div><p class="lbl" style="margin:6px 0">${hs.filter((h) => !h.archived).length} habits · ${doneAll} check-ins · ${pct}% of scheduled</p><div class="aurabar"><i style="width:${Math.max(2, pct)}%"></i></div><div class="gwrap" tabindex="0" aria-label="habit grid, scrolls sideways"><table class="hgrid">${head}${rows}${done}${miss}</table></div>${line}<p class="lbl" style="margin:6px 0 0">mint = done · hatched = logged late · dashed = missed · – skipped · ❄ freeze. tap a habit to edit it.</p>${arch.length ? `<details class="arch"><summary>archived (${arch.length})</summary>${arch.map((h) => `<div class="row" style="margin-top:6px"><span class="sp">${esc(h.icon)} ${esc(h.name)}</span><button data-x="hRestore" data-id="${esc(h.id)}">restore</button></div>`).join("")}</details>` : ""}`;
  // Start the grid scrolled to today.
  const wrap = $("#gridCard .gwrap"),
    tc = wrap.querySelector("th.t");
  if (tc) wrap.scrollLeft = Math.max(0, tc.offsetLeft - wrap.clientWidth / 2);
}

export function rHabitsTab() {
  const on = S.daily.on;
  $("#habitsOff").classList.toggle("hide", on);
  $("#planCard").classList.toggle("hide", !on);
  $("#gridCard").classList.toggle("hide", !on);
  if (!on) return;
  rPlanner();
  rGrid();
}
