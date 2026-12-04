import type { DeviceInfo, GraphicsTier } from '@/types/device';
import { getGame, type GameSlug } from './games';

export interface GamePerformance {
  fps: number | null;
  min: number | null;
  max: number | null;
  confidence: string;
  note: string;
}

interface EstimatedGameModelConfig {
  tierBaseFps: readonly [number, number, number, number, number, number];
  qualityFactors: readonly number[];
  modeFactors: Record<string, number>;
  modeCeilings: Record<string, number>;
  heavyRamSensitive?: boolean;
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
      note: setting.notes || 'From the existing PUBG Mobile device profile.'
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
      note: 'This device has a page, but its catalog hardware data is insufficient for a responsible FPS estimate.'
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

  return {
    fps,
    min: Math.max(1, Math.round(fps * 0.7)),
    max: Math.min(ceiling, Math.round(fps * 1.15)),
    confidence: 'Estimated',
    note: `Hardware estimate for ${preset} graphics, ${activeMode}, using ${ram} GB RAM. Actual FPS depends on game version, available frame-rate settings, temperature and OS compatibility. ${config.caveat}`
  };
}

/** Maps internal confidence tokens to public UI badge labels. */
export function formatGameConfidenceLabel(confidence: string): string {
  if (confidence === 'Estimated') return 'Hardware-Based FPS';
  if (confidence === 'Verified') return 'Verified FPS';
  return confidence;
}
