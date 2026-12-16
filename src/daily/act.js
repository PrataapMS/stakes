// Daily-habit actions. events.js hands every data-x click to dailyAct() first;
// it returns true when it handled the action.
//
// Invariant 4: aura, coins and boss damage are paid once per habit per day (the
// `x` flag on a check-in, D.perf for the perfect day). Un-ticking never refunds
// and re-ticking never pays again. Only the current habit day pays at all.

import { $, esc } from "../util.js";
import { S, save } from "../state.js";
import { mk } from "../dates.js";
import { lvlOf, streak } from "../rules.js";
import { open, close, addXP, award, confetti, critPop, toast, sfx, buzz, seq } from "../juice.js";
import { render } from "../render/index.js";
import { rPet, setLine } from "../pet.js";
import { onboard } from "../flows.js";
import { settle, dayStats, perfectOf, earn, bossHp, buy } from "./engine.js";
import { T } from "./tune.js";
import { SLIP, BOSS_HIT } from "./copy.js";
import { habitXP } from "./today.js";
import { startOnboarding, obAct } from "./onboard.js";
import { hk } from "./clock.js";
import { editHabit, saveHabit, archiveHabit, restoreHabit, useIdea } from "./editor.js";
import { addTask, tickTask, delTask, moveTask, carry } from "./tasks.js";
import { setMonth, selDay, gridMonth } from "./grid.js";
import { monthCSV } from "./csv.js";
import { spawnBoss } from "./boss.js";
import { claim } from "./bounty.js";
import { earned } from "./badges.js";
import { urgeStart, urgeSwap, urgeDone, urgeQuit } from "./urge.js";
import { SHOP, BOSSES } from "./tune.js";
import { add } from "../dates.js";
import { icsFor } from "./remind.js";
import { offerAct } from "./offer.js";
import { mcAct } from "./mcheck.js";
import { reviewAct } from "./reviewCard.js";
import { wrapAct } from "./wrappedCard.js";
import { saveFile } from "../backup.js";

const find = (id) => S.daily.habits.find((h) => h.id === id);

/** Settle every finished habit day, spawn this month's boss, and say what happened. */
export function wakeDaily() {
  const D = S.daily;
  if (!D.on) return [];
  const ev = settle(S, hk());
  spawnBoss();
  for (const id of earned(S, hk())) award(id);
  if (!ev.length) return ev;
  save();
  const frz = ev.filter((e) => e.k === "freeze"),
    gh = ev.find((e) => e.k === "ghost"),
    cb = ev.find((e) => e.k === "comeback"),
    cbd = ev.find((e) => e.k === "comebackDone");
  const said = [];
  if (frz.length)
    said.push(
      `❄ ${frz.length === 1 ? "a freeze" : frz.length + " freezes"} kept your streak alive while you were away.`,
    );
  if (gh) said.push(`👻 you beat your ghost last week. +${T.coin.ghost} coins.`);
  if (cbd) said.push("♥ comeback complete. hearts refilled to 3.");
  if (cb)
    open(
      `<h2>comeback mode</h2><p>hearts hit zero. no lecture: coins are halved and the boss heals a little each day until you string <b>${T.comeback.days} passed days</b> together. then your hearts come back. aura is never taken away.</p><button class="b-lime" style="width:100%" data-x="close">day 1 arc. let's go</button>`,
    );
  said.forEach((t, i) => setTimeout(() => toast(t), 400 + i * 1200));
  return ev;
}

