// SPDX-License-Identifier: MIT
// Copyright (c) 2026 EuropeSIP Communications, S.L.
// End-to-end tests in headless Chromium (Playwright). Run: node --test test/
// PLAYWRIGHT can point to any Playwright install: PLAYWRIGHT=/path/to/node_modules/playwright/index.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : 'playwright');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

let server, base, browser, service, servicePort;
let serviceDown = false;
const consentLog = [];

// The real consent service (service/consent_service.py, STORE=memory), reached through the test server as /consent:
// same origin, like the Traefik route in front of a portal.
async function startService() {
  service = spawn(process.env.PYTHON || 'python3', [path.join(ROOT, 'service/consent_service.py')], {
    env: { ...process.env, STORE: 'memory', LISTEN_PORT: '0', COOKIE_SECURE: 'false', PURGE_INTERVAL_SECONDS: '3600' },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  servicePort = await new Promise((resolve, reject) => {
    let out = '';
    service.stdout.on('data', (c) => { out += c; const m = /listening on :(\d+)/.exec(out); if (m) resolve(Number(m[1])); });
    service.on('exit', (code) => reject(new Error('consent service exited ' + code)));
  });
}

before(async () => {
  await startService();
  server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    if (url.pathname === '/consent') {
      if (serviceDown) { res.statusCode = 503; return res.end(); }
      const p = http.request({ host: '127.0.0.1', port: servicePort, path: url.pathname, method: req.method,
        headers: { ...req.headers, 'x-forwarded-for': '203.0.113.50' } }, (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); });
      return req.pipe(p);
    }
    if (url.pathname === '/consent-log' && req.method === 'POST') {
      let body = ''; req.on('data', (c) => (body += c)); req.on('end', () => { consentLog.push(JSON.parse(body)); res.end('ok'); });
      return;
    }
    const file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; return res.end('not found'); }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); service?.kill(); });

// A fresh context per test; every request outside the local server is blocked and recorded,
// except the pinned CDN when a test needs a third-party CMP.
// Existing tests use Consent Mode basic (nothing from Google before consent); gcm: 'advanced' or null (product default)
async function open(query = '', { allowCdn = false, init, gcm = 'basic' } = {}) {
  if (gcm) query += (query ? '&' : '?') + 'gcm=' + gcm;
  const context = await browser.newContext();
  const external = [];
  await context.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith(base)) return route.continue();
    if (allowCdn && u.startsWith('https://cdn.jsdelivr.net/npm/')) return route.continue();
    external.push(u);
    return route.abort();
  });
  const page = await context.newPage();
  if (init) await page.addInitScript(init);
  await page.goto(`${base}/demo/index.html${query}`);
  await page.waitForFunction(() => window.__dxccReady === true || document.querySelector('.dxcc-root, #cc-main, #klaro'));
  return { context, page, external };
}
const consentCookie = async (context) => (await context.cookies()).find((c) => c.name === 'dxcc_consent');
const gcm = (page) => page.evaluate(() => (window.dataLayer || []).filter((e) => e && e[0] === 'consent').map((e) => [e[1], e[2]]));
const demo = (page) => page.evaluate(() => window.__dxccDemo || {});

test('before consent: banner visible, nothing non-essential loaded, Consent Mode denied by default', async () => {
  const { context, page, external } = await open();
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  assert.deepEqual(await demo(page), {});
  const g = await gcm(page);
  assert.equal(g[0][0], 'default');
  assert.equal(g[0][1].analytics_storage, 'denied');
  assert.equal(g[0][1].ad_storage, 'denied');
  assert.equal(g[0][1].ad_user_data, 'denied');
  assert.equal(g[0][1].ad_personalization, 'denied');
  assert.equal(await consentCookie(context), undefined);
  assert.equal((await context.cookies()).length, 0, 'no cookies at all before a decision');
  // no cookie wall: the page behind is not covered and can be used
  assert.equal(await page.locator('.dxcc-backdrop').isHidden(), true);
  assert.equal(await page.getAttribute('.dxcc-banner', 'aria-modal'), 'false');
  // the video and the iframe show placeholders instead of loading
  assert.equal(await page.locator('#video iframe').count(), 0);
  assert.equal(await page.locator('#video .dxcc-placeholder').count(), 1);
  assert.equal(await page.getAttribute('#map', 'src'), null);
  assert.deepEqual(external, []);
  await context.close();
});

