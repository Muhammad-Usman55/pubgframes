import type { DeviceInfo } from '@/types/device';
import type { RelatedGuideLink, RecommendedSettingItem } from './devicePageInsights';
import { getGame, GAME_DETAIL_META, type GameSlug } from './games';
import {
  getDeviceGameMaxFps,
  getGamePerformance,
  getGameThermalThrottledFps
} from './gamePerformance';
import { getGuidesForGame } from '@/data/guides';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { formatBenchmarkSource } from './siteConfig';

export interface GameDeviceFaqItem {
  question: string;
  answer: string;
}

export interface PeerComparisonNote {
  name: string;
  slugUrl: string;
  relationship: 'Same Brand' | 'Same Performance Tier';
  deltaText: string;
}

export interface GameDeviceInsights {
  displayName: string;
  headlineBadge: string;
  summaryVerdict: string;
  dataBasisLabel: string;
  provenanceNote: string;
  bottleneckLabel: string;
  thermalSummary: string;
  batterySummary: string;
  limitations: string[];
  peerComparisons: PeerComparisonNote[];
  recommendedSettings: RecommendedSettingItem[];
  analysisParagraphs: string[];
  faqs: GameDeviceFaqItem[];
  sameBrandPeers: DeviceInfo[];
  similarTierPeers: DeviceInfo[];
  recommendedGuides: RelatedGuideLink[];
}

interface EstimatedGameProfile {
  workloadDescription: string;
  presetTip: string;
  needsGyro: boolean;
  needsHighRam: boolean;
  gameMaxCap: number;
  targetFpsLabel: (fps: number) => string;
  secondarySettingLabel: string;
  secondarySettingValue: string;
  secondarySettingDetail: string;
  extraFaqQuestion: (name: string) => string;
  extraFaqAnswer: (name: string, displayHz: number, cooling: string) => string;
}

