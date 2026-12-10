// Two exports. JSON is the backup the importer reads and must never change
// shape casually. Markdown is for you: everything you wrote, readable.

import { S, norm, setS, save } from "./state.js";
import { EXC, SLOTS } from "./data.js";
import { today, fmt, pk } from "./dates.js";
import { toast } from "./juice.js";
import { claude_use } from "./caps.js";
import { render } from "./render/index.js";

/** Download capability first, then clipboard, then a blob link. */
async function deliver(filename, data, type, said) {
  S.exported = today();
  save();
  const dl = await claude_use("downloads");
  try {
    if (dl) {
      await dl.save({ filename, data });
      toast(said + " saved");
      return;
    }
  } catch (e) {}
  try {
    await navigator.clipboard.writeText(data);
    toast(said + " copied");
  } catch (e) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type }));
    a.download = filename;
    a.click();
  }
}

export function exportJSON() {
  return deliver(
    `stakes-backup-${today()}.json`,
    JSON.stringify(S, null, 1),
    "application/json",
    "backup",
  );
}

/** Everything you have written, as plain dated markdown. Nothing is dropped. */
export function toMarkdown() {
  const L = [];
  const s = S.setup;
  L.push(`# Stakes — ${fmt(S.created)} to ${fmt(today())}`, "");
  L.push("## the build", "");
  [
    ["bad ending", s.anti],
    ["good ending", s.vision],
    ["identity", s.identity],
    ["the enemy", s.enemy],
    ["one-year mission", s.year],
    ["the rules", s.rules],
    ["the boss", `${s.boss.name || "—"} (due ${s.boss.end})`],
  ].forEach(([k, v]) => L.push(`**${k}** — ${v || "_empty_"}`, ""));
  if (s.boss.steps.length)
    L.push(...s.boss.steps.map((x) => `- [${x.done ? "x" : " "}] ${x.t}`), "");

  const ks = Object.keys(S.days).sort().reverse();
  L.push("## the days", "");
  if (!ks.length) L.push("_nothing logged yet._", "");
  ks.forEach((k) => {
    const d = S.days[k];
    L.push(`### ${fmt(k)} — ${k}${d.perfect ? " · perfect day" : ""}`, "");
    const lv = d.levers.filter((x) => x.t.trim());
    if (lv.length) L.push(...lv.map((x) => `- [${x.done ? "x" : " "}] ${x.t}`), "");
    SLOTS.forEach(([t, q]) => {
      if (d.pings?.[t]?.trim()) L.push(`**${t} — ${q}**`, "", d.pings[t], "");
    });
    if (d.close) {
      const lab = { Want: "main character", Drifting: "npc mode", Hate: "villain arc" }[
        d.close.dir
      ];
      L.push(
        `**night vibe check** — ${lab}${d.close.mood ? ` · ${d.close.mood}/5` : ""}`,
        "",
        `- alive: ${d.close.alive || "—"}`,
        `- dead: ${d.close.dead || "—"}`,
        "",
      );
    }
  });

  L.push("## the excavation", "");
  if (!S.exc.passes.length) L.push("_not finished yet._", "");
  S.exc.passes.forEach((p, n) => {
    L.push(`### pass ${n + 1} — ${fmt(p.at)}`, "");
    EXC.forEach(([ph, q], i) => {
      if (!p.answers[i]?.trim()) return;
      L.push(
        `**${ph === "m" ? "morning dig" : "evening synthesis"} · ${q}**`,
        "",
        p.answers[i],
        "",
      );
    });
  });

  if (S.letter) {
    L.push(
      "## letter to future you",
      "",
      `written ${fmt(S.letter.written)}, opens ${S.letter.opens}`,
      "",
      S.letter.text,
      "",
    );
  }
  return L.join("\n");
}

export function exportMarkdown() {
  return deliver(`stakes-${today()}.md`, toMarkdown(), "text/markdown", "your writing");
}

/**
 * Roadmap item 3, cheapest option: no server, no account, just a nudge to take
 * a file backup every 7 days. Honest about where your data actually lives.
 */
export function backupNudge() {
  if (!S.exported) return "no backup taken yet. export one: there is no account behind this.";
  const n = Math.round((pk(today()) - pk(S.exported)) / 864e5);
  if (n >= 7) return `last backup ${n} days ago. worth a fresh one.`;
  if (n <= 0) return "backed up today.";
  return `backed up ${n} day${n > 1 ? "s" : ""} ago.`;
}

export async function importFile(input) {
  const f = input.files[0];
  if (!f) return;
  try {
    const o = JSON.parse(await f.text());
    if (!o || !o.days) throw 0;
    setS(norm(o));
    save();
    render();
    toast("backup restored");
  } catch (err) {
    toast("that file isn't a stakes backup", true);
  }
  input.value = "";
}
