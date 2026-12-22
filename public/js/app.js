import { getLocale, personalize } from './i18n/index.js';
import { clockTask, cycleStart, pickWords, planSession, serialStart, shopTask, shuffle } from './generate.js';
import { h } from './ui/dom.js';
import { canSpeak, findVoice, isSpeaking, speak, stopSpeaking } from './ui/speech.js';
import { choiceGrid, clockSetter, flower, moneyBuilder, numberPad, sequenceTiles, wordCards } from './ui/widgets.js';
import {
  BACKWARD_STEPS, CLOCK_ITEMS, COGNITIVE_MAX, DOMAIN_MAX, RECALL_WORDS, SERIAL_STEPS, SHOP_ITEMS,
  backwardSequence, scoreSession,
} from './scoring.js';

// The page's <html lang> picks the locale; all copy and locale data come from L.
const L = getLocale(document.documentElement.lang);
const T = L.ui;
const root = document.getElementById('app');
const rng = Math.random;
const money = new Intl.NumberFormat(L.numberLocale, {
  style: 'currency', currency: L.money.currency,
  minimumFractionDigits: L.money.fractionDigits, maximumFractionDigits: L.money.fractionDigits,
});
const formatMoney = (minor) => money.format(minor / 10 ** L.money.fractionDigits);

/** [before, linkText, after] copy with an inline link. */
const withLink = ([before, text, after], attrs) => [before, h('a', attrs, text), after];

// ---------- session ----------
let state;
let steps; // [{ id, where, done }]; done = finished steps in the current part
let taskCount;

function distinctClocks(n) {
  const items = [];
  while (items.length < n) {
    const c = clockTask(rng);
    if (!items.some((x) => x.hour === c.hour && x.minute === c.minute)) items.push({ ...c, setHourDeg: 0, setMinute: 0 });
  }
  return items;
}

function newSession() {
  const plan = planSession(L.changeBank, rng);
  const st = {
    mode: state?.mode ?? null,
    plan,
    tasks: plan.tasks,
    changes: Array(plan.changeItems.length).fill(null),
    recall: { words: pickWords(L.words, RECALL_WORDS, rng), revealed: [], answers: Array(RECALL_WORDS).fill('') },
    orientation: { year: '', month: '', weekday: '', hour: '', part: '' },
    dateAt: null,
    timeAt: null,
  };
  for (const t of plan.tasks) {
    if (t === 'serial') st.serial = { start: serialStart(rng), answers: Array(SERIAL_STEPS).fill('') };
    if (t === 'months' || t === 'days') {
      const cycle = t === 'months' ? 12 : 7;
      st.backward = { kind: t, start: cycleStart(rng, cycle), order: shuffle(Array.from({ length: cycle }, (_, i) => i), rng), answers: Array(BACKWARD_STEPS).fill(null) };
    }
    if (t === 'clock') st.clock = { items: distinctClocks(CLOCK_ITEMS) };
    if (t === 'shop') {
      st.shop = { items: Array.from({ length: SHOP_ITEMS }, () => ({ ...shopTask(rng, L.goods, L.money), picked: [], given: null })) };
    }
  }
  return st;
}

/** Screens for this session, with the position label shown above each. */
function buildSteps(st) {
  const n = st.plan.changeItems.length;
  const list = [{ id: 'intro' }];
  st.plan.changeItems.forEach((_, i) => list.push({ id: `change-${i}`, where: T.part1(i + 1, n), done: i }));
  list.push({ id: 'tasks-intro', where: T.part2Intro, done: n });

  const taskScreens = [['words'], ['orientation', 'time']];
  for (const t of st.tasks) {
    if (t === 'clock') taskScreens.push(Array.from({ length: CLOCK_ITEMS }, (_, i) => `clock-${i}`));
    else if (t === 'shop') taskScreens.push(Array.from({ length: SHOP_ITEMS }, (_, i) => `shop-${i}`));
    else if (t === 'serial') taskScreens.push(['serial']);
    else taskScreens.push(['backward']);
  }
  taskScreens.push(['recall']);
  taskScreens.forEach((screens, ti) => {
    screens.forEach((id, si) => list.push({ id, where: T.part2Task(ti + 1, taskScreens.length, si + 1, screens.length), done: ti }));
  });
  list.push({ id: 'result' });
  taskCount = taskScreens.length;
  return list;
}

function startSession() {
  state = newSession();
  steps = buildSteps(state);
}

let stepIndex;

