import { DeviceInfo, GraphicsTier } from '@/types/device';
import { getGameThermalThrottledFps } from '@/lib/gamePerformance';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { formatBenchmarkSource } from '@/lib/siteConfig';

export interface RecommendedSettingItem {
  label: string;
  value: string;
  detail: string;
}

export interface DeviceFaqItem {
  question: string;
  answer: string;
}

export interface RelatedGuideLink {
  slug: string;
  title: string;
  category: string;
  readTime: string;
}

export interface DevicePeerComparison {
  name: string;
  href: string;
  relationship: 'Same Brand' | 'Same FPS Tier';
  deltaText: string;
}

export interface DevicePageInsights {
  displayName: string;
  productCategory: 'Tablet' | 'Smartphone';
  dataBasisLabel: string;
  provenanceNote: string;
  bottleneckLabel: string;
  thermalSummary: string;
  batterySummary: string;
  limitations: string[];
  peerComparisons: DevicePeerComparison[];
  recommendedSettings: RecommendedSettingItem[];
  analysisParagraphs: string[];
  faqs: DeviceFaqItem[];
  sameBrandPeers: DeviceInfo[];
  sameTierPeers: DeviceInfo[];
  recommendedGuides: RelatedGuideLink[];
}

function detectTabletDevice(device: DeviceInfo, displayName: string): boolean {
  const lowerName = displayName.toLowerCase();
  if (/(ipad|galaxy tab|xiaomi pad|redmi pad|oneplus pad|legion tab|nova|matepad|surface)/i.test(lowerName)) {
    return true;
  }
  const sizeMatch = device.screenSize.match(/(\d+(?:\.\d+)?)/);
  if (sizeMatch && Number(sizeMatch[1]) >= 8.3 && !/fold|mate xt|z fold/i.test(lowerName)) {
    return true;
  }
  return false;
}

function getHigherTierSummary(device: DeviceInfo): string {
  const higherTiers: GraphicsTier[] = ['Balanced', 'HD', 'HDR', 'Ultra HD'];
  const supported = higherTiers
    .map((tier) => ({ tier, mode: device.graphicsModes[tier] }))
    .filter((entry) => entry.mode?.supported && entry.mode.estimatedFps > 0);

  if (supported.length === 0) {
    return 'Higher visual presets such as HD and HDR remain locked on this chipset to avoid severe thermal frame drops.';
  }

  return supported
    .map(
      ({ tier, mode }) =>
        `${tier} runs around ${mode.estimatedFps} FPS (${mode.thermalRisk.toLowerCase()} thermal load)`
    )
    .join(', while ')
    .concat('.');
}

type DevicePeerIndex = {
  byBrand: Map<string, DeviceInfo[]>;
  byFpsTier: Map<number, DeviceInfo[]>;
};

const DEVICE_PEER_INDEX_CACHE = new WeakMap<DeviceInfo[], DevicePeerIndex>();

function getDevicePeerIndex(allDevices: DeviceInfo[]): DevicePeerIndex {
  const cached = DEVICE_PEER_INDEX_CACHE.get(allDevices);
  if (cached) return cached;

  const byBrand = new Map<string, DeviceInfo[]>();
  const byFpsTier = new Map<number, DeviceInfo[]>();

  for (const candidate of allDevices) {
    const brandList = byBrand.get(candidate.brandSlug);
    if (brandList) brandList.push(candidate);
    else byBrand.set(candidate.brandSlug, [candidate]);

    if (!candidate.isUnsupportedHardware) {
      const tierList = byFpsTier.get(candidate.maxSupportedFps);
      if (tierList) tierList.push(candidate);
      else byFpsTier.set(candidate.maxSupportedFps, [candidate]);
    }
  }

  // Pre-sort tier buckets by popularityRank once so tie-breaking needs no sort on hot requests.
  for (const tierList of byFpsTier.values()) {
    tierList.sort((a, b) => a.popularityRank - b.popularityRank);
  }

  const index: DevicePeerIndex = { byBrand, byFpsTier };
  DEVICE_PEER_INDEX_CACHE.set(allDevices, index);
  return index;
}

