// End-to-end smoke test: serves public/ with the production CSP and completes the quiz
// several times (tasks are random) answering correctly, expecting level 0 each time.
// Requires Playwright with Chromium available (not a project dependency; see TESTING.md).
// Usage: node tests/e2e/smoke.mjs [--runs N] [--screenshots <dir>]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const RUNS = Number(arg('--runs', 8));
const shots = arg('--screenshots', null);

const root = resolve(fileURLToPath(new URL('../../public', import.meta.url)));
const toml = await readFile(new URL('../../netlify.toml', import.meta.url), 'utf8');
const csp = /Content-Security-Policy = "([^"]+)"/.exec(toml)[1].replace('; upgrade-insecure-requests', '');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html';
  const file = join(root, path.endsWith('/') ? `${path}index.html` : path);
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Security-Policy': csp });
    res.end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const browser = await chromium.launch();
const errors = [];
const seenScreens = new Set();
const seenQuestions = new Set();
let clockShot = false;
try {
  const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  const snap = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true }); };
  const h2 = async () => (await page.locator('h2').textContent()).trim();
  const lanjut = () => page.getByRole('button', { name: 'Lanjut' }).click();

  await page.goto(base);
  await snap('01-intro');

  // Validation: cannot start without choosing a mode and consenting.
  await page.getByRole('button', { name: 'Mulai kuis' }).click();
  await page.getByRole('alert').waitFor();

  for (let run = 0; run < RUNS; run++) {
    const mode = run % 2 === 0 ? 'self' : 'other';
    await page.getByLabel(mode === 'self' ? 'Untuk diri saya sendiri' : /anggota keluarga/).check();
    await page.getByLabel(/bukan diagnosis/).check();
    await page.getByRole('button', { name: 'Mulai kuis' }).click();

    // Part 1: 6 questions; exercise Back once.
    for (let i = 0; i < 6; i++) {
      const q = (await page.locator('legend.question').textContent()).trim();
      seenQuestions.add(q);
      if (mode === 'other') assert.doesNotMatch(q, /\bsaya\b/i, `third-person wording expected: ${q}`);
      if (run === 0 && i === 0) await snap('02-question');
      await page.getByLabel('Tidak ada perubahan').check();
      await lanjut();
      if (run === 0 && i === 1) {
        await page.getByRole('button', { name: 'Kembali' }).click();
        assert.ok(await page.getByLabel('Tidak ada perubahan').isChecked(), 'answer kept after going back');
        await lanjut();
      }
    }

    await page.getByRole('button', { name: 'Saya siap' }).click();
    const words = await page.locator('.words li').allTextContents();
    assert.equal(words.length, 3);
    if (run === 0) await snap('03-words');
    await page.getByRole('button', { name: 'Sudah saya ingat' }).click();

    // Walk the random part until the result appears.
    for (let guard = 0; guard < 20; guard++) {
      const title = await h2();
      if (title === 'Hari ini') {
        seenScreens.add('orientation');
        const now = await page.evaluate(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth(), w: d.getDay(), t: d.toTimeString().slice(0, 5) }; });
        await page.getByLabel('Tahun berapa sekarang?').fill(String(now.y));
        await page.getByLabel('Bulan apa sekarang?').selectOption(String(now.m));
        await page.getByLabel('Hari apa sekarang?').selectOption(String(now.w));
        await page.getByLabel(/pukul berapa/).fill(now.t);
        await lanjut();
      } else if (title.startsWith('Kurangi')) {
        seenScreens.add('serial');
        const start = Number(/Kurangi (\d+)/.exec(title)[1]);
        for (let i = 0; i < 4; i++) await page.getByLabel(`Hasil ke-${i + 1}`).fill(String(start - 7 * (i + 1)));
        await lanjut();
      } else if (title.startsWith('Sebutkan nama')) {
        const kind = title.includes('bulan') ? 'months' : 'days';
        seenScreens.add(kind);
        const names = kind === 'months' ? MONTHS : WEEKDAYS;
        const start = names.indexOf(/sebelum (\w+)/.exec(title)[1]);
        const label = kind === 'months' ? 'Bulan' : 'Hari';
        for (let i = 0; i < 4; i++) {
          await page.getByLabel(`${label} ke-${i + 1}`).selectOption(String((start - 1 - i + names.length * 2) % names.length));
        }
        await lanjut();
      } else if (title === 'Baca jam berikut') {
        seenScreens.add('clock');
        if (!clockShot) { await snap('04-clock'); clockShot = true; }
        const [hourDeg, minDeg] = await page.evaluate(() =>
          ['.clock-hour', '.clock-minute'].map((s) => Number(/rotate\(([\d.]+)/.exec(document.querySelector(s).getAttribute('transform'))[1])));
        const minute = Math.round(minDeg / 6);
        const hour = Math.floor(hourDeg / 30) || 12;
        await page.getByLabel(`${hour}:${String(minute).padStart(2, '0')}`, { exact: true }).check();
        await lanjut();
      } else if (title === 'Hitung uang kembalian') {
        seenScreens.add('shop');
        const lead = (await page.locator('.lead').textContent()).replace(/\u00a0/g, ' ');
        const [, price, paid] = /seharga Rp\s?([\d.]+).*uang Rp\s?([\d.]+)/.exec(lead).map((x) => Number(String(x).replace(/\./g, '')));
        await page.getByLabel(/kembalian/).fill(String(paid - price));
        await lanjut();
      } else if (title === 'Tiga kata tadi') {
        for (let i = 0; i < 3; i++) await page.getByLabel(`Kata ke-${i + 1}`).fill(words[i]);
        await page.getByRole('button', { name: 'Lihat hasil' }).click();
        break;
      } else {
        throw new Error(`Unexpected screen: ${title}`);
      }
    }

    await page.locator('.scale').waitFor();
    if (run === 0) await snap('05-result');
    assert.match(await h2(), /^Tingkat 0:/, `run ${run}: perfect answers should give level 0`);
    assert.equal(await page.locator('.scale [aria-current="step"] .scale-num').textContent(), '0');
    assert.match(await page.locator('.scores').textContent(), /0 dari 24/);
    assert.equal(await page.locator('tbody tr').count(), 4, 'orientation, memory and two optional tasks');

    await page.getByRole('button', { name: 'Mulai ulang dengan soal baru' }).click();
    await page.getByRole('button', { name: 'Mulai kuis' }).waitFor();
  }

  // About page renders with bibliography.
  await page.goto(`${base}about.html`);
  const refs = await page.locator('.refs li').count();
  assert.equal(refs, 15);
  await snap('06-about');

  assert.deepEqual(errors, [], `console errors: ${errors.join(' | ')}`);
  console.log(`E2E smoke passed: ${RUNS} sessions, screens seen [${[...seenScreens].sort()}], ${seenQuestions.size} distinct questions, ${refs} references.`);
} finally {
  await browser.close();
  server.close();
}
