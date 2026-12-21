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
  rupiah parsing, clock/shop per-item scoring, band boundaries, questionnaire cap, perfect and empty
  sessions for several task pairs, unknown task rejection.
- Generation (seeded PRNG): bank shape and uniqueness, token personalisation (carer wording has no "saya"),
  one item per domain, two tasks from different groups, every bank item and task reachable, word pool
  uniqueness, valid ranges for shop and clock tasks, unique clock options with exactly one correct.

**E2E (`tests/e2e/smoke.mjs`)** — served with the production CSP:
- Intro validation (mode + consent required), Back keeps answers, both self and carer modes,
  N random sessions answered correctly must reach level 0 and 0/24, result table lists exactly the
  asked domains, restart produces a new session, About page shows 15 references, no console/CSP errors.

## Not covered / limitations

- No clinical validation of the quiz (out of scope for software tests).
- No automated cross-browser run (Chromium only), no automated accessibility audit, no visual regression.
- Load/performance, concurrency, backup and migration tests are not applicable (static site, no state).

## Completion criteria

Before reporting a change complete: unit tests pass, E2E smoke passes (≥ 8 runs to cover task variants),
`about.html` and `ARCHITECTURE.md` reflect any scoring change, and actual results are recorded in the PR or commit.
