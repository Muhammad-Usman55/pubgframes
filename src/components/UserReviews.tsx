'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { DEVICES_DATA } from '@/data/devices';
import { GAMES, getGame, gameDeviceUrl, type GameSlug } from '@/lib/games';
import { getGamePerformance, getGameThermalThrottledFps } from '@/lib/gamePerformance';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { soundEffects } from '@/utils/soundEffects';

const LEADERBOARD_DEVICE_SLUGS = [
  'galaxy-s24-ultra',
  'asus-rog-phone-9-pro',
  'iphone-16-pro-max',
  'poco-f6-pro',
  'iqoo-13-5g',
  'poco-x6-pro-5g',
  'infinix-gt-20-pro-5g',
  'oneplus-12r'
];

export const UserReviews = () => {
  const [selectedGame, setSelectedGame] = useState<GameSlug>('pubg-mobile');
  const [filterTier, setFilterTier] = useState<'All' | 'High' | 'Mid'>('All');
  const game = getGame(selectedGame)!;

  const baseDevices = useMemo(() => {
    const picked = LEADERBOARD_DEVICE_SLUGS.map((slug) =>
      DEVICES_DATA.find((d) => d.slug === slug)
    ).filter((d): d is NonNullable<typeof d> => Boolean(d));
    return picked.length >= 6 ? picked : DEVICES_DATA.slice(0, 8);
  }, []);

  const leaderboardRows = useMemo(() => {
    const preset = game.presets[0];
    const mode = game.modes[0];

    const mapped = baseDevices.map((device) => {
      const perf = getGamePerformance(device, selectedGame, preset, mode);
      const curve = getGameThermalThrottledFps(perf.fps ?? 0, perf.thermalRisk, 30);
      const tempDelta = `+${Math.max(3, curve.temperature - 33)}°C`;

      return {
        device,
        fps: perf.fps ?? 0,
        stability: perf.stability ?? 0,
        presetMode: `${preset} · ${perf.fps ?? 0} FPS`,
        tempDelta
      };
    });

    mapped.sort((a, b) => {
      if (b.fps !== a.fps) return b.fps - a.fps;
      return b.stability - a.stability;
    });

    return mapped.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }, [baseDevices, selectedGame, game]);

  const filtered = leaderboardRows.filter((item) => {
    if (filterTier === 'High') return item.fps >= 90;
    if (filterTier === 'Mid') return item.fps > 0 && item.fps < 90;
    return true;
  });

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 reveal-on-scroll">
        <div className="space-y-1.5">
          <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
            {game.shortName} performance leaderboard
          </h2>
          <p className="text-base text-[#0b0c0e]">
            Sustained frame delivery, stability, and 30-minute thermal rise across top gaming hardware.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 bg-[#e2e5ea] p-1 rounded-md text-sm">
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setFilterTier('All');
            }}
            className={`px-3.5 py-1.5 rounded font-medium transition-colors duration-150 cursor-pointer ${
              filterTier === 'All' ? 'bg-[#ffffff] text-[#0b0c0e]' : 'text-[#3d4350] hover:text-[#0b0c0e]'
            }`}
          >
            All ranks
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setFilterTier('High');
            }}
            className={`px-3.5 py-1.5 rounded font-medium transition-colors duration-150 cursor-pointer ${
              filterTier === 'High' ? 'bg-[#ffffff] text-[#0b0c0e]' : 'text-[#3d4350] hover:text-[#0b0c0e]'
            }`}
          >
            90–120 FPS
          </button>
          <button
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setFilterTier('Mid');
            }}
            className={`px-3.5 py-1.5 rounded font-medium transition-colors duration-150 cursor-pointer ${
              filterTier === 'Mid' ? 'bg-[#ffffff] text-[#0b0c0e]' : 'text-[#3d4350] hover:text-[#0b0c0e]'
            }`}
          >
            40–89 FPS
          </button>
        </div>
      </div>

      {/* Game Switcher across All 13 Games */}
      <div className="flex overflow-x-auto sm:flex-wrap gap-1.5 pb-1 sm:pb-0 no-scrollbar">
        {GAMES.map((g) => (
          <button
            key={g.slug}
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setSelectedGame(g.slug);
              setFilterTier('All');
            }}
            className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedGame === g.slug
                ? 'bg-[#1f2de6] text-white'
                : 'bg-[#ffffff] border border-[#e2e5ea] text-[#0b0c0e] hover:bg-[#e2e5ea]'
            }`}
          >
            {g.shortName}
          </button>
        ))}
      </div>

      {/* Clean Data Table */}
      <div className="rounded-lg bg-[#ffffff] overflow-hidden reveal-on-scroll">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#525866]">
            {game.shortName} caps at {game.presets.length ? `${leaderboardRows[0]?.fps ?? 60} FPS` : '60 FPS'} on mobile, so no devices fall into this selected filter bracket.{' '}
            <button
              type="button"
              onClick={() => setFilterTier('All')}
              className="text-[#1f2de6] font-semibold underline cursor-pointer ml-1"
            >
              Show all ranks
            </button>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-base">
                <thead>
                  <tr className="bg-[#e2e5ea]/60 text-[#0b0c0e] text-sm font-medium">
                    <th className="py-4 px-5 w-16">#</th>
                    <th className="py-4 px-5">Device &amp; Processor</th>
                    <th className="py-4 px-5">Preset Mode</th>
                    <th className="py-4 px-5 text-right">{selectedGame === 'pubg-mobile' ? 'Measured FPS' : 'Est. FPS'}</th>
                    <th className="py-4 px-5 text-right">Stability</th>
                    <th className="py-4 px-5 text-right">30m Temp Rise</th>
                    <th className="py-4 px-5 text-right">Review</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <tr key={row.device.id} className="even:bg-[#f6f7f9] hover:bg-[#eef0f3] transition-colors duration-150">
                      <td className="py-4 px-5 tabular-nums font-medium text-[#3d4350]">
                        {row.rank}
                      </td>
                      <td className="py-4 px-5">
                        <div className="font-semibold text-[#0b0c0e]">
                          {formatDeviceName(row.device.brand, row.device.model)}
                        </div>
                        <div className="text-sm text-[#3d4350]">{row.device.chipset}</div>
                      </td>
                      <td className="py-4 px-5 text-[#3d4350] text-base">{row.presetMode}</td>
                      <td className="py-4 px-5 text-right tabular-nums font-semibold text-[#166534]">
                        {row.fps} FPS
                      </td>
                      <td className="py-4 px-5 text-right tabular-nums font-medium text-[#0b0c0e]">
                        {row.stability}%
                      </td>
                      <td className="py-4 px-5 text-right tabular-nums text-[#3d4350]">
                        <span className="text-[#0b0c0e] font-medium">{row.tempDelta}</span>
                        <span className="block text-sm">{row.device.coolingSystem}</span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <Link
                          href={gameDeviceUrl(selectedGame, row.device)}
                          className="text-[#1f2de6] font-medium hover:underline text-base"
                        >
                          Specs
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked List */}
            <div className="md:hidden">
              {filtered.map((row) => (
                <div key={row.device.id} className="p-4 even:bg-[#f6f7f9] space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-sm text-[#3d4350] font-medium mr-2 tabular-nums">#{row.rank}</span>
                      <span className="text-base font-semibold text-[#0b0c0e]">
                        {formatDeviceName(row.device.brand, row.device.model)}
                      </span>
                      <p className="text-sm text-[#3d4350] mt-0.5">{row.device.chipset}</p>
                    </div>
                    <span className="text-base font-semibold tabular-nums text-[#166534] shrink-0">
                      {row.fps} FPS
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-[#3d4350] pt-1">
                    <span className="tabular-nums">Stability: {row.stability}% &middot; {row.tempDelta}</span>
                    <Link
                      href={gameDeviceUrl(selectedGame, row.device)}
                      className="text-[#1f2de6] font-medium"
                    >
                      Open specs
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