const ESTIMATED_GAME_PROFILES: Record<Exclude<GameSlug, 'pubg-mobile' | 'call-of-duty-mobile'>, EstimatedGameProfile> = {
  'free-fire': {
    workloadDescription: 'fast Battle Royale matches in standard Free Fire (excluding Free Fire MAX)',
    presetTip: 'Smooth or Standard settings prioritize instant drag-headshot touch response and battery endurance.',
    needsGyro: false,
    needsHighRam: false,
    gameMaxCap: 60,
    targetFpsLabel: (fps) => (fps >= 50 ? 'High FPS On (60)' : 'Normal FPS'),
    secondarySettingLabel: 'Shadow & Filter',
    secondarySettingValue: 'Shadow Off · Bright',
    secondarySettingDetail: 'Removes GPU shadow overhead while improving distant silhouette visibility.',
    extraFaqQuestion: (name) => `Does this Free Fire estimate cover Free Fire MAX on ${name}?`,
    extraFaqAnswer: () =>
      'No — these hardware estimates model standard Free Fire only. Free Fire MAX adds higher-resolution textures and effects that consume more GPU power and battery.'
  },
  'blood-strike': {
    workloadDescription: 'fast-paced Battle Royale and Squad Fight matches in Blood Strike',
    presetTip: 'Low or Medium graphics keep frame pacing crisp for sliding, ADS transitions, and 120Hz responsiveness.',
    needsGyro: true,
    needsHighRam: false,
    gameMaxCap: 120,
    targetFpsLabel: (fps) => (fps >= 100 ? 'Ultra (120 FPS)' : fps >= 80 ? 'Extreme (90 FPS)' : fps >= 55 ? 'High (60 FPS)' : 'Medium'),
    secondarySettingLabel: 'FOV & Post-Processing',
    secondarySettingValue: 'Shadows Off · High FOV',
    secondarySettingDetail: 'Maximizes close-range situational awareness while keeping GPU temperatures lower.',
    extraFaqQuestion: (name) => `Can ${name} run 90 or 120 FPS in Blood Strike?`,
    extraFaqAnswer: (name, displayHz) =>
      displayHz >= 90
        ? `Blood Strike scales cleanly on ${displayHz}Hz panels; exact high-refresh toggles depend on official client unlocks.`
        : `${name} uses a ${displayHz}Hz display, capping visible frame presentation around ${displayHz} FPS.`
  },
  'arena-breakout': {
    workloadDescription: 'tactical extraction raids with dense foliage and interior lighting in Arena Breakout',
    presetTip: 'Balanced graphics with Shadows off prevent stutters when scoping across Farm, Valley, and Armory compounds.',
    needsGyro: true,
    needsHighRam: true,
    gameMaxCap: 90,
    targetFpsLabel: (fps) => (fps >= 80 ? '90 FPS Target' : fps >= 55 ? '60 FPS Target' : '40 FPS Target'),
    secondarySettingLabel: 'Lite Client & Shadows',
    secondarySettingValue: 'Shadows Off · Anti-Aliasing Low',
    secondarySettingDetail: 'Reduces RAM spikes and shader hitches during multi-squad compound raids.',
    extraFaqQuestion: (name) => `How much RAM does Arena Breakout need to stay smooth on ${name}?`,
    extraFaqAnswer: (name, _hz, cooling) =>
      `Arena Breakout benefits strongly from 6GB+ RAM on ${name} paired with ${cooling} to avoid stutters in multi-floor interiors.`
  },
  'standoff-2': {
    workloadDescription: 'competitive 5v5 defuse and ranked matches in Standoff 2',
    presetTip: 'Very Low or Low shader detail keeps touch-to-photon latency tight on high-refresh screens.',
    needsGyro: true,
    needsHighRam: false,
    gameMaxCap: 120,
    targetFpsLabel: (fps) => (fps >= 110 ? '120 FPS Target' : fps >= 80 ? '90 FPS Target' : '60 FPS Target'),
    secondarySettingLabel: 'Shader & Anisotropic',
    secondarySettingValue: 'Low Detail · 2x Anisotropic',
    secondarySettingDetail: 'Keeps long-angle peeks sharp without overloading mobile GPU fill rate.',
    extraFaqQuestion: (name) => `Does ${name} benefit from 120 FPS in Standoff 2?`,
    extraFaqAnswer: (name, displayHz) =>
      displayHz >= 90
        ? `With a ${displayHz}Hz panel on ${name}, raising the frame target up to your screen refresh noticeably reduces motion blur during fast flick shots.`
        : `${name} has a ${displayHz}Hz panel, so visual motion tops out at ${displayHz} refreshes per second.`
  },
  'critical-ops': {
    workloadDescription: 'ranked 5v5 tactical defuse gunfights in Critical Ops',
    presetTip: 'Low or Medium textures with Particles Low stabilize frame times when multiple smoke grenades pop.',
    needsGyro: true,
    needsHighRam: false,
    gameMaxCap: 120,
    targetFpsLabel: (fps) => (fps >= 110 ? '120 FPS Target' : fps >= 80 ? '90 FPS Target' : '60 FPS Target'),
    secondarySettingLabel: 'Particles & Shadows',
    secondarySettingValue: 'Particles Low · Tracer On',
    secondarySettingDetail: 'Minimizes frame dips during simultaneous site utility executes.',
    extraFaqQuestion: (name) => `Is ${name} suited for competitive Critical Ops ranked play?`,
    extraFaqAnswer: (name, displayHz, cooling) =>
      `${name} pairs a ${displayHz}Hz screen with ${cooling} for steady crosshair control and consistent peek frame times.`
  },
  'fortnite-mobile': {
    workloadDescription: 'Unreal Engine Battle Royale matches and late-circle build fights in Fortnite Mobile',
    presetTip: 'Low graphics paired with 75–85% 3D Resolution keep Unreal Engine shader stalls down.',
    needsGyro: true,
    needsHighRam: true,
    gameMaxCap: 90,
    targetFpsLabel: (fps) => (fps >= 80 ? '90 FPS Mode' : fps >= 55 ? '60 FPS Mode' : '30 FPS Mode'),
    secondarySettingLabel: '3D Resolution & Textures',
    secondarySettingValue: '75–85% 3D Res · Low Textures',
    secondarySettingDetail: 'Reduces Unreal Engine fill-rate heat and late-zone memory thrashing.',
    extraFaqQuestion: (name) => `Why does Fortnite Mobile demand 6GB+ RAM and strong cooling on ${name}?`,
    extraFaqAnswer: (_name, _hz, cooling) =>
      `Fortnite streams full Unreal Engine assets on mobile; 6GB+ RAM alongside ${cooling} prevents rapid throttling during moving final zones.`
  },
  'genshin-impact': {
    workloadDescription: 'open-world exploration, elemental bursts, and Spiral Abyss combat in Genshin Impact',
    presetTip: 'Lowest/Low graphics with Motion Blur Off slows down thermal dimming during 30-minute exploration.',
    needsGyro: false,
    needsHighRam: true,
    gameMaxCap: 60,
    targetFpsLabel: (fps) => (fps >= 55 ? '60 FPS Mode' : fps >= 40 ? '45 FPS Mode' : '30 FPS Mode'),
    secondarySettingLabel: 'Motion Blur & Bloom',
    secondarySettingValue: 'Motion Blur Off · Shadows Low',
    secondarySettingDetail: 'Cuts heavy post-processing draw calls in dense Natlan and Fontaine zones.',
    extraFaqQuestion: (name) => `Does Genshin Impact heat up ${name} when locked at 60 FPS?`,
    extraFaqAnswer: (name, _hz, cooling) =>
      `Sustained 60 FPS loads mobile GPUs heavily. ${name} uses ${cooling}; lowering Shadows and Render Resolution noticeably extends throttle-free runtime.`
  },
  'honkai-star-rail': {
    workloadDescription: 'turn-based Ultimate animations and dense Penacony/Amphoreus hubs in Honkai Star Rail',
    presetTip: 'Low or Medium Render Quality preserves clean battle visuals while limiting SoC heat.',
    needsGyro: false,
    needsHighRam: true,
    gameMaxCap: 60,
    targetFpsLabel: (fps) => (fps >= 55 ? '60 FPS Mode' : '30 FPS Mode'),
    secondarySettingLabel: 'Render Quality & Light',
    secondarySettingValue: '0.8x Render · Bloom Low',
    secondarySettingDetail: 'Reduces battery drain in high-density city maps and extended auto-farming.',
    extraFaqQuestion: (name) => `Should you play Honkai Star Rail at 30 FPS or 60 FPS on ${name}?`,
    extraFaqAnswer: (name, _hz, cooling) =>
      `60 FPS makes combat and camera exploration much smoother; if ${name} warms up under ${cooling}, lowering Shadows and Reflection Quality steadies thermals.`
  },
  'mobile-legends-bang-bang': {
    workloadDescription: '5v5 Land of Dawn ranked lanes and heavy late-game Lord fights in Mobile Legends: Bang Bang',
    presetTip: 'Smooth or Medium graphics with Outline Off stop teamfight dips at 90–120Hz Refresh Rate.',
    needsGyro: false,
    needsHighRam: false,
    gameMaxCap: 120,
    targetFpsLabel: (fps) => (fps >= 110 ? 'Ultra (120 FPS)' : fps >= 80 ? 'Super (90 FPS)' : fps >= 55 ? 'High (60 FPS)' : 'Normal'),
    secondarySettingLabel: 'Shadow & HD Mode',
    secondarySettingValue: 'Shadows Off · HD Mode Off',
    secondarySettingDetail: 'Prevents frame drops when all ten heroes cast ultimates together around Lord.',
    extraFaqQuestion: (name) => `Can ${name} run Ultra 120 FPS Refresh Rate in Mobile Legends?`,
    extraFaqAnswer: (name, displayHz) =>
      displayHz >= 90
        ? `${name} has a ${displayHz}Hz panel; unlocking Super (90 FPS) or Ultra (120 FPS) Refresh Rate depends on both GPU headroom and Moonton device whitelisting.`
        : `${name} uses a ${displayHz}Hz screen, capping maximum displayed frames at ${displayHz} FPS.`
  },
  'league-of-legends-wild-rift': {
    workloadDescription: '5v5 Wild Rift lanes, Dragon skirmishes, and skillshot combos in League of Legends: Wild Rift',
    presetTip: 'Low or Medium Graphics with Post-Processing Off minimizes shader hitches when ultimates overlap.',
    needsGyro: false,
    needsHighRam: true,
    gameMaxCap: 120,
    targetFpsLabel: (fps) => (fps >= 110 ? '120 FPS' : fps >= 80 ? '90 FPS' : fps >= 55 ? '60 FPS' : '30 FPS'),
    secondarySettingLabel: 'Post-Processing & Resolution',
    secondarySettingValue: 'Post-Proc Off · Medium Res',
    secondarySettingDetail: 'Lowers GPU fill-rate load in Baron fights while keeping ability telegraphs sharp.',
    extraFaqQuestion: (name) => `Does ${name} support 90 FPS or 120 FPS in Wild Rift?`,
    extraFaqAnswer: (name, displayHz, cooling) =>
      `Running 90 or 120 FPS cleanly in Wild Rift needs a high-refresh screen (${displayHz}Hz on ${name}), official Riot unlock support, and steady cooling (${cooling}).`
  },
  'pokemon-unite': {
    workloadDescription: '5v5 Aeos arena battles and final-minute Rayquaza clashes in Pokémon UNITE',
    presetTip: 'Lowest or Low Graphics Quality keeps Unity effects smooth when Unite Moves overlap.',
    needsGyro: false,
    needsHighRam: false,
    gameMaxCap: 60,
    targetFpsLabel: (fps) => (fps >= 50 ? 'High (60 FPS)' : 'Medium / Low'),
    secondarySettingLabel: 'Frame Rate & Effects',
    secondarySettingValue: 'Frame Rate High · Low Effects',
    secondarySettingDetail: 'Locks steady 60 FPS response during crowded final-stretch scoring pushes.',
    extraFaqQuestion: (name) => `Is Pokémon UNITE capped at 60 FPS on ${name}?`,
    extraFaqAnswer: (name, displayHz) =>
      `Yes. The mobile client for Pokémon UNITE caps at High Frame Rate (60 FPS) even on ${displayHz}Hz displays like ${name}.`
  }
};