function insertTopCandidate(
  top: Array<{ device: DeviceInfo; primary: number; secondary: number }>,
  candidate: DeviceInfo,
  primary: number,
  secondary: number,
  secondarySign: 1 | -1,
  limit = 4
) {
  const isBetter = (a: { primary: number; secondary: number }) =>
    primary < a.primary || (primary === a.primary && (secondary - a.secondary) * secondarySign < 0);

  if (top.length >= limit && !isBetter(top[top.length - 1])) {
    return;
  }

  let insertIdx = top.length;
  for (let i = 0; i < top.length; i++) {
    if (isBetter(top[i])) {
      insertIdx = i;
      break;
    }
  }
  top.splice(insertIdx, 0, { device: candidate, primary, secondary });
  if (top.length > limit) top.pop();
}

function pickRelatedDevices(
  device: DeviceInfo,
  allDevices: DeviceInfo[]
): { sameBrandPeers: DeviceInfo[]; sameTierPeers: DeviceInfo[] } {
  const { byBrand, byFpsTier } = getDevicePeerIndex(allDevices);

  const brandCandidates = byBrand.get(device.brandSlug) ?? [];
  const brandTop: Array<{ device: DeviceInfo; primary: number; secondary: number }> = [];
  for (const candidate of brandCandidates) {
    if (candidate.id === device.id) continue;
    insertTopCandidate(
      brandTop,
      candidate,
      Math.abs(candidate.releaseYear - device.releaseYear),
      candidate.overallGamingRating,
      -1
    );
  }

  const tierCandidates = byFpsTier.get(device.maxSupportedFps) ?? [];
  const tierTop: Array<{ device: DeviceInfo; primary: number; secondary: number }> = [];
  for (const candidate of tierCandidates) {
    if (candidate.brandSlug === device.brandSlug || candidate.id === device.id) continue;
    insertTopCandidate(
      tierTop,
      candidate,
      Math.abs(candidate.overallGamingRating - device.overallGamingRating),
      candidate.popularityRank,
      1
    );
  }

  return {
    sameBrandPeers: brandTop.map((entry) => entry.device),
    sameTierPeers: tierTop.map((entry) => entry.device)
  };
}

function selectRelevantGuides(
  device: DeviceInfo,
  isTablet: boolean
): RelatedGuideLink[] {
  const guides: RelatedGuideLink[] = [];

  if (isTablet) {
    guides.push({
      slug: 'best-ipads-and-tablets-for-pubg-mobile',
      title: 'Best iPads & Android Tablets for PUBG Mobile in 2026: 120 FPS & Claw Guide',
      category: 'Hardware',
      readTime: '7 min read'
    });
  } else if (device.maxSupportedFps >= 90) {
    guides.push({
      slug: 'phones-that-never-drop-fps-in-pubg-mobile',
      title: 'Which Phones Never Drop FPS in PUBG Mobile? Zero-Throttling Guide (2026)',
      category: 'Hardware',
      readTime: '7 min read'
    });
  } else {
    guides.push({
      slug: 'how-to-improve-pubg-fps-and-reduce-lag',
      title: 'How to Improve PUBG Mobile FPS and Eliminate Frame Drops',
      category: 'Optimization',
      readTime: '5 min read'
    });
  }

  if (device.displayRefreshRate >= 90 && device.maxSupportedFps >= 90) {
    guides.push({
      slug: 'fix-pubg-mobile-stuck-at-60-fps-on-120hz-phone',
      title: 'Why PUBG Mobile Is Stuck at 60 FPS on a 120Hz Phone (And How to Fix It)',
      category: 'Optimization',
      readTime: '6 min read'
    });
  } else {
    guides.push({
      slug: 'understanding-smooth-vs-hd-graphics',
      title: 'Smooth vs HD Graphics: Why Pro Players Always Choose Smooth',
      category: 'Settings',
      readTime: '5 min read'
    });
  }

  guides.push({
    slug: 'gyroscope-hardware-vs-software-pubg-guide',
    title: 'Hardware vs Software Gyroscope in PUBG Mobile: Sensitivity & Delay Explained',
    category: 'Competitive',
    readTime: '6 min read'
  });

  return guides;
}

/**
 * Generates device-specific PUBG Mobile settings, hardware analysis, FAQ schema
 * entries, and contextual internal links from verified device telemetry.
 */