test('accept and reject are equally prominent in the first layer', async () => {
  const { context, page } = await open();
  const style = (sel) => page.$eval(sel, (b) => {
    const s = getComputedStyle(b), r = b.getBoundingClientRect();
    return { bg: s.backgroundColor, color: s.color, font: s.fontSize + s.fontWeight, h: Math.round(r.height), w: Math.round(r.width), cls: b.className };
  });
  const acc = await style('.dxcc-banner [data-dxcc-action=accept]');
  const rej = await style('.dxcc-banner [data-dxcc-action=reject]');
  assert.deepEqual(acc, rej);
  await context.close();
});

test('WCAG AA contrast of banner texts, links and buttons (>= 4.5:1)', async () => {
  const { context, page } = await open();
  await page.click('.dxcc-banner [data-dxcc-action=configure]');
  const ratios = await page.evaluate(() => {
    const rgb = (c) => c.match(/[\d.]+/g).slice(0, 3).map(Number);
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const bgOf = (n) => { while (n) { const b = getComputedStyle(n).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; n = n.parentElement; } return 'rgb(255,255,255)'; };
    const ratio = (n) => { const a = lum(rgb(getComputedStyle(n).color)), b = lum(rgb(bgOf(n))); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
    const sel = ['.dxcc-banner .dxcc-text', '.dxcc-banner .dxcc-link', '.dxcc-banner .dxcc-btn--primary', '.dxcc-banner .dxcc-btn--secondary',
      '.dxcc-modal .dxcc-cat-desc', '.dxcc-modal .dxcc-always', '.dxcc-modal .dxcc-link', '.dxcc-modal .dxcc-btn--secondary', '.dxcc-placeholder p'];
    return Object.fromEntries(sel.map((s) => [s, Math.round(ratio(document.querySelector(s)) * 10) / 10]));
  });
  for (const [s, r] of Object.entries(ratios)) assert.ok(r >= 4.5, `${s}: ${r}:1`);
  await context.close();
});

test('reject all: stored with revision, id and dates; nothing loads; no banner on the next visit', async () => {
  const { context, page } = await open();
  await page.click('.dxcc-banner [data-dxcc-action=reject]');
  const c = await consentCookie(context);
  const v = JSON.parse(decodeURIComponent(c.value));
  assert.equal(v.r, 3);
  assert.match(v.id, /^[0-9a-f-]{36}$/);
  assert.ok(Date.now() - v.t < 60_000);
  assert.deepEqual(v.c, { necessary: 1, preferences: 0, analytics: 0, marketing: 0 });
  assert.equal(c.sameSite, 'Lax');
  const days = (c.expires * 1000 - Date.now()) / 864e5;
  assert.ok(days > 399 && days <= 400, `cookie capped at 400 days by browsers, got ${days}`);
  assert.deepEqual(await demo(page), {});
  assert.equal((await gcm(page)).at(-1)[1].analytics_storage, 'denied');
  await page.reload();
  await page.waitForFunction(() => document.querySelector('.dxcc-fab') && !document.querySelector('.dxcc-fab').hidden);
  assert.equal(await page.locator('.dxcc-banner').isHidden(), true);
  assert.deepEqual(await demo(page), {});
  await context.close();
});

test('accept all: scripts, GA4 integration and Consent Mode update; events fired', async () => {
  const { context, page, external } = await open();
  await page.evaluate(() => { window.__events = []; document.addEventListener('consent:changed', (e) => window.__events.push(e.detail)); });
  await page.click('.dxcc-banner [data-dxcc-action=accept]');
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.ga4 && window.__dxccDemo.analyticsScript && window.__dxccDemo.marketingInline);
  const last = (await gcm(page)).at(-1);
  assert.equal(last[0], 'update');
  assert.equal(last[1].analytics_storage, 'granted');
  assert.equal(last[1].ad_storage, 'granted');
  const ev = await page.evaluate(() => window.__events);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].first, true);
  assert.equal(ev[0].consent.categories.marketing, true);
  assert.ok(await page.evaluate(() => window.dataLayer.some((e) => e.event === 'dxcc_consent_update')));
  // the embed is now a youtube-nocookie iframe (the request itself is blocked by the test)
  assert.match(await page.getAttribute('#video iframe', 'src'), /^https:\/\/www\.youtube-nocookie\.com\/embed\/llELFYA2Mkw/);
  assert.equal(await page.getAttribute('#map', 'src'), 'fake/map.html');
  assert.ok(external.every((u) => !/googletagmanager|google-analytics/.test(u)), 'GA4 uses the local fake, never Google');
  await context.close();
});

