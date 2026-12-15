// The bounty card on Today: progress bars and claim buttons.
import { $, esc } from "../util.js";
import { S } from "../state.js";
import { bounties } from "./bounty.js";
import { hk } from "./clock.js";

export function rBounties() {
  const D = S.daily,
    c = $("#bountyCard");
  c.classList.toggle("hide", !D.on);
  if (!D.on) return;
  const bs = bounties(S, hk());
  const ready = bs.filter((b) => b.p >= b.goal && !b.claimed).length;
  c.innerHTML = `<div class="row"><h3>bounties</h3><span class="sp"></span>${ready ? `<span class="chip" style="background:var(--sun);color:var(--on)">${ready} to claim</span>` : ""}</div>${bs
    .map(
      (b) =>
        `<div class="bty ${b.claimed ? "got" : ""}"><div class="sp"><small class="lbl">${b.period}</small><div>${esc(b.label)}</div><div class="bbar"><i style="width:${(b.p / b.goal) * 100}%"></i></div></div><span class="lbl">${b.p}/${b.goal}</span>${b.claimed ? '<span class="chip">✓ claimed</span>' : b.p >= b.goal ? `<button class="b-sun" data-x="bClaim" data-pk="${b.pk}" data-key="${b.key}">+${b.coins} ●</button>` : `<span class="chip">${b.coins} ●</span>`}</div>`,
    )
    .join("")}`;
}
