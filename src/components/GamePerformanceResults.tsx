import { getGame, type GameSlug } from '@/lib/games';
import { formatGameConfidenceLabel, getGamePerformance } from '@/lib/gamePerformance';
import type { DeviceInfo } from '@/types/device';

/** Show every preset and mode together, with no additional selection step. */
export function GamePerformanceResults({ device, gameSlug }: { device: DeviceInfo; gameSlug: GameSlug }) {
  const game = getGame(gameSlug)!;
  return (
    <div className="space-y-5">
      <h3 className="text-lg font-semibold">All graphics presets</h3>
      {game.modes.map((mode) => (
        <section key={mode} aria-label={`${mode} graphics results`} className="space-y-3">
          <h4 className="font-semibold text-[#525866]">{mode}</h4>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {game.presets.map((preset) => {
              const result = getGamePerformance(device, gameSlug, preset, mode);
              return (
                <article key={preset} className="rounded-lg border border-[#e2e5ea] bg-white p-4 space-y-2">
                  <h5 className="font-semibold text-[#0b0c0e]">{preset}</h5>
                  <p className="text-2xl font-semibold tabular-nums text-[#0b0c0e]">
                    {result.fps === null ? 'Unavailable' : result.confidence === 'Unsupported' ? 'Unsupported' : `${result.fps} FPS`}
                  </p>
                  {result.fps !== null && result.fps > 0 && <p className="text-sm text-[#525866]">{result.min}–{result.max} FPS range</p>}
                  <p className="text-xs font-semibold text-[#1f2de6]">{formatGameConfidenceLabel(result.confidence)}</p>
                  {gameSlug === 'pubg-mobile' && (
                    <p className="text-xs leading-relaxed text-[#525866]">{result.note}</p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