test('second layer: keyboard, focus trap, Escape, granular choice', async () => {
  const { context, page } = await open();
  await page.click('.dxcc-banner [data-dxcc-action=configure]');
  await page.waitForSelector('.dxcc-backdrop:not([hidden])');
  assert.equal(await page.evaluate(() => document.activeElement.classList.contains('dxcc-modal')), true);
  // Tab many times: focus never leaves the dialog
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => !!document.activeElement.closest('.dxcc-modal')), true, `tab ${i} escaped the dialog`);
  }
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(() => !!document.activeElement.closest('.dxcc-modal')), true);
  // cookie table per category
  assert.equal(await page.locator('.dxcc-modal details').count(), 4);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.dxcc-backdrop').isHidden(), true);
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-dxcc-action')), 'configure', 'focus goes back to the opener');
  // analytics only
  await page.click('.dxcc-banner [data-dxcc-action=configure]');
  await page.check('input[data-dxcc-category=analytics]');
  await page.click('.dxcc-modal [data-dxcc-action=save]');
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.analyticsScript);
  const d = await demo(page);
  assert.equal(d.marketingInline, undefined);
  assert.equal(await page.locator('#video iframe').count(), 0);
  const last = (await gcm(page)).at(-1)[1];
  assert.equal(last.analytics_storage, 'granted');
  assert.equal(last.ad_storage, 'denied');
  await context.close();
});

test('withdrawal from the persistent button deletes the cookies of the category and reloads', async () => {
  const { context, page } = await open();
  await page.click('.dxcc-banner [data-dxcc-action=accept]');
  await page.waitForFunction(() => document.cookie.includes('_ga='));
  await page.click('.dxcc-fab');
  await page.uncheck('input[data-dxcc-category=analytics]');
  await Promise.all([page.waitForEvent('load'), page.click('.dxcc-modal [data-dxcc-action=save]')]);
  const names = (await context.cookies()).map((c) => c.name);
  assert.ok(!names.includes('_ga') && !names.includes('_ga_DEMO000000'), `analytics cookies deleted: ${names}`);
  await page.waitForSelector('.dxcc-fab:not([hidden])');
  assert.equal((await demo(page)).analyticsScript, undefined, 'after the reload the analytics script does not run');
  assert.equal((await demo(page)).marketingInline, true, 'marketing is still accepted');
  await context.close();
});

test('footer link and data-dxcc-open open the preferences', async () => {
  const { context, page } = await open();
  await page.click('footer a[href="#dxcc-preferences"]');
  await page.waitForSelector('.dxcc-backdrop:not([hidden])');
  await page.keyboard.press('Escape');
  await page.click('button[data-dxcc-open]');
  await page.waitForSelector('.dxcc-backdrop:not([hidden])');
  await context.close();
});

test('the banner comes back when the decision is older than maxAgeDays or the revision changes', async () => {
  const old = JSON.stringify({ s: 1, r: 3, id: 'x', t0: Date.now() - 800 * 864e5, t: Date.now() - 731 * 864e5, c: { necessary: 1, preferences: 1, analytics: 1, marketing: 1 } });
  const ctx1 = await browser.newContext();
  await ctx1.addCookies([{ name: 'dxcc_consent', value: encodeURIComponent(old), url: base }]);
  const p1 = await ctx1.newPage();
  await p1.goto(`${base}/demo/index.html?gcm=basic`);
  await p1.waitForSelector('.dxcc-banner:not([hidden])');
  assert.deepEqual(await demo(p1), {}, 'expired consent is not applied');
  await ctx1.close();

  const prevRev = JSON.stringify({ s: 1, r: 2, id: 'x', t0: Date.now(), t: Date.now(), c: { necessary: 1, preferences: 1, analytics: 1, marketing: 1 } });
  const ctx2 = await browser.newContext();
  await ctx2.addCookies([{ name: 'dxcc_consent', value: encodeURIComponent(prevRev), url: base }]);
  const p2 = await ctx2.newPage();
  await p2.goto(`${base}/demo/index.html?gcm=basic`);
  await p2.waitForSelector('.dxcc-banner:not([hidden])');
  await ctx2.close();

  const fresh = JSON.stringify({ s: 1, r: 3, id: 'x', t0: Date.now(), t: Date.now(), c: { necessary: 1, preferences: 0, analytics: 1, marketing: 0 } });
  const ctx3 = await browser.newContext();
  await ctx3.addCookies([{ name: 'dxcc_consent', value: encodeURIComponent(fresh), url: base }]);
  const p3 = await ctx3.newPage();
  await p3.goto(`${base}/demo/index.html?gcm=basic`);
  await p3.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.analyticsScript);
  assert.equal(await p3.locator('.dxcc-banner').isHidden(), true);
  // the stored decision is applied in the <head>: the first Consent Mode update comes right after the default
  const g = await gcm(p3);
  assert.equal(g[1][0], 'update');
  assert.equal(g[1][1].analytics_storage, 'granted');
  await ctx3.close();
});

