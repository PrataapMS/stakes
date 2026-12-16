// Store images from the real app: phone screenshots, the 512 px icon and the 1024 × 500 feature
// graphic, written to fastlane/metadata/android/en-US/images/. Needs `npm run dev` running.
// Usage: node tools/shots.mjs [baseURL]
import { chromium } from "@playwright/test";
import { copyFileSync, mkdirSync } from "node:fs";

const BASE = process.argv[2] || "http://localhost:5173/";
const OUT = "fastlane/metadata/android/en-US/images";
mkdirSync(OUT + "/phoneScreenshots", { recursive: true });

// A phone at 1080 × 2160: a 2:1 shot, the long side at most twice the short one.
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 412, height: 824 },
  deviceScaleFactor: 1080 / 412,
  isMobile: true,
  hasTouch: true,
  colorScheme: "light",
});
// Fix the clock at 18:00 today so the shots look like an evening check-in.
await ctx.addInitScript(() => {
  const R = Date,
    n = new R(),
    t = new R(n);
  t.setHours(18, 0, 0, 0);
  const off = t - n;
  class D extends R {
    constructor(...a) {
      if (a.length) super(...a);
      else super(R.now() + off);
    }
    static now() {
      return R.now() + off;
    }
  }
  window.Date = D;
});
const page = await ctx.newPage();
await page.goto(BASE);

// Onboard: body + mind, bouncing back, a normal day.
await page.click("[data-x=obStart]");
await page.click("[data-x=obArea][data-a=body]");
await page.click("[data-x=obArea][data-a=mind]");
await page.click("[data-x=obNext]");
await page.click("[data-x=obLevel][data-l=bouncing]");
await page.click("[data-x=obChrono][data-c=normal]");
await page.waitForSelector("#sheet .obt");
await page.click("[data-x=obNext]");
await page.fill("#ob_name", "Pip");
await page.click("[data-x=obDone]");

// Six weeks of believable history: most days most habits, weekends weaker, evenings mostly.
await page.evaluate(() => {
  const S = JSON.parse(localStorage.getItem("stakes.v1"));
  const D = S.daily;
  const day = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  };
  const key = (d) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  D.profile.since = key(day(42));
  D.habits.forEach((h) => (h.created = key(day(42))));
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let n = 1; n <= 42; n++) {
    const d = day(n),
      wkend = d.getDay() === 0 || d.getDay() === 6;
    const c = (D.checks[key(d)] = {});
    let all = true;
    // The last two weeks always pass, so the streak and the boss have something to show.
    const keep = n <= 14 ? Math.ceil(D.habits.length * 0.75) : 0;
    D.habits.forEach((h, i) => {
      if (i < keep || rnd() < (wkend ? 0.55 : 0.88) - i * 0.04) {
        const at = new Date(d);
        at.setHours(rnd() < 0.7 ? 20 : 8, Math.floor(rnd() * 59));
        c[h.id] = { s: "done", at: at.getTime(), x: 1 };
      } else all = false;
    });
    if (all) D.perf[key(d)] = 1;
  }
  S.xp = 1840;
  S.best = 19;
  D.resetSeen = true; // keep the day-3 reset prompt out of the shots
  D.lvPaid = 6;
  D.ledger.push({ d: key(day(1)), n: 240, r: "history" });
  localStorage.setItem("stakes.v1", JSON.stringify(S));
});
await page.reload();
for (let i = 0; i < 4; i++) {
  await page.waitForTimeout(800);
  const c = page.locator(
    "#ov:not(.hide) #sheet [data-x=close], #ov:not(.hide) #sheet [data-x=reset]",
  );
  if (await c.count()) await c.first().click();
  else break;
}
await page.locator("#hlist .hb").nth(0).click();
await page.locator("#hlist .hb").nth(1).click();
await page.waitForTimeout(1500);
for (let i = 0; i < 3; i++) {
  const c = page.locator("#ov:not(.hide) #sheet [data-x=close]");
  if (await c.count()) await c.first().click();
  await page.waitForTimeout(500);
}
await page.addStyleTag({ content: ".toast,#toasts{display:none!important}" });

const shot = async (n) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/phoneScreenshots/${n}.png` });
  console.log(`phoneScreenshots/${n}.png`);
};
const tab = (v) => page.click(`nav.tabs [data-v=${v}]`);
// Scroll a card to the top, clear of the sticky HUD.
const top = (sel) =>
  page.locator(sel).evaluate((e) => {
    const hud = document.querySelector(".hud").offsetHeight;
    scrollTo(0, e.getBoundingClientRect().top + scrollY - hud - 12);
  });

await page.evaluate(() => scrollTo(0, 0));
await shot(1); // Today: pet, habits
await top("#hbossCard");
await shot(2); // boss, tasks, bounties
await tab("habits");
await page.evaluate(() => scrollTo(0, 0));
await shot(3); // progress tiles and trend
await top("#progCard h4.ch:nth-of-type(2)");
await shot(4); // weekday and hours
await top("#gridCard");
await shot(5); // monthly grid
await top("#insCard");
await shot(6); // heatmap and insights
await page.click("#progCard [data-x=wrOpen][data-k=week]");
await page.waitForSelector("#sheet .wraps img");
await shot(7); // Wrapped
await page.click("#sheet [data-x=close]");
await tab("log");
await top("#shopCard");
await shot(8); // shop

// Feature graphic: 1024 × 500, the brand stickers and one line.
const fg = await browser.newPage({ viewport: { width: 1024, height: 500 } });
await fg.goto(BASE + "privacy.html"); // any same-origin HTML page, so the icon loads
await fg.setContent(`<html><head><style>
@font-face{font-family:Unbounded;font-weight:500 900;src:url(${BASE}fonts/unbounded.woff2) format("woff2")}
@font-face{font-family:"DM Sans";font-weight:400 700;src:url(${BASE}fonts/dm-sans.woff2) format("woff2")}
</style></head>
<body style="margin:0;width:1024px;height:500px;background:#c6ff3d;display:flex;align-items:center;gap:48px;padding:0 64px;box-sizing:border-box;font-family:'DM Sans',sans-serif;color:#141217">
<img src="${BASE}icon.svg" width="260" height="260" style="border:6px solid #141217;border-radius:56px;background:#fff">
<div><div style="font:900 96px Unbounded,sans-serif;letter-spacing:-2px">stakes</div>
<div style="font-size:40px;font-weight:700;line-height:1.2;margin-top:12px">habits as a game.<br>streaks, a pet, a boss.</div>
<div style="font-size:26px;margin-top:18px">no account · no ads · works offline</div></div></body></html>`);
await fg.evaluate(() => document.fonts.ready);
await fg.screenshot({ path: `${OUT}/featureGraphic.png` });
console.log("featureGraphic.png");
copyFileSync("icon-512.png", `${OUT}/icon.png`);
console.log("icon.png");
await browser.close();
