// Feedback: sound, haptics, toasts, confetti, aura and badges, and the one
// modal sheet. Invariant 7: all of it respects prefers-reduced-motion.

import { $, esc } from "./util.js";
import { ACH, SHAPES } from "./data.js";
import { S } from "./state.js";
import { today } from "./dates.js";
import { lvlOf, title } from "./rules.js";
import { petSVG } from "./svg.js";

export let actx = null;
export function tone(f, dur = 0.09, type = "triangle", when = 0, vol = 0.08) {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime + when,
      o = actx.createOscillator(),
      g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t + dur);
  } catch (e) {}
}
export const sfx = {
  pop: () => tone(620 + Math.random() * 240, 0.08),
  coin: () => {
    tone(988, 0.07, "square", 0, 0.05);
    tone(1319, 0.14, "square", 0.07, 0.05);
  },
  hit: () => {
    tone(180, 0.12, "sawtooth", 0, 0.09);
    tone(120, 0.15, "sawtooth", 0.05, 0.07);
  },
  up: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, "triangle", i * 0.09, 0.07)),
  sad: () => {
    tone(392, 0.25, "sine");
    tone(311, 0.4, "sine", 0.22);
  },
  chest: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.12, "square", i * 0.06, 0.045)),
  boing: () => {
    tone(300, 0.08, "sine");
    tone(520, 0.12, "sine", 0.06);
  },
};

export function buzz(p) {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch (e) {}
}
export function toast(t, pk = false) {
  const el = document.createElement("div");
  el.className = "toast" + (pk ? " pk" : "");
  el.textContent = t;
  $("#toasts").append(el);
  setTimeout(() => el.remove(), 1900);
}

export function confetti(n = 60) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const c = $("#conf");
  const cols = ["#c6ff3d", "#ff4fa3", "#4d7cff", "#ffd23f", "#3ddc97", "#ff7a2f"];
  for (let i = 0; i < n; i++) {
    const d = document.createElement("div");
    d.innerHTML = `<svg viewBox="0 0 24 24" fill="${cols[i % 6]}" stroke="#141217" stroke-width="1.5">${SHAPES[i % 4]}</svg>`;
    const s = d.firstChild;
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDelay = Math.random() * 0.6 + "s";
    s.style.animationDuration = 1.3 + Math.random() * 1.1 + "s";
    const z = 12 + Math.random() * 14;
    s.style.width = s.style.height = z + "px";
    c.append(s);
    setTimeout(() => s.remove(), 3200);
  }
}
export function critPop(txt, x, y) {
  const el = document.createElement("div");
  el.className = "crit";
  el.textContent = txt;
  el.style.left = Math.max(10, Math.min(innerWidth - 200, x - 60)) + "px";
  el.style.top = y - 40 + "px";
  document.body.append(el);
  setTimeout(() => el.remove(), 1000);
}

/** Play reward beats one after another (XP, then boss hit, then perfect day), not all at once. */
export function seq(fns, gap = 700) {
  fns.forEach((f, i) => (i ? setTimeout(f, i * gap) : f()));
}

/** Add aura now; the toast, sound and level-up card can follow `delay` ms later. */
export function addXP(n, why, delay = 0) {
  const m = S.mult[today()] || 1;
  const before = lvlOf(S.xp).l;
  S.xp += n * m;
  const after = lvlOf(S.xp).l;
  const show = () => {
    toast(`+${n * m} aura · ${why}`);
    sfx.pop();
    buzz(15);
    if (after > before) setTimeout(() => levelUp(after), 800);
  };
  if (delay) setTimeout(show, delay);
  else show();
}

export function award(id) {
  if (S.ach[id]) return;
  S.ach[id] = today();
  const a = ACH.find((x) => x[0] === id);
  setTimeout(() => {
    toast("badge unlocked · " + a[1], true);
    sfx.coin();
    confetti(30);
  }, 1000);
  $("#dotLog").classList.remove("hide");
}

export function levelUp(l) {
  confetti(110);
  sfx.up();
  buzz([30, 40, 30, 40, 60]);
  open(
    `<p class="lbl" style="text-align:center;font-weight:700">LEVEL UP</p><div class="big">${l}</div><h2 style="text-align:center">you're now: ${esc(title(l))}</h2><div style="width:120px;margin:0 auto">${petSVG("thriving", l)}</div><p class="lbl" style="text-align:center">${l === 5 ? esc(S.pet.name) + " grew a sprout!" : l === 7 ? esc(S.pet.name) + " got a crown!" : l < 5 ? "reach level 5 to evolve " + esc(S.pet.name) + "." : "next title at level " + (l + 1) + "."}</p><button class="b-lime" style="width:100%;margin-top:12px" data-x="close">we move</button>`,
  );
}

/* ---------- the one modal sheet ---------- */
export function open(html, cls = "", lock = false) {
  const sh = $("#sheet");
  sh.className = "sheet " + cls;
  sh.innerHTML = html;
  if (lock) sh.dataset.lock = "1";
  else delete sh.dataset.lock;
  $("#ov").classList.remove("hide");
}
export function close() {
  $("#ov").classList.add("hide");
}
$("#ov").addEventListener("click", (e) => {
  if (e.target.id === "ov" && !$("#sheet").dataset.lock) close();
});
