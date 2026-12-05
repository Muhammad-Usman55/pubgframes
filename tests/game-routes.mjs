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

const { GAMES } = require('../src/lib/games.ts');

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100';
const xml = fs.readFileSync('public/games/sitemap.xml', 'utf8');
const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
let checks = 0;

async function checkPage(routePath, expected) {
  const response = await fetch(`${base}${routePath}`);
  const html = await response.text();
  assert.equal(response.status, 200, routePath);
  assert(html.includes(expected), `${routePath} missing ${expected}`);
  assert(!html.includes('name="robots" content="noindex"'), `${routePath} unexpectedly not found`);
  if (!routePath.endsWith('.xml')) {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
    assert(canonical && new URL(canonical[1]).pathname === routePath, `Incorrect canonical: ${routePath}`);
  }
  checks++;
  return html.replace(/&amp;/g, '&');
}

await checkPage('/games', 'Choose your game');
const home = await checkPage('/', 'Gaming Frame Rate');
assert(home.includes('Select game') && home.includes('data-ui="fps-readout"'), 'Home must include the game selector and FPS meter');
await checkPage('/fps-checker', 'PUBG Mobile FPS Checker');
await checkPage('/devices/poco/poco-x6-pro-5g', 'PUBG Mobile FPS Review');

for (const game of GAMES) {
  const gamePaths = paths.filter((p) => p.startsWith(`/${game.slug}/devices/`) && p.split('/').length === 5);
  await checkPage(`/${game.slug}`, 'FPS Checker');
  const checker = await checkPage(`/${game.slug}/fps-checker`, 'All graphics presets');
  assert(checker.includes('Select game') && checker.includes('data-ui="fps-readout"'), `${game.slug} must use the home meter and game selector`);
  assert(
    checker.match(new RegExp(`<button[^>]*aria-pressed="true"[^>]*>${game.name}</button>`)),
    `${game.slug}: The route game must be selected initially`
  );
  if (game.slug !== 'pubg-mobile') {
    assert(checker.includes(`${game.name} ${game.modes[0]} FPS meter`), `${game.slug} missing mode meter label`);
  }
  assert(
    checker.includes('Thermal preview') && checker.includes('Stability') && checker.includes('Battery draw'),
    `${game.slug}: Checker must provide full FPS, thermal, stability, and battery telemetry`
  );
  assert(checker.includes(`/compare?game=${game.slug}`), `${game.slug}: Checker must include game-specific compare link`);
  assert(!checker.includes('<select'), 'Checker must not ask for a graphics or mode selection');
  const gameDevices = await checkPage(`/${game.slug}/devices`, 'All brands');
  assert(gameDevices.includes('Gaming phones only'), `${game.slug}/devices must include full searchable & filterable device catalog`);
  for (const devicePath of [gamePaths[0], gamePaths.at(-1)]) {
    const html = await checkPage(devicePath, 'All graphics presets');
    for (const preset of game.presets) {
      assert(html.includes(`>${preset}</h5>`), `${game.slug} must show ${preset} without choosing it`);
    }
    for (const mode of game.modes) {
      assert(html.includes(`${mode} graphics results`), `${game.slug} must display ${mode} results`);
    }
    if (game.slug !== 'pubg-mobile') assert(html.includes('Hardware-Based FPS'));
    assert(html.includes('Optimization Guides'), `${game.slug} device page must include optimization guides`);
    assert(html.includes(`in All ${GAMES.length} Games`), `${game.slug} device page must link to all ${GAMES.length} games`);
    assert(html.includes('FAQPage'), `${game.slug} device page must include FAQPage schema`);
  }
  await checkPage(gamePaths.at(-1).split('/').slice(0, -1).join('/'), 'devices');
}

for (const badPath of [
  '/not-a-game',
  '/not-a-game/fps-checker',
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

const sitemap = await fetch(`${base}/games/sitemap.xml`);
assert(sitemap.headers.get('content-type').includes('xml'));
assert.equal((await sitemap.text()).match(/<loc>/g).length, paths.length);
checks++;
console.log(`PASS: ${checks} production route checks across all ${GAMES.length} games, including on-demand device pages, legacy PUBG routes, canonical URLs, invalid routes, and sitemap delivery.`);
