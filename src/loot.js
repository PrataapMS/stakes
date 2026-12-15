// Chests. Earned by perfect days, opened the next day (invariant 4: once each).

import { esc, $ } from "./util.js";
import { STK } from "./data.js";
import { S, save } from "./state.js";
import { today, add } from "./dates.js";
import { roll } from "./rules.js";
import { stkSVG } from "./svg.js";
import { freezeMax } from "./daily/engine.js";
import { open, confetti, sfx, buzz, award } from "./juice.js";
import { render } from "./render/index.js";

export function openChest() {
  const it = roll();
  S.chest = null;
  S.loot.unshift({ k: it.k, label: it.label, i: it.i, date: today() });
  if (it.k === "leg") S.xp += 250;
  if (it.k === "xp") S.xp += 40;
  if (it.k === "frz") S.freezes = Math.min(freezeMax(), S.freezes + 1);
  if (it.k === "mult") S.mult[add(today(), 1)] = 2;
  let dupe = false;
  if (it.k === "stk") {
    const n = STK[it.i][0];
    if (S.stickers[n]) {
      dupe = true;
      S.xp += 30;
    } else S.stickers[n] = today();
    if (Object.keys(S.stickers).length >= 12) award("stk12");
  }
  if (S.loot.length >= 10) award("loot10");
  save();
  sfx.chest();
  buzz([20, 30, 60]);
  confetti(it.k === "leg" || (it.k === "stk" && STK[it.i][2] !== "c") ? 150 : 60);
  const art =
    it.k === "stk"
      ? `<div style="width:150px;height:150px;margin:6px auto;animation:boing .6s">${stkSVG(STK[it.i][0], STK[it.i][1])}</div>`
      : "";
  open(
    `<p class="lbl" style="text-align:center;font-weight:700">${it.k === "leg" ? "LEGENDARY DROP" : "chest opened"}</p>${art}<h2 style="text-align:center;margin-top:8px">${esc(it.label)}</h2><p class="lbl" style="text-align:center">${dupe ? "dupe! converted to +30 aura." : it.k === "stk" ? "added to your sticker book." : it.k === "card" ? "saved to your wisdom cards." : "applied."}</p><button class="b-lime" style="width:100%;margin-top:12px" data-x="close">let's gooo</button>`,
  );
  render();
}
