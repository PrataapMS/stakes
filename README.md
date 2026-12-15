<div align="center">

<img src="icon.svg" width="112" alt="Stakes" />

# Stakes

**You already know what the bad ending looks like. This is a game about not getting it.**

Write the life you refuse. Write the one you want. Pick one project and call it a boss.
Then spend thirty days proving which version of you is real.

[![PWA](https://img.shields.io/badge/PWA-installable-c6ff3d?style=flat-square&labelColor=141217)](https://prataapms.github.io/stakes/)
[![no build step](https://img.shields.io/badge/build%20step-none-ff4fa3?style=flat-square&labelColor=141217)](#how-it-is-built)
[![tests](https://img.shields.io/badge/tests-27-4d7cff?style=flat-square&labelColor=141217)](#tests)
[![licence](https://img.shields.io/badge/licence-MIT-ffd23f?style=flat-square&labelColor=141217)](LICENSE)

**[▸ play it](https://prataapms.github.io/stakes/)** · [the loop](#the-loop) · [what is in the box](#what-is-in-the-box) · [how it is built](#how-it-is-built)

</div>

---

## The loop

A day in Stakes is five minutes of attention, spread across the day, that adds up to a record you
cannot argue with.

| When     | What                                                                                               |
| -------- | -------------------------------------------------------------------------------------------------- |
| morning  | **2–3 main quests**, set the night before. Not a to-do list: the things the new you would just do. |
| 11:00    | **reality check** — _what am I avoiding by doing what I am doing right now?_ One honest line.      |
| 13:30    | _if someone filmed my last two hours, what would they say I want?_                                 |
| 15:15    | _am I walking toward the good ending or the bad one?_                                              |
| 17:00    | _what am I pretending does not matter?_                                                            |
| 19:30    | _what did I do today to protect my old identity rather than because I wanted to?_                  |
| 21:00    | _when did I feel most alive today, and when most dead?_                                            |
| any time | **strike the boss** — one step of your one-month project, 20% chance of a critical hit.            |
| night    | **vibe check** — main character era, npc mode, or villain arc. Honesty scores the same as winning. |

Clear every quest, answer three checks and close the day and you get a **perfect day**: a chest,
which opens tomorrow, because you have to come back for it.

## What is in the box

**The build.** The bad ending and the good ending, in your words, on the screen that matters.
Plus an identity, a named enemy, a one-year mission and the rules you wrote for yourself.

**A boss, not a backlog.** One project, three to eight steps, thirty days. Its HP is the steps you
have not done. It taunts you while it is winning and gets nervous when it is not.

**A pet that lives on your progress.** It thrives on a good day, sulks after a missed one and goes
translucent if you vanish for three. It is not a guilt machine: it is always pleased to see you.

**Idea jail.** New shiny idea? Lock it up, earn aura. Bust it out before the boss is dead and it
costs you 150 aura, a streak freeze and a line on your record. You wrote the rule; the app just
remembers it.

**The excavation.** Twenty questions, about forty-five minutes, written by hand, no AI. The deepest
quest in the game, and the one that makes the rest mean anything. Redo it whenever things feel
stuck: every pass is kept and dated, and when your answers change the game asks, field by field,
which version it should run on.

**Everything you wrote, read back.** Six honest lines a day are useless if they only ever go in:

- **question threads** — tap one of the six questions and read every answer you have ever given it,
  newest first. This is where the repeats become impossible to miss.
- **a month ago you wrote…** — answer today's check and the same question's answer from ~30 and ~90
  days back appears underneath, quietly. It lands at the moment of honesty instead of shouting.
- **the dig** — all twenty excavation answers as plain dated text, one pass per chip.
- **find the pattern** — hand one thread's whole history to the coach, and get three blunt lines back.

**The reward layer, unapologetically.** Aura and levels (NPC → side character → … → mythic),
streaks with freezes, chests that drop stickers, wisdom cards and the occasional legendary, 18
badges, a weekly Wrapped story, and a letter to future you that stays sealed until the deadline.

**No dark patterns.** No fake notifications, no fake timers, no invented scarcity, no cost you were
not shown first. Loss aversion and random rewards are the design; deception is not.

## Your data

It is yours and it stays on your device. `localStorage`, one key, no account, no analytics, no
network calls at runtime. Inside Claude it also syncs to a private per-user document; everywhere
else there is no server to sync to and the app says so plainly.

Two exports in **lore → settings**:

- **export backup** → `stakes-backup-<date>.json`, the whole state, what import reads.
- **export my writing** → `stakes-<date>.md`, every question and answer as readable markdown, so
  your writing outlives the app.

After a week without an export, the settings card asks for a fresh one. That is the entire
reminder system.

## Quick start

Node 18+. Nothing else.

```bash
npm install
npx playwright install chromium   # once, for the e2e tests
npm run dev                        # http://localhost:5173
npm test                           # 11 unit + 16 e2e
```

On your phone over the same Wi-Fi: `http://<laptop-ip>:5173`. Installing and the service worker
need HTTPS, so test that on the deployed site.

> **Moving progress between sites.** `localStorage` is per origin, so `localhost` and the deployed
> URL start out as separate saves. **lore → settings → export backup** on one, **import** on the other.

## How it is built

Vanilla HTML, CSS and ES modules. No framework, no bundler, no dependencies at runtime. What you
edit is what the browser runs.

```
stakes/
├── index.html              # all markup + CSS, one <style> block per section, in screen order
├── src/
│   ├── main.js             # boot: load, render, observers, service worker, sync
│   ├── state.js            # S, blank/norm/load/save, the stakes.v1 key
│   ├── rules.js            # pure game rules — levels, streaks, mood, loot. Unit-tested.
│   ├── events.js           # every listener; one delegated data-x click handler
│   ├── render/             # one module per tab + index.js, which calls every r*()
│   ├── data.js dates.js util.js svg.js juice.js caps.js
│   └── pet.js boss.js loot.js letter.js story.js flows.js excavation.js threads.js backup.js
├── sw.js                   # cache-first app shell, refreshed in the background
└── tests/
    ├── unit/               # node --test over rules.js
    ├── smoke.spec.js       # perfect day → chest; missed day → freeze
    └── reading.spec.js     # threads, echo, the dig, redo diff, markdown, v2 → v3
```

Invariants, in order of how much it hurts to break them:

1. The storage key is `stakes.v1`, forever. New fields go in `blank()`; `norm()` merges a loaded
   save over a blank one, so a backup from any older version still opens.
2. Day keys come from `dk()`, the local calendar. Never `toISOString()` — it would roll the day
   over at the wrong midnight for most of the planet.
3. Anything from the user or from storage reaches HTML through `esc()` or `textContent`.
4. Aura is paid once per action (the `x` flag on quests, `patDay`, `perfect`, `exc` passes).
   No change may let anyone farm it by toggling.
5. Every Claude capability goes through `claude_use()`, and a `null` result hides the feature
   quietly. The app is whole with `window.claude` absent.
6. No dark patterns that deceive. Loss aversion and random rewards are fine and intended.
7. `prefers-reduced-motion` is respected, buttons are at least 44 px, it works at 360 px wide.
8. Bump the cache name in `sw.js` whenever a shipped file changes.

A new screen needs an `r*()` called from `render/index.js`. A new action needs a `data-x` case in
`events.js`, never a second document-level listener.

## Scripts

| Command             | What it does                                                    |
| ------------------- | --------------------------------------------------------------- |
| `npm run dev`       | static server on port 5173                                      |
| `npm test`          | unit tests, then e2e                                            |
| `npm run test:unit` | `node --test` over the pure rules                               |
| `npm run test:e2e`  | Playwright on a Pixel 7, light and dark                         |
| `npm run test:ui`   | the same, in Playwright's interactive UI                        |
| `npm run format`    | Prettier, 100 columns                                           |
| `npm run check`     | parse every module as ESM + formatting check. Run before commit |

## Tests

Twenty-seven, and they must pass before any commit.

`rules.js` is pure — state in, answer out, no DOM — so the whole rulebook runs under `node --test`:
the level curve, streaks bridged by freezes, the vibe meter's weights, the order moods win in, the
perfect-day checklist, and the loot table over 20 000 seeded rolls.

The browser tests freeze the clock and copy `localStorage` between contexts to play the next day,
which is how a chest earned tonight is opened tomorrow inside one test.

## Deploy

Two targets, from GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).
Every push and PR runs the checks and tests, and `tools/stage.mjs` copies only the shipped files
into `dist/`.

- **GitHub Pages is the sandbox.** Every push to `main` that passes deploys its `dist/` there, so
  work in progress can be tried on a phone. One-time setup: repo settings → Pages → Source:
  **GitHub Actions** (done; the repo is public). Pages can't set
  `Cache-Control`, so a new `sw.js` can take up to 10 minutes to reach phones there.
- **Netlify is production**, deployed only by hand for a major version: Actions → Deploy → Run
  workflow on `main`, then approve the `production` deployment. That run checks and tests again,
  publishes its `dist/` to Netlify (and Pages) and checks the live `sw.js`. Netlify's own Git
  builds are off in `netlify.toml`. One-time setup: add `NETLIFY_AUTH_TOKEN` (a Netlify personal
  access token) and `NETLIFY_SITE_ID` (the existing site, so saves on its URL carry over) as
  repository secrets.
- **Who can change what.** `main` and `v*` tags can only be changed directly by the repo admin;
  anyone else needs a pull request that passes the checks and gets the code owner's review
  ([`.github/CODEOWNERS`](.github/CODEOWNERS)). The `production` environment needs the owner's
  approval and deploys only from `main`. Secret scanning with push protection is on.

The two URLs are separate origins: a save made on one does not appear on the other; move it with
export backup and import.

Then open the HTTPS URL in Chrome → menu → **Install app**.

**Whenever a shipped file changes, bump the cache name in `sw.js`** (`stakes-v3` → `stakes-v4`), or
installed phones keep serving the old shell until their next background refresh.

## Licence

[MIT](LICENSE). Take it, change it, make your own.