function go(index) {
  stepIndex = index;
  render();
}
const next = () => go(stepIndex + 1);

// ---------- protection against accidental loss ----------
// Nothing is stored, so leaving at any point after the intro (result included) loses the session.
window.addEventListener('beforeunload', (e) => {
  if (stepIndex > 0) e.preventDefault();
});

// One history entry stands for the running quiz, so the device's Back button stays inside it:
// previous question in part 1, a confirmation afterwards (going back would show the words again).
const holdHistory = () => { if (!history.state?.quiz) history.pushState({ quiz: true }, ''); };
window.addEventListener('popstate', () => {
  if (stepIndex === 0) return;
  if (steps[stepIndex].id.startsWith('change-')) {
    if (stepIndex > 1) holdHistory();
    go(stepIndex - 1);
  } else if (window.confirm(T.leaveConfirm)) {
    startSession();
    go(0);
  } else holdHistory();
});

// A shaky or double tap must not answer the screen that has just appeared.
const TAP_GUARD_MS = 400;
let shownAt = 0;
root.addEventListener('click', (e) => {
  const fromPointer = e.detail > 0; // keyboard and assistive technology clicks have detail 0
  if (fromPointer && performance.now() - shownAt < TAP_GUARD_MS && e.target.closest('.screen')) {
    e.preventDefault();
    e.stopPropagation();
  }
}, true);

// ---------- shared layout pieces ----------
function progress({ where, done }) {
  return h('div', { class: 'progress' }, flower(done), h('p', { class: 'progress-label' }, where));
}

function errorBox(id) {
  return h('p', { class: 'form-error', role: 'alert', id, hidden: true });
}

function showError(box, msg) {
  box.textContent = msg;
  box.hidden = false;
}

function screen({ title, body, actions }) {
  return h('section', { class: 'screen' },
    steps[stepIndex].where ? progress(steps[stepIndex]) : null,
    h('h1', { tabindex: '-1' }, title),
    body,
    h('div', { class: 'actions' }, actions),
  );
}

/** Task screen: the first tap on Next with blanks left warns, the second skips. */
function taskScreen({ title, body, isBlank, onNext = next, nextLabel = T.next }) {
  const err = errorBox();
  const advance = button(nextLabel, () => {
    if (err.hidden && isBlank()) {
      showError(err, T.warnBlank);
      advance.textContent = T.skip;
    } else onNext();
  });
  const recheck = () => {
    if (err.hidden || isBlank()) return;
    err.hidden = true;
    advance.textContent = nextLabel;
  };
  const answers = h('div', { onclick: recheck, oninput: recheck, onpointerup: recheck }, body);
  return screen({ title, body: [answers, err], actions: [advance] });
}

function button(label, onclick, variant = 'primary') {
  return h('button', { type: 'button', class: `btn btn-${variant}`, onclick }, label);
}

function field(labelText, control, hint) {
  return h('div', { class: 'field' },
    h('label', { for: control.id }, labelText),
    hint ? h('p', { class: 'hint', id: `${control.id}-hint` }, hint) : null,
    control,
  );
}

function radios(name, options, checkedValue) {
  return options.map(([value, label]) =>
    h('label', { class: 'choice', for: `${name}-${value}` },
      h('input', { type: 'radio', name, value, id: `${name}-${value}`, checked: checkedValue === value }),
      h('span', {}, label)));
}

// ---------- screens ----------
function introScreen() {
  const consent = h('input', { type: 'checkbox', id: 'consent', 'aria-describedby': 'consent-error' });
  const modeError = errorBox('mode-error');
  const consentError = errorBox('consent-error');
  const modes = h('fieldset', { class: 'choices', 'aria-describedby': 'mode-error' },
    h('legend', {}, T.modeLegend),
    radios('mode', [['self', T.modeSelf], ['other', T.modeOther]], state.mode));

  const start = () => {
    const picked = modes.querySelector('input:checked');
    modeError.hidden = true;
    consentError.hidden = true;
    if (!consent.checked) {
      showError(consentError, T.errConsent);
      consent.focus();
    }
    if (!picked) {
      showError(modeError, T.errMode);
      modes.querySelector('input').focus();
    }
    if (!picked || !consent.checked) return;
    state.mode = picked.value;
    holdHistory();
    next();
  };

  return screen({
    title: T.introTitle,
    body: [
      h('p', { class: 'lead' }, withLink(T.introLead, { href: 'about.html' })),
      h('ol', { class: 'steps-list' },
        h('li', {}, T.introPart1(state.plan.changeItems.length)),
        h('li', {}, T.introPart2(taskCount))),
      h('p', { class: 'notice' }, T.introNotice),
      modes, modeError,
      h('label', { class: 'check', for: 'consent' }, consent, h('span', {}, T.consent)),
      consentError,
      h('p', { class: 'hint' }, T.introPrivacy),
    ],
    actions: [button(T.start, start)],
  });
}

