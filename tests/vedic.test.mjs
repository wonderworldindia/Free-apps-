import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const startMarker = '/* === PURE_MATH_START === */';
const endMarker = '/* === PURE_MATH_END === */';
const sIdx = html.indexOf(startMarker);
const eIdx = html.indexOf(endMarker);
assert.ok(sIdx !== -1 && eIdx > sIdx, 'Pure math block markers must exist in index.html');

const pureCode = html.slice(sIdx + startMarker.length, eIdx);
const sandbox = { Date, Math, Number, String, RegExp, parseInt };
vm.runInNewContext(pureCode, sandbox);

const {
  digitalRoot,
  calcEkadhikena,
  calcNikhilam,
  calcDuplexSquare,
  toVinculum,
  fromVinculum,
  calcDivBase9,
  calcEkadhikenaDivision,
  calcAnurupyenaCube,
  calcDayOfWeek,
  getCycleKey,
  getDateKey,
  normalizeProfileKey,
  isFreeAccessEnabled,
  isValidAdsenseClientId,
  buildAdsTxtContent,
  getAdSlotMode,
  buildSponsorInquiryText
} = sandbox;

test('Ekadhikena squares ending in 5', () => {
  const res = calcEkadhikena(65);
  assert.equal(res.ok, true);
  assert.equal(res.prefix, 6);
  assert.equal(res.left, 42);
  assert.equal(res.answer, 4225);
  assert.equal(calcEkadhikena(64).ok, false);
});

test('Nikhilam base multiplication', () => {
  const res = calcNikhilam(96, 98, 100);
  assert.equal(res.da, -4);
  assert.equal(res.db, -2);
  assert.equal(res.answer, 9408);
});

test('Duplex square 2-digit and 3-digit', () => {
  const r2 = calcDuplexSquare(43);
  assert.equal(r2.ok, true);
  assert.equal(r2.answer, 1849);
  const r3 = calcDuplexSquare(234);
  assert.equal(r3.ok, true);
  assert.equal(r3.terms.length, 5);
  assert.equal(r3.answer, 54756);
});

test('Vinculum round-trip conversion', () => {
  const v = toVinculum(289);
  assert.deepEqual(Array.from(v.digits), [3, -1, -1]);
  const back = fromVinculum('3,-1,-1');
  assert.equal(back.ok, true);
  assert.equal(back.value, 289);
  assert.equal(fromVinculum('bad').ok, false);
});

test('Beejank (digital root)', () => {
  assert.equal(digitalRoot(0), 0);
  assert.equal(digitalRoot(1786), 4);
  assert.equal(digitalRoot(99), 9);
});

test('Division by 9 and 99', () => {
  const r9 = calcDivBase9(231, 9);
  assert.equal(r9.q, 25);
  assert.equal(r9.r, 6);
  const r99 = calcDivBase9(231, 99);
  assert.equal(r99.q, 2);
  assert.equal(r99.r, 33);
});

test('Ekadhikena Division generates exact recurring digits for 1/19', () => {
  const res = calcEkadhikenaDivision(1, 19, 12);
  assert.equal(res.ok, true);
  assert.equal(res.ek, 2);
  assert.equal(res.intPart, 0);
  // 1/19 = 0.052631578947...
  // Note: left-to-right Ekadhikena division of 1/19: step1 1/2=0 r1 -> 10/2=5 r0 -> 05/2=2 r1...
  assert.equal(res.digitsStr, '052631578947');
  assert.equal(res.cycleLength, 18);
  assert.equal(calcEkadhikenaDivision(1, 17, 10).ok, false);
});

test('Anurupyena 2-digit cube', () => {
  const res = calcAnurupyenaCube(23);
  assert.deepEqual(Array.from(res.row1), [8, 12, 18, 27]);
  assert.equal(res.answer, 12167);
});

test('Vedic Calendar Day of Week', () => {
  // 15 August 1947 was Friday (dow = 5)
  const ind = calcDayOfWeek(15, 7, 1947);
  assert.equal(ind.ok, true);
  assert.equal(ind.dow, 5);
  // Reject invalid date (Feb 30)
  assert.equal(calcDayOfWeek(30, 1, 2025).ok, false);
});

