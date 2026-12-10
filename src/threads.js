// Reading your own answers back. Six fixed reality checks means six threads:
// one question, every answer you have ever given it, newest first.
//
// Nothing here collects new input. It is all re-reads of S.days[*].pings.

import { $, esc } from "./util.js";
import { SLOTS } from "./data.js";
import { S } from "./state.js";
import { today, add, fmt } from "./dates.js";
import { open, toast } from "./juice.js";
import { claude_use } from "./caps.js";

/** Every answer to one slot, newest first: [dayKey, answer][]. */
export function thread(t) {
  return Object.keys(S.days)
    .filter((k) => S.days[k].pings?.[t]?.trim())
    .sort()
    .reverse()
    .map((k) => [k, S.days[k].pings[t]]);
}

/** The nearest answer to this slot about `back` days ago, within a few days. */
function near(t, back) {
  const want = add(today(), -back);
  for (const off of [0, -1, 1, -2, 2, -3, 3]) {
    const k = add(want, off);
    if (k >= today()) continue;
    const a = S.days[k]?.pings?.[t];
    if (a?.trim()) return [k, a];
  }
  return null;
}

/**
 * The quiet part: once you have answered a check today, show what you said to
 * the same question a month and a season ago. One muted line each, no fanfare.
 */
export function echoHTML(t) {
  const hits = [near(t, 30), near(t, 90)].filter(Boolean);
  if (!hits.length) return "";
  return `<div class="echo">${hits
    .map(([k, a]) => `<div><span>${esc(fmt(k))}</span> ${esc(a)}</div>`)
    .join("")}</div>`;
}

/* ---------- the Lore card ---------- */
export function rThreads() {
  const c = $("#threadsCard");
  const rows = SLOTS.map(([t, q]) => [t, q, thread(t).length]);
  const any = rows.some((r) => r[2]);
  c.innerHTML =
    `<h3>question threads</h3><p class="lbl" style="margin:6px 0 10px">${
      any
        ? "the same six questions, every answer you have given them. patterns live here."
        : "answer a reality check and its whole history starts collecting here."
    }</p>` +
    rows
      .map(
        ([t, q, n]) =>
          `<button class="thr${n ? "" : " off"}" data-x="thread" data-t="${t}" ${n ? "" : "disabled"}><span class="t">${t}</span><span class="sp">${esc(q)}</span><span class="n">${n || "—"}</span></button>`,
      )
      .join("");
}

export function openThread(t) {
  const q = (SLOTS.find((s) => s[0] === t) || [t, t])[1];
  const h = thread(t);
  open(
    `<p class="lbl">${t} · ${h.length} answer${h.length === 1 ? "" : "s"}</p><h2 style="font-size:20px">${esc(q)}</h2><div id="thrCoach"></div><div class="thrlist">${h
      .map(([k, a]) => `<div class="thi"><b>${esc(fmt(k))}</b><p>${esc(a)}</p></div>`)
      .join(
        "",
      )}</div><button class="b-flat" style="width:100%;margin-top:12px" data-x="close">close</button>`,
  );
  coachSlot(t);
}

/** Offer the coach only when the capability is actually there (invariant 5). */
async function coachSlot(t) {
  const sample = await claude_use("sample");
  const box = $("#thrCoach");
  if (!sample || !box || thread(t).length < 3) return;
  box.innerHTML = `<button class="b-blue" style="width:100%;margin:4px 0 12px" data-x="thrCoach" data-t="${t}">find the pattern</button>`;
}

export async function threadCoach(btn, t) {
  const sample = await claude_use("sample");
  if (!sample) return;
  const q = (SLOTS.find((s) => s[0] === t) || [t, t])[1];
  const h = thread(t);
  btn.disabled = true;
  btn.textContent = "reading…";
  const prompt = `You are a blunt, warm coach inside a personal reset game. Talk like a smart friend in their 20s: lowercase, short, no cringe slang, no flattery.

Every day at ${t} the player answers one fixed question: "${q}"

Here is every answer they have given it, newest first:
${h.map(([k, a]) => `${k}: ${a}`).join("\n")}

Reply with exactly three short lines: the pattern that repeats across these answers, in their own words; what the pattern is protecting them from; one concrete thing to do about it this week. Under 70 words total.`;
  try {
    const r = await sample(prompt, {
      modelTier: "quick",
      onText: ({ text }) => {
        const box = $("#thrCoach");
        if (box) box.innerHTML = `<div class="coach">${esc(text)}</div>`;
      },
    });
    const box = $("#thrCoach");
    if (box) box.innerHTML = `<div class="coach">${esc(r.text)}</div>`;
  } catch (err) {
    toast(
      err && err.code === "rate_limited" ? "coach is busy, try later" : "coach unavailable",
      true,
    );
    const box = $("#thrCoach");
    if (box)
      box.innerHTML = `<button class="b-blue" style="width:100%;margin:4px 0 12px" data-x="thrCoach" data-t="${t}">find the pattern</button>`;
  }
}
