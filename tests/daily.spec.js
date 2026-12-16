// Daily habits end to end: onboarding -> first check-in -> perfect day, and a
// three-day absence settling on open. Fails on any page error.
const { test, expect } = require("@playwright/test");

function clockScript(hour, dayOffset = 0) {
  return `(() => {
    const R = Date; const n = new R(); const t = new R(n); t.setHours(${hour}, 0, 0, 0);
    const off = t - n + ${dayOffset} * 864e5;
    class D extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); }
      static now() { return R.now() + off; } }
    window.Date = D;
  })();`;
}

/** The open sheet shows everything without scrolling. */
async function fits(page, what) {
  const [h, box] = await page.evaluate(() => {
    const s = document.querySelector("#sheet");
    return [s.scrollHeight, s.clientHeight];
  });
  expect(h, `${what}: ${h}px in a ${box}px sheet`).toBeLessThanOrEqual(box);
}

async function dismiss(page) {
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(700);
    const c = page.locator("#ov:not(.hide) #sheet [data-x=close]");
    if (await c.count()) await c.first().click();
    else break;
  }
}

/** Fresh player: Mind + Peace, fresh start, normal day. Leaves the page on Today. */
async function onboard(page) {
  await page.click("[data-x=obStart]");
  await page.click("[data-x=obArea][data-a=mind]");
  await page.click("[data-x=obArea][data-a=peace]");
  await page.click("[data-x=obNext]");
  await page.click("[data-x=obLevel][data-l=fresh]");
  await page.click("[data-x=obChrono][data-c=normal]");
  await expect(page.locator("#sheet")).toContainText("your starter build", { timeout: 5000 });
  // Three starters on, four more ideas off, to pick from.
  await expect(page.locator("#sheet .obt")).toHaveCount(7);
  await expect(page.locator("#sheet .obt.on")).toHaveCount(3);
  await expect(page.locator("#sheet .obt.on")).toContainText([
    "read 5 pages",
    "5 min outside",
    "learn 10 min",
  ]);
  await page.click("[data-x=obNext]");
  await page.fill("#ob_name", "Pip");
  await page.click("[data-x=obDone]");
}

test("onboarding to a perfect habit day in a few taps", async ({ browser }, info) => {
  const errors = [];
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(10));
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/");
  await onboard(page);
  await expect(page.locator("#ov")).toHaveClass(/hide/);
  await expect(page.locator("#hlist .hb")).toHaveCount(3);
  // The reset loop stays out of the way until it is unlocked.
  await expect(page.locator("#closeCard")).toBeHidden();
  await expect(page.locator("nav.tabs [data-v=ideas]")).toBeHidden();
  await expect(page.locator("#hcL")).toContainText("♥♥♥♥♥");
  await page.screenshot({ path: info.outputPath("today-onboarded.png"), fullPage: true });

  const rows = page.locator("#hlist .hb");
  await rows.nth(0).click();
  await expect(page.locator("#hlist .hrow.done")).toHaveCount(1);
  await expect(page.locator("#streakN")).toHaveText("0"); // 1/3 < 50%
  await rows.nth(1).click();
  await expect(page.locator("#streakN")).toHaveText("1"); // 2/3 passes
  await rows.nth(2).click();
  await dismiss(page);
  await expect(page.locator("#hlist .hrow.done")).toHaveCount(3);
  await page.screenshot({ path: info.outputPath("today-perfect.png"), fullPage: true });

  const S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  const k = Object.keys(S.daily.perf)[0];
  expect(k).toBeTruthy();
  expect(S.pet.name).toBe("Pip");
  // read (10) + outside (10) + learn, difficulty 2 (20) + perfect 25 = 65 aura; 3 + 5 coins
  expect(S.xp).toBe(65);
  expect(S.daily.ledger.reduce((a, e) => a + e.n, 0)).toBe(8);

  // Un-ticking and re-ticking pays nothing more (invariant 4).
  await rows.nth(0).click();
  await rows.nth(0).click();
  const S2 = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S2.xp).toBe(65);
  await ctx.close();
  expect(errors).toEqual([]);
});

