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

const { LOCALES } = await import('../../public/js/i18n/index.js');

const browser = await chromium.launch();
const errors = [];
const summary = [];
try {
  for (const lang of ['id', 'en']) {
    const L = LOCALES[lang];
    const T = L.ui;
    const seenScreens = new Set();
    const seenQuestions = new Set();
    let clockShot = false;
    const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${lang}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${lang}: ${e.message}`));
    page.on('dialog', (d) => d.accept());
    const snap = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${lang}-${name}.png`, fullPage: true }); };
    const h2 = async () => (await page.locator('h2').textContent()).trim();
    const next = () => page.getByRole('button', { name: T.next, exact: true }).click();
    const clockTimeOf = (title) => { const m = /(\d{1,2}):(\d{2})/.exec(title); return m && title === T.clockTitle(m[0]) ? [Number(m[1]), Number(m[2])] : null; };
    const serialStartOf = (title) => Array.from({ length: 21 }, (_, i) => 80 + i).find((n) => title === T.serialTitle(n));

    // Language chooser and switcher.
    await page.goto(base);
    await page.getByRole('link', { name: lang === 'id' ? 'Bahasa Indonesia' : 'English' }).click();
    await page.waitForURL(`**/${lang}/`);
    assert.equal(await page.getAttribute('html', 'lang'), lang);
    await page.locator('.lang-switch').click();
    await page.waitForURL(`**/${lang === 'id' ? 'en' : 'id'}/`);
    await page.goto(`${base}${lang}/`);
    await snap('01-intro');

    // Validation: cannot start without choosing a mode and consenting.
    await page.getByRole('button', { name: T.start }).click();
    await page.getByRole('alert').waitFor();
    assert.equal((await page.getByRole('alert').textContent()).trim(), T.errMode);

    for (let run = 0; run < RUNS; run++) {
      const mode = run % 2 === 0 ? 'self' : 'other';
      await page.getByLabel(mode === 'self' ? T.modeSelf : T.modeOther, { exact: true }).check();
      await page.getByLabel(T.consent).check();
      await page.getByRole('button', { name: T.start }).click();

      // Part 1: 6 questions; exercise Back once.
      for (let i = 0; i < 6; i++) {
        const q = (await page.locator('legend.question').textContent()).trim();
        seenQuestions.add(q);
        assert.doesNotMatch(q, /[{}]/, `unfilled token: ${q}`);
        if (run === 0 && i === 0) await snap('02-question');
        const no = page.getByRole('button', { name: T.answerNo, exact: true });
        await no.click(); // tapping an answer advances
        if (run === 0 && i === 1) {
          await page.getByRole('button', { name: T.back }).click();
          assert.equal(await no.getAttribute('aria-pressed'), 'true', 'answer kept after going back');
          await no.click();
        }
      }

      await page.getByRole('button', { name: T.tasksReady }).click();
      await page.getByRole('button', { name: T.wordsDone }).click();
      assert.equal((await page.getByRole('alert').textContent()).trim(), T.errCards);
      const cards = page.locator('.word-card');
      for (let i = 0; i < 3; i++) await cards.nth(i).click();
      const words = await cards.allTextContents();
      assert.equal(words.length, 3);
      words.forEach((w) => assert.ok(L.words.includes(w), `${w} not in ${lang} word pool`));
      if (run === 0) await snap('03-words');
      await page.getByRole('button', { name: T.wordsDone }).click();

      // Walk the random part until the result appears.
      for (let guard = 0; guard < 20; guard++) {
        const title = await h2();
        if (title === T.orientTitle) {
          seenScreens.add('orientation');
          const now = await page.evaluate(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth(), w: d.getDay(), t: d.toTimeString().slice(0, 5) }; });
          await page.getByLabel(T.orientYear).fill(String(now.y));
          await page.getByRole('group', { name: T.orientMonth }).getByRole('button', { name: L.months[now.m], exact: true }).click();
          await page.getByRole('group', { name: T.orientWeekday }).getByRole('button', { name: L.weekdays[now.w], exact: true }).click();
          await page.getByLabel(T.orientTime).fill(now.t);
          await next();
        } else if (serialStartOf(title) !== undefined) {
          seenScreens.add('serial');
          const start = serialStartOf(title);
          for (let i = 0; i < 4; i++) {
            await page.getByLabel(T.serialLabel(i + 1), { exact: true }).focus();
            for (const d of String(start - 7 * (i + 1))) await page.locator('.keypad').getByRole('button', { name: d, exact: true }).click();
          }
          if (!seenScreens.has('serial-shot')) { await snap('04-serial'); seenScreens.add('serial-shot'); }
          await next();
        } else if ([...L.months, ...L.weekdays].some((n) => title === T.backwardTitle('months', n) || title === T.backwardTitle('days', n))) {
          const kind = L.months.some((n) => title === T.backwardTitle('months', n)) ? 'months' : 'days';
          seenScreens.add(kind);
          const names = kind === 'months' ? L.months : L.weekdays;
          const start = names.findIndex((n) => title === T.backwardTitle(kind, n));
          for (let i = 0; i < 4; i++) {
            const want = (start - 1 - i + names.length * 2) % names.length;
            await page.locator(`.tile[data-index="${want}"]`).click();
          }
          if (!seenScreens.has('seq-shot')) { await snap('04-sequence'); seenScreens.add('seq-shot'); }
          await next();
        } else if (clockTimeOf(title)) {
          seenScreens.add('clock');
          const [hour, minute] = clockTimeOf(title);
          // Short hand via the turn buttons (30° per press), long hand by tapping the face.
          for (let i = 0; i < hour % 12; i++) await page.locator('[data-turn="1"]').click();
          await page.getByRole('button', { name: T.minuteHand }).click();
          const box = await page.locator('.clock').boundingBox();
          const a = (minute * 6 * Math.PI) / 180;
          await page.mouse.click(box.x + box.width / 2 + Math.sin(a) * box.width * 0.35, box.y + box.height / 2 - Math.cos(a) * box.height * 0.35);
          if (!clockShot) { await snap('04-clock'); clockShot = true; }
          await next();
        } else if (title === T.shopTitle) {
          seenScreens.add('shop');
          const lead = (await page.locator('.lead').textContent()).replace(/\u00a0/g, ' ');
          const amounts = [...lead.matchAll(/(?:Rp|\$)\s?([\d.,]+\d)/g)].map((m) => Number(m[1].replace(/[.,]/g, '')));
          assert.equal(amounts.length, 2, lead);
          let change = amounts[1] - amounts[0];
          for (const v of L.money.pieces) {
            while (change >= v) { await page.locator(`.bank [data-value="${v}"]`).click(); change -= v; }
          }
          if (!seenScreens.has('shop-shot')) { await snap('04-shop'); seenScreens.add('shop-shot'); }
          await next();
        } else if (title === T.recallTitle) {
          for (let i = 0; i < 3; i++) await page.getByLabel(T.recallLabel(i + 1), { exact: true }).fill(words[i]);
          await page.getByRole('button', { name: T.showResult }).click();
          break;
        } else {
          throw new Error(`${lang}: unexpected screen: ${title}`);
        }
      }

      await page.locator('.scale').waitFor();
      await page.locator('.scale-step').nth(2).click();
      assert.match(await page.locator('.peek').textContent(), new RegExp(L.levels[2].title));
      if (run === 0) await snap('05-result');
      assert.equal(await h2(), T.resultTitle(0, L.levels[0].title), `${lang} run ${run}: perfect answers should give level 0`);
      assert.equal(await page.locator('.scale [aria-current="step"] .scale-num').textContent(), '0');
      assert.match(await page.locator('.scores').textContent(), new RegExp(T.taskErrorsValue(0, 24).replace(/[()]/g, '\\$&')));
      assert.equal(await page.locator('tbody tr').count(), 4, 'orientation, memory and two optional tasks');

      await page.getByRole('button', { name: T.restart }).click();
      await page.getByRole('button', { name: T.start }).waitFor();
    }

    // About page renders with bibliography and the method anchor.
    await page.goto(`${base}${lang}/about.html`);
    assert.equal(await page.locator('.refs li').count(), 15);
    assert.equal(await page.locator('#method').count(), 1);
    await snap('06-about');
    await page.close();
    summary.push(`${lang}: ${RUNS} sessions, screens [${[...seenScreens].filter((x) => !x.endsWith('shot')).sort()}], ${seenQuestions.size} distinct questions`);
  }

  assert.deepEqual(errors, [], `console errors: ${errors.join(' | ')}`);
  console.log(`E2E smoke passed.\n${summary.join('\n')}`);
} finally {
  await browser.close();
  server.close();
}
