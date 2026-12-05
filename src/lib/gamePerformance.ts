import type { DeviceInfo, GraphicsTier } from '@/types/device';
import { getGame, type GameSlug } from './games';

export type ThermalRiskTier = 'Low' | 'Moderate' | 'High' | 'Severe';

export interface GamePerformance {
  fps: number | null;
  min: number | null;
  max: number | null;
  confidence: string;
  note: string;
  stability: number | null;
  thermalRisk: ThermalRiskTier | null;
  batteryDrainPerHour: number | null;
}

export interface GameThermalCurveResult {
  throttledFps: number;
  temperature: number;
  throttlingPercent: number;
}

export interface GameRecommendation {
  statusLabel: string;
  recommendation: string;
}

interface EstimatedGameModelConfig {
  tierBaseFps: readonly [number, number, number, number, number, number];
  qualityFactors: readonly number[];
  modeFactors: Record<string, number>;
  modeCeilings: Record<string, number>;
  heavyRamSensitive?: boolean;
  thermalIntensity?: number;
  caveat: string;
}

const GAME_MODEL_CONFIG: Record<Exclude<GameSlug, 'pubg-mobile'>, EstimatedGameModelConfig> = {
  'call-of-duty-mobile': {
    tierBaseFps: [16, 24, 36, 52, 75, 110],
    qualityFactors: [1, 0.85, 0.68, 0.54],
    modeFactors: { Multiplayer: 1, 'Battle Royale': 0.78 },
    modeCeilings: { Multiplayer: 120, 'Battle Royale': 60 },
    caveat: 'Multiplayer and Battle Royale use separate workload estimates.'
  },
  'free-fire': {
    tierBaseFps: [24, 36, 48, 60, 60, 60],
    qualityFactors: [1, 0.86, 0.7],
    modeFactors: { 'Battle Royale': 1 },
    modeCeilings: { 'Battle Royale': 60 },
    caveat: 'Standard Free Fire only; Free Fire MAX is not modeled.'
  },
  'blood-strike': {
    tierBaseFps: [28, 42, 60, 82, 105, 120],
    qualityFactors: [1, 0.88, 0.76, 0.64],
    modeFactors: { 'Battle Royale': 0.92, 'Squad Fight': 1 },
    modeCeilings: { 'Battle Royale': 120, 'Squad Fight': 120 },
    caveat: 'Lightweight competitive engine allows higher frame targets on mid-range and flagship GPUs.'
  },
  'arena-breakout': {
    tierBaseFps: [18, 28, 40, 56, 78, 90],
    qualityFactors: [1, 0.84, 0.68, 0.52],
    modeFactors: { 'Tactical Extraction': 1 },
    modeCeilings: { 'Tactical Extraction': 90 },
    heavyRamSensitive: true,
    caveat: 'Tactical extraction maps place elevated shader and RAM demands on mobile GPUs.'
  },
  'standoff-2': {
    tierBaseFps: [30, 48, 60, 90, 112, 120],
    qualityFactors: [1, 0.92, 0.82, 0.7],
    modeFactors: { 'Competitive 5v5': 1 },
    modeCeilings: { 'Competitive 5v5': 120 },
    caveat: 'Compact 5v5 maps scale cleanly up to 120Hz displays when unlocked by your device.'
  },
  'critical-ops': {
    tierBaseFps: [30, 45, 60, 85, 110, 120],
    qualityFactors: [1, 0.9, 0.8, 0.68],
    modeFactors: { 'Defuse 5v5': 1 },
    modeCeilings: { 'Defuse 5v5': 120 },
    caveat: 'Competitive 5v5 defuse maps favor frame stability on high-refresh screens.'
  },
  'fortnite-mobile': {
    tierBaseFps: [15, 22, 30, 44, 68, 90],
    qualityFactors: [1, 0.8, 0.62, 0.45],
    modeFactors: { 'Battle Royale': 1 },
    modeCeilings: { 'Battle Royale': 90 },
    heavyRamSensitive: true,
    caveat: 'Unreal Engine mobile builds require strong 64-bit GPUs and 6GB+ RAM for higher presets.'
  },
  'genshin-impact': {
    tierBaseFps: [15, 22, 30, 42, 54, 60],
    qualityFactors: [1, 0.9, 0.78, 0.65, 0.54],
    modeFactors: { 'Open World': 1 },
    modeCeilings: { 'Open World': 60 },
    heavyRamSensitive: true,
    caveat: 'Open-world rendering is heavily GPU and thermally bound; modeled conservatively up to 60 FPS.'
  },
  'honkai-star-rail': {
    tierBaseFps: [18, 25, 34, 46, 56, 60],
    qualityFactors: [1, 0.9, 0.8, 0.68, 0.56],
    modeFactors: { 'Exploration & Combat': 1 },
    modeCeilings: { 'Exploration & Combat': 60 },
    heavyRamSensitive: true,
    caveat: 'Heavy post-processing and urban zones scale steeply above Medium quality; modeled conservatively up to 60 FPS.'
  },
  'mobile-legends-bang-bang': {
    tierBaseFps: [26, 40, 58, 78, 102, 120],
    qualityFactors: [1, 0.9, 0.78, 0.66],
    modeFactors: { 'Ranked 5v5': 1 },
    modeCeilings: { 'Ranked 5v5': 120 },
    caveat: '5v5 teamfight particle bursts scale with Ultra graphics; 90/120Hz Refresh Rate options depend on official client whitelisting.'
  },
  'league-of-legends-wild-rift': {
    tierBaseFps: [24, 36, 54, 74, 98, 120],
    qualityFactors: [1, 0.88, 0.76, 0.62],
    modeFactors: { '5v5 Ranked': 1 },
    modeCeilings: { '5v5 Ranked': 120 },
    heavyRamSensitive: true,
    caveat: 'Post-processing, character inking, and 120 FPS modes increase sustained GPU and RAM pressure.'
  },
  'pokemon-unite': {
    tierBaseFps: [22, 34, 46, 56, 60, 60],
    qualityFactors: [1, 0.9, 0.78, 0.66],
    modeFactors: { '5v5 Unite Battle': 1 },
    modeCeilings: { '5v5 Unite Battle': 60 },
    caveat: 'Mobile client frame rate tops out at 60 FPS (High Frame Rate) regardless of higher display refresh rates.'
  }
};

