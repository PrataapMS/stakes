// End-to-end smoke test: onboarding -> quests -> boss hit -> reality checks -> side quest
// -> night vibe check -> perfect day -> chest opens the next day. Fails on any page error.
const { test, expect } = require("@playwright/test");

/** Freeze "now" at a given local hour, offset by whole days. */
function clockScript(hour, dayOffset = 0) {
  return `(() => {
    const R = Date; const n = new R(); const t = new R(n); t.setHours(${hour}, 0, 0, 0);
    const off = t - n + ${dayOffset} * 864e5;
    class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); }
      static now() { return R.now() + off; } }
    window.Date = D;
  })();`;
}

async function dismissModals(page) {
  for (let i = 0; i < 4; i++) {
    await page.waitForTimeout(900);
    const close = page.locator("#ov:not(.hide) #sheet [data-x=close]");
    if (await close.count()) await close.first().click();
    else break;
  }
}

test("a full perfect day earns a chest that opens tomorrow", async ({ browser }) => {
  const errors = [];
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(22));
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/");

  // New players land in habit onboarding; this test takes the full-reset path instead.
  await page.click("[data-x=obReset]");
  await page.fill("#o_pet", "Bloop");
  await page.fill("#o_anti", "Still a senior dev in 5 years with ten half-built apps.");
  await page.fill("#o_vis", "Architect who ships products people pay for.");
  await page.fill("#o_boss", "Ship Unit Watch to 10 real users");
  await page.fill("#o_steps", "Fix install flow\nDeploy to Netlify\nInvite 10 users");
  await page.fill("#o_lev", "Write design doc\nFix the install bug");
  await page.click("[data-x=onb]");
  // Meet the pet, then turn down the offer to make the quests daily habits.
  await page.click("#sheet [data-x=sgOffer]");
  await expect(page.locator("#sheet")).toContainText("make them daily?");
  await page.click("#sheet [data-x=sgNo]");
  await dismissModals(page);

  await page.click('[data-x=lev][data-i="0"]');
  await dismissModals(page);
  await page.click('[data-x=hit][data-i="0"]');
  await dismissModals(page);
  await expect(page.locator("#bossCard")).toContainText("HP 2/3");

  for (const t of ["11:00", "13:30", "15:15"]) {
    await page.fill(`[data-pg="${t}"]`, "honest line");
    await page.click(`[data-x=ping][data-t="${t}"]`);
    await dismissModals(page);
  }
  await page.click('[data-x=lev][data-i="1"]');
  await dismissModals(page);
  await page.click("[data-x=side]");
  await dismissModals(page);

  await page.click('[data-x=mood][data-m="4"]');
  await page.click("[data-x=dir][data-d=Want]");
  await page.fill("#c_alive", "design review");
  await page.fill("#c_next", "Invite 3 users");
  await page.click("[data-x=closeDay]");
  await dismissModals(page);

  await expect(page.locator("#nearCard")).toContainText("PERFECT DAY");
  await expect(page.locator("#streakN")).toHaveText("1");
  const saved = await page.evaluate(() => localStorage.getItem("stakes.v1"));
  await ctx.close();

  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(clockScript(10, 1));
  const p2 = await ctx2.newPage();
  p2.on("pageerror", (e) => errors.push(String(e)));
  await p2.goto("/");
  await p2.evaluate((s) => localStorage.setItem("stakes.v1", s), saved);
  await p2.reload();
  await expect(p2.locator("[data-x=chest]")).toBeVisible();
  await p2.click("[data-x=chest]");
  await expect(p2.locator("#sheet")).toContainText(/chest opened|LEGENDARY/);
  await ctx2.close();

  expect(errors).toEqual([]);
});

test("a missed day shows the streak-save screen", async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(21));
  const page = await ctx.newPage();
  await page.goto("/");
  const today = await page.evaluate(() => {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  });
  const state = {
    v: 2,
    created: today,
    xp: 50,
    freezes: 1,
    frozen: [],
    days: {},
    setup: { done: true, anti: "the bad ending", boss: { name: "Boss", end: today, steps: [] } },
  };
  state.days[today] = { levers: [], pings: {}, close: { dir: "Want", at: 1 }, perfect: false };
  await page.evaluate((s) => localStorage.setItem("stakes.v1", JSON.stringify(s)), state);
  await ctx.close();

  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(clockScript(9, 2));
  const p2 = await ctx2.newPage();
  await p2.goto("/");
  await p2.evaluate((s) => localStorage.setItem("stakes.v1", JSON.stringify(s)), state);
  await p2.reload();
  await expect(p2.locator("#sheet")).toContainText("streak is about to break");
  await p2.click("[data-x=freeze]");
  await expect(p2.locator("#streakN")).toHaveText("2");
  await ctx2.close();
});
