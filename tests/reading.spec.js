// The features that read your own writing back: question threads, the "a month
// ago you wrote…" echo, the readable dig, and the excavation redo diff.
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

/** A save with the 11:00 check answered today, 30 days ago and 90 days ago. */
function seed(page) {
  return page.evaluate(() => {
    const p = (n) => String(n).padStart(2, "0");
    const dk = (d) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    const back = (n) => {
      const d = new Date();
      d.setDate(d.getDate() - n);
      return dk(d);
    };
    const day = (pings) => ({ levers: [], pings, close: null, perfect: false });
    const S = {
      v: 3,
      created: back(120),
      xp: 300,
      freezes: 1,
      frozen: [],
      days: {
        [back(0)]: day({ "11:00": "scrolling instead of writing" }),
        [back(30)]: day({ "11:00": "avoiding the deploy, again" }),
        [back(90)]: day({ "11:00": "avoiding the first commit" }),
        [back(5)]: day({ "11:00": "avoiding the hard bit" }),
      },
      setup: {
        done: true,
        anti: "ten half-built apps",
        vision: "one shipped product",
        enemy: "the restart reflex",
        year: "ship it",
        identity: "I am the type of person who ships",
        rules: "one boss at a time",
        boss: { name: "Boss", end: back(-20), steps: [{ t: "step", done: false }] },
      },
      exc: {
        answers: {},
        done: back(60),
        passes: [
          { at: back(60), answers: { 0: "the quiet dissatisfaction", 15: "the restart reflex" } },
        ],
      },
    };
    localStorage.setItem("stakes.v1", JSON.stringify(S));
  });
}

test("question threads collect every answer to one question", async ({ page }) => {
  await page.addInitScript(clockScript(12));
  await page.goto("/");
  await seed(page);
  await page.reload();

  await page.click('nav.tabs button[data-v="log"]');
  const row = page.locator('[data-x=thread][data-t="11:00"]');
  await expect(row).toContainText("what am I avoiding");
  await expect(row.locator(".n")).toHaveText("4");

  await row.click();
  const sheet = page.locator("#sheet");
  await expect(sheet).toContainText("4 answers");
  await expect(sheet).toContainText("scrolling instead of writing");
  await expect(sheet).toContainText("avoiding the first commit");
});

test("an answered check echoes what you wrote a month and a season ago", async ({ page }) => {
  await page.addInitScript(clockScript(12));
  await page.goto("/");
  await seed(page);
  await page.reload();

  const echo = page.locator(".ping.ans .echo");
  await expect(echo).toContainText("avoiding the deploy, again");
  await expect(echo).toContainText("avoiding the first commit");
  // Today's own answer is never echoed back at you.
  await expect(echo).not.toContainText("scrolling instead of writing");
});

test("the dig renders the excavation as readable text", async ({ page }) => {
  await page.addInitScript(clockScript(12));
  await page.goto("/");
  await seed(page);
  await page.reload();

  await page.click('nav.tabs button[data-v="log"]');
  const dig = page.locator("#digCard");
  await expect(dig).toContainText("morning dig");
  await expect(dig).toContainText("evening synthesis");
  await expect(dig).toContainText("the quiet dissatisfaction");
  await expect(dig).toContainText("left blank");
});

test("a second excavation pass offers each changed answer instead of doing nothing", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.addInitScript(clockScript(12));
  await page.goto("/");
  await seed(page);
  await page.reload();

  await page.click('nav.tabs button[data-v="game"]');
  await expect(page.locator("#excBtn")).toHaveText("dig again");
  await page.click("#excBtn");

  // Walk to question 16 (index 15, "name the enemy") and answer it differently.
  for (let i = 0; i < 15; i++) await page.click("[data-x=excNext]");
  await page.fill("#excA", "the reflex to start something new");
  for (let i = 15; i < 19; i++) await page.click("[data-x=excNext]");
  await page.click("[data-x=excNext]"); // finish

  const sheet = page.locator("#sheet");
  await expect(sheet).toContainText("you answered differently this time");
  await expect(sheet).toContainText("the restart reflex");
  await expect(sheet).toContainText("the reflex to start something new");

  await page.click("[data-x=excApply]");
  await page.click("[data-x=excDone]");

  await expect(page.locator("#comps")).toContainText("the reflex to start something new");
  const passes = await page.evaluate(
    () => JSON.parse(localStorage.getItem("stakes.v1")).exc.passes.length,
  );
  expect(passes).toBe(2);
  expect(errors).toEqual([]);
});

test("the markdown export is readable and complete", async ({ page }) => {
  await page.addInitScript(clockScript(12));
  await page.goto("/");
  await seed(page);
  await page.reload();

  const md = await page.evaluate(async () => (await import("/src/backup.js")).toMarkdown());
  expect(md).toContain("# Stakes");
  expect(md).toContain("**bad ending** — ten half-built apps");
  expect(md).toContain("what am I avoiding by doing what I am doing right now?");
  expect(md).toContain("scrolling instead of writing");
  expect(md).toContain("## the excavation");
  expect(md).toContain("the restart reflex");
  // Raw JSON must never leak into the readable export.
  expect(md).not.toContain('{"');
});

test("an old v2 save still opens and gains a dated first pass", async ({ page }) => {
  await page.addInitScript(clockScript(12));
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem(
      "stakes.v1",
      JSON.stringify({
        v: 2,
        created: "2026-01-01",
        days: {},
        setup: { done: true, boss: { name: "B", end: "2026-12-31", steps: [] } },
        exc: { answers: { 0: "old answer" }, done: "2026-02-02" },
      }),
    );
  });
  await page.reload();
  const exc = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")).exc);
  expect(exc.passes).toEqual([{ at: "2026-02-02", answers: { 0: "old answer" } }]);
  await page.click('nav.tabs button[data-v="log"]');
  await expect(page.locator("#digCard")).toContainText("old answer");
});