export const ESTIMATE_METHOD =
  'Hardware model v1: uses catalog AnTuTu score, the lowest listed RAM configuration, graphics quality scaling, mode workload factors, and display refresh rate. Scores from different benchmark versions are approximate. These are uncalibrated estimates, not measured benchmarks or confirmation of official game support or FPS whitelisting.';

function getCoolingBonus(coolingSystem: string): number {
  const lower = coolingSystem.toLowerCase();
  if (lower.includes('fan') || lower.includes('active') || lower.includes('gamecool') || lower.includes('ice')) {
    return 4;
  }
  if (lower.includes('vapor chamber') || lower.includes('liquid') || lower.includes('vc')) {
    return 2;
  }
  return 0;
}

/** Independent model: PUBG frame caps and unsupported flags never determine other games. */
export function getGamePerformance(
  device: DeviceInfo,
  gameSlug: GameSlug,
  preset: string,
  mode?: string
): GamePerformance {
  const game = getGame(gameSlug);
  if (!game) {
    throw new Error(`Unknown game: ${gameSlug}`);
  }
  if (!(game.presets as readonly string[]).includes(preset) || (mode && !(game.modes as readonly string[]).includes(mode))) {
    throw new Error('Invalid game preset or mode');
  }

  if (gameSlug === 'pubg-mobile') {
    const setting = device.graphicsModes[preset as GraphicsTier];
    const supported = !device.isUnsupportedHardware && device.maxSupportedFps > 0 && setting.supported;
    return {
      fps: supported ? setting.estimatedFps : 0,
      min: supported ? setting.fpsMin : 0,
      max: supported ? setting.fpsMax : 0,
      confidence: supported ? setting.confidenceLevel : 'Unsupported',
      note: setting.notes || 'From the existing PUBG Mobile device profile.',
      stability: supported ? setting.stabilityScore : 0,
      thermalRisk: supported ? setting.thermalRisk : 'Severe',
      batteryDrainPerHour: supported ? setting.batteryDrainPerHour : 0
    };
  }

  const score = device.antutuScore;
  const ramValues = device.ramOptions
    .map((value) => {
      const amount = Number.parseFloat(value);
      return /mb/i.test(value) ? amount / 1024 : amount;
    })
    .filter((value) => Number.isFinite(value) && value > 0);

  if (!score || !Number.isFinite(score) || score <= 0 || !ramValues.length) {
    return {
      fps: null,
      min: null,
      max: null,
      confidence: 'Not enough data',
      note: 'This device has a page, but its catalog hardware data is insufficient for a responsible FPS estimate.',
      stability: null,
      thermalRisk: null,
      batteryDrainPerHour: null
    };
  }

  const config = GAME_MODEL_CONFIG[gameSlug];
  const ram = Math.min(...ramValues);
  const tier =
    score >= 1500000 ? 5 : score >= 900000 ? 4 : score >= 500000 ? 3 : score >= 250000 ? 2 : score >= 120000 ? 1 : 0;

  const base = config.tierBaseFps[tier];
  const presetIndex = (game.presets as readonly string[]).indexOf(preset);
  const qualityFactor = config.qualityFactors[presetIndex] ?? 1;
  const activeMode = mode || game.modes[0];
  const modeFactor = config.modeFactors[activeMode] ?? 1;
  const ramFactor = config.heavyRamSensitive
    ? ram < 3
      ? 0.55
      : ram < 4
        ? 0.74
        : ram < 6
          ? 0.88
          : 1
    : ram < 2
      ? 0.55
      : ram < 4
        ? 0.8
        : 1;

  // Conservative model ceilings, NOT assertions about official game frame-rate limits.
  const modeCap = config.modeCeilings[activeMode] ?? 60;
  const ceiling = Math.min(device.displayRefreshRate || 60, modeCap);
  const fps = Math.max(1, Math.min(ceiling, Math.round(base * qualityFactor * ramFactor * modeFactor)));

  const coolingBonus = getCoolingBonus(device.coolingSystem);
  const presetCount = Math.max(1, game.presets.length - 1);
  const qualityRatio = presetIndex / presetCount;
  const ramPenalty = config.heavyRamSensitive && ram < 6 ? 7 : ram < 4 ? 5 : 0;
  const rawStability =
    82 +
    tier * 2.4 +
    coolingBonus -
    qualityRatio * 7.5 -
    ramPenalty -
    (config.heavyRamSensitive ? 2 : 0);
  const stability = Math.max(66, Math.min(99, Math.round(rawStability)));

  const thermalScore =
    qualityRatio * 2.1 +
    (fps >= 90 ? 1.15 : fps >= 60 ? 0.55 : 0.2) +
    (config.heavyRamSensitive ? 0.85 : 0) +
    (tier <= 1 ? 0.5 : 0) -
    coolingBonus * 0.25;

  const thermalRisk: ThermalRiskTier =
    thermalScore >= 3.25
      ? 'High'
      : thermalScore >= 1.55
        ? 'Moderate'
        : 'Low';

  const batteryDrainPerHour = Math.max(
    10,
    Math.min(
      30,
      Math.round(
        10 +
          fps / 16 +
          qualityRatio * 7 +
          (config.heavyRamSensitive ? 3 : 0) -
          (tier >= 5 ? 1 : 0)
      )
    )
  );

  return {
    fps,
    min: Math.max(1, Math.round(fps * 0.7)),
    max: Math.min(ceiling, Math.round(fps * 1.15)),
    confidence: 'Estimated',
    note: `Hardware estimate for ${preset} graphics, ${activeMode}, using ${ram} GB RAM. Actual FPS depends on game version, available frame-rate settings, temperature and OS compatibility. ${config.caveat}`,
    stability,
    thermalRisk,
    batteryDrainPerHour
  };
}