test("a long press opens the habit sheet; skip leaves the day's denominator", async ({
  browser,
}) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(10));
  const page = await ctx.newPage();
  await page.goto("/");
  await onboard(page);
  await page.click("#hlist [data-x=hMore] >> nth=2");
  await expect(page.locator("#sheet")).toContainText("skip (no penalty)");
  await page.click("#sheet [data-s=skip]");
  await page.locator("#hlist .hb").nth(0).click();
  await expect(page.locator("#habitCard")).toContainText("1/2 done");
  await expect(page.locator("#streakN")).toHaveText("1"); // 1/2 = 50% passes a fresh start
  await ctx.close();
});

test("three days away settle in order on open: hearts lost, streak broken kindly", async ({
  browser,
}) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(10));
  const page = await ctx.newPage();
  await page.goto("/");
  await onboard(page);
  for (let i = 0; i < 3; i++) await page.locator("#hlist .hb").nth(i).click();
  await dismiss(page);
  const saved = await page.evaluate(() => localStorage.getItem("stakes.v1"));
  await ctx.close();

  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(clockScript(10, 4));
  const p2 = await ctx2.newPage();
  await p2.goto("/");
  await p2.evaluate((s) => localStorage.setItem("stakes.v1", s), saved);
  await p2.reload();
  // Day 1 passed; days 2–4 missed. The one freeze covers day 2, days 3 and 4 cost hearts.
  await expect(p2.locator("#sheet")).toContainText("plot twist");
  const S = await p2.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(Object.keys(S.daily.rec)).toHaveLength(4);
  expect(S.daily.hearts).toBe(3);
  expect(S.frozen).toHaveLength(1);
  await p2.click("[data-x=reset]");
  await expect(p2.locator("#hcL")).toContainText("♥♥♥♡♡");
  await ctx2.close();
});

test("add, edit and archive a habit", async ({ page }) => {
  await page.addInitScript(clockScript(10));
  await page.goto("/");
  await onboard(page);
  await page.click("[data-x=hAdd]");
  await expect(page.locator("#sheet")).toContainText("stack slowly"); // soft cap in week 1
  await page.fill("#he_name", "stretch");
  await page.fill("#he_icon", "🤸");
  await page.selectOption("#he_sched", "week");
  await page.fill("#he_n", "3");
  await page.click("[data-x=hSave]");
  await expect(page.locator("#hlist .hb")).toHaveCount(4);
  await expect(page.locator("#hlist")).toContainText("3× a week");
  // a weekly-target habit never counts against the day until it is done
  await expect(page.locator("#habitCard")).toContainText("0/3 done");

  await page.click("#hlist [data-x=hMore] >> nth=3");
  await page.click("#sheet [data-x=hEdit]");
  await page.fill("#he_name", "stretch 5 min");
  await page.click("[data-x=hSave]");
  await expect(page.locator("#hlist")).toContainText("stretch 5 min");

  await page.click("#hlist [data-x=hMore] >> nth=3");
  await page.click("#sheet [data-x=hEdit]");
  await page.click("[data-x=hArchive]");
  await expect(page.locator("#hlist .hb")).toHaveCount(3);
});

test("tasks: add, tick once for aura, carry the rest to tomorrow", async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(10));
  const page = await ctx.newPage();
  await page.goto("/");
  await onboard(page);
  await page.fill("#tIn", "book dentist");
  await page.press("#tIn", "Enter");
  await page.fill("#tIn", "reply to Sam");
  await page.click("#taskCard [data-x=tAdd]");
  await expect(page.locator("#tlist .trow")).toHaveCount(2);
  const xp0 = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")).xp);
  await page.click("#tlist [data-x=tTick] >> nth=0");
  await page.click("#tlist [data-x=tTick] >> nth=0"); // undo
  await page.click("#tlist [data-x=tTick] >> nth=0"); // redo: no second payment
  const xp1 = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")).xp);
  expect(xp1 - xp0).toBe(2);
  await expect(page.locator("#taskCard")).toContainText("1/2");
  const saved = await page.evaluate(() => localStorage.getItem("stakes.v1"));
  await ctx.close();

  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(clockScript(10, 1));
  const p2 = await ctx2.newPage();
  await p2.goto("/");
  await p2.evaluate((s) => localStorage.setItem("stakes.v1", s), saved);
  await p2.reload();
  await dismiss(p2);
  await p2.click("[data-x=tCarry]");
  await expect(p2.locator("#tlist")).toContainText("reply to Sam");
  await expect(p2.locator("[data-x=tCarry]")).toHaveCount(0);
  await ctx2.close();
});

