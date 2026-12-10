"use strict";
{
  const KEY = "stakes.v1";
  const SLOTS = [
    ["11:00", "what am I avoiding by doing what I am doing right now?"],
    ["13:30", "if someone filmed my last two hours, what would they say I want?"],
    ["15:15", "am I walking toward the good ending or the bad one?"],
    ["17:00", "what am I pretending does not matter?"],
    ["19:30", "what did I do today to protect my old identity rather than because I wanted to?"],
    ["21:00", "when did I feel most alive today, and when most dead?"],
  ];
  const TITLES = [
    "NPC",
    "side character",
    "noticer",
    "locked in",
    "main character",
    "aura farmer",
    "lore keeper",
    "final boss",
    "mythic",
  ];
  const EXC = [
    ["m", "what dull dissatisfaction have I learned to live with?"],
    ["m", "which three complaints have I repeated most this past year?"],
    [
      "m",
      "for each complaint: judging only by my behaviour, what would an observer say I actually want?",
    ],
    ["m", "what truth about my life would I hate to admit to someone I respect?"],
    [
      "m",
      "if nothing changes for five years, describe an ordinary Tuesday. where am I, what am I doing, how do I feel?",
    ],
    ["m", "same, ten years out. what did I miss, and who stopped expecting more from me?"],
    ["m", "at the end of my life, what did playing it safe cost me?"],
    [
      "m",
      "who already lives the future I fear, or the one I want? how do I feel about becoming them?",
    ],
    ["m", "which identity would I have to give up, and what would that cost me socially?"],
    ["m", "what is the most embarrassing reason I have not changed yet?"],
    ["m", "what am I protecting with my current behaviour, and what is the protection costing me?"],
    [
      "m",
      "ignoring practicality: what life do I want three years from now, in the same detail as the Tuesday?",
    ],
    [
      "m",
      'what would I have to believe about myself for that life to feel normal? start with "I am the type of person who…"',
    ],
    ["m", "what is one thing I would do this week if I were already that person?"],
    ["e", "looking back over today, what feels most true about why I have been stuck?"],
    ["e", "name the enemy: the inner pattern or belief that has been running things."],
    ["e", "one sentence: what I refuse to let my life become."],
    ["e", "one sentence: what I am building toward."],
    ["e", "one year out: what concrete result would prove I broke the old pattern?"],
    ["e", "one month out: what has to be true for that one-year result to stay possible?"],
  ];
  const CARDS = [
    "the person you want to be does not renegotiate the plan every morning.",
    "boredom is the toll on the road you chose. pay it and keep driving.",
    "a started project is a promise. a shipped one is proof.",
    "you do not need more ideas. you need fewer exits.",
    "the old you is comfortable because it had years of practice.",
    "watch what you do at 9 pm. that is what you actually want.",
    "discomfort today is cheaper than regret in ten years.",
    "shipping something small beats planning something perfect.",
    "every lever you pull is a vote for who you are becoming.",
    "safety has a price. you pay it slowly, so it feels free.",
    "clarity comes from motion, not from thinking about motion.",
    "finish the boss before you go looking for the next one.",
  ];
  const SIDE = [
    "tell one real person your boss fight, out loud",
    "do main quest #1 before 11:00",
    "move one distracting app off your home screen for 24h",
    "20 minutes of deep work with your phone in another room",
    "write the first ugly line of the thing you are avoiding",
    "archive one dead project folder. let it go.",
    "answer the 15:15 check honestly, even if the answer is the bad ending",
    "walk 15 minutes with no headphones and think about the good ending",
    "ship something tiny today, even one commit",
    "read your bad ending out loud once",
    "spend 10 minutes on the boss step you keep skipping",
    "ask someone for feedback on what you are building",
    "zero new ideas today. lock anything shiny in idea jail",
    "tell someone you appreciate them. no reason needed",
  ];
  const ACH = [
    ["first", "first blood", "tick your first main quest"],
    ["close1", "day one", "close your first day"],
    ["exc", "excavator", "finish the excavation"],
    ["s7", "week of fire", "7-day streak"],
    ["s14", "unbothered", "14-day streak"],
    ["s30", "rewired", "30-day streak"],
    ["p3", "flawless ×3", "3 perfect days"],
    ["p10", "flawless ×10", "10 perfect days"],
    ["honest", "honest era", "admit a bad-ending day 3 times and keep going"],
    ["park5", "self-control arc", "lock up 5 ideas"],
    ["boss", "boss slain", "defeat your one-month boss"],
    ["ping50", "awake", "answer 50 reality checks"],
    ["loot10", "collector", "open 10 chests"],
    ["side5", "side quest enjoyer", "finish 5 side quests"],
    ["letter", "time traveller", "write a letter to future you"],
    ["stk12", "full set", "collect all 12 stickers"],
    ["crit", "critical", "land a critical hit on the boss"],
    ["pet", "bestie", "pat your pet 20 times"],
  ];
  const STK = [
    ["star", "#ffd23f", "c"],
    ["heart", "#ff4fa3", "c"],
    ["bolt", "#4d7cff", "c"],
    ["leaf", "#3ddc97", "c"],
    ["moon", "#b49cff", "c"],
    ["cloud", "#9fd8ff", "c"],
    ["flame", "#ff7a2f", "r"],
    ["eye", "#c6ff3d", "r"],
    ["ghost", "#ffffff", "r"],
    ["rocket", "#ff4fa3", "e"],
    ["crown", "#ffd23f", "e"],
    ["gem", "#4dffe1", "l"],
  ];
  const RAR = { c: "common", r: "rare", e: "epic", l: "legendary" };
  const $ = (s) => document.querySelector(s);
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const pad = (n) => String(n).padStart(2, "0");
  const dk = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const pk = (k) => {
    const [y, m, d] = k.split("-").map(Number);
    return new Date(y, m - 1, d);
  };
  const add = (k, n) => {
    const d = pk(k);
    d.setDate(d.getDate() + n);
    return dk(d);
  };
  const today = () => dk(new Date());
  const hour = () => new Date().getHours();
  const nowHM = () => {
    const d = new Date();
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  };
  const fmt = (k) =>
    pk(k)
      .toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })
      .toLowerCase();
  const uid = () => Math.random().toString(36).slice(2, 9);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const hash = (s) => {
    let h = 0;
    for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
    return Math.abs(h);
  };

  const blank = () => ({
    v: 2,
    created: today(),
    setup: {
      done: false,
      anti: "",
      vision: "",
      identity: "I am the type of person who ",
      enemy: "",
      year: "",
      rules: "No new app idea until the current one has real users. New ideas go to idea jail.",
      boss: { name: "", end: add(today(), 30), steps: [] },
    },
    days: {},
    xp: 0,
    freezes: 1,
    frozen: [],
    best: 0,
    loot: [],
    ach: {},
    ideas: [],
    exc: { answers: {}, done: null },
    chest: null,
    mult: {},
    broke: 0,
    confronted: null,
    at: 0,
    pet: { name: "mochi", pats: 0, patDay: null },
    stickers: {},
    letter: null,
    sound: true,
    sides: 0,
    crit: 0,
  });
  let S;
  try {
    S = JSON.parse(localStorage.getItem(KEY)) || blank();
  } catch (e) {
    S = blank();
  }
  function norm(o) {
    const b = blank();
    const s = Object.assign(b, o);
    s.setup = Object.assign(blank().setup, o.setup || {});
    s.pet = Object.assign(blank().pet, o.pet || {});
    s.stickers = o.stickers || {};
    return s;
  }
  S = norm(S);

  let cloud = null,
    pushT = null,
    syncState = "saved on this device only.",
    pushing = false;
  function save() {
    S.at = Date.now();
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
    clearTimeout(pushT);
    pushT = setTimeout(push, 1500);
  }
  async function push() {
    if (!cloud || pushing) return;
    pushing = true;
    try {
      await cloud.set({ json: JSON.stringify(S), at: S.at });
      syncState = "synced to your account.";
    } catch (e) {
      syncState = "saved on this device. sync will retry.";
    }
    pushing = false;
    rLog();
  }

  function day(k = today()) {
    return S.days[k] || (S.days[k] = { levers: [], pings: {}, close: null, perfect: false });
  }
  function lvlOf(xp) {
    let l = 1,
      need = 100,
      base = 0;
    while (xp >= base + need) {
      base += need;
      l++;
      need = 100 + l * 60;
    }
    return { l, base, need, into: xp - base };
  }
  const closed = (k) => !!S.days[k]?.close;
  function streak() {
    let k = today(),
      n = 0;
    if (!closed(k)) k = add(k, -1);
    while (closed(k) || S.frozen.includes(k)) {
      n++;
      k = add(k, -1);
    }
    return n;
  }
  const lastClosed = () => Object.keys(S.days).filter(closed).sort().pop();
  const title = (l) => TITLES[Math.min(l - 1, TITLES.length - 1)];

  /* ---------- juice ---------- */
  let actx = null;
  function tone(f, dur = 0.09, type = "triangle", when = 0, vol = 0.08) {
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
  const sfx = {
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
  function buzz(p) {
    try {
      navigator.vibrate && navigator.vibrate(p);
    } catch (e) {}
  }
  function toast(t, pk = false) {
    const el = document.createElement("div");
    el.className = "toast" + (pk ? " pk" : "");
    el.textContent = t;
    $("#toasts").append(el);
    setTimeout(() => el.remove(), 1900);
  }
  const SHAPES = [
    '<path d="M12 2l2.9 6.3 6.9.6-5.2 4.6 1.6 6.8L12 16.8 5.8 20.3l1.6-6.8L2.2 8.9l6.9-.6z"/>',
    '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
    '<circle cx="12" cy="12" r="8"/>',
    '<rect x="5" y="5" width="14" height="14" rx="3"/>',
  ];
  function confetti(n = 60) {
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
  function critPop(txt, x, y) {
    const el = document.createElement("div");
    el.className = "crit";
    el.textContent = txt;
    el.style.left = Math.max(10, Math.min(innerWidth - 200, x - 60)) + "px";
    el.style.top = y - 40 + "px";
    document.body.append(el);
    setTimeout(() => el.remove(), 1000);
  }

  function addXP(n, why) {
    const m = S.mult[today()] || 1;
    const before = lvlOf(S.xp).l;
    S.xp += n * m;
    toast(`+${n * m} aura · ${why}`);
    sfx.pop();
    buzz(15);
    const after = lvlOf(S.xp).l;
    if (after > before) setTimeout(() => levelUp(after), 800);
  }
  function award(id) {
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

  /* ---------- modals ---------- */
  function open(html, cls = "", lock = false) {
    const sh = $("#sheet");
    sh.className = "sheet " + cls;
    sh.innerHTML = html;
    if (lock) sh.dataset.lock = "1";
    else delete sh.dataset.lock;
    $("#ov").classList.remove("hide");
  }
  function close() {
    $("#ov").classList.add("hide");
  }
  $("#ov").addEventListener("click", (e) => {
    if (e.target.id === "ov" && !$("#sheet").dataset.lock) close();
  });

  /* ---------- pet ---------- */
  function mood() {
    const d = day(),
      h = hour(),
      lc = lastClosed();
    if (lc && (pk(today()) - pk(lc)) / 864e5 >= 3 && !closed(today())) return "ghost";
    if (d.close && h >= 20) return "sleepy";
    const p = progress();
    if (p >= 0.99) return "thriving";
    const y = add(today(), -1);
    if (lc && lc < y && !S.frozen.includes(y) && p < 0.3) return "sad";
    if (p >= 0.35) return "good";
    return "meh";
  }
  function progress() {
    const d = day();
    const lv = d.levers.filter((x) => x.t.trim());
    const lp = lv.length ? lv.filter((x) => x.done).length / Math.max(2, lv.length) : 0;
    const pp = Math.min(3, Object.keys(d.pings).length) / 3;
    return Math.min(1, lp * 0.45 + pp * 0.25 + (d.close ? 0.3 : 0));
  }
  const LINES = {
    thriving: [
      "we are SO locked in rn",
      "{n} is proud of you. like actually.",
      "main character behaviour detected",
      "the good ending is loading…",
    ],
    good: [
      "okay okay we're cooking",
      "one more quest and I do a little dance",
      "this is the arc. keep going.",
      "lowkey impressed ngl",
    ],
    meh: [
      "hi. we doing anything today or…",
      "I believe in you but also please press a button",
      "tiny step? for me? (pls)",
      "the bad ending is waiting for us to do nothing",
    ],
    sad: [
      "I waited for you yesterday :(",
      "it's okay. we restart. together?",
      "missed you. the boss didn't.",
      "one quest and I feel better, promise",
    ],
    sleepy: [
      "day's closed. go sleep, legend",
      "zzz… proud of you… zzz",
      "tomorrow's quests are ready. rest now.",
    ],
    ghost: [
      "is this… the bad ending?",
      "I'm fading a little. come back?",
      "we were building something. remember?",
    ],
  };
  function petLine(m) {
    let l = pick(LINES[m]);
    if (m === "sad" && Math.random() < 0.3 && S.setup.anti)
      l =
        "remember what we're running from: \"" +
        S.setup.anti.slice(0, 80) +
        (S.setup.anti.length > 80 ? "…" : "") +
        '"';
    return l.replace("{n}", S.pet.name);
  }
  function petSVG(m, lvl) {
    const col = {
      thriving: "#ffd23f",
      good: "#ff9ad0",
      meh: "#b49cff",
      sad: "#9fd8ff",
      sleepy: "#c6b8ff",
      ghost: "#e9e6f2",
    }[m];
    const eyes = {
      thriving:
        '<path d="M44 58q6-8 12 0M76 58q6-8 12 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/>',
      good: '<circle cx="50" cy="58" r="5" fill="#141217"/><circle cx="82" cy="58" r="5" fill="#141217"/><circle cx="52" cy="56" r="1.8" fill="#fff"/><circle cx="84" cy="56" r="1.8" fill="#fff"/>',
      meh: '<path d="M44 58h12M76 58h12" stroke="#141217" stroke-width="4" stroke-linecap="round"/>',
      sad: '<circle cx="50" cy="60" r="5" fill="#141217"/><circle cx="82" cy="60" r="5" fill="#141217"/><path d="M42 54l12-5M90 54l-12-5" stroke="#141217" stroke-width="3" stroke-linecap="round"/><path d="M48 68q-3 8 1 10q4-2 1-10z" fill="#4d7cff" stroke="#141217" stroke-width="1.5"/>',
      sleepy:
        '<path d="M44 60q6 5 12 0M76 60q6 5 12 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/>',
      ghost:
        '<circle cx="50" cy="58" r="6" fill="none" stroke="#141217" stroke-width="3"/><circle cx="82" cy="58" r="6" fill="none" stroke="#141217" stroke-width="3"/>',
    }[m];
    const mouth = {
      thriving:
        '<path d="M54 74q12 14 24 0z" fill="#141217"/><path d="M60 80q6 4 12 0" fill="#ff4fa3"/>',
      good: '<path d="M56 74q10 9 20 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/>',
      meh: '<path d="M58 77h16" stroke="#141217" stroke-width="4" stroke-linecap="round"/>',
      sad: '<path d="M56 80q10-9 20 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/>',
      sleepy: '<ellipse cx="66" cy="77" rx="5" ry="4" fill="#141217"/>',
      ghost: '<ellipse cx="66" cy="78" rx="6" ry="7" fill="#141217"/>',
    }[m];
    const body =
      m === "ghost"
        ? "M22 70c0-30 18-50 44-50s44 20 44 50v38l-11-8-11 8-11-8-11 8-11-8-11 8-11-8-11 8z"
        : "M66 22c28 0 46 22 46 50 0 26-18 38-46 38S20 98 20 72c0-28 18-50 46-50z";
    const extra =
      (lvl >= 5
        ? '<path d="M66 22c-4-10 2-16 8-18-2 6 0 10-8 18z" fill="#3ddc97" stroke="#141217" stroke-width="2.5"/>'
        : "") +
      (lvl >= 7
        ? '<path d="M44 26l6-14 8 10 8-12 8 12 8-10 6 14z" fill="#ffd23f" stroke="#141217" stroke-width="2.5" stroke-linejoin="round"/>'
        : "") +
      (m === "sleepy"
        ? '<text class="zz" x="100" y="30" font-family="Unbounded" font-weight="900" font-size="18" fill="#141217">z</text>'
        : "") +
      (m === "thriving"
        ? '<path d="M112 34l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff" stroke="#141217" stroke-width="2"/>'
        : "");
    const sc = lvl <= 2 ? 0.82 : lvl <= 4 ? 0.92 : 1;
    return `<svg viewBox="0 0 132 132" id="petSvg" role="img" aria-label="${esc(S.pet.name)} looks ${m}"><g class="bob" style="transform-box:fill-box"><g transform="translate(66 110) scale(${sc}) translate(-66 -110)"><ellipse cx="66" cy="114" rx="36" ry="6" fill="rgba(20,18,23,.18)"/>${extra}<path d="${body}" fill="${col}" stroke="#141217" stroke-width="3.5" ${m === "ghost" ? 'opacity=".85"' : ""}/><ellipse cx="44" cy="72" rx="7" ry="4" fill="#ff7aa8" opacity=".55"/><ellipse cx="88" cy="72" rx="7" ry="4" fill="#ff7aa8" opacity=".55"/>${eyes}${mouth}</g></g></svg>`;
  }
  let curLine = "";
  function rPet(fresh) {
    const m = mood(),
      L = lvlOf(S.xp).l;
    if (fresh || !curLine) curLine = petLine(m);
    $("#petCard").innerHTML =
      `${petSVG(m, L)}<div><div class="petname">${esc(S.pet.name)} · ${m === "ghost" ? "fading" : m}</div><div class="bub" id="bub">${esc(curLine)}</div><div class="vibe" title="today's vibe meter"><i style="width:${Math.round(progress() * 100)}%"></i></div><div class="lbl" style="color:#141217;margin-top:4px;font-weight:700">vibe meter ${Math.round(progress() * 100)}%</div></div>`;
    $("#petSvg").addEventListener("click", patPet);
  }
  function patPet() {
    const s = $("#petSvg");
    s.classList.remove("boing");
    void s.getBoundingClientRect();
    s.classList.add("boing");
    sfx.boing();
    buzz(10);
    S.pet.pats++;
    if (S.pet.pats >= 20) award("pet");
    curLine = pick([
      "hehe",
      "that tickles",
      "okay one more quest now?",
      "<3",
      "I needed that",
      "you're doing better than you think",
      "we got this",
    ]);
    $("#bub").textContent = curLine;
    if (S.pet.patDay !== today()) {
      S.pet.patDay = today();
      addXP(5, "pet pat");
    }
    save();
  }

  /* ---------- boss ---------- */
  function bossSVG(frac, dead) {
    const eye = dead
      ? '<path d="M30 40l10 10M40 40l-10 10M60 40l10 10M70 40l-10 10" stroke="#141217" stroke-width="4" stroke-linecap="round"/>'
      : '<path d="M28 38l14 6M72 38l-14 6" stroke="#141217" stroke-width="4" stroke-linecap="round"/><circle cx="36" cy="49" r="5" fill="#141217"/><circle cx="64" cy="49" r="5" fill="#141217"/>';
    const band =
      frac < 0.67 && !dead
        ? '<path d="M18 28l22 10M22 24l6 14" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M18 28l22 10" stroke="#141217" stroke-width="1.5" stroke-dasharray="2 3"/>'
        : "";
    const band2 =
      frac < 0.34 && !dead
        ? '<rect x="58" y="62" width="22" height="8" rx="3" fill="#fff" stroke="#141217" stroke-width="2" transform="rotate(-15 69 66)"/>'
        : "";
    return `<svg viewBox="0 0 100 100"><g ${dead ? 'opacity=".55" transform="rotate(12 50 60)"' : ""}><path d="M22 22l8 16M78 22l-8 16" stroke="#141217" stroke-width="7" stroke-linecap="round"/><path d="M22 22l8 16M78 22l-8 16" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/><path d="M50 22c26 0 38 20 38 42 0 20-14 28-38 28S12 84 12 64c0-22 12-42 38-42z" fill="#7b2cff" stroke="#141217" stroke-width="3.5"/>${eye}<path d="M34 70q16 ${dead ? "-6" : "-12"} 32 0" stroke="#141217" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 66l3 6 3-6M54 66l3 6 3-6" fill="#fff" stroke="#141217" stroke-width="1.2"/>${band}${band2}</g></svg>`;
  }
  const TAUNTS = [
    '"you\'ll start a new idea before you finish me."',
    '"lol. tomorrow, right?"',
    '"I\'ve beaten you before."',
    '"ten half-built apps can\'t be wrong."',
    '"go on, scroll a bit first."',
  ];
  const HURT = [
    '"okay that one hurt."',
    '"wait. you\'re actually doing this?"',
    '"…lucky hit."',
    '"I don\'t like this arc."',
  ];
  function rBoss() {
    const b = S.setup.boss;
    if (!b.name) {
      $("#bossCard").innerHTML =
        `<p class="lbl">no boss yet</p><h2>pick a one-month project to fight</h2><button class="b-sun" data-x="onboard">summon it</button>`;
      return;
    }
    const tot = b.steps.length || 1,
      left = b.steps.filter((x) => !x.done).length,
      dl = Math.ceil((pk(b.end) - pk(today())) / 864e5),
      dead = b.steps.length && !left;
    $("#bossCard").innerHTML =
      `<div class="bosshead"><div><div class="row"><span class="lbl">boss fight</span><span class="sp"></span><span class="chip" style="background:#141217;color:#fff;border-color:#141217">${dead ? "defeated" : dl >= 0 ? dl + "d left" : Math.abs(dl) + "d late"}</span></div><h2>${esc(b.name)}</h2></div>${bossSVG(left / tot, dead)}</div><div class="hp" id="hp"><i style="width:${(left / tot) * 100}%"></i></div><div class="row" style="margin-top:6px"><span class="lbl">HP ${left}/${tot}</span><span class="sp"></span><span class="lbl">${S.setup.year ? "mission: " + esc(S.setup.year) : ""}</span></div><div class="taunt">${dead ? '"gg. you won."' : esc(left / tot < 0.5 ? pick(HURT) : pick(TAUNTS))}</div><ul class="steps">${b.steps.map((x, i) => `<li class="${x.done ? "d" : ""}"><span class="sp">${esc(x.t)}</span><button class="hit" data-x="hit" data-i="${i}" ${x.done ? "disabled" : ""}>${x.done ? "hit ✓" : "strike"}</button></li>`).join("")}</ul>`;
  }

  /* ---------- loot ---------- */
  function roll() {
    const r = Math.random();
    if (r < 0.03) return { k: "leg", label: "legendary: +250 aura" };
    if (r < 0.13) return { k: "frz", label: "streak freeze" };
    if (r < 0.26) return { k: "mult", label: "2× aura all of tomorrow" };
    if (r < 0.62) {
      const pool = STK.map((s, i) => i).filter((i) => {
        const ra = STK[i][2];
        return (
          ra === "c" ||
          (ra === "r" && Math.random() < 0.5) ||
          (ra === "e" && Math.random() < 0.2) ||
          (ra === "l" && Math.random() < 0.06)
        );
      });
      const i = pick(pool);
      return { k: "stk", i, label: STK[i][0] + " sticker · " + RAR[STK[i][2]] };
    }
    if (r < 0.82) return { k: "card", label: pick(CARDS) };
    return { k: "xp", label: "+40 aura" };
  }
  function stkSVG(name, col) {
    const P = {
      star: '<path d="M50 8l12 26 28 3-21 19 6 28-25-14-25 14 6-28L10 37l28-3z"/>',
      heart: '<path d="M50 88S12 64 12 36a20 20 0 0 1 38-9 20 20 0 0 1 38 9c0 28-38 52-38 52z"/>',
      bolt: '<path d="M56 6L18 56h26l-8 38 40-52H50z"/>',
      leaf: '<path d="M18 82C14 40 44 14 86 14c2 42-24 72-68 68z"/><path d="M22 78L70 30" fill="none"/>',
      moon: '<path d="M66 10a40 40 0 1 0 24 62A34 34 0 0 1 66 10z"/>',
      cloud: '<path d="M28 76a18 18 0 0 1-2-36 24 24 0 0 1 46-6 20 20 0 0 1 4 42z"/>',
      flame:
        '<path d="M50 6c6 22 30 30 30 56a30 30 0 0 1-60 0c0-12 6-20 12-26 2 10 6 14 12 18-2-20 2-34 6-48z"/>',
      eye: '<path d="M6 50s16-28 44-28 44 28 44 28-16 28-44 28S6 50 6 50z"/><circle cx="50" cy="50" r="13" fill="#141217"/>',
      ghost:
        '<path d="M18 50a32 32 0 0 1 64 0v40l-10-8-11 8-11-8-11 8-11-8-10 8z"/><circle cx="38" cy="48" r="5" fill="#141217"/><circle cx="62" cy="48" r="5" fill="#141217"/>',
      rocket:
        '<path d="M50 6c18 12 22 34 16 56H34C28 40 32 18 50 6z"/><path d="M34 62L22 78l14-4M66 62l12 16-14-4"/><circle cx="50" cy="34" r="7" fill="#fff"/>',
      crown: '<path d="M12 74L16 30l20 20 14-28 14 28 20-20 4 44z"/>',
      gem: '<path d="M26 14h48l18 24-42 50L8 38z"/><path d="M8 38h84M38 14l-6 24 18 50 18-50-6-24" fill="none"/>',
    };
    return `<svg viewBox="0 0 100 100" fill="${col}" stroke="#141217" stroke-width="4" stroke-linejoin="round">${P[name]}</svg>`;
  }
  function openChest() {
    const it = roll();
    S.chest = null;
    S.loot.unshift({ k: it.k, label: it.label, i: it.i, date: today() });
    if (it.k === "leg") S.xp += 250;
    if (it.k === "xp") S.xp += 40;
    if (it.k === "frz") S.freezes = Math.min(3, S.freezes + 1);
    if (it.k === "mult") S.mult[add(today(), 1)] = 2;
    let dupe = false;
    if (it.k === "stk") {
      const n = STK[it.i][0];
      if (S.stickers[n]) {
        dupe = true;
        S.xp += 30;
      } else S.stickers[n] = today();
      if (Object.keys(S.stickers).length >= 12) award("stk12");
    }
    if (S.loot.length >= 10) award("loot10");
    save();
    sfx.chest();
    buzz([20, 30, 60]);
    confetti(it.k === "leg" || (it.k === "stk" && STK[it.i][2] !== "c") ? 150 : 60);
    const art =
      it.k === "stk"
        ? `<div style="width:150px;height:150px;margin:6px auto;animation:boing .6s">${stkSVG(STK[it.i][0], STK[it.i][1])}</div>`
        : "";
    open(
      `<p class="lbl" style="text-align:center;font-weight:700">${it.k === "leg" ? "LEGENDARY DROP" : "chest opened"}</p>${art}<h2 style="text-align:center;margin-top:8px">${esc(it.label)}</h2><p class="lbl" style="text-align:center">${dupe ? "dupe! converted to +30 aura." : it.k === "stk" ? "added to your sticker book." : it.k === "card" ? "saved to your wisdom cards." : "applied."}</p><button class="b-lime" style="width:100%;margin-top:12px" data-x="close">let's gooo</button>`,
    );
    render();
  }

  /* ---------- missed-day confrontation ---------- */
  let gapDays = [];
  function confront() {
    const y = add(today(), -1);
    if (S.confronted === today() || !S.setup.done || closed(today())) return;
    const lc = lastClosed();
    if (!lc || closed(y) || S.frozen.includes(y)) return;
    gapDays = [];
    let k = y;
    while (k > lc && !closed(k) && !S.frozen.includes(k)) {
      gapDays.push(k);
      k = add(k, -1);
    }
    let prev = 0;
    k = lc;
    while (closed(k) || S.frozen.includes(k)) {
      prev++;
      k = add(k, -1);
    }
    S.confronted = today();
    save();
    if (!prev) return;
    const can = S.freezes >= gapDays.length;
    sfx.sad();
    open(
      `<div style="width:110px;margin:0 auto">${petSVG("sad", lvlOf(S.xp).l)}</div><p class="lbl" style="text-align:center">${esc(S.pet.name)} waited ${gapDays.length === 1 ? "all of yesterday" : gapDays.length + " days"}. your ${prev}-day streak is about to break.</p><h2 style="text-align:center">the bad ending, in your words:</h2><p style="font-size:18px;white-space:pre-wrap;text-align:center">${esc(S.setup.anti || "you never wrote it. do that today.")}</p><div class="f">${can ? `<button class="b-lime" style="width:100%" data-x="freeze">spend ${gapDays.length} freeze${gapDays.length > 1 ? "s" : ""} · keep ${prev} day${prev > 1 ? "s" : ""}</button>` : ""}<button style="width:100%;margin-top:10px;background:transparent;color:#f4f1ff" data-x="reset">${can ? "let it break" : "start a new streak today"}</button></div>`,
      "dark",
      true,
    );
  }

  /* ---------- onboarding ---------- */
  function onboard() {
    const s = S.setup;
    open(
      `<h2>let's set up your game</h2><p class="lbl">short and honest beats complete. you can edit all of it later.</p>
 <div class="f"><label class="lbl">name your pet (it lives on your progress)</label><input id="o_pet" value="${esc(S.pet.name)}"></div>
 <div class="f"><label class="lbl">the bad ending · the life I refuse</label><textarea id="o_anti">${esc(s.anti)}</textarea></div>
 <div class="f"><label class="lbl">the good ending · what I'm building toward</label><textarea id="o_vis">${esc(s.vision)}</textarea></div>
 <div class="f"><label class="lbl">identity</label><input id="o_id" value="${esc(s.identity)}"></div>
 <div class="f"><label class="lbl">one-year mission (only one)</label><input id="o_year" value="${esc(s.year)}"></div>
 <div class="f"><label class="lbl">the boss · one-month project</label><input id="o_boss" value="${esc(s.boss.name)}" placeholder="ship the app to 10 real users"></div>
 <div class="f"><label class="lbl">boss steps, one per line (3–8). each one is a hit.</label><textarea id="o_steps">${esc(s.boss.steps.map((x) => x.t).join("\n"))}</textarea></div>
 <div class="f"><label class="lbl">boss deadline</label><input type="date" id="o_end" value="${esc(s.boss.end)}"></div>
 <div class="f"><label class="lbl">today's 2–3 main quests, one per line</label><textarea id="o_lev">${esc(
   day()
     .levers.filter((x) => x.t.trim())
     .map((x) => x.t)
     .join("\n"),
 )}</textarea></div>
 <button class="b-lime" style="width:100%;margin-top:14px" data-x="onb">${s.done ? "save" : "start the game"}</button>${s.done ? '<button class="b-flat" style="width:100%;margin-top:8px" data-x="close">cancel</button>' : ""}`,
      "",
      !s.done,
    );
  }

  /* ---------- excavation ---------- */
  let excI = 0;
  function exc() {
    const q = EXC[excI],
      a = S.exc.answers[excI] || "";
    open(
      `<div class="row"><span class="lbl">${q[0] === "m" ? "morning dig" : "evening synthesis"} · ${excI + 1}/${EXC.length}</span><span class="sp"></span><button class="b-flat" data-x="excClose" style="min-height:36px">save & exit</button></div><div class="prog"><i style="width:${(excI / EXC.length) * 100}%"></i></div><h2 style="font-size:20px">${esc(q[1])}</h2><p class="lbl">write it yourself. no AI for this part. nobody else sees it.</p><textarea id="excA" style="min-height:150px">${esc(a)}</textarea><div class="row" style="margin-top:12px">${excI ? '<button class="b-flat" data-x="excPrev">back</button>' : ""}<span class="sp"></span><button class="b-blue" data-x="excNext">${excI === EXC.length - 1 ? "finish" : "next"}</button></div>`,
      "",
      true,
    );
  }
  function excStore() {
    const t = $("#excA");
    if (t) S.exc.answers[excI] = t.value;
    save();
  }

  /* ---------- letter ---------- */
  function letterOpen() {
    const L = S.letter;
    return L && today() >= L.opens;
  }
  function rLetter() {
    const L = S.letter,
      g = $("#letterGame"),
      t = $("#letterCard");
    if (!L) {
      g.innerHTML = `<h3>letter to future you</h3><p style="margin:6px 0 10px">write to the you who beat this boss. it gets sealed and only opens on the deadline.</p><button class="b-pink" data-x="letterWrite">write it</button>`;
      t.innerHTML = "";
      return;
    }
    const dl = Math.ceil((pk(L.opens) - pk(today())) / 864e5);
    if (!letterOpen()) {
      g.innerHTML = `<div class="row"><h3>sealed letter</h3><span class="sp"></span><span class="chip">opens in ${dl}d</span></div><p style="margin:6px 0 0">written ${esc(fmt(L.written))}. no peeking. that's the point.</p>`;
      t.innerHTML = "";
      return;
    }
    g.innerHTML = `<h3>your letter</h3><p style="white-space:pre-wrap;margin:8px 0 10px">${esc(L.text)}</p><button class="b-pink" data-x="letterWrite">write the next one</button>`;
    t.innerHTML = L.read
      ? ""
      : `<section class="card env tilt2"><div class="row"><div class="sp"><h3>a letter just unsealed</h3><div style="font-size:14px">past you wrote this on ${esc(fmt(L.written))}</div></div><button class="b-pink" data-x="letterRead">open</button></div></section>`;
  }

  /* ---------- wrapped ---------- */
  let stI = 0,
    stT = null,
    stSlides = [];
  function wrapped() {
    const ks = [...Array(7)].map((_, i) => add(today(), -6 + i));
    const ds = ks.map((k) => S.days[k]).filter(Boolean);
    const lev = ds.reduce((a, d) => a + d.levers.filter((x) => x.done && x.t.trim()).length, 0),
      pings = ds.reduce((a, d) => a + Object.keys(d.pings).length, 0),
      cl = ds.filter((d) => d.close),
      want = cl.filter((d) => d.close.dir === "Want").length,
      perf = ds.filter((d) => d.perfect).length;
    const alive = cl.map((d) => d.close.alive).filter(Boolean);
    const best = alive.length ? alive[alive.length - 1] : "";
    const moods = cl.map((d) => d.close.mood).filter(Boolean);
    const avg = moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : 0;
    const b = S.setup.boss,
      hits = b.steps.filter((x) => x.done).length;
    stSlides = [
      [
        "#7b2cff",
        `<p>this is your week.</p><h2>${esc(S.pet.name)} kept notes.</h2><div style="width:160px">${petSVG(cl.length >= 4 ? "thriving" : cl.length >= 1 ? "good" : "sad", lvlOf(S.xp).l)}</div>`,
      ],
      [
        "#ff4fa3",
        `<p>main quests cleared</p><div class="k" style="color:#c6ff3d">${lev}</div><p>${lev >= 10 ? "that's actual momentum." : lev >= 4 ? "solid. now make it boring and repeatable." : "small number. honest number. next week is a new run."}</p>`,
      ],
      [
        "#4d7cff",
        `<p>days you chose the good ending</p><div class="k" style="color:#ffd23f">${want}<span style="font-size:.4em">/7</span></div><p>${cl.length ? `you closed ${cl.length} day${cl.length > 1 ? "s" : ""} and had ${perf} perfect one${perf === 1 ? "" : "s"}.` : "you didn't close any days. that's the whole game, honestly."}</p>`,
      ],
      [
        "#ff7a2f",
        `<p>your most alive moment</p><h2>${best ? "“" + esc(best) + "”" : "not logged yet. go find one."}</h2><p>${avg ? `average vibe: ${avg.toFixed(1)}/5` : ""}</p>`,
      ],
      [
        "#141217",
        `<p>the boss</p><h2>${b.name ? esc(b.name) : "no boss yet"}</h2><div class="k" style="color:#ff4fa3">${hits}<span style="font-size:.4em">/${b.steps.length || 0} hits</span></div><p>${pings} reality checks answered. streak: ${streak()}.</p>`,
      ],
      [
        "#3ddc97",
        `<p style="color:#141217">your aura card</p><h2 style="color:#141217">lv ${lvlOf(S.xp).l} · ${esc(title(lvlOf(S.xp).l))}</h2><p style="color:#141217">${S.xp} aura · best streak ${Math.max(S.best, streak())} · ${Object.keys(S.stickers).length}/12 stickers</p><button class="b-sun" data-x="shareCard" style="align-self:flex-start">copy my aura card</button>`,
      ],
    ];
    stI = 0;
    $("#story").classList.remove("hide");
    slide();
  }
  function slide() {
    clearTimeout(stT);
    const [bg, html] = stSlides[stI];
    const st = $("#story");
    st.style.background = bg;
    st.innerHTML = `<div class="bars">${stSlides.map((_, i) => `<i class="${i < stI ? "done" : i === stI ? "cur" : ""}"><b></b></i>`).join("")}</div><button class="x" data-x="storyX">close</button><div class="sc">${html}</div>`;
    sfx.pop();
    if (stI < stSlides.length - 1)
      stT = setTimeout(() => {
        stI++;
        slide();
      }, 5000);
  }
  $("#story").addEventListener("click", (e) => {
    if (e.target.closest("[data-x]")) return;
    const left = e.clientX < innerWidth / 3;
    stI = Math.max(0, Math.min(stSlides.length - 1, stI + (left ? -1 : 1)));
    slide();
  });

  /* ---------- render ---------- */
  function rHud() {
    const s = streak();
    $("#streakN").textContent = s;
    $("#flame").classList.toggle("cold", !closed(today()));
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
  function missing() {
    const d = day(),
      m = [];
    const lv = d.levers.filter((x) => x.t.trim());
    const un = lv.filter((x) => !x.done).length;
    if (lv.length < 2) m.push(`add ${2 - lv.length} more main quest${lv.length === 1 ? "" : "s"}`);
    else if (un) m.push(`${un} main quest${un > 1 ? "s" : ""}`);
    const p = Object.keys(d.pings).length;
    if (p < 3) m.push(`${3 - p} reality check${3 - p > 1 ? "s" : ""}`);
    if (!d.close) m.push("the vibe check at night");
    return m;
  }
  function rNear() {
    const d = day(),
      m = missing(),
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
  const CHK =
    '<svg viewBox="0 0 24 24" fill="none" stroke="#141217" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  function rLevers() {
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
  function rSide() {
    const d = day(),
      q = SIDE[hash(today()) % SIDE.length];
    $("#sideCard").innerHTML =
      `<div class="row"><span class="lbl">side quest of the day · +25 aura</span><span class="sp"></span>${d.side ? '<span class="chip" style="background:#c6ff3d;color:#141217">done</span>' : ""}</div><h3 style="font-size:17px;margin:8px 0 10px;text-wrap:balance">${esc(q)}</h3>${d.side ? "" : '<button class="b-sun" data-x="side">did it</button>'}`;
  }
  const drafts = {};
  function rPings() {
    const d = day(),
      hm = nowHM(),
      n = Object.keys(d.pings).length;
    const c = $("#comboL");
    c.textContent = `combo ×${n}`;
    c.classList.toggle("hide", n < 2);
    $("#pings").innerHTML = SLOTS.map(([t, q]) => {
      const a = d.pings[t],
        due = hm >= t;
      return `<div class="ping ${a ? "ans" : due ? "due" : "lock"}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="t">${t}</span><div class="sp"><div style="font-weight:500">${esc(q)}</div>${a ? `<div class="a">${esc(a)}</div>` : due ? `<div class="row" style="margin-top:8px;flex-wrap:nowrap"><input data-pg="${t}" value="${esc(drafts[t] || "")}" placeholder="one honest line"><button class="b-pink" data-x="ping" data-t="${t}">log</button></div>` : '<div class="a">unlocks at ' + t + "</div>"}</div></div></div>`;
    }).join("");
  }
  const FACES = [
    ["M8 16q4-4 8 0", "awful"],
    ["M8 15.5q4-2 8 0", "meh"],
    ["M8 15h8", "okay"],
    ["M8 14.5q4 2.5 8 0", "good"],
    ["M7.5 14q4.5 5 9 0z", "amazing"],
  ];
  const face = (i) =>
    `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="${["#9fd8ff", "#b49cff", "#ffd23f", "#ff9ad0", "#c6ff3d"][i]}" stroke="#141217" stroke-width="1.8"/><circle cx="9" cy="10" r="1.3" fill="#141217"/><circle cx="15" cy="10" r="1.3" fill="#141217"/><path d="${FACES[i][0]}" stroke="#141217" stroke-width="1.8" fill="${i === 4 ? "#141217" : "none"}" stroke-linecap="round"/></svg>`;
  let pickDir = null,
    pickMood = 0,
    coachText = "";
  function rClose() {
    const d = day(),
      c = $("#closeCard");
    if (d.close) {
      const tl = day(add(today(), 1)).levers.filter((x) => x.t.trim());
      const lab = { Want: "main character", Drifting: "npc mode", Hate: "villain arc" }[
        d.close.dir
      ];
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
  async function rCoach() {
    const box = $("#coachBox");
    if (!box) return;
    const sample = await claude_use("sample");
    if (!sample || !$("#coachBox")) {
      return;
    }
    $("#coachBox").innerHTML =
      `<button class="b-blue" style="margin-top:12px;width:100%" data-x="coach">ask the coach one hard question</button>${coachText ? `<div class="coach">${esc(coachText)}</div>` : ""}`;
  }
  function rChest() {
    const c = $("#chestCard");
    if (!S.chest) {
      c.innerHTML = "";
      return;
    }
    const ready = today() >= S.chest.opens;
    c.innerHTML = `<section class="card chest tilt2"><svg class="${ready ? "wiggle" : ""}" viewBox="0 0 48 48"><rect x="6" y="18" width="36" height="24" rx="4" fill="#ff4fa3" stroke="#141217" stroke-width="2.5"/><path d="M6 22a10 10 0 0 1 10-10h16a10 10 0 0 1 10 10v2H6z" fill="#7b2cff" stroke="#141217" stroke-width="2.5"/><rect x="21" y="20" width="6" height="9" rx="2" fill="#ffd23f" stroke="#141217" stroke-width="2"/></svg><div class="sp"><b class="u" style="font-size:15px">${ready ? "your chest is ready" : "chest locked till tomorrow"}</b><div style="font-size:14px">${ready ? "stickers, freezes, 2× aura… or a legendary." : "earned by a perfect day. come back tomorrow."}</div></div>${ready ? '<button class="b-pink" data-x="chest">open</button>' : ""}</section>`;
  }
  function rGame() {
    const s = S.setup;
    $("#antiBig").textContent =
      s.anti || "not written yet. this is the most important line in the app.";
    $("#visBig").textContent = s.vision || "not written yet.";
    const comps = [
      ["identity", "identity", "who plays", s.identity],
      ["enemy", "the enemy", "the pattern running things", s.enemy],
      ["year", "one-year mission", "the main storyline", s.year],
      ["rules", "the rules", "what you won't break", s.rules],
      ["anti", "bad ending", "edit", s.anti],
      ["vision", "good ending", "edit", s.vision],
    ];
    $("#comps").innerHTML =
      `<div class="row"><h3>your build</h3><span class="sp"></span><button class="b-flat" data-x="onboard" style="min-height:36px">edit boss</button></div>` +
      comps
        .map(
          ([k, n, t, v]) =>
            `<div class="comp"><div class="row"><h4>${n}</h4><span class="tag">${t}</span><span class="sp"></span><button class="b-flat" style="min-height:34px;padding:0 10px;font-size:13px" data-x="edit" data-k="${k}">edit</button></div><p class="${v ? "" : "empty"}">${esc(v || "empty")}</p></div>`,
        )
        .join("");
    const n = Object.keys(S.exc.answers).filter((k) => S.exc.answers[k]?.trim()).length;
    $("#excL").textContent = S.exc.done
      ? `done ${fmt(S.exc.done)}. redo it whenever things feel stuck. your odisha break is a good window.`
      : `${n}/${EXC.length} answered · +200 aura · about 45 minutes, by hand. the deepest quest in the game.`;
    $("#excBtn").textContent =
      n && !S.exc.done ? "keep digging" : S.exc.done ? "review answers" : "start digging";
  }
  function rGraph() {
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
  const gObs = new ResizeObserver(() => rGraph());
  gObs.observe($("#graph"));
  function rLog() {
    const ks = Object.keys(S.days).filter(closed);
    const perf = ks.filter((k) => S.days[k].perfect).length;
    const dirs = { Want: 0, Hate: 0, Drifting: 0 };
    ks.forEach((k) => (dirs[S.days[k].close.dir] = (dirs[S.days[k].close.dir] || 0) + 1));
    const invested = Math.max(1, Math.round((pk(today()) - pk(S.created)) / 864e5) + 1);
    $("#stats").innerHTML = [
      ["streak", streak()],
      ["best", Math.max(S.best, streak())],
      ["perfect", perf],
      ["closed", ks.length],
      ["invested", invested + "d"],
      ["aura", S.xp],
    ]
      .map(
        ([a, b]) =>
          `<div class="stat"><div class="lbl">${a}</div><div class="num">${b}</div></div>`,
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
      else if (S.days[k]?.perfect) c = "p";
      else if (closed(k)) c = "c";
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
    $("#syncL").textContent = syncState + " export a backup now and then.";
  }
  const LOCK =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    UNLOCK =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/></svg>';
  function rIdeas() {
    const b = S.setup.boss,
      won = b.steps.length && b.steps.every((x) => x.done);
    $("#ideaRule").textContent = won
      ? "boss defeated. your ideas are free. pick ONE as the next boss."
      : `no new builds until "${b.name || "your boss"}" is beaten. locking an idea up earns aura. busting one out early costs you.`;
    $("#ideaN").textContent =
      `${S.ideas.length} locked${S.broke ? ` · jailbreaks: ${S.broke}` : ""}`;
    $("#ideas").innerHTML = S.ideas.length
      ? S.ideas
          .map(
            (x, i) =>
              `<div class="idea"><span class="lk">${won || x.free ? UNLOCK : LOCK}</span><div class="sp"><b>${esc(x.t)}</b>${x.w ? `<small>${esc(x.w)}</small>` : ""}<small>locked ${esc(fmt(x.d))}</small></div>${!won && !x.free ? `<button class="b-flat" style="min-height:36px;font-size:13px" data-x="early" data-i="${i}">bust out</button>` : ""}</div>`,
          )
          .join("")
      : '<p class="lbl">empty. self-control arc.</p>';
  }
  function render() {
    rHud();
    rPet();
    rChest();
    rLetter();
    rBoss();
    rNear();
    rLevers();
    rSide();
    rPings();
    rClose();
    rGame();
    rLog();
    rIdeas();
  }

  /* ---------- celebrations ---------- */
  function levelUp(l) {
    confetti(110);
    sfx.up();
    buzz([30, 40, 30, 40, 60]);
    open(
      `<p class="lbl" style="text-align:center;font-weight:700">LEVEL UP</p><div class="big">${l}</div><h2 style="text-align:center">you're now: ${esc(title(l))}</h2><div style="width:120px;margin:0 auto">${petSVG("thriving", l)}</div><p class="lbl" style="text-align:center">${l === 5 ? esc(S.pet.name) + " grew a sprout!" : l === 7 ? esc(S.pet.name) + " got a crown!" : l < 5 ? "reach level 5 to evolve " + esc(S.pet.name) + "." : "next title at level " + (l + 1) + "."}</p><button class="b-lime" style="width:100%;margin-top:12px" data-x="close">we move</button>`,
    );
  }

  /* ---------- capabilities ---------- */
  const capCache = {};
  function claude_use(n) {
    if (!window.claude || typeof window.claude.use !== "function") return Promise.resolve(null);
    return capCache[n] || (capCache[n] = window.claude.use(n).catch(() => null));
  }

  /* ---------- events ---------- */
  document.querySelectorAll("nav.tabs button").forEach((b) =>
    b.addEventListener("click", () => {
      document
        .querySelectorAll("nav.tabs button")
        .forEach((x) => x.classList.toggle("on", x === b));
      ["today", "game", "log", "ideas"].forEach((v) =>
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
  $("#excBtn").addEventListener("click", () => {
    excI = S.exc.done
      ? 0
      : Math.min(
          EXC.length - 1,
          Object.keys(S.exc.answers).filter((k) => S.exc.answers[k]?.trim()).length,
        );
    exc();
  });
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
  $("#expBtn").addEventListener("click", async () => {
    const data = JSON.stringify(S, null, 1);
    const dl = await claude_use("downloads");
    try {
      if (dl) {
        await dl.save({ filename: `stakes-backup-${today()}.json`, data });
        toast("backup saved");
        return;
      }
    } catch (e) {}
    try {
      await navigator.clipboard.writeText(data);
      toast("backup copied");
    } catch (e) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      a.download = `stakes-backup-${today()}.json`;
      a.click();
    }
  });
  $("#impF").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const o = JSON.parse(await f.text());
      if (!o || !o.days) throw 0;
      S = norm(o);
      save();
      render();
      toast("backup restored");
    } catch (err) {
      toast("that file isn't a stakes backup", true);
    }
    e.target.value = "";
  });

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-x]");
    if (!b) return;
    const x = b.dataset.x,
      d = day();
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
      pickMood = +b.dataset.m;
      document.querySelectorAll(".moods button").forEach((y) => y.classList.toggle("on", y === b));
      sfx.pop();
    }
    if (x === "dir") {
      pickDir = b.dataset.d;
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
      pickDir = null;
      pickMood = 0;
      addXP(40, "day closed");
      award("close1");
      const s = streak();
      S.best = Math.max(S.best, s);
      if (s && s % 7 === 0) {
        S.freezes = Math.min(3, S.freezes + 1);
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
      if (first) {
        S.xp += 10;
        setTimeout(() => {
          confetti(80);
          sfx.up();
          open(
            `<div style="width:140px;margin:0 auto">${petSVG("thriving", 1)}</div><h2 style="text-align:center">meet ${esc(S.pet.name)}</h2><p style="text-align:center">${esc(S.pet.name)} lives on your progress. clear quests and it thrives. ghost it and it fades. no pressure. (a little pressure.)</p><button class="b-lime" style="width:100%" data-x="close">hi ${esc(S.pet.name)}</button>`,
          );
        }, 300);
      }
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
      curLine = "phew. thank you for coming back.";
      save();
      render();
    }
    if (x === "reset") {
      close();
      toast("new streak. day one starts now.", true);
      curLine = "okay. fresh start. I'm with you.";
      render();
    }
    if (x === "excNext") {
      excStore();
      if (excI < EXC.length - 1) {
        excI++;
        exc();
      } else {
        if (!S.exc.done) {
          S.exc.done = today();
          addXP(200, "excavation complete");
          award("exc");
          confetti(120);
          const a = S.exc.answers;
          if (!S.setup.anti && a[16]) S.setup.anti = a[16];
          if (!S.setup.vision && a[17]) S.setup.vision = a[17];
          if (!S.setup.enemy && a[15]) S.setup.enemy = a[15];
          if (!S.setup.year && a[18]) S.setup.year = a[18];
          if (a[12]) S.setup.identity = a[12].split("\n")[0];
        }
        save();
        close();
        render();
      }
    }
    if (x === "excPrev") {
      excStore();
      excI--;
      exc();
    }
    if (x === "excClose") {
      excStore();
      close();
      render();
    }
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
    if (x === "storyX") {
      clearTimeout(stT);
      $("#story").classList.add("hide");
    }
    if (x === "shareCard") {
      const L = lvlOf(S.xp);
      const txt = `my stakes aura card\nlv ${L.l} · ${title(L.l)}\n${S.xp} aura · ${streak()}-day streak (best ${Math.max(S.best, streak())})\nboss: ${S.setup.boss.name || "tbd"} · ${S.setup.boss.steps.filter((s) => s.done).length}/${S.setup.boss.steps.length} hits\n${Object.keys(S.stickers).length}/12 stickers · pet: ${S.pet.name}`;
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
            coachText = text;
            const c = $(".coach");
            if (c) c.textContent = text;
            else b.insertAdjacentHTML("afterend", `<div class="coach">${esc(text)}</div>`);
          },
        });
        coachText = r.text;
      } catch (err) {
        toast(
          err && err.code === "rate_limited" ? "coach is busy, try later" : "coach unavailable",
          true,
        );
      }
      rCoach();
    }
  });
  function checkPerfect() {
    const d = day();
    if (d.perfect || missing().length) return;
    d.perfect = true;
    addXP(50, "PERFECT DAY");
    S.chest = { earned: today(), opens: add(today(), 1) };
    const p = Object.values(S.days).filter((y) => y.perfect).length;
    if (p >= 3) award("p3");
    if (p >= 10) award("p10");
    confetti(120);
    sfx.up();
    setTimeout(() => toast("chest earned · opens tomorrow"), 1200);
  }

  /* ---------- boot ---------- */
  render();
  if (!S.setup.done) onboard();
  else {
    confront();
    if (letterOpen() && !S.letter.read) $("#dotToday").classList.remove("hide");
  }
  setInterval(() => {
    const a = document.activeElement;
    if (!a || !a.dataset || a.dataset.pg === undefined) {
      rPings();
      rNear();
    }
  }, 60000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && $("#ov").classList.contains("hide")) {
      render();
      rPet(true);
      if (S.setup.done) confront();
    }
  });
  try {
    if ("serviceWorker" in navigator && location.protocol === "https:")
      navigator.serviceWorker.register("sw.js").catch(() => {});
  } catch (e) {}

  (async () => {
    const db = await claude_use("db"),
      user = await claude_use("user");
    if (!db || !user) return;
    try {
      const id = await user.id();
      if (!id) return;
      cloud = db.doc("data/users/" + id + "/stakes");
      const t = setTimeout(() => {
        syncState = "saved on this device. account sync not reachable yet.";
        rLog();
      }, 10000);
      const snap = await cloud.get();
      clearTimeout(t);
      if (snap.exists) {
        const o = snap.data();
        if (o.at > S.at) {
          try {
            S = norm(JSON.parse(o.json));
            localStorage.setItem(KEY, JSON.stringify(S));
          } catch (e) {}
          if (
            S.setup.done &&
            !$("#ov").classList.contains("hide") &&
            $("#sheet").innerHTML.includes("set up your game")
          )
            close();
          render();
          if (S.setup.done) confront();
        } else if (o.at < S.at) push();
      } else if (S.at) push();
      syncState = "synced to your account, so it follows you across devices.";
      rLog();
    } catch (e) {
      cloud = null;
    }
  })();
}
