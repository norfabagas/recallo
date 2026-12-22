// Interactive answer controls. Each one mutates the state object it is given and
// never reveals whether an answer is right (that would bias the screening).
import { h, s } from './dom.js';
import { handAngles } from '../generate.js';

/** Row or grid of toggle buttons with a single selection. */
export function choiceGrid({ legend, options, value, onPick, className = '' }) {
  const buttons = options.map(([v, label]) =>
    h('button', {
      type: 'button', class: 'tile', 'data-value': v, 'aria-pressed': String(value === v),
      onclick: (e) => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
        onPick(v);
      },
    }, label));
  return h('fieldset', {}, h('legend', {}, legend), h('div', { class: `tiles ${className}` }, buttons));
}

/** Words hidden on cards; tap to turn over, optionally hear them read aloud. */
export function wordCards({ words, revealed, lang, t }) {
  const speak = (word) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = lang;
    window.speechSynthesis.speak(u);
  };
  const cards = words.map((word, i) => {
    const card = h('button', { type: 'button', class: 'word-card' });
    const show = () => {
      revealed[i] = true;
      card.classList.add('is-open');
      card.textContent = word;
    };
    card.textContent = t.cardClosed(i + 1);
    card.addEventListener('click', () => {
      show();
      if ('speechSynthesis' in window) speak(word);
    });
    if (revealed[i]) show();
    return card;
  });
  return h('div', { class: 'words' }, cards);
}

/** Answer slots plus an on-screen number pad. Physical keyboards work too. */
export function numberPad({ values, labelFor, t, maxLength = 3 }) {
  let active = Math.max(0, values.findIndex((v) => !v));
  const inputs = values.map((v, i) => {
    const input = h('input', {
      id: `serial-${i}`, type: 'text', inputmode: 'none', autocomplete: 'off', maxlength: String(maxLength), value: v ?? '',
      onfocus: () => setActive(i),
      oninput: (e) => { values[i] = e.target.value.trim(); },
    });
    return input;
  });
  function setActive(i) {
    active = i;
    inputs.forEach((el, j) => el.classList.toggle('is-active', j === i));
  }
  const press = (key) => {
    const el = inputs[active];
    if (key === 'del') el.value = el.value.slice(0, -1);
    else if (key === 'next') {
      setActive((active + 1) % inputs.length);
      return;
    } else if (el.value.length < maxLength) el.value += key;
    values[active] = el.value;
  };
  const key = (k, label, aria) => h('button', { type: 'button', class: 'key', 'aria-label': aria, onclick: () => press(k) }, label);
  setActive(active);
  return h('div', {},
    h('div', { class: 'slots' }, inputs.map((el, i) => h('div', { class: 'slot' }, h('label', { for: el.id }, labelFor(i + 1)), el))),
    h('div', { class: 'keypad' },
      ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => key(k, k)),
      key('del', '⌫', t.padDelete), key('0', '0'), key('next', '↓', t.padNext)),
  );
}

/** Tap names in order to fill numbered slots; tap a filled slot to clear it. */
export function sequenceTiles({ names, order, answers, steps, labelFor, t }) {
  const slotList = h('ol', { class: 'seq-slots' });
  const tiles = order.map((idx) =>
    h('button', { type: 'button', class: 'tile', 'data-index': String(idx), onclick: () => {
      const free = Array.from({ length: steps }, (_, i) => i).find((i) => answers[i] == null);
      if (free === undefined || answers.includes(idx)) return;
      answers[free] = idx;
      draw();
    } }, names[idx]));

  function draw() {
    slotList.replaceChildren(...Array.from({ length: steps }, (_, i) => {
      const filled = answers[i] != null;
      return h('li', {}, h('button', {
        type: 'button', class: filled ? 'seq-slot is-filled' : 'seq-slot', disabled: !filled,
        'aria-label': filled ? t.slotRemove(labelFor(i + 1), names[answers[i]]) : labelFor(i + 1),
        onclick: () => { answers[i] = null; draw(); },
      }, h('span', { class: 'seq-num' }, String(i + 1)), filled ? names[answers[i]] : ''));
    }));
    tiles.forEach((b) => { b.disabled = answers.includes(Number(b.dataset.index)); });
  }
  draw();
  return h('div', {}, slotList, h('div', { class: 'tiles cols-3' }, tiles));
}