test("habits tab: grid, and the planner logs a past day late for no reward", async ({
  browser,
}, info) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(10));
  const page = await ctx.newPage();
  await page.goto("/");
  await onboard(page);
  await page.locator("#hlist .hb").nth(0).click();
  const saved = await page.evaluate(() => localStorage.getItem("stakes.v1"));
  await ctx.close();

  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(clockScript(10, 2));
  const p2 = await ctx2.newPage();
  await p2.goto("/");
  await p2.evaluate((s) => localStorage.setItem("stakes.v1", s), saved);
  await p2.reload();
  await dismiss(p2);
  await p2.click("nav.tabs [data-v=habits]");
  await expect(p2.locator("#gridCard .hgrid tr:not(.foot) th.hname button")).toHaveCount(3);
  await expect(p2.locator("#gridCard .hgrid i.done")).toHaveCount(1);
  await expect(p2.locator("#planCard .wday")).toHaveCount(7);
  await p2.screenshot({ path: info.outputPath("habits-tab.png"), fullPage: true });

  const xp0 = await p2.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")).xp);
  const y = await p2.evaluate(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  });
  await p2.click(`#planCard [data-x=pDay][data-k="${y}"]`);
  await p2.click("#planCard [data-x=hTap] >> nth=0");
  await expect(p2.locator("#planCard")).toContainText("logged late");
  const S = await p2.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.xp).toBe(xp0);
  await expect(p2.locator("#gridCard .hgrid i.late")).toHaveCount(1);

  // future days take tasks only
  await p2.click("#planCard [data-x=pWeek][data-d='7']");
  await p2.click("#planCard .wday >> nth=0");
  await expect(p2.locator("#planCard [data-x=hTap]")).toHaveCount(0);
  await p2.fill("#pIn", "dentist");
  await p2.press("#pIn", "Enter");
  await expect(p2.locator("#planCard")).toContainText("dentist");
  await ctx2.close();
});

test("monthly boss: takes damage on Today; a survivor comes back as a rematch", async ({
  page,
}) => {
  await page.addInitScript(clockScript(10));
  await page.goto("/");
  await onboard(page);
  await expect(page.locator("#hbossCard")).toContainText("monthly boss");
  const hp0 = await page.locator("#hbossCard").innerText();
  await page.locator("#hlist .hb").nth(0).click();
  await expect(page.locator("#hbossCard")).toContainText("−1 today");
  expect(await page.locator("#hbossCard").innerText()).not.toBe(hp0);

  await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem("stakes.v1"));
    const m = Object.keys(S.daily.bosses)[0];
    const [y, mo] = m.split("-").map(Number);
    const prev = mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
    S.daily.bosses = {
      [prev]: { name: "captain later", max: 60, heal: 0, dead: null, at: prev + "-01" },
    };
    localStorage.setItem("stakes.v1", JSON.stringify(S));
  });
  await page.reload();
  await expect(page.locator("#hbossCard")).toContainText("REMATCH");
  await expect(page.locator("#hbossCard")).toContainText("captain later");
});

test("bounties: six on Today; a finished one is claimed once for coins", async ({ page }) => {
  await page.addInitScript(clockScript(10));
  await page.goto("/");
  await onboard(page);
  await expect(page.locator("#bountyCard .bty")).toHaveCount(6);
  for (let i = 0; i < 3; i++) await page.locator("#hlist .hb").nth(i).click();
  await page.fill("#tIn", "one thing");
  await page.press("#tIn", "Enter");
  await page.click("#tlist [data-x=tTick]");
  // 3 habits before noon, perfect day, tasks cleared, before the reminder: every daily is done
  const claim = page.locator("#bountyCard [data-x=bClaim]");
  await expect(claim.first()).toBeVisible();
  const n = await claim.count();
  expect(n).toBeGreaterThanOrEqual(3);
  const c0 = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("stakes.v1")).daily.ledger.reduce((a, e) => a + e.n, 0),
  );
  await claim.first().click();
  await expect(page.locator("#bountyCard [data-x=bClaim]")).toHaveCount(n - 1);
  const c1 = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("stakes.v1")).daily.ledger.reduce((a, e) => a + e.n, 0),
  );
  expect(c1).toBeGreaterThan(c0);
});

