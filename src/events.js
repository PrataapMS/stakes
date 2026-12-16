// Every listener in the app. Invariant: one delegated click handler reading
// data-x, plus a handful of named-element listeners. Add actions here, never a
// new document-level listener.

import { $, esc, uid } from "./util.js";
import { S, save, day } from "./state.js";
import { today, add, fmt } from "./dates.js";
import { lvlOf, title, streak, closed } from "./rules.js";
import { petSVG, bossSVG } from "./svg.js";
import { open, close, addXP, award, confetti, critPop, toast, sfx, buzz } from "./juice.js";
import { render } from "./render/index.js";
import { rGraph } from "./render/log.js";
import {
  drafts,
  pickDir,
  pickMood,
  setDir,
  setMood,
  clearPick,
  setCoachText,
  rLevers,
  rHud,
  rCoach,
} from "./render/today.js";
import { rPet, setLine } from "./pet.js";
import { letterOpen } from "./letter.js";
import { openChest } from "./loot.js";
import { wrapped, closeStory } from "./story.js";
import { onboard, checkPerfect, gapDays } from "./flows.js";
import {
  startExc,
  excStep,
  excStore,
  excFinish,
  excLast,
  applyDiff,
  keepDiff,
  setDigPass,
} from "./excavation.js";
import { openThread, threadCoach } from "./threads.js";
import { exportJSON, exportMarkdown, importFile, importPick } from "./backup.js";
import { freezeMax } from "./daily/engine.js";
import { suggest } from "./daily/suggest.js";
import { offerHabits } from "./daily/offer.js";
import { hk } from "./daily/clock.js";
import { wireTips } from "./tip.js";
import { claude_use } from "./caps.js";
import { dailyAct, wireHold, wireEnter } from "./daily/act.js";

document.querySelectorAll("nav.tabs button").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll("nav.tabs button").forEach((x) => x.classList.toggle("on", x === b));
    ["today", "habits", "game", "log", "ideas"].forEach((v) =>
      $("#v-" + v).classList.toggle("hide", v !== b.dataset.v),
    );
    if (b.dataset.v === "log") {
      $("#dotLog").classList.add("hide");
      rGraph();
    }
    sfx.pop();
    scrollTo(0, 0);
  }),
);
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.pg !== undefined) drafts[t.dataset.pg] = t.value;
  if (t.dataset.lv !== undefined) {
    day().levers[+t.dataset.lv].t = t.value;
    save();
  }
});
$("#addLever").addEventListener("click", () => {
  const d = day();
  if (d.levers.length < 3) {
    d.levers.push({ t: "", done: false });
    save();
    rLevers();
    $(`[data-lv="${d.levers.length - 1}"]`).focus();
  }
});
$("#muteBtn").addEventListener("click", () => {
  S.sound = !S.sound;
  save();
  rHud();
  if (S.sound) sfx.coin();
  toast(S.sound ? "sound on" : "sound off");
});
$("#excBtn").addEventListener("click", startExc);
$("#ideaAdd").addEventListener("click", () => {
  const t = $("#ideaT").value.trim();
  if (!t) return;
  S.ideas.unshift({ id: uid(), t, w: $("#ideaW").value.trim(), d: today() });
  $("#ideaT").value = "";
  $("#ideaW").value = "";
  addXP(15, "idea locked up");
  if (S.ideas.length >= 5) award("park5");
  save();
  render();
});
wireHold($("#habitCard"));
wireTips();
wireEnter(document.body);
$("#expBtn").addEventListener("click", exportJSON);
$("#expMd").addEventListener("click", exportMarkdown);
$("#impF").addEventListener("change", (e) => importFile(e.target));
$("#impBtn").addEventListener("click", importPick);

