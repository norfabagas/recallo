# RULES.md

## Engineering principles

- KISS/YAGNI: static files, vanilla JS modules, no build, no runtime dependencies.
- Separation: `i18n/<lang>.js` (data/copy) → `generate.js` (randomness) → `scoring.js` (rules) → `app.js` (UI).
  Scoring and generation are pure functions; `rng` is injectable for deterministic tests.
- DRY: one questionnaire bank per language with subject tokens instead of duplicated self/carer text; one shared reference list (tested identical) on both About pages.
- Business rules (weights, bands, task groups) live only in `scoring.js`/`generate.js` and are
  documented in `ARCHITECTURE.md` and both `about.html` pages. Change them together.

## Code quality

- No `innerHTML`, no inline handlers/styles (CSP). Unknown task or screen ids throw.
- Unanswered inputs are scored as wrong, never as index 0 (`toIndex()` guards this).
- Remove dead code and unused exports when changing modules.

## Content rules

- Every locale must have the same structure as the others (tested). Add a language by copying
  `en.js`, translating it, registering it in `i18n/index.js`, adding `/<lang>/` pages and a redirect.
- Questions are original wording based on published symptom domains; do not copy
  copyrighted instruments verbatim.
- Bank invariants (tested): 6 domains × 5 items; 1 item per domain per session; optional tasks
  from 2 different groups; every optional task max = 4.
- References: peer-reviewed journal articles indexed in Scopus only, APA 7, alphabetical,
  with DOI or PubMed link. Verify before adding.

## Application boundaries

Client-only app: all logic runs in the user's browser by design and nothing is stored or
transmitted. There is no server, account or authorization surface. Results are informational;
the browser is the only execution boundary and a user can alter their own result. This is accepted
because the result has no effect beyond the user's own screen.

## Dependencies

None at runtime. Dev-time: Node ≥ 20 (built-in test runner) and Playwright with Chromium for E2E,
used from the environment and not pinned in this repo. Font: Atkinson Hyperlegible (SIL OFL 1.1).
