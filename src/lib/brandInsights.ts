import { DEVICES_DATA, getDevicesByBrand } from '@/data/devices';
import { getGame, type GameSlug } from '@/lib/games';
import { getDeviceGameMaxFps } from '@/lib/gamePerformance';
import type { DeviceInfo } from '@/types/device';

export const INDEXABLE_BRAND_MIN_DEVICES = 3;

export interface BrandGamingSummary {
  totalModels: number;
  indexable: boolean;
  topFps: number;
  maxRefreshHz: number;
  highFpsCount: number;
  hardwareGyroCount: number;
  coolingSystemsCount: number;
  topChipsets: string[];
  editorialSummary: string;
}

export function isBrandIndexable(brandSlug: string): boolean {
  return getDevicesByBrand(brandSlug).length >= INDEXABLE_BRAND_MIN_DEVICES;
}

export function isDeviceGameIndexable(
  device: { antutuScore?: number },
  gameSlug: GameSlug
): boolean {
  if (gameSlug === 'pubg-mobile') return true;
  return typeof device.antutuScore === 'number' && Number.isFinite(device.antutuScore) && device.antutuScore > 0;
}

export function buildBrandGamingSummary(
  brandName: string,
  devices: DeviceInfo[],
  gameSlug: GameSlug = 'pubg-mobile'
): BrandGamingSummary {
  const game = getGame(gameSlug);
  const fpsValues = devices.map((d) =>
    gameSlug === 'pubg-mobile' ? d.maxSupportedFps : getDeviceGameMaxFps(d, gameSlug)
  );
  const topFps = fpsValues.length > 0 ? Math.max(...fpsValues) : 0;
  const maxRefreshHz = devices.length > 0 ? Math.max(...devices.map((d) => d.displayRefreshRate)) : 60;
  const highFpsCount = fpsValues.filter((fps) => fps >= 90).length;
  const hardwareGyroCount = devices.filter((d) =>
    d.gyroscope.toLowerCase().includes('hardware')
  ).length;
  const coolingSystemsCount = devices.filter((d) =>
    /fan|vapor|vc|liquid|ice|cryo|gamecool/i.test(d.coolingSystem)
  ).length;

  const chipsetCounts = new Map<string, number>();
  for (const d of devices) {
    if (!d.chipset) continue;
    chipsetCounts.set(d.chipset, (chipsetCounts.get(d.chipset) ?? 0) + 1);
  }
  const topChipsets = Array.from(chipsetCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);

  const gameLabel = game?.shortName ?? 'PUBG Mobile';
  const indexable = devices.length >= INDEXABLE_BRAND_MIN_DEVICES;

  const chipText = topChipsets.length > 0 ? ` powered primarily by ${topChipsets.join(', ')}` : '';
  const editorialSummary =
    devices.length < INDEXABLE_BRAND_MIN_DEVICES
      ? `${brandName} currently has ${devices.length} cataloged ${devices.length === 1 ? 'model' : 'models'} in the Aimrox database${chipText}, peaking at ${topFps > 0 ? `${topFps} FPS` : 'basic compatibility'} in ${gameLabel}. Open an individual phone card below for complete preset limits, gyroscope hardware status, and thermal ratings.`
      : `${brandName} spans ${devices.length} cataloged smartphones and tablets${chipText}. Across ${gameLabel}, ${highFpsCount} ${brandName} ${highFpsCount === 1 ? 'model supports' : 'models support'} 90–${topFps} FPS smoothness on panels reaching ${maxRefreshHz}Hz, ${coolingSystemsCount} feature dedicated vapor-chamber or active cooling, and ${hardwareGyroCount} carry physical Hardware Gyroscope sensors for low-latency aiming.`;

  return {
    totalModels: devices.length,
    indexable,
    topFps,
    maxRefreshHz,
    highFpsCount,
    hardwareGyroCount,
    coolingSystemsCount,
    topChipsets,
    editorialSummary
  };
}

export function getSubstantialBrandCount(): number {
  const counts = new Map<string, number>();
  for (const d of DEVICES_DATA) {
    counts.set(d.brandSlug, (counts.get(d.brandSlug) ?? 0) + 1);
  }
  let substantial = 0;
  for (const c of counts.values()) {
    if (c >= INDEXABLE_BRAND_MIN_DEVICES) substantial++;
  }
  return substantial;
}
