// The monthly habit grid as CSV: habit rows × day columns, for Google Sheets or Excel.
// Pure: no DOM. Private habits keep their row but not their name.

import { add, monthEnd } from "../dates.js";
import { isSched, flex, habitRange } from "./engine.js";

/** One grid cell for habit h on day k, seen from today t: a CSS-ish class, "" for blank. */
export function cellOf(D, h, k, t) {
  const e = D.checks[k]?.[h.id],
    s = e?.s;
  if (k > t) return "fut";
  if (!isSched(h, k)) return "off";
  if (s === "done") return e.late ? "done late" : "done";
  if (s === "skip" || s === "slip") return s;
  if (flex(h)) return "off";
  return k < t ? "miss" : "";
}

/** Habits that appear in month m ("YYYY-MM"), active first, in the player's order. */
export const monthHabits = (D, m) => {
  const first = m + "-01",
    last = monthEnd(first);
  return D.habits
    .filter((h) => h.created <= last && (!h.archived || h.archived > first))
    .sort((a, b) => !!a.archived - !!b.archived || a.order - b.order);
};

const VAL = { done: 1, "done late": 1, miss: 0, skip: "skip", slip: "slip" };

/** A field safe for CSV and for spreadsheets (no formula injection). */
export const field = (v) => {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** The month's grid as CSV text: 1 done, 0 missed, skip, slip, blank when not scheduled. */
export function monthCSV(D, m, t) {
  const first = m + "-01",
    last = monthEnd(first),
    upto = last < t ? last : t;
  const days = [];
  for (let k = first; k <= last; k = add(k, 1)) days.push(k);
  const rows = [["habit", "kind", ...days, "done", "scheduled", "%"]];
  for (const h of monthHabits(D, m)) {
    const r = habitRange(D, h, first, upto);
    rows.push([
      h.priv ? "private habit" : h.name,
      h.kind,
      ...days.map((k) => VAL[cellOf(D, h, k, t)] ?? ""),
      r.done,
      r.sch,
      Math.round(r.pct * 100),
    ]);
  }
  return rows.map((r) => r.map(field).join(",")).join("\r\n") + "\r\n";
}