test("shop: prices shown up front; buying a freeze and a theme spends earned coins", async ({
  page,
}) => {
  await page.addInitScript(clockScript(10));
  await page.goto("/");
  await onboard(page);
  await page.click("nav.tabs [data-v=log]");
  await expect(page.locator("#shopCard [data-x=sBuy][data-id=freeze]")).toBeDisabled();
  await expect(page.locator("#shopCard")).toContainText("need 50 more");
  await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem("stakes.v1"));
    S.daily.ledger.push({ d: "2026-01-01", n: 300, r: "test" });
    localStorage.setItem("stakes.v1", JSON.stringify(S));
  });
  await page.reload();
  await page.click("nav.tabs [data-v=log]");
  await page.click("#shopCard [data-x=sBuy][data-id=freeze]");
  await expect(page.locator("#frzN")).toHaveText("2");
  await page.click("#shopCard [data-x=sBuy][data-id=t-mint]");
  await expect(page.locator("#shopCard [data-x=sEquip][data-id=t-mint]")).toHaveText("equipped");
  const bg = await page.evaluate(() => document.documentElement.style.getPropertyValue("--bg"));
  expect(bg).toContain("#e3fbef");
  const S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.daily.ledger.reduce((a, e) => a + e.n, 0)).toBe(300 - 50 - 150);
  await page.click("#shopCard [data-x=sEquip][data-id=t-mint]");
  expect(await page.evaluate(() => document.documentElement.style.getPropertyValue("--bg"))).toBe(
    "",
  );
});

test("urge: a real minute, then held the line pays once; leaving early costs nothing", async ({
  page,
}) => {
  await page.goto("/");
  await page.click("[data-x=obStart]");
  await page.click("[data-x=obArea][data-a=discipline]");
  await page.click("[data-x=obNext]");
  await page.click("[data-x=obLevel][data-l=bouncing]");
  await page.click("[data-x=obChrono][data-c=normal]");
  await expect(page.locator("#sheet")).toContainText("your starter build", { timeout: 5000 });
  await page.click("[data-x=obNext]");
  await page.click("[data-x=obDone]");
  await page.clock.install();
  const quit = page.locator("#hlist .hrow.quit [data-x=hMore]").first();

  await quit.click();
  await page.click("#sheet [data-x=hUrge]");
  await expect(page.locator("#urgeDone")).toBeDisabled();
  await page.setViewportSize({ width: 360, height: 740 });
  await fits(page, "urge");
  await page.clock.runFor(30_000);
  await page.click("#sheet [data-x=uQuit]");
  let S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.daily.urges.n).toBe(0);

  await quit.click();
  await page.click("#sheet [data-x=hUrge]");
  await page.click("#sheet [data-x=uSwap][data-k=water]");
  await page.clock.runFor(61_000);
  await expect(page.locator("#urgeDone")).toBeEnabled();
  const xp0 = S.xp;
  await page.click("#urgeDone");
  S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.daily.urges.n).toBe(1);
  expect(S.xp).toBe(xp0 + 5);
});

test("streak at risk: a real banner late in the day, and a calendar reminder file", async ({
  browser,
}) => {
  const errors = [];
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(10));
  const page = await ctx.newPage();
  await page.goto("/");
  await onboard(page);
  for (let i = 0; i < 3; i++) await page.locator("#hlist .hb").nth(i).click();
  await dismiss(page);
  await expect(page.locator("#riskBar")).toBeEmpty(); // passed today
  const saved = await page.evaluate(() => localStorage.getItem("stakes.v1"));
  await ctx.close();

  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(clockScript(22, 1));
  await ctx2.addInitScript(() => delete window.showSaveFilePicker);
  const p2 = await ctx2.newPage();
  p2.on("pageerror", (e) => errors.push(String(e)));
  await p2.goto("/");
  await p2.evaluate((s) => localStorage.setItem("stakes.v1", s), saved);
  await p2.reload();
  await dismiss(p2);
  await expect(p2.locator("#riskBar")).toContainText("1-day streak on the line");
  await expect(p2.locator("#riskBar")).toContainText("2 more habits");
  await p2.locator("#hlist .hb").nth(0).click();
  await expect(p2.locator("#riskBar")).toContainText("1 more habit and");
  await p2.locator("#hlist .hb").nth(1).click();
  await expect(p2.locator("#riskBar")).toBeEmpty();

  await dismiss(p2);
  await p2.click("nav.tabs [data-v=log]");
  await expect(p2.locator("#remindT")).toHaveValue("21:00");
  await p2.fill("#remindT", "20:30");
  const [dl] = await Promise.all([p2.waitForEvent("download"), p2.click("[data-x=hIcs]")]);
  expect(dl.suggestedFilename()).toBe("stakes-reminder.ics");
  const ics = await (await dl.createReadStream())
    .toArray()
    .then((c) => Buffer.concat(c).toString());
  expect(ics).toContain("RRULE:FREQ=DAILY");
  expect(ics).toMatch(/DTSTART:\d{8}T203000/);
  const S = await p2.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.daily.profile.remind).toBe("20:30");
  expect(S.exported || null).toBeNull(); // a reminder is not a backup
  await ctx2.close();
  expect(errors).toEqual([]);
});

