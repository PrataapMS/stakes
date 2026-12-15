// Three taps to a starter set: areas, level, chronotype, a reveal with a toggle
// per habit, then the pet's name. Everything it makes can be edited afterwards.

import { $, esc } from "../util.js";
import { S, save } from "../state.js";
import { hday } from "../dates.js";
import { lvlOf } from "../rules.js";
import { petSVG } from "../svg.js";
import { open, close, confetti, sfx, toast } from "../juice.js";
import { AREAS, generate } from "./packs.js";
import { T } from "./tune.js";
import { D0, bossFor } from "./engine.js";

let ob = null;
const locked = () => !S.setup.done && !S.daily.on;

export function startOnboarding() {
  ob = { step: 0, areas: [], level: null, chrono: null, gen: null, off: new Set() };
  draw();
}

const LEVELS = [
  ["fresh", "fresh start", "never really stuck with habits. start small."],
  ["bouncing", "bouncing back", "I've done this before and fell off."],
  ["locked", "already locked in", "I just want it tracked and gamified."],
];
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
    h = `${dots}<h2>be honest, where are you at?</h2><div class="obgrid one">${LEVELS.map(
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
      tmp = Object.assign(D0(), { habits: g.habits.filter((_, i) => !ob.off.has(i)) });
    tmp.profile = { ...tmp.profile, ...g.profile };
    const b = bossFor(tmp, g.profile.since);
    h = `${dots}<h2>your starter build</h2><p class="lbl">switch off anything that isn't you. you can edit all of it later.</p><div class="obrev">${g.habits
      .map(
        (x, i) =>
          `<button class="obh ${ob.off.has(i) ? "" : "on"}" data-x="obToggle" data-i="${i}" aria-pressed="${!ob.off.has(i)}"><span aria-hidden="true">${esc(x.icon)}</span><span class="sp">${esc(x.name)}${x.kind === "quit" ? "<small>quit habit · private by default</small>" : ""}</span><span class="sw" aria-hidden="true"></span></button>`,
      )
      .join(
        "",
      )}</div><div class="obgoal"><b>30-day goal:</b> land ${b.max} check-ins this month.<br><b>first boss:</b> ${esc(b.name)}, ${b.max} HP. every check-in is a hit.</div><p class="lbl">a day passes at ${Math.round(g.profile.thr * 100)}% of its habits. ${g.hearts} hearts. day resets at ${g.profile.start}:00.</p><button class="b-lime" style="width:100%;margin-top:10px" data-x="obNext">looks right</button>`;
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
  if (x === "obLevel") {
    ob.level = b.dataset.l;
    ob.step = 3;
  }
  if (x === "obChrono") {
    ob.chrono = b.dataset.c;
    const since = hday(T.chrono[ob.chrono].start);
    ob.gen = generate({ areas: ob.areas, level: ob.level, chrono: ob.chrono }, since);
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
    if (ob.off.has(i)) ob.off.delete(i);
    else if (ob.off.size < ob.gen.habits.length - 1) ob.off.add(i);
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
    ...g.habits
      .filter((_, i) => !ob.off.has(i))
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
