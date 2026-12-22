// Interactive answer controls. Each one mutates the state object it is given and
// never reveals whether an answer is right (that would bias the screening).
// Controls are updated in place rather than rebuilt, so keyboard and screen reader focus survives.
import { h, s } from './dom.js';

const MAX_PIECES = 30;
const liveRegion = () => h('p', { class: 'visually-hidden', role: 'status' });

/** Grid of toggle buttons with a single selection. */
export function choiceGrid({ legend, options, value, onPick }) {
  const buttons = options.map(([v, label]) =>
    h('button', {
      type: 'button', class: 'tile', 'aria-pressed': String(value === v),
      onclick: (e) => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        onPick(v);
      },
    }, label));
  return h('fieldset', {}, h('legend', {}, legend), h('div', { class: options.length <= 4 ? 'tiles pair' : 'tiles' }, buttons));
}

/** Words hidden on cards; tap to turn over. */
export function wordCards({ words, revealed, t }) {
  const cards = words.map((word, i) => {
    const card = h('button', { type: 'button', class: 'word-card' }, t.cardClosed(i + 1));
    const show = () => {
      revealed[i] = true;
      card.classList.add('is-open');
      card.textContent = word;
    };
    card.addEventListener('click', show);
    if (revealed[i]) show();
    return card;
  });
  return h('div', { class: 'words', 'aria-live': 'polite' }, cards);
}

/** Answer slots plus an on-screen number pad. Physical keyboards work too. */
export function numberPad({ values, labelFor, t, maxLength = 3 }) {
  const status = liveRegion();
  const inputs = values.map((v, i) => h('input', {
    id: `serial-${i}`, type: 'text', inputmode: 'none', autocomplete: 'off', maxlength: String(maxLength), value: v,
    onfocus: () => setActive(i),
    oninput: (e) => {
      e.target.value = e.target.value.replace(/\D/g, '');
      values[i] = e.target.value;
    },
  }));
  let active;
  function setActive(i) {
    active = i;
    inputs.forEach((el, j) => el.classList.toggle('is-active', j === i));
  }
  const announce = () => { status.textContent = `${labelFor(active + 1)}: ${values[active] || t.empty}`; };
  const write = (value) => {
    inputs[active].value = value;
    values[active] = value;
    announce();
  };
  const digit = (d) => h('button', { type: 'button', class: 'key', onclick: () => {
    if (values[active].length < maxLength) write(values[active] + d);
  } }, d);
  const action = (label, onclick) => h('button', { type: 'button', class: 'key key-text', onclick }, label);
  setActive(Math.max(0, values.findIndex((v) => !v)));

  return h('div', {},
    h('div', { class: 'slots' }, inputs.map((el, i) => h('div', { class: 'slot' }, h('label', { for: el.id }, labelFor(i + 1)), el))),
    h('div', { class: 'keypad' },
      ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(digit),
      action(t.padDelete, () => write(values[active].slice(0, -1))),
      digit('0'),
      action(t.padNext, () => { setActive((active + 1) % inputs.length); announce(); })),
    status);
}

/** Tap names in order to fill numbered slots; tap a filled slot to clear it. */
export function sequenceTiles({ names, order, answers, labelFor, t }) {
  const status = liveRegion();
  const slots = answers.map((_, i) => h('button', { type: 'button', class: 'seq-slot', onclick: () => {
    if (answers[i] == null) return;
    answers[i] = null;
    draw();
    status.textContent = `${labelFor(i + 1)}: ${t.empty}`;
  } }));
  const tiles = order.map((idx) => h('button', { type: 'button', class: 'tile', 'data-index': String(idx), onclick: () => {
    const free = answers.indexOf(null);
    if (free === -1 || answers.includes(idx)) return;
    answers[free] = idx;
    draw();
    status.textContent = `${labelFor(free + 1)}: ${names[idx]}`;
  } }, names[idx]));

  function draw() {
    slots.forEach((slot, i) => {
      const filled = answers[i] != null;
      slot.classList.toggle('is-filled', filled);
      slot.setAttribute('aria-disabled', String(!filled));
      slot.replaceChildren(
        h('span', { class: 'seq-num' }, String(i + 1)), filled ? names[answers[i]] : '',
        h('span', { class: 'visually-hidden' }, filled ? t.slotRemove : t.empty));
    });
    const full = !answers.includes(null);
    tiles.forEach((b) => b.setAttribute('aria-disabled', String(full || answers.includes(Number(b.dataset.index)))));
  }
  draw();
  return h('div', {}, h('ol', { class: 'seq-slots' }, slots.map((slot) => h('li', {}, slot))), h('div', { class: 'tiles' }, tiles), status);
}