function parseMinRamGb(ramOptions: string[]): number {
  const vals = ramOptions
    .map((v) => {
      const n = Number.parseFloat(v);
      return /mb/i.test(v) ? n / 1024 : n;
    })
    .filter((n) => Number.isFinite(n) && n > 0);
  return vals.length > 0 ? Math.min(...vals) : 0;
}

function isTabletFormFactor(device: DeviceInfo, displayName: string): boolean {
  if (/(ipad|galaxy tab|xiaomi pad|redmi pad|oneplus pad|legion tab|nova|matepad|surface|shield tablet)/i.test(displayName)) {
    return true;
  }
  const m = device.screenSize.match(/(\d+(?:\.\d+)?)/);
  return Boolean(m && Number(m[1]) >= 8.3 && !/fold|mate xt/i.test(displayName));
}

function classifyCooling(coolingSystem: string): 'active' | 'vapor' | 'passive' {
  const c = coolingSystem.toLowerCase();
  if (c.includes('fan') || c.includes('active') || c.includes('gamecool') || c.includes('ice')) return 'active';
  if (c.includes('vapor') || c.includes('vc') || c.includes('liquid') || c.includes('cryo')) return 'vapor';
  return 'passive';
}

type GamePeerIndex = {
  byBrand: Map<string, DeviceInfo[]>;
  byPopularity: DeviceInfo[];
};

const GAME_PEER_INDEX_CACHE = new WeakMap<DeviceInfo[], GamePeerIndex>();

function getGamePeerIndex(allDevices: DeviceInfo[]): GamePeerIndex {
  const cached = GAME_PEER_INDEX_CACHE.get(allDevices);
  if (cached) return cached;

  const byBrand = new Map<string, DeviceInfo[]>();
  for (const candidate of allDevices) {
    const bucket = byBrand.get(candidate.brandSlug);
    if (bucket) bucket.push(candidate);
    else byBrand.set(candidate.brandSlug, [candidate]);
  }
  const byPopularity = [...allDevices].sort((a, b) => a.popularityRank - b.popularityRank);

  const index: GamePeerIndex = { byBrand, byPopularity };
  GAME_PEER_INDEX_CACHE.set(allDevices, index);
  return index;
}

