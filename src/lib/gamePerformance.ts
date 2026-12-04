import type { DeviceInfo, GraphicsTier } from '@/types/device';
import { getGame, type GameSlug } from './games';

export interface GamePerformance {
  fps: number | null;
  min: number | null;
  max: number | null;
  confidence: string;
  note: string;
}

export const ESTIMATE_METHOD = 'Hardware model v1: uses catalog AnTuTu score, the lowest listed RAM configuration and display refresh rate. Scores from different benchmark versions are approximate. Graphics quality and COD mode apply workload adjustments. These are uncalibrated estimates, not measured benchmarks or confirmation of game support. OS compatibility and device-specific FPS unlocks are not verified.';

/** Independent model: PUBG frame caps and unsupported flags never determine other games. */
export function getGamePerformance(device: DeviceInfo, gameSlug: GameSlug, preset: string, mode?: string): GamePerformance {
  const game = getGame(gameSlug)!;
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
  const ramValues = device.ramOptions.map((value) => {
    const amount = Number.parseFloat(value);
    return /mb/i.test(value) ? amount / 1024 : amount;
  }).filter((value) => Number.isFinite(value) && value > 0);
  if (!score || !Number.isFinite(score) || score <= 0 || !ramValues.length) {
    return { fps: null, min: null, max: null, confidence: 'Not enough data', note: 'This device has a page, but its catalog hardware data is insufficient for a responsible FPS estimate.' };
  }
  const ram = Math.min(...ramValues);
  const tier = score >= 1500000 ? 5 : score >= 900000 ? 4 : score >= 500000 ? 3 : score >= 250000 ? 2 : score >= 120000 ? 1 : 0;
  const base = gameSlug === 'free-fire' ? [24, 36, 48, 60, 60, 60][tier] : [16, 24, 36, 52, 75, 110][tier];
  const presetIndex = (game.presets as readonly string[]).indexOf(preset);
  const qualityFactor = gameSlug === 'free-fire' ? [1, 0.86, 0.7][presetIndex] : [1, 0.85, 0.68, 0.54][presetIndex];
  const ramFactor = ram < 2 ? 0.55 : ram < 4 ? 0.8 : 1;
  const modeFactor = gameSlug === 'call-of-duty-mobile' && mode === 'Battle Royale' ? 0.78 : 1;
  // Conservative model ceilings, NOT assertions about official game frame-rate limits.
  const ceiling = Math.min(device.displayRefreshRate || 60, gameSlug === 'free-fire' || mode === 'Battle Royale' ? 60 : 120);
  const fps = Math.max(1, Math.min(ceiling, Math.round(base * qualityFactor * ramFactor * modeFactor)));
  return {
    fps, min: Math.max(1, Math.round(fps * 0.7)), max: Math.min(ceiling, Math.round(fps * 1.15)), confidence: 'Estimated',
    note: `Hardware estimate for ${preset} graphics, ${mode || game.modes[0]}, using ${ram} GB RAM. Actual FPS depends on game version, available frame-rate settings, temperature and OS compatibility. ${gameSlug === 'free-fire' ? 'Standard Free Fire only; Free Fire MAX is not modeled.' : 'Multiplayer and Battle Royale use separate workload estimates.'}`
  };
}