/** Build the change from notes and coins; tap a placed piece to take it back. */
export function moneyBuilder({ item, pieces, format, t }) {
  const tray = h('ul', { class: 'tray', 'aria-label': t.trayLabel });
  const total = h('p', { class: 'total', 'aria-live': 'polite' });
  function draw(added) {
    const picked = item.picked;
    item.given = picked.length ? picked.reduce((a, b) => a + b, 0) : null;
    tray.replaceChildren(...(picked.length
      ? picked.map((v, i) => h('li', {}, h('button', {
          type: 'button', class: added && i === picked.length - 1 ? 'note in-tray is-new' : 'note in-tray', 'aria-label': t.trayRemove(format(v)),
          onclick: () => { picked.splice(i, 1); draw(); },
        }, format(v))))
      : [h('li', { class: 'tray-empty' }, t.trayEmpty)]));
    total.textContent = t.total(format(item.given ?? 0));
  }
  const bank = h('div', { class: 'bank' }, pieces.map((v) =>
    h('button', { type: 'button', class: 'note', 'data-value': String(v), onclick: () => {
      if (item.picked.length >= 30) return; // bounded tray
      item.picked.push(v);
      draw(true);
    } }, format(v))));
  draw();
  return h('div', {}, bank, tray, total,
    h('button', { type: 'button', class: 'btn btn-secondary', onclick: () => { item.picked.length = 0; draw(); } }, t.clear));
}

/** Analogue clock whose hands the user sets by tapping, dragging, or the turn buttons. */
export function clockSetter({ item, t }) {
  let hand = 'hour';
  const marks = [];
  for (let i = 1; i <= 12; i++) {
    const a = (i * 30 - 90) * (Math.PI / 180);
    marks.push(s('text', { x: (100 + 72 * Math.cos(a)).toFixed(1), y: (100 + 72 * Math.sin(a) + 6).toFixed(1), 'text-anchor': 'middle', class: 'clock-num' }, String(i)));
  }
  for (let i = 0; i < 60; i++) {
    const a = (i * 6) * (Math.PI / 180);
    const r = i % 5 === 0 ? 86 : 90;
    marks.push(s('line', { x1: (100 + r * Math.sin(a)).toFixed(1), y1: (100 - r * Math.cos(a)).toFixed(1),
      x2: (100 + 94 * Math.sin(a)).toFixed(1), y2: (100 - 94 * Math.cos(a)).toFixed(1), class: i % 5 === 0 ? 'clock-tick major' : 'clock-tick' }));
  }
  const hourHand = s('line', { x1: '100', y1: '100', x2: '100', y2: '52', class: 'clock-hour' });
  const minuteHand = s('line', { x1: '100', y1: '100', x2: '100', y2: '24', class: 'clock-minute' });
  const svg = s('svg', { viewBox: '0 0 200 200', class: 'clock settable', role: 'img', 'aria-label': t.clockAria },
    s('circle', { cx: '100', cy: '100', r: '97', class: 'clock-face' }), ...marks, hourHand, minuteHand,
    s('circle', { cx: '100', cy: '100', r: '4', class: 'clock-pin' }));
  const status = h('p', { class: 'visually-hidden', 'aria-live': 'polite' });

  function draw() {
    hourHand.setAttribute('transform', `rotate(${item.setHourDeg} 100 100)`);
    minuteHand.setAttribute('transform', `rotate(${handAngles(0, item.setMinute).minute} 100 100)`);
    hourHand.classList.toggle('is-selected', hand === 'hour');
    minuteHand.classList.toggle('is-selected', hand === 'minute');
    toggles.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.hand === hand)));
  }
  function setAngle(deg) {
    const d = ((deg % 360) + 360) % 360;
    if (hand === 'hour') item.setHourDeg = (Math.round(d / 5) * 5) % 360;
    else item.setMinute = (Math.round(d / 30) * 5) % 60;
    draw();
    status.textContent = t.clockStatus((item.setHourDeg) / 30, item.setMinute);
  }
  const fromPointer = (e) => {
    const box = svg.getBoundingClientRect();
    const x = e.clientX - (box.left + box.width / 2);
    const y = e.clientY - (box.top + box.height / 2);
    setAngle((Math.atan2(x, -y) * 180) / Math.PI);
  };
  svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); fromPointer(e); });
  svg.addEventListener('pointermove', (e) => { if (svg.hasPointerCapture(e.pointerId)) fromPointer(e); });

  const toggles = [['hour', t.hourHand], ['minute', t.minuteHand]].map(([v, label]) =>
    h('button', { type: 'button', class: 'tile', 'data-hand': v, onclick: () => { hand = v; draw(); } }, label));
  const turn = (dir) => {
    if (hand === 'hour') setAngle((item.setHourDeg) + dir * 30);
    else setAngle(((item.setMinute) + dir * 5) * 6);
  };
  draw();
  return h('div', {},
    h('div', { class: 'tiles cols-2' }, toggles),
    svg,
    h('div', { class: 'turn' },
      h('button', { type: 'button', class: 'key', 'data-turn': '-1', 'aria-label': t.turnBack, onclick: () => turn(-1) }, '↺'),
      h('button', { type: 'button', class: 'key', 'data-turn': '1', 'aria-label': t.turnForward, onclick: () => turn(1) }, '↻')),
    status);
}
