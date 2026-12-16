// Add, edit and archive habits. Archiving keeps every past check-in; the habit
// simply stops being scheduled from the current habit day on. A new habit starts with a row of
// ideas from the library: one tap fills the whole form, and says why it's worth doing.

import { $, esc, uid } from "../util.js";
import { S, save } from "../state.js";
import { diff } from "../dates.js";
import { open, close, toast } from "../juice.js";
import { AREAS, AREA_OF, BY_KEY, ideas } from "./packs.js";
import { T } from "./tune.js";
import { SOFT_CAP } from "./copy.js";
import { hk } from "./clock.js";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const active = () => S.daily.habits.filter((h) => !h.archived);
/** The library key of the idea the open editor was filled from, if any. */
let picked = null;
const label = (e, wake) =>
  e.name.replace("{v}", e.v ? e.v.toLocaleString() : "").replace("{wake}", wake);

export function editHabit(id) {
  const D = S.daily,
    h = id ? D.habits.find((x) => x.id === id) : null;
  const v = h || {
    name: "",
    icon: "✨",
    area: D.profile.areas[0] || "mind",
    kind: "build",
    sched: { t: "daily" },
    target: null,
    diff: 1,
    priv: false,
  };
  const cap =
    !h &&
    D.profile.since &&
    diff(D.profile.since, hk()) < T.softCap &&
    active().length >= D.profile.starter
      ? `<p class="warn hecap">${esc(SOFT_CAP)}</p>`
      : "";
  const days = v.sched.t === "days" ? v.sched.days : [1, 2, 3, 4, 5];
  const sel = (a, b) => (a === b ? " selected" : "");
  picked = null;
  const wake = D.profile.wake || "07:00",
    idea = h
      ? ""
      : ideas(D)
          .map(
            (e) =>
              `<button class="chip" data-x="heIdea" data-k="${e.key}"><span aria-hidden="true">${esc(e.icon)}</span>${esc(label(e, wake))}</button>`,
          )
          .join("");
  const t = v.sched.t;
  open(
    `<h2>${h ? "edit habit" : "new habit"}</h2>${cap}${idea ? `<p class="lbl hewhy" id="he_why" aria-live="polite">ideas for you · tap one to fill it in</p><div class="heideas">${idea}</div>` : ""}<div class="row" style="flex-wrap:nowrap;margin-top:10px"><input id="he_icon" value="${esc(v.icon)}" aria-label="icon (an emoji)" style="width:64px;flex:none;text-align:center;font-size:22px"><input id="he_name" value="${esc(v.name)}" maxlength="60" placeholder="read 10 pages" aria-label="habit name"></div>
<div class="hegrid"><select id="he_kind" aria-label="type"><option value="build"${sel(v.kind, "build")}>build (do it)</option><option value="quit"${sel(v.kind, "quit")}>quit (stay clean)</option></select>
<select id="he_area" aria-label="area">${AREAS.map(([k, nm]) => `<option value="${k}"${sel(v.area, k)}>${esc(nm)}</option>`).join("")}</select>
<select id="he_sched" aria-label="when"><option value="daily"${sel(t, "daily")}>every day</option><option value="days"${sel(t, "days")}>on these days</option><option value="week"${sel(t, "week")}>N times a week</option></select>
<select id="he_diff" aria-label="difficulty">${[1, 2, 3].map((n) => `<option value="${n}"${sel(v.diff, n)}>${["easy", "medium", "hard"][n - 1]} · +${T.xp.build * n}</option>`).join("")}</select></div>
<div class="hedays${t === "days" ? "" : " hide"}" id="he_days" role="group" aria-label="days">${DAYS.map((d, i) => `<label><input type="checkbox" data-day="${i}"${days.includes(i) ? " checked" : ""}><span>${d}</span></label>`).join("")}</div>
<div class="herow"><label class="lbl${t === "week" ? "" : " hide"}" id="he_nw">times a week<input id="he_n" type="number" min="1" max="6" value="${t === "week" ? v.sched.n : 3}"></label>
<label class="lbl">target (optional)<input id="he_tv" type="number" min="0" inputmode="decimal" value="${v.target?.v ?? ""}" placeholder="10"></label>
<label class="lbl">unit<input id="he_tu" value="${esc(v.target?.u || "")}" maxlength="12" placeholder="pages"></label></div>
<label class="hepriv"><input type="checkbox" id="he_priv"${v.priv ? " checked" : ""}> private: icon only in shares and exports</label>
<div class="row" style="flex-wrap:nowrap;gap:8px;margin-top:12px"><button class="b-flat" style="flex:1" data-x="close">cancel</button><button class="b-lime" style="flex:2" data-x="hSave" data-id="${esc(id || "")}">${h ? "save" : "add habit"}</button></div>${h ? `<button class="b-flat" style="width:100%;margin-top:8px" data-x="hArchive" data-id="${esc(id)}">archive (keeps its history)</button>` : ""}`,
  );
  $("#he_sched").addEventListener("change", showSched);
}

