# TESTING.md

## Commands

```bash
npm test                                    # unit tests (node:test)
npm run test:e2e                            # E2E smoke (needs Playwright + Chromium)
node tests/e2e/smoke.mjs --runs 10 --screenshots ./shots
```

If Playwright is installed globally, run E2E with `NODE_PATH=$(npm root -g)`.

## What is covered

**Unit (`tests/unit/`)**
- Scoring: orientation (blank ≠ index 0, time wrap at midnight, partial year), serial 7s (slip counted once,
  garbage input), backward sequences for months and weekdays, recall typo tolerance and duplicates,
  clock-setting tolerance, shop totals, band boundaries, questionnaire cap, perfect and empty
  sessions for several task pairs, unknown task rejection.
- Level ranges and names shown in the result and on the About page match the scoring code.
- Read aloud: sentence splitting and word lookup.
- Generation (seeded PRNG): one item per domain, two tasks from different groups, every bank item and
  task reachable, valid shop tasks for both currencies, every clock time reachable.
- i18n and pages: both locales have identical structure; per locale 6×5 unique bank items, no unfilled
  tokens, word pool unique and free of month/day names, valid money settings; carer wording third person
  and self wording first person; `<html lang>`, language switch and anchors on all four pages; identical
  15-item reference lists; every citation number exists. Change can be built from each currency's notes and coins.

**E2E (`tests/e2e/smoke.mjs`)** — served with the production CSP, run for **both** `id` and `en`
(labels come from the locale files):
- Safeguards: double tap answers one question only, device Back returns to the previous question and asks
  before leaving part 2, blank answers warn once, flower progress (petal count per step), larger text and dyslexia mode toggles.
- Read aloud with a scripted voice: word and sentence highlight, stop, missing voice, consent for online voices,
  no result to online voices, failure message. Real voices are not covered.
- Language chooser and switch, intro validation (mode + consent required), Back keeps answers, both self and carer modes,
  N random sessions answered correctly must reach level 0 and 0/24, result table lists exactly the
  asked domains, recall words come from the page's language, restart produces a new session,
  About page shows 15 references and the method anchor, no console/CSP errors.
- `--lang id` / `--lang en` runs one language, so both can run in parallel.
- Not covered locally: Netlify language redirects (check on the deployed site).

## Not covered / limitations

- No clinical validation of the quiz (out of scope for software tests).
- No automated cross-browser run (Chromium only), no visual regression. Accessibility was
  checked by hand-run axe-core on every screen (not part of the repo); no test with a real screen reader or phone.
- Load/performance, concurrency, backup and migration tests are not applicable (static site, no state).

## Completion criteria

Before reporting a change complete: unit tests pass, E2E smoke passes (≥ 8 runs to cover task variants),
`about.html` and `ARCHITECTURE.md` reflect any scoring change, and actual results are recorded in the PR or commit.