function changeScreen(i) {
  const { domain, index } = state.plan.changeItems[i];
  const answers = [['yes', T.answerYes], ['no', T.answerNo], ['unknown', T.answerUnknown]];
  // The statement is the heading, so it is what receives focus and is read out on every question.
  // Tapping an answer records it and moves on; "Back" allows corrections.
  return h('section', { class: 'screen' },
    progress(steps[stepIndex]),
    h('p', { id: 'change-context' }, state.mode === 'self' ? T.changeTitleSelf : T.changeTitleOther),
    h('h1', { tabindex: '-1', id: 'question', 'aria-describedby': 'change-context' }, personalize(L.changeBank[domain][index], L, state.mode)),
    h('div', { class: 'choices', role: 'group', 'aria-labelledby': 'question' },
      answers.map(([value, label]) => h('button', {
        type: 'button', class: 'choice answer', 'aria-pressed': String(state.changes[i] === value),
        onclick: () => { state.changes[i] = value; next(); },
      }, label))),
    i === 0 ? h('p', { class: 'hint' }, T.changeHint) : null,
    h('div', { class: 'actions' }, button(T.back, () => go(stepIndex - 1), 'secondary')));
}

function tasksIntroScreen() {
  return screen({
    title: T.tasksTitle,
    body: [
      state.mode === 'other' ? h('div', { class: 'notice' }, T.tasksCarer) : null,
      h('ul', { class: 'steps-list' }, T.tasksRules.map((r) => h('li', {}, r))),
    ],
    actions: [button(T.tasksReady, next)],
  });
}

function wordsScreen() {
  const err = errorBox();
  const { words, revealed } = state.recall;
  const allOpen = () => words.every((_, i) => revealed[i]);
  return screen({
    title: T.wordsTitle,
    body: [
      h('p', {}, T.wordsText),
      h('div', { onclick: () => { if (allOpen()) err.hidden = true; } }, wordCards({ words, revealed, t: T })),
      err,
    ],
    actions: [button(T.wordsDone, () => (allOpen() ? next() : showError(err, T.errCards)))],
  });
}

/** Choice grid bound to one orientation answer. */
const orientationGrid = (key, legend, options) => choiceGrid({
  legend, options, value: state.orientation[key], onPick: (v) => { state.orientation[key] = v; },
});
const indexed = (names) => names.map((name, i) => [String(i), name]);

function orientationScreen() {
  const o = state.orientation;
  const year = h('input', { id: 'year', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '4', value: o.year,
    'aria-describedby': 'year-hint', oninput: (e) => { o.year = e.target.value.trim(); } });
  return taskScreen({
    title: T.orientTitle,
    body: [
      h('p', {}, T.orientText),
      orientationGrid('weekday', T.orientWeekday, indexed(L.weekdays)),
      orientationGrid('month', T.orientMonth, indexed(L.months)),
      field(T.orientYear, year, T.orientYearHint),
    ],
    isBlank: () => !o.year || !o.month || !o.weekday,
    onNext: () => { state.dateAt = new Date(); next(); },
  });
}

/** Tiles instead of <input type="time">: phone time pickers open on the current time and give the answer away. */
function timeScreen() {
  const o = state.orientation;
  return taskScreen({
    title: T.timeTitle,
    body: [
      h('p', {}, T.timeText),
      orientationGrid('hour', T.timeHour, Array.from({ length: 12 }, (_, i) => [String(i + 1), String(i + 1)])),
      orientationGrid('part', T.timePart, Object.entries(L.dayParts)),
    ],
    isBlank: () => !o.hour || !o.part,
    onNext: () => { state.timeAt = new Date(); next(); },
  });
}

function serialScreen() {
  const { start, answers } = state.serial;
  return taskScreen({
    title: T.serialTitle(start),
    body: [h('p', {}, T.serialText(start, SERIAL_STEPS)), numberPad({ values: answers, labelFor: T.serialLabel, t: T })],
    isBlank: () => answers.includes(''),
  });
}

