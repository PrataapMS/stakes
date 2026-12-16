// The Lore tab: stats, the chain, the vibe graph, stickers, badges, the
// alive/dead log, wisdom cards and settings.

import { $, esc } from "../util.js";
import { STK, ACH, RAR } from "../data.js";
import { S, syncState } from "../state.js";
import { today, add, pk, fmt } from "../dates.js";
import { streak, closed } from "../rules.js";
import { dpass } from "../daily/engine.js";
import { stkSVG } from "../svg.js";
import { backupNudge } from "../backup.js";

export function rGraph() {
  const g = $("#graph");
  const ks = [...Array(14)].map((_, i) => add(today(), -13 + i));
  const pts = ks.map((k, i) => [i, S.days[k]?.close?.mood || 0]);
  const W = g.clientWidth || 300,
    H = g.clientHeight || 120;
  const x = (i) => 10 + (i * (W - 20)) / 13,
    y = (v) => H - 12 - ((v - 1) * (H - 28)) / 4;
  const seg = pts.filter((p) => p[1]);
  g.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${[1, 2, 3, 4, 5].map((v) => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".12" stroke-dasharray="3 5"/>`).join("")}${seg.length > 1 ? `<polyline points="${seg.map((p) => x(p[0]) + "," + y(p[1])).join(" ")}" fill="none" stroke="#ff4fa3" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>` : ""}${seg.map((p) => `<circle cx="${x(p[0])}" cy="${y(p[1])}" r="6" fill="${["#9fd8ff", "#b49cff", "#ffd23f", "#ff9ad0", "#c6ff3d"][p[1] - 1]}" stroke="#141217" stroke-width="2"/>`).join("")}</svg>`;
  $("#graphL").textContent = seg.length
    ? `last 14 days · ${seg.length} vibe check${seg.length > 1 ? "s" : ""} logged`
    : "close a day with a vibe check to start the graph.";
}

export function rLog() {
  const ks = Object.keys(S.days).filter((k) => closed(S, k));
  // Days won and perfect days count both loops: a closed reset day or a passed habit day.
  const D = S.daily,
    hdays = D.on ? [...Object.keys(D.rec), today()] : [];
  const won = new Set([...ks, ...hdays.filter((k) => dpass(S, k))]);
  const perfSet = new Set([
    ...ks.filter((k) => S.days[k].perfect),
    ...(D.on ? Object.keys(D.perf) : []),
  ]);
  const dirs = { Want: 0, Hate: 0, Drifting: 0 };
  ks.forEach((k) => (dirs[S.days[k].close.dir] = (dirs[S.days[k].close.dir] || 0) + 1));
  const invested = Math.max(1, Math.round((pk(today()) - pk(S.created)) / 864e5) + 1);
  $("#stats").innerHTML = [
    ["streak", streak(S)],
    ["best", Math.max(S.best, streak(S))],
    ["perfect", perfSet.size],
    ["days won", won.size],
    ["invested", invested + "d"],
    ["aura", S.xp],
  ]
    .map(
      ([a, b]) => `<div class="stat"><div class="lbl">${a}</div><div class="num">${b}</div></div>`,
    )
    .join("");
  let start = add(today(), -34);
  start = add(start, -((pk(start).getDay() + 6) % 7));
  let h = "";
  for (let i = 0; i < 42; i++) {
    const k = add(start, i);
    if (i >= 35 && k > today()) break;
    let c = "";
    if (k > today()) c = "";
    else if (S.days[k]?.perfect || (D.on && D.perf[k])) c = "p";
    else if (closed(S, k) || dpass(S, k)) c = "c";
    else if (S.frozen.includes(k)) c = "f";
    else if (k >= S.created && k < today()) c = "m";
    h += `<i class="${c} ${k === today() ? "t" : ""}">${pk(k).getDate()}</i>`;
  }
  $("#chain").innerHTML = h;
  const tot = ks.length || 1;
  $("#dirBar").innerHTML =
    `<span style="width:${(dirs.Want / tot) * 100}%;background:var(--lime)"></span><span style="width:${(dirs.Drifting / tot) * 100}%;background:var(--sun)"></span><span style="width:${(dirs.Hate / tot) * 100}%;background:var(--pink)"></span>`;
  $("#dirL").textContent = ks.length
    ? `main character ${dirs.Want} · npc ${dirs.Drifting} · villain arc ${dirs.Hate}`
    : "close a day to start the record.";
  rGraph();
  const n = Object.keys(S.stickers).length;
  $("#stkN").textContent = `${n}/12`;
  $("#stickers").innerHTML = STK.map(
    ([nm, col, r]) =>
      `<div class="${S.stickers[nm] ? "got" : ""}" title="${nm}">${stkSVG(nm, col)}<small>${S.stickers[nm] ? nm : RAR[r]}</small></div>`,
  ).join("");
  $("#achs").innerHTML = ACH.map(
    ([id, nm, d]) =>
      `<div class="${S.ach[id] ? "got" : "lk"}"><b>${S.ach[id] ? esc(nm) : "???"}</b>${esc(d)}</div>`,
  ).join("");
  const j = ks.sort().reverse().slice(0, 14);
  $("#journal").innerHTML = j.length
    ? j
        .map(
          (k) =>
            `<div class="jr"><b>${esc(fmt(k))}</b><br><span style="color:var(--mint);font-weight:700">alive:</span> ${esc(S.days[k].close.alive || "—")}<br><span style="color:var(--pink);font-weight:700">dead:</span> ${esc(S.days[k].close.dead || "—")}</div>`,
        )
        .join("")
    : '<p class="lbl">nothing yet.</p>';
  const cs = S.loot.filter((x) => x.k === "card");
  $("#vault").innerHTML = cs.length
    ? cs
        .map((x) => `<div>“${esc(x.label)}”<div class="lbl">${esc(fmt(x.date))}</div></div>`)
        .join("")
    : '<p class="lbl">chests drop these sometimes.</p>';
  $("#petName").value = S.pet.name;
  $("#syncL").textContent = syncState + " " + backupNudge();
}
