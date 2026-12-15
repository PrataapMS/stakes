// The excavation: 20 questions, written by hand, no AI. Finishing it takes a
// dated snapshot (a "pass"), so a redo months later can be compared with the
// first one instead of silently doing nothing.

import { $, esc } from "./util.js";
import { EXC } from "./data.js";
import { S, save } from "./state.js";
import { today, fmt } from "./dates.js";
import { open, close, addXP, award, confetti, toast } from "./juice.js";
import { offerHabits } from "./daily/offer.js";

/** Which excavation answer feeds which part of the build. */
const DERIVED = [
  ["anti", 16, "the bad ending"],
  ["vision", 17, "the good ending"],
  ["enemy", 15, "the enemy"],
  ["year", 18, "one-year mission"],
  ["identity", 12, "identity"],
];
const derive = (a, i) => (i === 12 ? String(a[12] || "").split("\n")[0] : a[i]);

export let excI = 0;
export const answered = (a) => Object.keys(a).filter((k) => a[k]?.trim()).length;

export function startExc() {
  excI = S.exc.done ? 0 : Math.min(EXC.length - 1, answered(S.exc.answers));
  exc();
}

export function exc() {
  const q = EXC[excI],
    a = S.exc.answers[excI] || "";
  open(
    `<div class="row"><span class="lbl">${q[0] === "m" ? "morning dig" : "evening synthesis"} · ${excI + 1}/${EXC.length}</span><span class="sp"></span><button class="b-flat" data-x="excClose" style="min-height:36px">save & exit</button></div><div class="prog"><i style="width:${(excI / EXC.length) * 100}%"></i></div><h2 style="font-size:20px">${esc(q[1])}</h2><p class="lbl">write it yourself. no AI for this part. nobody else sees it.</p><textarea id="excA" style="min-height:150px">${esc(a)}</textarea><div class="row" style="margin-top:12px">${excI ? '<button class="b-flat" data-x="excPrev">back</button>' : ""}<span class="sp"></span><button class="b-blue" data-x="excNext">${excI === EXC.length - 1 ? "finish" : "next"}</button></div>`,
    "",
    true,
  );
}

export function excStore() {
  const t = $("#excA");
  if (t) S.exc.answers[excI] = t.value;
  save();
}

export const excLast = () => excI === EXC.length - 1;

export function excStep(n) {
  excStore();
  excI = Math.max(0, Math.min(EXC.length - 1, excI + n));
  exc();
}

/**
 * Finish a pass. The first one pays aura and fills any empty build field.
 * Every later one is snapshotted and offered field by field, so a redo is
 * never a no-op. Aura is paid once (invariant 4).
 */
export function excFinish() {
  excStore();
  const a = S.exc.answers;
  const first = !S.exc.done;
  S.exc.passes.push({ at: today(), answers: { ...a } });
  S.exc.done = today();
  if (first) {
    addXP(200, "excavation complete");
    award("exc");
    confetti(120);
    DERIVED.forEach(([k, i]) => {
      const v = derive(a, i);
      if (!v) return;
      if (k === "identity" || !S.setup[k]) S.setup[k] = v;
    });
    save();
    close();
    setTimeout(offerHabits, 900); // after the confetti: the dig's quests can become habits
    return;
  }
  const diffs = DERIVED.map(([k, i, lab]) => [k, lab, derive(a, i)]).filter(
    ([k, , v]) => v && v.trim() && v.trim() !== String(S.setup[k] || "").trim(),
  );
  save();
  if (!diffs.length) {
    close();
    toast("pass saved. same answers as before.");
    return;
  }
  reviewPass(diffs);
}

/** Dated diff between the build you are running on and what you just wrote. */
function reviewPass(diffs) {
  open(
    `<p class="lbl" style="font-weight:700">pass ${S.exc.passes.length} · ${esc(fmt(today()))}</p><h2>you answered differently this time</h2><p class="lbl">your old answers are kept either way. pick what the game should run on from here.</p>${diffs
      .map(
        ([k, lab, v], n) =>
          `<div class="diff" data-diff="${esc(k)}"><h4>${esc(lab)}</h4><p class="was"><b>now:</b> ${esc(S.setup[k] || "empty")}</p><p class="is"><b>new:</b> ${esc(v)}</p><div class="row" style="margin-top:8px"><button class="b-lime" data-x="excApply" data-k="${esc(k)}" data-n="${n}" style="min-height:38px">use the new one</button><button class="b-flat" data-x="excKeep" data-n="${n}" style="min-height:38px">keep what I have</button></div></div>`,
      )
      .join(
        "",
      )}<button class="b-flat" style="width:100%;margin-top:12px" data-x="excDone">done for now</button>`,
    "",
    true,
  );
  pending = Object.fromEntries(diffs.map(([k, , v], n) => [n, [k, v]]));
}
let pending = {};

export function applyDiff(n) {
  const p = pending[n];
  if (!p) return;
  S.setup[p[0]] = p[1];
  save();
  markDiff(n, "applied");
  toast("updated. the game runs on the new one now.");
}
export function keepDiff(n) {
  markDiff(n, "kept");
}
function markDiff(n, word) {
  const el = document.querySelectorAll("#sheet .diff")[n];
  if (el) el.outerHTML = `<div class="diff"><h4>${esc(word)}</h4></div>`;
  delete pending[n];
}

/* ---------- the dig, readable (Lore tab) ---------- */
let digPass = -1;
export function setDigPass(i) {
  digPass = i;
  rDig();
}

export function rDig() {
  const c = $("#digCard");
  const ps = S.exc.passes;
  if (!ps.length) {
    c.innerHTML = `<h3>the dig</h3><p class="lbl" style="margin:6px 0 0">finish the excavation and all 20 answers show up here, as plain readable text.</p>`;
    return;
  }
  const i = digPass < 0 || digPass >= ps.length ? ps.length - 1 : digPass;
  const p = ps[i];
  const section = (phase, head) =>
    `<h4 class="digh">${head}</h4>` +
    EXC.map(([ph, q], n) => [ph, q, n])
      .filter(([ph]) => ph === phase)
      .map(
        ([, q, n]) =>
          `<div class="dig"><b>${esc(q)}</b><p>${p.answers[n]?.trim() ? esc(p.answers[n]) : "<em>left blank</em>"}</p></div>`,
      )
      .join("");
  const tabs =
    ps.length > 1
      ? `<div class="row" style="gap:6px;margin:8px 0 0">${ps
          .map(
            (x, n) =>
              `<button class="chip ${n === i ? "on" : ""}" data-x="digPass" data-i="${n}" style="min-height:34px">pass ${n + 1} · ${esc(fmt(x.at))}</button>`,
          )
          .join("")}</div>`
      : "";
  c.innerHTML = `<div class="row"><h3>the dig</h3><span class="sp"></span><span class="lbl">${esc(fmt(p.at))}</span></div>${tabs}<div class="digbody">${section("m", "morning dig")}${section("e", "evening synthesis")}</div>`;
}