test('Arabic: right-to-left and translated texts', async () => {
  const { context, page } = await open('?lang=ar');
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  assert.equal(await page.getAttribute('.dxcc-root', 'dir'), 'rtl');
  assert.equal(await page.getAttribute('.dxcc-root', 'lang'), 'ar');
  assert.equal(await page.textContent('.dxcc-banner [data-dxcc-action=accept]'), 'قبول الكل');
  const en = await open('?lang=en');
  assert.equal(await en.page.textContent('.dxcc-banner [data-dxcc-action=reject]'), 'Reject all');
  await en.context.close();
  await context.close();
});

test('click-to-load a single video without accepting the category', async () => {
  const { context, page } = await open();
  await page.click('#video .dxcc-placeholder .dxcc-btn--primary');
  assert.match(await page.getAttribute('#video iframe', 'src'), /youtube-nocookie\.com\/embed\/llELFYA2Mkw/);
  assert.equal(await page.evaluate(() => DXCookieConsent.getConsent()), null, 'loading one video is not a consent decision');
  assert.equal(await page.locator('.dxcc-banner').isVisible(), true);
  await context.close();
});

test('cookie policy page table comes from the same configuration', async () => {
  const { context, page } = await open();
  await page.waitForSelector('#policy-table table');
  assert.equal(await page.locator('#policy-table h3').count(), 4);
  const names = await page.$$eval('#policy-table tbody th', (n) => n.map((x) => x.textContent));
  assert.deepEqual(names, ['JSESSIONID', 'DxSessionAffinity', 'dxcc_consent', 'lang_pref', '_ga', '_ga_*', 'VISITOR_INFO1_LIVE']);
  await context.close();
});

test('consent record is sent to logEndpoint', async () => {
  consentLog.length = 0;
  const { context, page } = await open('', { init: () => { window.DXCookieConsentConfig = { logEndpoint: '/consent-log' }; } });
  await page.click('.dxcc-banner [data-dxcc-action=reject]');
  for (let i = 0; i < 40 && !consentLog.length; i++) await new Promise((r) => setTimeout(r, 50));
  assert.equal(consentLog.length, 1);
  assert.equal(consentLog[0].action, 'reject_all');
  assert.equal(consentLog[0].revision, 3);
  assert.equal(consentLog[0].categories.analytics, false);
  await context.close();
});

// Third-party CMPs from the pinned CDN version (needs Internet; skipped without it)
const online = await fetch('https://cdn.jsdelivr.net/npm/vanilla-cookieconsent@3.3.0/package.json').then((r) => r.ok, () => false);

test('adapter: CookieConsent v3 (orestbida) drives the same core', { skip: !online && 'no Internet' }, async () => {
  const { context, page } = await open('?cmp=orestbida', { allowCdn: true, init: () => { window.DXCookieConsentConfig = { adapter: { hideFromBots: false } }; } });
  await page.waitForSelector('#cc-main .cm', { timeout: 15000 });
  assert.equal(await page.locator('.dxcc-banner').count(), 0, 'the built-in banner is not drawn');
  assert.deepEqual(await demo(page), {});
  await page.click('#cc-main .cm [data-role=all]');
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.ga4 && window.__dxccDemo.analyticsScript);
  assert.equal((await gcm(page)).at(-1)[1].analytics_storage, 'granted');
  assert.equal((await page.evaluate(() => DXCookieConsent.getConsent())).source, 'orestbida');
  assert.ok((await context.cookies()).some((c) => c.name === 'cc_cookie'));
  // the persistent DX link opens the CMP preferences
  await page.click('footer a[href="#dxcc-preferences"]');
  await page.waitForSelector('#cc-main .pm', { state: 'visible' });
  await context.close();
});

