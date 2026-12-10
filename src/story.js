// The weekly Wrapped: six auto-advancing slides built from the last 7 days.

import { $, esc } from "./util.js";
import { S } from "./state.js";
import { today, add } from "./dates.js";
import { lvlOf, title, streak } from "./rules.js";
import { petSVG } from "./svg.js";
import { sfx } from "./juice.js";

export let stI = 0,
  stT = null,
  stSlides = [];
export function wrapped() {
  const ks = [...Array(7)].map((_, i) => add(today(), -6 + i));
  const ds = ks.map((k) => S.days[k]).filter(Boolean);
  const lev = ds.reduce((a, d) => a + d.levers.filter((x) => x.done && x.t.trim()).length, 0),
    pings = ds.reduce((a, d) => a + Object.keys(d.pings).length, 0),
    cl = ds.filter((d) => d.close),
    want = cl.filter((d) => d.close.dir === "Want").length,
    perf = ds.filter((d) => d.perfect).length;
  const alive = cl.map((d) => d.close.alive).filter(Boolean);
  const best = alive.length ? alive[alive.length - 1] : "";
  const moods = cl.map((d) => d.close.mood).filter(Boolean);
  const avg = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : 0;
  const b = S.setup.boss,
    hits = b.steps.filter((x) => x.done).length;
  stSlides = [
    [
      "#7b2cff",
      `<p>this is your week.</p><h2>${esc(S.pet.name)} kept notes.</h2><div style="width:160px">${petSVG(cl.length >= 4 ? "thriving" : cl.length >= 1 ? "good" : "sad", lvlOf(S.xp).l)}</div>`,
    ],
    [
      "#ff4fa3",
      `<p>main quests cleared</p><div class="k" style="color:#c6ff3d">${lev}</div><p>${lev >= 10 ? "that's actual momentum." : lev >= 4 ? "solid. now make it boring and repeatable." : "small number. honest number. next week is a new run."}</p>`,
    ],
    [
      "#4d7cff",
      `<p>days you chose the good ending</p><div class="k" style="color:#ffd23f">${want}<span style="font-size:.4em">/7</span></div><p>${cl.length ? `you closed ${cl.length} day${cl.length > 1 ? "s" : ""} and had ${perf} perfect one${perf === 1 ? "" : "s"}.` : "you didn't close any days. that's the whole game, honestly."}</p>`,
    ],
    [
      "#ff7a2f",
      `<p>your most alive moment</p><h2>${best ? "“" + esc(best) + "”" : "not logged yet. go find one."}</h2><p>${avg ? `average vibe: ${avg.toFixed(1)}/5` : ""}</p>`,
    ],
    [
      "#141217",
      `<p>the boss</p><h2>${b.name ? esc(b.name) : "no boss yet"}</h2><div class="k" style="color:#ff4fa3">${hits}<span style="font-size:.4em">/${b.steps.length || 0} hits</span></div><p>${pings} reality checks answered. streak: ${streak(S)}.</p>`,
    ],
    [
      "#3ddc97",
      `<p style="color:#141217">your aura card</p><h2 style="color:#141217">lv ${lvlOf(S.xp).l} · ${esc(title(lvlOf(S.xp).l))}</h2><p style="color:#141217">${S.xp} aura · best streak ${Math.max(S.best, streak(S))} · ${Object.keys(S.stickers).length}/12 stickers</p><button class="b-sun" data-x="shareCard" style="align-self:flex-start">copy my aura card</button>`,
    ],
  ];
  stI = 0;
  $("#story").classList.remove("hide");
  slide();
}
export function slide() {
  clearTimeout(stT);
  const [bg, html] = stSlides[stI];
  const st = $("#story");
  st.style.background = bg;
  st.innerHTML = `<div class="bars">${stSlides.map((_, i) => `<i class="${i < stI ? "done" : i === stI ? "cur" : ""}"><b></b></i>`).join("")}</div><button class="x" data-x="storyX">close</button><div class="sc">${html}</div>`;
  sfx.pop();
  if (stI < stSlides.length - 1)
    stT = setTimeout(() => {
      stI++;
      slide();
    }, 5000);
}
$("#story").addEventListener("click", (e) => {
  if (e.target.closest("[data-x]")) return;
  const left = e.clientX < innerWidth / 3;
  stI = Math.max(0, Math.min(stSlides.length - 1, stI + (left ? -1 : 1)));
  slide();
});

/* ---------- render ---------- */

export function closeStory() {
  clearTimeout(stT);
  $("#story").classList.add("hide");
}
