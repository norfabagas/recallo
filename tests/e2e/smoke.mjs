// End-to-end smoke test: serves public/ with the production CSP and completes the quiz
// several times (tasks are random) answering correctly, expecting level 0 each time.
// Requires Playwright with Chromium available (not a project dependency; see TESTING.md).
// Usage: node tests/e2e/smoke.mjs [--lang id|en] [--runs N] [--screenshots <dir>]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const LANGS = arg('--lang', 'id,en').split(',');
const RUNS = Number(arg('--runs', 8));
const shots = arg('--screenshots', null);

const root = resolve(fileURLToPath(new URL('../../public', import.meta.url)));
const toml = await readFile(new URL('../../netlify.toml', import.meta.url), 'utf8');
const csp = /Content-Security-Policy = "([^"]+)"/.exec(toml)[1].replace('; upgrade-insecure-requests', '');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^\/+/, '') || 'index.html';
  const file = join(root, path.endsWith('/') ? `${path}index.html` : path);
  if (!file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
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

// Read aloud with a scripted voice: the test fires the speech events a real engine would.
async function testReadAloud(lang, T) {
  const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
  page.on('pageerror', (e) => errors.push(`${lang} read aloud: ${e.message}`));
  await page.addInitScript(() => {
    window.queue = [];
    window.localVoice = true;
    window.SpeechSynthesisUtterance = class extends EventTarget { constructor(text) { super(); this.text = text; } };
    speechSynthesis.getVoices = () => [{ lang: document.documentElement.lang, localService: window.localVoice }];
    speechSynthesis.speak = (u) => window.queue.push(u);
    speechSynthesis.cancel = () => { window.queue = []; };
    window.fire = (type, props) => window.queue[0].dispatchEvent(Object.assign(new Event(type), props));
    window.spoken = () => [...(CSS.highlights.get('spoken') ?? [])].map(String).join('');
  });
  await page.goto(`${base}${lang}/`);
  const read = page.getByRole('button', { name: T.readAloud, exact: true });
  const stop = page.getByRole('button', { name: T.readStop, exact: true });
  const spoken = () => page.evaluate(() => window.spoken());

  await read.click();
  const words = T.introTitle.split(' ');
  await page.evaluate(() => window.fire('start'));
  for (const [i, word] of words.entries()) {
    const charIndex = words.slice(0, i).join(' ').length + (i ? 1 : 0);
    await page.evaluate((e) => window.fire('boundary', e), { name: 'word', charIndex, charLength: i % 2 ? undefined : word.length });
    assert.equal(await spoken(), word, 'the word being read is highlighted');
  }
  if (shots) await page.screenshot({ path: `${shots}/${lang}-07-read-word.png` });

  // A voice that reports no words: the sentence is highlighted, also across an inline link.
  await page.evaluate(() => { window.fire('end'); window.queue.shift(); while (!window.queue[0].text.includes(document.querySelector('.lead a').textContent)) window.queue.shift(); window.fire('start'); });
  await page.waitForTimeout(400);
  assert.equal(await spoken(), await page.evaluate(() => window.queue[0].text));
  await stop.click();
  assert.equal(await spoken(), '');

  // An online voice needs consent before any text is handed over.
  await page.evaluate(() => { window.localVoice = false; });
  page.once('dialog', (d) => { assert.equal(d.message(), T.readOnlineConfirm); d.dismiss(); });
  await read.click();
  assert.equal(await page.evaluate(() => window.queue.length), 0);
  page.once('dialog', (d) => d.accept());
  await read.click();
  assert.ok(await page.evaluate(() => window.queue.length) > 0);
  await page.evaluate(() => window.fire('error'));
  assert.equal(await page.getByRole('status').textContent(), T.readFailed);
  assert.equal(await read.count(), 1);
  await page.close();
}
const summary = [];
try {
  for (const lang of LANGS) {
    const L = LOCALES[lang];
    const T = L.ui;
    const seenScreens = new Set();
    const seenQuestions = new Set();
    let clockShot = false;
    const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${lang}: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`${lang}: ${e.message}`));
    let acceptDialogs = true;
    page.on('dialog', (d) => (acceptDialogs ? d.accept() : d.dismiss()));
    const snap = async (name) => { if (shots) await page.screenshot({ path: `${shots}/${lang}-${name}.png`, fullPage: true }); };
    const heading = async () => (await page.locator('h1').textContent()).trim();
    // Pointer clicks right after a screen change are ignored on purpose (double-tap guard).
    const settle = () => page.waitForTimeout(430);
    const tap = async (name) => { await page.getByRole('button', { name, exact: true }).click(); await settle(); };
    const next = () => tap(T.next);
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
    await settle();
    await page.getByRole('button', { name: T.start }).click();
    await page.locator('#mode-error').waitFor();
    assert.equal((await page.locator('#mode-error').textContent()).trim(), T.errMode);
    assert.equal((await page.locator('#consent-error').textContent()).trim(), T.errConsent);

    // Larger text toggles and reports its state; read aloud explains itself when there is no voice.
    const larger = page.getByRole('button', { name: T.textLarger });
    await larger.click();
    assert.equal(await larger.getAttribute('aria-pressed'), 'true');
    await larger.click();
    const spaced = page.getByRole('button', { name: T.textSpaced });
    const spacing = () => page.locator('.lead').evaluate((el) => parseFloat(getComputedStyle(el).letterSpacing) || 0);
    await spaced.click();
    assert.equal(await spaced.getAttribute('aria-pressed'), 'true');
    assert.ok(await spacing() > 1, 'dyslexia mode widens letter spacing');
    if (shots) await snap('08-dyslexia');
    await spaced.click();
    assert.equal(await spacing(), 0);
    const status = page.getByRole('status');
    const readAloud = page.getByRole('button', { name: T.readAloud });
    await page.evaluate(() => { speechSynthesis.getVoices = () => []; });
    await readAloud.click();
    assert.equal(await status.textContent(), T.readNoVoice);

    for (let run = 0; run < RUNS; run++) {
      const mode = run % 2 === 0 ? 'self' : 'other';
      await page.getByLabel(mode === 'self' ? T.modeSelf : T.modeOther, { exact: true }).check();
      await page.getByLabel(T.consent).check();
      await tap(T.start);

      // Part 1: 6 questions; exercise Back once.
      for (let i = 0; i < 6; i++) {
        const q = (await page.locator('#question').textContent()).trim();
        seenQuestions.add(q);
        assert.doesNotMatch(q, /[{}]/, `unfilled token: ${q}`);
        if (run === 0 && i === 0) await snap('02-question');
        assert.equal(await page.locator('.petal.is-done').count(), i, 'one petal per answered question');
        const no = page.getByRole('button', { name: T.answerNo, exact: true });
        if (run === 0 && i === 0) {
          await no.dblclick(); // a double tap answers one question only
          assert.equal(await page.locator('.progress-label').textContent(), T.part1(2, 6), 'double tap skipped a question');
          await settle();
          continue;
        }
        await no.click(); // tapping an answer advances
        await settle();
        if (run === 0 && i === 1) {
          await page.goBack(); // the device's Back button returns to the previous question
          await settle();
          assert.equal(await no.getAttribute('aria-pressed'), 'true', 'answer kept after going back');
          await no.click();
          await settle();
        }
      }

      assert.equal(await page.locator('.petal.is-done').count(), 6, 'flower complete after part 1');
      if (run === 0) await snap('02-part1-done');
      await tap(T.tasksReady);
      assert.equal(await page.locator('.petal.is-done').count(), 0, 'part 2 starts a new flower');
      await page.getByRole('button', { name: T.wordsDone }).click();
      assert.equal((await page.getByRole('alert').textContent()).trim(), T.errCards);
      const cards = page.locator('.word-card');
      for (let i = 0; i < 3; i++) await cards.nth(i).click();
      const words = await cards.allTextContents();
      assert.equal(words.length, 3);
      words.forEach((w) => assert.ok(L.words.includes(w), `${w} not in ${lang} word pool`));
      if (run === 0) await snap('03-words');
      await tap(T.wordsDone);

      // Device Back during the tasks asks first; staying keeps the current screen.
      if (run === 0) {
        acceptDialogs = false;
        await page.goBack();
        await page.waitForTimeout(100);
        acceptDialogs = true;
        assert.equal(await heading(), T.orientTitle, 'Back must not leave the tasks when declined');
        // Blank answers warn once before they can be skipped.
        await next();
        assert.equal((await page.getByRole('alert').textContent()).trim(), T.warnBlank);
        assert.equal(await page.getByRole('button', { name: T.skip }).count(), 1);
      }

      // Walk the random part until the result appears.
      for (let guard = 0; guard < 20; guard++) {
        const title = await heading();
        if (title === T.orientTitle) {
          seenScreens.add('orientation');
          const now = await page.evaluate(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth(), w: d.getDay() }; });
          await page.getByLabel(T.orientYear).fill(String(now.y));
          await page.getByRole('group', { name: T.orientMonth }).getByRole('button', { name: L.months[now.m], exact: true }).click();
          await page.getByRole('group', { name: T.orientWeekday }).getByRole('button', { name: L.weekdays[now.w], exact: true }).click();
          if (!seenScreens.has('orient-shot')) { await snap('04-date'); seenScreens.add('orient-shot'); }
          await next();
        } else if (title === T.timeTitle) {
          const h = await page.evaluate(() => new Date().getHours());
          const part = h < 5 ? 'night' : h < 12 ? 'morning' : h < 16 ? 'afternoon' : h < 19 ? 'evening' : 'night';
          await page.getByRole('group', { name: T.timeHour, exact: true }).getByRole('button', { name: String(h % 12 || 12), exact: true }).click();
          await page.getByRole('group', { name: T.timePart, exact: true }).getByRole('button', { name: L.dayParts[part], exact: true }).click();
          if (!seenScreens.has('time-shot')) { await snap('04-time'); seenScreens.add('time-shot'); }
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
          await page.locator('.clock').scrollIntoViewIfNeeded();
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
          assert.equal(await page.locator('.petal.is-done').count(), 4, 'recall is the fifth petal');
          if (run === 0) await snap('04-recall');
          for (let i = 0; i < 3; i++) await page.getByLabel(T.recallLabel(i + 1), { exact: true }).fill(words[i]);
          await tap(T.showResult);
          break;
        } else {
          throw new Error(`${lang}: unexpected screen: ${title}`);
        }
      }

      await page.locator('.scale').waitFor();
      await page.locator('.scale-step').nth(2).click();
      assert.match(await page.locator('.peek').textContent(), new RegExp(L.levels[2].title));
      if (run === 0) {
        await snap('05-result');
        await page.evaluate((l) => { speechSynthesis.getVoices = () => [{ lang: l, localService: false }]; }, lang);
        await readAloud.click();
        assert.equal(await status.textContent(), T.readResultLocal, 'an online voice never gets the result');
      }
      assert.equal(await heading(), T.resultTitle(0, L.levels[0].title), `${lang} run ${run}: perfect answers should give level 0`);
      assert.equal(await page.locator('.scale [aria-current="step"] .scale-num').textContent(), '0');
      assert.match(await page.locator('.scores').textContent(), new RegExp(T.taskErrorsValue(0, 24).replace(/[()]/g, '\\$&')));
      assert.equal(await page.locator('tbody tr').count(), 4, 'orientation, memory and two optional tasks');

      await tap(T.restart);
      await page.getByRole('button', { name: T.start }).waitFor();
    }

    await testReadAloud(lang, T);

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
