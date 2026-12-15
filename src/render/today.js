// The Today tab: HUD, "so close" nudge, quests, side quest, reality checks,
// chest and the night vibe check.

import { $, esc, hash } from "../util.js";
import { SLOTS, SIDE, FACES } from "../data.js";
import { S, day } from "../state.js";
import { today, add, nowHM } from "../dates.js";
import { lvlOf, title, streak, counts, missing } from "../rules.js";
import { hday } from "../dates.js";
import { CHK, face } from "../svg.js";
import { claude_use } from "../caps.js";
import { echoHTML } from "../threads.js";

export function rHud() {
  const s = streak(S);
  $("#streakN").textContent = s;
  const t = S.daily.on ? hday(S.daily.profile.start) : today();
  $("#flame").classList.toggle("cold", !counts(S, t));
  const [a, b] =
    s >= 30
      ? ["#ff4fa3", "#c6ff3d"]
      : s >= 14
        ? ["#3ddc97", "#c6ff3d"]
        : s >= 7
          ? ["#4d7cff", "#9fd8ff"]
          : s >= 3
            ? ["#ff4fa3", "#ffd23f"]
            : ["#ff7a2f", "#ffd23f"];
  $("#fg1").setAttribute("stop-color", a);
  $("#fg2").setAttribute("stop-color", b);
  const L = lvlOf(S.xp);
  $("#lvlN").textContent = "Lv " + L.l;
  $("#lvlT").textContent = title(L.l) + ` · ${L.into}/${L.need}`;
  $("#xpFill").style.width = Math.max(4, (L.into / L.need) * 100) + "%";
  $("#frzN").textContent = S.freezes;
  $("#multChip").classList.toggle("hide", !S.mult[today()]);
  $("#snd").style.display = S.sound ? "" : "none";
}

export function rNear() {
  const d = day(),
    m = missing(d),
    c = $("#nearCard");
  if (d.perfect) {
    c.innerHTML = `<b>PERFECT DAY.</b> chest earned. it unlocks tomorrow, so come back for it.`;
    $("#dotToday").classList.add("hide");
    return;
  }
  c.innerHTML =
    m.length === 1
      ? `<b>SO close.</b> only ${esc(m[0])} left for a perfect day + a chest.`
      : `<b>perfect day loading…</b> left: ${esc(m.join(", "))}. perfect days drop a chest.`;
  $("#dotToday").classList.toggle("hide", !m.length);
}

export function rLevers() {
  const d = day();
  if (!d.levers.length) d.levers = [{ t: "", done: false }];
  $("#levers").innerHTML = d.levers
    .map(
      (x, i) =>
        `<div class="q ${x.done ? "done" : ""}"><button class="tick ${x.done ? "on" : ""}" data-x="lev" data-i="${i}" aria-label="done">${x.done ? CHK : ""}</button><input data-lv="${i}" value="${esc(x.t)}" placeholder="something the new you would just do"></div>`,
    )
    .join("");
  const lv = d.levers.filter((x) => x.t.trim());
  $("#qCount").textContent = `${lv.filter((x) => x.done).length}/${lv.length} · +30 each`;
  $("#addLever").classList.toggle("hide", d.levers.length >= 3);
}
export function rSide() {
  const d = day(),
    q = SIDE[hash(today()) % SIDE.length];
  $("#sideCard").innerHTML =
    `<div class="row"><span class="lbl">side quest of the day · +25 aura</span><span class="sp"></span>${d.side ? '<span class="chip" style="background:#c6ff3d;color:#141217">done</span>' : ""}</div><h3 style="font-size:17px;margin:8px 0 10px;text-wrap:balance">${esc(q)}</h3>${d.side ? "" : '<button class="b-sun" data-x="side">did it</button>'}`;
}
export const drafts = {};
export function rPings() {
  const d = day(),
    hm = nowHM(),
    n = Object.keys(d.pings).length;
  const c = $("#comboL");
  c.textContent = `combo ×${n}`;
  c.classList.toggle("hide", n < 2);
  $("#pings").innerHTML = SLOTS.map(([t, q]) => {
    const a = d.pings[t],
      due = hm >= t;
    return `<div class="ping ${a ? "ans" : due ? "due" : "lock"}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="t">${t}</span><div class="sp"><div style="font-weight:500">${esc(q)}</div>${a ? `<div class="a">${esc(a)}</div>${echoHTML(t)}` : due ? `<div class="row" style="margin-top:8px;flex-wrap:nowrap"><input data-pg="${t}" value="${esc(drafts[t] || "")}" placeholder="one honest line"><button class="b-pink" data-x="ping" data-t="${t}">log</button></div>` : '<div class="a">unlocks at ' + t + "</div>"}</div></div></div>`;
  }).join("");
}

