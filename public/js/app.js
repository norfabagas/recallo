import { CHANGE_BANK, DOMAIN_LABELS, LEVELS, MONTHS, SHOP_GOODS, WEEKDAYS, WORD_POOL, personalize } from './content.js';
import { clockTask, cycleStart, handAngles, pickWords, planSession, serialStart, shopTask } from './generate.js';
import {
  BACKWARD_STEPS, CLOCK_ITEMS, COGNITIVE_MAX, DOMAIN_MAX, RECALL_WORDS, SERIAL_STEPS, SHOP_ITEMS,
  backwardSequence, scoreSession,
} from './scoring.js';

const root = document.getElementById('app');
const rng = Math.random;
const rupiah = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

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

// ---------- session ----------
let state;
let steps; // [{ id, where }]
let taskCount;
let stepIndex;

function distinctClocks(n) {
  const items = [];
  while (items.length < n) {
    const c = clockTask(rng);
    if (!items.some((x) => x.hour === c.hour && x.minute === c.minute)) items.push({ ...c, chosenId: null });
  }
  return items;
}

function newSession() {
  const plan = planSession(CHANGE_BANK, rng);
  const st = {
    mode: state?.mode ?? null,
    plan,
    tasks: plan.tasks,
    changes: Array(plan.changeItems.length).fill(null),
    recall: { words: pickWords(WORD_POOL, RECALL_WORDS, rng), answers: [] },
    orientation: { year: '', month: '', weekday: '', time: '' },
    orientationAt: null,
  };
  for (const t of plan.tasks) {
    if (t === 'serial') st.serial = { start: serialStart(rng), answers: [] };
    if (t === 'months') st.backward = { kind: 'months', start: cycleStart(rng, 12), answers: [] };
    if (t === 'days') st.backward = { kind: 'days', start: cycleStart(rng, 7), answers: [] };
    if (t === 'clock') st.clock = { items: distinctClocks(CLOCK_ITEMS) };
    if (t === 'shop') st.shop = { items: Array.from({ length: SHOP_ITEMS }, () => ({ ...shopTask(rng, SHOP_GOODS), answer: '' })) };
  }
  return st;
}

