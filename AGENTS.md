# AGENTS.md

Single source of agent instructions. `CLAUDE.md` imports this file; edit here only.

## Project

Cek Daya Ingat: an Indonesian-language, static, client-only cognitive screening quiz
(not a diagnostic tool). Questions are drawn at random from a bank; scoring runs in the
browser. Deployed to Netlify from `public/`.

- Stack: HTML, CSS, vanilla ES modules. No framework, no runtime dependencies, no build step.
- Tests: Node built-in test runner (unit), Playwright script (E2E, not a dependency).

## Structure

```
public/            # everything that is deployed
  index.html       # quiz shell
  about.html       # method, limitations, bibliography (Scopus-indexed journals only)
  js/app.js        # UI flow and rendering (DOM only, no scoring rules)
  js/scoring.js    # pure scoring rules (authoritative)
  js/generate.js   # random session planning and task generation
  js/content.js    # copy, question bank, word pool, result levels
  css/style.css    # design tokens and styles (see DESIGN.md)
  fonts/           # self-hosted Atkinson Hyperlegible (OFL)
tests/unit/        # node:test suites for scoring/generate/content
tests/e2e/smoke.mjs
netlify.toml       # publish dir and security headers (CSP)
```

## Read before changing

- Scoring or thresholds: `ARCHITECTURE.md` (Scoring model) and `public/about.html#metode`; they must agree.
- Questions or references: `RULES.md` (Content rules).
- UI: `DESIGN.md`. Security headers: `SECURITY.md`. Tests: `TESTING.md`.

## Rules for agents

- Inspect the existing module before adding code; extend `content.js`/`scoring.js` rather than adding new ones.
- Keep `scoring.js` and `generate.js` free of DOM access so they stay testable in Node.
- Never use `innerHTML` or inline scripts/styles; the CSP blocks them. Build DOM with `h()` in `app.js`.
- Do not add dependencies, trackers, analytics, external fonts or CDNs.
- Every bibliography entry must be a peer-reviewed journal article indexed in Scopus, cited
  with verifiable DOI/PubMed link. Do not invent citations, DOIs or study figures.
- Do not reproduce copyrighted instruments (AD8, Mini-Cog, MMSE, MoCA, SAGE, CDR) verbatim.
- Do not claim diagnostic accuracy; thresholds are heuristic and must stay labelled as such.
- Run `npm test` and the E2E smoke test before reporting completion; report actual results.
- Deploying (Netlify) and pushing to a remote require explicit user approval.