function getPeerDevices(
  device: DeviceInfo,
  allDevices: DeviceInfo[]
): { sameBrandPeers: DeviceInfo[]; similarTierPeers: DeviceInfo[] } {
  const { byBrand, byPopularity } = getGamePeerIndex(allDevices);

  const brandCandidates = byBrand.get(device.brandSlug) ?? [];
  const brandTop: Array<{ device: DeviceInfo; yearDiff: number }> = [];
  for (const candidate of brandCandidates) {
    if (candidate.id === device.id) continue;
    const yearDiff = Math.abs(candidate.releaseYear - device.releaseYear);
    const isBetter = (entry: { device: DeviceInfo; yearDiff: number }) =>
      yearDiff < entry.yearDiff ||
      (yearDiff === entry.yearDiff && candidate.overallGamingRating > entry.device.overallGamingRating);

    if (brandTop.length >= 4 && !isBetter(brandTop[brandTop.length - 1])) continue;
    let insertIdx = brandTop.length;
    for (let i = 0; i < brandTop.length; i++) {
      if (isBetter(brandTop[i])) {
        insertIdx = i;
        break;
      }
    }
    brandTop.splice(insertIdx, 0, { device: candidate, yearDiff });
    if (brandTop.length > 4) brandTop.pop();
  }

  const similarTierPeers: DeviceInfo[] = [];
  for (const candidate of byPopularity) {
    if (
      candidate.brandSlug !== device.brandSlug &&
      candidate.id !== device.id &&
      Math.abs(candidate.overallGamingRating - device.overallGamingRating) <= 0.6
    ) {
      similarTierPeers.push(candidate);
      if (similarTierPeers.length === 4) break;
    }
  }

  return {
    sameBrandPeers: brandTop.map((entry) => entry.device),
    similarTierPeers
  };
}

function buildPeerComparisons(
  device: DeviceInfo,
  gameSlug: GameSlug,
  baseFps: number | null,
  sameBrandPeers: DeviceInfo[],
  similarTierPeers: DeviceInfo[]
): PeerComparisonNote[] {
  const results: PeerComparisonNote[] = [];
  const candidates: Array<{ peer: DeviceInfo; rel: PeerComparisonNote['relationship'] }> = [
    ...sameBrandPeers.slice(0, 2).map((peer) => ({ peer, rel: 'Same Brand' as const })),
    ...similarTierPeers.slice(0, 2).map((peer) => ({ peer, rel: 'Same Performance Tier' as const }))
  ];

  const game = getGame(gameSlug)!;
  for (const { peer, rel } of candidates) {
    const peerFps = getDeviceGameMaxFps(peer, gameSlug);
    const peerName = formatDeviceName(peer.brand, peer.model);
    let deltaText = '';
    if (baseFps !== null && baseFps > 0 && peerFps > 0) {
      const diff = peerFps - baseFps;
      if (Math.abs(diff) <= 3) {
        deltaText = `Matches around ${peerFps} FPS (${peer.displayRefreshRate}Hz panel, ${peer.batteryCapacity.toLocaleString()} mAh vs ${device.batteryCapacity.toLocaleString()} mAh)`;
      } else if (diff > 0) {
        deltaText = `Targets +${diff} FPS higher (${peerFps} FPS) with ${peer.chipset} and ${peer.coolingSystem}`;
      } else {
        deltaText = `Sits ${Math.abs(diff)} FPS lower (${peerFps} FPS) on ${peer.chipset} in ${game.shortName}`;
      }
    } else {
      deltaText = `${peer.chipset} · ${peer.displayRefreshRate}Hz · ${peer.batteryCapacity.toLocaleString()} mAh`;
    }

    const slugUrl =
      gameSlug === 'pubg-mobile'
        ? `/devices/${peer.brandSlug}/${peer.slug}`
        : `/${gameSlug}/devices/${peer.brandSlug}/${peer.slug}`;

    results.push({ name: peerName, slugUrl, relationship: rel, deltaText });
  }
  return results;
}

