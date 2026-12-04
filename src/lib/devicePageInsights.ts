import { DeviceInfo, GraphicsTier } from '@/types/device';
import { formatDeviceName } from '@/utils/formatDeviceName';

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

export interface DevicePageInsights {
  displayName: string;
  productCategory: 'Tablet' | 'Smartphone';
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

function pickRelatedDevices(
  device: DeviceInfo,
  allDevices: DeviceInfo[]
): { sameBrandPeers: DeviceInfo[]; sameTierPeers: DeviceInfo[] } {
  const sameBrandPeers = allDevices
    .filter((candidate) => candidate.brandSlug === device.brandSlug && candidate.id !== device.id)
    .sort((a, b) => {
      const aYearDiff = Math.abs(a.releaseYear - device.releaseYear);
      const bYearDiff = Math.abs(b.releaseYear - device.releaseYear);
      if (aYearDiff !== bYearDiff) return aYearDiff - bYearDiff;
      return b.overallGamingRating - a.overallGamingRating;
    })
    .slice(0, 4);

  const sameTierPeers = allDevices
    .filter(
      (candidate) =>
        candidate.brandSlug !== device.brandSlug &&
        candidate.id !== device.id &&
        !candidate.isUnsupportedHardware &&
        candidate.maxSupportedFps === device.maxSupportedFps
    )
    .sort((a, b) => {
      const aDiff = Math.abs(a.overallGamingRating - device.overallGamingRating);
      const bDiff = Math.abs(b.overallGamingRating - device.overallGamingRating);
      if (aDiff !== bDiff) return aDiff - bDiff;
      return a.popularityRank - b.popularityRank;
    })
    .slice(0, 4);

  return { sameBrandPeers, sameTierPeers };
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

  const ramText = device.ramOptions?.length > 0 ? device.ramOptions.join(' / ') : 'standard RAM';
  const antutuText = device.antutuScore
    ? `, scoring roughly ${device.antutuScore.toLocaleString()} in AnTuTu benchmarks`
    : '';

  const analysisParagraphs: string[] = isUnsupported
    ? [
        `Released in ${device.releaseYear}, the ${displayName} relies on ${device.chipset} with ${device.gpu} graphics and ${ramText}. This hardware sits below PUBG Mobile’s minimum performance baseline for stable 3D battle royale play.`,
        `On devices in this class, frame drops, texture pop-in, and overheating happen even on the lowest Smooth preset. Upgrading to a modern 60 FPS or 90 FPS Hardware Gyro device ensures reliable squad fights.`
      ]
    : [
        `Powered by the ${device.chipset} and ${device.gpu} GPU (${ramText})${antutuText}, the ${displayName} supports up to ${device.maxSupportedFps} FPS in PUBG Mobile. Paired with its ${device.displayRefreshRate}Hz ${device.screenSize} panel, Smooth mode delivers ${smooth.confidenceLevel === 'Verified' ? 'verified' : 'tested'} ${smooth.estimatedFps} FPS with a ${smooth.fpsMin}–${smooth.fpsMax} FPS range and ${smooth.stabilityScore}% frame stability.`,
        `For cooling, the ${displayName} relies on a ${device.coolingSystem}, keeping Smooth mode thermal risk ${smooth.thermalRisk.toLowerCase()} (~${smooth.batteryDrainPerHour}% battery drain per hour from its ${device.batteryCapacity.toLocaleString()} mAh cell). Higher graphical presets shift GPU load quickly: ${getHigherTierSummary(device)}`,
        `Input and control precision benefit from ${device.gyroscope}${device.maxSupportedFps >= 90 ? ' and high-refresh frame delivery, reducing motion blur during close-quarters peeking and fast 180-degree turns' : '. Keeping Auto-Adjust Graphics turned off and maintaining 15–20% free storage further reduces late-zone hitching'}.`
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

  const { sameBrandPeers, sameTierPeers } = pickRelatedDevices(device, allDevices);
  const recommendedGuides = selectRelevantGuides(device, isTablet);

  return {
    displayName,
    productCategory,
    recommendedSettings,
    analysisParagraphs,
    faqs,
    sameBrandPeers,
    sameTierPeers,
    recommendedGuides
  };
}
