// Reminders without notifications: an in-app streak-at-risk banner, and a
// recurring calendar event the phone's own calendar app will ring for.

import { add, nowHM, hour } from "../dates.js";
import { dayStats, passOf, runTo } from "./engine.js";

/**
 * The banner's state for habit day k, or null. Shown after the reminder time (or late at
 * night before the day boundary) while today's habits miss the threshold and a streak is at stake.
 */
export function risk(S, k, hm = nowHM(), h = hour()) {
  const D = S.daily;
  if (!D?.on) return null;
  const st = dayStats(D, k);
  if (!st.sch || passOf(st, D.profile.thr)) return null;
  const late = hm >= D.profile.remind || h < D.profile.start;
  const streak = runTo(S, add(k, -1));
  if (!late || !streak) return null;
  const need = Math.max(1, Math.ceil(D.profile.thr * st.sch - 1e-9) - st.done);
  return { need, streak };
}

const pad = (n) => String(n).padStart(2, "0");
/** A daily recurring calendar event at the reminder time, in the phone's local time. */
export function icsFor(profile, k, now = Date.now()) {
  const [hh, mm] = profile.remind.split(":");
  const stamp = new Date(now).toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Stakes//daily habits//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:stakes-daily-checkin@stakes.app",
    `DTSTAMP:${stamp}`,
    `DTSTART:${k.replace(/-/g, "")}T${pad(hh)}${pad(mm)}00`,
    "DURATION:PT10M",
    "RRULE:FREQ=DAILY",
    "SUMMARY:stakes: check in your habits",
    "DESCRIPTION:ten seconds. the streak is counting on you.",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "TRIGGER:PT0M",
    "DESCRIPTION:stakes: check in your habits",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
