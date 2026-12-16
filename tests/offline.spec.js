// Offline and data out: the precached shell reloads with no network, the habit grid
// exports as CSV, and a JSON backup carries the habits across to a fresh phone.
const { test, expect } = require("@playwright/test");

async function onboard(page) {
  await page.click("[data-x=obStart]");
  await page.click("[data-x=obArea][data-a=mind]");
  await page.click("[data-x=obNext]");
  await page.click("[data-x=obLevel][data-l=fresh]");
  await page.click("[data-x=obChrono][data-c=normal]");
  await expect(page.locator("#sheet")).toContainText("your starter build", { timeout: 5000 });
  await page.click("[data-x=obNext]");
  await page.fill("#ob_name", "Pip");
  await page.click("[data-x=obDone]");
  await expect(page.locator("#ov")).toHaveClass(/hide/);
}
const readDl = async (dl) =>
  Buffer.concat(await (await dl.createReadStream()).toArray()).toString();

// Both typefaces must load from the app itself. `document.fonts.check` alone is true when no
// face is registered at all, so ask for the faces and their status.
const fontsLoaded = (page) =>
  page.evaluate(async () => {
    const [u, d] = await Promise.all([
      document.fonts.load("900 16px Unbounded"),
      document.fonts.load('700 16px "DM Sans"'),
    ]);
    return {
      unbounded: u.length > 0 && u.every((f) => f.status === "loaded"),
      dmSans: d.length > 0 && d.every((f) => f.status === "loaded"),
      check: document.fonts.check("900 16px Unbounded"),
    };
  });
const ALL = { unbounded: true, dmSans: true, check: true };

test("the installed shell reloads with no network", async ({ browser }) => {
  const errors = [],
    away = [];
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (/^https?:$/.test(u.protocol) && u.hostname !== "localhost") away.push(r.url());
  });
  await page.goto("/");
  await onboard(page);
  // The app registers its worker on https only; register it by hand on localhost.
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("sw.js");
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  expect(await fontsLoaded(page)).toEqual(ALL);
  await ctx.setOffline(true);
  await page.reload();
  expect(await fontsLoaded(page)).toEqual(ALL);
  await expect(page.locator("#hlist .hb")).toHaveCount(3);
  await page.locator("#hlist .hb").first().click();
  await expect(page.locator("#hlist .hrow.done")).toHaveCount(1);
  await page.click("nav.tabs [data-v=habits]");
  await expect(page.locator("#gridCard table")).toBeVisible();
  await ctx.close();
  expect(errors).toEqual([]);
  expect(away).toEqual([]);
});

test("habit grid exports the month as CSV, private names masked", async ({ page }) => {
  await page.addInitScript(() => delete window.showSaveFilePicker);
  await page.goto("/");
  await onboard(page);
  await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem("stakes.v1"));
    S.daily.habits[1].priv = true;
    localStorage.setItem("stakes.v1", JSON.stringify(S));
  });
  await page.reload();
  await page.locator("#hlist .hb").first().click();
  await page.click("nav.tabs [data-v=habits]");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("[data-x=gCsv]")]);
  expect(dl.suggestedFilename()).toMatch(/^stakes-habits-\d{4}-\d{2}\.csv$/);
  const lines = (await readDl(dl)).trimEnd().split("\r\n");
  expect(lines[0]).toMatch(/^habit,kind,\d{4}-\d{2}-01,/);
  expect(lines).toHaveLength(4);
  expect(lines[2]).toMatch(/^private habit,/);
  const S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(lines.join("\n")).not.toContain(S.daily.habits[1].name);
  expect(S.exported || null).toBeNull(); // a csv is not a backup
});

test("a JSON backup carries habits, checks and coins to a fresh phone", async ({ browser }) => {
  const ctx = await browser.newContext();
  await ctx.addInitScript(() => delete window.showSaveFilePicker);
  const page = await ctx.newPage();
  await page.goto("/");
  await onboard(page);
  for (let i = 0; i < 2; i++) await page.locator("#hlist .hb").nth(i).click();
  await page.click("nav.tabs [data-v=log]");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#expBtn")]);
  const file = await readDl(dl);
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")).daily);
  await ctx.close();

  const ctx2 = await browser.newContext();
  await ctx2.addInitScript(() => delete window.showOpenFilePicker);
  const p2 = await ctx2.newPage();
  await p2.goto("/");
  await p2.evaluate(() => document.querySelector("#impF").classList.remove("hide"));
  await p2.setInputFiles("#impF", {
    name: "b.json",
    mimeType: "application/json",
    buffer: Buffer.from(file),
  });
  await expect(p2.locator("#hlist .hrow.done")).toHaveCount(2);
  const after = await p2.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")).daily);
  expect(after.habits).toEqual(before.habits);
  expect(after.checks).toEqual(before.checks);
  expect(after.ledger).toEqual(before.ledger);
  await ctx2.close();
});
