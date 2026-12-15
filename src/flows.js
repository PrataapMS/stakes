// Flows that span several cards: onboarding, the missed-day confrontation and
// the perfect-day check.

import { $, esc } from "./util.js";
import { S, save, day } from "./state.js";
import { today, add, hday } from "./dates.js";
import { lvlOf, missing } from "./rules.js";
import { counts, neutral, lastCounted, runTo } from "./daily/engine.js";
import { petSVG } from "./svg.js";
import { open, addXP, award, confetti, toast, sfx } from "./juice.js";

export let gapDays = [];

/**
 * The missed-day screen (SPEC §3.3). A day counts when it was closed, frozen or its
 * habits passed; days with nothing scheduled are stepped over. With habits on, "today"
 * is the habit day, so 1 a.m. still belongs to last night.
 */
export function confront() {
  const D = S.daily,
    t = D.on ? hday(D.profile.start) : today(),
    y = add(t, -1);
  if (S.confronted === t || !(S.setup.done || D.on) || counts(S, t)) return;
  if (counts(S, y) || neutral(S, y)) return;
  const lc = lastCounted(S, t);
  if (!lc) return;
  gapDays = [];
  for (let k = y; k > lc; k = add(k, -1)) if (!neutral(S, k)) gapDays.push(k);
  const prev = runTo(S, lc);
  S.confronted = t;
  save();
  if (!prev) return;
  const can = S.freezes >= gapDays.length;
  sfx.sad();
  const story = S.setup.done
    ? `<h2 style="text-align:center">the bad ending, in your words:</h2><p style="font-size:18px;white-space:pre-wrap;text-align:center">${esc(S.setup.anti || "you never wrote it. do that today.")}</p>`
    : `<h2 style="text-align:center">plot twist.</h2><p style="font-size:18px;text-align:center">no lecture. the day 1 arc starts now${D.on ? `, with ${D.hearts} heart${D.hearts === 1 ? "" : "s"} left` : ""}. best streak stays on the record.</p>`;
  open(
    `<div style="width:110px;margin:0 auto">${petSVG("sad", lvlOf(S.xp).l)}</div><p class="lbl" style="text-align:center">${esc(S.pet.name)} waited ${gapDays.length === 1 ? "all of yesterday" : gapDays.length + " days"}. your ${prev}-day streak is about to break.</p>${story}<div class="f">${can ? `<button class="b-lime" style="width:100%" data-x="freeze">spend ${gapDays.length} freeze${gapDays.length > 1 ? "s" : ""} · keep ${prev} day${prev > 1 ? "s" : ""}</button>` : ""}<button style="width:100%;margin-top:10px;background:transparent;color:#f4f1ff" data-x="reset">${can ? "let it break" : "start a new streak today"}</button></div>`,
    "dark",
    true,
  );
}

export function onboard() {
  const s = S.setup;
  open(
    `<h2>let's set up your game</h2><p class="lbl">short and honest beats complete. you can edit all of it later.</p>
 <div class="f"><label class="lbl">name your pet (it lives on your progress)</label><input id="o_pet" value="${esc(S.pet.name)}"></div>
 <div class="f"><label class="lbl">the bad ending · the life I refuse</label><textarea id="o_anti">${esc(s.anti)}</textarea></div>
 <div class="f"><label class="lbl">the good ending · what I'm building toward</label><textarea id="o_vis">${esc(s.vision)}</textarea></div>
 <div class="f"><label class="lbl">identity</label><input id="o_id" value="${esc(s.identity)}"></div>
 <div class="f"><label class="lbl">one-year mission (only one)</label><input id="o_year" value="${esc(s.year)}"></div>
 <div class="f"><label class="lbl">the boss · one-month project</label><input id="o_boss" value="${esc(s.boss.name)}" placeholder="ship the app to 10 real users"></div>
 <div class="f"><label class="lbl">boss steps, one per line (3–8). each one is a hit.</label><textarea id="o_steps">${esc(s.boss.steps.map((x) => x.t).join("\n"))}</textarea></div>
 <div class="f"><label class="lbl">boss deadline</label><input type="date" id="o_end" value="${esc(s.boss.end)}"></div>
 <div class="f"><label class="lbl">today's 2–3 main quests, one per line</label><textarea id="o_lev">${esc(
   day()
     .levers.filter((x) => x.t.trim())
     .map((x) => x.t)
     .join("\n"),
 )}</textarea></div>
 <button class="b-lime" style="width:100%;margin-top:14px" data-x="onb">${s.done ? "save" : "start the game"}</button>${s.done ? '<button class="b-flat" style="width:100%;margin-top:8px" data-x="close">cancel</button>' : ""}`,
    "",
    !s.done,
  );
}

export function checkPerfect() {
  const d = day();
  if (d.perfect || missing(d).length) return;
  d.perfect = true;
  addXP(50, "PERFECT DAY");
  S.chest = { earned: today(), opens: add(today(), 1) };
  const p = Object.values(S.days).filter((y) => y.perfect).length;
  if (p >= 3) award("p3");
  if (p >= 10) award("p10");
  confetti(120);
  sfx.up();
  setTimeout(() => toast("chest earned · opens tomorrow"), 1200);
}
