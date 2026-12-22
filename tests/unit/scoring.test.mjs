import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  COGNITIVE_MAX, DOMAIN_MAX, OPTIONAL_TASK_MAX, backwardErrors, backwardSequence, changesBand, changesScore,
  clockErrors, cognitiveBand, minutesApart, orientationErrors, overallLevel, isClockCorrect, parseTime,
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

test('shopping: only the exact total counts, nothing picked is wrong', () => {
  assert.equal(shopErrors([{ expected: 25500, given: 25500 }, { expected: 650, given: 650 }]), 0);
  assert.equal(shopErrors([{ expected: 25500, given: 25000 }, { expected: 650, given: null }]), 4);
});

test('clock setting: exact minute; hour hand from the numeral to its true position', () => {
  const at = (setHourDeg, setMinute, hour = 3, minute = 45) => isClockCorrect({ hour, minute, setHourDeg, setMinute });
  assert.ok(at(90, 45), 'pointing at 3');
  assert.ok(at(115, 45), 'true position near 4');
  assert.ok(!at(150, 45), 'pointing at 5');
  assert.ok(!at(60, 45), 'pointing at 2');
  assert.ok(!at(90, 40), 'wrong minute');
  assert.ok(!at(null, null), 'untouched');
  assert.ok(at(0, 30, 12, 30), '12 wraps');
  assert.ok(at(355, 30, 12, 30), 'slightly left of 12 wraps');
  assert.equal(clockErrors([{ hour: 3, minute: 45, setHourDeg: 90, setMinute: 45 }, { hour: 1, minute: 5, setHourDeg: null, setMinute: null }]), 2);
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
    clock: { items: [{ hour: 3, minute: 15, setHourDeg: 90, setMinute: 15 }, { hour: 8, minute: 30, setHourDeg: 255, setMinute: 30 }] },
    shop: { items: [{ expected: 64500, given: 64500 }, { expected: 3000, given: 3000 }] },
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
    st.clock.items.forEach((c) => { c.setHourDeg = null; c.setMinute = null; });
    st.shop.items.forEach((c) => { c.given = null; });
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
