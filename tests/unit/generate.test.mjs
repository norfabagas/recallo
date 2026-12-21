import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TASK_GROUPS, clockTask, cycleStart, handAngles, pickWords, planSession, serialStart, shopTask } from '../../public/js/generate.js';
import { CHANGE_BANK, DOMAIN_LABELS, MONTHS, SHOP_GOODS, WEEKDAYS, WORD_POOL, personalize } from '../../public/js/content.js';

// Deterministic PRNG (mulberry32) so failures are reproducible.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('question bank: 6 domains x 5 unique items, every item has a subject token', () => {
  const domains = Object.keys(CHANGE_BANK);
  assert.equal(domains.length, 6);
  const all = Object.values(CHANGE_BANK).flat();
  domains.forEach((d) => assert.equal(CHANGE_BANK[d].length, 5, d));
  assert.equal(new Set(all).size, all.length);
  all.forEach((t) => assert.match(t, /\{S\}|\{nya\}/));
});

test('personalize leaves no tokens and uses the right subject', () => {
  for (const t of Object.values(CHANGE_BANK).flat()) {
    for (const mode of ['self', 'other']) assert.doesNotMatch(personalize(t, mode), /[{}]/);
    assert.doesNotMatch(personalize(t, 'other'), /\b[Ss]aya\b/);
  }
  assert.equal(personalize('Sifat{nya} berubah.', 'self'), 'Sifat saya berubah.');
  assert.equal(personalize('Sifat{nya} berubah.', 'other'), 'Sifatnya berubah.');
});

test('planSession: one item per domain and two optional tasks from different groups', () => {
  const groupOf = Object.fromEntries(Object.entries(TASK_GROUPS).flatMap(([g, ts]) => ts.map((t) => [t, g])));
  const seenTasks = new Set();
  const seenItems = new Set();
  for (let s = 0; s < 500; s++) {
    const plan = planSession(CHANGE_BANK, seeded(s));
    assert.equal(plan.changeItems.length, 6);
    assert.equal(new Set(plan.changeItems.map((c) => c.domain)).size, 6);
    plan.changeItems.forEach((c) => {
      assert.ok(CHANGE_BANK[c.domain][c.index]);
      seenItems.add(`${c.domain}:${c.index}`);
    });
    assert.equal(plan.tasks.length, 2);
    assert.notEqual(groupOf[plan.tasks[0]], groupOf[plan.tasks[1]]);
    plan.tasks.forEach((t) => { assert.ok(DOMAIN_LABELS[t], t); seenTasks.add(t); });
  }
  assert.equal(seenTasks.size, 5, 'all task variants are reachable');
  assert.equal(seenItems.size, 30, 'every bank item is reachable');
});

test('pickWords returns distinct words from the pool', () => {
  for (let s = 0; s < 200; s++) {
    const w = pickWords(WORD_POOL, 3, seeded(s));
    assert.equal(new Set(w).size, 3);
    w.forEach((x) => assert.ok(WORD_POOL.includes(x)));
  }
});

test('word pool is large, unique, and does not clash with month or weekday names', () => {
  assert.ok(WORD_POOL.length >= 40);
  assert.equal(new Set(WORD_POOL).size, WORD_POOL.length);
  const names = [...MONTHS, ...WEEKDAYS].map((x) => x.toLowerCase());
  WORD_POOL.forEach((w) => assert.ok(!names.includes(w), w));
});

test('serialStart and cycleStart stay in range', () => {
  const rng = seeded(7);
  for (let i = 0; i < 500; i++) {
    const s = serialStart(rng);
    assert.ok(s >= 80 && s <= 100);
    assert.ok(cycleStart(rng, 12) <= 11);
    assert.ok(cycleStart(rng, 7) <= 6);
  }
});

test('shopTask: price below the note, positive change, whole Rp500 steps', () => {
  const rng = seeded(3);
  for (let i = 0; i < 1000; i++) {
    const t = shopTask(rng, SHOP_GOODS);
    assert.ok([50000, 100000].includes(t.paid));
    assert.equal(t.expected, t.paid - t.price);
    assert.ok(t.expected >= 5500 && t.price >= 6000, JSON.stringify(t));
    assert.equal(t.price % 500, 0);
    assert.ok(SHOP_GOODS.includes(t.item));
  }
});

test('clockTask: 4 unique options, exactly one correct, valid times', () => {
  for (let s = 0; s < 1000; s++) {
    const t = clockTask(seeded(s));
    assert.equal(t.options.length, 4);
    assert.equal(new Set(t.options.map((o) => o.label)).size, 4);
    const correct = t.options.filter((o) => o.id === t.correctId);
    assert.equal(correct.length, 1);
    assert.equal(correct[0].label, `${t.hour}:${String(t.minute).padStart(2, '0')}`);
    for (const o of t.options) {
      const [h, m] = o.label.split(':').map(Number);
      assert.ok(h >= 1 && h <= 12, o.label);
      assert.ok(m >= 0 && m < 60 && m % 5 === 0, o.label);
    }
  }
});

test('handAngles', () => {
  assert.deepEqual(handAngles(3, 0), { hour: 90, minute: 0 });
  assert.deepEqual(handAngles(12, 30), { hour: 15, minute: 180 });
});