test("reset to habits: main quests become habits that know what they fight", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(clockScript(10));
  await page.goto("/");
  await page.click("[data-x=obReset]");
  await page.fill("#o_pet", "Bloop");
  await page.fill("#o_anti", "ten half-built apps\nand no users");
  await page.fill("#o_boss", "ship to 10 users");
  await page.fill("#o_steps", "fix install\ndeploy");
  await page.fill("#o_lev", "ship one fix\nrun 2k\ncold shower");
  await page.click("[data-x=onb]");
  await page.click("#sheet [data-x=sgOffer]");
  await expect(page.locator("#sheet .obh")).toHaveCount(3);
  await expect(page.locator("#sheet")).toContainText("money & career · daily · easy");
  await page.click("#sheet [data-x=sgTog][data-i='2']"); // not the shower
  await expect(page.locator("#sheet [data-x=sgAdd]")).toHaveText("add 2 habits");
  await page.click("#sheet [data-x=sgAdd]");
  await expect(page.locator("#ov")).toHaveClass(/hide/);
  await expect(page.locator("#hlist .hb")).toHaveCount(2);
  await expect(page.locator("#hlist")).toContainText("run 2k");
  await page.click("#hlist [data-x=hMore] >> nth=0");
  await expect(page.locator("#sheet")).toContainText("fighting: ten half-built apps");

  // Editing the setup again doesn't re-offer what was added or turned down.
  const S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.daily.on).toBe(true);
  expect(S.daily.sgNo).toEqual(["cold shower"]);
  expect(S.daily.habits.every((h) => h.src)).toBe(true);
  expect(errors).toEqual([]);
});

test("monthly reset check: the boss waits in the fog, then wears your bad ending", async ({
  browser,
}) => {
  const errors = [];
  const ctx = await browser.newContext();
  await ctx.addInitScript(clockScript(10));
  const page = await ctx.newPage();
  await page.goto("/");
  await onboard(page);
  await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem("stakes.v1"));
    S.setup.done = true;
    S.setup.anti = "Ten half-built apps.\nnobody using any";
    for (const b of Object.values(S.daily.bosses)) b.dead = b.at; // slain: no rematch
    localStorage.setItem("stakes.v1", JSON.stringify(S));
  });
  const saved = await page.evaluate(() => localStorage.getItem("stakes.v1"));
  await ctx.close();

  // The 2nd of next month.
  const n = new Date(),
    off = Math.round(
      (new Date(n.getFullYear(), n.getMonth() + 1, 2) -
        new Date(n.getFullYear(), n.getMonth(), n.getDate())) /
        864e5,
    );
  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(clockScript(10, off));
  const p2 = await ctx2.newPage();
  p2.on("pageerror", (e) => errors.push(String(e)));
  await p2.goto("/");
  await p2.evaluate((s) => localStorage.setItem("stakes.v1", s), saved);
  await p2.reload();
  // Missed days come first; the check waits on the boss card.
  for (let i = 0; i < 4; i++) {
    await p2.waitForTimeout(700);
    if (await p2.locator("#ov.hide").count()) break;
    const b = p2.locator("#sheet [data-x=reset], #sheet [data-x=close]");
    if (await b.count()) await b.first().click();
    else break;
  }
  if (!(await p2.locator("#ov.hide").count()))
    await expect(p2.locator("#sheet")).toContainText("before the boss steps out");
  else {
    await expect(p2.locator("#hbossCard")).toContainText("??? in the fog");
    await p2.click("#hbossCard [data-x=mcOpen]");
  }
  await expect(p2.locator("#sheet")).toContainText("“ten half-built apps”");
  await p2.setViewportSize({ width: 360, height: 740 });
  await fits(p2, "monthly check");
  await p2.click("#sheet [data-x=mcLand][data-v=half]");
  await p2.fill("#mc_change", "ship every friday");
  await p2.click("#sheet [data-x=mcDone]");
  await expect(p2.locator("#hbossCard h2")).toHaveText("ten half-built apps");
  const S = await p2.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  const m = Object.keys(S.daily.mchecks)[0];
  expect(S.daily.mchecks[m]).toMatchObject({ landed: "half", change: "ship every friday" });
  await ctx2.close();
  expect(errors).toEqual([]);
});

