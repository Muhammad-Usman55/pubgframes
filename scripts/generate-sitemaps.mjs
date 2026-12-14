import fs from 'node:fs';
import path from 'node:path';
import Module from 'node:module';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const projectRoot = process.cwd();
const srcRoot = path.join(projectRoot, 'src');

// Load .env files in Next.js precedence when run directly via `node` during Hostinger/Node prebuild
// without overriding variables already injected by the hosting control panel.
for (const envFile of ['.env.production.local', '.env.production', '.env.local', '.env']) {
  const fullEnvPath = path.join(projectRoot, envFile);
  if (!fs.existsSync(fullEnvPath)) continue;
  const lines = fs.readFileSync(fullEnvPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    const val = line.slice(eqIndex + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (typeof request === 'string' && request.startsWith('@/')) {
    const resolvedAlias = path.join(srcRoot, request.slice(2));
    return originalResolveFilename.call(this, resolvedAlias, parent, isMain, options);
  }
  return originalResolveFilename.call(this, request, parent, isMain, options);
};

require.extensions['.ts'] = function (mod, filename) {
  const source = fs.readFileSync(filename, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      moduleResolution: ts.ModuleResolutionKind.Node10
    },
    fileName: filename
  });
  return mod._compile(transpiled.outputText, filename);
};

const { getSiteUrl } = require(path.join(srcRoot, 'lib', 'siteConfig.ts'));
const { GAMES } = require(path.join(srcRoot, 'lib', 'games.ts'));
const {
  CATALOG_LAST_MODIFIED_DATE,
  getCoreSitemapEntries,
  getDevicesSitemapEntries,
  getGuidesSitemapEntries,
  getGameSitemapEntries,
  getAllSitemapEntries,
  buildUrlsetXml,
  buildSitemapIndexXml
} = require(path.join(srcRoot, 'lib', 'sitemapData.ts'));

const baseUrl = getSiteUrl();
const coreEntries = getCoreSitemapEntries(baseUrl);
const devicesCatalogEntries = getDevicesSitemapEntries(baseUrl);
const guidesCatalogEntries = getGuidesSitemapEntries(baseUrl);

// Primary `/sitemap.xml` focuses on concise core + guides + PUBG devices (~2.6K URLs, <550 KB),
// while `/sitemap-index.xml` indexes every sharded sub-sitemap including all 12 per-game sitemaps.
const rootSummaryEntries = [...coreEntries, ...guidesCatalogEntries, ...devicesCatalogEntries];
const seenRoot = new Set();
const dedupedRootEntries = rootSummaryEntries.filter((entry) => {
  if (seenRoot.has(entry.url)) return false;
  seenRoot.add(entry.url);
  return true;
});

function writePublicFile(relativePath, contents) {
  const fullPath = path.join(projectRoot, 'public', relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, contents, 'utf8');
}

// Clean up deprecated monolithic games sitemap if present (migrated to /games/sitemaps/<game>.xml)
const legacyGamesSitemapPath = path.join(projectRoot, 'public', 'games', 'sitemap.xml');
if (fs.existsSync(legacyGamesSitemapPath)) {
  fs.unlinkSync(legacyGamesSitemapPath);
}

writePublicFile('sitemap.xml', buildUrlsetXml(dedupedRootEntries));
writePublicFile('sitemap-core.xml', buildUrlsetXml(coreEntries));
writePublicFile('devices/sitemap.xml', buildUrlsetXml(devicesCatalogEntries));
writePublicFile('guides/sitemap.xml', buildUrlsetXml(guidesCatalogEntries));

const nonPubgGames = GAMES.filter((game) => game.slug !== 'pubg-mobile');
const gameSitemapIndexEntries = nonPubgGames.map((game) => {
  const gameEntries = getGameSitemapEntries(baseUrl, game.slug);
  const relPath = `games/sitemaps/${game.slug}.xml`;
  writePublicFile(relPath, buildUrlsetXml(gameEntries));
  return {
    url: `${baseUrl}/${relPath}`,
    lastModified: CATALOG_LAST_MODIFIED_DATE,
    count: gameEntries.length
  };
});

writePublicFile(
  'sitemap-index.xml',
  buildSitemapIndexXml([
    { url: `${baseUrl}/sitemap-core.xml`, lastModified: CATALOG_LAST_MODIFIED_DATE },
    { url: `${baseUrl}/devices/sitemap.xml`, lastModified: CATALOG_LAST_MODIFIED_DATE },
    { url: `${baseUrl}/guides/sitemap.xml`, lastModified: CATALOG_LAST_MODIFIED_DATE },
    ...gameSitemapIndexEntries.map(({ url, lastModified }) => ({ url, lastModified }))
  ])
);

const childSitemapUrls = [
  `${baseUrl}/sitemap-index.xml`,
  `${baseUrl}/sitemap-core.xml`,
  `${baseUrl}/devices/sitemap.xml`,
  `${baseUrl}/guides/sitemap.xml`,
  ...gameSitemapIndexEntries.map(({ url }) => url)
];

// Advertise the master sitemap index and 15 non-overlapping category/game sitemaps in robots.txt.
const robotsTxt = [
  'User-agent: *',
  'Allow: /',
  'Disallow: /api/',
  'Disallow: /compare?*',
  '',
  ...childSitemapUrls.map((url) => `Sitemap: ${url}`),
  ''
].join('\n');

writePublicFile('robots.txt', robotsTxt);

const allEntries = getAllSitemapEntries(baseUrl);
const totalGameUrls = gameSitemapIndexEntries.reduce((sum, item) => sum + item.count, 0);
console.log(
  `Generated sharded sitemaps for ${baseUrl}: total=${allEntries.length}, core=${coreEntries.length}, devices=${devicesCatalogEntries.length}, guides=${guidesCatalogEntries.length}, gameShards=${gameSitemapIndexEntries.length} (${totalGameUrls} URLs)`
);
