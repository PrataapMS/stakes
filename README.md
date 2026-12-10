# Stakes

A gamified life-reset PWA. You write a bad ending (anti-vision) and a good ending (vision),
fight a one-month **boss** (one project), clear 2–3 **main quests** a day, answer timed
**reality checks**, and close each day with a **night vibe check**. A blob **pet** reacts to
your progress; streaks, aura (XP), chests, stickers, badges, a weekly **Wrapped** story and a
sealed **letter to future you** keep you coming back.

No framework, no build step: plain HTML + CSS + one JS file, offline-capable via a service
worker. Everything is stored locally in the browser; there is no account and no server.

## Quick start

Requirements: Node 18+ (for the dev server and tests). Nothing else.

```bash
npm install
npx playwright install chromium   # once, for tests
npm run dev                        # http://localhost:5173
npm test                           # end-to-end tests (light + dark phone)
```

Open http://localhost:5173 on your laptop, or on your phone over the same Wi-Fi at
`http://<laptop-ip>:5173`. The service worker and "Install app" need HTTPS, so install testing
is done on the deployed site.

### Moving your progress between sites

Data lives in the browser's `localStorage` per site, so `localhost` and the deployed URL each
start empty. Use **Lore tab → settings → export backup** on one, then **import** on the other.

## Project layout

```
stakes/
├── index.html            # all markup + CSS, one <style> block per section, in screen order
├── app.js                # all behaviour: state, rendering, game rules, events, sync
├── sw.js                 # service worker: cache-first app shell, network update in background
├── manifest.webmanifest  # PWA install metadata
├── icon.svg              # app icon (pet face on lime)
├── netlify.toml          # deploy config + no-cache headers for sw/manifest
└── tests/smoke.spec.js   # Playwright e2e: perfect day → chest; missed day → freeze
```

## Scripts

| Command           | What it does                                              |
| ----------------- | --------------------------------------------------------- |
| `npm run dev`     | Static server on port 5173                                |
| `npm test`        | Playwright e2e on a Pixel 7 viewport, light and dark      |
| `npm run test:ui` | Same, in Playwright's interactive UI                      |
| `npm run format`  | Prettier, 100-column lines                                |
| `npm run check`   | Syntax check + formatting check (run before every commit) |

## Deploy (Netlify)

Publish directory `.`, no build command; `netlify.toml` already says this. Then on your phone,
open the HTTPS URL in Chrome → menu → **Install app**.

**When you ship a change**, bump the cache name in `sw.js` (`stakes-v2` → `stakes-v3`), or
installed phones keep serving the old app shell until the next background refresh.

## Licence

No licence granted; all rights reserved.