document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-x]");
  if (!b) return;
  const x = b.dataset.x,
    d = day();
  if (await dailyAct(x, b)) return;
  if (x === "close") close();
  if (x === "lev") {
    const l = d.levers[+b.dataset.i];
    if (!l.t.trim()) {
      toast("name the quest first", true);
      return;
    }
    l.done = !l.done;
    if (l.done && !l.x) {
      l.x = 1;
      addXP(30, "quest cleared");
      award("first");
      confetti(14);
    }
    checkPerfect();
    save();
    render();
    rPet(true);
  }
  if (x === "ping") {
    const t = b.dataset.t,
      v = ($(`[data-pg="${t}"]`).value || "").trim();
    if (!v) return;
    d.pings[t] = v;
    delete drafts[t];
    const n = Object.keys(d.pings).length;
    addXP(Math.min(35, 10 + 5 * (n - 1)), n > 1 ? `combo ×${n}` : "autopilot broken");
    const all = Object.values(S.days).reduce((a, y) => a + Object.keys(y.pings || {}).length, 0);
    if (all >= 50) award("ping50");
    checkPerfect();
    save();
    render();
  }
  if (x === "side") {
    d.side = 1;
    S.sides++;
    addXP(25, "side quest");
    if (S.sides >= 5) award("side5");
    confetti(30);
    save();
    render();
    rPet(true);
  }
  if (x === "mood") {
    setMood(+b.dataset.m);
    document.querySelectorAll(".moods button").forEach((y) => y.classList.toggle("on", y === b));
    sfx.pop();
  }
  if (x === "dir") {
    setDir(b.dataset.d);
    document.querySelectorAll(".dirs button").forEach((y) => y.classList.toggle("on", y === b));
    sfx.pop();
  }
  if (x === "closeDay") {
    if (!pickDir) {
      toast("pick your era first", true);
      return;
    }
    const nx = $("#c_next")
      .value.split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    d.close = {
      dir: pickDir,
      mood: pickMood || null,
      alive: $("#c_alive").value.trim(),
      dead: $("#c_dead").value.trim(),
      at: Date.now(),
    };
    const tm = day(add(today(), 1));
    if (nx.length) tm.levers = nx.map((t) => ({ t, done: false }));
    const dir = pickDir;
    clearPick();
    addXP(40, "day closed");
    award("close1");
    const s = streak(S);
    S.best = Math.max(S.best, s);
    if (s && s % 7 === 0) {
      S.freezes = Math.min(freezeMax(), S.freezes + 1);
      setTimeout(() => toast("+1 streak freeze · 7 days straight"), 1100);
    }
    if (s >= 7) award("s7");
    if (s >= 14) award("s14");
    if (s >= 30) award("s30");
    if (dir === "Hate") {
      setTimeout(() => toast("honesty counts. tomorrow is a new run.", true), 1300);
    }
    const hates = Object.values(S.days).filter((y) => y.close?.dir === "Hate").length;
    if (hates >= 3) award("honest");
    checkPerfect();
    save();
    render();
    rPet(true);
    confetti(30);
  }
  if (x === "hit") {
    const st = S.setup.boss.steps[+b.dataset.i];
    if (st.done) return;
    st.done = true;
    const r = b.getBoundingClientRect();
    const crit = Math.random() < 0.2;
    $("#bossCard").classList.add("shake");
    setTimeout(() => $("#bossCard")?.classList.remove("shake"), 500);
    sfx.hit();
    buzz(crit ? [60, 30, 90] : [40, 30, 40]);
    if (crit) {
      critPop("CRIT!", r.left, r.top);
      S.crit++;
      award("crit");
      addXP(120, "critical hit");
    } else {
      critPop("-1 HP", r.left, r.top);
      addXP(60, "boss hit");
    }
    if (S.setup.boss.steps.every((y) => y.done)) {
      S.xp += 500;
      award("boss");
      setTimeout(() => {
        confetti(200);
        sfx.up();
        open(
          `<div style="width:120px;margin:0 auto">${bossSVG(0, true)}</div><p class="lbl" style="text-align:center;font-weight:700">BOSS DEFEATED</p><h2 style="text-align:center">${esc(S.setup.boss.name)}</h2><p style="text-align:center">+500 aura. you did the thing the old you never finished. your locked ideas are free now. choose the next boss, and only one.</p>${S.letter && !letterOpen() ? '<p class="lbl" style="text-align:center">your sealed letter opens on the deadline. or open it now, you earned it.</p><button class="b-pink" style="width:100%;margin-bottom:8px" data-x="letterEarly">open my letter</button>' : ""}<button class="b-lime" style="width:100%" data-x="onboard">summon the next boss</button>`,
        );
      }, 800);
    }
    save();
    render();
  }
  if (x === "chest") openChest();
  if (x === "onboard") onboard();
  if (x === "onb") {
    const s = S.setup;
    S.pet.name = ($("#o_pet").value.trim() || "mochi").slice(0, 20);
    s.anti = $("#o_anti").value.trim();
    s.vision = $("#o_vis").value.trim();
    s.identity = $("#o_id").value.trim();
    s.year = $("#o_year").value.trim();
    const nm = $("#o_boss").value.trim();
    const lines = $("#o_steps")
      .value.split("\n")
      .map((t) => t.trim())
      .filter(Boolean);
    const won = s.boss.steps.length && s.boss.steps.every((y) => y.done);
    if (won && nm !== s.boss.name) {
      s.boss = {
        name: nm,
        end: $("#o_end").value || add(today(), 30),
        steps: lines.map((t) => ({ t, done: false })),
      };
      S.ideas.forEach((i) => (i.free = true));
    } else {
      const old = Object.fromEntries(s.boss.steps.map((y) => [y.t, y.done]));
      s.boss = {
        name: nm,
        end: $("#o_end").value || add(today(), 30),
        steps: lines.map((t) => ({ t, done: !!old[t] })),
      };
    }
    const lv = $("#o_lev")
      .value.split("\n")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 3);
    if (lv.length) {
      const prev = Object.fromEntries(d.levers.map((y) => [y.t, y]));
      d.levers = lv.map((t) => prev[t] || { t, done: false });
    }
    const first = !s.done;
    s.done = true;
    close();
    const offer = suggest(S, hk()).length > 0;
    if (first) {
      S.xp += 10;
      setTimeout(() => {
        confetti(80);
        sfx.up();
        open(
          `<div style="width:140px;margin:0 auto">${petSVG("thriving", 1)}</div><h2 style="text-align:center">meet ${esc(S.pet.name)}</h2><p style="text-align:center">${esc(S.pet.name)} lives on your progress. clear quests and it thrives. ghost it and it fades. no pressure. (a little pressure.)</p><button class="b-lime" style="width:100%" data-x="${offer ? "sgOffer" : "close"}">hi ${esc(S.pet.name)}</button>`,
        );
      }, 300);
    } else if (offer) setTimeout(offerHabits, 300);
    save();
    render();
    rPet(true);
  }
  if (x === "edit") {
    const k = b.dataset.k,
      lab = {
        anti: "the bad ending",
        vision: "the good ending",
        identity: "identity",
        enemy: "the enemy",
        year: "one-year mission",
        rules: "the rules",
      }[k];
    open(
      `<h2>${lab}</h2><textarea id="ed" style="min-height:160px">${esc(S.setup[k])}</textarea><button class="b-lime" style="width:100%;margin-top:12px" data-x="edSave" data-k="${k}">save</button>`,
    );
  }
  if (x === "edSave") {
    S.setup[b.dataset.k] = $("#ed").value.trim();
    save();
    close();
    render();
  }
  if (x === "freeze") {
    S.freezes -= gapDays.length;
    S.frozen.push(...gapDays);
    close();
    buzz(30);
    sfx.coin();
    toast(`streak saved · ${S.freezes} freeze${S.freezes === 1 ? "" : "s"} left`);
    setLine("phew. thank you for coming back.");
    save();
    render();
  }
  if (x === "reset") {
    close();
    toast("new streak. day one starts now.", true);
    setLine("okay. fresh start. I'm with you.");
    render();
  }
  if (x === "excNext") {
    if (excLast()) excFinish();
    else excStep(1);
  }
  if (x === "excPrev") excStep(-1);
  if (x === "excClose") {
    excStore();
    close();
    render();
  }
  if (x === "excApply") applyDiff(+b.dataset.n);
  if (x === "excKeep") keepDiff(+b.dataset.n);
  if (x === "excDone") {
    close();
    render();
  }
  if (x === "digPass") setDigPass(+b.dataset.i);
  if (x === "thread") openThread(b.dataset.t);
  if (x === "thrCoach") await threadCoach(b, b.dataset.t);
  if (x === "early") {
    const i = +b.dataset.i;
    open(
      `<h2>jailbreak?</h2><p>you wrote the rule: “${esc(S.setup.rules)}”</p><p class="lbl">busting out "${esc(S.ideas[i].t)}" now costs 150 aura${S.freezes ? " and 1 streak freeze" : ""}, and it goes on your record.</p><button class="b-lime" style="width:100%" data-x="close">keep it locked</button><button class="b-flat" style="width:100%;margin-top:8px" data-x="breakRule" data-i="${i}">bust it out anyway</button>`,
    );
  }
  if (x === "breakRule") {
    const i = +b.dataset.i;
    S.ideas[i].free = true;
    S.xp = Math.max(0, S.xp - 150);
    if (S.freezes) S.freezes--;
    S.broke++;
    close();
    sfx.sad();
    toast("jailbreak logged.", true);
    save();
    render();
  }
  if (x === "letterWrite") {
    const def = S.setup.boss.end > today() ? S.setup.boss.end : add(today(), 30);
    open(
      `<h2>dear future me,</h2><p class="lbl">write to the you who beat "${esc(S.setup.boss.name || "the boss")}". what are you scared of right now? what do you hope they did? it seals until the date below.</p><textarea id="lt" style="min-height:200px"></textarea><label class="lbl" style="display:block;margin-top:8px">opens on</label><input type="date" id="lo" value="${esc(def)}"><button class="b-pink" style="width:100%;margin-top:12px" data-x="letterSeal">seal it</button>`,
    );
  }
  if (x === "letterSeal") {
    const t = $("#lt").value.trim();
    if (!t) {
      toast("write something first", true);
      return;
    }
    const o = $("#lo").value;
    S.letter = {
      text: t,
      written: today(),
      opens: o && o > today() ? o : add(today(), 30),
      read: false,
    };
    addXP(30, "letter sealed");
    award("letter");
    close();
    save();
    render();
  }
  if (x === "letterRead" || x === "letterEarly") {
    if (x === "letterEarly") S.letter.opens = today();
    S.letter.read = true;
    save();
    confetti(60);
    sfx.up();
    open(
      `<p class="lbl" style="text-align:center">from you, ${esc(fmt(S.letter.written))}</p><h2 style="text-align:center">dear future me,</h2><p style="white-space:pre-wrap;font-size:18px">${esc(S.letter.text)}</p><button class="b-lime" style="width:100%;margin-top:12px" data-x="close">I read it</button>`,
      "env",
    );
    render();
  }
  if (x === "rename") {
    const v = $("#petName").value.trim();
    if (v) {
      S.pet.name = v.slice(0, 20);
      save();
      render();
      toast(`${S.pet.name} loves the new name`);
    }
  }
  if (x === "wrapped") wrapped();
  if (x === "storyX") closeStory();
  if (x === "shareCard") {
    const L = lvlOf(S.xp);
    const txt = `my stakes aura card\nlv ${L.l} · ${title(L.l)}\n${S.xp} aura · ${streak(S)}-day streak (best ${Math.max(S.best, streak(S))})\nboss: ${S.setup.boss.name || "tbd"} · ${S.setup.boss.steps.filter((s) => s.done).length}/${S.setup.boss.steps.length} hits\n${Object.keys(S.stickers).length}/12 stickers · pet: ${S.pet.name}`;
    try {
      await navigator.clipboard.writeText(txt);
      toast("aura card copied");
    } catch (err) {
      toast("copy blocked here", true);
    }
  }
  if (x === "coach") {
    const sample = await claude_use("sample");
    if (!sample) return;
    b.disabled = true;
    b.textContent = "thinking…";
    const recent = Object.keys(S.days)
      .sort()
      .slice(-7)
      .map((k) => ({
        date: k,
        quests: S.days[k].levers.map((l) => (l.done ? "[x] " : "[ ] ") + l.t),
        checks: S.days[k].pings,
        close: S.days[k].close,
      }));
    const prompt = `You are a blunt, warm coach inside a personal reset game. Talk like a smart friend in their 20s: lowercase, short, no cringe slang, no flattery. The player wrote:\nBad ending (anti-vision): ${S.setup.anti}\nGood ending (vision): ${S.setup.vision}\nIdentity: ${S.setup.identity}\nEnemy: ${S.setup.enemy}\nOne-year mission: ${S.setup.year}\nBoss: ${S.setup.boss.name} (${S.setup.boss.steps.filter((s) => s.done).length}/${S.setup.boss.steps.length} steps, due ${S.setup.boss.end})\nRules: ${S.setup.rules}\nLast 7 days (JSON): ${JSON.stringify(recent)}\n\nReply with exactly three short lines: the pattern you see in their own words; one hard question for tonight; one concrete action for tomorrow under 15 words. Under 70 words total.`;
    try {
      const r = await sample(prompt, {
        modelTier: "quick",
        onText: ({ text }) => {
          setCoachText(text);
          const c = $(".coach");
          if (c) c.textContent = text;
          else b.insertAdjacentHTML("afterend", `<div class="coach">${esc(text)}</div>`);
        },
      });
      setCoachText(r.text);
    } catch (err) {
      toast(
        err && err.code === "rate_limited" ? "coach is busy, try later" : "coach unavailable",
        true,
      );
    }
    rCoach();
  }
});
