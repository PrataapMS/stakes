// The Game tab: your build (endings, identity, enemy, mission, rules) and the
// entry point into the excavation.

import { $, esc } from "../util.js";
import { EXC } from "../data.js";
import { S } from "../state.js";
import { fmt } from "../dates.js";
import { answered } from "../excavation.js";

export function rGame() {
  const s = S.setup;
  $("#antiBig").textContent =
    s.anti || "not written yet. this is the most important line in the app.";
  $("#visBig").textContent = s.vision || "not written yet.";
  const comps = [
    ["identity", "identity", "who plays", s.identity],
    ["enemy", "the enemy", "the pattern running things", s.enemy],
    ["year", "one-year mission", "the main storyline", s.year],
    ["rules", "the rules", "what you won't break", s.rules],
    ["anti", "bad ending", "edit", s.anti],
    ["vision", "good ending", "edit", s.vision],
  ];
  $("#comps").innerHTML =
    `<div class="row"><h3>your build</h3><span class="sp"></span><button class="b-flat" data-x="onboard" style="min-height:36px">edit boss</button></div>` +
    comps
      .map(
        ([k, n, t, v]) =>
          `<div class="comp"><div class="row"><h4>${n}</h4><span class="tag">${t}</span><span class="sp"></span><button class="b-flat" style="min-height:34px;padding:0 10px;font-size:13px" data-x="edit" data-k="${k}">edit</button></div><p class="${v ? "" : "empty"}">${esc(v || "empty")}</p></div>`,
      )
      .join("");
  const n = answered(S.exc.answers);
  const ps = S.exc.passes.length;
  $("#excL").textContent = S.exc.done
    ? `${ps} pass${ps === 1 ? "" : "es"} · last one ${fmt(S.exc.done)}. redo it whenever things feel stuck; the old answers are kept and you choose what to update. read them all in the lore tab.`
    : `${n}/${EXC.length} answered · +200 aura · about 45 minutes, by hand. the deepest quest in the game.`;
  $("#excBtn").textContent =
    n && !S.exc.done ? "keep digging" : S.exc.done ? "dig again" : "start digging";
}
