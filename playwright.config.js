// @ts-check
const { defineConfig, devices } = require("@playwright/test");

// The e2e suite gets its own port and always starts its own server, so it never tests whatever
// else is on 5173 (`npm run dev`, or another project's Vite). A taken port fails at once.
const PORT = Number(process.env.PORT) || 5174;
const URL = `http://localhost:${PORT}`;

module.exports = defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.js",
  timeout: 60_000,
  use: { baseURL: URL, trace: "retain-on-failure" },
  webServer: { command: `npx serve -l ${PORT} .`, url: URL, reuseExistingServer: false },
  projects: [
    { name: "phone-light", use: { ...devices["Pixel 7"], colorScheme: "light" } },
    { name: "phone-dark", use: { ...devices["Pixel 7"], colorScheme: "dark" } },
  ],
});
