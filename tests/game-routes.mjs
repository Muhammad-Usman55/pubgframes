import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import Module, { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  return originalResolve.call(
    this,
    request.startsWith('@/') ? path.join(process.cwd(), 'src', request.slice(2)) : request,
    parent,
    isMain,
    options
  );
};
require.extensions['.ts'] = (mod, filename) =>
  mod._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
      fileName: filename
    }).outputText,
    filename
  );

const { DEVICES_DATA } = require('../src/data/devices.ts');
const { GAMES } = require('../src/lib/games.ts');

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100';
const gameShardDir = path.join('public', 'games', 'sitemaps');
const shardFiles = fs.existsSync(gameShardDir)
  ? fs.readdirSync(gameShardDir).filter((file) => file.endsWith('.xml'))
  : [];
const paths = shardFiles.flatMap((file) => {
  const xml = fs.readFileSync(path.join(gameShardDir, file), 'utf8');
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
});
let checks = 0;

async function checkPage(routePath, expected, expectedCanonicalPath = routePath) {
  const response = await fetch(`${base}${routePath}`);
  const html = await response.text();
  assert.equal(response.status, 200, routePath);
  assert(html.includes(expected), `${routePath} missing ${expected}`);
  assert(!/name="robots" content="noindex\b/i.test(html), `${routePath} unexpectedly marked noindex`);
  if (!routePath.endsWith('.xml')) {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
    assert(
      canonical && new URL(canonical[1]).pathname === expectedCanonicalPath,
      `Incorrect canonical for ${routePath}: got ${canonical?.[1]}, expected ${expectedCanonicalPath}`
    );
  }
  checks++;
  return html.replace(/&amp;/g, '&');
}

await checkPage('/games', 'Choose your game');
const home = await checkPage('/', 'Gaming Frame Rate');
assert(home.includes('Select game') && home.includes('data-ui="fps-readout"'), 'Home must include the game selector and FPS meter');
await checkPage('/fps-checker', 'PUBG Mobile FPS Checker');
await checkPage('/devices/poco/poco-x6-pro-5g', 'PUBG Mobile FPS Review');
await checkPage('/pubg-mobile/devices/poco/poco-x6-pro-5g', 'All graphics presets', '/devices/poco/poco-x6-pro-5g');

for (const game of GAMES) {
  const isPubg = game.slug === 'pubg-mobile';
  const gamePaths = paths.filter((p) => p.startsWith(`/${game.slug}/devices/`) && p.split('/').length === 5);
  await checkPage(`/${game.slug}`, 'FPS Checker');
  const checker = await checkPage(
    `/${game.slug}/fps-checker`,
    'All graphics presets',
    isPubg ? '/fps-checker' : `/${game.slug}/fps-checker`
  );
  assert(checker.includes('Select game') && checker.includes('data-ui="fps-readout"'), `${game.slug} must use the home meter and game selector`);
  assert(
    checker.match(new RegExp(`<button[^>]*aria-pressed="true"[^>]*>${game.name}</button>`)),
    `${game.slug}: The route game must be selected initially`
  );
  if (!isPubg) {
    assert(checker.includes(`${game.name} ${game.modes[0]} FPS meter`), `${game.slug} missing mode meter label`);
  }
  assert(
    checker.includes('Thermal preview') && checker.includes('Stability') && checker.includes('Battery draw'),
    `${game.slug}: Checker must provide full FPS, thermal, stability, and battery telemetry`
  );
  assert(checker.includes(`/compare?game=${game.slug}`), `${game.slug}: Checker must include game-specific compare link`);
  assert(!checker.includes('<select'), 'Checker must not ask for a graphics or mode selection');
  const gameDevices = await checkPage(
    `/${game.slug}/devices`,
    'All brands',
    isPubg ? '/devices' : `/${game.slug}/devices`
  );
  assert(gameDevices.includes('Gaming phones only'), `${game.slug}/devices must include full searchable & filterable device catalog`);
  if (!isPubg) {
    assert(gamePaths.length > 0, `${game.slug} must have sitemap device routes`);
    for (const devicePath of [gamePaths[0], gamePaths.at(-1)]) {
      const html = await checkPage(devicePath, 'All graphics presets');
      for (const preset of game.presets) {
        assert(html.includes(`>${preset}</h5>`), `${game.slug} must show ${preset} without choosing it`);
      }
      for (const mode of game.modes) {
        assert(html.includes(`${mode} graphics results`), `${game.slug} must display ${mode} results`);
      }
      assert(html.includes('Hardware-Based FPS'));
      assert(html.includes('Optimization Guides'), `${game.slug} device page must include optimization guides`);
      assert(html.includes(`in All ${GAMES.length} Games`), `${game.slug} device page must link to all ${GAMES.length} games`);
      assert(html.includes('FAQPage'), `${game.slug} device page must include FAQPage schema`);
    }
    await checkPage(gamePaths.at(-1).split('/').slice(0, -1).join('/'), 'devices');
  } else {
    assert.equal(gamePaths.length, 0, 'Duplicate /pubg-mobile/devices URLs must be excluded from games sitemap');
    await checkPage('/pubg-mobile/devices/poco', 'devices', '/devices/poco');
  }
}

// Verify Soft-404 noindex gate on missing-AnTuTu non-PUBG pages (keeps HTTP 200, emits noindex)
const noAntutuDevice = DEVICES_DATA.find((d) => !d.antutuScore);
assert(noAntutuDevice, 'Expected legacy missing-AnTuTu device in catalog');
const soft404Url = `/genshin-impact/devices/${noAntutuDevice.brandSlug}/${noAntutuDevice.slug}`;
assert(!paths.includes(soft404Url), `Missing-AnTuTu noindex URL must not appear in games sitemap: ${soft404Url}`);
const softRes = await fetch(`${base}${soft404Url}`);
const softHtml = await softRes.text();
assert.equal(softRes.status, 200, `${soft404Url} should still resolve HTTP 200 cleanly`);
assert(/name="robots" content="noindex\b/i.test(softHtml), `${soft404Url} must emit robots noindex`);
checks++;

// Verify brand alias 308 permanent redirect
const aliasRes = await fetch(`${base}/devices/pixel`, { redirect: 'manual' });
assert.equal(aliasRes.status, 308, '/devices/pixel alias must 308 redirect');
assert.equal(aliasRes.headers.get('location'), '/devices/google', 'Alias should redirect to /devices/google');
checks++;

for (const badPath of [
  '/not-a-game',
  '/not-a-game/fps-checker',
  '/devices/samsung/poco-x6-pro-5g',
  '/free-fire/devices/not-a-brand',
  '/call-of-duty-mobile/devices/not-a-brand/poco-x6-pro-5g',
  '/genshin-impact/devices/samsung/not-a-model'
]) {
  const response = await fetch(`${base}${badPath}`);
  const html = await response.text();
  assert(response.status === 404 || html.includes('name="robots" content="noindex"'), `${badPath} should be not found`);
  assert(!html.includes('graphics results'), 'Invalid pair must not render another brand’s device');
  checks++;
}

// Verify sharded per-game sitemaps via HTTP, sitemap-index references, robots.txt cleanliness, and legacy redirect
const indexRes = await fetch(`${base}/sitemap-index.xml`);
assert.equal(indexRes.status, 200);
const indexText = await indexRes.text();
assert(indexText.includes('/sitemap-core.xml') && indexText.includes('/devices/sitemap.xml') && indexText.includes('/guides/sitemap.xml'));
for (const game of GAMES.filter((g) => g.slug !== 'pubg-mobile')) {
  const shardPath = `/games/sitemaps/${game.slug}.xml`;
  assert(indexText.includes(shardPath), `sitemap-index.xml missing ${shardPath}`);
  const shardRes = await fetch(`${base}${shardPath}`);
  assert.equal(shardRes.status, 200, `${shardPath} HTTP 200`);
  assert((shardRes.headers.get('content-type') || '').includes('xml'), `${shardPath} XML Content-Type`);
  const shardXml = await shardRes.text();
  const count = (shardXml.match(/<loc>/g) || []).length;
  assert(count > 100 && count <= 50000, `${shardPath} count out of range: ${count}`);
  const lastmodSet = new Set([...shardXml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)].map((m) => m[1]));
  assert(lastmodSet.size > 3, `${shardPath} must use real varied per-device lastmod dates`);
  checks++;
}
const legacySitemapRes = await fetch(`${base}/games/sitemap.xml`, { redirect: 'manual' });
assert.equal(legacySitemapRes.status, 308, '/games/sitemap.xml should 308 redirect to /sitemap-index.xml');
assert.equal(legacySitemapRes.headers.get('location'), '/sitemap-index.xml');
checks++;
console.log(`PASS: ${checks} production route checks across all ${GAMES.length} games, including on-demand device pages, legacy PUBG routes, canonical URLs, invalid routes, and sharded sitemap delivery.`);
