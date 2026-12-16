// Cache-first app shell, refreshed in the background.
// Invariant 8: bump C whenever a shipped file changes, or installed phones keep
// serving the old shell until their next background refresh.
const C = "stakes-v29";
const A = [
  "./",
  "index.html",
  "privacy.html",
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable-512.png",
  "fonts/unbounded.woff2",
  "fonts/dm-sans.woff2",
  "src/main.js",
  "src/events.js",
  "src/state.js",
  "src/rules.js",
  "src/data.js",
  "src/dates.js",
  "src/util.js",
  "src/caps.js",
  "src/svg.js",
  "src/juice.js",
  "src/pet.js",
  "src/boss.js",
  "src/loot.js",
  "src/letter.js",
  "src/story.js",
  "src/flows.js",
  "src/excavation.js",
  "src/threads.js",
  "src/backup.js",
  "src/render/index.js",
  "src/render/today.js",
  "src/render/game.js",
  "src/render/log.js",
  "src/render/ideas.js",
  "src/daily/engine.js",
  "src/daily/tune.js",
  "src/daily/packs.js",
  "src/daily/act.js",
  "src/daily/clock.js",
  "src/daily/copy.js",
  "src/daily/onboard.js",
  "src/daily/today.js",
  "src/daily/editor.js",
  "src/daily/tasks.js",
  "src/daily/grid.js",
  "src/daily/boss.js",
  "src/daily/bounty.js",
  "src/daily/bountyCard.js",
  "src/daily/shop.js",
  "src/daily/badges.js",
  "src/daily/urge.js",
  "src/daily/remind.js",
  "src/entitlements.js",
  "src/daily/csv.js",
  "src/daily/offer.js",
  "src/daily/suggest.js",
  "src/daily/mcheck.js",
  "src/daily/month.js",
  "src/daily/insights.js",
  "src/daily/insightsCard.js",
  "src/daily/charts.js",
  "src/daily/progress.js",
  "src/daily/progressCard.js",
  "src/tip.js",
  "src/daily/review.js",
  "src/daily/reviewCard.js",
  "src/daily/wrapped.js",
  "src/daily/wrappedCard.js",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(A)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))),
  );
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then((r) => {
      const f = fetch(e.request)
        .then((n) => {
          if (n.ok && new URL(e.request.url).origin === location.origin) {
            const cp = n.clone();
            caches.open(C).then((c) => c.put(e.request, cp));
          }
          return n;
        })
        .catch(() => r);
      return r || f;
    }),
  );
});