/** Thermal throttling curve across 0-60 minutes for any supported game & preset. */
export function getGameThermalThrottledFps(
  baseFps: number | null,
  thermalRisk: ThermalRiskTier | null,
  minutesPlayed: number
): GameThermalCurveResult {
  if (!baseFps || baseFps <= 0) {
    return { throttledFps: 0, temperature: 31, throttlingPercent: 0 };
  }

  let tempRisePerMin = 0.32;
  let dropFactor = 0;

  if (thermalRisk === 'Low') {
    tempRisePerMin = 0.22;
    if (minutesPlayed > 20) dropFactor = 0.03;
  } else if (thermalRisk === 'Moderate') {
    tempRisePerMin = 0.35;
    if (minutesPlayed > 15) dropFactor = 0.08;
    if (minutesPlayed > 30) dropFactor = 0.12;
  } else if (thermalRisk === 'High') {
    tempRisePerMin = 0.48;
    if (minutesPlayed > 10) dropFactor = 0.12;
    if (minutesPlayed > 25) dropFactor = 0.22;
  } else {
    tempRisePerMin = 0.6;
    if (minutesPlayed > 10) dropFactor = 0.25;
    if (minutesPlayed > 25) dropFactor = 0.4;
  }

  const temperature = Math.min(Math.round(33 + tempRisePerMin * minutesPlayed), 47);
  const minFloor = Math.min(baseFps, 15);
  const throttledFps = Math.max(Math.round(baseFps * (1 - dropFactor)), minFloor);
  const throttlingPercent = Math.round(dropFactor * 100);

  return { throttledFps, temperature, throttlingPercent };
}

