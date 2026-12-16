// Two exports. JSON is the backup the importer reads and must never change
// shape casually. Markdown is for you: everything you wrote, readable.

import { S, norm, setS, save } from "./state.js";
import { EXC, SLOTS } from "./data.js";
import { today, fmt, pk } from "./dates.js";
import { toast } from "./juice.js";
import { claude_use } from "./caps.js";
import { render } from "./render/index.js";

// Where files go. A web page cannot pick a folder by itself, so:
// 1. inside Claude, the downloads capability;
// 2. where the browser has a save dialog (Chrome and Edge on desktop), "save as…" opening in
//    Downloads. Its `id` makes the browser remember the folder you choose (say Downloads/stakes)
//    for every later export and import;
// 3. everywhere else (phones, Safari, Firefox), a normal download into Downloads;
// 4. the clipboard only if even that fails.
const PICK = { id: "stakes", startIn: "downloads" };
const canPick = () => typeof window.showSaveFilePicker === "function" && window.top === window;

async function deliver(filename, data, type, said, backup = true) {
  const done = () => {
    if (backup) S.exported = today();
    save();
    render();
  };
  const dl = await claude_use("downloads");
  try {
    if (dl) {
      await dl.save({ filename, data });
      done();
      toast(said + " saved");
      return "claude";
    }
  } catch (e) {}
  if (canPick()) {
    try {
      const ext = filename.slice(filename.lastIndexOf("."));
      const h = await window.showSaveFilePicker({
        ...PICK,
        suggestedName: filename,
        types: [{ description: said, accept: { [type]: [ext] } }],
      });
      const w = await h.createWritable();
      await w.write(new Blob([data], { type }));
      await w.close();
      done();
      toast(`${said} saved · ${h.name}`);
      return "picker";
    } catch (e) {
      if (e && e.name === "AbortError") return "cancelled"; // the player closed the dialog
    }
  }
  try {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type }));
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    done();
    toast(`${said} downloaded · ${filename}`);
    return "download";
  } catch (e) {}
  try {
    if (typeof data !== "string") throw new Error("only text goes to the clipboard");
    await navigator.clipboard.writeText(data);
    done();
    toast(said + " copied (download blocked here)");
    return "clipboard";
  } catch (e) {
    toast("couldn't save the file here", true);
    return "failed";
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

/** Save any other file (a calendar reminder, a csv) the same way, without counting as a backup. */
export const saveFile = (filename, data, type, said) => deliver(filename, data, type, said, false);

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

/** Restore from a backup's text. Returns true when it was a Stakes backup. */
export function restore(text) {
  try {
    const o = JSON.parse(text);
    if (!o || !o.days) throw 0;
    setS(norm(o));
    save();
    render();
    toast("backup restored");
    return true;
  } catch (err) {
    toast("that file isn't a stakes backup", true);
    return false;
  }
}

/** Import: the open dialog in the same remembered folder where there is one, else the file input. */
export async function importPick() {
  if (typeof window.showOpenFilePicker === "function" && window.top === window) {
    try {
      const [h] = await window.showOpenFilePicker({
        ...PICK,
        types: [{ description: "stakes backup", accept: { "application/json": [".json"] } }],
      });
      return restore(await (await h.getFile()).text());
    } catch (e) {
      if (e && e.name === "AbortError") return false;
    }
  }
  document.getElementById("impF").click();
  return false;
}

export async function importFile(input) {
  const f = input.files[0];
  if (!f) return;
  restore(await f.text());
  input.value = "";
}