test("insights: a year heatmap, the weakest habit with a fix, per-habit stats", async ({
  page,
}, info) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(clockScript(10));
  await page.goto("/");
  await onboard(page);
  // Three weeks of history: the first two habits daily, the third one day in three.
  await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem("stakes.v1"));
    const key = (n) => {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    };
    const D = S.daily;
    D.profile.since = key(21);
    D.habits.forEach((h) => (h.created = key(21)));
    for (let n = 1; n <= 21; n++) {
      const c = (D.checks[key(n)] = {});
      c[D.habits[0].id] = { s: "done", at: 1 };
      c[D.habits[1].id] = { s: "done", at: 1 };
      if (n % 3 === 0) c[D.habits[2].id] = { s: "done", at: 1 };
    }
    localStorage.setItem("stakes.v1", JSON.stringify(S));
  });
  await page.reload();
  await page.click("nav.tabs [data-v=habits]");
  const card = page.locator("#insCard");
  await expect(card.locator("svg.heat rect")).toHaveCount(371);
  await expect(card).toContainText("22 days tracked"); // 21 past days and today;
  await expect(card.locator(".weak")).toContainText("weakest lately");
  const S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  await expect(card.locator(".weak")).toContainText(S.daily.habits[2].name);
  await expect(card.locator(".istat")).toHaveCount(3);
  await expect(card.locator(".istat").first()).toContainText("21🔥 now");
  await card.screenshot({ path: info.outputPath("insights.png") });
  await card.locator(".weak [data-x=hEdit]").click();
  await expect(page.locator("#sheet")).toContainText("save");
  expect(errors).toEqual([]);
});

test("progress: tiles, trend, weekday and hour charts with tooltips and numbers", async ({
  page,
}, info) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(clockScript(10));
  await page.goto("/");
  await onboard(page);
  await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem("stakes.v1"));
    const day = (n) => {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return d;
    };
    const key = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const D = S.daily;
    D.profile.since = key(day(30));
    D.habits.forEach((h) => (h.created = key(day(30))));
    for (let n = 1; n <= 30; n++) {
      const d = day(n);
      if (d.getDay() === 0) continue; // Sundays slip
      d.setHours(n % 2 ? 21 : 8, 10);
      const c = (D.checks[key(d)] = {});
      D.habits.forEach((h, i) => {
        if (i < 2 || n % 3 === 0) c[h.id] = { s: "done", at: d.getTime() };
      });
    }
    localStorage.setItem("stakes.v1", JSON.stringify(S));
  });
  await page.reload();
  await expect(page.locator("#habitCard .wknote")).toContainText("this week");
  await page.click("#habitCard .wknote");
  const card = page.locator("#progCard");
  await expect(card).toBeVisible();
  await expect(card.locator(".tile")).toHaveCount(4);
  // 30 days of history: about five weeks, plus at most one empty week before the start.
  const bars = await card.locator(".chart").first().locator(".hit").count();
  expect(bars).toBeGreaterThanOrEqual(5);
  expect(bars).toBeLessThanOrEqual(7);
  await expect(card.locator(".mrow")).toHaveCount(7);
  await expect(card.locator(".mrow").nth(6)).toContainText("← slips");
  await expect(card).toContainText("sun is the day that slips");
  await expect(card).toContainText("most check-ins land");
  // Tooltip on keyboard focus, filled as text.
  await card
    .locator(".chart .hit")
    .nth(bars - 1)
    .focus();
  await expect(page.locator("#tip")).toBeVisible();
  await expect(page.locator("#tip")).toContainText("week of");
  await card.locator(".ctab summary").first().click();
  await expect(card.locator(".ctab table").first().locator("tr")).toHaveCount(bars + 1);
  await card.screenshot({ path: info.outputPath("progress.png") });
  await card
    .locator(".chart")
    .nth(1)
    .screenshot({ path: info.outputPath("hours.png") });
  await page.locator("#gridCard").screenshot({ path: info.outputPath("grid.png") });
  await page.locator("#insCard").screenshot({ path: info.outputPath("insights.png") });
  // The heatmap scrolls sideways at full size instead of shrinking to fit.
  const hw = await page.locator(".heatwrap").evaluate((e) => [e.scrollWidth, e.clientWidth]);
  expect(hw[0]).toBeGreaterThan(hw[1]);
  // …and opens on today, at the right end.
  const r = await page.evaluate(() => {
    const w = document.querySelector(".heatwrap").getBoundingClientRect(),
      last = [...document.querySelectorAll(".heatwrap rect[data-tip]")]
        .pop()
        .getBoundingClientRect();
    return last.right <= w.right + 1 && last.left >= w.left;
  });
  expect(r).toBe(true);
  // Nothing spills past a 360 px screen.
  const over = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(over).toBeLessThanOrEqual(360);
  await page.click("nav.tabs [data-v=log]");
  await expect(page.locator("#stats")).toContainText("days won");
  await expect(page.locator("#graph")).toBeHidden(); // reset-only chart stays out of the way
  expect(errors).toEqual([]);
});

