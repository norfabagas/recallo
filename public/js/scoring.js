// Pure scoring logic. No DOM access, so it runs in the browser and in Node tests.
// Weights and bands are documented in ARCHITECTURE.md ("Scoring model") and about.html.

export const WEIGHTS = Object.freeze({
  year: 4,
  month: 3,
  weekday: 1,
  time: 2,
  perStep: 1,       // serial subtraction and backward sequences
  clockItem: 2,
  shopItem: 2,
  recallPerWord: 2,
});

export const RECALL_WORDS = 3;
export const SERIAL_STEPS = 4;
export const BACKWARD_STEPS = 4;
export const CLOCK_ITEMS = 2;
export const SHOP_ITEMS = 2;

// Every optional task is worth the same, so any pair gives the same maximum.
export const OPTIONAL_TASK_MAX = 4;
export const OPTIONAL_TASKS_PER_SESSION = 2;

export const DOMAIN_MAX = Object.freeze({
  orientation: WEIGHTS.year + WEIGHTS.month + WEIGHTS.weekday + WEIGHTS.time, // 10
  memory: WEIGHTS.recallPerWord * RECALL_WORDS, // 6
  serial: WEIGHTS.perStep * SERIAL_STEPS, // 4
  months: WEIGHTS.perStep * BACKWARD_STEPS, // 4
  days: WEIGHTS.perStep * BACKWARD_STEPS, // 4
  clock: WEIGHTS.clockItem * CLOCK_ITEMS, // 4
  shop: WEIGHTS.shopItem * SHOP_ITEMS, // 4
});

export const COGNITIVE_MAX =
  DOMAIN_MAX.orientation + DOMAIN_MAX.memory + OPTIONAL_TASK_MAX * OPTIONAL_TASKS_PER_SESSION; // 24

/** Lowercase, strip accents and anything that is not a-z. */
export function normalizeWord(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
}