function backwardScreen() {
  const b = state.backward;
  const names = b.kind === 'months' ? L.months : L.weekdays;
  return taskScreen({
    title: T.backwardTitle(b.kind, names[b.start]),
    body: [
      h('p', {}, T.backwardText(b.kind, names[b.start])),
      sequenceTiles({ names, order: b.order, answers: b.answers, labelFor: (i) => T.backwardLabel(b.kind, i), t: T }),
    ],
    isBlank: () => b.answers.includes(null),
  });
}

const clockLabel = ({ hour, minute }) => `${hour}:${String(minute).padStart(2, '0')}`;

function clockScreen(i) {
  const c = state.clock.items[i];
  return taskScreen({
    title: T.clockTitle(clockLabel(c)),
    body: [h('p', {}, T.clockHint), clockSetter({ item: c, t: T })],
    isBlank: () => c.setHourDeg === 0 && c.setMinute === 0,
  });
}

function shopScreen(i) {
  const c = state.shop.items[i];
  return taskScreen({
    title: T.shopTitle,
    body: [
      h('p', { class: 'lead' }, T.shopLead(c.item, formatMoney(c.price), formatMoney(c.paid))),
      h('p', {}, T.shopText),
      moneyBuilder({ item: c, pieces: L.money.pieces, format: formatMoney, t: T }),
    ],
    isBlank: () => c.given === null,
  });
}

function recallScreen() {
  const { answers } = state.recall;
  const inputs = answers.map((value, i) =>
    h('input', { id: `recall-${i}`, type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false',
      value, oninput: (e) => { answers[i] = e.target.value.trim(); } }));
  return taskScreen({
    title: T.recallTitle,
    body: [h('p', {}, T.recallText), inputs.map((el, i) => field(T.recallLabel(i + 1), el))],
    isBlank: () => answers.includes(''),
    nextLabel: T.showResult,
  });
}

function answerKey() {
  const items = [T.keyWords(state.recall.words.join(', '))];
  if (state.serial) {
    items.push(T.keySerial(Array.from({ length: SERIAL_STEPS }, (_, i) => state.serial.start - 7 * (i + 1)).join(', ')));
  }
  if (state.backward) {
    const { kind, start } = state.backward;
    const names = kind === 'months' ? L.months : L.weekdays;
    items.push(T.keyBackward(kind, backwardSequence(start, names.length).map((x) => names[x]).join(', ')));
  }
  if (state.clock) {
    items.push(T.keyClock(state.clock.items.map(clockLabel).join(T.keyJoin)));
  }
  if (state.shop) items.push(T.keyShop(state.shop.items.map((c) => formatMoney(c.expected)).join(T.keyJoin)));
  items.push(T.keyOrientation);
  return items;
}

function resultScreen() {
  const r = scoreSession(state, state.dateAt, state.timeAt);
  const level = L.levels[r.level];
  const unknown = state.changes.filter((a) => a === 'unknown').length;

  const rows = Object.entries(r.domains).map(([key, errors]) => {
    const max = DOMAIN_MAX[key];
    return h('tr', {},
      h('th', { scope: 'row' }, L.domains[key]),
      h('td', {}, `${errors} / ${max}`),
      h('td', {}, errors === 0 ? T.statusGood : errors >= max ? T.statusMany : T.statusSome));
  });

  const restart = () => {
    if (!window.confirm(T.restartConfirm)) return;
    startSession();
    go(0);
  };

  // Tapping a level explains it; the person's own level stays highlighted.
  const peek = h('p', { class: 'peek', 'aria-live': 'polite' }, T.scaleHint);
  const scaleButtons = L.levels.map((l, i) => h('button', {
    type: 'button', class: i === r.level ? `scale-step is-current level-${i}` : 'scale-step',
    'aria-current': i === r.level ? 'step' : false, 'aria-pressed': 'false',
    onclick: () => {
      scaleButtons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      peek.textContent = `${T.levelPeek(i, l.title)}. ${l.summary}`;
    },
  }, h('span', { class: 'scale-num' }, String(i)), h('span', { class: 'scale-name' }, l.short)));
  const scale = h('div', { class: 'scale', role: 'group', 'aria-label': T.scaleAria }, scaleButtons);

  return h('section', { class: 'screen' },
    h('h1', { tabindex: '-1' }, T.resultTitle(r.level, level.title)),
    scale,
    peek,
    h('p', { class: 'lead' }, level.summary),
    unknown >= state.changes.length / 2 ? h('p', { class: 'notice' }, T.unknownNote) : null,
    h('h2', {}, T.adviceTitle),
    h('ul', {}, level.advice.map((a) => h('li', {}, a))),
    h('h2', {}, T.scoresTitle),
    h('dl', { class: 'scores' },
      h('div', {}, h('dt', {}, T.taskErrors), h('dd', {}, T.taskErrorsValue(r.cognitiveErrors, COGNITIVE_MAX))),
      h('div', {}, h('dt', {}, T.changesTitle), h('dd', {}, T.changesValue(r.changes, state.changes.length, unknown)))),
    h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': T.tableCaption },
      h('table', {},
        h('caption', {}, T.tableCaption),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, T.colDomain), h('th', { scope: 'col' }, T.colErrors), h('th', { scope: 'col' }, T.colNote))),
        h('tbody', {}, rows))),
    h('details', {},
      h('summary', {}, T.keySummary),
      h('ul', {}, answerKey().map((t) => h('li', {}, t)))),
    h('div', { class: 'notice' }, withLink(T.resultNotice, { href: 'about.html#method', target: '_blank', rel: 'noopener' })),
    h('div', { class: 'actions' },
      button(T.print, () => window.print(), 'secondary'),
      button(T.restart, restart)),
  );
}

