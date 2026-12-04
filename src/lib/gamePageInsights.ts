import type { DeviceInfo } from '@/types/device';
import type { RecommendedSettingItem } from './devicePageInsights';
import { getGame, type GameSlug } from './games';
import { getGamePerformance } from './gamePerformance';
import { formatDeviceName } from '@/utils/formatDeviceName';

export interface GameDeviceFaqItem {
  question: string;
  answer: string;
}

export interface GameDeviceInsights {
  displayName: string;
  headlineBadge: string;
  summaryVerdict: string;
  recommendedSettings: RecommendedSettingItem[];
  analysisParagraphs: string[];
  faqs: GameDeviceFaqItem[];
  sameBrandPeers: DeviceInfo[];
  similarTierPeers: DeviceInfo[];
}

function getPeerDevices(
  device: DeviceInfo,
  allDevices: DeviceInfo[]
): { sameBrandPeers: DeviceInfo[]; similarTierPeers: DeviceInfo[] } {
  const sameBrandPeers = allDevices
    .filter((candidate) => candidate.brandSlug === device.brandSlug && candidate.id !== device.id)
    .sort((a, b) => {
      const yearDiff = Math.abs(a.releaseYear - device.releaseYear) - Math.abs(b.releaseYear - device.releaseYear);
      if (yearDiff !== 0) return yearDiff;
      return b.overallGamingRating - a.overallGamingRating;
    })
    .slice(0, 4);

  const similarTierPeers = allDevices
    .filter(
      (candidate) =>
        candidate.brandSlug !== device.brandSlug &&
        candidate.id !== device.id &&
        Math.abs(candidate.overallGamingRating - device.overallGamingRating) <= 0.6
    )
    .sort((a, b) => a.popularityRank - b.popularityRank)
    .slice(0, 4);

  return { sameBrandPeers, similarTierPeers };
}

