'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { DEVICES_DATA, getBrandDirectory } from '@/data/devices';
import { GAMES, getGame, gameDeviceUrl, type GameSlug } from '@/lib/games';
import { getGamePerformance, formatGameConfidenceLabel } from '@/lib/gamePerformance';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { INDEXABLE_BRAND_MIN_DEVICES } from '@/lib/brandInsights';
import { soundEffects } from '@/utils/soundEffects';
import { ArrowUpRight, Cpu, Gauge } from 'lucide-react';

const HERO_PREVIEW_GAMES: GameSlug[] = [
  'pubg-mobile',
  'call-of-duty-mobile',
  'mobile-legends-bang-bang',
  'free-fire',
  'league-of-legends-wild-rift',
  'genshin-impact'
];

const HERO_SAMPLE_SLUGS = ['galaxy-s24-ultra', 'iphone-16-pro-max', 'poco-x6-pro-5g'];

export const Hero = () => {
  const [previewGameSlug, setPreviewGameSlug] = useState<GameSlug>('pubg-mobile');
  const previewGame = getGame(previewGameSlug) || GAMES[0];

  const quickBrands = [
    { name: 'Samsung', slug: 'samsung' },
    { name: 'Apple', slug: 'apple' },
    { name: 'Xiaomi', slug: 'xiaomi' },
    { name: 'Redmi', slug: 'redmi' },
    { name: 'POCO', slug: 'poco' },
    { name: 'vivo', slug: 'vivo' },
    { name: 'iQOO', slug: 'iqoo' },
    { name: 'OnePlus', slug: 'oneplus' },
    { name: 'OPPO', slug: 'oppo' },
    { name: 'ASUS', slug: 'asus' }
  ];

  const totalCount = DEVICES_DATA.length.toLocaleString();
  const moreBrands = getBrandDirectory().filter(
    (brand) => !quickBrands.some((quickBrand) => quickBrand.slug === brand.brandSlug)
  );

  const sampleDevices = useMemo(() => {
    const matched = HERO_SAMPLE_SLUGS.map((slug) => DEVICES_DATA.find((d) => d.slug === slug)).filter(
      (d): d is NonNullable<typeof d> => Boolean(d)
    );
    return matched.length >= 3 ? matched : DEVICES_DATA.slice(0, 3);
  }, []);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 pb-8 sm:pt-12 sm:pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-4 sm:space-y-6 text-left">
          <h1 className="text-[34px] sm:text-[52px] lg:text-[64px] font-medium tracking-[-0.03em] text-[#0b0c0e] leading-[1.06] sm:leading-[1.04] max-w-[16ch] animate-hero-line">
            Check Your Phone’s<br />
            Gaming Frame Rate
          </h1>

          <p
            className="text-base sm:text-xl text-[#0b0c0e] leading-[1.45] max-w-[46ch] animate-hero-line"
            style={{ animationDelay: '35ms' }}
          >
            Inspect frame caps, thermal throttling curves, battery draw, and graphics presets across all {GAMES.length} competitive mobile games on {totalCount} smartphones and tablets.
          </p>

          <div
            className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 animate-hero-line"
            style={{ animationDelay: '70ms' }}
          >
            <a
              href="#fps-calculator"
              onClick={() => soundEffects.playClick()}
              className="inline-flex items-center justify-center bg-[#1f2de6] hover:bg-[#1723bf] text-white font-medium text-base px-5 py-3 sm:px-6 sm:py-3.5 rounded-md transition-colors duration-150 active:scale-[0.98]"
            >
              Launch FPS checker
            </a>
            <Link
              href="/compare"
              onClick={() => soundEffects.playClick()}
              className="inline-flex items-center justify-center bg-[#ffffff] border border-[#d6dbe3] hover:border-[#0b0c0e] text-[#0b0c0e] font-medium text-base px-4 py-3 sm:px-5 sm:py-3.5 rounded-md transition-colors duration-150"
            >
              Compare phones
            </Link>
            <Link
              href="/devices"
              onClick={() => soundEffects.playClick()}
              className="inline-flex items-center justify-center text-[#0b0c0e] font-medium text-base px-2 sm:px-3 py-3 underline underline-offset-4 decoration-[#0b0c0e]/30 hover:decoration-[#1f2de6] transition-colors duration-150"
            >
              Browse {totalCount} devices
            </Link>
          </div>

          <div
            className="pt-2 sm:pt-4 space-y-2 animate-hero-line"
            style={{ animationDelay: '105ms' }}
          >
            <p className="text-sm font-medium text-[#3d4350]">
              Jump straight to a brand
            </p>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {quickBrands.map((b) => (
                <Link
                  key={b.slug}
                  href={`/devices/${b.slug}`}
                  onClick={() => soundEffects.playClick()}
                  className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-md bg-[#e2e5ea] hover:bg-[#d4d8df] text-sm sm:text-base font-medium text-[#0b0c0e] transition-colors duration-150"
                >
                  {b.name}
                </Link>
              ))}
            </div>
            <details className="group">
              <summary
                onClick={() => soundEffects.playClick()}
                className="inline-flex cursor-pointer list-none rounded-md px-2.5 py-1.5 text-sm sm:text-base font-semibold text-[#1f2de6] hover:bg-[#e2e5ea] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f2de6] [&::-webkit-details-marker]:hidden"
              >
                <span className="group-open:hidden">+ More</span>
                <span className="hidden group-open:inline">− Less</span>
              </summary>
              <div className="mt-2 flex max-h-64 flex-wrap gap-1.5 overflow-y-auto rounded-md bg-[#e2e5ea]/40 p-3 sm:gap-2">
                {moreBrands.map((brand) => (
                  <Link
                    key={brand.brandSlug}
                    href={`/devices/${brand.brandSlug}`}
                    prefetch={false}
                    rel={brand.count < INDEXABLE_BRAND_MIN_DEVICES ? 'nofollow' : undefined}
                    onClick={() => soundEffects.playClick()}
                    className="rounded-md bg-[#e2e5ea] px-2.5 py-1 text-sm font-medium text-[#0b0c0e] transition-colors hover:bg-[#d4d8df] sm:px-3 sm:py-1.5 sm:text-base"
                  >
                    {brand.brand}
                  </Link>
                ))}
              </div>
            </details>
          </div>
        </div>

        {/* Right Column: Live Code-Driven Multi-Game Hardware Readout */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-lg bg-[#111317] text-[#eef0f3] p-5 sm:p-6 space-y-5 border border-[#232732]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#93c5fd]">
                <Gauge className="w-4 h-4" />
                <span>Live Telemetry Matrix &middot; {GAMES.length} Games</span>
              </div>
              <Link
                href={previewGame.slug === 'pubg-mobile' ? '/fps-checker' : `/${previewGame.slug}/fps-checker`}
                onClick={() => soundEffects.playClick()}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-white hover:text-[#93c5fd]"
              >
                <span>Open {previewGame.shortName}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Interactive Game Switcher */}
            <div className="flex flex-wrap gap-1.5">
              {HERO_PREVIEW_GAMES.map((slug) => {
                const g = getGame(slug);
                if (!g) return null;
                const active = previewGameSlug === slug;
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      setPreviewGameSlug(slug);
                    }}
                    className={`px-2.5 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1f2de6] text-white'
                        : 'bg-[#1a1d24] text-[#c5cbd4] hover:text-white hover:bg-[#242934]'
                    }`}
                  >
                    {g.shortName}
                  </button>
                );
              })}
            </div>

            {/* Sample Hardware Rows */}
            <div className="space-y-2.5">
              {sampleDevices.map((device) => {
                const perf = getGamePerformance(
                  device,
                  previewGame.slug,
                  previewGame.presets[0],
                  previewGame.modes[0]
                );
                const fps = perf.fps ?? 0;
                const barWidth = Math.min(100, Math.round((fps / 120) * 100));
                const frameTime = fps > 0 ? (1000 / fps).toFixed(1) : '--';

                return (
                  <Link
                    key={device.id}
                    href={gameDeviceUrl(previewGame.slug, device)}
                    onClick={() => soundEffects.playClick()}
                    className="block p-3.5 rounded-md bg-[#1a1d24] hover:bg-[#222630] border border-[#252a36] transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm sm:text-base font-semibold text-white truncate">
                          {formatDeviceName(device.brand, device.model)}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-[#9ca3af] truncate">
                          <Cpu className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">
                            {device.chipset} &middot; {device.displayRefreshRate}Hz
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-base sm:text-lg font-semibold text-[#93c5fd]">
                          {fps > 0 ? `${fps} FPS` : 'N/A'}
                        </div>
                        <div className="text-[11px] text-[#9ca3af]">
                          {frameTime} ms &middot; {perf.stability ?? '--'}% stab.
                        </div>
                      </div>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-[#2a303d] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#3b82f6] transition-all duration-300"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-[#c5cbd4] pt-1 border-t border-[#232732]">
              <span>
                Preset: <strong className="text-white font-medium">{previewGame.presets[0]}</strong> &middot;{' '}
                {previewGame.modes[0]}
              </span>
              <span className="text-[#93c5fd] font-medium">
                {formatGameConfidenceLabel(previewGame.slug === 'pubg-mobile' ? 'Verified' : 'Estimated')}
              </span>
            </div>
          </div>

          <p className="text-base text-[#3d4350] max-w-none">
            Verified PUBG Mobile profiles plus Hardware-Based FPS, stability &amp; heat throttling across all {GAMES.length} competitive titles. No GFX mods or logins required.
          </p>
        </div>
      </div>
    </section>
  );
};
