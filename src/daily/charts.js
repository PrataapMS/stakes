// Small SVG chart builders shared by the dashboard. One accent hue for the data, grey for
// context, hairline grid, labels in text colours. Every mark with a value carries data-tip
// (hover and keyboard focus show it) and every chart comes with a numbers table.

import { esc } from "../util.js";

const pc = (v) => (v === null || v === undefined ? "–" : Math.round(v * 100) + "%");

/** Column path: 4px rounded top, square at the baseline. */
function col(x, y, w, h) {
  const r = Math.min(4, h, w / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/** A dashed reference line whose name and number sit in the right margin, clear of the data. */
function refLine(x1, x2, y, name) {
  const [a, b] = String(name).split(/ (?=\S+$)/);
  return `<line class="cr" x1="${x1}" x2="${x2}" y1="${y}" y2="${y}"/><text class="ct" x="${x2 + 4}" y="${y - 2}">${esc(a)}</text><text class="ct" x="${x2 + 4}" y="${y + 10}">${esc(b || "")}</text>`;
}

/**
 * A column chart of 0..1 values. data: [{ label, v, tip, on, cap }]; `on` paints a column in
 * the accent (the rest stay grey), `cap` prints one figure on it. opts: { ref, refName, ticks,
 * max, fmt, name, xEvery, h }.
 */
export function columns(data, o = {}) {
  const W = 320,
    H = o.h || 150,
    L = o.ticks === false ? 16 : 30,
    R = o.ref !== undefined ? 38 : 16,
    T = 18,
    B = 22,
    max = o.max || 1,
    fmt = o.fmt || pc;
  const n = data.length,
    slot = (W - L - R) / n,
    bw = Math.min(24, slot * 0.66),
    y = (v) => T + (1 - v / max) * (H - T - B);
  const grid =
    o.ticks === false
      ? `<line class="cg" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/>`
      : [0, 0.5, 1]
          .map(
            (t) =>
              `<line class="cg" x1="${L}" x2="${W - R}" y1="${y(t * max)}" y2="${y(t * max)}"/><text class="ct" x="${L - 5}" y="${y(t * max) + 3.5}" text-anchor="end">${esc(fmt(t * max))}</text>`,
          )
          .join("");
  const bars = data
    .map((d, i) => {
      const x = L + i * slot + (slot - bw) / 2,
        has = d.v !== null && d.v !== undefined,
        h = has ? Math.max(d.v > 0 ? 2 : 0, y(0) - y(d.v)) : 0;
      const lab =
        o.xEvery && i % o.xEvery && i !== n - 1
          ? ""
          : `<text class="ct" x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(d.label)}</text>`;
      const cap =
        d.cap && has
          ? `<text class="cv" x="${x + bw / 2}" y="${y(d.v) - 5}" text-anchor="middle">${esc(d.cap)}</text>`
          : "";
      return `<g class="hit" tabindex="0" data-tip="${esc(d.tip)}" aria-label="${esc(d.tip)}"><rect x="${L + i * slot}" y="${T - 14}" width="${slot}" height="${H - T - B + 14}" fill="transparent"/>${h ? `<path class="${d.on ? "ca" : "cm"}" d="${col(x, y(d.v), bw, h)}"/>` : ""}${cap}</g>${lab}`;
    })
    .join("");
  const ref = o.ref !== undefined ? refLine(L, W - R, y(o.ref), o.refName) : "";
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.name || "")}">${grid}${bars}${ref}</svg>`;
}

/** A labelled list of 0..1 bars (a meter list), one row per item: name, bar, figure. */
export function meters(rows) {
  return `<div class="meters">${rows
    .map(
      (r) =>
        `<div class="mrow" tabindex="0" data-tip="${esc(r.tip)}"><span class="mn">${esc(r.label)}</span><span class="mt"><i style="width:${r.v === null ? 0 : Math.max(r.v > 0 ? 2 : 0, r.v * 100)}%"></i></span><span class="mv">${esc(r.v === null ? "–" : pc(r.v))}${r.note ? ` <b>${esc(r.note)}</b>` : ""}</span></div>`,
    )
    .join("")}</div>`;
}

/** The numbers behind a chart, folded away. rows: [[cell, cell, …]]. */
export function table(head, rows) {
  return `<details class="ctab"><summary>numbers</summary><table><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></details>`;
}

/** A stat tile: label, value, and an optional signed delta that says what it compares with. */
export function tile(label, value, delta) {
  return `<div class="tile"><div class="lbl">${esc(label)}</div><div class="tv">${esc(value)}</div>${delta ? `<div class="td ${delta.dir}"><span aria-hidden="true">${delta.dir === "up" ? "▲" : delta.dir === "down" ? "▼" : "="}</span> ${esc(delta.text)}</div>` : ""}</div>`;
}

export { pc };

/**
 * A line of 0..1 values over n slots (null = no point). pts: [{ label, v, tip }]; labels that
 * are "" are not drawn. opts: { ref, refName, name }. The last point gets a dot and its value.
 */
export function line(pts, o = {}) {
  const W = 320,
    H = o.h || 130,
    L = 30,
    R = 40,
    T = 14,
    B = 20,
    n = pts.length,
    x = (i) => L + (i * (W - L - R)) / Math.max(1, n - 1),
    y = (v) => T + (1 - v) * (H - T - B);
  const grid = [0, 0.5, 1]
    .map(
      (t) =>
        `<line class="cg" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text class="ct" x="${L - 5}" y="${y(t) + 3.5}" text-anchor="end">${pc(t)}</text>`,
    )
    .join("");
  const on = pts.map((p, i) => [i, p.v]).filter(([, v]) => v !== null && v !== undefined);
  const poly = on.map(([i, v]) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area =
    on.length > 1
      ? `<polygon class="cw" points="${x(on[0][0])},${y(0)} ${poly} ${x(on[on.length - 1][0])},${y(0)}"/>`
      : "";
  const last = on[on.length - 1];
  const end = last
    ? `<circle class="cdot" cx="${x(last[0])}" cy="${y(last[1])}" r="4.5"/><text class="cv" x="${x(last[0]) + 8}" y="${y(last[1]) + 4}">${pc(last[1])}</text>`
    : "";
  const step = (W - L - R) / Math.max(1, n - 1);
  const hits = pts
    .map((p, i) =>
      p.tip
        ? `<rect class="hit" data-tip="${esc(p.tip)}" x="${x(i) - step / 2}" y="${T}" width="${step}" height="${H - T - B}" fill="transparent"/>`
        : "",
    )
    .join("");
  const labs = pts
    .map((p, i) =>
      p.label
        ? `<text class="ct" x="${x(i)}" y="${H - 5}" text-anchor="middle">${esc(p.label)}</text>`
        : "",
    )
    .join("");
  const ref = o.ref !== undefined ? refLine(L, W - R, y(o.ref), o.refName) : "";
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.name || "")}">${grid}${ref}${area}${on.length > 1 ? `<polyline class="cl" points="${poly}"/>` : ""}${end}${hits}${labs}</svg>`;
}
