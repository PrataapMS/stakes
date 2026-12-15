// The coin shop on the lore tab, and applying the equipped theme. Prices are on
// every button before you tap it; coins are earned only, never bought.

import { $, esc } from "../util.js";
import { S } from "../state.js";
import { coins, cantBuy } from "./engine.js";
import { SHOP, THEMES, SKINS } from "./tune.js";
import { hk } from "./clock.js";

const swatch = (it) => {
  if (it.kind === "theme") {
    const v = THEMES[it.id]["--bg"].match(/#[0-9a-f]{6}/gi) || [];
    return `<span class="sw2" style="background:linear-gradient(135deg,${v[0]} 50%,${v[1]} 50%)"></span>`;
  }
  if (it.kind === "skin") return `<span class="sw2" style="background:${SKINS[it.id]}"></span>`;
  return `<span class="sw2 ic" aria-hidden="true">${{ freeze: "❄", heart: "♥", reroll: "🎲" }[it.id]}</span>`;
};

export function rShop() {
  const D = S.daily,
    c = $("#shopCard");
  c.classList.toggle("hide", !D.on);
  if (!D.on) return;
  const k = hk();
  c.innerHTML = `<div class="row"><h3>shop</h3><span class="sp"></span><span class="chip">● ${coins(D)} coins</span></div><p class="lbl" style="margin:4px 0 6px">coins come from habits, perfect days, bounties, level-ups and bosses. they can't be bought.</p>${SHOP.map(
    (it) => {
      const why = cantBuy(S, it, k),
        own = D.inv.own.includes(it.id),
        on = D.inv[it.kind] === it.id;
      const btn = own
        ? `<button class="${on ? "b-lime" : ""}" data-x="sEquip" data-id="${it.id}" aria-pressed="${on}">${on ? "equipped" : "equip"}</button>`
        : `<button class="b-sun" data-x="sBuy" data-id="${it.id}" ${why ? "disabled" : ""}>● ${it.cost}</button>`;
      return `<div class="shop">${swatch(it)}<div class="sp"><b>${esc(it.name)}</b>${!own && why ? `<small class="lbl">${esc(why)}</small>` : `<small class="lbl">${it.kind === "use" ? "uses up on buy" : it.kind}</small>`}</div>${btn}</div>`;
    },
  ).join("")}`;
}

/** Apply the equipped theme's colours (or none). */
export function applyTheme() {
  const r = document.documentElement.style,
    t = THEMES[S.daily?.inv?.theme] || {};
  for (const id in THEMES) for (const v in THEMES[id]) r.removeProperty(v);
  for (const v in t) r.setProperty(v, t[v]);
}
