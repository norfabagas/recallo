# ARCHITECTURE.md

## System

Static site served by Netlify's CDN. No backend, database, API, cookies or storage. All logic runs
in the browser; answers live in memory and disappear when the tab closes.

```
Browser ── GET static files ──> Netlify CDN (public/, headers from netlify.toml)
   └─ app.js ─ uses ─> i18n/<lang>.js (copy + bank) ─> generate.js (plan + random tasks) ─> scoring.js (pure rules)
```

## Languages

- URLs: `/id/` and `/en/` (quiz and `about.html` each). `/` redirects by `Accept-Language`
  (Indonesian → `/id/`, anything else → `/en/`, Netlify `Language` condition); without Netlify,
  `/index.html` is a language chooser. Old `/about.html` → 301 to `/id/about.html`.
- `app.js` reads `<html lang>` and loads the matching locale (`getLocale`, Indonesian fallback).
- Locales share one shape: calendar names, 48-word pool, 6×5 questionnaire bank with subject tokens
  (`{S}`, `{nya}` / `{S}`, `{S_lower}`, `{poss}`, `{Poss}`), currency settings, levels, UI strings.
- Shopping task currency: IDR (no decimals, Rp50.000/Rp100.000 notes) and USD (cents, $20/$50 bills).
  Amounts are stored in minor units; the user taps the locale's notes and coins (`money.pieces`).
- Switching language starts a new session (state is per page and not stored).

## Session flow

1. `planSession()` picks 1 questionnaire item per domain (6 of 30) and 2 optional tasks from 2 different
   groups: attention (`serial`), working memory (`months` | `days`), visuospatial (`clock`), executive (`shop`).
2. `buildSteps()` turns the plan into screens: intro → 6 questions → instructions → words → orientation →
   optional task screens (clock and shop have 2 items each) → recall → result (~12 screens).
3. `scoreSession()` computes per-domain errors, total, and level.

## Interaction

`js/ui/widgets.js` holds the controls (answer tiles, word cards with optional browser speech, number
pad, ordered tiles, money builder, settable clock); `js/ui/dom.js` the DOM helpers. Controls mutate the
session state and never reveal correctness during the quiz, to avoid biasing results. Read-aloud uses the
browser's `speechSynthesis`, only when a word card is tapped.

## Scoring model (heuristic, not validated)

| Domain | Rule | Max |
|---|---|---|
| Orientation (always) | year 4, month 3, weekday 1, time >60 min off 2 | 10 |
| Delayed recall (always) | 2 per missed word (1-letter typo tolerated for words ≥5 letters) | 6 |
| Serial 7s | 1 per wrong step of 4, judged against previous answer | 4 |
| Months/days backward | 1 per wrong item of 4 | 4 |
| Clock setting (minute exact; hour hand from numeral to true position ±12°) | 2 per wrong clock of 2 | 4 |
| Change (notes and coins) | 2 per total that is not exact, of 2 | 4 |

Total max = 10 + 6 + 2 × 4 = 24. Bands: 0–4 → 0, 5–8 → 1, 9–13 → 2, ≥14 → 3.
Questionnaire "yes" count (0–6): 0–1 → 0, 2–3 → 1, ≥4 → 2. Level = max of both bands.
Rationale and sources: `public/{id,en}/about.html#method`.

## Decisions and trade-offs

- **Client-only:** no personal health data leaves the device; trade-off: no aggregate data, no validation study.
- **Fixed domain coverage with random items:** keeps sessions short and comparable while preventing memorisation.
- **Equal max per optional task:** any task pair yields the same total maximum, so bands stay stable.
- **Device clock for orientation:** simple and offline; wrong device time causes wrong scoring (documented limitation).

## Performance and reliability

Total payload ≈ 100 KB uncompressed (two 17 KB fonts). No network calls after load, so no timeouts/retries apply.
Failure modes: JS disabled (noscript message); old browsers without ES modules or `:has()` (selection
highlight degrades, quiz still works).

## Deployment

- Environments: local (`npm run serve`) and Netlify production; Netlify deploy previews can serve as staging.
- `netlify.toml`: publish `public/`, no build command, security headers.
- Rollback: Netlify dashboard → Deploys → select previous deploy → "Publish deploy".
- Monitoring: Netlify deploy status only; no runtime logging (by design, no data collection).