test("weekly review: on a Sunday, the week in numbers, three prompts, paid once", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  const toSunday = (7 - new Date().getDay()) % 7;
  await page.addInitScript(clockScript(18, toSunday));
  await page.goto("/");
  await onboard(page);
  for (let i = 0; i < 2; i++) await page.locator("#hlist .hb").nth(i).click();
  await dismiss(page);
  const card = page.locator("#reviewCard");
  await expect(card).toContainText("weekly review");
  const xp0 = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")).xp);
  await card.locator("[data-x=rvOpen]").click();
  await expect(page.locator("#sheet")).toContainText("how did it go?");
  await expect(page.locator("#sheet .stat")).toHaveCount(6);
  await expect(page.locator("#sheet")).toContainText("2/3");
  await page.fill("#rv_w", "mornings");
  await page.fill("#rv_b", "late nights");
  await page.fill("#rv_c", "phone out of the bedroom");
  await page.click("#sheet [data-x=rvSave]");
  await expect(card).toBeHidden();
  const S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  const r = Object.values(S.daily.reviews)[0];
  expect(r).toMatchObject({
    worked: "mornings",
    blocked: "late nights",
    change: "phone out of the bedroom",
  });
  expect(S.xp).toBe(xp0 + 30);
  expect(errors).toEqual([]);
});

test("wrapped: three story cards, saved as PNG where sharing files isn't possible", async ({
  page,
}, info) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(() => {
    delete window.showSaveFilePicker;
    delete navigator.canShare;
    delete navigator.share;
  });
  await page.addInitScript(clockScript(18));
  await page.goto("/");
  await onboard(page);
  for (let i = 0; i < 2; i++) await page.locator("#hlist .hb").nth(i).click();
  await dismiss(page);
  await page.click("nav.tabs [data-v=habits]");
  await page.click("#progCard [data-x=wrOpen][data-k=week]");
  await expect(page.locator("#sheet .wraps img")).toHaveCount(3, { timeout: 15000 });
  const size = await page
    .locator("#sheet .wraps img")
    .first()
    .evaluate(
      (i) =>
        new Promise((r) =>
          i.complete
            ? r([i.naturalWidth, i.naturalHeight])
            : (i.onload = () => r([i.naturalWidth, i.naturalHeight])),
        ),
    );
  expect(size).toEqual([1080, 1920]);
  await expect(page.locator("#sheet [data-x=wrShare]")).toHaveCount(0);
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.click("#sheet [data-x=wrSave][data-i='0']"),
  ]);
  expect(dl.suggestedFilename()).toBe("stakes-week-1.png");
  const buf = Buffer.concat(await (await dl.createReadStream()).toArray());
  expect(buf.subarray(1, 4).toString()).toBe("PNG");
  await dl.saveAs(info.outputPath("wrapped-1.png"));
  for (const i of [1, 2]) {
    const [d] = await Promise.all([
      page.waitForEvent("download"),
      page.click(`#sheet [data-x=wrSave][data-i='${i}']`),
    ]);
    await d.saveAs(info.outputPath(`wrapped-${i + 1}.png`));
  }
  expect(errors).toEqual([]);
});