/** Generates multi-dimensional hardware analysis, provenance, bottlenecks, limitations, and FAQ per game/device page. */
export function buildGameDeviceInsights(
  device: DeviceInfo,
  gameSlug: GameSlug,
  allDevices: DeviceInfo[]
): GameDeviceInsights {
  const game = getGame(gameSlug)!;
  const meta = GAME_DETAIL_META[gameSlug];
  const displayName = formatDeviceName(device.brand, device.model);
  const { sameBrandPeers, similarTierPeers } = getPeerDevices(device, allDevices);
  const minRamGb = parseMinRamGb(device.ramOptions);
  const ramText = device.ramOptions.length > 0 ? device.ramOptions.join(' / ') : 'listed RAM';
  const antutuText = device.antutuScore ? `${device.antutuScore.toLocaleString()} AnTuTu` : 'unspecified AnTuTu';
  const isHardwareGyro = device.gyroscope.toLowerCase().includes('hardware');
  const coolingClass = classifyCooling(device.coolingSystem);
  const isTablet = isTabletFormFactor(device, displayName);

  const recommendedGuides: RelatedGuideLink[] = getGuidesForGame(gameSlug).map((guide) => ({
    slug: guide.slug,
    title: guide.title,
    category: guide.category,
    readTime: guide.readTime
  }));

  const primaryMode = game.modes[0];
  const lowPreset = game.presets[0];
  const highPreset = game.presets[game.presets.length - 1];
  const lowPerf = getGamePerformance(device, gameSlug, lowPreset, primaryMode);
  const highPerf = getGamePerformance(device, gameSlug, highPreset, primaryMode);

  const isPubg = gameSlug === 'pubg-mobile';
  const isMissingData = !isPubg && lowPerf.fps === null;
  const isPubgUnsupported = isPubg && Boolean(device.isUnsupportedHardware || device.maxSupportedFps === 0);

  // Provenance labeling distinguishing catalog verification vs modeled estimate vs manufacturer specs
  const hasCommunitySource = /community/i.test(device.benchmarkSource);
  const dataBasisLabel = isPubg
    ? isPubgUnsupported
      ? 'Catalog-Verified Unsupported Hardware'
      : hasCommunitySource
        ? 'Catalog-Verified Profile & Community Logs'
        : 'Catalog-Verified Device Profile'
    : isMissingData
      ? 'Insufficient Hardware Benchmark Metadata'
      : 'Hardware-Based FPS Model (Estimated)';

  const sourceLabel = formatBenchmarkSource(device.benchmarkSource);
  const provenanceNote = isPubg
    ? `Manufacturer specs (${device.chipset}, ${ramText}, ${device.displayRefreshRate}Hz, ${device.batteryCapacity} mAh) paired with cataloged PUBG Mobile preset verification (${sourceLabel}, updated ${device.benchmarkDate}).`
    : `Manufacturer specs (${device.chipset}, ${device.gpu}, ${ramText}, ${device.displayRefreshRate}Hz) combined with an uncalibrated Hardware-Based FPS model (${antutuText}, graphics scaling, and mode load). Not an official ${meta.publisher} developer whitelist or hardware frame capture.`;

  // Thermal 30m & 60m curves
  const curve30 = getGameThermalThrottledFps(lowPerf.fps, lowPerf.thermalRisk, 30);
  const curve60 = getGameThermalThrottledFps(lowPerf.fps, lowPerf.thermalRisk, 60);
  const drainHr = lowPerf.batteryDrainPerHour;
  const estHours = drainHr && drainHr > 0 ? (100 / drainHr).toFixed(1) : null;
  const mahPer30m = drainHr ? Math.round((device.batteryCapacity * (drainHr / 100)) * 0.5) : null;

  const thermalSummary =
    lowPerf.fps === null || lowPerf.fps === 0
      ? `${displayName} uses ${device.coolingSystem}; thermal scaling cannot be projected accurately without active 3D gameplay support.`
      : curve30.throttlingPercent === 0
        ? `${device.coolingSystem} keeps ${lowPreset} thermal load ${lowPerf.thermalRisk?.toLowerCase()} (~${curve30.temperature}°C at 30m, ~${curve60.temperature}°C at 60m), holding near its full ${curve30.throttledFps} FPS baseline.`
        : `Over a continuous 30-minute match under ${device.coolingSystem}, chassis temperatures approach ~${curve30.temperature}°C with an estimated ${curve30.throttlingPercent}% thermal step-down (from ${lowPerf.fps} FPS to ~${curve30.throttledFps} FPS; ~${curve60.throttledFps} FPS at 60m).`;

  const batterySummary =
    estHours && drainHr
      ? `At ~${drainHr}%/hr draw on ${lowPreset} graphics, the ${device.batteryCapacity.toLocaleString()} mAh battery delivers ~${estHours} hours of continuous ${game.shortName} play (~${mahPer30m?.toLocaleString()} mAh per 30-minute session).`
      : `Battery capacity is ${device.batteryCapacity.toLocaleString()} mAh; hourly gaming drain scales with screen brightness, cellular signal, and preset choice.`;

  // Bottleneck classification (unique diagnostic angle per device + game)
  let bottleneckLabel = 'Balanced Mid-Range Scaling';
  if (isPubgUnsupported || isMissingData) {
    bottleneckLabel = 'Insufficient SoC / Metadata Baseline';
  } else if (device.displayRefreshRate <= 60 && meta.maxEngineFps >= 90 && (device.antutuScore ?? 0) >= 650000) {
    bottleneckLabel = `Display Refresh Cap (${device.displayRefreshRate}Hz Screen)`;
  } else if (meta.maxEngineFps <= 60 && (device.antutuScore ?? 0) >= 900000) {
    bottleneckLabel = `${game.shortName} Engine Cap (${meta.maxEngineFps} FPS Max)`;
  } else if (minRamGb > 0 && minRamGb < 6 && ['arena-breakout', 'fortnite-mobile', 'genshin-impact', 'honkai-star-rail', 'league-of-legends-wild-rift'].includes(gameSlug)) {
    bottleneckLabel = `Memory Headroom (${minRamGb}GB Base RAM)`;
  } else if (coolingClass === 'passive' && (lowPerf.thermalRisk === 'High' || (lowPerf.fps ?? 0) >= 90)) {
    bottleneckLabel = 'Sustained Thermal Dissipation';
  } else if (coolingClass === 'active' || ((lowPerf.stability ?? 0) >= 93 && (lowPerf.fps ?? 0) >= 90)) {
    bottleneckLabel = 'High-Refresh Sustained Headroom';
  } else if ((lowPerf.fps ?? 0) >= meta.maxEngineFps * 0.9) {
    bottleneckLabel = 'High-Preset GPU Shader Scaling';
  } else {
    bottleneckLabel = 'SoC GPU Compute Ceiling';
  }

  // Device-specific limitations tailored strictly to real attributes
  const limitations: string[] = [];
  if (isPubgUnsupported) {
    limitations.push(`Falls below PUBG Mobile’s 64-bit ARMv8 and 3GB+ RAM stability baseline.`);
  }
  if (isMissingData) {
    limitations.push(`Missing catalog AnTuTu benchmark score prevents automated ${game.name} FPS estimation.`);
  }
  const needsGyroGame =
    gameSlug === 'pubg-mobile' ||
    gameSlug === 'call-of-duty-mobile' ||
    ESTIMATED_GAME_PROFILES[gameSlug as Exclude<GameSlug, 'pubg-mobile' | 'call-of-duty-mobile'>]?.needsGyro;
  if (needsGyroGame && !isHardwareGyro) {
    limitations.push(`${device.gyroscope} lacks dedicated MEMS responsiveness, causing aim lag or drift on continuous tilt recoil control.`);
  }
  if (device.displayRefreshRate <= 60 && meta.maxEngineFps > 60) {
    limitations.push(`The ${device.displayRefreshRate}Hz display caps visible smoothness at ${device.displayRefreshRate} FPS even when ${game.shortName} supports ${meta.maxEngineFps} FPS.`);
  }
  if (meta.maxEngineFps <= 60 && device.displayRefreshRate >= 90) {
    limitations.push(`Although ${displayName} has a ${device.displayRefreshRate}Hz panel, ${game.name} caps standard mobile matches at ${meta.maxEngineFps} FPS.`);
  }
  if (minRamGb > 0 && minRamGb < 6 && ['arena-breakout', 'fortnite-mobile', 'genshin-impact', 'honkai-star-rail', 'league-of-legends-wild-rift'].includes(gameSlug)) {
    limitations.push(`Entry ${minRamGb}GB RAM variants can hitch when switching zones or keeping voice/chat apps open alongside ${game.shortName}.`);
  }
  if (coolingClass === 'passive' && !isUnsupportedOrNull(lowPerf.fps) && (lowPerf.thermalRisk === 'High' || (lowPerf.fps ?? 0) >= 60)) {
    limitations.push(`Uses passive cooling (${device.coolingSystem}); hot environments (>30°C) or charging while playing will trigger earlier clock step-downs.`);
  }
  if (isTablet) {
    limitations.push(`Larger ${device.screenSize} tablet chassis improves HUD spacing and cooling area, but increases wrist weight during full-gyro play.`);
  }
  if (highPerf.fps !== null && lowPerf.fps !== null && lowPerf.fps > 0 && highPerf.fps < lowPerf.fps * 0.72) {
    limitations.push(`Stepping up from ${lowPreset} (${lowPerf.fps} FPS) to ${highPreset} (${highPerf.fps} FPS) sacrifices ${lowPerf.fps - highPerf.fps} FPS and spikes heat.`);
  }
  if (limitations.length === 0) {
    limitations.push(`Actual unlocked frame-rate sliders depend on regional firmware builds and official ${meta.publisher} device whitelists.`);
  }

  const peerComparisons = buildPeerComparisons(device, gameSlug, lowPerf.fps, sameBrandPeers, similarTierPeers);
  const refreshScanMs = (1000 / Math.max(30, device.displayRefreshRate)).toFixed(1);
  const lowFrameTimeMs = lowPerf.fps && lowPerf.fps > 0 ? (1000 / lowPerf.fps).toFixed(1) : null;
  const panelFitNote =
    lowPerf.fps && lowPerf.fps > 0
      ? device.displayRefreshRate > lowPerf.fps
        ? `Your ${device.displayRefreshRate}Hz ${device.screenSize} panel (${refreshScanMs} ms scan interval) has headroom above this ${lowPerf.fps} FPS output.`
        : `This ${lowPerf.fps} FPS target saturates the ${device.displayRefreshRate}Hz ${device.screenSize} panel (${refreshScanMs} ms refresh window) for synchronized motion.`
      : `Display scan interval sits at ${refreshScanMs} ms on the ${device.displayRefreshRate}Hz ${device.screenSize} panel.`;
  const ramSessionNote =
    minRamGb > 0 && minRamGb < 6
      ? `On ${ramText} variants, close background launchers and social overlays before queuing so asset streaming stays stutter-free.`
      : `With ${ramText}, memory capacity supports background voice chat cleanly without starving ${game.shortName} texture streaming.`;

  // Build game-specific analysis paragraphs without generic cookie-cutter clones
  let headlineBadge = lowPerf.fps === null ? 'Estimate N/A' : `${lowPerf.fps} FPS Est.`;
  let summaryVerdict = '';
  let recommendedSettings: RecommendedSettingItem[] = [];
  let analysisParagraphs: string[] = [];
  let faqs: GameDeviceFaqItem[] = [];

  if (gameSlug === 'call-of-duty-mobile') {
    const mpLow = lowPerf;
    const mpHigh = getGamePerformance(device, 'call-of-duty-mobile', 'High', 'Multiplayer');
    const brLow = getGamePerformance(device, 'call-of-duty-mobile', 'Low', 'Battle Royale');

    headlineBadge = mpLow.fps === null ? 'Estimate N/A' : `${mpLow.fps} FPS MP`;
    summaryVerdict =
      mpLow.fps === null
        ? `${displayName} lacks sufficient AnTuTu or RAM metadata for a reliable Call of Duty Mobile hardware estimate.`
        : `Modeled around ${mpLow.fps} FPS (${mpLow.min}–${mpLow.max} FPS) in 5v5 Multiplayer and ${brLow.fps ?? mpLow.fps} FPS in Battle Royale on Low graphics (${device.displayRefreshRate}Hz ${device.screenSize}).`;

    analysisParagraphs =
      mpLow.fps === null
        ? [
            `${displayName} runs ${device.chipset} with ${ramText} and ${device.displayRefreshRate}Hz screen, but lacks catalog benchmark metadata for automated Call of Duty Mobile FPS projection.`
          ]
        : [
            `Primary bottleneck classification: ${bottleneckLabel}. In compact 5v5 Multiplayer maps, ${displayName} (${device.chipset}, ${ramText}) projects ${mpLow.fps} FPS (${mpLow.min}–${mpLow.max} FPS range, ~${(1000 / Math.max(1, mpLow.fps)).toFixed(1)} ms avg frame time) at Low quality with ${mpLow.stability}% stability. Moving to 100-player Battle Royale drops headroom to roughly ${brLow.fps ?? mpLow.fps} FPS due to continuous terrain streaming. ${panelFitNote}`,
            `${mpHigh.fps ? `Raising graphics to High shifts Multiplayer output to ~${mpHigh.fps} FPS (${mpHigh.thermalRisk?.toLowerCase()} thermal risk), whereas Low keeps fast hardpoint rotations and smoke fights crisp.` : `Staying on Low presets minimizes shader load in ranked matches.`} ${thermalSummary}`,
            `${batterySummary} Aiming input relies on ${device.gyroscope}${isHardwareGyro ? ', which handles rapid ADS tracking cleanly' : ' (consider thumb ADS over always-on gyro due to sensor lag)'}. ${ramSessionNote}`
          ];

    recommendedSettings =
      mpLow.fps === null
        ? [{ label: 'Estimate Status', value: 'Unavailable', detail: 'Missing AnTuTu or RAM specs in catalog for automated modeling.' }]
        : [
            {
              label: 'Multiplayer Graphics & FPS',
              value: `Low · ${mpLow.fps >= 90 ? 'Ultra (120)' : mpLow.fps >= 55 ? 'Max (60)' : 'High'}`,
              detail: `Modeled ${mpLow.fps} FPS (${mpLow.min}–${mpLow.max} FPS) with ${mpLow.stability}% stability.`
            },
            {
              label: 'Battle Royale Preset',
              value: `Low · ${brLow.fps && brLow.fps >= 55 ? 'Max / Very High' : 'High'}`,
              detail: `Estimated ${brLow.fps ?? mpLow.fps} FPS across Isolated & Blackout terrain.`
            },
            {
              label: 'Shader Preload & Effects',
              value: 'Bloom Off · Preload On',
              detail: 'Run CODM Shader Preload after season updates and disable Depth of Field.'
            },
            {
              label: 'Endurance & Gyroscope',
              value: estHours ? `~${estHours} hrs/charge` : `${device.batteryCapacity} mAh`,
              detail: `${device.gyroscope} & ${device.coolingSystem}.`
            }
          ];

    faqs = [
      {
        question: `What FPS is modeled for ${displayName} in COD Mobile MP vs BR?`,
        answer:
          mpLow.fps === null
            ? `Estimate unavailable due to missing AnTuTu metadata on ${displayName}.`
            : `Hardware modeling estimates ${mpLow.fps} FPS in Low Multiplayer and ${brLow.fps ?? mpLow.fps} FPS in Low Battle Royale on ${device.chipset} with ${ramText}.`
      },
      {
        question: `What limits ${displayName} most in Call of Duty Mobile?`,
        answer: `The main factor identified for ${displayName} is ${bottleneckLabel}. ${limitations[0]}`
      },
      {
        question: `How long does ${displayName} last in COD Mobile per charge?`,
        answer: batterySummary
      },
      {
        question: `Does ${displayName} throttle after 30 minutes of COD Mobile?`,
        answer: thermalSummary
      }
    ];

    return {
      displayName,
      headlineBadge,
      summaryVerdict,
      dataBasisLabel,
      provenanceNote,
      bottleneckLabel,
      thermalSummary,
      batterySummary,
      limitations,
      peerComparisons,
      recommendedSettings,
      analysisParagraphs,
      faqs,
      sameBrandPeers,
      similarTierPeers,
      recommendedGuides
    };
  }

  if (gameSlug === 'pubg-mobile') {
    const smooth = lowPerf;
    const hd = getGamePerformance(device, 'pubg-mobile', 'HD', 'Classic');
    headlineBadge = isPubgUnsupported ? 'Unsupported' : `${device.maxSupportedFps} FPS Max`;
    summaryVerdict = device.verdict;

    analysisParagraphs = isPubgUnsupported
      ? [
          `${displayName} runs ${device.chipset} with ${device.gpu} and ${ramText}, sitting below PUBG Mobile’s 64-bit / RAM baseline for reliable classic matches.`,
          `In this tier (${bottleneckLabel}), hot-drops and final-zone smokes cause severe stuttering even at Smooth graphics.`
        ]
      : [
          `Primary bottleneck classification: ${bottleneckLabel}. Pairing ${device.chipset} (${device.gpu}, ${ramText}) with a ${device.displayRefreshRate}Hz ${device.screenSize} screen delivers ${smooth.fps ?? device.maxSupportedFps} FPS on Smooth graphics (${smooth.min}–${smooth.max} FPS, ${smooth.stability}% stability, ~${(1000 / Math.max(1, smooth.fps ?? 30)).toFixed(1)} ms frame time). ${panelFitNote}`,
          `${hd.fps ? `Enabling HD presets lowers throughput to ${hd.fps} FPS while adding lighting shaders; competitive players stay on Smooth for faster target acquisition.` : `Presets above Smooth/Balanced remain restricted on this chipset to control GPU thermals.`} ${thermalSummary}`,
          `${batterySummary} Gyroscope control relies on ${device.gyroscope}, where ${isHardwareGyro ? 'low-latency MEMS hardware supports full always-on recoil compensation' : 'software emulation favors thumb ADS or scope-on tuning'}. ${ramSessionNote}`
        ];

    recommendedSettings = isPubgUnsupported
      ? [{ label: 'Playability Status', value: 'Unsupported Hardware', detail: 'Below PUBG Mobile 64-bit / RAM baseline for reliable classic matches.' }]
      : [
          { label: 'Graphics & Frame Rate', value: `Smooth · ${device.maxSupportedFps} FPS`, detail: `Averages ${smooth.fps} FPS (${smooth.min}–${smooth.max} FPS, ${smooth.stability}% stability).` },
          { label: 'Style & Shadows', value: 'Colorful · Shadows Off', detail: 'Improves enemy visibility in foliage and keeps frame pacing steadier.' },
          { label: 'Battery Session Life', value: estHours ? `~${estHours} hrs` : `${device.batteryCapacity} mAh`, detail: batterySummary },
          { label: 'Gyroscope & Cooling', value: device.gyroscope, detail: `${device.coolingSystem}.` }
        ];

    faqs = [
      {
        question: `What is the max PUBG Mobile FPS on ${displayName}?`,
        answer: isPubgUnsupported
          ? `${displayName} is hardware-unsupported for reliable PUBG Mobile play.`
          : `${displayName} supports up to ${device.maxSupportedFps} FPS in PUBG Mobile under Smooth graphics (${smooth.fps} FPS average, ${smooth.min}–${smooth.max} FPS range).`
      },
      {
        question: `Does ${displayName} throttle over 30–60 minutes in PUBG Mobile?`,
        answer: thermalSummary
      },
      {
        question: `How long does ${displayName} battery last in PUBG Mobile?`,
        answer: batterySummary
      },
      {
        question: `What are the main gaming limitations of ${displayName}?`,
        answer: limitations.join(' ')
      }
    ];

    return {
      displayName,
      headlineBadge,
      summaryVerdict,
      dataBasisLabel,
      provenanceNote,
      bottleneckLabel,
      thermalSummary,
      batterySummary,
      limitations,
      peerComparisons,
      recommendedSettings,
      analysisParagraphs,
      faqs,
      sameBrandPeers,
      similarTierPeers,
      recommendedGuides
    };
  }

  // Unified hardware-driven narrative across the remaining 11 titles (non-identical diagnostics)
  const profile = ESTIMATED_GAME_PROFILES[gameSlug];
  headlineBadge = lowPerf.fps === null ? 'Estimate N/A' : `${lowPerf.fps} FPS Est.`;
  summaryVerdict =
    lowPerf.fps === null
      ? `${displayName} lacks catalog AnTuTu metadata required for an automated ${game.name} FPS estimate.`
      : `Modeled at ${lowPerf.fps} FPS (${lowPerf.min}–${lowPerf.max} FPS, ${lowPerf.stability}% stability) on ${lowPreset} and ${highPerf.fps ?? lowPerf.fps} FPS on ${highPreset} in ${game.name}.`;

  recommendedSettings =
    lowPerf.fps === null
      ? [{ label: 'Estimate Status', value: 'Metadata Pending', detail: 'Catalog lacks AnTuTu benchmark score for automated modeling.' }]
      : [
          {
            label: 'Graphics Quality',
            value: game.presets.length > 1 && lowPerf.fps >= 55 ? `${lowPreset} or ${game.presets[1]}` : lowPreset,
            detail: `${lowPreset} models ${lowPerf.fps} FPS (${lowPerf.min}–${lowPerf.max} FPS, ${lowPerf.stability}% stability) for ${profile.workloadDescription}.`
          },
          {
            label: 'Frame Rate Target',
            value: profile.targetFpsLabel(lowPerf.fps),
            detail: `Calibrated for the ${device.displayRefreshRate}Hz screen (~${(1000 / Math.max(1, lowPerf.fps)).toFixed(1)}ms frame target).`
          },
          {
            label: profile.secondarySettingLabel,
            value: profile.secondarySettingValue,
            detail: profile.secondarySettingDetail
          },
          {
            label: 'Battery & Cooling Fit',
            value: estHours ? `~${estHours} hrs/charge` : `${device.batteryCapacity} mAh`,
            detail: `${device.coolingSystem} · ${drainHr ? `~${drainHr}%/hr draw` : 'battery draw varies'}.`
          }
        ];

  analysisParagraphs =
    lowPerf.fps === null
      ? [
          `${displayName} runs ${device.chipset} with ${ramText} and ${device.displayRefreshRate}Hz ${device.screenSize} panel, but lacks a verified AnTuTu benchmark entry in our catalog for automated ${game.name} modeling.`,
          `Because we avoid fabricated benchmark estimates without chipset throughput data, performance tiers for ${game.name} are marked unavailable until verified telemetry is added.`
        ]
      : [
          `Primary bottleneck classification: ${bottleneckLabel}. In ${profile.workloadDescription}, ${displayName} pairs ${device.chipset} (${device.gpu}, ${ramText}) with a ${device.displayRefreshRate}Hz display to project ${lowPerf.fps} FPS (${lowPerf.min}–${lowPerf.max} FPS range, ~${lowFrameTimeMs} ms frame pacing, ${lowPerf.stability}% stability) on ${lowPreset}. ${panelFitNote} ${profile.presetTip}`,
          `Switching up to ${highPreset} shifts the modeled output to ${highPerf.fps} FPS (${highPerf.min}–${highPerf.max} FPS, ${highPerf.thermalRisk?.toLowerCase()} thermal load) — a ${Math.max(0, (lowPerf.fps ?? 0) - (highPerf.fps ?? 0))} FPS trade-off for higher shadows and shaders. ${thermalSummary}`,
          `${batterySummary} ${ramSessionNote}${peerComparisons[0] ? ` Compared with sibling ${peerComparisons[0].name}: ${peerComparisons[0].deltaText}.` : ''}`
        ];

  faqs = [
    {
      question: `How much FPS does ${displayName} get in ${game.name}?`,
      answer:
        lowPerf.fps === null
          ? `Automated estimate unavailable because ${displayName} lacks catalog AnTuTu metadata.`
          : `Our hardware model estimates ${lowPerf.fps} FPS (${lowPerf.min}–${lowPerf.max} FPS) on ${lowPreset} graphics and ${highPerf.fps ?? lowPerf.fps} FPS on ${highPreset} in ${game.name}. ${provenanceNote}`
    },
    {
      question: `What is the main gaming limitation of ${displayName} in ${game.shortName}?`,
      answer: `Identified profile: ${bottleneckLabel}. ${limitations.join(' ')}`
    },
    {
      question: profile.extraFaqQuestion(displayName),
      answer: profile.extraFaqAnswer(displayName, device.displayRefreshRate, device.coolingSystem)
    },
    {
      question: `How long do ${displayName} battery and thermals hold in ${game.shortName}?`,
      answer: `${batterySummary} ${thermalSummary}`
    }
  ];

  return {
    displayName,
    headlineBadge,
    summaryVerdict,
    dataBasisLabel,
    provenanceNote,
    bottleneckLabel,
    thermalSummary,
    batterySummary,
    limitations,
    peerComparisons,
    recommendedSettings,
    analysisParagraphs,
    faqs,
    sameBrandPeers,
    similarTierPeers,
    recommendedGuides
  };
}

function isUnsupportedOrNull(val: number | null): boolean {
  return val === null || val <= 0;
}