/** Show the days picker or the times-a-week box only for the schedule that uses it. */
function showSched() {
  const t = $("#he_sched").value;
  $("#he_days").classList.toggle("hide", t !== "days");
  $("#he_nw").classList.toggle("hide", t !== "week");
}

/** Fill the open editor from a library idea. */
export function useIdea(key) {
  const e = BY_KEY[key];
  if (!e || !$("#he_name")) return;
  picked = key;
  const set = (sel, val) => ($(sel).value = String(val));
  set("#he_icon", e.icon);
  set("#he_name", label(e, S.daily.profile.wake || "07:00"));
  set("#he_kind", e.kind);
  set("#he_area", AREA_OF[key]);
  set("#he_sched", e.sched.t);
  if (e.sched.t === "week") set("#he_n", e.sched.n);
  set("#he_diff", e.diff);
  set("#he_tv", e.v || "");
  set("#he_tu", e.unit || "");
  $("#he_priv").checked = e.kind === "quit";
  showSched();
  const w = $("#he_why");
  if (e.why) w.textContent = "why: " + e.why;
  document
    .querySelectorAll("[data-x=heIdea]")
    .forEach((c) => c.classList.toggle("on", c.dataset.k === key));
}

export function saveHabit(id) {
  const D = S.daily,
    name = $("#he_name").value.trim().slice(0, 60);
  if (!name) {
    toast("name it first", true);
    return false;
  }
  const t = $("#he_sched").value;
  const days = [...document.querySelectorAll("[data-day]")]
    .filter((c) => c.checked)
    .map((c) => +c.dataset.day);
  if (t === "days" && !days.length) {
    toast("pick at least one day", true);
    return false;
  }
  const n = Math.min(6, Math.max(1, Math.round(+$("#he_n").value || 3)));
  const tv = +$("#he_tv").value;
  const v = {
    name,
    icon: Array.from($("#he_icon").value.trim() || "•")
      .slice(0, 2)
      .join(""),
    kind: $("#he_kind").value === "quit" ? "quit" : "build",
    area: $("#he_area").value,
    sched: t === "days" ? { t, days } : t === "week" ? { t, n } : { t: "daily" },
    diff: Math.min(3, Math.max(1, +$("#he_diff").value || 1)),
    target: tv > 0 ? { v: tv, u: $("#he_tu").value.trim().slice(0, 12) } : null,
    priv: $("#he_priv").checked,
  };
  const h = id && D.habits.find((x) => x.id === id);
  if (h) Object.assign(h, v);
  else
    D.habits.push({
      id: "h-" + uid(),
      ...(picked ? { key: picked } : {}),
      ...v,
      src: null,
      order: Math.max(-1, ...D.habits.map((x) => x.order)) + 1,
      created: hk(),
      archived: null,
    });
  save();
  close();
  toast(h ? "saved" : "habit added. day 1 starts now.");
  return true;
}

export function archiveHabit(id) {
  const h = S.daily.habits.find((x) => x.id === id);
  if (!h) return;
  h.archived = hk();
  save();
  close();
  toast("archived. its history stays in the grid.");
}

export function restoreHabit(id) {
  const h = S.daily.habits.find((x) => x.id === id);
  if (!h) return;
  h.archived = null;
  if (h.created > hk()) h.created = hk();
  save();
  toast("back on the list.");
}
