<div align="center">

<img src="icon.svg" width="112" alt="Stakes" />

# Stakes

**A habit tracker that plays like a game, and a life reset that keeps score.**

Tick your habits in ten seconds a day, beat a monthly boss with them, and keep a streak, a pet and
a pile of loot alive. When you're ready for the deep end, write the life you refuse, the one you
want, and spend thirty days proving which version of you is real.

[![checks](https://github.com/PrataapMS/stakes/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/PrataapMS/stakes/actions/workflows/deploy.yml)
[![PWA](https://img.shields.io/badge/PWA-installable-c6ff3d?style=flat-square&labelColor=141217)](https://prataapms.github.io/stakes/)
[![offline](https://img.shields.io/badge/works-offline-3ddc97?style=flat-square&labelColor=141217)](#your-data)
[![no build step](https://img.shields.io/badge/build%20step-none-ff4fa3?style=flat-square&labelColor=141217)](#how-it-is-built)
[![board](https://img.shields.io/badge/project-board-4d7cff?style=flat-square&labelColor=141217)](https://github.com/users/PrataapMS/projects/5)
[![licence](https://img.shields.io/badge/licence-MIT-ffd23f?style=flat-square&labelColor=141217)](LICENSE)

**[▸ try it (sandbox)](https://prataapms.github.io/stakes/)** · [get started](#get-started) ·
[daily habits](#daily-habits) · [the reset](#the-reset) · [how it is built](#how-it-is-built) ·
[contribute](#contribute) · [roadmap](https://github.com/users/PrataapMS/projects/5)

<br>

<a href="fastlane/metadata/android/en-US/images/phoneScreenshots/1.png"><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/1.png" width="24%" alt="Today: the pet and today's habits, two ticked" /></a>
<a href="fastlane/metadata/android/en-US/images/phoneScreenshots/2.png"><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/2.png" width="24%" alt="The monthly boss, one-off tasks and bounties" /></a>
<a href="fastlane/metadata/android/en-US/images/phoneScreenshots/3.png"><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/3.png" width="24%" alt="Your progress: this week, streak and weekly completion" /></a>
<a href="fastlane/metadata/android/en-US/images/phoneScreenshots/5.png"><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/5.png" width="24%" alt="The monthly habit grid with the daily completion line" /></a>

<a href="fastlane/metadata/android/en-US/images/phoneScreenshots/4.png"><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/4.png" width="24%" alt="Completion by weekday and the hours you check in" /></a>
<a href="fastlane/metadata/android/en-US/images/phoneScreenshots/6.png"><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/6.png" width="24%" alt="Year heatmap and per-habit insights" /></a>
<a href="fastlane/metadata/android/en-US/images/phoneScreenshots/7.png"><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/7.png" width="24%" alt="Wrapped: the week as story cards" /></a>
<a href="fastlane/metadata/android/en-US/images/phoneScreenshots/8.png"><img src="fastlane/metadata/android/en-US/images/phoneScreenshots/8.png" width="24%" alt="The shop: freezes, refills and themes" /></a>

<sub>today · boss, tasks & bounties · progress · monthly grid · weekdays & hours · insights ·
wrapped · shop. Real app on a phone, six weeks in. Regenerate with <code>npm run shots</code>.</sub>

</div>

---

## Get started

**On your phone.** Open **[prataapms.github.io/stakes](https://prataapms.github.io/stakes/)** in
Chrome → menu → **Install app**. Three questions and you're on day 1. No account, nothing to sign.
That URL is the sandbox: it carries the latest build from `main`, so expect new things (and the
odd rough edge). Back up from **lore → settings** if your streak matters to you.

**On your laptop.** Node 18+ and nothing else.

```bash
git clone https://github.com/PrataapMS/stakes.git && cd stakes
npm install
npx playwright install chromium   # once, for the browser tests
npm run dev                        # http://localhost:5173
npm test                           # unit tests, then Playwright on a Pixel 7 (light + dark)
```

On a phone on the same Wi-Fi: `http://<laptop-ip>:5173`. Installing and the service worker need
HTTPS, so try those on the deployed site.

## Daily habits

The part you open every day. A full check-in takes under ten seconds.

**Three taps to a starter set.** What are you levelling up (body, mind, money & career,
discipline, peace: pick two)? Where are you at (fresh start, bouncing back, already locked in)?
Optionally, what fills most of your days (studying, working, caring for others, retired, in
between), so a student isn't asked to log their spending? When does your day start? You get 3–6
starter habits sized to your answers, plus a few more ideas to swap in, a pass threshold, hearts,
a day boundary (1 a.m. still counts as last night) and your first monthly boss. Edit everything
later.

**A habit library, not a blank form.** About 40 well-known habits (move, daylight, read, deep
work, save, plan tomorrow, outside, call someone…), each with a sensible target and a one-line
reason. A new habit starts with a row of ideas you don't have yet: one tap fills it in.

**Today.** Tap a habit and it's done. Hold it (or tap ⋯) to skip without penalty, log a value
against its target, add a note, or mark a quit habit as slipped (logged honestly, never shamed).
Below it: one-off tasks with a ring and one-tap carry-over, the monthly boss, and bounties.

**The game around it.**

| Thing         | How it works                                                                                                   |
| ------------- | -------------------------------------------------------------------------------------------------------------- |
| aura & levels | 10 × difficulty per habit, 15 for a clean day on a quit habit, +25 for a perfect day, × a combo of up to 1.5   |
| streak        | a day counts when its habits meet your threshold (50 / 60 / 80%); days with nothing scheduled don't break it   |
| freezes       | a missed day spends one automatically, but only when there is a streak worth saving                            |
| hearts        | a missed day without a freeze costs one; a perfect day gives one back. At zero: comeback mode, never lost aura |
| monthly boss  | HP = this month's scheduled check-ins × your share. Every check-in is a hit, a perfect day crits for 3         |
| bounties      | 3 daily, 2 weekly, 1 monthly challenge, the same all day, claimed once for coins                               |
| ghost rival   | your best week so far. The planner says how far ahead or behind it you are; beating it pays                    |

Aura, coins and boss damage are paid **once per habit per day**. Un-ticking never refunds,
re-ticking never pays again, and logging an older day keeps the record honest but pays nothing.

**Habits tab.** A planner (a week of day rings, and a day board where you plan tasks ahead or log
a past day late) and the monthly grid: habit rows by day columns, month % and streak per habit,
done and missed per day, and a daily % line against your threshold.

**Your progress.** The Habits tab opens with how you are doing: this week against the same days
of last week, streak against your best, a 12-week trend with the pass line, the weekday that
slips, and the hours you actually check in, next to your reminder time. Below the grid: a year
heatmap, each habit's month %, streaks and strong and weak weekday, and the weakest habit with
one honest suggestion (shrink it, move it, or archive it). Every chart shows its value on hover
or keyboard focus and has a table of the numbers.

**The weekend.** On Saturday and Sunday (Monday catches up) a 2-minute weekly review: the week in
numbers, what worked, what got in the way, one change, and a tap to make that change. **Wrapped**
turns a week or a month into three story-sized cards to share or save. Private habits and your
reset answers never appear on them.

**Reminders without notifications.** After your reminder time, a banner on Today says how many
more habits keep the streak alive. In settings you can save a daily calendar event, so your
phone's own calendar does the pinging.

## The reset

The deep end, there whenever you want it (the app offers it on day 3). Your main quests can
become daily habits that remember what they are fighting, and each new month opens with a short
reset check before the boss shows its face. Write the life you refuse
(the bad ending) and the one you want (the good ending), pick one one-month project and call it a
boss. It adds a second daily loop: five minutes of attention, spread across the day, that adds up
to a record you cannot argue with. Its streak and aura are the same ones your habits feed.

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

### What is in the box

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
streaks with freezes, chests that drop stickers, wisdom cards and the occasional legendary, 31
badges, a weekly Wrapped story, and a letter to future you that stays sealed until the deadline.

**No dark patterns.** No fake notifications, no fake timers, no invented scarcity, no cost you were
not shown first. Loss aversion and random rewards are the design; deception is not.

## Your data

It is yours and it stays on your device: `localStorage`, one key, no account, no analytics, no
network calls at runtime. Inside Claude it also syncs to a private per-user document; everywhere
else there is no server, and the app says so plainly.

Three buttons in **lore → settings**:

- **export backup** → `stakes-backup-<date>.json`, everything (habits included). This is what
  import reads.
- **import backup** → restores one.
- **export my writing** → `stakes-<date>.md`, every question and answer as readable markdown, so
  your writing outlives the app.

On the **habits** tab, **export this month (.csv)** saves `stakes-habits-<month>.csv`: one row per
habit, one column per day (1 done, 0 missed, skip, slip), ready for Google Sheets or Excel. Private
habits keep their row but not their name. In **settings**, **add to calendar** saves a daily `.ics`
reminder at your check-in time, so your calendar app does the pinging.

Files land in **Downloads**. On a computer, Chrome and Edge ask where to save: make a `stakes`
folder once and they open there every time after, for import too. After a week without a backup,
the settings card asks for a fresh one.

The full privacy policy is [privacy.html](privacy.html), also served with the app.

> `localStorage` is per site, so `localhost`, the sandbox and production start as separate saves.
> Export on one, import on the other.

## How it is built

Vanilla HTML, CSS and ES modules. No framework, no bundler, no dependencies at runtime. What you
edit is what the browser runs.

```
stakes/
├── index.html              # all markup + CSS, one <style> block per section, in screen order
├── src/
│   ├── main.js             # boot: load, settle habit days, render, service worker, sync
│   ├── state.js            # S, blank/norm/load/save, the stakes.v1 key, migrations
│   ├── rules.js            # pure reset rules: levels, the shared streak, mood, loot. Unit-tested
│   ├── events.js           # every listener; one delegated data-x click handler
│   ├── daily/              # daily habits
│   │   ├── engine.js       #   pure: schedule, day stats, settle(), hearts, boss, ghost
│   │   ├── tune.js         #   every habit number in one place
│   │   ├── packs.js        #   starter packs + the onboarding generator (pure)
│   │   ├── bounty.js       #   seeded bounties (pure)
│   │   ├── act.js          #   habit actions; events.js hands it every data-x first
│   │   └── today.js grid.js tasks.js boss.js bountyCard.js editor.js onboard.js copy.js clock.js
│   ├── render/             # one module per reset tab + index.js, which calls every r*()
│   ├── data.js dates.js util.js svg.js juice.js caps.js
│   └── pet.js boss.js loot.js letter.js story.js flows.js excavation.js threads.js backup.js
├── sw.js                   # cache-first app shell, refreshed in the background
├── tools/                  # syntax check; stage.mjs copies the shipped files into dist/
└── tests/
    ├── unit/               # node --test: rules, the habit engine, packs (all 810 answers), bounties
    ├── daily.spec.js       # onboarding → perfect day, settling missed days, grid, tasks, boss, bounties
    ├── backup.spec.js      # save dialog vs download, import round trip
    ├── smoke.spec.js       # perfect reset day → chest; missed day → freeze
    └── reading.spec.js     # threads, echo, the dig, redo diff, markdown, old saves
```

Invariants, in order of how much it hurts to break them:

1. The storage key is `stakes.v1`, forever. New fields go in `blank()`; `norm()` merges a loaded
   save over a blank one, so a backup from any older version still opens.
2. Day keys come from `dk()`, the local calendar. Never `toISOString()` — it would roll the day
   over at the wrong midnight for most of the planet.
3. Anything from the user or from storage reaches HTML through `esc()` or `textContent`.
4. Aura is paid once per action (the `x` flag on quests and check-ins, `patDay`, `perfect`,
   `D.perf`, `exc` passes). Boss HP is derived from check-ins. No change may let anyone farm by
   toggling.
5. Every Claude capability goes through `claude_use()`, and a `null` result hides the feature
   quietly. The app is whole with `window.claude` absent.
6. No dark patterns that deceive. Loss aversion and random rewards are fine and intended.
7. `prefers-reduced-motion` is respected, buttons are at least 44 px, it works at 360 px wide.
8. Bump the cache name in `sw.js` whenever a shipped file changes.

A new screen needs an `r*()` called from `render/index.js`. A new action needs a `data-x` case in
`events.js`, never a second document-level listener.

## Scripts

| Command             | What it does                                                      |
| ------------------- | ----------------------------------------------------------------- |
| `npm run dev`       | static server on port 5173                                        |
| `npm test`          | unit tests, then e2e                                              |
| `npm run test:unit` | `node --test` over the pure rules                                 |
| `npm run test:e2e`  | Playwright on a Pixel 7, light and dark                           |
| `npm run test:ui`   | the same, in Playwright's interactive UI                          |
| `npm run format`    | Prettier, 100 columns                                             |
| `npm run check`     | parse every module as ESM + formatting check. Run before commit   |
| `npm run shots`     | store screenshots, icon and feature graphic (needs `npm run dev`) |

## Tests

They must pass before any commit, and CI runs them on every push and pull request.

The rules are pure (state and the day in, answer out, no DOM, no clock), so they run under
`node --test`: the level curve, the shared streak with freezes and neutral days, `settle()` over 1,
3 and 40 missed days and run twice, freeze before heart, comeback mode, the combo, coins against
the ledger, a full simulated boss month, all 810 onboarding answers, seeded bounties, and the loot
table over 20 000 rolls.

The browser tests freeze the clock and copy `localStorage` between contexts to play the next day,
which is how a chest earned tonight opens tomorrow and three days away settle in order, inside one
test.

## Contribute

Work is tracked on the **[Stakes v2 project board](https://github.com/users/PrataapMS/projects/5)**:
one issue per task, labelled by phase (`phase 1` … `phase 5`, `repo`), moved through Todo → In
Progress → Done. Issues marked `owner task` need the maintainer (accounts, people); `blocked` ones
wait on a decision.

- **Commit names start with the issue number**: `#15 Add bounties: seeded daily, weekly and
monthly challenges`. The commit that finishes a task ends its message with `Closes #15`.
- Small commits. `npm run check` and `npm test` pass before each one. New game numbers go in
  `src/daily/tune.js` (or `rules.js`) in the same commit.
- `main` is protected: outside the maintainer, changes land through a pull request that passes the
  checks and gets the code owner's review. Workflows from first-time contributors wait for
  approval.
- Copy is lowercase, warm and a little unhinged, never shaming. Read the invariants above before
  touching storage, dates or rewards.

Found a security problem? Report it privately from the repo's **Security** tab.

## Deploy

Two targets, from GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).
Every push and PR runs the checks and tests, and `tools/stage.mjs` copies only the shipped files
into `dist/`.

- **GitHub Pages is the sandbox.** Every push to `main` that passes deploys its `dist/` there, so
  work in progress can be tried on a phone: [prataapms.github.io/stakes](https://prataapms.github.io/stakes/).
  Pages can't set `Cache-Control`, so a new `sw.js` can take up to 10 minutes to reach phones.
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

**Whenever a shipped file changes, bump the cache name in `sw.js`** (`stakes-v3` → `stakes-v4`), or
installed phones keep serving the old shell until their next background refresh.

## Roadmap

Phases from the v2 plan, each an issue on the [board](https://github.com/users/PrataapMS/projects/5):

1. **Core and daily habits**: engine, onboarding, Today, editor, tasks, planner, grid. Mostly done.
2. **Game layer**: monthly boss, bounties, shop, badges, urge button, streak-at-risk reminders.
3. **Depth**: reset → habits, insights, weekly review, Wrapped cards, ghost rival.
4. **Android**: Capacitor wrapper, Play closed test, F-Droid and IzzyOnDroid.
5. **Paid, later**: a one-time Pro unlock for cosmetics; a subscription only for things that cost
   money every month (an AI coach, encrypted sync). No ads, no bought coins, ever.

## Licence

[MIT](LICENSE). Take it, change it, make your own.

The typefaces bundled in `fonts/` keep their own licence, the SIL Open Font License 1.1:
[Unbounded](fonts/OFL-Unbounded.txt) and [DM Sans](fonts/OFL-DMSans.txt).
