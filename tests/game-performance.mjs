import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import Module, { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(process.cwd(), 'src', request.slice(2)) : request, parent, isMain, options);
};
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true }, fileName: filename
}).outputText, filename);

const { DEVICES_DATA } = require('../src/data/devices.ts');
const { GAMES, getGame, gameDeviceUrl } = require('../src/lib/games.ts');
const { getGamePerformance } = require('../src/lib/gamePerformance.ts');
const { getGamesSitemapEntries, getAllSitemapEntries } = require('../src/lib/sitemapData.ts');
assert.equal(getGame('unknown-game'), undefined);
const urls = getGamesSitemapEntries('https://example.com').map((entry) => entry.url);
const allUrls = getAllSitemapEntries('https://example.com').map((entry) => entry.url);
assert.equal(new Set(urls).size, urls.length, 'No duplicate game URLs');
assert.equal(new Set(allUrls).size, allUrls.length, 'No duplicate combined URLs');
let checked = 0;
let estimated = 0;
for (const game of GAMES) {
  for (const device of DEVICES_DATA) {
    const targetUrl = `https://example.com${gameDeviceUrl(game.slug, device)}`;
    const hasEstimate =
      game.slug === 'pubg-mobile' ||
      (typeof device.antutuScore === 'number' && Number.isFinite(device.antutuScore) && device.antutuScore > 0);
    if (game.slug === 'pubg-mobile') {
      assert(allUrls.includes(targetUrl), `Missing canonical PUBG route ${targetUrl}`);
      assert(!urls.includes(`https://example.com/pubg-mobile/devices/${device.brandSlug}/${device.slug}`), 'Duplicate /pubg-mobile/devices route must not appear in games sitemap');
    } else if (hasEstimate) {
      assert(urls.includes(targetUrl), `Missing route for ${game.slug}/${device.id}`);
    } else {
      assert(!urls.includes(targetUrl), `Missing-AnTuTu noindex route must be excluded from sitemap: ${targetUrl}`);
    }
    for (const mode of game.modes) {
      let previous = Infinity;
      for (const preset of game.presets) {
        const result = getGamePerformance(device, game.slug, preset, mode);
        checked++;
        if (game.slug === 'pubg-mobile') {
          if (!device.isUnsupportedHardware && device.maxSupportedFps && device.graphicsModes[preset].supported) {
            assert.equal(result.fps, device.graphicsModes[preset].estimatedFps, 'PUBG profile preserved');
          }
          continue;
        }
        assert.notEqual(result.confidence, 'Verified');
        if (result.fps === null) {
          assert.equal(result.min, null);
          assert.equal(result.max, null);
          continue;
        }
        estimated++;
        assert.equal(result.confidence, 'Estimated');
        assert(result.fps > 0 && Number.isFinite(result.fps));
        assert(result.min <= result.fps && result.max >= result.fps);
        assert(result.max <= (device.displayRefreshRate || 60), 'Estimate respects display refresh rate');
        assert(result.fps <= previous, 'Increasing graphics quality must not increase FPS');
        previous = result.fps;
      }
    }
  }
}
const sample = { ...DEVICES_DATA[0], antutuScore: 1600000, ramOptions: ['8GB'], displayRefreshRate: 120 };
const low = getGamePerformance(sample, 'call-of-duty-mobile', 'Low', 'Multiplayer');
const br = getGamePerformance(sample, 'call-of-duty-mobile', 'Low', 'Battle Royale');
assert(br.fps < low.fps, 'COD modes have independent workloads');
assert.deepEqual(getGamePerformance({ ...sample, maxSupportedFps: 0, isUnsupportedHardware: true }, 'free-fire', 'Smooth'), getGamePerformance(sample, 'free-fire', 'Smooth'), 'PUBG compatibility flags do not leak into Free Fire');
assert.equal(getGamePerformance({ ...sample, antutuScore: undefined }, 'free-fire', 'Smooth').fps, null);
assert.equal(getGamePerformance({ ...sample, ramOptions: [] }, 'free-fire', 'Smooth').fps, null);
assert(getGamePerformance({ ...sample, ramOptions: ['512MB'] }, 'free-fire', 'Smooth').fps < getGamePerformance(sample, 'free-fire', 'Smooth').fps);
assert.throws(() => getGamePerformance(sample, 'free-fire', 'HDR'));
assert.throws(() => getGamePerformance(sample, 'call-of-duty-mobile', 'Low', 'Classic'));

assert.equal(GAMES.length, 13, 'Catalog supports all 13 games');
for (const slug of [
  'blood-strike',
  'arena-breakout',
  'standoff-2',
  'critical-ops',
  'fortnite-mobile',
  'genshin-impact',
  'honkai-star-rail',
  'mobile-legends-bang-bang',
  'league-of-legends-wild-rift',
  'pokemon-unite'
]) {
  const g = getGame(slug);
  assert(g, `Missing game ${slug}`);
  const est = getGamePerformance(sample, slug, g.presets[0], g.modes[0]);
  assert(est.fps > 0 && est.confidence === 'Estimated', `${slug} produced invalid estimate`);
  assert.deepEqual(
    getGamePerformance({ ...sample, maxSupportedFps: 0, isUnsupportedHardware: true }, slug, g.presets[0], g.modes[0]),
    est,
    `PUBG compatibility flags leaked into ${slug}`
  );
}
assert(getGamePerformance(sample, 'blood-strike', 'Low', 'Squad Fight').fps >= getGamePerformance(sample, 'blood-strike', 'Low', 'Battle Royale').fps);
assert(getGamePerformance(sample, 'genshin-impact', 'Lowest', 'Open World').fps <= 60);
assert(getGamePerformance(sample, 'honkai-star-rail', 'Very Low', 'Exploration & Combat').fps <= 60);
assert(getGamePerformance(sample, 'mobile-legends-bang-bang', 'Smooth', 'Ranked 5v5').fps >= 90);
assert(getGamePerformance(sample, 'league-of-legends-wild-rift', 'Low', '5v5 Ranked').fps >= 90);
assert(getGamePerformance(sample, 'pokemon-unite', 'Lowest', '5v5 Unite Battle').fps <= 60);

console.log(`PASS: ${DEVICES_DATA.length} devices × ${GAMES.length} games; ${checked} preset/mode combinations, ${estimated} new-game estimates, ${urls.length} unique sitemap URLs.`);
