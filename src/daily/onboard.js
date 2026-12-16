// Three taps to a starter set: areas, level (with an optional life stage on the same screen),
// chronotype, a reveal to pick and choose from, then the pet's name. All of it is editable later.

import { $, esc } from "../util.js";
import { S, save } from "../state.js";
import { hday } from "../dates.js";
import { lvlOf } from "../rules.js";
import { petSVG } from "../svg.js";
import { open, close, confetti, sfx, toast } from "../juice.js";
import { AREAS, STAGES, generate } from "./packs.js";
import { T } from "./tune.js";
import { D0, bossFor } from "./engine.js";

let ob = null;
const locked = () => !S.setup.done && !S.daily.on;

export function startOnboarding() {
  ob = {
    step: 0,
    areas: [],
    stage: "",
    level: null,
    chrono: null,
    gen: null,
    on: new Set(),
  };
  draw();
}

const LEVELS = [
  ["fresh", "fresh start", "never really stuck with habits. start small."],
  ["bouncing", "bouncing back", "I've done this before and fell off."],
  ["locked", "already locked in", "I just want it tracked and gamified."],
];
/** The most habits the reveal lets you start with: more than this and day one is a chore. */
const MAXPICK = 8;
const CHRONOS = [
  ["early", "early", "up before 6"],
  ["normal", "normal", "up between 6 and 8"],
  ["owl", "night owl", "up after 8"],
];

function draw() {
  const dots = `<div class="obdots">${[0, 1, 2, 3, 4]
    .map((i) => `<i class="${i <= ob.step ? "on" : ""}"></i>`)
    .join("")}</div>`;
  let h = "";
  if (ob.step === 0)
    h = `<div style="width:130px;margin:0 auto">${petSVG("good", 1)}</div><h2 style="text-align:center">let's build your character</h2><p style="text-align:center">three questions, under a minute. you get a starter set of habits, a monthly boss and a pet that lives on your progress.</p><button class="b-lime" style="width:100%" data-x="obStart">let's go</button>${!S.setup.done ? '<button class="b-flat" style="width:100%;margin-top:10px" data-x="obReset">I came for the full reset instead</button>' : '<button class="b-flat" style="width:100%;margin-top:10px" data-x="close">not now</button>'}`;
  if (ob.step === 1)
    h = `${dots}<h2>what are you leveling up?</h2><p class="lbl">pick up to 2.</p><div class="obgrid">${AREAS.map(
      ([k, nm, ic]) =>
        `<button class="obopt ${ob.areas.includes(k) ? "on" : ""}" data-x="obArea" data-a="${k}" aria-pressed="${ob.areas.includes(k)}"><span aria-hidden="true">${ic}</span> ${esc(nm)}</button>`,
    ).join(
      "",
    )}</div><button class="b-lime" style="width:100%;margin-top:14px" data-x="obNext" ${ob.areas.length ? "" : "disabled"}>next</button>`;
  if (ob.step === 2)
    h = `${dots}<p class="lbl">most days you're… (optional, shapes your picks)</p><div class="obstage">${STAGES.map(
      ([k, nm]) =>
        `<button class="chip ${ob.stage === k ? "on" : ""}" data-x="obStage" data-s="${k}" aria-pressed="${ob.stage === k}">${nm}</button>`,
    ).join("")}</div><h2>be honest, where are you at?</h2><div class="obgrid one">${LEVELS.map(
      ([k, nm, d]) =>
        `<button class="obopt" data-x="obLevel" data-l="${k}"><b>${nm}</b><small>${d}</small></button>`,
    ).join("")}</div>`;
  if (ob.step === 3)
    h = `${dots}<h2>when does your day start?</h2><div class="obgrid one">${CHRONOS.map(
      ([k, nm, d]) =>
        `<button class="obopt" data-x="obChrono" data-c="${k}"><b>${nm}</b><small>${d}</small></button>`,
    ).join("")}</div>`;
  if (ob.step === 4) {
    const g = ob.gen,
      all = [...g.habits, ...g.extras],
      tmp = Object.assign(D0(), { habits: all.filter((_, i) => ob.on.has(i)) });
    tmp.profile = { ...tmp.profile, ...g.profile };
    const b = bossFor(tmp, g.profile.since);
    h = `${dots}<h2>your starter build</h2><p class="lbl">${g.habits.length} picked for you, ${g.extras.length} more ideas. tap to swap. all editable later.</p><div class="obrev two">${all
      .map(
        (x, i) =>
          `<button class="obt ${ob.on.has(i) ? "on" : ""}" data-x="obToggle" data-i="${i}" aria-pressed="${ob.on.has(i)}"><span aria-hidden="true">${esc(x.icon)}</span><span>${esc(x.name)}${x.kind === "quit" ? "<small>quit · private</small>" : ""}</span></button>`,
      )
      .join(
        "",
      )}</div><p class="obgoal"><b>boss:</b> ${esc(b.name)}, ${b.max} HP · a day passes at ${Math.round(g.profile.thr * 100)}% · ${g.hearts} ♥</p><button class="b-lime" style="width:100%" data-x="obNext">start with ${ob.on.size}</button>`;
  }
  if (ob.step === 5)
    h = `${dots}<div style="width:120px;margin:0 auto">${petSVG("thriving", lvlOf(S.xp).l)}</div><h2 style="text-align:center">name your pet</h2><p class="lbl" style="text-align:center">it lives on your progress. optional.</p><input id="ob_name" value="${esc(S.pet.name)}" maxlength="20"><button class="b-lime" style="width:100%;margin-top:12px" data-x="obDone">start day 1</button>`;
  if (ob.step === "build")
    h = `<div style="width:130px;margin:0 auto" class="building">${petSVG("thriving", 1)}</div><h2 style="text-align:center">building your character…</h2>`;
  open(h, "ob", locked());
}