test('adapter: Klaro! drives the same core', { skip: !online && 'no Internet' }, async () => {
  const { context, page } = await open('?cmp=klaro', { allowCdn: true });
  await page.waitForSelector('#klaro .cookie-notice', { timeout: 15000 });
  assert.deepEqual(await demo(page), {});
  await page.click('#klaro .cookie-notice .cm-btn-success');
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.analyticsScript && window.__dxccDemo.marketingInline);
  assert.equal((await page.evaluate(() => DXCookieConsent.getConsent())).source, 'klaro');
  assert.ok((await context.cookies()).some((c) => c.name === 'klaro'));
  await context.close();
});

// ---------------------------------------------------------------------------------------------------------------------
// Consent service (consentEndpoint): server-issued cookie (Safari ITP) and proof of consent
// ---------------------------------------------------------------------------------------------------------------------
const withEndpoint = (extra = {}) => ({ gcm: 'basic', init: new Function(`window.DXCookieConsentConfig = ${JSON.stringify({ consentEndpoint: '/consent', ...extra })};`) });

test('consent service: the decision is posted to consentEndpoint and the cookie is re-issued by the server', async () => {
  const { context, page } = await open('', withEndpoint());
  const posted = page.waitForRequest((r) => r.url().endsWith('/consent') && r.method() === 'POST');
  const answered = page.waitForResponse((r) => r.url().endsWith('/consent'));
  await page.click('.dxcc-banner [data-dxcc-action=accept]');
  const body = JSON.parse((await posted).postData());
  assert.equal(body.action, 'accept_all');
  assert.equal(body.categories.analytics, true);
  assert.equal(body.url, undefined, 'no URL or full user agent sent to the service');
  const res = await answered;
  assert.equal(res.status(), 200);
  const setCookie = (await res.allHeaders())['set-cookie'];
  assert.match(setCookie, /^dxcc_consent=/);
  assert.match(setCookie, /SameSite=Lax/);
  assert.doesNotMatch(setCookie, /HttpOnly/i);
  await page.waitForFunction(() => /%22k%22|"k"/.test(document.cookie));
  const c = await consentCookie(context);
  assert.ok(c.expires * 1000 - Date.now() > 399 * 864e5, 'server cookie lasts 400 days');
  const v = JSON.parse(decodeURIComponent(c.value));
  assert.equal(v.id, body.consentId);
  assert.equal(v.c.analytics, 1);
  assert.ok(v.k > 0, 'issue time from the server');
  // the script reads the server cookie on the next page: no banner, decision applied, no new write from JavaScript
  await page.reload();
  await page.waitForFunction(() => window.__dxccReady === true || document.querySelector('.dxcc-root'));
  assert.equal(await page.locator('.dxcc-banner').isHidden(), true);
  assert.equal(await page.evaluate(() => DXCookieConsent.hasConsent('analytics')), true);
  await context.close();
});

test('consent service: a stale server cookie is refreshed through the service, not rewritten by JavaScript', async () => {
  const { context, page } = await open('', withEndpoint({ consentRefreshDays: 0 }));
  await page.click('.dxcc-banner [data-dxcc-action=reject]');
  await page.waitForFunction(() => /%22k%22|"k"/.test(document.cookie));
  const refresh = page.waitForRequest((r) => r.url().endsWith('/consent') && JSON.parse(r.postData()).action === 'refresh');
  await page.reload();
  await refresh;
  await context.close();
});

test('consent service down: the module keeps working with the cookie written by the script', async () => {
  serviceDown = true;
  try {
    const { context, page } = await open('', withEndpoint());
    await page.click('.dxcc-banner [data-dxcc-action=reject]');
    const c = await consentCookie(context);
    assert.ok(c, 'decision stored in the browser');
    assert.equal(JSON.parse(decodeURIComponent(c.value)).c.analytics, 0);
    await page.reload();
    await page.waitForFunction(() => document.querySelector('.dxcc-root'));
    assert.equal(await page.locator('.dxcc-banner').isHidden(), true);
    await context.close();
  } finally { serviceDown = false; }
});

test('a new decision removes cookies of refused categories left by an earlier banner', async () => {
  const { context, page } = await open();
  await context.addCookies([{ name: '_ga', value: 'GA1.1.1.1', url: base }, { name: '_ga_TEST123', value: 'x', url: base }]);
  await page.click('.dxcc-banner [data-dxcc-action=reject]');
  const names = (await context.cookies()).map((c) => c.name);
  assert.ok(!names.includes('_ga') && !names.includes('_ga_TEST123'), names.join(','));
  await context.close();
});

