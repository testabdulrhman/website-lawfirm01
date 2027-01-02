// Isolated browser regression. Build the site first (serves exact prerendered routes):
// PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium node scripts/test-booking-confirmation.mjs
// Every booking API operation is mocked; all other external requests are blocked.
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Serve the actual prerendered HTML, as Netlify does. Vite's SPA fallback
// can serve the home page instead of an extensionless route, causing artificial hydration errors.
const root = fileURLToPath(new URL('../dist/public/', import.meta.url));
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    let file = resolve(root, '.' + path);
    if (file !== resolve(root) && !file.startsWith(resolve(root) + sep)) throw new Error('outside root');
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
    const bytes = await readFile(file);
    res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    res.end(bytes);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((resolveReady, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolveReady));
const origin = new URL('http://127.0.0.1:' + server.address().port);
const receipt = 'TEST-001';
const key = 'redwan_booking_result';
const service = { key: 'synthetic', name: 'خدمة تجريبية', methods: ['remote'], duration: 30 };
const date = new Date();
const day = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-15`;
const response = { ok: true, reference_no: receipt, date: day, time: '10:00', duration_minutes: 30 };

let browser;
try {
  browser = await puppeteer.launch({
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-background-networking'],
  });
} catch (error) {
  await new Promise(resolveClosed => server.close(resolveClosed));
  throw error;
}

async function scenario(name, options = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width: options.mobile ? 390 : 1440, height: 900 });
  let posts = 0;
  let bookBody;
  const events = [];
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.exposeFunction('recordTestAnalytics', args => { events.push(args); });
  await page.setRequestInterception(true);
  page.on('request', async req => {
    try {
      const url = new URL(req.url());
      if (url.origin === origin.origin) return await req.continue();
      if (url.origin !== 'https://office.redwan.sa' || url.pathname !== '/intake/booking') return await req.abort();
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type',
        'content-type': 'application/json',
      };
      if (req.method() === 'OPTIONS') return await req.respond({ status: 204, headers });
      const input = JSON.parse(req.postData() || '{}');
      let status = 200, content;
      if (input.action === 'config') content = { ok: true, services: [service] };
      else if (input.action === 'slots') content = input.date ? { ok: true, slots: ['10:00'] } : { ok: true, days: [{ date: day, count: 1 }] };
      else if (input.action === 'book') {
        posts++;
        bookBody = input;
        if (options.network) return await req.abort();
        status = options.status || 200;
        content = options.body ?? response;
        if (options.invalidJson) return await req.respond({ status, headers, body: 'not-json' });
      } else throw new Error('Unexpected action: ' + input.action);
      await req.respond({ status, headers, body: JSON.stringify(content) });
    } catch (error) {
      errors.push(error.message); if (!req.isInterceptResolutionHandled()) await req.abort();
    }
  });

  if (options.corrupt || options.oldReceipt) {
    await page.evaluateOnNewDocument((key, value) => sessionStorage.setItem(key, value), key,
      options.corrupt ? '{' : JSON.stringify({ ...response, ...{ service_name: service.name, method: 'remote', duration: 30 } }));
  }
  try {
    await page.goto(origin.origin + (options.direct ? '/appointments/success' : '/appointments'), { waitUntil: 'domcontentloaded' });
    const visible = async text => page.waitForFunction(text => document.body.innerText.includes(text), {}, text);
    if (options.direct) {
      await visible(options.oldReceipt ? receipt : 'لا يوجد ملخص حجز لعرضه');
      assert.equal(posts, 0);
      assert.equal(await page.evaluate(() => document.body.innerText.includes('تم تأكيد موعدك')), !!options.oldReceipt);
      console.log('PASS', name);
      return;
    }
    const choose = async text => {
      await page.waitForFunction(text => [...document.querySelectorAll('button')].some(b => !b.disabled && b.innerText.includes(text)), {}, text);
      await page.evaluate(text => [...document.querySelectorAll('button')].find(b => !b.disabled && b.innerText.includes(text)).click(), text);
    };
    await visible(service.name);
    await page.evaluate(({ key, options }) => {
      const old = Storage.prototype.setItem;
      if (options.storage) Storage.prototype.setItem = function(k, v) {
        if (k === key) throw new DOMException('storage blocked', 'QuotaExceededError');
        return old.call(this, k, v);
      };
      if (options.readback) {
        const oldGet = Storage.prototype.getItem;
        Storage.prototype.getItem = function(k) { return k === key ? null : oldGet.call(this, k); };
      }
      if (options.blockNavigation) {
        const oldTimeout = window.setTimeout;
        window.setTimeout = function(handler, delay, ...args) {
          if (delay === 500) return 0;
          return oldTimeout.call(this, handler, delay, ...args);
        };
      }
      window.__REDWAN_ANALYTICS_DISABLED__ = false;
      window.gtag = (...args) => {
        window.recordTestAnalytics(args);
        if (options.tracker && ['booking_start','booking_slot_selected','booking_submit','booking_success','booking_error'].includes(args[1])) throw new Error('fake tracker');
      };
    }, { key, options });
    await choose(service.name);
    await page.waitForFunction(() => [...document.querySelectorAll('button[aria-label]')].some(b => !b.disabled && b.getAttribute('aria-label').includes('—')));
    await page.evaluate(() => [...document.querySelectorAll('button[aria-label]')].find(b => !b.disabled && b.getAttribute('aria-label').includes('—')).click());
    await choose('10:00 ص');
    await page.type('#bk_name', 'Synthetic Test');
    await page.type('#bk_phone', '0500000000');
    await page.type('#bk_email', 'synthetic@example.invalid');
    await page.type('#bk_notes', 'synthetic non-client fixture');
    await page.click('input[type=checkbox]');
    await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.innerText === 'تأكيد الحجز' && !b.disabled));
    await page.evaluate(() => {
      const b = [...document.querySelectorAll('button')].find(b => b.innerText === 'تأكيد الحجز');
      b.click(); b.click();
    });
    if (options.expected === 'unknown') await visible('تعذّر التحقق من تأكيد الحجز');
    else if (options.expected === 'slot') await visible('غير متاح');
    else if (options.expected === 'rejected') await visible('رفض تجريبي');
    else {
      await visible(receipt);
      if (!options.storage && !options.readback && !options.blockNavigation) {
        await page.waitForFunction(() => location.pathname === '/appointments/success');
        await visible(receipt);
      } else {
        assert.equal(new URL(page.url()).pathname, '/appointments');
        assert.equal(await page.evaluate(() => document.body.innerText.includes('تم تأكيد موعدك')), true);
      }
    }
    assert.equal(posts, 1, 'Exactly one mocked POST despite duplicate clicks');
    assert(bookBody.idempotency_key, 'Booking key preserved');
    assert(!page.url().includes(receipt) && !page.url().includes('synthetic@') && !page.url().includes('0500000000'));
    const allText = await page.evaluate(() => document.body.innerText);
    assert(!allText.includes('لم يُحفَظ الحجز'));
    if (!['slot', 'rejected'].includes(options.expected)) {
      assert.equal(await page.evaluate(() => [...document.querySelectorAll('button')].some(b => b.innerText === 'تأكيد الحجز')), false);
    }
    if (options.expected === 'slot') {
      assert(await page.evaluate(() => [...document.querySelectorAll('button')].some(b => b.innerText.includes('11:00 ص') && !b.disabled)));
    }
    if (options.expected === 'rejected') assert(await page.evaluate(() => [...document.querySelectorAll('button')].some(b => b.innerText === 'تأكيد الحجز' && !b.disabled)));
    const bookingEvents = events.filter(e => ['booking_start','booking_submit','booking_success','booking_error','booking_slot_selected'].includes(e[1]));
    const eventJson = JSON.stringify(bookingEvents);
    assert(!eventJson.includes(receipt) && !eventJson.includes('synthetic@example.invalid') && !eventJson.includes('0500000000') && !eventJson.includes('Synthetic Test') && !eventJson.includes('synthetic non-client fixture'));
    if (!options.expected) {
      assert.equal(events.filter(e => e[1] === 'booking_success').length, 1);
      assert.equal(events.filter(e => e[1] === 'booking_error').length, 0);
    } else {
      assert.equal(events.filter(e => e[1] === 'booking_success').length, 0);
      assert.equal(events.filter(e => e[1] === 'booking_error').length, 1);
    }
    assert.deepEqual(errors, [], 'No uncaught browser exceptions');
    console.log('PASS', name);
  } finally {
    await context.close();
  }
}

try {
  await scenario('normal redirect');
  await scenario('blocked receipt storage (mobile)', { storage: true, mobile: true });
  await scenario('storage write without readable receipt', { readback: true });
  await scenario('throwing analytics before and after success', { tracker: true });
  await scenario('navigation does not occur', { blockNavigation: true });
  await scenario('network abort after POST', { network: true, expected: 'unknown', tracker: true });
  await scenario('invalid JSON', { invalidJson: true, expected: 'unknown' });
  await scenario('success without reference', { body: { ok: true }, expected: 'unknown' });
  await scenario('server failure after possible commit', { status: 503, body: { error: 'غير معروف' }, expected: 'unknown' });
  await scenario('slot taken', { status: 409, body: { error: 'غير متاح', slots: ['11:00'] }, expected: 'slot' });
  await scenario('explicit rate-limit rejection', { status: 429, body: { error: 'رفض تجريبي' }, expected: 'rejected' });
  await scenario('direct result without receipt', { direct: true });
  await scenario('direct result with corrupt receipt', { direct: true, corrupt: true });
  await scenario('direct result with valid receipt', { direct: true, oldReceipt: true });
} finally {
  await browser.close();
  await new Promise(resolveClosed => server.close(resolveClosed));
}
