// Add, edit and archive habits. Archiving keeps every past check-in; the habit
// simply stops being scheduled from the current habit day on.

import { $, esc, uid } from "../util.js";
import { S, save } from "../state.js";
import { diff } from "../dates.js";
import { open, close, toast } from "../juice.js";
import { AREAS } from "./packs.js";
import { T } from "./tune.js";
import { SOFT_CAP } from "./copy.js";
import { hk } from "./clock.js";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const active = () => S.daily.habits.filter((h) => !h.archived);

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
      ? `<p class="warn">${esc(SOFT_CAP)}</p>`
      : "";
  const days = v.sched.t === "days" ? v.sched.days : [1, 2, 3, 4, 5];
  const sel = (a, b) => (a === b ? " selected" : "");
  open(
    `<h2>${h ? "edit habit" : "new habit"}</h2>${cap}<div class="row" style="flex-wrap:nowrap;margin-top:10px"><input id="he_icon" value="${esc(v.icon)}" aria-label="icon (an emoji)" style="width:64px;flex:none;text-align:center;font-size:22px"><input id="he_name" value="${esc(v.name)}" maxlength="60" placeholder="read 10 pages"></div>
<div class="hegrid"><label class="lbl">type<select id="he_kind"><option value="build"${sel(v.kind, "build")}>build (do it)</option><option value="quit"${sel(v.kind, "quit")}>quit (stay clean)</option></select></label>
<label class="lbl">area<select id="he_area">${AREAS.map(([k, nm]) => `<option value="${k}"${sel(v.area, k)}>${esc(nm)}</option>`).join("")}</select></label>
<label class="lbl">when<select id="he_sched"><option value="daily"${sel(v.sched.t, "daily")}>every day</option><option value="days"${sel(v.sched.t, "days")}>on these days</option><option value="week"${sel(v.sched.t, "week")}>N times a week</option></select></label>
<label class="lbl">difficulty<select id="he_diff">${[1, 2, 3].map((n) => `<option value="${n}"${sel(v.diff, n)}>${["easy", "medium", "hard"][n - 1]} · +${T.xp.build * n}</option>`).join("")}</select></label></div>
<div class="lbl" style="margin-top:10px">days (for "on these days")</div><div class="hedays">${DAYS.map((d, i) => `<label><input type="checkbox" data-day="${i}"${days.includes(i) ? " checked" : ""}><span>${d}</span></label>`).join("")}</div>
<div class="hegrid"><label class="lbl">times a week<input id="he_n" type="number" min="1" max="6" value="${v.sched.t === "week" ? v.sched.n : 3}"></label>
<label class="lbl">target (optional)<input id="he_tv" type="number" min="0" inputmode="decimal" value="${v.target?.v ?? ""}" placeholder="10"></label>
<label class="lbl">unit<input id="he_tu" value="${esc(v.target?.u || "")}" maxlength="12" placeholder="pages"></label></div>
<label class="hepriv"><input type="checkbox" id="he_priv"${v.priv ? " checked" : ""}> private: icon only on Wrapped, the grid and exports</label>
<button class="b-lime" style="width:100%;margin-top:14px" data-x="hSave" data-id="${esc(id || "")}">${h ? "save" : "add habit"}</button>${h ? `<button class="b-flat" style="width:100%;margin-top:8px" data-x="hArchive" data-id="${esc(id)}">archive (keeps its history)</button>` : ""}<button class="b-flat" style="width:100%;margin-top:8px" data-x="close">cancel</button>`,
  );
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