// ---------- render ----------
const VIEWS = {
  intro: introScreen,
  'tasks-intro': tasksIntroScreen,
  words: wordsScreen,
  orientation: orientationScreen,
  time: timeScreen,
  serial: serialScreen,
  backward: backwardScreen,
  recall: recallScreen,
  result: resultScreen,
};

function render() {
  const { id } = steps[stepIndex];
  const [kind, n] = id.split('-');
  let view;
  if (VIEWS[id]) view = VIEWS[id]();
  else if (kind === 'change') view = changeScreen(Number(n));
  else if (kind === 'clock') view = clockScreen(Number(n));
  else if (kind === 'shop') view = shopScreen(Number(n));
  else throw new Error(`Unknown screen: ${id}`);

  stopSpeaking();
  aidStatus.textContent = '';
  root.replaceChildren(aids, view);
  shownAt = performance.now();
  window.scrollTo(0, 0);
  view.querySelector('h1').focus();
}

// ---------- display help: larger text, dyslexia spacing and read aloud, on every screen ----------
function textToggle(label, className) {
  const toggle = button(label, () => {
    toggle.setAttribute('aria-pressed', String(document.documentElement.classList.toggle(className)));
  }, 'aid');
  toggle.setAttribute('aria-pressed', 'false');
  return toggle;
}
const largerText = textToggle(T.textLarger, 'text-large');
const spacedText = textToggle(T.textSpaced, 'text-spaced');

// Reads the screen's own text, never the person's answers.
const READ_PARTS = '.screen :is(h1, h2, legend, li, label, p, .answer, .word-card)';
const SKIP_PARTS = '.visually-hidden, .total, .seq-slots *, .tray *';
let onlineVoiceAccepted = false;

const aidStatus = h('p', { class: 'hint', role: 'status' });
const readAloud = button(T.readAloud, () => {
  if (isSpeaking()) return stopSpeaking();
  aidStatus.textContent = '';
  const voice = findVoice(L.lang);
  if (!voice) { aidStatus.textContent = T.readNoVoice; return; }
  if (!voice.localService) {
    // An online voice sends the text to the browser's provider: ask first, and never send a result.
    if (steps[stepIndex].id === 'result') { aidStatus.textContent = T.readResultLocal; return; }
    onlineVoiceAccepted ||= window.confirm(T.readOnlineConfirm);
    if (!onlineVoiceAccepted) return;
  }
  const parts = [...root.querySelectorAll(READ_PARTS)].filter((el) => !el.matches(SKIP_PARTS) && el.getClientRects().length);
  readAloud.textContent = T.readStop;
  speak(parts, voice, (failed) => {
    readAloud.textContent = T.readAloud;
    if (failed) aidStatus.textContent = T.readFailed;
  });
}, 'aid');
readAloud.hidden = !canSpeak;

const aids = h('div', { class: 'aids', role: 'group', 'aria-label': T.aidsLabel }, largerText, spacedText, readAloud, aidStatus);

// The skip link must not change the URL hash: that would look like the Back button to the quiz.
document.querySelector('.skip').addEventListener('click', (e) => {
  e.preventDefault();
  root.querySelector('h1').focus();
});

startSession();
go(0);
