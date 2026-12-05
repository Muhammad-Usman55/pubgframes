import type { DeviceInfo } from '@/types/device';
import { getGame, type GameSlug } from '@/lib/games';
import {
  formatGameConfidenceLabel,
  getGamePerformance,
  getGameRecommendation,
  getGameThermalThrottledFps
} from '@/lib/gamePerformance';
import { AlertTriangle, Search, ShieldCheck } from 'lucide-react';
import { FpsGauge } from './FpsGauge';

interface EstimatedGameReadoutProps {
  gameSlug: GameSlug;
  device: DeviceInfo | null;
  gamingMinutes?: number;
  selectedMode?: string;
  onSelectMode?: (mode: string) => void;
}

export function EstimatedGameReadout({
  gameSlug,
  device,
  gamingMinutes = 0,
  selectedMode,
  onSelectMode
}: EstimatedGameReadoutProps) {
  const game = getGame(gameSlug)!;
  const preset = game.presets[0];
  const activeMode =
    selectedMode && (game.modes as readonly string[]).includes(selectedMode)
      ? selectedMode
      : game.modes[0];

  const basePerf = device ? getGamePerformance(device, gameSlug, preset, activeMode) : null;
  const isUnsupported = Boolean(
    device &&
      (basePerf?.confidence === 'Unsupported' ||
        basePerf?.fps === 0 ||
        (gameSlug === 'pubg-mobile' && (device.isUnsupportedHardware || device.maxSupportedFps === 0)))
  );
  const isMissingData = Boolean(device && basePerf?.fps === null);

  const thermalState = getGameThermalThrottledFps(
    isUnsupported ? 0 : (basePerf?.fps ?? null),
    basePerf?.thermalRisk ?? null,
    gamingMinutes
  );

  const displayFps = device && !isUnsupported && !isMissingData ? thermalState.throttledFps : 0;
  const rec = device ? getGameRecommendation(device, gameSlug, activeMode) : null;

  return (
    <div className="space-y-5">
      {game.modes.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {game.modes.map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onSelectMode?.(mode)}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                activeMode === mode
                  ? 'bg-[#1f2de6] text-white'
                  : 'bg-white text-[#3d4350] hover:bg-[#e2e5ea]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      )}

      <section aria-label={`${game.name} ${activeMode} FPS meter`} className="space-y-3">
        <FpsGauge
          fps={displayFps}
          isEmpty={!device || isMissingData}
          isUnsupported={isUnsupported}
          label={
            !device
              ? `${preset} preset`
              : isMissingData
                ? 'Data unavailable'
                : `${preset} · ${formatGameConfidenceLabel(basePerf!.confidence)}`
          }
        />

        <div className="text-center text-base font-medium text-[#0b0c0e]">
          {!device
            ? `Enter mobile name to see ${game.shortName} FPS & heat limits`
            : isUnsupported
              ? `Insufficient hardware (${game.shortName} unsupported)`
              : isMissingData
                ? `Hardware data unavailable for ${game.shortName}`
                : gamingMinutes > 0 && thermalState.throttlingPercent > 0
                  ? `Heat throttling drops FPS by ${thermalState.throttlingPercent}% at ${gamingMinutes}m (${thermalState.temperature}°C est.)`
                  : rec?.statusLabel}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <div className="p-3.5 rounded-md bg-[#ffffff]">
          <div className="text-sm text-[#3d4350]">{gameSlug === 'pubg-mobile' ? 'Combat range' : 'FPS range'}</div>
          <div className="text-base font-semibold text-[#0b0c0e] tabular-nums mt-0.5">
            {!device || isMissingData
              ? '--'
              : !isUnsupported && basePerf
                ? `${basePerf.min}–${basePerf.max} FPS`
                : 'N/A'}
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-[#ffffff]">
          <div className="text-sm text-[#3d4350]">Stability</div>
          <div
            className={`text-base font-semibold tabular-nums mt-0.5 ${
              device && !isUnsupported && !isMissingData ? 'text-[#166534]' : 'text-[#0b0c0e]'
            }`}
          >
            {!device || isMissingData
              ? '--'
              : !isUnsupported && basePerf?.stability !== null
                ? `${basePerf?.stability}%`
                : '0%'}
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-[#ffffff]">
          <div className="text-sm text-[#3d4350]">Thermal risk</div>
          <div
            className={`text-base font-semibold mt-0.5 ${
              !device || !basePerf?.thermalRisk
                ? 'text-[#0b0c0e]'
                : basePerf.thermalRisk === 'Low'
                  ? 'text-[#166534]'
                  : basePerf.thermalRisk === 'Moderate'
                    ? 'text-[#b45309]'
                    : 'text-[#b91c1c]'
            }`}
          >
            {!device || !basePerf?.thermalRisk ? '--' : basePerf.thermalRisk}
          </div>
        </div>

        <div className="p-3.5 rounded-md bg-[#ffffff]">
          <div className="text-sm text-[#3d4350]">Battery draw</div>
          <div className="text-base font-semibold text-[#0b0c0e] tabular-nums mt-0.5">
            {!device || isMissingData
              ? '--'
              : !isUnsupported && basePerf?.batteryDrainPerHour !== null
                ? `~${basePerf?.batteryDrainPerHour}% / hr`
                : 'N/A'}
          </div>
        </div>
      </div>

      {!device ? (
        <div className="p-3.5 rounded-md bg-[#ffffff] text-base text-[#0b0c0e] flex items-start gap-2.5">
          <Search className="w-4 h-4 text-[#1f2de6] shrink-0 mt-1" />
          <div>
            Type any brand or model like &ldquo;note 12&rdquo;, &ldquo;s24&rdquo;, or &ldquo;poco x6&rdquo; above, or pick a popular phone.
          </div>
        </div>
      ) : isUnsupported || isMissingData ? (
        <div className="p-3.5 rounded-md bg-[#fee2e2] text-[#991b1b] text-base flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-1" />
          <div>
            <strong>{isUnsupported ? 'Unsupported Device:' : 'Incomplete Metadata:'}</strong>{' '}
            {rec?.recommendation}
          </div>
        </div>
      ) : (
        <div className="p-3.5 rounded-md bg-[#ffffff] text-base text-[#0b0c0e] flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0 mt-1" />
          <div>
            <strong className="font-semibold">Tip:</strong> {rec?.recommendation}
          </div>
        </div>
      )}

      {gameSlug === 'free-fire' && (
        <p className="text-xs text-[#3d4350]">
          Standard Free Fire model up to 60 FPS; Free Fire MAX high-texture pack is not separately modeled.
        </p>
      )}
    </div>
  );
}
