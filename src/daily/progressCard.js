// "your progress" on the Habits tab: four headline tiles, a 12-week trend, the weekday that
// slips, and when check-ins happen next to the reminder time.

import { $, esc } from "../util.js";
import { S } from "../state.js";
import { add, fmt } from "../dates.js";
import { kpis, weeks, weekdays, hours, peak } from "./progress.js";
import { columns, meters, table, tile, pc } from "./charts.js";
import { hk } from "./clock.js";

const WD = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const hh = (h) => `${String(h % 24).padStart(2, "0")}:00`;
const short = (k) => fmt(k).replace(/^\w+, /, "");

/** A signed comparison, or null when there is nothing to compare with. */
export function delta(now, prev, unit) {
  if (now === null || prev === null || prev === undefined) return null;
  const d = Math.round(now - prev);
  return {
    dir: d > 0 ? "up" : d < 0 ? "down" : "same",
    text: d === 0 ? "same as last week" : `${d > 0 ? "+" : "−"}${Math.abs(d)}${unit} vs last week`,
  };
}

export function rProgress() {
  const D = S.daily,
    c = $("#progCard");
  c.classList.toggle("hide", !D.on);
  if (!D.on) return;
  const t = hk(),
    K = kpis(S, t);
  const tiles = [
    tile(
      "this week",
      K.pct === null ? "–" : pc(K.pct),
      delta(
        K.pct === null ? null : K.pct * 100,
        K.pctPrev === null ? null : K.pctPrev * 100,
        " pts",
      ),
    ),
    tile("check-ins", String(K.done), delta(K.done, K.pctPrev === null ? null : K.donePrev, "")),
    tile("streak", `${K.streak}d`, { dir: "same", text: `best ${K.best}d` }),
    tile("perfect days", String(K.perfect), { dir: "same", text: "this month" }),
  ].join("");

  // Twelve weeks, or fewer for a newer player: never more than one empty week before the start.
  const all = weeks(D, t, 12),
    first = Math.max(0, all.findIndex((w) => w.pct !== null) - 1),
    W = all.slice(Math.min(first, 8));
  const trend = columns(
    W.map((w, i) => ({
      label: i === W.length - 1 ? "now" : short(w.w),
      v: w.pct,
      on: i === W.length - 1,
      cap: i === W.length - 1 && w.pct !== null ? pc(w.pct) : "",
      tip: `week of ${short(w.w)}: ${w.pct === null ? "not started" : `${pc(w.pct)} · ${w.done}/${w.sch}`}`,
    })),
    {
      ref: D.profile.thr,
      refName: `pass ${pc(D.profile.thr)}`,
      xEvery: W.length > 6 ? 4 : 1,
      name: `weekly completion, last ${W.length} weeks`,
    },
  );
  const seen = W.filter((w) => w.pct !== null);
  const avg4 = (a) => (a.length ? a.reduce((s, w) => s + w.pct, 0) / a.length : null);
  const recent = avg4(seen.slice(-4)),
    before = avg4(seen.slice(-8, -4));
  const trendLine =
    recent !== null && before !== null
      ? `last 4 weeks ${pc(recent)} vs ${pc(before)} the 4 before: ${recent > before + 0.02 ? "climbing. keep the pace." : recent < before - 0.02 ? "slipping a bit. one small habit at a time." : "holding steady."}`
      : "the trend fills in as the weeks go by.";

  const wd = weekdays(D, t, 8);
  const known = wd.map((d, i) => [d.pct, i]).filter(([p]) => p !== null);
  const low = known.length >= 3 ? known.reduce((a, b) => (b[0] < a[0] ? b : a)) : null;
  const wdChart = meters(
    wd.map((d, i) => ({
      label: WD[i],
      v: d.pct,
      note: low && low[1] === i && low[0] < 1 ? "← slips" : "",
      tip: `${WD[i]}: ${d.pct === null ? "no data" : `${pc(d.pct)} · ${d.done}/${d.sch}`}`,
    })),
  );

  const H = hours(D, t, 30),
    pk = peak(H),
    hmax = Math.max(1, ...H),
    rem = +D.profile.remind.slice(0, 2);
  const inPeak = (h) => pk && (h - pk[0] + 24) % 24 < 3;
  const hrs = columns(
    H.map((n, h) => ({
      label: h % 6 ? "" : hh(h),
      v: n / hmax,
      on: inPeak(h),
      cap: n === hmax && n > 0 && H.indexOf(hmax) === h ? String(n) : "",
      tip: `${hh(h)}–${hh(h + 1)}: ${n} check-in${n === 1 ? "" : "s"}${h === rem ? " · your reminder" : ""}`,
    })),
    { ticks: false, h: 120, name: "check-ins by hour, last 30 days" },
  );
  const total = H.reduce((a, b) => a + b, 0);
  const when = pk
    ? `most check-ins land ${hh(pk[0])}–${hh(pk[0] + 3)}. your reminder is at ${D.profile.remind}${inPeak(rem) ? ", right in that window." : ". moving it closer could help."}`
    : "check in a few times and your rhythm shows up here.";

  c.innerHTML = `<h3>your progress</h3><div class="tiles">${tiles}</div><div class="row" style="margin-top:10px"><button class="b-pink" data-x="wrOpen" data-k="week">wrapped: this week</button><button class="b-flat" data-x="wrOpen" data-k="month">this month</button></div>
<h4 class="ch">weekly completion</h4>${trend}<p class="lbl">${esc(trendLine)}</p>${table(
    ["week of", "done", "scheduled", "%"],
    W.map((w) => [short(w.w), w.done, w.sch, pc(w.pct)]),
  )}
<h4 class="ch">by weekday · last 8 weeks</h4>${wdChart}${low && low[0] < 1 ? `<p class="lbl">${WD[low[1]]} is the day that slips. a lighter plan or a skip on ${WD[low[1]]}s still keeps the streak honest.</p>` : ""}
<h4 class="ch">when you check in · last 30 days</h4>${hrs}<p class="lbl">${esc(when)}</p>${
    total
      ? table(
          ["hour", "check-ins"],
          H.map((n, h) => [hh(h), n]).filter(([, n]) => n),
        )
      : ""
  }`;
}
