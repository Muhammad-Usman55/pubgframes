import { getGame, type GameSlug } from '@/lib/games';
import { formatGameConfidenceLabel, getGamePerformance } from '@/lib/gamePerformance';
import type { DeviceInfo } from '@/types/device';

/** Show every preset and mode together across any game with full stability, thermal, and battery metrics. */
export function GamePerformanceResults({ device, gameSlug }: { device: DeviceInfo; gameSlug: GameSlug }) {
  const game = getGame(gameSlug)!;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-[#0b0c0e]">All graphics presets</h3>
        <span className="text-xs font-medium text-[#525866]">
          {game.slug === 'pubg-mobile' ? 'Verified device profile' : 'Hardware-Based FPS estimates'}
        </span>
      </div>

      {game.modes.map((mode) => (
        <section key={mode} aria-label={`${mode} graphics results`} className="space-y-3">
          <h4 className="font-semibold text-[#525866]">{mode}</h4>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {game.presets.map((preset) => {
              const result = getGamePerformance(device, gameSlug, preset, mode);
              const isAvailable = result.fps !== null && result.fps > 0 && result.confidence !== 'Unsupported';

              return (
                <article
                  key={preset}
                  className={`rounded-lg border p-4 flex flex-col justify-between space-y-3 ${
                    isAvailable
                      ? 'border-[#e2e5ea] bg-white'
                      : 'border-[#e2e5ea] bg-[#f6f7f9] opacity-85'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="font-semibold text-[#0b0c0e]">{preset}</h5>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded ${
                          isAvailable
                            ? 'bg-[#e0e7ff] text-[#1f2de6]'
                            : 'bg-[#fee2e2] text-[#b91c1c]'
                        }`}
                      >
                        {formatGameConfidenceLabel(result.confidence)}
                      </span>
                    </div>

                    <div>
                      <p className="text-2xl font-semibold tabular-nums text-[#0b0c0e]">
                        {result.fps === null
                          ? 'Unavailable'
                          : result.confidence === 'Unsupported'
                            ? 'Unsupported'
                            : `${result.fps} FPS`}
                      </p>
                      {isAvailable && (
                        <p className="text-sm text-[#525866] tabular-nums">
                          {result.min}–{result.max} FPS range
                        </p>
                      )}
                    </div>

                    {isAvailable && result.stability !== null && (
                      <div className="space-y-1 pt-2 border-t border-[#eef0f3] text-[13px] tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-[#525866]">Stability</span>
                          <strong className="text-[#15803d] font-medium">{result.stability}%</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#525866]">Thermal</span>
                          <span
                            className={`font-medium ${
                              result.thermalRisk === 'Low'
                                ? 'text-[#15803d]'
                                : result.thermalRisk === 'Moderate'
                                  ? 'text-[#b45309]'
                                  : 'text-[#b91c1c]'
                            }`}
                          >
                            {result.thermalRisk}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#525866]">Battery draw</span>
                          <span className="text-[#0b0c0e] font-medium">~{result.batteryDrainPerHour}%/hr</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[#525866] pt-1">{result.note}</p>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