/** Handle one onboarding action. Returns true if `x` was an onboarding action. */
export function obAct(x, b) {
  if (!x.startsWith("ob")) return false;
  if (x === "obReset") {
    ob = null;
    return "reset";
  }
  if (!ob) return true;
  sfx.pop();
  if (x === "obStart") ob.step = 1;
  if (x === "obArea") {
    const a = b.dataset.a,
      i = ob.areas.indexOf(a);
    if (i >= 0) ob.areas.splice(i, 1);
    else if (ob.areas.length < 2) ob.areas.push(a);
    else toast("two max. focus is the cheat code.", true);
  }
  if (x === "obNext") ob.step = ob.step === 4 ? 5 : ob.step + 1;
  if (x === "obStage") ob.stage = ob.stage === b.dataset.s ? "" : b.dataset.s;
  if (x === "obLevel") {
    ob.level = b.dataset.l;
    ob.step = 3;
  }
  if (x === "obChrono") {
    ob.chrono = b.dataset.c;
    const since = hday(T.chrono[ob.chrono].start);
    ob.gen = generate(
      { areas: ob.areas, level: ob.level, chrono: ob.chrono, stage: ob.stage },
      since,
    );
    ob.on = new Set(ob.gen.habits.map((_, i) => i));
    ob.step = "build";
    draw();
    const wait = matchMedia("(prefers-reduced-motion:reduce)").matches ? 300 : 2000;
    setTimeout(() => {
      if (!ob) return;
      ob.step = 4;
      draw();
    }, wait);
    return true;
  }
  if (x === "obToggle") {
    const i = +b.dataset.i;
    if (!ob.on.has(i)) {
      if (ob.on.size < MAXPICK) ob.on.add(i);
      else toast(`${MAXPICK} is plenty for day one. add more later.`, true);
    } else if (ob.on.size > 1) ob.on.delete(i);
    else toast("keep at least one", true);
  }
  if (x === "obDone") {
    finish(($("#ob_name").value || "").trim());
    return true;
  }
  draw();
  return true;
}

function finish(name) {
  const g = ob.gen,
    D = S.daily;
  D.on = true;
  Object.assign(D.profile, g.profile);
  // Started on a different day than the questions were asked? Re-date to now.
  const since = hday(g.profile.start);
  D.profile.since = since;
  D.habits = [
    ...D.habits,
    ...[...g.habits, ...g.extras]
      .filter((_, i) => ob.on.has(i))
      .filter((h) => !D.habits.some((o) => o.id === h.id))
      .map((h, i) => ({ ...h, created: since, order: D.habits.length + i })),
  ];
  D.hearts = D.maxHearts = g.hearts;
  D.lvPaid = Math.max(D.lvPaid, lvlOf(S.xp).l);
  bossFor(D, since);
  if (name) S.pet.name = name.slice(0, 20);
  ob = null;
  save();
  close();
  confetti(60);
  sfx.up();
  return true;
}
