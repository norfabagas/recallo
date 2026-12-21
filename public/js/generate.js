// Randomised task generation. `rng` returns a float in [0, 1); injectable for tests.

export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function shuffle(items, rng) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickWords(pool, n, rng) {
  return shuffle(pool, rng).slice(0, n);
}

export function serialStart(rng) {
  return randInt(rng, 80, 100);
}

export function cycleStart(rng, cycle) {
  return randInt(rng, 0, cycle - 1);
}

// Optional-task groups: one is drawn per group, two groups per session.
export const TASK_GROUPS = Object.freeze({
  attention: ['serial'],
  working: ['months', 'days'],
  visuospatial: ['clock'],
  executive: ['shop'],
});

/**
 * Decide what one session asks: one questionnaire item per domain, and
 * `optionalCount` optional tasks from different groups, in random order.
 */
export function planSession(bank, rng, optionalCount = 2) {
  const changeItems = Object.entries(bank).map(([domain, items]) => ({
    domain,
    index: randInt(rng, 0, items.length - 1),
  }));
  const groups = shuffle(Object.keys(TASK_GROUPS), rng).slice(0, optionalCount);
  const tasks = groups.map((g) => {
    const variants = TASK_GROUPS[g];
    return variants[randInt(rng, 0, variants.length - 1)];
  });
  return { changeItems: shuffle(changeItems, rng), tasks };
}

/**
 * Shopping task in the locale's currency. All amounts are in minor units.
 * money: { notes: [..], step, minPrice } — price and change are both at least minPrice - step.
 */
export function shopTask(rng, goods, money) {
  const paid = money.notes[randInt(rng, 0, money.notes.length - 1)];
  const lo = money.minPrice / money.step;
  const hi = (paid - money.minPrice) / money.step;
  const price = randInt(rng, lo, hi) * money.step;
  return { item: goods[randInt(rng, 0, goods.length - 1)], price, paid, expected: paid - price };
}

const fmt = (h, m) => `${h}:${String(m).padStart(2, '0')}`;

/**
 * Clock-reading task: one correct time plus three distractors built from typical
 * reading errors (hands swapped, hour off by one, minutes off by a quarter).
 * Times are 12-hour; minutes are multiples of 5.
 */
export function clockTask(rng) {
  let hour;
  let minute;
  let swapped;
  // Avoid times where swapping the hands gives the same reading.
  do {
    hour = randInt(rng, 1, 12);
    minute = randInt(rng, 1, 11) * 5;
    swapped = { h: minute / 5, m: (hour % 12) * 5 };
  } while (swapped.h === hour && swapped.m === minute);

  const candidates = [
    { h: swapped.h, m: swapped.m },
    { h: (hour % 12) + 1, m: minute },
    { h: ((hour + 10) % 12) + 1, m: minute },
    { h: hour, m: (minute + 15) % 60 },
    { h: hour, m: (minute + 45) % 60 },
  ];
  const correctLabel = fmt(hour, minute);
  const seen = new Set([correctLabel]);
  const distractors = [];
  for (const c of shuffle(candidates, rng)) {
    const label = fmt(c.h, c.m);
    if (!seen.has(label)) {
      seen.add(label);
      distractors.push(label);
    }
    if (distractors.length === 3) break;
  }
  const options = shuffle([correctLabel, ...distractors], rng).map((label, i) => ({ id: `opt${i}`, label }));
  const correctId = options.find((o) => o.label === correctLabel).id;
  return { hour, minute, options, correctId };
}

/** Hand angles in degrees, clockwise from 12. */
export function handAngles(hour, minute) {
  return { hour: ((hour % 12) + minute / 60) * 30, minute: minute * 6 };
}
