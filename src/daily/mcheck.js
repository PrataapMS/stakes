// The monthly reset check, on screen: three questions, two minutes, then the boss is revealed.

import { $, esc } from "../util.js";
import { S, save } from "../state.js";
import { mk } from "../dates.js";
import { open, close, addXP, toast, sfx } from "../juice.js";
import { mcPending, mcSave, antiName, lastMonth } from "./month.js";
import { monthName } from "./grid.js";
import { hk } from "./clock.js";

let mc = { landed: "", name: true },
  asked = false; // opened by itself once this session; after that, only from the boss card

const chip = (v, label) =>
  `<button class="obopt ${mc.landed === v ? "on" : ""}" data-x="mcLand" data-v="${v}" aria-pressed="${mc.landed === v}" style="min-height:44px"><b>${label}</b></button>`;

/** Open the check if this month still waits for it. Returns true when it opened. */
export function mcOpen(auto = false) {
  if (!mcPending(S, hk()) || (auto && asked)) return false;
  if (auto) asked = true;
  mc = { landed: "", name: true };
  draw();
  return true;
}

function draw() {
  const k = hk(),
    m = mk(k),
    D = S.daily,
    b = D.bosses[m],
    lm = lastMonth(S, k),
    proj = S.setup.boss.name,
    nm = antiName(S.setup.anti),
    canName = nm && !b?.rematch;
  open(
    `<p class="lbl" style="font-weight:700">${esc(monthName(m))} · reset check · 2 min</p><h2>before the boss steps out</h2><p class="lbl">${lm.boss ? `last month's boss ${lm.slain ? "went down" : "survived"}.` : ""} three questions, then this month's boss shows its face.</p>
<div class="f"><label class="lbl">1. ${proj ? `the project, “${esc(proj)}”: did it land?` : "last month: did the thing you aimed at land?"}</label><div class="row" style="flex-wrap:nowrap">${chip("yes", "landed")}${chip("half", "halfway")}${chip("no", "not yet")}</div></div>
<div class="f"><label class="lbl" for="mc_anti">2. still the bad ending you're running from? rewrite it if it moved.</label><textarea id="mc_anti">${esc(S.setup.anti)}</textarea></div>
<div class="f"><label class="lbl" for="mc_change">3. one thing to do differently this month</label><input id="mc_change" maxlength="200" placeholder="phone out of the bedroom"></div>
${canName ? `<button class="obh ${mc.name ? "on" : ""}" data-x="mcName" aria-pressed="${mc.name}" style="width:100%;margin-top:10px"><span class="sp">name the boss after your bad ending<small>“${esc(nm)}”</small></span><span class="sw" aria-hidden="true"></span></button>` : ""}
<div class="row" style="flex-wrap:nowrap;gap:8px;margin-top:14px"><button class="b-flat" style="flex:1" data-x="mcSkip">skip</button><button class="b-lime" style="flex:2" data-x="mcDone">reveal the boss</button></div>`,
  );
}

/** Keep typed answers when the sheet redraws for a chip or toggle. */
function keep(fn) {
  const a = $("#mc_anti")?.value,
    c = $("#mc_change")?.value;
  fn();
  draw();
  if (a !== undefined) $("#mc_anti").value = a;
  if (c !== undefined) $("#mc_change").value = c;
}

/** Handle mc* actions. Returns true when handled. */
export function mcAct(x, b) {
  if (x === "mcOpen") {
    mcOpen();
    return true;
  }
  if (x === "mcLand") {
    sfx.pop();
    keep(() => (mc.landed = b.dataset.v));
    return true;
  }
  if (x === "mcName") {
    sfx.pop();
    keep(() => (mc.name = !mc.name));
    return true;
  }
  if (x === "mcDone" || x === "mcSkip") {
    const k = hk();
    const xp = mcSave(
      S,
      k,
      x === "mcSkip"
        ? { skip: true }
        : {
            landed: mc.landed,
            anti: $("#mc_anti").value,
            change: $("#mc_change").value,
            name: mc.name,
          },
    );
    save();
    close();
    if (xp) addXP(xp, "reset check done");
    else toast("skipped. the boss is out anyway.");
    return true;
  }
  return false;
}