/** Build the change from notes and coins; tap a placed piece to take it back. */
export function moneyBuilder({ item, pieces, format, t }) {
  const tray = h('ul', { class: 'tray', 'aria-label': t.trayLabel });
  const total = h('p', { class: 'total', role: 'status', tabindex: '-1' });
  const { picked } = item;

  function draw(added = false) {
    item.given = picked.length ? picked.reduce((a, b) => a + b, 0) : null;
    tray.replaceChildren(...(picked.length
      ? picked.map((v, i) => h('li', {}, h('button', {
          type: 'button', class: added && i === picked.length - 1 ? 'note in-tray is-new' : 'note in-tray',
          'aria-label': t.trayRemove(format(v)),
          onclick: () => {
            picked.splice(i, 1);
            draw();
            (tray.querySelectorAll('button')[Math.min(i, picked.length - 1)] ?? total).focus();
          },
        }, format(v))))
      : [h('li', { class: 'tray-empty' }, t.trayEmpty)]));
    total.textContent = t.total(format(item.given ?? 0));
  }
  const bank = h('div', { class: 'bank' }, pieces.map((v) =>
    h('button', { type: 'button', class: 'note', 'data-value': String(v), onclick: () => {
      if (picked.length >= MAX_PIECES) {
        total.textContent = t.trayFull;
        return;
      }
      picked.push(v);
      draw(true);
    } }, format(v))));
  draw();
  return h('div', {}, bank, tray, total,
    h('button', { type: 'button', class: 'btn btn-secondary', onclick: () => { picked.length = 0; draw(); } }, t.clear));
}

const polar = (radius, degrees) => {
  const a = (degrees * Math.PI) / 180;
  return [(100 + radius * Math.sin(a)).toFixed(1), (100 - radius * Math.cos(a)).toFixed(1)];
};

const PETALS = 5;

/**
 * Progress as a forget-me-not: one petal per finished step, then the centre for a sixth.
 * It counts steps passed, never correct answers. The label beside it says the same in words.
 */
export function flower(done) {
  const piece = (i, cx, cy, r) => s('circle', { cx, cy, r, class: `petal${i === PETALS ? ' centre' : ''}${i < done ? ' is-done' : i === done ? ' is-current' : ''}` });
  const petals = Array.from({ length: PETALS }, (_, i) => piece(i, ...polar(56, i * (360 / PETALS)), '31'));
  return s('svg', { viewBox: '8 8 184 176', class: 'flower', 'aria-hidden': 'true' }, ...petals, piece(PETALS, '100', '100', '20'));
}

/** Analogue clock whose hands the user sets by tapping, dragging, or the turn buttons. */
export function clockSetter({ item, t }) {
  let hand = 'hour';
  const marks = [];
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0;
    const [x1, y1] = polar(major ? 86 : 90, i * 6);
    const [x2, y2] = polar(94, i * 6);
    marks.push(s('line', { x1, y1, x2, y2, class: major ? 'clock-tick major' : 'clock-tick' }));
  }
  for (let i = 1; i <= 12; i++) {
    const [x, y] = polar(74, i * 30);
    marks.push(s('text', { x, y, dy: '6', 'text-anchor': 'middle', class: 'clock-num' }, String(i)));
  }
  // Both hands stop short of the numerals so they never cover one.
  const hourHand = s('line', { x1: '100', y1: '100', x2: '100', y2: '64', class: 'clock-hour' });
  const minuteHand = s('line', { x1: '100', y1: '100', x2: '100', y2: '39', class: 'clock-minute' });
  const svg = s('svg', { viewBox: '0 0 200 200', class: 'clock', role: 'img', 'aria-label': t.clockAria },
    s('circle', { cx: '100', cy: '100', r: '97', class: 'clock-face' }), ...marks, hourHand, minuteHand,
    s('circle', { cx: '100', cy: '100', r: '5', class: 'clock-pin' }));
  const status = liveRegion();
  const toggles = [['hour', t.hourHand], ['minute', t.minuteHand]].map(([v, label]) =>
    h('button', { type: 'button', class: 'tile', 'data-hand': v, onclick: () => { hand = v; draw(); } }, label));

  function draw() {
    hourHand.setAttribute('transform', `rotate(${item.setHourDeg} 100 100)`);
    minuteHand.setAttribute('transform', `rotate(${item.setMinute * 6} 100 100)`);
    hourHand.classList.toggle('is-selected', hand === 'hour');
    minuteHand.classList.toggle('is-selected', hand === 'minute');
    toggles.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hand === hand)));
  }
  function setAngle(deg) {
    const d = ((deg % 360) + 360) % 360;
    if (hand === 'hour') item.setHourDeg = (Math.round(d / 5) * 5) % 360;
    else item.setMinute = (Math.round(d / 30) * 5) % 60;
    draw();
  }
  function announce() {
    const from = Math.floor(item.setHourDeg / 30);
    const between = item.setHourDeg % 30 !== 0;
    status.textContent = t.clockStatus(from || 12, between ? from + 1 : null, item.setMinute);
  }
  const fromPointer = (e) => {
    const box = svg.getBoundingClientRect();
    setAngle((Math.atan2(e.clientX - (box.left + box.width / 2), (box.top + box.height / 2) - e.clientY) * 180) / Math.PI);
  };
  svg.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    svg.setPointerCapture(e.pointerId);
    fromPointer(e);
  });
  svg.addEventListener('pointermove', (e) => { if (svg.hasPointerCapture(e.pointerId)) fromPointer(e); });
  svg.addEventListener('pointerup', announce); // once per gesture, not per pixel

  const turn = (dir) => {
    setAngle(hand === 'hour' ? item.setHourDeg + dir * 30 : item.setMinute * 6 + dir * 30);
    announce();
  };
  draw();
  return h('div', {},
    h('div', { class: 'tiles pair' }, toggles),
    svg,
    h('div', { class: 'tiles pair' },
      h('button', { type: 'button', class: 'tile', 'data-turn': '-1', onclick: () => turn(-1) }, t.turnBack),
      h('button', { type: 'button', class: 'tile', 'data-turn': '1', onclick: () => turn(1) }, t.turnForward)),
    status);
}
