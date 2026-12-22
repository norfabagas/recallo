import test from 'node:test';
import assert from 'node:assert/strict';
import { sentences, wordAt } from '../../public/js/ui/speech.js';

const cut = (text) => sentences(text).map(([a, b]) => text.slice(a, b));

test('sentences keep amounts whole and cover text without a final stop', () => {
  assert.deepEqual(cut('Harga Rp 32.500 dan bayar Rp 50.000. Anda kasirnya.'), ['Harga Rp 32.500 dan bayar Rp 50.000.', 'Anda kasirnya.']);
  assert.deepEqual(cut('Hari apa sekarang?'), ['Hari apa sekarang?']);
  assert.deepEqual(cut('  Ya, ada perubahan '), ['Ya, ada perubahan']);
  assert.deepEqual(cut('Jawab “Ya.” Lalu lanjut'), ['Jawab “Ya.”', 'Lalu lanjut']);
  assert.deepEqual(cut('  '), []);
});

test('wordAt finds the spoken word with or without a reported length', () => {
  const text = 'Ingat tiga kata';
  assert.deepEqual(wordAt(text, 6, 4), [6, 10]);
  assert.deepEqual(wordAt(text, 6), [6, 10]);
  assert.deepEqual(wordAt(text, 5), [6, 10]);
  assert.deepEqual(wordAt(text, text.length), [15, 15]);
});