export let pickDir = null,
  pickMood = 0,
  coachText = "";
export function setDir(d) {
  pickDir = d;
}
export function setMood(m) {
  pickMood = m;
}
export function clearPick() {
  pickDir = null;
  pickMood = 0;
}
export function setCoachText(t) {
  coachText = t;
}
export function rClose() {
  const d = day(),
    c = $("#closeCard");
  if (d.close) {
    const tl = day(add(today(), 1)).levers.filter((x) => x.t.trim());
    const lab = { Want: "main character", Drifting: "npc mode", Hate: "villain arc" }[d.close.dir];
    c.innerHTML = `<div class="row"><h3>day closed</h3><span class="sp"></span>${d.close.mood ? `<span style="width:34px;height:34px;display:inline-block">${face(d.close.mood - 1)}</span>` : ""}<span class="chip">${esc(lab)}</span></div><p style="margin:10px 0 0"><b>alive:</b> ${esc(d.close.alive || "—")}<br><b>dead:</b> ${esc(d.close.dead || "—")}</p><p style="margin:10px 0 0"><b>tomorrow's quests:</b> ${tl.length ? esc(tl.map((x) => x.t).join(" · ")) : "not set"}</p><div id="coachBox"></div>`;
    rCoach();
    return;
  }
  c.innerHTML = `<h3>night vibe check</h3><p class="lbl" style="margin:4px 0 10px">locks the day, feeds the streak, +40 aura</p><div class="lbl">how was today, honestly?</div><div class="moods">${FACES.map((f, i) => `<button data-x="mood" data-m="${i + 1}" aria-label="${f[1]}" class="${pickMood === i + 1 ? "on" : ""}">${face(i)}</button>`).join("")}</div><div class="lbl">today I was in my…</div><div class="dirs" style="margin:6px 0 10px">${[
    ["Want", "main character era"],
    ["Drifting", "npc mode"],
    ["Hate", "villain arc (bad ending)"],
  ]
    .map(
      ([k, t]) =>
        `<button data-d="${k}" data-x="dir" class="${pickDir === k ? "on" : ""}">${t}</button>`,
    )
    .join(
      "",
    )}</div><label class="lbl">most alive moment</label><input id="c_alive"><label class="lbl" style="display:block;margin-top:8px">most dead moment</label><input id="c_dead"><label class="lbl" style="display:block;margin-top:8px">tomorrow's 2–3 main quests, one per line</label><textarea id="c_next"></textarea><button class="b-lime" style="width:100%;margin-top:12px" data-x="closeDay">close the day</button>`;
}
export async function rCoach() {
  const box = $("#coachBox");
  if (!box) return;
  const sample = await claude_use("sample");
  if (!sample || !$("#coachBox")) {
    return;
  }
  $("#coachBox").innerHTML =
    `<button class="b-blue" style="margin-top:12px;width:100%" data-x="coach">ask the coach one hard question</button>${coachText ? `<div class="coach">${esc(coachText)}</div>` : ""}`;
}

export function rChest() {
  const c = $("#chestCard");
  if (!S.chest) {
    c.innerHTML = "";
    return;
  }
  const ready = today() >= S.chest.opens;
  c.innerHTML = `<section class="card chest tilt2"><svg class="${ready ? "wiggle" : ""}" viewBox="0 0 48 48"><rect x="6" y="18" width="36" height="24" rx="4" fill="#ff4fa3" stroke="#141217" stroke-width="2.5"/><path d="M6 22a10 10 0 0 1 10-10h16a10 10 0 0 1 10 10v2H6z" fill="#7b2cff" stroke="#141217" stroke-width="2.5"/><rect x="21" y="20" width="6" height="9" rx="2" fill="#ffd23f" stroke="#141217" stroke-width="2"/></svg><div class="sp"><b class="u" style="font-size:15px">${ready ? "your chest is ready" : "chest locked till tomorrow"}</b><div style="font-size:14px">${ready ? "stickers, freezes, 2× aura… or a legendary." : "earned by a perfect day. come back tomorrow."}</div></div>${ready ? '<button class="b-pink" data-x="chest">open</button>' : ""}</section>`;
}
