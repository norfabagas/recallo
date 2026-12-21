import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TASK_GROUPS, clockTask, cycleStart, handAngles, planSession, serialStart, shopTask } from '../../public/js/generate.js';
import { LOCALES } from '../../public/js/i18n/index.js';

const id = LOCALES.id;
const CHANGE_BANK = id.changeBank;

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
    plan.tasks.forEach((t) => { assert.ok(id.domains[t], t); seenTasks.add(t); });
  }
  assert.equal(seenTasks.size, 5, 'all task variants are reachable');
  assert.equal(seenItems.size, 30, 'every bank item is reachable');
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

test('shopTask: price below the note, change and price at least minPrice - step, whole steps (both locales)', () => {
  const rng = seeded(3);
  for (const L of Object.values(LOCALES)) {
    const m = L.money;
    for (let i = 0; i < 1000; i++) {
      const t = shopTask(rng, L.goods, m);
      assert.ok(m.notes.includes(t.paid));
      assert.equal(t.expected, t.paid - t.price);
      assert.ok(t.price >= m.minPrice && t.expected >= m.minPrice, JSON.stringify(t));
      assert.equal(t.price % m.step, 0);
      assert.ok(L.goods.includes(t.item));
    }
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