export function levenshtein(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/** A recalled word counts if it matches exactly, or with one typo for words of 5+ letters. */
export function wordMatches(target, answer) {
  const t = normalizeWord(target);
  const a = normalizeWord(answer);
  if (!t || !a) return false;
  if (t === a) return true;
  return t.length >= 5 && levenshtein(t, a) <= 1;
}

/** Number of target words recalled. Each answer can satisfy at most one target. */
export function recalledCount(targets, answers) {
  const left = answers.map(normalizeWord).filter(Boolean);
  let hits = 0;
  for (const target of targets) {
    const idx = left.findIndex((a) => wordMatches(target, a));
    if (idx !== -1) {
      hits++;
      left.splice(idx, 1);
    }
  }
  return hits;
}

/** Option index from a form value; blank or non-numeric becomes NaN (never equals a real index). */
export function toIndex(value) {
  if (value === '' || value == null) return Number.NaN;
  return Number(value);
}

/** Minutes between two clock times on a 24h circle. */
export function minutesApart(aMinutes, bMinutes) {
  const d = Math.abs(aMinutes - bMinutes) % 1440;
  return Math.min(d, 1440 - d);
}

/** Parse "HH:MM" into minutes since midnight, or null. */
export function parseTime(value) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(value ?? '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/**
 * Orientation errors, checked against the device clock `now`.
 * answers: { year: string, month: "0".."11", weekday: "0".."6", time: "HH:MM" }
 */
export function orientationErrors(answers, now) {
  const yearRaw = String(answers.year ?? '').trim();
  const year = /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : Number.NaN;
  const guess = parseTime(answers.time);
  const actual = now.getHours() * 60 + now.getMinutes();
  return {
    year: year === now.getFullYear() ? 0 : WEIGHTS.year,
    month: toIndex(answers.month) === now.getMonth() ? 0 : WEIGHTS.month,
    weekday: toIndex(answers.weekday) === now.getDay() ? 0 : WEIGHTS.weekday,
    time: guess !== null && minutesApart(guess, actual) <= 60 ? 0 : WEIGHTS.time,
  };
}

/**
 * Serial subtraction errors. Each step is judged against the person's previous
 * answer (so one slip is not counted at every later step), as is customary for serial 7s.
 */
export function serialErrors(start, answers, step = 7) {
  let prev = start;
  let errors = 0;
  for (let i = 0; i < SERIAL_STEPS; i++) {
    const raw = String(answers[i] ?? '').trim();
    const n = /^-?\d+$/.test(raw) ? Number(raw) : Number.NaN;
    if (Number.isNaN(n)) {
      errors++;
      prev -= step;
      continue;
    }
    if (n !== prev - step) errors++;
    prev = n;
  }
  return errors * WEIGHTS.perStep;
}

/** Indexes when counting backwards from `start` (exclusive) on a cycle of `cycle` (12 months, 7 days). */
export function backwardSequence(start, cycle, steps = BACKWARD_STEPS) {
  return Array.from({ length: steps }, (_, i) => (((start - 1 - i) % cycle) + cycle) % cycle);
}

export function backwardErrors(start, cycle, answers) {
  const expected = backwardSequence(start, cycle);
  return expected.reduce((acc, v, i) => acc + (toIndex(answers[i]) === v ? 0 : 1), 0) * WEIGHTS.perStep;
}

/**
 * Parse a typed money amount into minor units, or null.
 * fractionDigits 0 (rupiah): every separator is a thousands separator ("25.500", "Rp25,500").
 * fractionDigits 2 (dollars): a final "." or "," followed by 1–2 digits is the decimal mark
 * ("6.5", "$6.50", "6,50", "1,250.75"); otherwise separators are thousands separators.
 */
export function parseMoney(value, fractionDigits = 0) {
  const raw = String(value ?? '').replace(/[^0-9.,]/g, '');
  if (!/\d/.test(raw)) return null;
  if (fractionDigits === 0) return Number(raw.replace(/[.,]/g, ''));
  const m = /^(.*?)[.,](\d{1,2})$/.exec(raw);
  const whole = (m ? m[1] : raw).replace(/[.,]/g, '') || '0';
  const frac = m ? m[2].padEnd(fractionDigits, '0') : '0';
  return Number(whole) * 10 ** fractionDigits + Number(frac);
}

export function clockErrors(items) {
  return items.reduce((acc, it) => acc + (it.chosenId === it.correctId ? 0 : WEIGHTS.clockItem), 0);
}

export function shopErrors(items, fractionDigits = 0) {
  return items.reduce((acc, it) => acc + (parseMoney(it.answer, fractionDigits) === it.expected ? 0 : WEIGHTS.shopItem), 0);
}

export function recallErrors(targets, answers) {
  return (targets.length - recalledCount(targets, answers)) * WEIGHTS.recallPerWord;
}

/** Count of "yes" answers in the everyday-changes questionnaire. "unknown" is not scored. */
export function changesScore(answers) {
  return answers.filter((a) => a === 'yes').length;
}

// Bands. Heuristic, adapted from published cut-offs (see about.html); not validated.
export function cognitiveBand(errors) {
  if (errors <= 4) return 0;
  if (errors <= 8) return 1;
  if (errors <= 13) return 2;
  return 3;
}

export function changesBand(score) {
  if (score <= 1) return 0;
  if (score <= 3) return 1;
  return 2; // the questionnaire alone never reaches the highest band
}

export function overallLevel(cognitiveErrors, changes) {
  return Math.max(cognitiveBand(cognitiveErrors), changesBand(changes));
}

/**
 * Score a complete session. `state.tasks` lists the optional tasks in the session
 * ('serial' | 'months' | 'days' | 'clock' | 'shop'). `now` is when orientation was answered.
 */
export function scoreSession(state, now) {
  const orientation = orientationErrors(state.orientation, now);
  const domains = {
    orientation: orientation.year + orientation.month + orientation.weekday + orientation.time,
    memory: recallErrors(state.recall.words, state.recall.answers),
  };
  for (const task of state.tasks) {
    if (task === 'serial') domains.serial = serialErrors(state.serial.start, state.serial.answers);
    else if (task === 'months') domains.months = backwardErrors(state.backward.start, 12, state.backward.answers);
    else if (task === 'days') domains.days = backwardErrors(state.backward.start, 7, state.backward.answers);
    else if (task === 'clock') domains.clock = clockErrors(state.clock.items);
    else if (task === 'shop') domains.shop = shopErrors(state.shop.items, state.shop.fractionDigits ?? 0);
    else throw new Error(`Unknown task: ${task}`);
  }
  const cognitiveErrors = Object.values(domains).reduce((a, b) => a + b, 0);
  const changes = changesScore(state.changes);
  return { orientation, domains, cognitiveErrors, changes, level: overallLevel(cognitiveErrors, changes) };
}