test("every sheet fits one 360 x 740 screen, with a life stage and picked extras", async ({
  browser,
}) => {
  const errors = [];
  const toSunday = (7 - new Date().getDay()) % 7;
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.addInitScript(clockScript(18, toSunday));
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto("/");
  await fits(page, "splash");
  await page.click("[data-x=obStart]");
  await fits(page, "areas");
  await page.click("[data-x=obArea][data-a=mind]");
  await page.click("[data-x=obArea][data-a=money]");
  await page.click("[data-x=obNext]");
  await page.click("[data-x=obStage][data-s=study]");
  await expect(page.locator("[data-x=obStage][data-s=study]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await fits(page, "level and stage");
  await page.click("[data-x=obLevel][data-l=locked]");
  await fits(page, "chronotype");
  await page.click("[data-x=obChrono][data-c=normal]");
  await expect(page.locator("#sheet .obt")).toHaveCount(10, { timeout: 5000 });
  // A student isn't asked to log their spending.
  await expect(page.locator("#sheet")).not.toContainText("spending");
  await fits(page, "starter build");
  // Pick extras up to the cap of 8; the ninth is refused.
  const off = page.locator("#sheet .obt:not(.on)");
  await off.first().click();
  await off.first().click();
  await expect(page.locator("#sheet .obt.on")).toHaveCount(8);
  await off.first().click();
  await expect(page.locator("#sheet .obt.on")).toHaveCount(8);
  await expect(page.locator("[data-x=obNext]")).toHaveText("start with 8");
  await page.click("[data-x=obNext]");
  await fits(page, "pet name");
  await page.click("[data-x=obDone]");
  await expect(page.locator("#ov")).toHaveClass(/hide/);
  await expect(page.locator("#hlist .hb")).toHaveCount(8);
  let S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.daily.profile.stage).toBe("study");

  // The editor: an idea fills the form and says why; the days picker only when it's used.
  await page.click("[data-x=hAdd]");
  await fits(page, "new habit");
  await expect(page.locator("#he_days")).toBeHidden();
  const idea = page.locator("#sheet [data-x=heIdea]").first();
  const key = await idea.getAttribute("data-k");
  await idea.click();
  await expect(page.locator("#he_why")).toContainText("why:");
  expect(await page.inputValue("#he_name")).not.toBe("");
  await page.selectOption("#he_sched", "days");
  await expect(page.locator("#he_days")).toBeVisible();
  await fits(page, "new habit from an idea, on set days");
  await page.click("#sheet [data-x=hSave]");
  S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.daily.habits.at(-1).key).toBe(key);
  await page.click("[data-x=hAdd]");
  await expect(page.locator(`#sheet [data-x=heIdea][data-k=${key}]`)).toHaveCount(0);
  await page.click("#sheet [data-x=close]");

  await page.click("#hlist [data-x=hMore] >> nth=0");
  await fits(page, "habit sheet");
  await page.click("#sheet [data-x=hEdit]");
  await fits(page, "edit habit");
  await page.click("#sheet [data-x=close]");

  for (let i = 0; i < 6; i++) await page.locator("#hlist .hb").nth(i).click();
  // Level-ups and badges can queue up behind each other: wait for a quiet screen.
  for (let i = 0; i < 6 && !(await page.locator("#ov.hide").count()); i++) await dismiss(page);
  await page.waitForTimeout(1000);
  await dismiss(page);
  await page.locator("#reviewCard [data-x=rvOpen]").click();
  await expect(page.locator("#sheet")).toContainText("how did it go?");
  await fits(page, "weekly review");
  await ctx.close();
  expect(errors).toEqual([]);
});

test("the reset setup and its habit offer fit one 360 x 740 screen", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await ctx.addInitScript(clockScript(10));
  const page = await ctx.newPage();
  await page.goto("/");
  await page.click("[data-x=obReset]");
  await fits(page, "reset setup");
  await page.fill("#o_pet", "Bloop");
  await page.fill("#o_anti", "ten half-built apps");
  await page.fill("#o_boss", "ship to 10 users");
  await page.fill("#o_steps", "fix install\ndeploy");
  await page.fill("#o_lev", "ship one fix\nrun 2k\ncold shower");
  await page.click("[data-x=onb]");
  await fits(page, "reset done");
  await page.click("#sheet [data-x=sgOffer]");
  await fits(page, "habit offer");
  await ctx.close();
});