// ---------------------------------------------------------------------------------------------------------------------
// Google Consent Mode v2: advanced (default) and basic
// ---------------------------------------------------------------------------------------------------------------------
test('Consent Mode advanced is the default: Google tags load before consent, denied, without cookies', async () => {
  const { context, page } = await open('', { gcm: null });
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  assert.equal(await page.evaluate(() => DXCookieConsent.getConfig().googleConsentMode.mode), 'advanced');
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.ga4);
  const d = await demo(page);
  assert.equal(d.analyticsScript, undefined, 'declarative analytics scripts still wait for consent');
  const g = await gcm(page);
  assert.equal(g[0][0], 'default');
  for (const k of ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization']) assert.equal(g[0][1][k], 'denied');
  assert.equal(g[0][1].wait_for_update, 500);
  assert.equal(g[0][1].region, undefined, 'region-agnostic');
  // the default is queued before the tag is configured
  const order = await page.evaluate(() => (window.dataLayer || []).map((e) => (e && e[0]) || (e && e.event)));
  assert.ok(order.indexOf('consent') < order.indexOf('config'), order.join(','));
  assert.equal((await context.cookies()).length, 0, 'no cookies before a decision');
  // accept -> update granted; reject keeps denied
  await page.click('.dxcc-banner [data-dxcc-action=accept]');
  assert.equal((await gcm(page)).at(-1)[1].analytics_storage, 'granted');
  await context.close();
  const r = await open('', { gcm: 'advanced' });
  await r.page.click('.dxcc-banner [data-dxcc-action=reject]');
  assert.equal((await gcm(r.page)).at(-1)[0], 'update');
  assert.equal((await gcm(r.page)).at(-1)[1].analytics_storage, 'denied');
  assert.deepEqual((await r.context.cookies()).map((c) => c.name), ['dxcc_consent']);
  await r.context.close();
});

test('Consent Mode advanced: withdrawal deletes _ga cookies and the next page is denied again', async () => {
  const { context, page } = await open('', { gcm: 'advanced' });
  await page.click('.dxcc-banner [data-dxcc-action=accept]');
  await context.addCookies([{ name: '_ga', value: 'GA1.1.1.1', url: base }, { name: '_ga_TEST123', value: 'x', url: base }]);
  await page.click('.dxcc-fab');
  await page.uncheck('input[data-dxcc-category=analytics]', { force: true });
  const nav = page.waitForNavigation();
  await page.click('.dxcc-modal [data-dxcc-action=save]');
  await nav;
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.ga4);
  const names = (await context.cookies()).map((c) => c.name);
  assert.ok(!names.some((n) => n.startsWith('_ga')), names.join(','));
  const g = await gcm(page);
  assert.equal(g.at(-1)[1].analytics_storage, 'denied');
  await context.close();
});

test('Matomo: without cookieless it loads only after consent', async () => {
  const { context, page } = await open('?matomo=1');
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  assert.equal((await demo(page)).matomo, undefined, 'not loaded before the decision');
  assert.equal(await page.evaluate(() => DXCookieConsent.isCookieless('matomo')), false);
  await page.click('.dxcc-banner [data-dxcc-action=accept]');
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.matomo);
  assert.ok(!(await demo(page)).matomoCalls.includes('requireCookieConsent'));
  await context.close();
});

