import type { DeviceInfo } from '@/types/device';
import type { RelatedGuideLink, RecommendedSettingItem } from './devicePageInsights';
import { getGame, type GameSlug } from './games';
import { getGamePerformance } from './gamePerformance';
import { getGuidesForGame } from '@/data/guides';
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
  recommendedGuides: RelatedGuideLink[];
}

interface EstimatedGameProfile {
  workloadDescription: string;
  presetTip: string;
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
    targetFpsLabel: (fps) => (fps >= 50 ? 'High FPS On' : 'Normal FPS'),
    secondarySettingLabel: 'Shadow & Filter',
    secondarySettingValue: 'Shadow Off · Bright',
    secondarySettingDetail: 'Removes GPU shadow overhead while improving target visibility.',
    extraFaqQuestion: (name) => `Does this Free Fire estimate cover Free Fire MAX on ${name}?`,
    extraFaqAnswer: () =>
      'No — these hardware estimates model standard Free Fire only. Free Fire MAX includes higher-resolution assets and visual effects.'
  },
  'blood-strike': {
    workloadDescription: 'fast-paced Battle Royale and Squad Fight matches in Blood Strike',
    presetTip: 'Low or Medium graphics keep frame pacing crisp for sliding, ADS transitions, and 120Hz responsiveness.',
    targetFpsLabel: (fps) => (fps >= 100 ? 'Ultra (120 FPS)' : fps >= 80 ? 'Extreme (90 FPS)' : fps >= 55 ? 'High (60 FPS)' : 'Medium'),
    secondarySettingLabel: 'FOV & Post-Processing',
    secondarySettingValue: 'Shadows Off · High FOV',
    secondarySettingDetail: 'Maximizes close-range situational awareness while keeping GPU temperatures low.',
    extraFaqQuestion: (name) => `Can ${name} run 90 or 120 FPS in Blood Strike?`,
    extraFaqAnswer: (name, displayHz) =>
      displayHz >= 90
        ? `Blood Strike scales efficiently on ${displayHz}Hz screens; exact high-refresh availability depends on your official client FPS cap.`
        : `${name} uses a ${displayHz}Hz screen, which caps maximum visible frame presentation around ${displayHz} FPS.`
  },
  'arena-breakout': {
    workloadDescription: 'tactical extraction raids with heavy foliage and interior lighting in Arena Breakout',
    presetTip: 'Balanced graphics with lower shadows help maintain clean spotting across Farm, Valley, and Armory maps.',
    targetFpsLabel: (fps) => (fps >= 80 ? '90 FPS Target' : fps >= 55 ? '60 FPS Target' : '40 FPS Target'),
    secondarySettingLabel: 'Lite Client & Shadows',
    secondarySettingValue: 'Shadows Off · Anti-Aliasing Low',
    secondarySettingDetail: 'Reduces RAM pressure and shader spikes during multi-squad compound raids.',
    extraFaqQuestion: (name) => `How much RAM does Arena Breakout need to stay smooth on ${name}?`,
    extraFaqAnswer: (name, _hz, cooling) =>
      `Arena Breakout benefits strongly from 6GB+ RAM on ${name} alongside sustained cooling (${cooling}) to prevent stutters when scoping into dense compounds.`
  },
  'standoff-2': {
    workloadDescription: 'competitive 5v5 defuse and ranked matches in Standoff 2',
    presetTip: 'Very Low or Low shader detail keeps input latency razor-sharp on high-refresh-rate AMOLED panels.',
    targetFpsLabel: (fps) => (fps >= 110 ? '120 FPS Target' : fps >= 80 ? '90 FPS Target' : '60 FPS Target'),
    secondarySettingLabel: 'Shader & Anisotropic',
    secondarySettingValue: 'Low Detail · 2x Anisotropic',
    secondarySettingDetail: 'Keeps long-angle peeks crisp without stressing mobile GPU fill rates.',
    extraFaqQuestion: (name) => `Does ${name} benefit from high-refresh 120 FPS in Standoff 2?`,
    extraFaqAnswer: (name, displayHz) =>
      `With ${name}’s ${displayHz}Hz panel, setting target FPS cleanly up to your display refresh rate reduces motion blur during fast flick shots.`
  },
  'critical-ops': {
    workloadDescription: 'ranked 5v5 tactical defuse gunfights in Critical Ops',
    presetTip: 'Low or Medium textures with Particles set to Low ensure steady frame times during smoke pushes.',
    targetFpsLabel: (fps) => (fps >= 110 ? '120 FPS Target' : fps >= 80 ? '90 FPS Target' : '60 FPS Target'),
    secondarySettingLabel: 'Particles & Shadows',
    secondarySettingValue: 'Particles Low · Tracer On',
    secondarySettingDetail: 'Minimizes frame dips when multiple grenades detonate simultaneously.',
    extraFaqQuestion: (name) => `Is ${name} good for competitive Critical Ops ranked play?`,
    extraFaqAnswer: (name, displayHz, cooling) =>
      `Yes, ${name} pairs a ${displayHz}Hz screen with ${cooling} to support stable aim tracking and quick peek reactions.`
  },
  'fortnite-mobile': {
    workloadDescription: 'Unreal Engine Battle Royale matches and build-fights in Fortnite Mobile',
    presetTip: 'Low graphics and reduced 3D resolution scale prevent severe late-circle GPU throttling.',
    targetFpsLabel: (fps) => (fps >= 80 ? '90 FPS Mode' : fps >= 55 ? '60 FPS Mode' : '30 FPS Mode'),
    secondarySettingLabel: '3D Resolution & Textures',
    secondarySettingValue: '75–85% 3D Res · Low Textures',
    secondarySettingDetail: 'Critical for stabilizing Unreal Engine shader compilation and reducing thermal load.',
    extraFaqQuestion: (name) => `Why does Fortnite Mobile need stronger RAM and GPU specs on ${name}?`,
    extraFaqAnswer: (_name, _hz, cooling) =>
      `Fortnite runs full cross-platform Unreal Engine assets; 6GB+ RAM and sustained cooling (${cooling}) are essential to minimize hitching.`
  },
  'genshin-impact': {
    workloadDescription: 'open-world exploration, elemental burst effects, and Spiral Abyss combat in Genshin Impact',
    presetTip: 'Low or Medium graphics with Bloom Off keeps temperatures manageable during 30-minute exploration loops.',
    targetFpsLabel: (fps) => (fps >= 55 ? '60 FPS Mode' : fps >= 40 ? '45 FPS Mode' : '30 FPS Mode'),
    secondarySettingLabel: 'Motion Blur & Bloom',
    secondarySettingValue: 'Motion Blur Off · Shadows Low',
    secondarySettingDetail: 'Cuts heavy post-processing draw calls and preserves battery headroom in Fontaine and Natlan.',
    extraFaqQuestion: (name) => `Does Genshin Impact overheat ${name} at 60 FPS?`,
    extraFaqAnswer: (name, _hz, cooling) =>
      `Sustained 60 FPS in Genshin Impact heavily loads mobile GPUs. ${name} uses ${cooling}; lowering Shadow Quality and Volumetric Fog reduces throttling.`
  },
  'honkai-star-rail': {
    workloadDescription: 'turn-based ultimate animations and dense city hubs in Honkai Star Rail',
    presetTip: 'Low or Medium Render Quality preserves crisp battle UI while preventing sustained thermal throttling.',
    targetFpsLabel: (fps) => (fps >= 55 ? '60 FPS Mode' : '30 FPS Mode'),
    secondarySettingLabel: 'Render Quality & Light',
    secondarySettingValue: '0.8x–1.0x Render · Bloom Low',
    secondarySettingDetail: 'Balances character visual fidelity against prolonged battery drain and SoC heat.',
    extraFaqQuestion: (name) => `Should you run 30 FPS or 60 FPS in Honkai Star Rail on ${name}?`,
    extraFaqAnswer: (name, _hz, cooling) =>
      `60 FPS feels fluid in menus and combat; if ${name} warms quickly under ${cooling}, dropping Shadows and Reflection Quality stabilizes thermals.`
  },
  'mobile-legends-bang-bang': {
    workloadDescription: '5v5 Land of Dawn ranked lanes and heavy late-game teamfights in Mobile Legends: Bang Bang',
    presetTip: 'Smooth or Medium graphics with Outline Off keep teamfight animations smooth at 90 or 120Hz Refresh Rate.',
    targetFpsLabel: (fps) => (fps >= 110 ? 'Ultra (120 FPS)' : fps >= 80 ? 'Super (90 FPS)' : fps >= 55 ? 'High (60 FPS)' : 'Normal'),
    secondarySettingLabel: 'Shadow & HD Mode',
    secondarySettingValue: 'Shadows Off · HD Mode Off',
    secondarySettingDetail: 'Reduces late-game Lord fight frame drops and prevents thermal throttling on longer ranked streaks.',
    extraFaqQuestion: (name) => `Can ${name} run Ultra 120 FPS Refresh Rate in Mobile Legends?`,
    extraFaqAnswer: (name, displayHz) =>
      displayHz >= 90
        ? `${name} includes a ${displayHz}Hz display; reaching Super (90 FPS) or Ultra (120 FPS) Refresh Rate depends on both GPU headroom and Moonton device whitelisting.`
        : `${name} uses a ${displayHz}Hz display, capping visible frame presentation at ${displayHz} FPS.`
  },
  'league-of-legends-wild-rift': {
    workloadDescription: '5v5 Summoners Rift matches, Baron fights, and skillshot combos in League of Legends: Wild Rift',
    presetTip: 'Low or Medium Graphics with Post-Processing Off minimizes shader hitches when ten champions cast ultimates together.',
    targetFpsLabel: (fps) => (fps >= 110 ? '120 FPS' : fps >= 80 ? '90 FPS' : fps >= 55 ? '60 FPS' : '30 FPS'),
    secondarySettingLabel: 'Post-Processing & Resolution',
    secondarySettingValue: 'Post-Proc Off · Medium Res',
    secondarySettingDetail: 'Lowers fill-rate load during Baron and Elder Dragon skirmishes while preserving crisp spell indicators.',
    extraFaqQuestion: (name) => `Does ${name} support 90 FPS or 120 FPS in Wild Rift?`,
    extraFaqAnswer: (name, displayHz, cooling) =>
      `Supporting 90 or 120 FPS in Wild Rift requires a high-refresh screen (${displayHz}Hz on ${name}), Riot client unlocking, and sustained cooling (${cooling}).`
  },
  'pokemon-unite': {
    workloadDescription: '5v5 Aeos arena battles and final-stretch teamfights in Pokémon UNITE',
    presetTip: 'Low or Medium Graphics Quality helps prevent Unity particle stutters during crowded scoring pushes.',
    targetFpsLabel: (fps) => (fps >= 50 ? 'High (60 FPS)' : 'Medium / Low'),
    secondarySettingLabel: 'Frame Rate & Effects',
    secondarySettingValue: 'Frame Rate High · Low Effects',
    secondarySettingDetail: 'Locks smooth 60 FPS animation responsiveness even when Unite Moves overlap in final-minute teamfights.',
    extraFaqQuestion: (name) => `Is Pokémon UNITE capped at 60 FPS on ${name}?`,
    extraFaqAnswer: (name, displayHz) =>
      `Yes, the mobile version of Pokémon UNITE tops out at its High (60 FPS) Frame Rate setting, even on ${displayHz}Hz screens like ${name}.`
  }
};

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
  const isHardwareGyro = device.gyroscope.toLowerCase().includes('hardware');

  const recommendedGuides: RelatedGuideLink[] = getGuidesForGame(gameSlug).map((guide) => ({
    slug: guide.slug,
    title: guide.title,
    category: guide.category,
    readTime: guide.readTime
  }));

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

    const headlineBadge = mpLow.fps === null ? 'Estimate N/A' : `${mpLow.fps} FPS Est.`;
    const summaryVerdict =
      mpLow.fps === null
        ? `${displayName} does not list enough AnTuTu or RAM metadata for a reliable Call of Duty Mobile hardware estimate.`
        : `Estimated around ${mpLow.fps} FPS in Multiplayer and ${brLow.fps ?? mpLow.fps} FPS in Battle Royale on Low graphics (${device.displayRefreshRate}Hz ${device.screenSize}).`;
    const recommendedSettings: RecommendedSettingItem[] =
      mpLow.fps === null
        ? [{ label: 'Estimate Status', value: 'Unavailable', detail: 'Missing AnTuTu or RAM specs in catalog for hardware modeling.' }]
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
              value: isHardwareGyro ? 'On (Hardware)' : 'ADS / Off',
              detail: `${device.gyroscope} paired with ${device.coolingSystem}.`
            }
          ];

    return { displayName, headlineBadge, summaryVerdict, recommendedSettings, analysisParagraphs, faqs, sameBrandPeers, similarTierPeers, recommendedGuides };
  }

  if (gameSlug === 'pubg-mobile') {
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
      ? [{ label: 'Playability Status', value: 'Unsupported Hardware', detail: 'Below PUBG Mobile 64-bit / RAM baseline for reliable classic matches.' }]
      : [
          { label: 'Graphics & Frame Rate', value: `Smooth · ${device.maxSupportedFps} FPS`, detail: `Averages ${smooth.fps} FPS (${smooth.min}–${smooth.max} FPS range).` },
          { label: 'Style & Shadows', value: 'Colorful · Shadows Off', detail: 'Maximizes enemy silhouette separation across Erangel and Miramar.' },
          { label: 'Gyroscope & Cooling', value: device.gyroscope, detail: `${device.coolingSystem} with ${device.batteryCapacity.toLocaleString()} mAh cell.` }
        ];

    return { displayName, headlineBadge, summaryVerdict, recommendedSettings, analysisParagraphs, faqs, sameBrandPeers, similarTierPeers, recommendedGuides };
  }

  // Uniform Hardware-Based games handler across all non-PUBG, non-COD titles
  const profile = ESTIMATED_GAME_PROFILES[gameSlug];
  const lowPreset = game.presets[0];
  const highPreset = game.presets[game.presets.length - 1];
  const primaryMode = game.modes[0];
  const lowPerf = getGamePerformance(device, gameSlug, lowPreset, primaryMode);
  const highPerf = getGamePerformance(device, gameSlug, highPreset, primaryMode);

  const headlineBadge = lowPerf.fps === null ? 'Estimate N/A' : `${lowPerf.fps} FPS Est.`;
  const summaryVerdict =
    lowPerf.fps === null
      ? `${displayName} lacks sufficient AnTuTu or RAM metadata for a ${game.name} hardware estimate.`
      : `Estimated around ${lowPerf.fps} FPS on ${lowPreset} graphics (${lowPerf.min}–${lowPerf.max} FPS) and ${highPerf.fps ?? lowPerf.fps} FPS on ${highPreset} in ${game.name}.`;

  const recommendedSettings: RecommendedSettingItem[] =
    lowPerf.fps === null
      ? [{ label: 'Estimate Status', value: 'Unavailable', detail: 'Missing AnTuTu or RAM specs in catalog for hardware modeling.' }]
      : [
          {
            label: 'Graphics Quality',
            value: game.presets.length > 1 && lowPerf.fps >= 55 ? `${lowPreset} or ${game.presets[1]}` : lowPreset,
            detail: `${lowPreset} estimates ${lowPerf.fps} FPS (${lowPerf.min}–${lowPerf.max} FPS) for ${profile.workloadDescription}.`
          },
          {
            label: 'Frame Rate Target',
            value: profile.targetFpsLabel(lowPerf.fps),
            detail: `Matched cleanly against the ${device.displayRefreshRate}Hz panel.`
          },
          {
            label: profile.secondarySettingLabel,
            value: profile.secondarySettingValue,
            detail: profile.secondarySettingDetail
          },
          {
            label: 'Cooling & Battery',
            value: `${device.batteryCapacity.toLocaleString()} mAh`,
            detail: `${device.coolingSystem} with ${device.gyroscope}.`
          }
        ];

  const analysisParagraphs = [
    lowPerf.fps === null
      ? `${displayName} does not have sufficient benchmark score and RAM fields in our catalog to calculate an independent ${game.name} FPS estimate.`
      : `Powered by ${device.chipset} and ${device.gpu} with ${ramText} (${antutuText}), ${displayName} is hardware-estimated around ${lowPerf.fps} FPS (${lowPerf.min}–${lowPerf.max} FPS range) on ${lowPreset} graphics for ${profile.workloadDescription}.`,
    `Raising visual quality to ${highPreset} adds GPU shader and lighting load, shifting the hardware estimate to ${highPerf.fps !== null ? `${highPerf.fps} FPS (${highPerf.min}–${highPerf.max} FPS)` : 'reduced stability'}. ${profile.presetTip}`,
    `Sustained play relies on its ${device.coolingSystem} and ${device.batteryCapacity.toLocaleString()} mAh cell, with ${device.gyroscope} available. Actual frame delivery depends on game client version, OS firmware, and room temperature.`
  ];

  const faqs: GameDeviceFaqItem[] = [
    {
      question: `How much FPS does ${displayName} get in ${game.name}?`,
      answer:
        lowPerf.fps === null
          ? `Hardware estimate is currently unavailable for ${displayName} due to missing benchmark metadata.`
          : `Our hardware model estimates ${lowPerf.fps} FPS on ${lowPreset} graphics and ${highPerf.fps ?? lowPerf.fps} FPS on ${highPreset} graphics in ${game.name}. Actual FPS varies with updates and thermals.`
    },
    {
      question: `What are the best ${game.name} graphics settings for ${displayName}?`,
      answer: `Use ${lowPreset}${game.presets.length > 1 ? ` or ${game.presets[1]}` : ''} graphics with Shadows reduced and the highest stable frame cap supported by your ${device.displayRefreshRate}Hz screen.`
    },
    {
      question: profile.extraFaqQuestion(displayName),
      answer: profile.extraFaqAnswer(displayName, device.displayRefreshRate, device.coolingSystem)
    },
    {
      question: `How are ${displayName} display and cooling specs suited for ${game.name}?`,
      answer: `${displayName} carries a ${device.displayRefreshRate}Hz ${device.screenSize} screen, ${ramText} RAM, ${device.coolingSystem}, ${device.gyroscope}, and a ${device.batteryCapacity.toLocaleString()} mAh battery.`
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
    similarTierPeers,
    recommendedGuides
  };
}
