// The urge screen for quit habits: a real 60-second hold with a breathing ring
// and three swaps. Making it to zero pays a little aura (capped per day) and
// counts toward "held the line". Leaving early costs nothing.

import { $, esc } from "../util.js";
import { S, save } from "../state.js";
import { open, close, addXP, confetti, sfx, toast } from "../juice.js";
import { T } from "./tune.js";
import { hk } from "./clock.js";

let timer = null,
  left = 0;

export function urgeStart(id) {
  const h = S.daily.habits.find((x) => x.id === id);
  if (!h) return;
  clearInterval(timer);
  left = T.urgeSecs;
  open(
    `<p class="lbl" style="text-align:center;font-weight:700">urge vs ${esc(h.name)}</p><div class="breath" aria-hidden="true"><i></i></div><div class="big" id="urgeN" aria-live="polite">${left}</div><p style="text-align:center;margin:0 0 10px">breathe in as it grows, out as it shrinks. urges peak and pass. this one will too.</p><div class="row swaps">${[
      ["walk", "🚶 walk it off"],
      ["water", "💧 drink water"],
      ["text", "💬 text someone"],
    ]
      .map(([k, t]) => `<button data-x="uSwap" data-k="${k}" aria-pressed="false">${t}</button>`)
      .join(
        "",
      )}</div><button class="b-lime" style="width:100%;margin-top:12px" id="urgeDone" data-x="uDone" data-id="${esc(id)}" disabled>hold on…</button><button class="b-flat" style="width:100%;margin-top:8px" data-x="uQuit">not now</button>`,
    "urge",
    true,
  );
  timer = setInterval(() => {
    left--;
    const n = $("#urgeN");
    if (!n) return clearInterval(timer);
    n.textContent = Math.max(0, left);
    if (left <= 0) {
      clearInterval(timer);
      const b = $("#urgeDone");
      b.disabled = false;
      b.textContent = "I held the line";
      sfx.coin();
    }
  }, 1000);
}

export function urgeSwap(b) {
  const on = b.getAttribute("aria-pressed") !== "true";
  b.setAttribute("aria-pressed", String(on));
  b.classList.toggle("b-lime", on);
  sfx.pop();
}

/** Finish the hold. Pays only after the full minute, at most urgeCap times a day. */
export function urgeDone() {
  if (left > 0) return false;
  const U = S.daily.urges,
    k = hk();
  U.n++;
  U.days[k] = (U.days[k] || 0) + 1;
  close();
  if (U.days[k] <= T.xp.urgeCap) addXP(T.xp.urge, "held the line");
  else toast("held the line. (aura's capped for today, the win isn't.)");
  confetti(40);
  save();
  return true;
}

export function urgeQuit() {
  clearInterval(timer);
  left = 0;
  close();
  toast("that's okay. noticing it was the hard part.");
}
