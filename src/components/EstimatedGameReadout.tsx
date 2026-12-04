import type { DeviceInfo } from '@/types/device';
import { getGame, type GameSlug } from '@/lib/games';
import { formatGameConfidenceLabel, getGamePerformance } from '@/lib/gamePerformance';
import { FpsGauge } from './FpsGauge';

export function EstimatedGameReadout({ gameSlug, device }: { gameSlug: GameSlug; device: DeviceInfo | null }) {
  const game = getGame(gameSlug)!;
  const preset = game.presets[0];
  return (
    <div className="space-y-5">
      {game.modes.map((mode) => {
        const result = device ? getGamePerformance(device, gameSlug, preset, mode) : null;
        return (
          <section key={mode} aria-label={`${game.name} ${mode} FPS meter`} className="space-y-3">
            <h3 className="text-center text-sm font-semibold text-[#0b0c0e]">{mode} · {preset}</h3>
            <FpsGauge fps={result?.fps ?? 0} isEmpty={result?.fps == null} label={device && result?.fps === null ? 'Data unavailable' : `${preset} · Hardware-Based FPS`} />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md bg-white p-3.5"><p className="text-sm text-[#3d4350]">Hardware-Based range</p><p className="font-semibold tabular-nums">{result?.fps == null ? '—' : `${result.min}–${result.max} FPS`}</p></div>
              <div className="rounded-md bg-white p-3.5"><p className="text-sm text-[#3d4350]">Profile type</p><p className="font-semibold">{result?.confidence ? formatGameConfidenceLabel(result.confidence) : 'Select a phone'}</p></div>
            </div>
          </section>
        );
      })}
      <p className="rounded-md bg-white p-3.5 text-sm text-[#3d4350]">{device ? 'Hardware-Based FPS profiles modeled from SoC, GPU, AnTuTu, RAM, and display refresh rate.' : 'Enter your mobile name or pick a popular phone to see the Hardware-Based FPS meter and all graphics presets.'}</p>
      {gameSlug === 'free-fire' && <p className="text-xs text-[#3d4350]">Standard Free Fire; Free Fire MAX is not modeled.</p>}
    </div>
  );
}