test('100% Free Ad-Supported model, ad slot modes & sponsor inquiry summary', () => {
  const d = new Date(2026, 11, 23);
  assert.equal(getCycleKey(d), '2026-12');
  assert.equal(getDateKey(d), '2026-12-23');
  assert.equal(normalizeProfileKey(' Aarav  Sharma ', 'Aarav@Test.COM', '+91 98765-43210'), 'aarav sharma|aarav@test.com|+919876543210');

  assert.equal(isFreeAccessEnabled({}), true);
  assert.equal(isValidAdsenseClientId('ca-pub-1234567890123456'), true);
  assert.equal(isValidAdsenseClientId('ca-pub-XXXX'), false);
  assert.equal(isValidAdsenseClientId('pub-1234567890123456'), false);
  assert.equal(buildAdsTxtContent('ca-pub-1234567890123456'), 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0');
  assert.equal(getAdSlotMode({ adsEnabled: false }), 'disabled');
  assert.equal(getAdSlotMode({ adsEnabled: true, adsenseClientId: '' }), 'sponsor');
  assert.equal(getAdSlotMode({ adsEnabled: true, adsenseClientId: 'ca-pub-XXXX' }), 'sponsor');
  assert.equal(getAdSlotMode({ adsEnabled: true, adsenseClientId: 'ca-pub-1234567890123456' }), 'adsense');

  const msg = buildSponsorInquiryText({
    biz: 'Apex Academy',
    contact: 'Ravi',
    phone: '9876543210',
    plan: 'Home Banner Sponsor (₹499/mo)',
    msg: 'Admissions Open',
    ownerEmail: 'realclassesguruji@gmail.com',
    ownerPhone: '6350248088',
    brandLine: 'Science Centre Learning Hub'
  });
  assert.ok(msg.includes('Apex Academy'));
  assert.ok(msg.includes('Home Banner Sponsor (₹499/mo)'));
  assert.ok(msg.includes('realclassesguruji@gmail.com'));
  assert.equal(html.includes('global-lock-banner'), false, '1-hour lock banner must be removed');
  assert.equal(html.includes('FREE_DAILY_SECONDS'), false, '1-hour daily limit constant must be removed');
  assert.equal(html.includes('id="ad-slot-home"'), true, 'Home ad slot must exist');
  assert.equal(html.includes('id="ad-slot-sutras"'), true, 'Sutras ad slot must exist');
  assert.equal((html.match(/id="ad-slot-solvers"/g) || []).length, 1, 'Exactly one ad-slot-solvers ID must exist');
  assert.equal(html.includes('id="ad-slot-footer"'), true, 'Footer ad slot must exist');
  assert.ok(fs.existsSync(new URL('../public/ads.txt', import.meta.url)), 'Missing public/ads.txt');
});

test('No alert/confirm/prompt/window.open calls and zero external CDN links', () => {
  assert.equal(/(?:(?<![.\w$])|\bwindow\.)(?:alert|confirm|prompt)\s*\(/.test(html), false, 'Must not call alert/confirm/prompt');
  assert.equal(/\bwindow\.open\s*\(/.test(html), false, 'Must not call window.open');
  assert.equal(/<link[^>]+href=["']https?:\/\//i.test(html), false, 'No external stylesheet/font links');
  assert.equal(/<script[^>]+src=["']https?:\/\//i.test(html), false, 'No external JS script links');
});

test('Install App header button replaces Download Offline HTML and PWA assets are complete', () => {
  assert.equal(html.includes('btn-dl-offline-html'), false, 'Download Offline HTML button must be removed');
  assert.equal(html.includes('id="btn-install-app"'), true, 'Header must contain Install App button');
  assert.equal(html.includes('href="/manifest.webmanifest"'), true, 'HTML head must link manifest.webmanifest');
  assert.equal(html.includes('href="/apple-touch-icon.png"'), true, 'HTML head must link PNG apple-touch-icon');

  const manifest = JSON.parse(fs.readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(manifest.id, '/');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.short_name && manifest.short_name.length <= 12, 'short_name must be <= 12 chars');
  assert.ok(manifest.icons.some((i) => i.sizes === '192x192' && i.purpose === 'any'));
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'any'));
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));
  for (const rel of ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png', 'sw.js']) {
    assert.ok(fs.existsSync(new URL(`../public/${rel}`, import.meta.url)), `Missing public/${rel}`);
  }
});