/** Mark a habit done for day k and pay for it if it is today's first time. */
function markDone(h, k, el) {
  const D = S.daily,
    cur = hk();
  const c = (D.checks[k] = D.checks[k] || {});
  const e = (c[h.id] = { ...(c[h.id] || {}), s: "done", at: Date.now() });
  if (k < cur) e.late = true;
  if (k !== cur || e.x) return;
  e.x = 1;
  const xp = habitXP(h);
  const coin = earn(D, k, T.coin.habit, "checkin");
  const m = mk(k),
    b = spawnBoss();
  // State changes happen now; only the feedback is queued (seq), so nothing is lost on close.
  addXP(xp, (h.kind === "quit" ? "clean day" : "habit done") + (coin ? ` · +${coin} coin` : ""));
  const beats = [() => {}];
  if (!b.dead)
    beats.push(() => {
      const r = el?.getBoundingClientRect();
      if (r) critPop("-1 HP", r.left + r.width / 2, r.top);
      sfx.hit();
      if (Math.random() < 0.2) toast(BOSS_HIT(b.name, 1));
    });
  if (!D.checks0) D.checks0 = k;
  award("h1");
  const st = dayStats(D, k);
  if (perfectOf(st) && !D.perf[k]) {
    D.perf[k] = 1;
    const pc = earn(D, k, T.coin.perfect, "perfect_day");
    addXP(T.xp.perfect, "PERFECT HABIT DAY", 700 * beats.length);
    beats.push(() => {
      if (pc) toast(`+${pc} coins`);
      confetti(90);
      sfx.up();
      buzz([30, 40, 30, 40, 60]);
      setLine("main character behaviour. no notes.");
      rPet();
    });
    if (!b.dead)
      beats.push(() => {
        $("#hbossCard")?.classList.add("shake");
        setTimeout(() => $("#hbossCard")?.classList.remove("shake"), 500);
        toast(`CRIT! ${b.name} took ${T.boss.crit} bonus damage`, true);
      });
  }
  if (!b.dead && bossHp(D, m) === 0) {
    b.dead = k;
    beats.push(() => bossDown(b, k));
  }
  seq(beats);
}

function bossDown(b, k) {
  const D = S.daily;
  const n = Object.values(D.bosses).filter((x) => x.dead).length;
  const coin = earn(D, k, T.boss.chest, "boss");
  confetti(200);
  sfx.chest();
  open(
    `<p class="lbl" style="text-align:center;font-weight:700">MONTHLY BOSS DEFEATED</p><h2 style="text-align:center">${esc(b.name)}</h2><p style="text-align:center">boss #${n} down. +${coin} coins dropped from the chest.</p><button class="b-lime" style="width:100%" data-x="close">gg</button>`,
  );
}

function setStatus(h, k, s) {
  const D = S.daily;
  const c = (D.checks[k] = D.checks[k] || {});
  if (s === "clear") {
    if (c[h.id]) c[h.id] = { ...c[h.id], s: null };
  } else c[h.id] = { ...(c[h.id] || {}), s, at: Date.now() };
  if (s === "slip") {
    toast(SLIP);
    setLine("logged. honesty is aura too.");
  }
  if (s === "skip") toast("skipped. no penalty, it just doesn't count today.");
}

/** The long-press / ⋯ sheet for one habit on one day. */
export function habitSheet(id, k = hk()) {
  const h = find(id);
  if (!h) return;
  const e = S.daily.checks[k]?.[id] || {};
  const fight =
    h.src && S.setup.anti
      ? `<p class="lbl" style="margin:6px 0 0">fighting: ${esc(S.setup.anti.split("\n")[0].slice(0, 90))}</p>`
      : "";
  const late =
    k < hk() ? '<p class="lbl">an older day: logged for the record, no rewards.</p>' : "";
  open(
    `<h2><span aria-hidden="true">${esc(h.icon)}</span> ${esc(h.name)}</h2>${fight}${late}<div class="row" style="margin-top:12px">${
      e.s === "done"
        ? `<button data-x="hSet" data-s="clear" data-id="${esc(id)}" data-k="${k}">undo done</button>`
        : `<button class="b-lime" data-x="hSet" data-s="done" data-id="${esc(id)}" data-k="${k}">${h.kind === "quit" ? "still clean" : "done"}</button>`
    }${e.s === "skip" ? "" : `<button data-x="hSet" data-s="skip" data-id="${esc(id)}" data-k="${k}">skip (no penalty)</button>`}${h.kind === "quit" && e.s !== "slip" ? `<button data-x="hSet" data-s="slip" data-id="${esc(id)}" data-k="${k}">slipped</button>` : ""}${e.s === "skip" || e.s === "slip" ? `<button data-x="hSet" data-s="clear" data-id="${esc(id)}" data-k="${k}">clear</button>` : ""}</div>${
      h.target
        ? `<label class="lbl" style="display:block;margin-top:14px">how much? (${esc(h.target.u)}, target ${h.target.v})</label><input id="hv" type="number" inputmode="decimal" min="0" value="${e.v ?? ""}">`
        : ""
    }<label class="lbl" style="display:block;margin-top:12px">note</label><textarea id="hnote" style="min-height:56px" placeholder="optional">${esc(e.note || "")}</textarea><button class="b-lime" style="width:100%;margin-top:12px" data-x="hNote" data-id="${esc(id)}" data-k="${k}">save</button>${h.kind === "quit" ? `<button class="b-pink" style="width:100%;margin-top:10px" data-x="hUrge" data-id="${esc(id)}">urge hitting? hold the line (60 s)</button>` : ""}<button class="b-flat" style="width:100%;margin-top:10px" data-x="hEdit" data-id="${esc(id)}">edit habit</button>`,
  );
}