export function buildDevicePageInsights(
  device: DeviceInfo,
  allDevices: DeviceInfo[]
): DevicePageInsights {
  const displayName = formatDeviceName(device.brand, device.model);
  const isTablet = detectTabletDevice(device, displayName);
  const productCategory = isTablet ? 'Tablet' : 'Smartphone';
  const smooth = device.graphicsModes.Smooth;
  const hd = device.graphicsModes.HD;
  const isUnsupported = Boolean(device.isUnsupportedHardware || device.maxSupportedFps === 0);
  const isHardwareGyro = device.gyroscope.toLowerCase().includes('hardware');

  const estimatedHours =
    !isUnsupported && smooth?.batteryDrainPerHour > 0
      ? (100 / smooth.batteryDrainPerHour).toFixed(1)
      : null;

  const primaryFpsOption =
    !isUnsupported && smooth?.fpsOptions?.length > 0
      ? smooth.fpsOptions[0]
      : isUnsupported
        ? 'Unsupported'
        : `${device.maxSupportedFps} FPS`;

  const recommendedSettings: RecommendedSettingItem[] = isUnsupported
    ? [
        {
          label: 'Playability Status',
          value: 'Unsupported Hardware',
          detail: 'Falls below PUBG Mobile 64-bit / RAM baseline for reliable classic matches.'
        },
        {
          label: 'Upgrade Suggestion',
          value: '60+ FPS Entry Tier',
          detail: 'Look for a Snapdragon 6/7-series or Dimensity 7000+ device with Hardware Gyro.'
        }
      ]
    : [
        {
          label: 'Graphics & Frame Rate',
          value: `Smooth + ${primaryFpsOption}`,
          detail: `Averages ${smooth.estimatedFps} FPS (${smooth.fpsMin}–${smooth.fpsMax} FPS, ${smooth.stabilityScore}% stability).`
        },
        {
          label: 'Visual Style & Shadows',
          value: 'Colorful · Shadows Off',
          detail: 'Boosts prone enemy contrast in Erangel foliage and removes dark interior shadowing.'
        },
        {
          label: 'Anti-Aliasing',
          value:
            device.maxSupportedFps >= 90 && smooth.thermalRisk === 'Low' ? 'Off or 2x' : 'Off',
          detail:
            device.maxSupportedFps >= 90 && smooth.thermalRisk === 'Low'
              ? 'Keep Off in warm climates for lower GPU heat, or use 2x cleanly during cool sessions.'
              : 'Disabling Anti-Aliasing saves GPU fill rate and helps keep frame times steadier.'
        },
        {
          label: 'Gyroscope Mode',
          value: isHardwareGyro ? 'Always On (Hardware)' : 'Scope On / Disabled',
          detail: isHardwareGyro
            ? `${device.gyroscope} tracks quick recoil adjustments cleanly without drift.`
            : `${device.gyroscope} may exhibit diagonal lag; thumb ADS tracking feels steadier.`
        },
        {
          label: 'Expected Battery Life',
          value: estimatedHours ? `~${estimatedHours} hrs continuous` : 'Varies by match',
          detail: `Rated at ~${smooth.batteryDrainPerHour}%/hr drain on its ${device.batteryCapacity.toLocaleString()} mAh battery.`
        }
      ];

  const { sameBrandPeers, sameTierPeers } = pickRelatedDevices(device, allDevices);
  const recommendedGuides = selectRelevantGuides(device, isTablet);

  const hasCommunitySource = /community/i.test(device.benchmarkSource);
  const dataBasisLabel = isUnsupported
    ? 'Catalog-Verified Unsupported Hardware'
    : smooth?.confidenceLevel === 'Verified'
      ? hasCommunitySource
        ? 'Catalog-Verified Profile & Community Benchmarks'
        : 'Catalog-Verified PUBG Mobile Profile'
      : 'Estimated PUBG Profile';

  const minRamGb = (device.ramOptions || [])
    .map((opt) => {
      const n = Number.parseFloat(opt);
      return /mb/i.test(opt) ? n / 1024 : n;
    })
    .filter((n) => Number.isFinite(n) && n > 0)
    .reduce((min, val) => (min === 0 || val < min ? val : min), 0);

  const ramText = device.ramOptions?.length > 0 ? device.ramOptions.join(' / ') : 'standard RAM';
  const antutuText = device.antutuScore
    ? `, scoring roughly ${device.antutuScore.toLocaleString()} in AnTuTu benchmarks`
    : '';

  const sourceLabel = formatBenchmarkSource(device.benchmarkSource);
  const provenanceNote = `Manufacturer specs (${device.chipset}, ${device.gpu}, ${ramText}, ${device.displayRefreshRate}Hz, ${device.batteryCapacity} mAh) combined with ${sourceLabel} (logged ${device.benchmarkDate}).`;

  const curve30 = getGameThermalThrottledFps(
    isUnsupported ? 0 : smooth?.estimatedFps ?? 0,
    smooth?.thermalRisk ?? 'Moderate',
    30
  );
  const curve60 = getGameThermalThrottledFps(
    isUnsupported ? 0 : smooth?.estimatedFps ?? 0,
    smooth?.thermalRisk ?? 'Moderate',
    60
  );
  const mahPer30m =
    !isUnsupported && smooth?.batteryDrainPerHour
      ? Math.round(device.batteryCapacity * (smooth.batteryDrainPerHour / 100) * 0.5)
      : null;

  const thermalSummary = isUnsupported
    ? `${displayName} uses ${device.coolingSystem}; extended 3D PUBG play is not recommended on this hardware.`
    : curve30.throttlingPercent === 0
      ? `${device.coolingSystem} maintains Smooth ${device.maxSupportedFps} FPS around ~${curve30.temperature}°C after 30 minutes (~${curve30.throttledFps} FPS sustained; ~${curve60.throttledFps} FPS at 60m).`
      : `Over a 30-minute classic match with ${device.coolingSystem}, chassis heat nears ~${curve30.temperature}°C, throttling output by roughly ${curve30.throttlingPercent}% (down to ~${curve30.throttledFps} FPS; ~${curve60.throttledFps} FPS at 60m).`;

  const batterySummary =
    !isUnsupported && estimatedHours && mahPer30m
      ? `At ~${smooth.batteryDrainPerHour}%/hr draw in Smooth mode, the ${device.batteryCapacity.toLocaleString()} mAh battery runs ~${estimatedHours} hours per charge (~${mahPer30m.toLocaleString()} mAh per 30m match).`
      : `Equipped with a ${device.batteryCapacity.toLocaleString()} mAh cell; battery efficiency depends on active screen brightness and cellular reception.`;

  const coolingLower = device.coolingSystem.toLowerCase();
  const isActiveCooling = coolingLower.includes('fan') || coolingLower.includes('gamecool') || coolingLower.includes('ice');
  const isVaporCooling = coolingLower.includes('vapor') || coolingLower.includes('vc') || coolingLower.includes('liquid');

  let bottleneckLabel = 'Balanced 60 FPS Pacing';
  if (isUnsupported) {
    bottleneckLabel = 'Minimum 64-Bit / RAM Baseline';
  } else if (device.displayRefreshRate <= 60 && (device.antutuScore ?? 0) >= 650000) {
    bottleneckLabel = `Display Refresh Cap (${device.displayRefreshRate}Hz Panel)`;
  } else if (!isActiveCooling && !isVaporCooling && device.maxSupportedFps >= 90) {
    bottleneckLabel = 'Thermal Dissipation Over Marathon Play';
  } else if (!isHardwareGyro) {
    bottleneckLabel = 'Virtual Gyroscope Aim Latency';
  } else if (device.maxSupportedFps >= 120) {
    bottleneckLabel = isActiveCooling ? 'Zero-Drop Flagship Headroom' : 'High-Preset (HD/HDR) Client Caps';
  } else {
    bottleneckLabel = 'SoC Client FPS Whitelist Cap';
  }

  const smoothFrameTimeMs =
    !isUnsupported && smooth?.estimatedFps > 0 ? (1000 / smooth.estimatedFps).toFixed(1) : null;
  const panelRefreshNote =
    device.displayRefreshRate > device.maxSupportedFps
      ? `Its ${device.displayRefreshRate}Hz ${device.screenSize} screen retains extra refresh headroom above the ${device.maxSupportedFps} FPS game cap.`
      : device.displayRefreshRate <= device.maxSupportedFps && device.displayRefreshRate >= 90
        ? `Its ${device.displayRefreshRate}Hz ${device.screenSize} display matches PUBG Mobile's ${device.maxSupportedFps} FPS ceiling 1:1 for minimal frame persistence.`
        : `Visual motion is naturally capped at ${device.displayRefreshRate} refreshes per second (${(1000 / Math.max(30, device.displayRefreshRate)).toFixed(1)} ms scan interval) by the ${device.screenSize} screen.`;
  const ramGuidance =
    minRamGb > 0 && minRamGb < 6
      ? `With ${ramText}, clearing background apps and disabling RAM-expansion swap before Erangel ranked queues helps prevent late-zone texture hitches.`
      : `With ${ramText}, system memory stays comfortably above PUBG Mobile's asset-streaming threshold even with voice chat or screen recording active.`;

  const analysisParagraphs: string[] = isUnsupported
    ? [
        `Released in ${device.releaseYear}, the ${displayName} relies on ${device.chipset} with ${device.gpu} graphics and ${ramText}. This hardware sits below PUBG Mobile’s minimum 64-bit / 3GB+ RAM baseline for stable 3D battle royale play.`,
        `On devices in this class, frame drops, texture pop-in, and rapid chassis warming happen even on the lowest Smooth preset. Upgrading to a modern 60 FPS or 90 FPS Hardware Gyro device ensures reliable squad fights.`
      ]
    : [
        `Released in ${device.releaseYear} with ${device.chipset} and ${device.gpu} (${ramText})${antutuText}, the ${displayName} supports up to ${device.maxSupportedFps} FPS in PUBG Mobile. Smooth mode delivers ${smooth.confidenceLevel === 'Verified' ? 'verified' : 'tested'} ${smooth.estimatedFps} FPS (~${smoothFrameTimeMs} ms avg frame time, ${smooth.fpsMin}–${smooth.fpsMax} FPS range) at ${smooth.stabilityScore}% frame stability. ${panelRefreshNote}`,
        `Under sustained ranked play, ${device.coolingSystem} keeps Smooth mode thermal risk ${smooth.thermalRisk.toLowerCase()}, projecting ~${curve30.throttledFps} FPS at 30 minutes (~${curve30.temperature}°C chassis) and ~${curve60.throttledFps} FPS at 60 minutes. Higher visual presets raise GPU shader pressure quickly: ${getHigherTierSummary(device)}`,
        `Battery endurance in Smooth mode averages ~${smooth.batteryDrainPerHour}%/hr (~${mahPer30m ? `${mahPer30m.toLocaleString()} mAh per 30-minute match` : 'standard match draw'}) from its ${device.batteryCapacity.toLocaleString()} mAh battery, yielding roughly ${estimatedHours ?? '4–5'} hours per full charge. ${ramGuidance}`,
        `For gunplay consistency, ${device.gyroscope}${isHardwareGyro ? ' tracks tight recoil sprays and quick micro-adjustments cleanly without virtual-sensor lag' : ' introduces subtle axis lag on fast sweeps, favoring thumb ADS or Scope-On sensitivity'}${sameBrandPeers[0] ? ` — compared with ${formatDeviceName(sameBrandPeers[0].brand, sameBrandPeers[0].model)} (${sameBrandPeers[0].maxSupportedFps} FPS cap), players get clearer insight into where ${device.brand} sits in this bracket` : ''}.`
      ];

  const faqs: DeviceFaqItem[] = [
    {
      question: `Does ${displayName} support 90 FPS or 120 FPS in PUBG Mobile?`,
      answer: isUnsupported
        ? `No, ${displayName} is hardware-unsupported for reliable PUBG Mobile gameplay and does not unlock 60, 90, or 120 FPS modes.`
        : device.maxSupportedFps >= 120
          ? `Yes, ${displayName} supports up to 120 FPS (Extreme+) under Smooth graphics, with a ${smooth.confidenceLevel === 'Verified' ? 'verified' : 'tested'} ${smooth.estimatedFps} FPS average (${smooth.fpsMin}–${smooth.fpsMax} FPS).`
          : device.maxSupportedFps >= 90
            ? `${displayName} supports up to 90 FPS (Extreme) on Smooth graphics, while 120 FPS remains locked. Smooth 90 FPS averages ${smooth.estimatedFps} FPS with ${smooth.stabilityScore}% stability.`
            : `${displayName} caps at ${device.maxSupportedFps} FPS on Smooth graphics — 90 FPS and 120 FPS modes are locked for the ${device.chipset} chipset.`
    },
    {
      question: `What are the best PUBG Mobile graphics settings for ${displayName}?`,
      answer: isUnsupported
        ? `PUBG Mobile cannot maintain smooth frame rates on ${displayName}; consider a device supporting at least Smooth + 60 FPS.`
        : `Set Graphics to Smooth, Frame Rate to ${primaryFpsOption}, Style to Colorful, and turn Auto-Adjust Graphics off. ${hd?.supported ? `HD mode also supports up to ${hd.estimatedFps} FPS for casual matches, though Smooth yields lower heat.` : 'Higher presets like HD add extra thermal strain with minimal competitive gain.'}`
    },
    {
      question: `Does ${displayName} have a hardware gyroscope and heat issues in PUBG?`,
      answer: isUnsupported
        ? `${displayName} lists ${device.gyroscope} and lacks modern thermal headroom for extended 3D battle royale play.`
        : `${displayName} features ${device.gyroscope} alongside a ${device.coolingSystem}. In Smooth mode, thermal load is rated ${smooth.thermalRisk}${smooth.thermalRisk === 'Low' ? ', holding consistent frame rates well over long sessions.' : ' — removing thick cases and lowering brightness indoors helps minimize late-match throttling.'}`
    },
    {
      question: `How long does ${displayName} battery last while playing PUBG Mobile?`,
      answer: isUnsupported
        ? `${displayName} carries a ${device.batteryCapacity.toLocaleString()} mAh battery, though PUBG Mobile is not recommended on this hardware.`
        : `With a ${device.batteryCapacity.toLocaleString()} mAh battery and an estimated ${smooth.batteryDrainPerHour}%/hr drain in Smooth mode, ${displayName} delivers roughly ${estimatedHours ?? '4–5'} hours of continuous gameplay per full charge.`
    }
  ];

  const limitations: string[] = [];
  if (isUnsupported) {
    limitations.push('Fails minimum 64-bit / 3GB+ RAM baseline needed for standard Erangel & Livik ranked play.');
  }
  if (!isHardwareGyro) {
    limitations.push(`${device.gyroscope} exhibits measurable input delay and axis drift during continuous spray transfers.`);
  }
  if (!isUnsupported && !isActiveCooling && !isVaporCooling && smooth?.thermalRisk !== 'Low') {
    limitations.push(`Passive cooling (${device.coolingSystem}) heats up noticeably in warm rooms (>30°C) during back-to-back ranked matches.`);
  }
  if (!isUnsupported && !hd?.supported) {
    limitations.push('High visual tiers (HD / HDR / Ultra HD) are locked or restricted to protect thermal stability.');
  }
  if (isTablet) {
    limitations.push(`${device.screenSize} tablet dimensions enhance multi-finger claw visibility, though weight limits handheld gyro fatigue endurance.`);
  }
  if (limitations.length === 0) {
    limitations.push('Actual Extreme/Extreme+ slider availability remains subject to PUBG Mobile seasonal patch whitelists.');
  }

  const peerComparisons: DevicePeerComparison[] = [
    ...sameBrandPeers.slice(0, 2).map((peer) => {
      const peerName = formatDeviceName(peer.brand, peer.model);
      const diff = peer.maxSupportedFps - device.maxSupportedFps;
      const deltaText =
        diff === 0
          ? `Matches ${peer.maxSupportedFps} FPS cap (${peer.chipset}, ${peer.batteryCapacity.toLocaleString()} mAh)`
          : diff > 0
            ? `Unlocks +${diff} FPS higher (${peer.maxSupportedFps} FPS max) via ${peer.chipset}`
            : `Caps ${Math.abs(diff)} FPS lower (${peer.maxSupportedFps} FPS) on ${peer.chipset}`;
      return {
        name: peerName,
        href: `/devices/${peer.brandSlug}/${peer.slug}`,
        relationship: 'Same Brand' as const,
        deltaText
      };
    }),
    ...sameTierPeers.slice(0, 2).map((peer) => {
      const peerName = formatDeviceName(peer.brand, peer.model);
      return {
        name: peerName,
        href: `/devices/${peer.brandSlug}/${peer.slug}`,
        relationship: 'Same FPS Tier' as const,
        deltaText: `${peer.chipset} · ${peer.displayRefreshRate}Hz · ${peer.batteryCapacity.toLocaleString()} mAh (${peer.overallGamingRating}/10)`
      };
    })
  ];

  return {
    displayName,
    productCategory,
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
    sameTierPeers,
    recommendedGuides
  };
}
