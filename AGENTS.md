# AGENTS.md

Single source of agent instructions. `CLAUDE.md` imports this file; edit here only.

## Project

Recallo: a static, client-only cognitive screening quiz (not a diagnostic tool) in
Indonesian (`/id/`) and English (`/en/`). Questions are drawn at random from a bank; scoring
runs in the browser. Deployed to Netlify from `public/`.

- Stack: HTML, CSS, vanilla ES modules. No framework, no runtime dependencies, no build step.
- Tests: Node built-in test runner (unit), Playwright script (E2E, not a dependency).

## Structure

```
public/            # everything that is deployed
  index.html       # language chooser (Netlify redirects "/" by browser language)
  id/, en/         # per-language quiz shell (index.html) and About page (about.html)
  js/app.js        # UI flow and rendering (DOM only, no scoring rules, no copy)
  js/ui/           # dom.js (h/s helpers), widgets.js (interactive controls), speech.js (read-aloud with highlight)
  js/scoring.js    # pure scoring rules (authoritative, language-independent)
  js/generate.js   # random session planning and task generation
  js/i18n/         # id.js, en.js (all copy, question bank, words, currency); index.js (getLocale, personalize)
  css/style.css    # design tokens and styles (see DESIGN.md)
  fonts/           # self-hosted Atkinson Hyperlegible (OFL)
tests/unit/        # node:test suites for scoring, generate, i18n parity and pages
tests/e2e/smoke.mjs
netlify.toml       # publish dir and security headers (CSP)
```

## Read before changing

- Scoring or thresholds: `ARCHITECTURE.md` (Scoring model) and `public/{id,en}/about.html#method`; they must agree.
- Questions, copy or references: `RULES.md` (Content rules). Change `id.js` and `en.js` together;
  both About pages must keep the identical reference list.
- UI: `DESIGN.md`. Security headers: `SECURITY.md`. Tests: `TESTING.md`.

## Rules for agents

- Inspect the existing module before adding code; extend `i18n/*.js`/`scoring.js` rather than adding new ones.
- Never hard-code user-facing text in `app.js`; add it to both locale files (`tests/unit/i18n.test.mjs` checks parity).
- Keep `scoring.js` and `generate.js` free of DOM access so they stay testable in Node.
- Never use `innerHTML` or inline scripts/styles; the CSP blocks them. Build DOM with `h()` from `js/ui/dom.js`.
- Do not add dependencies, trackers, analytics, external fonts or CDNs.
- Every bibliography entry must be a peer-reviewed journal article indexed in Scopus, cited
  with verifiable DOI/PubMed link. Do not invent citations, DOIs or study figures.
- Do not reproduce copyrighted instruments (AD8, Mini-Cog, MMSE, MoCA, SAGE, CDR) verbatim.
- Do not claim diagnostic accuracy; thresholds are heuristic and must stay labelled as such.
- Run `npm test` and the E2E smoke test before reporting completion; report actual results.
- Deploying (Netlify) and pushing to a remote require explicit user approval.