test('Matomo cookieless mode: loads before consent without cookies, cookies only after accept, forgotten on withdrawal', async () => {
  const { context, page } = await open('?matomo=cookieless');
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.matomo);
  assert.equal(await page.evaluate(() => DXCookieConsent.isCookieless('matomo')), true);
  let calls = (await demo(page)).matomoCalls;
  assert.ok(calls.indexOf('requireCookieConsent') !== -1 && calls.indexOf('requireCookieConsent') < calls.indexOf('trackPageView'), calls.join(','));
  assert.ok(!(await context.cookies()).some((c) => c.name.startsWith('_pk_')), 'no Matomo cookie before consent');
  await page.click('.dxcc-banner [data-dxcc-action=accept]');
  assert.equal((await demo(page)).matomoCalls.at(-1), 'setCookieConsentGiven');
  assert.ok((await context.cookies()).some((c) => c.name.startsWith('_pk_')), 'cookies after accept');
  // withdrawal (no reload) -> forgetCookieConsentGiven
  await page.evaluate(() => { DXCookieConsent.getConfig(); });
  await page.click('.dxcc-fab');
  await page.uncheck('input[data-dxcc-category=analytics]', { force: true });
  const nav = page.waitForNavigation().catch(() => null);
  await page.click('.dxcc-modal [data-dxcc-action=save]');
  await nav;
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.matomo);
  calls = (await demo(page)).matomoCalls;
  assert.ok(calls.includes('requireCookieConsent') && !calls.includes('setCookieConsentGiven'), 'next page: cookieless again ' + calls.join(','));
  assert.ok(!(await context.cookies()).some((c) => c.name.startsWith('_pk_')), 'Matomo cookies gone');
  await context.close();
  // reject from the banner: forgetCookieConsentGiven, still cookieless
  const r = await open('?matomo=cookieless');
  await r.page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.matomo);
  await r.page.click('.dxcc-banner [data-dxcc-action=reject]');
  assert.equal((await demo(r.page)).matomoCalls.at(-1), 'forgetCookieConsentGiven');
  assert.ok(!(await r.context.cookies()).some((c) => c.name.startsWith('_pk_')));
  await r.context.close();
});

test('Consent Mode basic: no Google tag before consent', async () => {
  const { context, page, external } = await open('', { gcm: 'basic' });
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  await page.waitForTimeout(300);
  assert.equal((await demo(page)).ga4, undefined);
  assert.deepEqual(external, []);
  await context.close();
});

// ---------------------------------------------------------------------------------------------------------------------
// Jurisdiction profiles (0.4.0)
// ---------------------------------------------------------------------------------------------------------------------
const jur = (page) => page.evaluate(() => DXCookieConsent.getJurisdiction());

for (const prof of ['eu-gdpr', 'uk', 'ksa-pdpl', 'uae', 'brazil-lgpd']) {
  test(`profile ${prof}: opt-in, nothing loads before consent, reject button present`, async () => {
    const { context, page, external } = await open(`?profile=${prof}`);
    await page.waitForSelector('.dxcc-banner:not([hidden])');
    assert.equal((await jur(page)).profile, prof);
    assert.equal((await jur(page)).model, 'opt-in');
    await page.waitForTimeout(200);
    assert.deepEqual(await demo(page), {});
    assert.deepEqual(external, []);
    assert.equal(await page.locator('.dxcc-banner [data-dxcc-action=reject]').count(), 1);
    assert.equal(await page.locator('.dxcc-banner [data-dxcc-action=do-not-sell]').count(), 0);
    const transfer = await page.locator('.dxcc-banner .dxcc-transfer').count();
    assert.equal(transfer, ['ksa-pdpl', 'uae'].includes(prof) ? 1 : 0, 'international transfer notice');
    await context.close();
  });
}

test('profile ksa-pdpl in Arabic and English: transfer notice translated, language independent of profile', async () => {
  for (const lang of ['ar', 'en']) {
    const { context, page } = await open(`?profile=ksa-pdpl&lang=${lang}`);
    await page.waitForSelector('.dxcc-banner:not([hidden])');
    const tx = await page.textContent('.dxcc-banner .dxcc-transfer');
    assert.match(tx, lang === 'ar' ? /خارج بلدك/ : /outside your country/);
    await context.close();
  }
  const { context, page } = await open('?profile=eu-gdpr&lang=ar');
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  assert.equal((await jur(page)).profile, 'eu-gdpr', 'Arabic text does not mean KSA');
  assert.equal(await page.locator('.dxcc-banner .dxcc-transfer').count(), 0);
  await context.close();
});

test('profile brazil-lgpd: Portuguese texts', async () => {
  const { context, page } = await open('?profile=brazil-lgpd&lang=pt');
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  assert.equal(await page.textContent('.dxcc-banner [data-dxcc-action=reject]'), 'Recusar todos');
  assert.equal(await page.textContent('.dxcc-banner [data-dxcc-action=accept]'), 'Aceitar todos');
  await context.close();
});