/** Generates tailored hardware analysis, FAQ entries, and related links per game/device page. */
export function buildGameDeviceInsights(
  device: DeviceInfo,
  gameSlug: GameSlug,
  allDevices: DeviceInfo[]
): GameDeviceInsights {
  const game = getGame(gameSlug)!;
  const displayName = formatDeviceName(device.brand, device.model);
  const { sameBrandPeers, similarTierPeers } = getPeerDevices(device, allDevices);
  const ramText = device.ramOptions.length > 0 ? device.ramOptions.join(' / ') : 'listed RAM';
  const antutuText = device.antutuScore ? `${device.antutuScore.toLocaleString()} AnTuTu score` : 'listed SoC class';

  if (gameSlug === 'call-of-duty-mobile') {
    const mpLow = getGamePerformance(device, 'call-of-duty-mobile', 'Low', 'Multiplayer');
    const mpHigh = getGamePerformance(device, 'call-of-duty-mobile', 'High', 'Multiplayer');
    const brLow = getGamePerformance(device, 'call-of-duty-mobile', 'Low', 'Battle Royale');

    const mpSummary =
      mpLow.fps === null
        ? `${displayName} lacks sufficient AnTuTu or RAM metadata in our catalog for a reliable Call of Duty Mobile hardware estimate.`
        : `On Low graphics, ${displayName} is hardware-estimated around ${mpLow.fps} FPS (${mpLow.min}–${mpLow.max} FPS range) in Multiplayer and ${brLow.fps ?? mpLow.fps} FPS in Battle Royale, constrained by its ${device.displayRefreshRate}Hz ${device.screenSize} display and ${antutuText}.`;

    const analysisParagraphs = [
      mpSummary,
      `Call of Duty Mobile applies noticeably heavier terrain streaming and draw-distance load in Battle Royale (100-player map) than compact 5v5 Multiplayer maps. ${mpHigh.fps ? `Stepping up to High graphics estimates roughly ${mpHigh.fps} FPS in Multiplayer, while Low or Medium preserves cleaner frame times.` : 'Keeping graphics on Low maximizes stability during sustained matches.'}`,
      `Thermal longevity relies on its ${device.coolingSystem} alongside ${ramText} and ${device.batteryCapacity.toLocaleString()} mAh battery capacity. Gyroscope aiming uses ${device.gyroscope}, and actual in-game frame-rate caps depend on official Activision client whitelisting and firmware updates.`
    ];

    const faqs: GameDeviceFaqItem[] = [
      {
        question: `What FPS can ${displayName} run in COD Mobile Multiplayer vs Battle Royale?`,
        answer:
          mpLow.fps === null
            ? `Hardware estimate is currently unavailable for ${displayName} due to incomplete benchmark metadata.`
            : `Based on our hardware model (${device.chipset}, ${ramText}), ${displayName} is estimated at ${mpLow.fps} FPS in Low Multiplayer and ${brLow.fps ?? mpLow.fps} FPS in Low Battle Royale. These are hardware estimates rather than measured benchmarks.`
      },
      {
        question: `What are the best graphics settings for COD Mobile on ${displayName}?`,
        answer: `Use Low or Medium Graphic Quality paired with the highest available Frame Rate slider inside COD Mobile settings for responsive tracking and lower heat on the ${device.coolingSystem}.`
      },
      {
        question: `Does ${displayName} support 120 FPS Ultra frame rate in Call of Duty Mobile?`,
        answer:
          mpLow.fps !== null && mpLow.fps >= 100 && device.displayRefreshRate >= 120
            ? `${displayName} pairs a ${device.displayRefreshRate}Hz panel with high SoC throughput, estimating up to ${mpLow.fps} FPS in Multiplayer if officially unlocked by Activision for this model.`
            : `${displayName} is estimated around ${mpLow.fps ?? 60} FPS in Multiplayer; Ultra 120 FPS availability requires official game-client whitelisting and a 120Hz+ panel.`
      },
      {
        question: `Does ${displayName} have a hardware gyroscope for COD Mobile?`,
        answer: `Yes, ${displayName} is cataloged with ${device.gyroscope}, powered by a ${device.batteryCapacity.toLocaleString()} mAh battery.`
      }
    ];

    const isHardwareGyro = device.gyroscope.toLowerCase().includes('hardware');
    const headlineBadge = mpLow.fps === null ? 'Estimate N/A' : `${mpLow.fps} FPS Est.`;
    const summaryVerdict =
      mpLow.fps === null
        ? `${displayName} does not list enough AnTuTu or RAM metadata for a reliable Call of Duty Mobile hardware estimate.`
        : `Estimated around ${mpLow.fps} FPS in Multiplayer and ${brLow.fps ?? mpLow.fps} FPS in Battle Royale on Low graphics (${device.displayRefreshRate}Hz ${device.screenSize}).`;
    const recommendedSettings: RecommendedSettingItem[] =
      mpLow.fps === null
        ? [
            {
              label: 'Estimate Status',
              value: 'Unavailable',
              detail: 'Missing AnTuTu or RAM specs in catalog for hardware modeling.'
            }
          ]
        : [
            {
              label: 'Multiplayer Graphics & FPS',
              value: `Low · ${mpLow.fps >= 90 ? 'Ultra / Max' : mpLow.fps >= 55 ? 'Max (60 FPS)' : 'High'}`,
              detail: `Estimated ${mpLow.fps} FPS (${mpLow.min}–${mpLow.max} FPS range) for responsive ranked gunfights.`
            },
            {
              label: 'Battle Royale Preset',
              value: `Low · ${brLow.fps && brLow.fps >= 55 ? 'Max / Very High' : 'High'}`,
              detail: `Estimated ${brLow.fps ?? mpLow.fps} FPS across 100-player BR map terrain.`
            },
            {
              label: 'Depth of Field & Bloom',
              value: 'Off',
              detail: 'Reduces post-processing overhead and keeps distant enemy silhouettes clear.'
            },
            {
              label: 'Gyroscope',
              value: isHardwareGyro ? 'On (Hardware)' : 'Ads / Off',
              detail: `${device.gyroscope} paired with ${device.coolingSystem}.`
            }
          ];

    return {
      displayName,
      headlineBadge,
      summaryVerdict,
      recommendedSettings,
      analysisParagraphs,
      faqs,
      sameBrandPeers,
      similarTierPeers
    };
  }

  if (gameSlug === 'free-fire') {
    const smooth = getGamePerformance(device, 'free-fire', 'Smooth', 'Battle Royale');
    const ultra = getGamePerformance(device, 'free-fire', 'Ultra', 'Battle Royale');

    const analysisParagraphs = [
      smooth.fps === null
        ? `${displayName} does not have enough benchmark score and RAM fields in our catalog to calculate an independent Free Fire FPS estimate.`
        : `Using its ${device.chipset}, ${device.gpu}, and ${ramText} (${antutuText}), ${displayName} estimates roughly ${smooth.fps} FPS (${smooth.min}–${smooth.max} FPS range) on Smooth graphics in standard Free Fire, capped conservatively at ${Math.min(device.displayRefreshRate || 60, 60)} FPS by our hardware model.`,
      `Switching to Ultra graphics increases shader and shadow density, bringing the hardware estimate to ${ultra.fps !== null ? `${ultra.fps} FPS (${ultra.min}–${ultra.max} FPS)` : 'lower frame stability'}. Smooth or Standard settings prioritize instant drag-headshot touch response and battery endurance.`,
      `Cooling is handled by a ${device.coolingSystem} over a ${device.batteryCapacity.toLocaleString()} mAh cell, with ${device.gyroscope} available. Note that this hardware model applies to standard Free Fire only; Free Fire MAX introduces heavier textures not modeled here.`
    ];

    const faqs: GameDeviceFaqItem[] = [
      {
        question: `How much FPS does ${displayName} get in Free Fire?`,
        answer:
          smooth.fps === null
            ? `Estimate unavailable for ${displayName} due to missing benchmark metadata.`
            : `Our hardware model estimates ${smooth.fps} FPS on Smooth graphics and ${ultra.fps ?? smooth.fps} FPS on Ultra graphics in standard Free Fire. Actual frame delivery depends on game version and ambient temperature.`
      },
      {
        question: `Smooth vs Ultra: which Free Fire setting is better on ${displayName}?`,
        answer: `Choose Smooth or Standard with High FPS enabled for the lowest touch latency and heat output; pick Ultra only when visual detail matters more than battery temperature.`
      },
      {
        question: `Does this Free Fire estimate cover Free Fire MAX on ${displayName}?`,
        answer: `No — these hardware estimates model standard Free Fire only. Free Fire MAX includes higher-resolution assets and effects.`
      },
      {
        question: `How are ${displayName} display and cooling specs suited for Free Fire?`,
        answer: `${displayName} carries a ${device.displayRefreshRate}Hz ${device.screenSize} screen, ${ramText} RAM, ${device.coolingSystem}, and a ${device.batteryCapacity.toLocaleString()} mAh battery.`
      }
    ];

    const headlineBadge = smooth.fps === null ? 'Estimate N/A' : `${smooth.fps} FPS Est.`;
    const summaryVerdict =
      smooth.fps === null
        ? `${displayName} lacks sufficient benchmark metadata for a standard Free Fire hardware estimate.`
        : `Estimated around ${smooth.fps} FPS on Smooth graphics and ${ultra.fps ?? smooth.fps} FPS on Ultra in standard Free Fire.`;
    const recommendedSettings: RecommendedSettingItem[] =
      smooth.fps === null
        ? [
            {
              label: 'Estimate Status',
              value: 'Unavailable',
              detail: 'Missing AnTuTu or RAM specs in catalog for hardware modeling.'
            }
          ]
        : [
            {
              label: 'Graphics Quality',
              value: smooth.fps >= 55 ? 'Smooth or Standard' : 'Smooth',
              detail: `Smooth estimates ${smooth.fps} FPS (${smooth.min}–${smooth.max} FPS) for fast touch response.`
            },
            {
              label: 'High FPS Option',
              value: smooth.fps >= 50 ? 'High' : 'Normal',
              detail: 'Higher frame delivery reduces drag-shot motion blur on compatible clients.'
            },
            {
              label: 'Shadow & Filter',
              value: 'Shadow Off · Bright',
              detail: 'Removes GPU shadow overhead while improving target visibility.'
            },
            {
              label: 'Cooling & Battery',
              value: `${device.batteryCapacity.toLocaleString()} mAh`,
              detail: `${device.coolingSystem} with ${device.gyroscope}.`
            }
          ];

    return {
      displayName,
      headlineBadge,
      summaryVerdict,
      recommendedSettings,
      analysisParagraphs,
      faqs,
      sameBrandPeers,
      similarTierPeers
    };
  }

  // pubg-mobile game profile
  const smooth = getGamePerformance(device, 'pubg-mobile', 'Smooth', 'Classic');
  const hd = getGamePerformance(device, 'pubg-mobile', 'HD', 'Classic');
  const isUnsupported = Boolean(device.isUnsupportedHardware || device.maxSupportedFps === 0);

  const analysisParagraphs = isUnsupported
    ? [
        `${displayName} runs ${device.chipset} with ${device.gpu} and ${ramText}, which sits below PUBG Mobile’s 64-bit / RAM performance baseline for reliable ranked classic matches.`,
        `On unsupported hardware, intense hot-drops and final-zone smokes cause severe stuttering even at Smooth graphics. Switching to a 60 FPS or 90 FPS Hardware Gyro device provides much smoother match stability.`
      ]
    : [
        `In PUBG Mobile Classic mode, ${displayName} pairs ${device.chipset} (${device.gpu}, ${ramText}) with a ${device.displayRefreshRate}Hz ${device.screenSize} display to deliver ${smooth.fps ?? device.maxSupportedFps} FPS on Smooth graphics (${smooth.min}–${smooth.max} FPS range).`,
        `Higher presets such as HD (${hd.fps ? `${hd.fps} FPS` : 'locked'}) trade competitive reaction speed for heavy lighting and foliage shaders. Competitive players almost universally keep Smooth + highest native frame rate active for lower input delay and steadier cooling via its ${device.coolingSystem}.`,
        `Orientation tracking is backed by ${device.gyroscope} and a ${device.batteryCapacity.toLocaleString()} mAh battery. Review the full PUBG review link below for per-preset thermal risk, battery drain percentages, and pro/con details.`
      ];

  const faqs: GameDeviceFaqItem[] = [
    {
      question: `What is the max PUBG Mobile FPS on ${displayName}?`,
      answer: isUnsupported
        ? `${displayName} is hardware-unsupported for reliable PUBG Mobile play.`
        : `${displayName} supports up to ${device.maxSupportedFps} FPS in PUBG Mobile under Smooth graphics (estimated ${smooth.fps} FPS, range ${smooth.min}–${smooth.max} FPS).`
    },
    {
      question: `Which PUBG graphics preset works best on ${displayName}?`,
      answer: isUnsupported
        ? `PUBG Mobile is not recommended on this hardware tier.`
        : `Smooth graphics paired with the highest unlocked frame rate option provides the most stable aiming and lowest battery drain on ${displayName}.`
    },
    {
      question: `Does ${displayName} have a hardware gyroscope for PUBG recoil control?`,
      answer: `${displayName} includes ${device.gyroscope} alongside a ${device.coolingSystem}.`
    },
    {
      question: `Are other ${game.name} presets besides Smooth supported on ${displayName}?`,
      answer: isUnsupported
        ? `All graphics presets are unsupported on ${displayName}.`
        : `${hd.fps ? `Yes, HD runs around ${hd.fps} FPS, though Smooth (${smooth.fps} FPS) remains optimal for ranked matches.` : `Higher tiers are restricted or locked on this chipset to prevent heavy throttling.`}`
    }
  ];

  const headlineBadge = isUnsupported ? 'Unsupported' : `${device.maxSupportedFps} FPS Max`;
  const summaryVerdict = device.verdict;
  const recommendedSettings: RecommendedSettingItem[] = isUnsupported
    ? [
        {
          label: 'Playability Status',
          value: 'Unsupported Hardware',
          detail: 'Below PUBG Mobile 64-bit / RAM baseline for reliable classic matches.'
        }
      ]
    : [
        {
          label: 'Graphics & Frame Rate',
          value: `Smooth · ${device.maxSupportedFps} FPS`,
          detail: `Averages ${smooth.fps} FPS (${smooth.min}–${smooth.max} FPS range).`
        },
        {
          label: 'Style & Shadows',
          value: 'Colorful · Shadows Off',
          detail: 'Maximizes enemy silhouette separation across Erangel and Miramar.'
        },
        {
          label: 'Gyroscope & Cooling',
          value: device.gyroscope,
          detail: `${device.coolingSystem} with ${device.batteryCapacity.toLocaleString()} mAh cell.`
        }
      ];

  return {
    displayName,
    headlineBadge,
    summaryVerdict,
    recommendedSettings,
    analysisParagraphs,
    faqs,
    sameBrandPeers,
    similarTierPeers
  };
}
