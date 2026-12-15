// One-off tasks for a day: a list with a ring, inline add, and carry-over of
// yesterday's unfinished ones. Aura is paid once per task (`x`), capped per day.

import { $, esc, uid } from "../util.js";
import { S, save } from "../state.js";
import { add } from "../dates.js";
import { addXP, toast, sfx } from "../juice.js";
import { T } from "./tune.js";
import { ring } from "./today.js";
import { hk } from "./clock.js";

export const tasksOf = (k) => S.daily.tasks[k] || [];

export function addTask(k, t) {
  t = t.trim().slice(0, 120);
  if (!t) return false;
  (S.daily.tasks[k] = S.daily.tasks[k] || []).push({ id: uid(), t, done: false });
  save();
  return true;
}

export function tickTask(k, id) {
  const ts = tasksOf(k),
    x = ts.find((y) => y.id === id);
  if (!x) return;
  x.done = !x.done;
  if (x.done && !x.x && k === hk()) {
    const paid = ts.filter((y) => y.x).length * T.xp.task;
    x.x = 1;
    if (paid < T.xp.taskCap) addXP(T.xp.task, "task done");
    else sfx.pop();
    S.daily.taskN = (S.daily.taskN || 0) + 1;
  } else sfx.pop();
  save();
}

export function delTask(k, id) {
  S.daily.tasks[k] = tasksOf(k).filter((y) => y.id !== id);
  save();
}

/** Move a task one place up (-1) or down (+1). */
export function moveTask(k, id, dir) {
  const ts = tasksOf(k),
    i = ts.findIndex((y) => y.id === id),
    j = i + dir;
  if (i < 0 || j < 0 || j >= ts.length) return;
  [ts[i], ts[j]] = [ts[j], ts[i]];
  save();
}

/** Unfinished tasks from the day before k that were not carried yet. */
export const leftover = (k) => tasksOf(add(k, -1)).filter((y) => !y.done && !y.carried);

export function carry(k) {
  const y = add(k, -1),
    left = leftover(k);
  for (const x of left) {
    x.carried = k;
    (S.daily.tasks[k] = S.daily.tasks[k] || []).push({ id: uid(), t: x.t, done: false, from: y });
  }
  save();
  toast(`${left.length} carried over`);
}

/** The task list for day k. `edit` adds reorder buttons (the planner's day board). */
export function tasksHTML(k, edit = false) {
  const ts = tasksOf(k);
  return ts
    .map(
      (x, i) =>
        `<div class="trow ${x.done ? "done" : ""}"><button class="tick ${x.done ? "on" : ""}" data-x="tTick" data-k="${k}" data-id="${esc(x.id)}" aria-label="${x.done ? "undo" : "done"}: ${esc(x.t)}">${x.done ? "✓" : ""}</button><span class="sp">${esc(x.t)}${x.from ? ' <small class="lbl">· carried</small>' : ""}</span>${edit ? `<button class="tmini" data-x="tMove" data-d="-1" data-k="${k}" data-id="${esc(x.id)}" aria-label="move up" ${i ? "" : "disabled"}>↑</button><button class="tmini" data-x="tMove" data-d="1" data-k="${k}" data-id="${esc(x.id)}" aria-label="move down" ${i < ts.length - 1 ? "" : "disabled"}>↓</button>` : ""}<button class="tmini" data-x="tDel" data-k="${k}" data-id="${esc(x.id)}" aria-label="delete ${esc(x.t)}">×</button></div>`,
    )
    .join("");
}

export function rTasks() {
  const D = S.daily,
    c = $("#taskCard");
  c.classList.toggle("hide", !D.on);
  if (!D.on) return;
  const k = hk(),
    ts = tasksOf(k),
    dn = ts.filter((x) => x.done).length,
    left = leftover(k);
  c.innerHTML = `<div class="row"><h3>tasks</h3><span class="sp"></span><span class="lbl">${dn}/${ts.length} · +${T.xp.task} each</span>${ring(ts.length ? dn / ts.length : 0)}</div>${left.length ? `<button class="b-flat" style="margin-top:8px;width:100%" data-x="tCarry">carry over ${left.length} unfinished from yesterday</button>` : ""}<div id="tlist">${tasksHTML(k)}</div><div class="row" style="flex-wrap:nowrap;margin-top:10px"><input id="tIn" placeholder="one-off thing for today" maxlength="120" enterkeyhint="done"><button class="b-lime" data-x="tAdd" data-k="${k}">add</button></div>`;
}
