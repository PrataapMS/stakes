// The insights card on the Habits tab: a year heatmap, the weakest habit with one
// suggestion, and per-habit stats.

import { $, esc } from "../util.js";
import { S } from "../state.js";
import { fmt } from "../dates.js";
import { yearCells, habitStats, weakest } from "./insights.js";
import { hk } from "./clock.js";

const TIP = {
  archive: "it hasn't stuck. archiving keeps its history and frees the space. no shame in it.",
  shrink: "make it smaller: a lower target or an easier difficulty still counts every day.",
  move: "try it at another time of day, or pin it to the days it actually happens.",
};
const nameOf = (h) => (h.priv ? "private habit" : h.name);

/** 53 × 7 cells as one SVG that scales to the card's width. */
function heatmap(cells) {
  const z = 7,
    g = 1.4;
  const rects = cells
    .map((c, i) => {
      const x = Math.floor(i / 7) * z,
        y = (i % 7) * z;
      const fill =
        c.p === null
          ? `fill="currentColor" fill-opacity=".07"`
          : `fill="var(--mint)" fill-opacity="${(0.15 + 0.85 * c.p).toFixed(2)}"`;
      return `<rect x="${x}" y="${y}" width="${z - g}" height="${z - g}" rx="1.2" ${fill}><title>${esc(fmt(c.k))}${c.p === null ? "" : ` · ${Math.round(c.p * 100)}%`}</title></rect>`;
    })
    .join("");
  return `<svg class="heat" viewBox="0 0 ${53 * z} ${7 * z}" role="img" aria-label="year heatmap, one square per day, darker means more habits done">${rects}</svg>`;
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
