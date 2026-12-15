// Export and import: a plain download where there is no save dialog, the save dialog
// where there is one, and a backup that round-trips habits and all.
const { test, expect } = require("@playwright/test");

const seeded = () => {
  const p = (n) => String(n).padStart(2, "0");
  const d = new Date();
  const k = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  return {
    v: 4,
    created: k,
    xp: 123,
    freezes: 1,
    frozen: [],
    days: {},
    setup: { done: true, anti: "a", boss: { name: "", end: k, steps: [] } },
    daily: { on: false },
  };
};

test("no save dialog: export backup is a normal download", async ({ page }) => {
  await page.addInitScript(() => {
    delete window.showSaveFilePicker;
    delete window.showOpenFilePicker;
  });
  await page.goto("/");
  await page.evaluate((s) => localStorage.setItem("stakes.v1", JSON.stringify(s)), seeded());
  await page.reload();
  await page.click("nav.tabs [data-v=log]");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#expBtn")]);
  expect(dl.suggestedFilename()).toMatch(/^stakes-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const body = JSON.parse(
    await (await dl.createReadStream()).toArray().then((c) => Buffer.concat(c).toString()),
  );
  expect(body.xp).toBe(123);
  await expect(page.locator("#syncL")).toContainText("backed up today");
});

test("with a save dialog: it opens in Downloads and remembers the folder", async ({ page }) => {
  await page.addInitScript(() => {
    window.showSaveFilePicker = async (opts) => {
      window.__opts = opts;
      let buf = "";
      return {
        name: opts.suggestedName,
        createWritable: async () => ({
          write: async (b) => (buf += await b.text()),
          close: async () => sessionStorage.setItem("saved", buf),
        }),
      };
    };
    window.showOpenFilePicker = async (opts) => {
      window.__openOpts = opts;
      return [{ getFile: async () => new File([sessionStorage.getItem("saved")], "b.json") }];
    };
  });
  await page.goto("/");
  await page.evaluate((s) => localStorage.setItem("stakes.v1", JSON.stringify(s)), seeded());
  await page.reload();
  await page.click("nav.tabs [data-v=log]");
  await page.click("#expBtn");
  await page.waitForFunction(() => sessionStorage.getItem("saved"));
  const opts = await page.evaluate(() => window.__opts);
  expect(opts.startIn).toBe("downloads");
  expect(opts.id).toBe("stakes");

  // change something, then import the backup back
  await page.evaluate(() => {
    const S = JSON.parse(localStorage.getItem("stakes.v1"));
    S.xp = 999;
    localStorage.setItem("stakes.v1", JSON.stringify(S));
  });
  await page.reload();
  await page.click("nav.tabs [data-v=log]");
  await page.click("#impBtn");
  await expect(page.locator("#stats")).toContainText("123");
  expect((await page.evaluate(() => window.__openOpts)).id).toBe("stakes");
  const S = await page.evaluate(() => JSON.parse(localStorage.getItem("stakes.v1")));
  expect(S.xp).toBe(123);
  expect(S.v).toBe(4);
  expect(S.daily).toBeTruthy();
});
