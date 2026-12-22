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

/** A recalled word counts if it matches exactly, as an English plural, or with one typo for words of 4+ letters. */
export function wordMatches(target, answer) {
  const t = normalizeWord(target);
  const a = normalizeWord(answer);
  if (!t || !a) return false;
  if (a === t || a === `${t}s`) return true;
  return t.length >= 4 && levenshtein(t, a) <= 1;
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

/**
 * Hour (0-23) for a spoken time such as "3 in the afternoon", or null if incomplete.
 * Edge cases follow everyday use: "12 at night" is 0, "2 at night" is 2, "11 siang" is 11.
 */
export function guessHour(hour, part) {
  const h = toIndex(hour);
  if (!(h >= 1 && h <= 12)) return null;
  const pm = h === 12 ? 12 : h + 12;
  if (part === 'morning') return h % 12;
  if (part === 'afternoon') return h === 10 || h === 11 ? h : pm;
  if (part === 'evening') return h === 12 ? 0 : pm;
  if (part === 'night') return h === 12 ? 0 : h <= 5 ? h : pm;
  return null;
}

/**
 * Orientation errors. The date is checked against the device clock at `dateAt`, the time at `timeAt`
 * (separate screens, so crossing midnight between them is not an error).
 * answers: { year: string, month: "0".."11", weekday: "0".."6", hour: "1".."12", part: see guessHour }
 */
export function orientationErrors(answers, dateAt, timeAt = dateAt) {
  const yearRaw = String(answers.year ?? '').trim();
  const year = /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : Number.NaN;
  const guess = guessHour(answers.hour, answers.part);
  const actual = timeAt.getHours() * 60 + timeAt.getMinutes();
  return {
    year: year === dateAt.getFullYear() ? 0 : WEIGHTS.year,
    month: toIndex(answers.month) === dateAt.getMonth() ? 0 : WEIGHTS.month,
    weekday: toIndex(answers.weekday) === dateAt.getDay() ? 0 : WEIGHTS.weekday,
    time: guess !== null && minutesApart(guess * 60, actual) <= 60 ? 0 : WEIGHTS.time,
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

/** Degrees of leeway around the hour hand's acceptable range. */
export const HOUR_TOLERANCE_DEG = 12;

/**
 * A set clock is correct when the minute matches exactly and the hour hand lies anywhere from the
 * hour numeral to its true in-between position (e.g. 3:45 accepts "3" through "almost 4").
 */
export function isClockCorrect({ hour, minute, setHourDeg, setMinute }) {
  if (setHourDeg == null || setMinute !== minute) return false;
  const base = (hour % 12) * 30;
  const offset = ((setHourDeg - base + 540) % 360) - 180;
  return offset >= -HOUR_TOLERANCE_DEG && offset <= minute * 0.5 + HOUR_TOLERANCE_DEG;
}

export function clockErrors(items) {
  return items.reduce((acc, it) => acc + (isClockCorrect(it) ? 0 : WEIGHTS.clockItem), 0);
}

/** `given` is the total of the notes and coins picked, in minor units (null if none). */
export function shopErrors(items) {
  return items.reduce((acc, it) => acc + (it.given === it.expected ? 0 : WEIGHTS.shopItem), 0);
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
 * ('serial' | 'months' | 'days' | 'clock' | 'shop'). `dateAt` and `timeAt` are when
 * the two orientation screens were answered.
 */
export function scoreSession(state, dateAt, timeAt = dateAt) {
  const orientation = orientationErrors(state.orientation, dateAt, timeAt);
  const domains = {
    orientation: orientation.year + orientation.month + orientation.weekday + orientation.time,
    memory: recallErrors(state.recall.words, state.recall.answers),
  };
  for (const task of state.tasks) {
    if (task === 'serial') domains.serial = serialErrors(state.serial.start, state.serial.answers);
    else if (task === 'months') domains.months = backwardErrors(state.backward.start, 12, state.backward.answers);
    else if (task === 'days') domains.days = backwardErrors(state.backward.start, 7, state.backward.answers);
    else if (task === 'clock') domains.clock = clockErrors(state.clock.items);
    else if (task === 'shop') domains.shop = shopErrors(state.shop.items);
    else throw new Error(`Unknown task: ${task}`);
  }
  const cognitiveErrors = Object.values(domains).reduce((a, b) => a + b, 0);
  const changes = changesScore(state.changes);
  return { orientation, domains, cognitiveErrors, changes, level: overallLevel(cognitiveErrors, changes) };
}
