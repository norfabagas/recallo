import { getLocale, personalize } from './i18n/index.js';
import { clockTask, cycleStart, handAngles, pickWords, planSession, serialStart, shopTask } from './generate.js';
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

// ---------- tiny DOM helper (no innerHTML, so no injection surface) ----------
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

const svgNS = 'http://www.w3.org/2000/svg';
function s(tag, attrs = {}, ...children) {
  const el = document.createElementNS(svgNS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  for (const c of children) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

/** [before, linkText, after] copy with an inline link. */
const withLink = ([before, text, after], href) => [before, h('a', { href }, text), after];

// ---------- session ----------
let state;
let steps; // [{ id, where }]
let taskCount;

function distinctClocks(n) {
  const items = [];
  while (items.length < n) {
    const c = clockTask(rng);
    if (!items.some((x) => x.hour === c.hour && x.minute === c.minute)) items.push({ ...c, chosenId: null });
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
    recall: { words: pickWords(L.words, RECALL_WORDS, rng), answers: [] },
    orientation: { year: '', month: '', weekday: '', time: '' },
    orientationAt: null,
  };
  for (const t of plan.tasks) {
    if (t === 'serial') st.serial = { start: serialStart(rng), answers: [] };
    if (t === 'months') st.backward = { kind: 'months', start: cycleStart(rng, 12), answers: [] };
    if (t === 'days') st.backward = { kind: 'days', start: cycleStart(rng, 7), answers: [] };
    if (t === 'clock') st.clock = { items: distinctClocks(CLOCK_ITEMS) };
    if (t === 'shop') {
      st.shop = {
        fractionDigits: L.money.fractionDigits,
        items: Array.from({ length: SHOP_ITEMS }, () => ({ ...shopTask(rng, L.goods, L.money), answer: '' })),
      };
    }
  }
  return st;
}

/** Screens for this session, with the position label shown above each. */
function buildSteps(st) {
  const n = st.plan.changeItems.length;
  const list = [{ id: 'intro' }];
  st.plan.changeItems.forEach((_, i) => list.push({ id: `change-${i}`, where: T.part1(i + 1, n) }));
  list.push({ id: 'tasks-intro', where: T.part2Intro });

  const taskScreens = [['words'], ['orientation']];
  for (const t of st.tasks) {
    if (t === 'clock') taskScreens.push(Array.from({ length: CLOCK_ITEMS }, (_, i) => `clock-${i}`));
    else if (t === 'shop') taskScreens.push(Array.from({ length: SHOP_ITEMS }, (_, i) => `shop-${i}`));
    else if (t === 'serial') taskScreens.push(['serial']);
    else taskScreens.push(['backward']);
  }
  taskScreens.push(['recall']);
  taskScreens.forEach((screens, ti) => {
    screens.forEach((id, si) => list.push({ id, where: T.part2Task(ti + 1, taskScreens.length, si + 1, screens.length) }));
  });
  list.push({ id: 'result' });
  taskCount = taskScreens.length;
  return list;
}

function startSession() {
  state = newSession();
  steps = buildSteps(state);
}

function inProgress() {
  return stepIndex > 0 && steps[stepIndex].id !== 'result';
}

let stepIndex;
window.addEventListener('beforeunload', (e) => {
  if (inProgress()) e.preventDefault();
});

function go(index) {
  stepIndex = index;
  render();
}
const next = () => go(stepIndex + 1);

// ---------- shared layout pieces ----------
function progress(where) {
  const total = steps.length - 2; // exclude intro and result
  return h('div', { class: 'progress' },
    h('p', { class: 'progress-label' }, where),
    h('progress', { max: String(total), value: String(Math.min(stepIndex, total)), 'aria-hidden': 'true' }),
  );
}

function screen({ title, body, actions }) {
  const { where } = steps[stepIndex];
  return h('section', { class: 'screen' },
    where ? progress(where) : null,
    h('h2', { tabindex: '-1' }, title),
    body,
    h('div', { class: 'actions' }, actions),
  );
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

function select(id, options, value) {
  const el = h('select', { id, name: id },
    h('option', { value: '' }, T.selectPlaceholder),
    options.map((label, i) => h('option', { value: String(i) }, label)),
  );
  el.value = value === '' || value == null ? '' : String(value);
  return el;
}

function radios(name, options, checkedValue) {
  return options.map(([value, label]) =>
    h('label', { class: 'choice', for: `${name}-${value}` },
      h('input', { type: 'radio', name, value, id: `${name}-${value}`, checked: checkedValue === value }),
      h('span', {}, label)));
}

function errorBox() {
  return h('p', { class: 'form-error', role: 'alert', hidden: true });
}

function showError(box, msg) {
  box.textContent = msg;
  box.hidden = false;
}

// ---------- screens ----------
function introScreen() {
  const consent = h('input', { type: 'checkbox', id: 'consent' });
  const err = errorBox();
  const modes = h('fieldset', { class: 'choices' },
    h('legend', {}, T.modeLegend),
    radios('mode', [['self', T.modeSelf], ['other', T.modeOther]], state.mode));

  const start = () => {
    const picked = modes.querySelector('input:checked');
    if (!picked) return showError(err, T.errMode);
    if (!consent.checked) return showError(err, T.errConsent);
    state.mode = picked.value;
    next();
  };

  return screen({
    title: T.introTitle,
    body: [
      h('p', { class: 'lead' }, withLink(T.introLead, 'about.html')),
      h('div', { class: 'notice' }, h('strong', {}, T.introNoticeStrong), T.introNotice),
      h('h3', {}, T.introContents),
      h('ol', { class: 'steps-list' },
        h('li', {}, T.introPart1(state.plan.changeItems.length)),
        h('li', {}, T.introPart2(taskCount))),
      h('p', {}, T.introPrivacy),
      modes,
      h('label', { class: 'check', for: 'consent' }, consent, h('span', {}, T.consent)),
      err,
    ],
    actions: [button(T.start, start)],
  });
}

function changeScreen(i) {
  const { domain, index } = state.plan.changeItems[i];
  const err = errorBox();
  const name = `change-${i}`;
  const fs = h('fieldset', { class: 'choices' },
    h('legend', { class: 'question' }, personalize(L.changeBank[domain][index], L, state.mode)),
    radios(name, [['yes', T.answerYes], ['no', T.answerNo], ['unknown', T.answerUnknown]], state.changes[i]));

  const submit = () => {
    const picked = fs.querySelector('input:checked');
    if (!picked) return showError(err, T.errPick);
    state.changes[i] = picked.value;
    next();
  };

  return screen({
    title: state.mode === 'self' ? T.changeTitleSelf : T.changeTitleOther,
    body: [i === 0 ? h('p', { class: 'hint' }, T.changeHint) : null, fs, err],
    actions: [button(T.back, () => go(stepIndex - 1), 'secondary'), button(T.next, submit)],
  });
}

function tasksIntroScreen() {
  return screen({
    title: T.tasksTitle,
    body: [
      state.mode === 'other' ? h('div', { class: 'notice' }, h('strong', {}, T.tasksCarerStrong), T.tasksCarer) : null,
      h('ul', { class: 'steps-list' }, T.tasksRules.map((r) => h('li', {}, r))),
    ],
    actions: [button(T.tasksReady, next)],
  });
}

function wordsScreen() {
  return screen({
    title: T.wordsTitle,
    body: [
      h('p', {}, T.wordsText),
      h('ul', { class: 'words' }, state.recall.words.map((w) => h('li', {}, w))),
    ],
    actions: [button(T.wordsDone, next)],
  });
}

function orientationScreen() {
  const o = state.orientation;
  const year = h('input', { id: 'year', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '4', value: o.year, 'aria-describedby': 'year-hint' });
  const month = select('month', L.months, o.month);
  const weekday = select('weekday', L.weekdays, o.weekday);
  const time = h('input', { id: 'time', type: 'time', value: o.time, 'aria-describedby': 'time-hint' });

  const submit = () => {
    state.orientation = { year: year.value.trim(), month: month.value, weekday: weekday.value, time: time.value };
    state.orientationAt = new Date();
    next();
  };

  return screen({
    title: T.orientTitle,
    body: [
      h('p', {}, T.orientText),
      field(T.orientYear, year, T.orientYearHint),
      field(T.orientMonth, month),
      field(T.orientWeekday, weekday),
      field(T.orientTime, time, T.orientTimeHint),
    ],
    actions: [button(T.next, submit)],
  });
}

function serialScreen() {
  const { start } = state.serial;
  const inputs = Array.from({ length: SERIAL_STEPS }, (_, i) =>
    h('input', { id: `serial-${i}`, type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '3',
      value: state.serial.answers[i] ?? '' }));

  return screen({
    title: T.serialTitle(start),
    body: [
      h('p', {}, T.serialText(start, SERIAL_STEPS)),
      h('div', { class: 'grid-inputs' }, inputs.map((el, i) => field(T.serialLabel(i + 1), el))),
    ],
    actions: [button(T.next, () => { state.serial.answers = inputs.map((el) => el.value.trim()); next(); })],
  });
}

function backwardScreen() {
  const b = state.backward;
  const names = b.kind === 'months' ? L.months : L.weekdays;
  const selects = Array.from({ length: BACKWARD_STEPS }, (_, i) => select(`back-${i}`, names, b.answers[i] ?? ''));

  return screen({
    title: T.backwardTitle(b.kind, names[b.start]),
    body: [
      h('p', {}, T.backwardText(b.kind, names[b.start])),
      h('div', { class: 'grid-inputs' }, selects.map((el, i) => field(T.backwardLabel(b.kind, i + 1), el))),
    ],
    actions: [button(T.next, () => { b.answers = selects.map((el) => el.value); next(); })],
  });
}

function clockFace(hour, minute) {
  const a = handAngles(hour, minute);
  const marks = [];
  for (let i = 1; i <= 12; i++) {
    const ang = (i * 30 - 90) * (Math.PI / 180);
    marks.push(s('text', { x: (100 + 72 * Math.cos(ang)).toFixed(1), y: (100 + 72 * Math.sin(ang) + 6).toFixed(1),
      'text-anchor': 'middle', class: 'clock-num' }, String(i)));
  }
  for (let i = 0; i < 60; i++) {
    const ang = (i * 6) * (Math.PI / 180);
    const r1 = i % 5 === 0 ? 86 : 90;
    marks.push(s('line', { x1: (100 + r1 * Math.sin(ang)).toFixed(1), y1: (100 - r1 * Math.cos(ang)).toFixed(1),
      x2: (100 + 94 * Math.sin(ang)).toFixed(1), y2: (100 - 94 * Math.cos(ang)).toFixed(1),
      class: i % 5 === 0 ? 'clock-tick major' : 'clock-tick' }));
  }
  return s('svg', { viewBox: '0 0 200 200', class: 'clock', role: 'img', 'aria-label': T.clockAria },
    s('circle', { cx: '100', cy: '100', r: '97', class: 'clock-face' }),
    ...marks,
    s('line', { x1: '100', y1: '100', x2: '100', y2: '52', class: 'clock-hour', transform: `rotate(${a.hour} 100 100)` }),
    s('line', { x1: '100', y1: '100', x2: '100', y2: '24', class: 'clock-minute', transform: `rotate(${a.minute} 100 100)` }),
    s('circle', { cx: '100', cy: '100', r: '4', class: 'clock-pin' }),
  );
}

function clockScreen(i) {
  const c = state.clock.items[i];
  const err = errorBox();
  const fs = h('fieldset', { class: 'choices two-col' },
    h('legend', {}, T.clockLegend),
    radios(`clock${i}`, c.options.map((o) => [o.id, o.label]), c.chosenId));

  const submit = () => {
    const picked = fs.querySelector('input:checked');
    if (!picked) return showError(err, T.errPick);
    c.chosenId = picked.value;
    next();
  };

  return screen({
    title: T.clockTitle,
    body: [i === 0 ? h('p', {}, T.clockHint) : null, clockFace(c.hour, c.minute), fs, err],
    actions: [button(T.next, submit)],
  });
}

function shopScreen(i) {
  const c = state.shop.items[i];
  const input = h('input', { id: `shop-${i}`, type: 'text', inputmode: 'decimal', autocomplete: 'off', value: c.answer,
    'aria-describedby': `shop-${i}-hint` });

  return screen({
    title: T.shopTitle,
    body: [
      h('p', { class: 'lead' }, T.shopLead(c.item, formatMoney(c.price), formatMoney(c.paid))),
      field(T.shopLabel, input, T.shopHint),
    ],
    actions: [button(T.next, () => { c.answer = input.value.trim(); next(); })],
  });
}

function recallScreen() {
  const inputs = Array.from({ length: RECALL_WORDS }, (_, i) =>
    h('input', { id: `recall-${i}`, type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false',
      value: state.recall.answers[i] ?? '' }));

  return screen({
    title: T.recallTitle,
    body: [h('p', {}, T.recallText), inputs.map((el, i) => field(T.recallLabel(i + 1), el))],
    actions: [button(T.showResult, () => { state.recall.answers = inputs.map((el) => el.value.trim()); next(); })],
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
    items.push(T.keyClock(state.clock.items.map((c) => c.options.find((o) => o.id === c.correctId).label).join(T.keyJoin)));
  }
  if (state.shop) items.push(T.keyShop(state.shop.items.map((c) => formatMoney(c.expected)).join(T.keyJoin)));
  items.push(T.keyOrientation);
  return items;
}

function resultScreen() {
  const r = scoreSession(state, state.orientationAt ?? new Date());
  const level = L.levels[r.level];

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

  const scale = h('ol', { class: 'scale', 'aria-label': T.scaleAria },
    L.levels.map((l, i) => h('li', {
      class: i === r.level ? `scale-step is-current level-${i}` : 'scale-step',
      'aria-current': i === r.level ? 'step' : false,
    }, h('span', { class: 'scale-num' }, String(i)), h('span', { class: 'scale-name' }, l.short))));

  return h('section', { class: 'screen' },
    h('h2', { tabindex: '-1' }, T.resultTitle(r.level, level.title)),
    scale,
    h('p', { class: 'lead' }, level.summary),
    h('h3', {}, T.adviceTitle),
    h('ul', {}, level.advice.map((a) => h('li', {}, a))),
    h('h3', {}, T.scoresTitle),
    h('dl', { class: 'scores' },
      h('div', {}, h('dt', {}, T.taskErrors), h('dd', {}, T.taskErrorsValue(r.cognitiveErrors, COGNITIVE_MAX))),
      h('div', {}, h('dt', {}, T.changesTitle), h('dd', {}, T.changesValue(r.changes, state.changes.length)))),
    h('div', { class: 'table-wrap' },
      h('table', {},
        h('caption', {}, T.tableCaption),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, T.colDomain), h('th', { scope: 'col' }, T.colErrors), h('th', { scope: 'col' }, T.colNote))),
        h('tbody', {}, rows))),
    h('details', {},
      h('summary', {}, T.keySummary),
      h('ul', {}, answerKey().map((t) => h('li', {}, t)))),
    h('div', { class: 'notice' }, h('strong', {}, T.resultNoticeStrong), withLink(T.resultNotice, 'about.html#method')),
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

  root.replaceChildren(view);
  window.scrollTo(0, 0);
  root.querySelector('h2')?.focus();
}

startSession();
go(0);
