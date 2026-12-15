// The sheet that turns the reset's main quests into habits. Every draft starts switched on;
// nothing is added until the player taps "add".

import { esc } from "../util.js";
import { S, save } from "../state.js";
import { open, close, toast, confetti, sfx } from "../juice.js";
import { suggest, adopt } from "./suggest.js";
import { AREAS } from "./packs.js";
import { hk } from "./clock.js";

const NAME = Object.fromEntries(AREAS.map(([k, n]) => [k, n]));
let drafts = [],
  off = new Set();

/** Open the offer if there is anything to suggest. Returns true when it opened. */
export function offerHabits() {
  drafts = suggest(S, hk());
  off = new Set();
  if (!drafts.length) return false;
  draw();
  return true;
}

function draw() {
  const n = drafts.length - off.size;
  open(
    `<h2>make them daily?</h2><p class="lbl">your main quests can become habits: tracked every day, feeding your streak, your pet and the monthly boss. each one shows what it's fighting.</p><div class="obrev">${drafts
      .map(
        (d, i) =>
          `<button class="obh ${off.has(i) ? "" : "on"}" data-x="sgTog" data-i="${i}" aria-pressed="${!off.has(i)}"><span aria-hidden="true">${esc(d.icon)}</span><span class="sp">${esc(d.name)}<small>${esc(NAME[d.area])} · daily · easy</small></span><span class="sw" aria-hidden="true"></span></button>`,
      )
      .join(
        "",
      )}</div><button class="b-lime" style="width:100%" data-x="sgAdd" ${n ? "" : "disabled"}>${n ? `add ${n} habit${n > 1 ? "s" : ""}` : "pick at least one"}</button><button class="b-flat" style="width:100%;margin-top:8px" data-x="sgNo">no thanks</button><p class="lbl" style="margin:8px 0 0">area, schedule and difficulty can all be edited after.</p>`,
  );
}

/** Handle sg* actions. Returns true when handled. */
export function offerAct(x, b) {
  if (x === "sgOffer") {
    if (!offerHabits()) close();
    return true;
  }
  if (x === "sgTog") {
    const i = +b.dataset.i;
    if (off.has(i)) off.delete(i);
    else off.add(i);
    sfx.pop();
    draw();
    return true;
  }
  if (x === "sgAdd") {
    const n = adopt(
      S,
      drafts.filter((_, i) => !off.has(i)),
      hk(),
      drafts.filter((_, i) => off.has(i)),
    );
    drafts = [];
    save();
    close();
    confetti(40);
    toast(`${n} habit${n > 1 ? "s" : ""} added. they're on today.`);
    return true;
  }
  if (x === "sgNo") {
    adopt(S, [], hk(), drafts);
    save();
    drafts = [];
    close();
    return true;
  }
  return false;
}
