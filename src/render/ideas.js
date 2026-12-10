// The Ideas tab: idea jail. Locking one up earns aura; busting one out costs.

import { $, esc } from "../util.js";
import { S } from "../state.js";
import { fmt } from "../dates.js";
import { LOCK, UNLOCK } from "../svg.js";

export function rIdeas() {
  const b = S.setup.boss,
    won = b.steps.length && b.steps.every((x) => x.done);
  $("#ideaRule").textContent = won
    ? "boss defeated. your ideas are free. pick ONE as the next boss."
    : `no new builds until "${b.name || "your boss"}" is beaten. locking an idea up earns aura. busting one out early costs you.`;
  $("#ideaN").textContent = `${S.ideas.length} locked${S.broke ? ` · jailbreaks: ${S.broke}` : ""}`;
  $("#ideas").innerHTML = S.ideas.length
    ? S.ideas
        .map(
          (x, i) =>
            `<div class="idea"><span class="lk">${won || x.free ? UNLOCK : LOCK}</span><div class="sp"><b>${esc(x.t)}</b>${x.w ? `<small>${esc(x.w)}</small>` : ""}<small>locked ${esc(fmt(x.d))}</small></div>${!won && !x.free ? `<button class="b-flat" style="min-height:36px;font-size:13px" data-x="early" data-i="${i}">bust out</button>` : ""}</div>`,
        )
        .join("")
    : '<p class="lbl">empty. self-control arc.</p>';
}
