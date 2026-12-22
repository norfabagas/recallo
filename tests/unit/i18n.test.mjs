import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COGNITIVE_MAX, changesBand, cognitiveBand, levenshtein, normalizeWord } from '../../public/js/scoring.js';
import { LOCALES, getLocale, personalize } from '../../public/js/i18n/index.js';

const { id, en } = LOCALES;
const page = (p) => readFileSync(new URL(`../../public/${p}`, import.meta.url), 'utf8');

/** Shape of a value: arrays by length, objects by keys, functions by arity, else type. */
function shape(v) {
  if (Array.isArray(v)) return v.every((x) => typeof x === 'string') ? `string[${v.length}]` : v.map(shape);
  if (typeof v === 'function') return `fn/${v.length}`;
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])]));
  return typeof v;
}

test('locales have identical structure', () => {
  const strip = (L) => ({ ...L, subjects: undefined, money: undefined, words: L.words.length, goods: L.goods.length });
  assert.deepEqual(shape(strip(en)), shape(strip(id)));
  assert.deepEqual(Object.keys(en.subjects), Object.keys(id.subjects));
  assert.deepEqual(Object.keys(en.money).sort(), Object.keys(id.money).sort());
});

test('getLocale matches base language and falls back to Indonesian', () => {
  assert.equal(getLocale('en-GB'), en);
  assert.equal(getLocale('ID'), id);
  assert.equal(getLocale('fr'), id);
  assert.equal(getLocale(undefined), id);
});

for (const L of [id, en]) {
  test(`${L.lang}: bank is 6 domains x 5 unique items`, () => {
    const domains = Object.keys(L.changeBank);
    assert.deepEqual(domains, ['memory', 'orientation', 'judgment', 'daily', 'language', 'behaviour']);
    domains.forEach((d) => assert.equal(L.changeBank[d].length, 5, d));
    const all = Object.values(L.changeBank).flat();
    assert.equal(new Set(all).size, 30);
  });

  test(`${L.lang}: personalize leaves no tokens in either mode`, () => {
    for (const t of Object.values(L.changeBank).flat()) {
      for (const mode of ['self', 'other']) assert.doesNotMatch(personalize(t, L, mode), /[{}]/, t);
    }
  });

  test(`${L.lang}: word pool is large, unique, and has no month or weekday names`, () => {
    assert.ok(L.words.length >= 40);
    assert.equal(new Set(L.words).size, L.words.length);
    const names = [...L.months, ...L.weekdays].map((x) => x.toLowerCase());
    L.words.forEach((w) => assert.ok(!names.includes(w), w));
    // Typo tolerance must never accept one pool word for another.
    L.words.forEach((a, i) => L.words.slice(i + 1).forEach((b) => assert.ok(levenshtein(normalizeWord(a), normalizeWord(b)) > 1, `${a}/${b}`)));
  });

  test(`${L.lang}: level ranges and names in the result and on the About page match the scoring code`, () => {
    const range = (band, level, max) => {
      const hits = Array.from({ length: max + 1 }, (_, i) => i).filter((i) => band(i) === level);
      return hits.length ? `${hits[0]}–${hits.at(-1)}` : null;
    };
    const about = page(`${L.lang}/about.html`);
    L.levels.forEach((level, i) => {
      const errors = range(cognitiveBand, i, COGNITIVE_MAX);
      const yes = range(changesBand, i, 6);
      assert.ok(level.summary.includes(` ${errors} `), `level ${i}: ${errors}`);
      if (yes) assert.ok(level.summary.includes(` ${yes} `), `level ${i}: ${yes}`);
      assert.ok(about.includes(`<td>${i}: ${level.title[0].toLowerCase()}${level.title.slice(1)}</td><td>${errors}</td><td>${yes ?? '('}`), `about, level ${i}`);
    });
  });

  test(`${L.lang}: calendar names and levels`, () => {
    assert.equal(L.months.length, 12);
    assert.equal(L.weekdays.length, 7);
    assert.equal(L.levels.length, 4);
  });

  test(`${L.lang}: money settings produce valid tasks`, () => {
    const m = L.money;
    m.notes.forEach((n) => {
      assert.equal(n % m.step, 0);
      assert.ok(n >= 2 * m.minPrice);
    });
    assert.equal(m.minPrice % m.step, 0);
    // Every possible change (a multiple of step) can be built from the pieces.
    assert.ok(m.pieces.includes(m.step));
    m.pieces.forEach((p) => assert.equal(p % m.step, 0));
  });
}

test('carer wording is third person; self wording is first person', () => {
  for (const t of Object.values(en.changeBank).flat()) {
    assert.doesNotMatch(personalize(t, en, 'other'), /\b(I|my|My)\b/, t);
    assert.doesNotMatch(personalize(t, en, 'self'), /\b(They|they|their|Their)\b/, t);
  }
  for (const t of Object.values(id.changeBank).flat()) {
    assert.doesNotMatch(personalize(t, id, 'other'), /\b[Ss]aya\b/, t);
  }
});

test('English items avoid verb forms that break with "I" or singular "they"', () => {
  for (const t of Object.values(en.changeBank).flat()) {
    assert.doesNotMatch(t, /\{S(_lower)?\} (is|has|was|am|are|does|doesn't)\b/, t);
  }
});

test('pages: each language has quiz and About pages with matching lang, switch, and anchors', () => {
  for (const [lang, other] of [['id', 'en'], ['en', 'id']]) {
    const quiz = page(`${lang}/index.html`);
    const about = page(`${lang}/about.html`);
    assert.match(quiz, new RegExp(`<html lang="${lang}">`));
    assert.match(about, new RegExp(`<html lang="${lang}">`));
    assert.match(quiz, new RegExp(`class="lang-switch" href="/${other}/"`));
    assert.match(about, new RegExp(`class="lang-switch" href="/${other}/about.html"`));
    assert.match(about, /id="method"/);
    assert.match(about, /id="references"/);
    assert.match(quiz, /<title>Recallo/);
  }
});

test('pages: both About pages list the same 15 references', () => {
  const refs = (p) => page(p).match(/<ol class="refs">[\s\S]*?<\/ol>/)[0];
  const a = refs('id/about.html');
  assert.equal(a, refs('en/about.html'));
  assert.equal((a.match(/<li>/g) || []).length, 15);
});

test('pages: every citation number points to an existing reference', () => {
  for (const p of ['id/about.html', 'en/about.html']) {
    const nums = [...page(p).matchAll(/\[(\d+(?:, \d+)*)\]/g)].flatMap((m) => m[1].split(', ').map(Number));
    assert.ok(nums.length > 10);
    nums.forEach((n) => assert.ok(n >= 1 && n <= 15, `${p}: [${n}]`));
  }
});
