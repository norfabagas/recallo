import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COGNITIVE_MAX, DOMAIN_MAX, OPTIONAL_TASK_MAX, backwardErrors, backwardSequence, changesBand, changesScore,
  clockErrors, cognitiveBand, minutesApart, orientationErrors, overallLevel, parseMoney, parseTime,
  recallErrors, recalledCount, scoreSession, serialErrors, shopErrors, wordMatches,
} from '../../public/js/scoring.js';

// Monday 21 December 2026, 14:30 local time.
const NOW = new Date(2026, 11, 21, 14, 30);

test('every optional task has the same maximum, so any session max is 24', () => {
  for (const k of ['serial', 'months', 'days', 'clock', 'shop']) assert.equal(DOMAIN_MAX[k], OPTIONAL_TASK_MAX, k);
  assert.equal(COGNITIVE_MAX, 24);
});

test('orientation: all correct scores 0', () => {
  const e = orientationErrors({ year: '2026', month: '11', weekday: String(NOW.getDay()), time: '14:00' }, NOW);
  assert.deepEqual(e, { year: 0, month: 0, weekday: 0, time: 0 });
});

test('orientation: blank answers are wrong, not January / Sunday', () => {
  const jan = new Date(2026, 0, 4, 9, 0); // a Sunday in January
  assert.equal(jan.getDay(), 0);
  assert.deepEqual(orientationErrors({ year: '', month: '', weekday: '', time: '' }, jan), { year: 4, month: 3, weekday: 1, time: 2 });
});

test('orientation: time within 60 minutes passes, beyond fails, wraps midnight', () => {
  const base = { year: '2026', month: '11', weekday: '1' };
  assert.equal(orientationErrors({ ...base, time: '15:30' }, NOW).time, 0);
  assert.equal(orientationErrors({ ...base, time: '15:31' }, NOW).time, 2);
  assert.equal(orientationErrors({ ...base, time: '00:20' }, new Date(2026, 11, 21, 23, 40)).time, 0);
});

test('orientation: rejects partial year', () => {
  assert.equal(orientationErrors({ year: '26', month: '11', weekday: '1', time: '14:30' }, NOW).year, 4);
});

test('parseTime and minutesApart', () => {
  assert.equal(parseTime('07:05'), 425);
  assert.equal(parseTime('24:00'), null);
  assert.equal(parseTime('abc'), null);
  assert.equal(minutesApart(10, 1430), 20);
});

test('serial 7s: perfect run, single slip counted once, blanks and garbage are errors', () => {
  assert.equal(serialErrors(100, ['93', '86', '79', '72']), 0);
  assert.equal(serialErrors(100, ['92', '85', '78', '71']), 1);
  assert.equal(serialErrors(90, ['', 'x', '69', '62']), 2);
  assert.equal(serialErrors(90, ['83.5', '76', '69', '62']), 1);
});

test('backward sequences wrap around months and weekdays', () => {
  assert.deepEqual(backwardSequence(2, 12), [1, 0, 11, 10]);
  assert.deepEqual(backwardSequence(1, 7), [0, 6, 5, 4]);
  assert.equal(backwardErrors(2, 12, ['1', '0', '11', '10']), 0);
  assert.equal(backwardErrors(2, 12, ['1', '0', '', '9']), 2);
  assert.equal(backwardErrors(0, 7, ['6', '5', '4', '3']), 0);
});

test('word recall tolerates one typo on long words only', () => {
  assert.ok(wordMatches('jendela', 'jendla'));
  assert.ok(wordMatches('Kucing', ' kucing '));
  assert.ok(!wordMatches('topi', 'tapi'));
  assert.ok(!wordMatches('apel', ''));
});

test('word recall: each answer counts once, order ignored', () => {
  assert.equal(recalledCount(['apel', 'kursi', 'sungai'], ['sungai', 'apel', 'apel']), 2);
  assert.equal(recallErrors(['apel', 'kursi', 'sungai'], ['', '', '']), 6);
  assert.equal(recallErrors(['apel', 'kursi', 'sungai'], ['KURSI', 'sunggai', 'apel']), 0);
});

