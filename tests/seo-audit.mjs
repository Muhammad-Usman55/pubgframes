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
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true
      },
      fileName: filename
    }).outputText,
    filename
  );

const { DEVICES_DATA, getBrandDirectory } = require('../src/data/devices.ts');
const { GAMES } = require('../src/lib/games.ts');
const { INDEXABLE_BRAND_MIN_DEVICES } = require('../src/lib/brandInsights.ts');
const { getSiteUrl } = require('../src/lib/siteConfig.ts');

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100';

let passed = 0;
let failed = 0;
const failures = [];
const timings = [];

function check(condition, message) {
  if (condition) {
    passed++;
    console.log(`  PASS: ${message}`);
  } else {
    failed++;
    failures.push(message);
    console.error(`  FAIL: ${message}`);
  }
}

async function fetchRaw(routePath, { redirect = 'follow' } = {}) {
  const start = performance.now();
  const res = await fetch(`${BASE_URL}${routePath}`, { redirect });
  const text = await res.text();
  const duration = Math.round(performance.now() - start);
  timings.push({ routePath, status: res.status, duration });
  return { status: res.status, headers: res.headers, text, duration };
}

function extractCanonicalPath(html) {
  const match = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  if (!match) return null;
  try {
    return new URL(match[1]).pathname;
  } catch {
    return match[1];
  }
}

function extractTitle(html) {
  const match = html.match(/<title>([^<]+)<\/title>/i);
  return match ? match[1].replace(/&#x27;/g, "'").replace(/&amp;/g, '&').trim() : '';
}

function extractMetaDescription(html) {
  const m1 = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
  if (m1) return m1[1];
  const m2 = html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  return m2 ? m2[1] : '';
}

function hasNoindexMeta(html) {
  return (
    /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html) ||
    /<meta[^>]+content=["'][^"']*noindex[^"']*["'][^>]+name=["']robots["']/i.test(html)
  );
}

function extractJsonLdBlocks(html) {
  const blocks = [];
  const regex = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    blocks.push(JSON.parse(match[1]));
  }
  return blocks;
}

function findSchemaTypes(blocks) {
  const types = new Set();
  for (const block of blocks) {
    if (Array.isArray(block)) {
      for (const item of block) {
        if (item?.['@type']) types.add(item['@type']);
      }
    } else if (Array.isArray(block?.['@graph'])) {
      for (const item of block['@graph']) {
        if (item?.['@type']) types.add(item['@type']);
      }
    } else if (block?.['@type']) {
      types.add(block['@type']);
    }
  }
  return types;
}