/** Handle one daily data-x action. Returns true when handled. */
export async function dailyAct(x, b) {
  const ob = obAct(x, b);
  if (ob === "reset") {
    close();
    setTimeout(onboard, 50);
    return true;
  }
  if (x.startsWith("wr")) {
    await wrapAct(x, b);
    return true;
  }
  if (x.startsWith("rv")) {
    if (reviewAct(x) && x === "rvSave") after();
    return true;
  }
  if (x.startsWith("mc")) {
    if (mcAct(x, b) && (x === "mcDone" || x === "mcSkip")) after();
    return true;
  }
  if (x.startsWith("sg")) {
    if (offerAct(x, b) && x !== "sgTog") after();
    return true;
  }
  if (ob) {
    if (x === "obDone") {
      after();
      // Point at the first check-in, so the very next tap is the right one.
      setTimeout(() => $("#hlist .hb")?.classList.add("pulse"), 600);
    }
    return true;
  }
  if (x === "goProg") {
    document.querySelector("nav.tabs [data-v=habits]")?.click();
    setTimeout(() => $("#progCard")?.scrollIntoView({ block: "start" }), 50);
    return true;
  }
  if (x === "hOnb") {
    startOnboarding();
    return true;
  }
  if (x === "hTap") {
    const h = find(b.dataset.id);
    const k = b.dataset.k || hk();
    if (!h || k > hk()) return true;
    const e = S.daily.checks[k]?.[h.id];
    if (e?.s === "done") setStatus(h, k, "clear");
    else {
      markDone(h, k, b);
      sfx.pop();
      buzz(12);
    }
    after();
    return true;
  }
  if (x === "hMore") {
    habitSheet(b.dataset.id, b.dataset.k || hk());
    return true;
  }
  if (x === "pDay") {
    selDay(b.dataset.k);
    after();
    return true;
  }
  if (x === "pWeek") {
    const cur = document.querySelector(".wday.on")?.dataset.k || hk();
    selDay(add(cur, +b.dataset.d));
    after();
    return true;
  }
  if (x === "gCsv") {
    const m = gridMonth();
    await saveFile(`stakes-habits-${m}.csv`, monthCSV(S.daily, m, hk()), "text/csv", "habit grid");
    return true;
  }
  if (x === "gMon") {
    setMonth(+b.dataset.d);
    after();
    return true;
  }
  if (x === "hSet") {
    const h = find(b.dataset.id),
      k = b.dataset.k,
      s = b.dataset.s;
    if (!h) return true;
    if (s === "done") markDone(h, k, null);
    else setStatus(h, k, s);
    close();
    after();
    return true;
  }
  if (x === "hNote") {
    const h = find(b.dataset.id),
      k = b.dataset.k;
    const c = (S.daily.checks[k] = S.daily.checks[k] || {});
    const e = (c[h.id] = { ...(c[h.id] || {}) });
    const v = $("#hv")?.value;
    if (v !== undefined) e.v = v === "" ? undefined : Math.max(0, +v);
    e.note = $("#hnote").value.trim().slice(0, 500) || undefined;
    // Logging a value at or over the target counts as done.
    if (h.target && e.v >= h.target.v && e.s !== "done") markDone(h, k, null);
    close();
    after();
    return true;
  }
  if (x === "sBuy") {
    const it = SHOP.find((y) => y.id === b.dataset.id);
    const why =
      it &&
      buy(S, it, hk(), (old) => {
        const pool = BOSSES.filter((n) => n !== old);
        return pool[Math.floor(Math.random() * pool.length)];
      });
    if (it && !why) {
      sfx.coin();
      toast(`bought: ${it.name} · −${it.cost} coins`);
    } else if (why) toast(why, true);
    after();
    return true;
  }
  if (x === "sEquip") {
    const it = SHOP.find((y) => y.id === b.dataset.id),
      inv = S.daily.inv;
    if (it && inv.own.includes(it.id)) inv[it.kind] = inv[it.kind] === it.id ? "" : it.id;
    sfx.pop();
    after();
    return true;
  }
  if (x === "hUrge") {
    urgeStart(b.dataset.id);
    return true;
  }
  if (x === "uSwap") {
    urgeSwap(b);
    return true;
  }
  if (x === "uDone") {
    if (urgeDone()) after();
    return true;
  }
  if (x === "uQuit") {
    urgeQuit();
    return true;
  }
  if (x === "bClaim") {
    const n = claim(S, b.dataset.pk, b.dataset.key, hk(), earn);
    if (n) {
      sfx.coin();
      confetti(30);
      toast(`+${n} coins · bounty claimed`);
    }
    after();
    return true;
  }
  if (x === "tAdd") {
    const inp = b.parentElement.querySelector("input");
    if (addTask(b.dataset.k, inp.value)) {
      inp.value = "";
      after();
      document.getElementById(inp.id)?.focus();
    }
    return true;
  }
  if (x === "tTick" || x === "tDel" || x === "tMove") {
    const k = b.dataset.k,
      id = b.dataset.id;
    if (x === "tTick") tickTask(k, id);
    if (x === "tDel") delTask(k, id);
    if (x === "tMove") moveTask(k, id, +b.dataset.d);
    after();
    return true;
  }
  if (x === "tCarry") {
    carry(hk());
    after();
    return true;
  }
  if (x === "hAdd" || x === "hEdit") {
    editHabit(x === "hEdit" ? b.dataset.id : null);
    return true;
  }
  if (x === "heIdea") {
    useIdea(b.dataset.k);
    return true;
  }
  if (x === "hSave") {
    if (saveHabit(b.dataset.id)) after();
    return true;
  }
  if (x === "hArchive") {
    archiveHabit(b.dataset.id);
    after();
    return true;
  }
  if (x === "hRestore") {
    restoreHabit(b.dataset.id);
    after();
    return true;
  }
  if (x === "hResetGo") {
    S.daily.resetSeen = true;
    save();
    onboard();
    return true;
  }
  if (x === "hIcs") {
    const v = document.querySelector("#remindT").value;
    if (/^\d\d:\d\d$/.test(v)) S.daily.profile.remind = v;
    save();
    await saveFile(
      "stakes-reminder.ics",
      icsFor(S.daily.profile, hk()),
      "text/calendar",
      "calendar reminder",
    );
    return true;
  }
  if (x === "hResetLater") {
    S.daily.resetSeen = true;
    save();
    render();
    return true;
  }
  return false;
}