test('money parsing: rupiah (no decimals) and dollars (cents)', () => {
  assert.equal(parseMoney('Rp 25.500', 0), 25500);
  assert.equal(parseMoney('25,500', 0), 25500);
  assert.equal(parseMoney('', 0), null);
  assert.equal(parseMoney('6.5', 2), 650);
  assert.equal(parseMoney('$6.50', 2), 650);
  assert.equal(parseMoney('6,50', 2), 650);
  assert.equal(parseMoney('7', 2), 700);
  assert.equal(parseMoney('1,250', 2), 125000);
  assert.equal(parseMoney('1,250.75', 2), 125075);
  assert.equal(parseMoney('abc', 2), null);
});

test('shopping errors use the locale currency precision', () => {
  assert.equal(shopErrors([{ expected: 25500, answer: '25.500' }, { expected: 4000, answer: '4000' }], 0), 0);
  assert.equal(shopErrors([{ expected: 25500, answer: '25000' }, { expected: 4000, answer: '' }], 0), 4);
  assert.equal(shopErrors([{ expected: 650, answer: '6.50' }, { expected: 1225, answer: '$12.25' }], 2), 0);
  assert.equal(shopErrors([{ expected: 650, answer: '650' }, { expected: 1225, answer: '12.52' }], 2), 4);
});

test('clock errors per item', () => {
  assert.equal(clockErrors([{ correctId: 'a', chosenId: 'a' }, { correctId: 'b', chosenId: 'c' }]), 2);
});

test('changes score ignores "unknown"', () => {
  assert.equal(changesScore(['yes', 'no', 'unknown', 'yes', null]), 2);
});

test('band boundaries', () => {
  assert.deepEqual([0, 4, 5, 8, 9, 13, 14, 24].map(cognitiveBand), [0, 0, 1, 1, 2, 2, 3, 3]);
  assert.deepEqual([0, 1, 2, 3, 4, 6].map(changesBand), [0, 0, 1, 1, 2, 2]);
  assert.equal(overallLevel(0, 6), 2, 'questionnaire alone caps at level 2');
  assert.equal(overallLevel(20, 0), 3);
});

function perfectState(tasks) {
  return {
    tasks,
    changes: Array(6).fill('no'),
    orientation: { year: '2026', month: '11', weekday: String(NOW.getDay()), time: '14:30' },
    serial: { start: 95, answers: ['88', '81', '74', '67'] },
    backward: { start: 5, answers: ['4', '3', '2', '1'] },
    clock: { items: [{ correctId: 'opt0', chosenId: 'opt0' }, { correctId: 'opt2', chosenId: 'opt2' }] },
    shop: { items: [{ expected: 64500, answer: '64.500' }, { expected: 3000, answer: '3000' }] },
    recall: { words: ['gitar', 'jeruk', 'pintu'], answers: ['pintu', 'gitar', 'jeruk'] },
  };
}

const PAIRS = [['serial', 'clock'], ['months', 'shop'], ['days', 'serial'], ['clock', 'shop']];

test('scoreSession: perfect session is level 0 for any task pair, and only includes asked tasks', () => {
  for (const pair of PAIRS) {
    const r = scoreSession(perfectState(pair), NOW);
    assert.equal(r.cognitiveErrors, 0, pair.join());
    assert.equal(r.level, 0);
    assert.deepEqual(Object.keys(r.domains).sort(), ['memory', 'orientation', ...pair].sort());
  }
});

test('scoreSession: empty session reaches the maximum for any task pair', () => {
  for (const pair of PAIRS) {
    const st = perfectState(pair);
    st.orientation = { year: '', month: '', weekday: '', time: '' };
    st.serial.answers = [];
    st.backward.answers = [];
    st.clock.items.forEach((c) => { c.chosenId = null; });
    st.shop.items.forEach((c) => { c.answer = ''; });
    st.recall.answers = [];
    const r = scoreSession(st, NOW);
    assert.equal(r.cognitiveErrors, COGNITIVE_MAX, pair.join());
    assert.equal(r.level, 3);
  }
});

test('scoreSession: questionnaire concern raises level even with a perfect task score', () => {
  const st = perfectState(['serial', 'clock']);
  st.changes = ['yes', 'yes', 'no', 'no', 'no', 'no'];
  assert.equal(scoreSession(st, NOW).level, 1);
});

test('scoreSession: rejects unknown task ids', () => {
  assert.throws(() => scoreSession(perfectState(['nope']), NOW), /Unknown task/);
});