test('profile us-opt-out: analytics on by default, Do Not Sell stops it and deletes its cookies', async () => {
  const { context, page } = await open('?profile=us-opt-out&lang=en');
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  await page.waitForFunction(() => window.__dxccDemo && window.__dxccDemo.ga4 && window.__dxccDemo.analyticsScript);
  assert.equal(await page.textContent('.dxcc-banner [data-dxcc-action=do-not-sell]'), 'Do Not Sell or Share My Personal Information');
  assert.equal(await page.textContent('.dxcc-fab span'), 'Your Privacy Choices');
  assert.equal((await gcm(page))[0][1].analytics_storage, 'granted', 'Consent Mode default granted in opt-out');
  assert.equal((await page.evaluate(() => DXCookieConsent.getConsent())).implicit, true);
  assert.equal(await consentCookie(context), undefined, 'the default is not a decision: nothing stored');
  await context.addCookies([{ name: '_ga', value: 'GA1.1.1.1', url: base }]);
  const nav = page.waitForNavigation();
  await page.click('.dxcc-banner [data-dxcc-action=do-not-sell]');
  await nav;
  await page.waitForSelector('.dxcc-root', { state: 'attached' });
  await page.waitForTimeout(300);
  assert.equal((await demo(page)).ga4, undefined, 'analytics not loaded after opting out');
  assert.ok(!(await context.cookies()).some((c) => c.name === '_ga'));
  const v = JSON.parse(decodeURIComponent((await consentCookie(context)).value));
  assert.equal(v.c.analytics, 0);
  assert.equal(v.p, 'us-opt-out', 'the record stores the profile');
  assert.equal(await page.locator('.dxcc-banner').isHidden(), true);
  await context.close();
});

test('profile us-opt-out with Global Privacy Control: sale/sharing off from the start, notice shown', async () => {
  const { context, page } = await open('?profile=us-opt-out&lang=en&gpc=1');
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  await page.waitForTimeout(300);
  assert.equal((await jur(page)).gpc, true);
  assert.equal((await demo(page)).ga4, undefined);
  assert.equal((await gcm(page))[0][1].analytics_storage, 'denied');
  assert.match(await page.textContent('.dxcc-banner .dxcc-gpc'), /Global Privacy Control/);
  await context.close();
});

test('profile auto: country from the page selects the profile, unknown falls back to eu-gdpr', async () => {
  for (const [c, expected] of [['US', 'us-opt-out'], ['SA', 'ksa-pdpl'], ['GB', 'uk'], ['ES', 'eu-gdpr'], ['BR', 'brazil-lgpd'], ['AE', 'uae'], ['JP', 'eu-gdpr']]) {
    const { context, page } = await open(`?profile=auto&country=${c}`);
    await page.waitForSelector('.dxcc-root', { state: 'attached' });
    assert.equal((await jur(page)).profile, expected, c);
    await context.close();
  }
  const { context, page } = await open('?profile=auto');
  await page.waitForSelector('.dxcc-root', { state: 'attached' });
  assert.equal((await jur(page)).profile, 'eu-gdpr', 'no country -> strictest');
  await context.close();
});

test('custom and notice-only profiles; Consent Mode region defaults', async () => {
  const init = new Function(`window.DXCookieConsentConfig = ${JSON.stringify({ jurisdiction: 'custom', profiles: { custom: { model: 'notice' } }, googleConsentMode: { regions: [{ region: ['US-CA'], profile: 'us-opt-out' }] } })};`);
  const { context, page } = await open('', { init });
  await page.waitForSelector('.dxcc-banner:not([hidden])');
  assert.equal((await jur(page)).model, 'notice');
  assert.equal(await page.locator('.dxcc-banner [data-dxcc-action=reject]').count(), 0);
  const g = await gcm(page);
  assert.deepEqual(g[0][1].region, ['US-CA']);
  assert.equal(g[0][1].analytics_storage, 'granted');
  await context.close();
  const r = await open('?profile=notice-only');
  await r.page.waitForSelector('.dxcc-banner [data-dxcc-action=ok]');
  await r.context.close();
});

test('consent record (consentEndpoint) carries the profile and is stored by the service', async () => {
  const { context, page } = await open('?profile=uk', withEndpoint());
  const posted = page.waitForRequest((r) => r.url().endsWith('/consent') && r.method() === 'POST');
  const answered = page.waitForResponse((r) => r.url().endsWith('/consent'));
  await page.click('.dxcc-banner [data-dxcc-action=reject]');
  assert.equal(JSON.parse((await posted).postData()).profile, 'uk');
  assert.equal((await answered).status(), 200);
  await page.waitForFunction(() => /%22p%22%3A%22uk%22|"p":"uk"/.test(document.cookie));
  await context.close();
});
