import assert from 'node:assert/strict';
import fs from 'node:fs';

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100';
const games = ['pubg-mobile', 'call-of-duty-mobile', 'free-fire'];
const xml = fs.readFileSync('public/games/sitemap.xml', 'utf8');
const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
let checks = 0;
async function checkPage(path, expected) {
  const response = await fetch(`${base}${path}`);
  const html = await response.text();
  assert.equal(response.status, 200, path);
  assert(html.includes(expected), `${path} missing ${expected}`);
  assert(!html.includes('name="robots" content="noindex"'), `${path} unexpectedly not found`);
  if (!path.endsWith('.xml')) {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
    assert(canonical && new URL(canonical[1]).pathname === path, `Incorrect canonical: ${path}`);
  }
  checks++;
  return html;
}
await checkPage('/games', 'Choose your game');
const home = await checkPage('/', 'Gaming Frame Rate');
assert(home.includes('Select game') && home.includes('data-ui="fps-readout"'), 'Home must include the game selector and FPS meter');
await checkPage('/fps-checker', 'PUBG Mobile FPS Checker');
await checkPage('/devices/poco/poco-x6-pro-5g', 'PUBG Mobile FPS Review');
for (const game of games) {
  const gamePaths = paths.filter((path) => path.startsWith(`/${game}/devices/`) && path.split('/').length === 5);
  await checkPage(`/${game}`, 'FPS Checker');
  const checker = await checkPage(`/${game}/fps-checker`, 'All graphics presets');
  assert(checker.includes('Select game') && checker.includes('data-ui="fps-readout"'), `${game} must use the home meter and game selector`);
  const gameName = game === 'pubg-mobile' ? 'PUBG Mobile' : game === 'free-fire' ? 'Free Fire' : 'Call of Duty Mobile';
  assert(checker.match(new RegExp(`<button[^>]*aria-pressed="true"[^>]*>${gameName}</button>`)), 'The route game must be selected initially');
  if (game !== 'pubg-mobile') {
    assert(checker.includes(`${gameName} Battle Royale FPS meter`));
    assert(!checker.includes('Thermal preview') && !checker.includes('Combat range'), 'New games must not reuse PUBG telemetry');
  }
  assert(!checker.includes('<select'), 'Checker must not ask for a graphics or mode selection');
  await checkPage(`/${game}/devices`, 'All brands');
  for (const path of [gamePaths[0], gamePaths.at(-1)]) {
    const html = await checkPage(path, 'All graphics presets');
    const presets = game === 'pubg-mobile' ? ['Smooth', 'Balanced', 'HD', 'HDR', 'Ultra HD'] : game === 'free-fire' ? ['Smooth', 'Standard', 'Ultra'] : ['Low', 'Medium', 'High', 'Very High'];
    for (const preset of presets) assert(html.includes(`>${preset}</h5>`), `${game} must show ${preset} without choosing it`);
    if (game === 'call-of-duty-mobile') {
      assert(html.includes('Multiplayer graphics results') && html.includes('Battle Royale graphics results'), 'Both COD modes must display together');
    }
    if (game !== 'pubg-mobile') assert(html.includes('Estimated performance'));
  }
  await checkPage(gamePaths.at(-1).split('/').slice(0, -1).join('/'), 'devices');
}
for (const path of ['/not-a-game', '/not-a-game/fps-checker', '/free-fire/devices/not-a-brand', '/call-of-duty-mobile/devices/not-a-brand/poco-x6-pro-5g', '/free-fire/devices/samsung/not-a-model']) {
  const response = await fetch(`${base}${path}`);
  const html = await response.text();
  // Cache Components can stream the shell before notFound, giving 200 + noindex.
  assert(response.status === 404 || html.includes('name="robots" content="noindex"'), `${path} should be not found`);
  assert(!html.includes('graphics results'), 'Invalid pair must not render another brand’s device');
  checks++;
}
const sitemap = await fetch(`${base}/games/sitemap.xml`);
assert(sitemap.headers.get('content-type').includes('xml'));
assert.equal((await sitemap.text()).match(/<loc>/g).length, paths.length);
checks++;
console.log(`PASS: ${checks} production route checks, including on-demand device pages, old PUBG routes, canonical URLs, invalid routes and sitemap delivery.`);