/** Screens for this session, with the position label shown above each. */
function buildSteps(st) {
  const n = st.plan.changeItems.length;
  const list = [{ id: 'intro' }];
  st.plan.changeItems.forEach((_, i) => list.push({ id: `change-${i}`, where: `Bagian 1: pertanyaan ${i + 1} dari ${n}` }));
  list.push({ id: 'tasks-intro', where: 'Bagian 2: petunjuk' });

  const taskScreens = [['words'], ['orientation']];
  for (const t of st.tasks) {
    if (t === 'clock') taskScreens.push(Array.from({ length: CLOCK_ITEMS }, (_, i) => `clock-${i}`));
    else if (t === 'shop') taskScreens.push(Array.from({ length: SHOP_ITEMS }, (_, i) => `shop-${i}`));
    else if (t === 'serial') taskScreens.push(['serial']);
    else taskScreens.push(['backward']);
  }
  taskScreens.push(['recall']);
  taskScreens.forEach((screens, ti) => {
    screens.forEach((id, si) => {
      const part = screens.length > 1 ? ` (soal ${si + 1} dari ${screens.length})` : '';
      list.push({ id, where: `Bagian 2: tugas ${ti + 1} dari ${taskScreens.length}${part}` });
    });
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

function select(id, options, value, placeholder = 'Pilih…') {
  const el = h('select', { id, name: id },
    h('option', { value: '' }, placeholder),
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
    h('legend', {}, 'Kuis ini dikerjakan'),
    radios('mode', [['self', 'Untuk diri saya sendiri'], ['other', 'Untuk anggota keluarga yang saya dampingi']], state.mode));

  const start = () => {
    const picked = modes.querySelector('input:checked');
    if (!picked) return showError(err, 'Pilih untuk siapa kuis ini dikerjakan.');
    if (!consent.checked) return showError(err, 'Centang pernyataan di atas untuk melanjutkan.');
    state.mode = picked.value;
    next();
  };

  return screen({
    title: 'Cek daya ingat dan fungsi berpikir',
    body: [
      h('p', { class: 'lead' },
        'Kuis sekitar 5 menit ini membantu melihat apakah ada tanda perubahan daya ingat dan fungsi berpikir yang perlu diperiksakan ke dokter. Soalnya diambil acak dari bank soal yang disusun berdasarkan penelitian; sumbernya ada di halaman ',
        h('a', { href: 'about.html' }, 'Tentang'), '.'),
      h('div', { class: 'notice' },
        h('strong', {}, 'Ini bukan diagnosis. '),
        'Alzheimer dan demensia hanya dapat didiagnosis oleh dokter. Hasil kuis dapat dipengaruhi pendidikan, bahasa, penglihatan, kelelahan, atau suasana hati.'),
      h('h3', {}, 'Isi kuis'),
      h('ol', { class: 'steps-list' },
        h('li', {}, `${state.plan.changeItems.length} pertanyaan singkat tentang perubahan dalam keseharian, dijawab oleh orang yang bersangkutan atau keluarganya.`),
        h('li', {}, `${taskCount} soal ringan seperti mengingat kata dan menyebut tanggal. Bagian ini dikerjakan sendiri oleh orang yang diperiksa, tanpa bantuan.`),
      ),
      h('p', {}, 'Jawaban hanya diproses di perangkat ini dan tidak disimpan atau dikirim ke mana pun.'),
      modes,
      h('label', { class: 'check', for: 'consent' }, consent,
        h('span', {}, 'Saya memahami bahwa hasil kuis ini bukan diagnosis dan tidak menggantikan pemeriksaan dokter.')),
      err,
    ],
    actions: [button('Mulai kuis', start)],
  });
}

function changeScreen(i) {
  const { domain, index } = state.plan.changeItems[i];
  const err = errorBox();
  const name = `change-${i}`;
  const fs = h('fieldset', { class: 'choices' },
    h('legend', { class: 'question' }, personalize(CHANGE_BANK[domain][index], state.mode)),
    radios(name, [['yes', 'Ya, ada perubahan'], ['no', 'Tidak ada perubahan'], ['unknown', 'Tidak tahu']], state.changes[i]));

  const submit = () => {
    const picked = fs.querySelector('input:checked');
    if (!picked) return showError(err, 'Pilih salah satu jawaban.');
    state.changes[i] = picked.value;
    next();
  };

  return screen({
    title: state.mode === 'self'
      ? 'Dibandingkan beberapa tahun lalu, apakah ini terjadi pada Anda?'
      : 'Dibandingkan beberapa tahun lalu, apakah ini terjadi padanya?',
    body: [
      i === 0 ? h('p', { class: 'hint' }, 'Jawab "Ya" hanya bila perubahan itu disebabkan masalah daya ingat atau berpikir, bukan masalah fisik seperti nyeri sendi atau gangguan penglihatan.') : null,
      fs,
      err,
    ],
    actions: [button('Kembali', () => go(stepIndex - 1), 'secondary'), button('Lanjut', submit)],
  });
}

function tasksIntroScreen() {
  return screen({
    title: 'Soal ringan',
    body: [
      state.mode === 'other'
        ? h('div', { class: 'notice' }, h('strong', {}, 'Serahkan perangkat kepada orang yang Anda dampingi. '),
            'Mulai dari sini, ia yang mengerjakan. Anda boleh membacakan atau mengetikkan jawabannya, tetapi jangan membantu menjawab.')
        : null,
      h('ul', { class: 'steps-list' },
        h('li', {}, 'Jangan melihat jam, kalender, ponsel lain, atau catatan.'),
        h('li', {}, 'Tidak ada batas waktu. Kerjakan dengan tenang.'),
        h('li', {}, 'Jika tidak tahu jawabannya, kosongkan saja lalu lanjut.'),
      ),
    ],
    actions: [button('Saya siap', next)],
  });
}

function wordsScreen() {
  return screen({
    title: 'Ingat tiga kata ini',
    body: [
      h('p', {}, 'Bacalah dengan suara keras dan ingat baik-baik. Anda akan diminta menyebutkannya lagi di akhir kuis.'),
      h('ul', { class: 'words' }, state.recall.words.map((w) => h('li', {}, w))),
    ],
    actions: [button('Sudah saya ingat', next)],
  });
}

function orientationScreen() {
  const o = state.orientation;
  const year = h('input', { id: 'year', type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '4', value: o.year, 'aria-describedby': 'year-hint' });
  const month = select('month', MONTHS, o.month);
  const weekday = select('weekday', WEEKDAYS, o.weekday);
  const time = h('input', { id: 'time', type: 'time', value: o.time, 'aria-describedby': 'time-hint' });

  const submit = () => {
    state.orientation = { year: year.value.trim(), month: month.value, weekday: weekday.value, time: time.value };
    state.orientationAt = new Date();
    next();
  };

  return screen({
    title: 'Hari ini',
    body: [
      h('p', {}, 'Jawab tanpa melihat jam, kalender, atau ponsel.'),
      field('Tahun berapa sekarang?', year, 'Tulis 4 angka.'),
      field('Bulan apa sekarang?', month),
      field('Hari apa sekarang?', weekday),
      field('Kira-kira pukul berapa sekarang?', time, 'Tebak saja; selisih sampai satu jam masih dianggap tepat.'),
    ],
    actions: [button('Lanjut', submit)],
  });
}

function serialScreen() {
  const { start } = state.serial;
  const inputs = Array.from({ length: SERIAL_STEPS }, (_, i) =>
    h('input', { id: `serial-${i}`, type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '3',
      value: state.serial.answers[i] ?? '' }));

  return screen({
    title: `Kurangi ${start} dengan 7, lalu terus kurangi 7`,
    body: [
      h('p', {}, `Mulai dari ${start}. Kurangi 7 dan tulis hasilnya, lalu kurangi 7 lagi dari hasil itu, sampai ${SERIAL_STEPS} kali. Hitung di kepala, tanpa kalkulator atau kertas.`),
      h('div', { class: 'grid-inputs' }, inputs.map((el, i) => field(`Hasil ke-${i + 1}`, el))),
    ],
    actions: [button('Lanjut', () => { state.serial.answers = inputs.map((el) => el.value.trim()); next(); })],
  });
}

function backwardScreen() {
  const b = state.backward;
  const names = b.kind === 'months' ? MONTHS : WEEKDAYS;
  const unit = b.kind === 'months' ? 'bulan' : 'hari';
  const selects = Array.from({ length: BACKWARD_STEPS }, (_, i) =>
    select(`back-${i}`, names, b.answers[i] ?? ''));

  return screen({
    title: `Sebutkan nama ${unit} mundur, mulai sebelum ${names[b.start]}`,
    body: [
      h('p', {}, `Mulailah dari ${unit} sebelum ${names[b.start]}, lalu terus mundur. Pilih satu ${unit} di setiap kotak.`),
      h('div', { class: 'grid-inputs' }, selects.map((el, i) => field(`${unit[0].toUpperCase()}${unit.slice(1)} ke-${i + 1}`, el))),
    ],
    actions: [button('Lanjut', () => { b.answers = selects.map((el) => el.value); next(); })],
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
  return s('svg', { viewBox: '0 0 200 200', class: 'clock', role: 'img', 'aria-label': 'Gambar jam analog' },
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
    h('legend', {}, 'Pukul berapa yang ditunjukkan jam ini?'),
    radios(`clock${i}`, c.options.map((o) => [o.id, o.label]), c.chosenId));

  const submit = () => {
    const picked = fs.querySelector('input:checked');
    if (!picked) return showError(err, 'Pilih salah satu jawaban.');
    c.chosenId = picked.value;
    next();
  };

  return screen({
    title: 'Baca jam berikut',
    body: [
      i === 0 ? h('p', {}, 'Jarum pendek menunjukkan jam, jarum panjang menunjukkan menit.') : null,
      clockFace(c.hour, c.minute),
      fs,
      err,
    ],
    actions: [button('Lanjut', submit)],
  });
}

function shopScreen(i) {
  const c = state.shop.items[i];
  const input = h('input', { id: `shop-${i}`, type: 'text', inputmode: 'numeric', autocomplete: 'off', value: c.answer,
    'aria-describedby': `shop-${i}-hint` });

  return screen({
    title: 'Hitung uang kembalian',
    body: [
      h('p', { class: 'lead' }, `Anda membeli ${c.item} seharga ${rupiah.format(c.price)} dan membayar dengan selembar uang ${rupiah.format(c.paid)}.`),
      field('Berapa uang kembalian yang seharusnya Anda terima?', input, 'Tulis angkanya saja, misalnya 25500.'),
    ],
    actions: [button('Lanjut', () => { c.answer = input.value.trim(); next(); })],
  });
}

function recallScreen() {
  const inputs = Array.from({ length: RECALL_WORDS }, (_, i) =>
    h('input', { id: `recall-${i}`, type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false',
      value: state.recall.answers[i] ?? '' }));

  return screen({
    title: 'Tiga kata tadi',
    body: [
      h('p', {}, 'Tuliskan tiga kata yang Anda ingat di awal soal ringan. Urutannya tidak penting, dan salah ketik kecil tidak apa-apa.'),
      inputs.map((el, i) => field(`Kata ke-${i + 1}`, el)),
    ],
    actions: [button('Lihat hasil', () => { state.recall.answers = inputs.map((el) => el.value.trim()); next(); })],
  });
}

function answerKey() {
  const items = [`Tiga kata: ${state.recall.words.join(', ')}`];
  if (state.serial) {
    items.push(`Hitung mundur: ${Array.from({ length: SERIAL_STEPS }, (_, i) => state.serial.start - 7 * (i + 1)).join(', ')}`);
  }
  if (state.backward) {
    const { kind, start } = state.backward;
    const names = kind === 'months' ? MONTHS : WEEKDAYS;
    items.push(`${kind === 'months' ? 'Bulan' : 'Hari'} mundur: ${backwardSequence(start, names.length).map((x) => names[x]).join(', ')}`);
  }
  if (state.clock) {
    items.push(`Jam: ${state.clock.items.map((c) => c.options.find((o) => o.id === c.correctId).label).join(' dan ')}`);
  }
  if (state.shop) {
    items.push(`Kembalian: ${state.shop.items.map((c) => rupiah.format(c.expected)).join(' dan ')}`);
  }
  items.push('Orientasi waktu dinilai berdasarkan jam dan tanggal di perangkat ini.');
  return items;
}

function resultScreen() {
  const r = scoreSession(state, state.orientationAt ?? new Date());
  const level = LEVELS[r.level];

  const rows = Object.entries(r.domains).map(([key, errors]) => {
    const max = DOMAIN_MAX[key];
    return h('tr', {},
      h('th', { scope: 'row' }, DOMAIN_LABELS[key]),
      h('td', {}, `${errors} / ${max}`),
      h('td', {}, errors === 0 ? 'Baik' : errors >= max ? 'Banyak kesalahan' : 'Ada kesalahan'));
  });

  const restart = () => {
    if (!window.confirm('Mulai ulang dengan soal baru? Hasil saat ini akan hilang karena tidak disimpan.')) return;
    startSession();
    go(0);
  };

  const scale = h('ol', { class: 'scale', 'aria-label': 'Skala tingkat 0 sampai 3' },
    LEVELS.map((l, i) => h('li', {
      class: i === r.level ? `scale-step is-current level-${i}` : 'scale-step',
      'aria-current': i === r.level ? 'step' : false,
    }, h('span', { class: 'scale-num' }, String(i)), h('span', { class: 'scale-name' }, l.short))));

  return h('section', { class: 'screen' },
    h('h2', { tabindex: '-1' }, `Tingkat ${r.level}: ${level.title}`),
    scale,
    h('p', { class: 'lead' }, level.summary),
    h('h3', {}, 'Yang sebaiknya dilakukan'),
    h('ul', {}, level.advice.map((a) => h('li', {}, a))),
    h('h3', {}, 'Rincian skor'),
    h('dl', { class: 'scores' },
      h('div', {}, h('dt', {}, 'Kesalahan soal ringan'),
        h('dd', {}, `${r.cognitiveErrors} dari ${COGNITIVE_MAX} (makin rendah makin baik)`)),
      h('div', {}, h('dt', {}, 'Perubahan keseharian'),
        h('dd', {}, `${r.changes} dari ${state.changes.length} dijawab "Ya"`))),
    h('div', { class: 'table-wrap' },
      h('table', {},
        h('caption', {}, 'Kesalahan per fungsi kognitif'),
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Fungsi'), h('th', { scope: 'col' }, 'Kesalahan'), h('th', { scope: 'col' }, 'Keterangan'))),
        h('tbody', {}, rows))),
    h('details', {},
      h('summary', {}, 'Lihat jawaban yang benar'),
      h('ul', {}, answerKey().map((t) => h('li', {}, t)))),
    h('div', { class: 'notice' },
      h('strong', {}, 'Ingat: '),
      'ini hasil skrining, bukan diagnosis. Ambang tingkat disusun dari batas skor yang dipublikasikan untuk instrumen sejenis dan belum divalidasi secara klinis untuk kuis ini. Lihat ',
      h('a', { href: 'about.html#metode' }, 'cara penilaian'), '.'),
    h('div', { class: 'actions' },
      button('Cetak atau simpan PDF', () => window.print(), 'secondary'),
      button('Mulai ulang dengan soal baru', restart)),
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
