// The insights card on the Habits tab: a year heatmap, the weakest habit with one
// suggestion, and per-habit stats.

import { $, esc } from "../util.js";
import { S } from "../state.js";
import { fmt } from "../dates.js";
import { yearCells, habitStats, weakest } from "./insights.js";
import { hk } from "./clock.js";
import { monthName } from "./grid.js";

const TIP = {
  archive: "it hasn't stuck. archiving keeps its history and frees the space. no shame in it.",
  shrink: "make it smaller: a lower target or an easier difficulty still counts every day.",
  move: "try it at another time of day, or pin it to the days it actually happens.",
};
const nameOf = (h) => (h.priv ? "private habit" : h.name);

const LEVEL = [0, 0.3, 0.55, 0.8, 1]; // accent opacity per bucket; 0% sits on the grey track
const bucket = (p) => (p === 0 ? 0 : p < 0.5 ? 1 : p < 0.8 ? 2 : p < 1 ? 3 : 4);
const cellFill = (p) =>
  p === null
    ? `class="hmz"`
    : p === 0
      ? `class="hm0"`
      : `fill="var(--ch-a)" fill-opacity="${LEVEL[bucket(p)]}"`;

/** 53 Monday-first weeks × 7 days, 10 px cells, month and weekday labels; scrolls sideways. */
function heatmap(cells) {
  const z = 12,
    L = 22,
    T = 14,
    W = L + 53 * z;
  let months = "",
    lastM = "";
  for (let i = 0; i < cells.length; i += 7) {
    const m = cells[i].k.slice(0, 7);
    if (m !== lastM && +cells[i].k.slice(8) <= 7) {
      months += `<text class="ct" x="${L + (i / 7) * z}" y="10">${esc(monthName(m).slice(0, 3))}</text>`;
      lastM = m;
    }
  }
  const days = ["mon", "", "wed", "", "fri", "", ""]
    .map((d, i) => (d ? `<text class="ct" x="0" y="${T + i * z + 9}">${d}</text>` : ""))
    .join("");
  const rects = cells
    .map((c, i) => {
      const x = L + Math.floor(i / 7) * z,
        y = T + (i % 7) * z;
      const tip = c.p === null ? "" : ` data-tip="${esc(fmt(c.k))}: ${Math.round(c.p * 100)}%"`;
      return `<rect x="${x}" y="${y}" width="${z - 2}" height="${z - 2}" rx="2" ${cellFill(c.p)}${tip}/>`;
    })
    .join("");
  const sq = (p) =>
    `<svg width="12" height="12" aria-hidden="true"><rect width="10" height="10" x="1" y="1" rx="2" ${cellFill(p)}/></svg>`;
  const legend = `${sq(null)} not tracked · ${sq(0)} 0% ${[0.3, 0.6, 0.9, 1].map(sq).join("")} 100%`;
  return `<div class="heatwrap" tabindex="0" aria-label="year heatmap, scrolls sideways"><svg class="heat chart" width="${W}" height="${T + 7 * z}" viewBox="0 0 ${W} ${T + 7 * z}" role="img" aria-label="year heatmap, one square per day, darker means more habits done">${months}${days}${rects}</svg></div><div class="hleg lbl">${legend}</div>`;
}

export function rInsights() {
  const D = S.daily,
    c = $("#insCard");
  c.classList.toggle("hide", !D.on);
  if (!D.on) return;
  const t = hk(),
    cells = yearCells(D, t),
    seen = cells.filter((x) => x.p !== null),
    full = seen.filter((x) => x.p === 1).length;
  const w = weakest(D, t),
    wh = w && D.habits.find((h) => h.id === w.id);
  const rows = D.habits
    .filter((h) => !h.archived)
    .sort((a, b) => a.order - b.order)
    .map((h) => {
      const s = habitStats(D, h, t);
      return `<div class="istat"><span class="hi" aria-hidden="true">${esc(h.icon)}</span><div class="sp"><b>${esc(nameOf(h))}</b><small class="lbl">${Math.round(s.month * 100)}% this month · ${s.cur}🔥 now · best ${s.best}${s.bestDay ? ` · strong on ${s.bestDay}, weak on ${s.worstDay}` : ""}</small></div></div>`;
    })
    .join("");
  c.innerHTML = `<h3>insights</h3><p class="lbl" style="margin:4px 0 8px">${seen.length} days tracked · ${full} at 100%</p>${heatmap(cells)}${
    wh
      ? `<div class="weak"><b class="u">weakest lately: ${esc(wh.icon)} ${esc(nameOf(wh))}</b><div>${Math.round(w.pct * 100)}% over the last two weeks. ${TIP[w.tip]}</div><button class="b-flat" data-x="hEdit" data-id="${esc(wh.id)}">edit it</button></div>`
      : `<p class="lbl" style="margin:10px 0 0">no weak spot over the last two weeks. suspicious. keep going.</p>`
  }<div style="margin-top:10px">${rows}</div>`;
}