async function runSeoAudit() {
  console.log('==========================================================');
  console.log('   PUBGFRAMES TECHNICAL SEO & GSC READINESS AUDIT SUITE   ');
  console.log('==========================================================\n');

  // 1. Robots.txt validation
  console.log('--- 1. Robots.txt & Crawler Access ---');
  const robots = await fetchRaw('/robots.txt');
  check(robots.status === 200, '/robots.txt returns HTTP 200');
  check(/User-agent:\s*\*/i.test(robots.text), 'robots.txt allows standard user-agents');
  check(/Allow:\s*\//i.test(robots.text), 'robots.txt explicitly sets Allow: /');
  check(/Disallow:\s*\/api\//i.test(robots.text), 'robots.txt blocks /api/ endpoints');
  check(!/Disallow:\s*\/_next\//i.test(robots.text), 'robots.txt does not block /_next/ assets');
  const expectedSiteUrl = getSiteUrl();
  const expectedRobotsSitemaps = [
    `${expectedSiteUrl}/sitemap-core.xml`,
    `${expectedSiteUrl}/devices/sitemap.xml`,
    `${expectedSiteUrl}/guides/sitemap.xml`,
    ...GAMES.filter((g) => g.slug !== 'pubg-mobile').map(
      (g) => `${expectedSiteUrl}/games/sitemaps/${g.slug}.xml`
    )
  ];
  for (const sitemapUrl of expectedRobotsSitemaps) {
    check(
      robots.text.includes(`Sitemap: ${sitemapUrl}`),
      `robots.txt advertises ${new URL(sitemapUrl).pathname}`
    );
  }
  check(
    !robots.text.includes('/games/sitemap.xml'),
    'robots.txt no longer advertises legacy monolithic /games/sitemap.xml'
  );

  // 2. Sharded XML Sitemap Index & Child Validation
  console.log('\n--- 2. XML Sitemap Index & Sharded Sitemaps ---');
  const sitemapIndex = await fetchRaw('/sitemap-index.xml');
  check(sitemapIndex.status === 200, '/sitemap-index.xml returns HTTP 200');
  const indexLocs = [...sitemapIndex.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) =>
    new URL(m[1]).pathname
  );
  check(indexLocs.includes('/sitemap-core.xml'), 'sitemap-index includes /sitemap-core.xml');
  check(indexLocs.includes('/devices/sitemap.xml'), 'sitemap-index includes /devices/sitemap.xml');
  check(indexLocs.includes('/guides/sitemap.xml'), 'sitemap-index includes /guides/sitemap.xml');

  const estimatedGames = GAMES.filter((g) => g.slug !== 'pubg-mobile');
  for (const game of estimatedGames) {
    check(
      indexLocs.includes(`/games/sitemaps/${game.slug}.xml`),
      `sitemap-index includes shard /games/sitemaps/${game.slug}.xml`
    );
  }

  const missingAntutuDevices = DEVICES_DATA.filter((d) => !d.antutuScore || d.antutuScore <= 0);
  const missingAntutuPaths = new Set(
    missingAntutuDevices.map((d) => `${d.brandSlug}/${d.slug}`)
  );
  const tinyBrands = getBrandDirectory().filter((b) => b.count < INDEXABLE_BRAND_MIN_DEVICES);
  const tinyBrandSlugs = new Set(tinyBrands.map((b) => b.brandSlug));

  const allSitemapUrls = new Set();
  const distinctDeviceLastmods = new Set();

  for (const shardPath of indexLocs) {
    const shardRes = await fetchRaw(shardPath);
    check(shardRes.status === 200, `Child sitemap ${shardPath} returns HTTP 200`);
    const contentType = shardRes.headers.get('content-type') || '';
    check(/xml/i.test(contentType), `Child sitemap ${shardPath} serves XML content-type (${contentType})`);

    const locs = [...shardRes.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    const byteSize = Buffer.byteLength(shardRes.text, 'utf8');
    check(locs.length > 0 && locs.length <= 50000, `${shardPath} URL count (${locs.length}) within <=50,000 limit`);
    check(byteSize < 50 * 1024 * 1024, `${shardPath} uncompressed size (${byteSize} bytes) < 50MB`);

    let duplicatesInShard = 0;
    let leakedPubgDupes = 0;
    let leakedMissingAntutu = 0;
    let leakedTinyBrandHubs = 0;

    for (const loc of locs) {
      if (allSitemapUrls.has(loc)) duplicatesInShard++;
      allSitemapUrls.add(loc);
      const pathname = new URL(loc).pathname;
      if (pathname.startsWith('/pubg-mobile/devices') || pathname === '/pubg-mobile/fps-checker') {
        leakedPubgDupes++;
      }
      if (shardPath === '/devices/sitemap.xml') {
        const parts = pathname.split('/').filter(Boolean); // ['devices', brand]
        if (parts.length === 2 && tinyBrandSlugs.has(parts[1])) {
          leakedTinyBrandHubs++;
        }
      }
      if (shardPath.startsWith('/games/sitemaps/')) {
        const parts = pathname.split('/').filter(Boolean); // [game, 'devices', brand, model?]
        if (parts.length === 3 && tinyBrandSlugs.has(parts[2])) {
          leakedTinyBrandHubs++;
        }
        if (parts.length === 4 && missingAntutuPaths.has(`${parts[2]}/${parts[3]}`)) {
          leakedMissingAntutu++;
        }
      }
    }

    check(duplicatesInShard === 0, `${shardPath} has 0 duplicate URLs across global sitemap set`);
    check(leakedPubgDupes === 0, `${shardPath} excludes duplicate /pubg-mobile/devices* URLs`);
    check(leakedMissingAntutu === 0, `${shardPath} excludes ${missingAntutuPaths.size} low-data noindex devices`);
    check(leakedTinyBrandHubs === 0, `${shardPath} excludes ${tinyBrandSlugs.size} thin (<3 devices) brand hubs`);

    if (shardPath === '/devices/sitemap.xml') {
      for (const lm of shardRes.text.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) {
        distinctDeviceLastmods.add(lm[1].slice(0, 10));
      }
    }
  }

  check(
    distinctDeviceLastmods.size > 1,
    `Device sitemaps use varied per-device <lastmod> dates (${distinctDeviceLastmods.size} distinct dates)`
  );
  console.log(`  INFO: Total canonical sitemap URLs verified across ${indexLocs.length} shards: ${allSitemapUrls.size}`);

  // 3. Stratified Sample Selection
  const flagship = DEVICES_DATA.find((d) => !d.isUnsupportedHardware && d.antutuScore && d.maxSupportedFps >= 90) ?? DEVICES_DATA[0];
  const midrange = DEVICES_DATA.find((d) => !d.isUnsupportedHardware && d.antutuScore && d.maxSupportedFps === 60) ?? DEVICES_DATA[1];
  const budget = DEVICES_DATA.find((d) => !d.isUnsupportedHardware && d.antutuScore && d.maxSupportedFps <= 40) ?? DEVICES_DATA[2];
  const tablet = DEVICES_DATA.find((d) => /ipad|pad|tab/i.test(`${d.brand} ${d.model}`) && !d.isUnsupportedHardware) ?? DEVICES_DATA[0];
  const unsupported = DEVICES_DATA.find((d) => d.isUnsupportedHardware || d.maxSupportedFps === 0) ?? DEVICES_DATA[DEVICES_DATA.length - 1];
  const googleDevice = DEVICES_DATA.find((d) => d.brandSlug === 'google') ?? DEVICES_DATA[0];
  const missingAntutuDevice = missingAntutuDevices[0];

  // 4. Core, Device, and Game+Device Canonical Indexing Checks
  console.log('\n--- 3. Metadata, Canonicals, JSON-LD & Dynamic Content ---');
  const coreRoutes = [
    { path: '/', canonical: '/', schema: 'WebSite' },
    { path: '/games', canonical: '/games' },
    { path: '/devices', canonical: '/devices' },
    { path: '/compare', canonical: '/compare' },
    { path: '/fps-checker', canonical: '/fps-checker' },
    { path: '/guides', canonical: '/guides' },
    { path: '/guides/best-smartphones-for-pubg-mobile', canonical: '/guides/best-smartphones-for-pubg-mobile', schema: 'Article' },
    { path: '/about', canonical: '/about', schema: 'AboutPage' },
    { path: '/privacy-policy', canonical: '/privacy-policy', schema: 'WebPage' },
    { path: '/terms', canonical: '/terms', schema: 'WebPage' },
    { path: '/devices/poco', canonical: '/devices/poco', schema: 'BreadcrumbList' },
    { path: '/devices/samsung', canonical: '/devices/samsung', schema: 'BreadcrumbList' }
  ];

  for (const entry of coreRoutes) {
    const res = await fetchRaw(entry.path);
    check(res.status === 200, `Core/Hub ${entry.path} -> HTTP 200 (${res.duration}ms)`);
    check(!hasNoindexMeta(res.text), `${entry.path} is indexable (no noindex meta)`);
    check(extractCanonicalPath(res.text) === entry.canonical, `${entry.path} self-canonical is ${entry.canonical}`);

    const title = extractTitle(res.text);
    check(title.length > 10 && !title.includes('| PUBGFrames | PUBGFrames'), `${entry.path} title valid without double branding ("${title}")`);

    const desc = extractMetaDescription(res.text);
    check(desc.length >= 40 && desc.length <= 200, `${entry.path} meta description length OK (${desc.length} chars)`);

    const h1Count = (res.text.match(/<h1[\s>]/gi) || []).length;
    check(h1Count === 1, `${entry.path} has exactly 1 <h1> (found ${h1Count})`);

    const blocks = extractJsonLdBlocks(res.text);
    check(blocks.length > 0, `${entry.path} embeds valid JSON-LD (${blocks.length} script blocks)`);
    if (entry.schema) {
      const types = findSchemaTypes(blocks);
      check(types.has(entry.schema), `${entry.path} JSON-LD contains @type ${entry.schema}`);
    }
  }

  const deviceSamples = [
    { label: 'Flagship', dev: flagship },
    { label: 'Mid-Range', dev: midrange },
    { label: 'Budget', dev: budget },
    { label: 'Tablet', dev: tablet },
    { label: 'Unsupported', dev: unsupported }
  ];

  for (const sample of deviceSamples) {
    const route = `/devices/${sample.dev.brandSlug}/${sample.dev.slug}`;
    const res = await fetchRaw(route);
    check(res.status === 200, `[${sample.label}] ${route} -> HTTP 200 (${res.duration}ms)`);
    check(extractCanonicalPath(res.text) === route, `[${sample.label}] ${route} self-canonical matches`);
    check(!hasNoindexMeta(res.text), `[${sample.label}] ${route} is indexable`);

    const title = extractTitle(res.text);
    check(title.length <= 68 && !title.includes('| PUBGFrames | PUBGFrames'), `[${sample.label}] ${route} title concise (${title.length} chars)`);

    const blocks = extractJsonLdBlocks(res.text);
    const types = findSchemaTypes(blocks);
    check(types.has('TechArticle') && types.has('FAQPage') && types.has('BreadcrumbList'), `[${sample.label}] ${route} has TechArticle + FAQPage + BreadcrumbList schema`);
    check(!types.has('Product'), `[${sample.label}] ${route} avoids incomplete legacy Product schema`);

    check(res.text.includes('Data basis:'), `[${sample.label}] ${route} displays explicit provenance label`);
    check(
      !res.text.includes('Popular Brand Directories'),
      `[${sample.label}] ${route} HTML/RSC omits bloated Popular Brand Directories links`
    );
  }

  const gameDeviceRoutes = [
    { game: 'call-of-duty-mobile', dev: flagship },
    { game: 'free-fire', dev: budget },
    { game: 'genshin-impact', dev: flagship },
    { game: 'honkai-star-rail', dev: midrange },
    { game: 'mobile-legends-bang-bang', dev: tablet },
    { game: 'league-of-legends-wild-rift', dev: flagship },
    { game: 'pokemon-unite', dev: midrange }
  ];

  for (const { game, dev } of gameDeviceRoutes) {
    const route = `/${game}/devices/${dev.brandSlug}/${dev.slug}`;
    const res = await fetchRaw(route);
    check(res.status === 200, `[${game}] ${route} -> HTTP 200 (${res.duration}ms)`);
    check(extractCanonicalPath(res.text) === route, `[${game}] ${route} self-canonical matches`);
    check(!hasNoindexMeta(res.text), `[${game}] ${route} is indexable`);
    check(res.text.includes('Data basis:'), `[${game}] ${route} includes Phase 3 provenance ("Data basis:")`);
    check(
      res.text.includes('Device-Specific') && res.text.includes('Limitations'),
      `[${game}] ${route} includes device-specific limitations section`
    );
    check(res.text.includes('mAh') || res.text.includes('Battery'), `[${game}] ${route} includes battery & thermal telemetry`);
    check(
      !res.text.includes('Popular Brand Directories'),
      `[${game}] ${route} HTML/RSC excludes Popular Brand Directories bloat`
    );

    const blocks = extractJsonLdBlocks(res.text);
    const types = findSchemaTypes(blocks);
    check(types.has('TechArticle') && types.has('FAQPage') && types.has('BreadcrumbList'), `[${game}] ${route} JSON-LD valid (TechArticle, FAQPage, BreadcrumbList)`);
    check(!types.has('Product'), `[${game}] ${route} avoids legacy Product schema`);
  }

  // 5. GSC Edge Status Matrix: Alternate Canonicals, 308 Redirects, Soft-404 Gate, True 404s
  console.log('\n--- 4. Google Search Console Edge-Case Matrix ---');
  const alternatePubg = `/pubg-mobile/devices/${flagship.brandSlug}/${flagship.slug}`;
  const altRes = await fetchRaw(alternatePubg);
  check(altRes.status === 200, `Alternate ${alternatePubg} -> HTTP 200`);
  check(
    extractCanonicalPath(altRes.text) === `/devices/${flagship.brandSlug}/${flagship.slug}`,
    `Alternate ${alternatePubg} canonicalizes to /devices/${flagship.brandSlug}/${flagship.slug}`
  );

  const redirects = [
    { from: '/privacy', to: '/privacy-policy' },
    { from: '/devices/pixel', to: '/devices/google' },
    { from: `/devices/pixel/${googleDevice.slug}`, to: `/devices/google/${googleDevice.slug}` },
    { from: '/games/sitemap.xml', to: '/sitemap-index.xml' }
  ];
  for (const r of redirects) {
    const res = await fetchRaw(r.from, { redirect: 'manual' });
    const location = res.headers.get('location') || '';
    check(res.status === 308 || res.status === 301, `Redirect ${r.from} returns permanent ${res.status}`);
    check(location.endsWith(r.to), `Redirect ${r.from} targets ${r.to} (got "${location}")`);
  }

  if (missingAntutuDevice) {
    const soft404Route = `/genshin-impact/devices/${missingAntutuDevice.brandSlug}/${missingAntutuDevice.slug}`;
    const soft404Res = await fetchRaw(soft404Route);
    check(soft404Res.status === 200, `Missing-AnTuTu ${soft404Route} returns HTTP 200`);
    check(
      hasNoindexMeta(soft404Res.text),
      `Missing-AnTuTu ${soft404Route} sets <meta name="robots" content="noindex, follow"> to prevent Soft 404 indexing`
    );
  }

  if (tinyBrands.length > 0) {
    const tinyRoute = `/devices/${tinyBrands[0].brandSlug}`;
    const tinyRes = await fetchRaw(tinyRoute);
    check(tinyRes.status === 200, `Tiny brand hub ${tinyRoute} (${tinyBrands[0].count} model) returns HTTP 200`);
    check(
      hasNoindexMeta(tinyRes.text),
      `Tiny brand hub ${tinyRoute} emits <meta name="robots" content="noindex, follow"> to prevent thin-page indexing`
    );
  }

  const real404Routes = [
    '/devices/samsung/poco-x6-pro-5g',
    '/not-a-valid-game/devices/poco/poco-x6-pro-5g',
    '/devices/poco/definitely-nonexistent-model-xyz'
  ];
  for (const route of real404Routes) {
    const res = await fetchRaw(route);
    check(
      res.status === 404 || hasNoindexMeta(res.text),
      `Invalid route ${route} returns HTTP 404 or PPR notFound noindex (${res.status})`
    );
    check(
      !res.text.includes('All graphics presets'),
      `Invalid route ${route} does not leak benchmark tables`
    );
  }

  // 6. Performance & TTFB Benchmark
  console.log('\n--- 5. Latency & TTFB Summary ---');
  const htmlTimings = timings.filter((t) => !t.routePath.endsWith('.xml') && t.routePath !== '/robots.txt');
  const avgMs = Math.round(htmlTimings.reduce((sum, t) => sum + t.duration, 0) / Math.max(1, htmlTimings.length));
  const maxEntry = htmlTimings.reduce((max, t) => (t.duration > max.duration ? t : max), { duration: 0, routePath: 'n/a' });
  console.log(`  INFO: Audited ${htmlTimings.length} HTML routes | Avg TTFB: ${avgMs}ms | Slowest: ${maxEntry.routePath} (${maxEntry.duration}ms)`);
  check(avgMs < 500, `Average HTML response latency (${avgMs}ms) is under 500ms`);

  console.log('\n==========================================================');
  console.log(`SEO AUDIT SUMMARY: ${passed} passed, ${failed} failed (Total: ${passed + failed})`);
  console.log('==========================================================');

  assert.equal(failed, 0, `SEO audit failed with ${failed} issue(s):\n${failures.join('\n')}`);
}

runSeoAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});
