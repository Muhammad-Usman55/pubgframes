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
const {
  CATALOG_LAST_MODIFIED_DATE,
  getCoreSitemapEntries,
  getDevicesSitemapEntries,
  getGuidesSitemapEntries,
  getAllSitemapEntries,
  buildUrlsetXml,
  buildSitemapIndexXml
} = require(path.join(srcRoot, 'lib', 'sitemapData.ts'));

const baseUrl = getSiteUrl();
const coreEntries = getCoreSitemapEntries(baseUrl);
const devicesCatalogEntries = getDevicesSitemapEntries(baseUrl);
const guidesCatalogEntries = getGuidesSitemapEntries(baseUrl);
const allEntries = getAllSitemapEntries(baseUrl);

function writePublicFile(relativePath, contents) {
  const fullPath = path.join(projectRoot, 'public', relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, contents, 'utf8');
}

function removePublicPath(relativePath) {
  const fullPath = path.join(projectRoot, 'public', relativePath);
  if (fs.existsSync(fullPath)) {
    fs.rmSync(fullPath, { recursive: true, force: true });
  }
}

// Remove legacy split sitemap files so every crawler fetches the single unified /sitemap.xml
for (const legacyPath of [
  'sitemap-core.xml',
  path.join('devices', 'sitemap.xml'),
  path.join('guides', 'sitemap.xml'),
  path.join('games', 'sitemap.xml'),
  path.join('games', 'sitemaps')
]) {
  removePublicPath(legacyPath);
}

// Cleanly remove empty `public/devices`, `public/guides`, `public/games` folders if nothing else remains inside them
for (const dirName of ['devices', 'guides', 'games']) {
  const fullDir = path.join(projectRoot, 'public', dirName);
  if (fs.existsSync(fullDir) && fs.readdirSync(fullDir).length === 0) {
    fs.rmdirSync(fullDir);
  }
}

// Primary unified `/sitemap.xml` includes core + guides + PUBG devices + all 12 non-PUBG games (~32.1K URLs, well within 50K / 50MB limits)
writePublicFile('sitemap.xml', buildUrlsetXml(allEntries));

// Keep `/sitemap-index.xml` pointing cleanly to `/sitemap.xml` for backwards compatibility with prior GSC submissions
writePublicFile(
  'sitemap-index.xml',
  buildSitemapIndexXml([{ url: `${baseUrl}/sitemap.xml`, lastModified: CATALOG_LAST_MODIFIED_DATE }])
);

const robotsTxt = [
  'User-agent: *',
  'Allow: /',
  'Disallow: /api/',
  '',
  `Sitemap: ${baseUrl}/sitemap.xml`,
  ''
].join('\n');

writePublicFile('robots.txt', robotsTxt);

const nonPubgCount = allEntries.length - new Set([
  ...coreEntries.map((e) => e.url),
  ...devicesCatalogEntries.map((e) => e.url),
  ...guidesCatalogEntries.map((e) => e.url)
]).size;
console.log(
  `Generated unified sitemap for ${baseUrl}: total=${allEntries.length}, core=${coreEntries.length}, devices=${devicesCatalogEntries.length}, guides=${guidesCatalogEntries.length}, additionalGames=${nonPubgCount}`
);
