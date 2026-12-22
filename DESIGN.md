# DESIGN.md

## Audience and job

Older adults in Indonesia and English-speaking users (and family carers) checking whether memory changes warrant a
doctor's visit. The interface must be calm, legible and impossible to mistake for a diagnosis.

## Identity

- **Name:** Recallo ("recall"), the core of the test. Tagline: "A 5-minute memory check" / "Cek daya ingat 5 menit".
- **Motif:** the forget-me-not flower, a widely used symbol of memory and dementia awareness.
  Blue petals = primary colour; yellow centre = focus ring, the finished flower centre and the word being read. Favicon is the flower.
- **Typeface:** Atkinson Hyperlegible (Braille Institute), chosen for low-vision legibility.
  One family, weights 400/700, self-hosted in `public/fonts` (OFL).

## Tokens (`public/css/style.css`)

| Token | Value | Use |
|---|---|---|
| `--mist` | #e9eef2 | page background |
| `--surface` | #ffffff | controls, tables, cards |
| `--ink` / `--ink-muted` | #16242f / #4a5a66 | text |
| `--forget` / `--forget-deep` | #2f5fa8 / #224a86 | actions, links, selection / hover |
| `--forget-wash` | #dde7f4 | selected or filled answers only, never decoration |
| `--edge` | #6a7a86 | control borders (≥3:1); `--line` is for dividers only |
| `--cash` | #e4efe6 | notes and coins |
| `--pollen` | #f2c230 | focus ring (with ink outline), finished flower centre, word being read aloud |
| `--l0`…`--l3` | green → red | result scale only |

Type: 1 / 1.15 / 1.4 / 1.6 / 2.2rem on an 18px base; no text below 16px; "Larger text" raises the base to 24px.
Line length ≤ 38rem. Radii: 8px controls, 12px blocks, 4px for notes inside the tray.
Spacing: margins, paddings, gaps and control heights sit on a 4px grid, in px so larger text gets the room.
Motion: one entrance (`--enter`, fade and 8px rise) plus 140ms colour changes.
Dashed borders mean "empty, fill me"; unavailable options have a faint solid border.

## Components and patterns

- Header: brand, Quiz, About, and a language switch showing the full language name that links to the same page in the other language.
- One question or task per screen; the label states position ("Bagian 2: tugas 3 dari 5").
- Signature: progress is a forget-me-not. Part 1 fills 5 petals and the centre (6 questions), part 2 fills one petal per
  task (5). It counts steps passed, never correct answers, and is not shown on the result, where it could read as praise.
- Choices are large tappable "cards" (answer buttons; radios on the intro), tiles and keys ≥48px. Buttons ≥48px. Primary action right, Back left.
- Result: 4-step scale (0–3) with current level filled; tapping any step explains it; then advice, score breakdown, answer key.
- Interaction: tap-first controls (answers advance on tap, Back to correct), flip cards, number pad, ordered
  tiles, notes-and-coins tray, draggable clock hands with button alternatives. No right/wrong feedback
  before the result. Motion only confirms an action and is disabled under `prefers-reduced-motion`.
- Display help on every quiz screen: "Larger text", "Dyslexia mode" and "Read aloud". Dyslexia mode
  widens letter (0.12em), word (0.24em) and line (1.9) spacing; the typeface already keeps similar letters apart. The spoken word is highlighted in
  yellow as it is read (the sentence, if the voice does not report words). With no voice, the button explains how to add one.
- The question itself is the page heading, so it gets focus and is read first.
- Buttons carry words, not symbols alone; selection shows a check mark as well as colour.
- No eyebrow labels, no all-caps, no decorative motion, no stripe-bordered cards.

## States

- Validation errors: `role="alert"` text beside the field, focus moved to it.
- Blank task answers are allowed and scored as wrong (one warning, then "Lewati saja" / "Skip anyway").
- No loading/empty states (static, instant). `<noscript>` message when JS is off.
- Destructive: restarting from the result asks for confirmation (results are not stored).
- Leaving mid-quiz triggers the browser's unsaved-changes prompt.

## Accessibility

Target: WCAG 2.2 AA. Labels on every control, drag always has a button alternative, forced-colors support, focus moved to each screen's heading, visible two-tone focus ring,
skip link, `prefers-reduced-motion` respected, print stylesheet for results, WCAG AA contrast.

## Emphasis

One signal per element. Text inside a box or fill is regular weight; bold is for headings, labels, buttons and the
person's own numbers, never inside running prose. State may add one non-colour cue (a check mark) because WCAG needs it.
The words the person must remember are the exception: large and bold.

## Copy

Precise, concise, open to one reading only: state numbers and limits instead of vague words, use one term per concept
(Part 1 has questions, Part 2 has tasks), and claim nothing the sources or scoring do not support. To the point: one idea per sentence, no repeated information on a screen, no filler. Never cut a
medical warning, a scoring fact or a citation to save words.
Labels, hints, headings and short errors carry no trailing period; paragraphs do. Typographic quotes (“Ya”).
No exclamation marks.

Plain language, sentence case, second person ("Anda" / "you"); carer mode switches questionnaire
wording to third person ("Ia …" / singular "they"). English items avoid verb forms that differ
between "I" and "they". Always state that the result is not a diagnosis. Both languages carry the
same meaning; local details may differ (rupiah vs dollars, "pengajian, arisan" vs "community groups").

## Deliberate exceptions to common design advice

- Bold (700) headings and labels stay: the typeface ships in 400 and 700 only, and weight helps low-vision readers.
- Control borders stay strong (≥3:1) instead of faint hairlines, for the same readers.