/** Save, redraw, and pay the level-up coin bonus once per level. */
export function after() {
  const D = S.daily,
    l = lvlOf(S.xp).l;
  S.best = Math.max(S.best, streak(S));
  for (const id of earned(S, hk())) award(id);
  if (D.on && l > D.lvPaid) {
    const n = l - D.lvPaid;
    D.lvPaid = l;
    const c = earn(D, hk(), T.coin.level * n, "level_up");
    if (c) setTimeout(() => toast(`+${c} coins · level up`), 1600);
  }
  save();
  render();
  rPet();
}

/** Enter in a task input presses its add button. */
export function wireEnter(el) {
  el.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
    const btn = e.target.parentElement.querySelector("[data-x=tAdd]");
    if (btn) {
      e.preventDefault();
      btn.click();
    }
  });
}

/** Long press on a habit row opens its sheet; the click that follows is swallowed. */
export function wireHold(el) {
  let t = null,
    held = false;
  el.addEventListener("pointerdown", (e) => {
    const row = e.target.closest(".hb");
    if (!row) return;
    held = false;
    t = setTimeout(() => {
      held = true;
      buzz(20);
      habitSheet(row.dataset.id);
    }, 500);
  });
  const stop = () => clearTimeout(t);
  ["pointerup", "pointerleave", "pointercancel", "pointermove"].forEach((n) =>
    el.addEventListener(n, (e) => {
      if (n !== "pointermove" || Math.abs(e.movementY) + Math.abs(e.movementX) > 6) stop();
    }),
  );
  el.addEventListener(
    "click",
    (e) => {
      if (held) {
        e.stopPropagation();
        e.preventDefault();
        held = false;
      }
    },
    true,
  );
  el.addEventListener("contextmenu", (e) => e.target.closest(".hb") && e.preventDefault());
}