/** Highest modeled or verified FPS across the primary preset of a game. */
export function getDeviceGameMaxFps(device: DeviceInfo, gameSlug: GameSlug): number {
  const game = getGame(gameSlug);
  if (!game) return 0;
  if (gameSlug === 'pubg-mobile') {
    return device.isUnsupportedHardware ? 0 : device.maxSupportedFps;
  }
  const primary = getGamePerformance(device, gameSlug, game.presets[0], game.modes[0]);
  return primary.fps ?? 0;
}

/** Uniform hardware status summary & practical tip for all 13 games. */
export function getGameRecommendation(
  device: DeviceInfo,
  gameSlug: GameSlug,
  mode?: string
): GameRecommendation {
  const game = getGame(gameSlug);
  if (!game) {
    return { statusLabel: 'Unavailable', recommendation: 'Unknown game profile.' };
  }

  if (gameSlug === 'pubg-mobile' && (device.isUnsupportedHardware || device.maxSupportedFps === 0)) {
    return {
      statusLabel: 'Hardware Incompatible — PUBG Mobile Unsupported',
      recommendation: `${device.brand} ${device.model} sits below PUBG Mobile 64-bit / RAM requirements for reliable matches.`
    };
  }

  const activeMode = mode || game.modes[0];
  const basePreset = game.presets[0];
  const perf = getGamePerformance(device, gameSlug, basePreset, activeMode);

  if (perf.fps === null || perf.fps === 0) {
    return {
      statusLabel: 'Hardware Metadata Pending',
      recommendation: `${device.brand} ${device.model} lacks benchmark score or RAM fields for automated ${game.name} modeling.`
    };
  }

  const fps = perf.fps;
  const statusLabel =
    fps >= 115
      ? `High-Refresh 120 FPS Tier (${activeMode})`
      : fps >= 85
        ? `Fluid 90 FPS Tier (${activeMode})`
        : fps >= 55
          ? `Steady 60 FPS Tier (${activeMode})`
          : fps >= 35
            ? `Playable 40 FPS Tier (${activeMode})`
            : `Entry Sub-35 FPS Tier (${activeMode})`;

  const recommendation =
    fps >= 90
      ? `Run ${basePreset} graphics paired with the highest unlocked frame-rate cap on your ${device.displayRefreshRate}Hz screen to get the sharpest ${game.shortName} response from ${device.chipset}.`
      : fps >= 55
        ? `Stick to ${basePreset} graphics with Shadows reduced so ${device.chipset} holds consistent ~${fps} FPS across long ${activeMode} sessions without early overheating.`
        : `Keep visual preset at ${basePreset}, close background sync apps, and lower shadows to keep frame pacing steady on ${device.chipset}.`;

  return { statusLabel, recommendation };
}

/** Maps internal confidence tokens to public UI badge labels. */
export function formatGameConfidenceLabel(confidence: string): string {
  if (confidence === 'Estimated') return 'Hardware-Based FPS';
  if (confidence === 'Verified') return 'Verified FPS';
  return confidence;
}
