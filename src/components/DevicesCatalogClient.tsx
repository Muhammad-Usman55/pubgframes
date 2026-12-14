'use client';

import { useState, useMemo, useEffect, useDeferredValue, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { DEVICES_DATA, ALL_BRANDS, getBrandDirectory } from '@/data/devices';
import { GAMES, getGame, gameDeviceUrl, type GameSlug } from '@/lib/games';
import { getDeviceGameMaxFps, getGamePerformance, formatGameConfidenceLabel } from '@/lib/gamePerformance';
import { isDeviceGameIndexable } from '@/lib/brandInsights';
import { DeviceInfo } from '@/types/device';
import { scoreDeviceRelevance, prewarmDeviceSearchIndex } from '@/utils/fuzzySearch';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { trackSearchQuery } from '@/lib/analytics';
import { Search, X } from 'lucide-react';
import { AdBanner } from '@/components/AdBanner';

type FpsFilterValue = 'All' | '120' | '90' | '60' | '40' | 'Unsupported';

function CatalogQuerySync({
  allowGameSwitch,
  onLoaded
}: {
  allowGameSwitch: boolean;
  onLoaded: (params: { game?: GameSlug; q: string; brand: string; fps: FpsFilterValue; gaming: boolean }) => void;
}) {
  const searchParams = useSearchParams();
  const rawQ = searchParams.get('q') || '';
  const q = rawQ.trim() === '{search_term_string}' ? '' : rawQ;
  const brand = searchParams.get('brand') || 'All';
  const fpsRaw = searchParams.get('fps') || 'All';
  const gaming = searchParams.get('gaming') === '1';
  const gameRaw = searchParams.get('game');

  useEffect(() => {
    const validFps: FpsFilterValue[] = ['All', '120', '90', '60', '40', 'Unsupported'];
    const fps = validFps.includes(fpsRaw as FpsFilterValue) ? (fpsRaw as FpsFilterValue) : 'All';
    const matchedGame = allowGameSwitch && gameRaw ? getGame(gameRaw)?.slug : undefined;
    if (q || brand !== 'All' || fps !== 'All' || gaming || matchedGame) {
      onLoaded({
        game: matchedGame,
        q,
        brand: ALL_BRANDS.includes(brand) ? brand : 'All',
        fps,
        gaming
      });
    }
  }, [allowGameSwitch, q, brand, fpsRaw, gaming, gameRaw, onLoaded]);

  return null;
}

const gamingPhoneCache = new WeakMap<DeviceInfo, boolean>();

function isGamingPhone(device: DeviceInfo): boolean {
  const cached = gamingPhoneCache.get(device);
  if (cached !== undefined) return cached;

  const modelLower = device.model.toLowerCase();
  const coolingLower = device.coolingSystem.toLowerCase();
  const result =
    device.brand === 'Black Shark' ||
    device.brand === 'iQOO' ||
    device.brand === 'Razer' ||
    modelLower.includes('rog') ||
    modelLower.includes('redmagic') ||
    modelLower.includes('legion') ||
    modelLower.includes('gaming') ||
    coolingLower.includes('fan') ||
    coolingLower.includes('gamecool') ||
    modelLower.includes('gt 20 pro') ||
    modelLower.includes('gt 10 pro') ||
    modelLower.includes('f4 gt');

  gamingPhoneCache.set(device, result);
  return result;
}

export function DevicesCatalogClient({
  initialGame = 'pubg-mobile',
  allowGameSwitch = false
}: {
  initialGame?: GameSlug;
  allowGameSwitch?: boolean;
}) {
  const [selectedGame, setSelectedGame] = useState<GameSlug>(initialGame);
  const game = getGame(selectedGame)!;
  const isPubg = selectedGame === 'pubg-mobile';

  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedFpsFilter, setSelectedFpsFilter] = useState<FpsFilterValue>('All');
  const [onlyGamingPhones, setOnlyGamingPhones] = useState(false);
  const [sortBy, setSortBy] = useState<'popularity' | 'name' | 'fps'>('popularity');
  const [visibleCount, setVisibleCount] = useState(48);
  const queryHydratedRef = useRef(false);

  const handleQueryLoaded = useCallback(
    (params: { game?: GameSlug; q: string; brand: string; fps: FpsFilterValue; gaming: boolean }) => {
      queryHydratedRef.current = true;
      if (params.game) setSelectedGame(params.game);
      setSearch(params.q);
      setSelectedBrand(params.brand);
      setSelectedFpsFilter(params.fps);
      setOnlyGamingPhones(params.gaming);
    },
    [setSelectedGame, setSearch, setSelectedBrand, setSelectedFpsFilter, setOnlyGamingPhones]
  );

  useEffect(() => {
    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = idleWin.requestIdleCallback
      ? idleWin.requestIdleCallback(() => prewarmDeviceSearchIndex(DEVICES_DATA))
      : window.setTimeout(() => prewarmDeviceSearchIndex(DEVICES_DATA), 120);
    return () => {
      if (idleWin.cancelIdleCallback) idleWin.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!queryHydratedRef.current) {
      queryHydratedRef.current = true;
      if (window.location.search) return;
    }
    const params = new URLSearchParams();
    if (allowGameSwitch && selectedGame !== 'pubg-mobile') params.set('game', selectedGame);
    if (search.trim()) params.set('q', search.trim());
    if (selectedBrand !== 'All') params.set('brand', selectedBrand);
    if (selectedFpsFilter !== 'All') params.set('fps', selectedFpsFilter);
    if (onlyGamingPhones) params.set('gaming', '1');
    const qs = params.toString();
    const targetUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
  }, [allowGameSwitch, selectedGame, search, selectedBrand, selectedFpsFilter, onlyGamingPhones]);

  const filteredDevices = useMemo(() => {
    const cleanSearch = deferredSearch.trim();
    const matches: Array<{ device: DeviceInfo; score: number; gameFps: number }> = [];

    for (let i = 0; i < DEVICES_DATA.length; i++) {
      const device = DEVICES_DATA[i];
      if (selectedBrand !== 'All' && device.brand !== selectedBrand) continue;

      const gameFps = getDeviceGameMaxFps(device, selectedGame);

      if (selectedFpsFilter !== 'All') {
        if (selectedFpsFilter === 'Unsupported') {
          if (gameFps > 0) continue;
        } else if (selectedFpsFilter === '120') {
          if (gameFps < 110) continue;
        } else if (selectedFpsFilter === '90') {
          if (gameFps < 80 || gameFps >= 110) continue;
        } else if (selectedFpsFilter === '60') {
          if (gameFps < 55 || gameFps >= 80) continue;
        } else if (selectedFpsFilter === '40') {
          if (gameFps === 0 || gameFps >= 55) continue;
        }
      }

      if (onlyGamingPhones && !isGamingPhone(device)) continue;

      const score = cleanSearch ? scoreDeviceRelevance(device, cleanSearch) : 100;
      if (score === 0) continue;

      matches.push({ device, score, gameFps });
    }

    matches.sort((a, b) => {
      if (cleanSearch && b.score !== a.score) {
        return b.score - a.score;
      }
      if (sortBy === 'popularity') return a.device.popularityRank - b.device.popularityRank;
      if (sortBy === 'fps') return b.gameFps - a.gameFps;
      return a.device.model.localeCompare(b.device.model);
    });

    return matches.map((item) => item.device);
  }, [deferredSearch, selectedBrand, selectedFpsFilter, onlyGamingPhones, sortBy, selectedGame]);

  const displayedDevices = filteredDevices.slice(0, visibleCount);

  useEffect(() => {
    const clean = search.trim();
    if (clean.length < 2) return;
    const timer = setTimeout(() => {
      trackSearchQuery(clean, filteredDevices.length);
    }, 900);
    return () => clearTimeout(timer);
  }, [search, filteredDevices.length]);

  const brandDirectory = useMemo(() => getBrandDirectory(), []);

  return (
    <div className="space-y-6 sm:space-y-8">
      <Suspense fallback={null}>
        <CatalogQuerySync allowGameSwitch={allowGameSwitch} onLoaded={handleQueryLoaded} />
      </Suspense>

      {allowGameSwitch && (
        <div className="p-4 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-[#0b0c0e]">
              Filter FPS database by game ({GAMES.length} titles)
            </span>
            <Link href={`/${selectedGame}/devices`} className="text-xs font-semibold text-[#1f2de6] hover:underline">
              Open dedicated {game.shortName} catalog →
            </Link>
          </div>
          <div className="flex overflow-x-auto sm:flex-wrap gap-1.5 pb-1 sm:pb-0 no-scrollbar">
            {GAMES.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => {
                  setSelectedGame(item.slug);
                  setSelectedFpsFilter('All');
                  setVisibleCount(48);
                }}
                className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selectedGame === item.slug
                    ? 'bg-[#1f2de6] text-white'
                    : 'bg-[#eef0f3] text-[#0b0c0e] hover:bg-[#e2e5ea]'
                }`}
              >
                {item.shortName}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Controls & Filter Bar */}
      <div data-ui="device-filters" className="p-4 sm:p-6 rounded-lg bg-[#ffffff] space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 justify-between">
          <div className="relative w-full sm:max-w-lg">
            <Search className="w-4 h-4 text-[#3d4350] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search ${game.shortName} phone or chipset (e.g. note 12, s24, poco)...`}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(48);
              }}
              className="w-full pl-10 pr-10 py-2.5 rounded-md bg-[#eef0f3] text-base text-[#0b0c0e] placeholder-[#3d4350] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setVisibleCount(48);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3d4350] hover:text-[#0b0c0e] p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 sm:gap-3 text-sm">
            <select
              aria-label="Filter by brand"
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setVisibleCount(48);
              }}
              className="sm:hidden px-3 py-2.5 rounded-md bg-[#eef0f3] text-[#0b0c0e] font-medium focus:outline-none"
            >
              <option value="All">All brands</option>
              {ALL_BRANDS.map((brand) => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </select>

            <span className="hidden sm:inline text-[#3d4350] tabular-nums">
              Showing {displayedDevices.length} of {filteredDevices.length.toLocaleString()}
            </span>

            <select
              aria-label="Sort devices"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'popularity' | 'name' | 'fps')}
              className="px-3 py-2.5 sm:py-2 rounded-md bg-[#eef0f3] text-[#0b0c0e] font-medium focus:outline-none"
            >
              <option value="popularity">Most popular</option>
              <option value="fps">Highest {game.shortName} FPS</option>
              <option value="name">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Desktop Brand Filter Pills */}
        <div className="hidden sm:flex flex-wrap items-center gap-1.5 text-sm">
          <button
            type="button"
            onClick={() => {
              setSelectedBrand('All');
              setVisibleCount(48);
            }}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors duration-150 cursor-pointer ${
              selectedBrand === 'All'
                ? 'bg-[#0b0c0e] text-white'
                : 'bg-[#eef0f3] text-[#3d4350] hover:text-[#0b0c0e]'
            }`}
          >
            All brands
          </button>
          {ALL_BRANDS.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => {
                setSelectedBrand(brand);
                setVisibleCount(48);
              }}
              className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                selectedBrand === brand
                  ? 'bg-[#0b0c0e] text-white'
                  : 'bg-[#eef0f3] text-[#3d4350] hover:text-[#0b0c0e]'
              }`}
            >
              {brand}
            </button>
          ))}
        </div>

        {/* FPS Tier & Gaming Phone Toggles */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pt-1 text-sm">
          <button
            type="button"
            onClick={() => {
              setOnlyGamingPhones(!onlyGamingPhones);
              setVisibleCount(48);
            }}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors duration-150 cursor-pointer ${
              onlyGamingPhones
                ? 'bg-[#1f2de6] text-white'
                : 'bg-[#eef0f3] text-[#0b0c0e] hover:bg-[#e2e5ea]'
            }`}
          >
            Gaming phones only
          </button>

          {(['All', '120', '90', '60', '40', 'Unsupported'] as const).map((fps) => (
            <button
              key={fps}
              type="button"
              onClick={() => {
                setSelectedFpsFilter(fps);
                setVisibleCount(48);
              }}
              className={`px-2.5 sm:px-3 py-1.5 rounded-md font-medium tabular-nums transition-colors duration-150 cursor-pointer ${
                selectedFpsFilter === fps
                  ? fps === 'Unsupported'
                    ? 'bg-[#b91c1c] text-white'
                    : 'bg-[#1f2de6] text-white'
                  : 'bg-[#eef0f3] text-[#3d4350] hover:text-[#0b0c0e]'
              }`}
            >
              {fps === 'All'
                ? 'All FPS'
                : fps === 'Unsupported'
                  ? (isPubg ? 'Unsupported' : 'N/A')
                  : fps === '40'
                    ? '<55 FPS'
                    : `${fps}+ FPS`}
            </button>
          ))}

          <span className="sm:hidden w-full text-sm text-[#3d4350] tabular-nums pt-1">
            Showing {displayedDevices.length} of {filteredDevices.length.toLocaleString()} devices
          </span>
        </div>
      </div>

      {/* Advertisement */}
      <AdBanner format="leaderboard" slot={`pubgframes_devices_${selectedGame}`} />

      {/* Device Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {displayedDevices.map((device) => {
          const perf = getGamePerformance(device, selectedGame, game.presets[0], game.modes[0]);
          const fps = perf.fps ?? 0;
          const isUnsupported = isPubg
            ? device.maxSupportedFps === 0 || Boolean(device.isUnsupportedHardware)
            : perf.fps === null || perf.fps === 0;
          const detailUrl = isPubg && allowGameSwitch
            ? `/devices/${device.brandSlug}/${device.slug}`
            : gameDeviceUrl(selectedGame, device);
          const detailRel = !isDeviceGameIndexable(device, selectedGame) ? 'nofollow' : undefined;

          return (
            <div
              key={`${selectedGame}-${device.id}`}
              className="device-card-perf p-4 sm:p-5 rounded-lg bg-[#ffffff] flex flex-col justify-between space-y-4 sm:space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#3d4350]">
                    {device.brand}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-sm font-semibold tabular-nums ${
                      isUnsupported
                        ? 'bg-[#fee2e2] text-[#b91c1c]'
                        : fps >= 110
                          ? 'bg-[#e0e7ff] text-[#1f2de6]'
                          : fps >= 80
                            ? 'bg-[#dcfce7] text-[#166534]'
                            : 'bg-[#eef0f3] text-[#0b0c0e]'
                    }`}
                  >
                    {isUnsupported
                      ? isPubg ? 'Unsupported' : 'Data N/A'
                      : `${fps} FPS${isPubg ? ' max' : ''}`}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-[#0b0c0e] leading-snug">
                    <Link href={detailUrl} rel={detailRel} className="hover:text-[#1f2de6]">
                      {formatDeviceName(device.brand, device.model)}
                    </Link>
                  </h3>
                  <p className="text-base text-[#3d4350] mt-0.5 truncate max-w-none">
                    {device.chipset}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 text-base tabular-nums">
                  <div className="p-3 rounded bg-[#eef0f3]/70">
                    <span className="text-sm text-[#3d4350] block">Refresh rate</span>
                    <span className="text-[#0b0c0e] font-medium">{device.displayRefreshRate} Hz</span>
                  </div>
                  <div className="p-3 rounded bg-[#eef0f3]/70">
                    <span className="text-sm text-[#3d4350] block">
                      {game.presets[0]} stability
                    </span>
                    <span className="text-[#0b0c0e] font-medium">
                      {perf.stability !== null ? `${perf.stability}%` : formatGameConfidenceLabel(perf.confidence)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-base">
                <Link
                  href={`/compare?game=${selectedGame}&phone1=${device.id}`}
                  rel="nofollow"
                  className="text-[#3d4350] hover:text-[#0b0c0e] font-medium"
                >
                  Compare
                </Link>

                <Link
                  href={detailUrl}
                  rel={detailRel}
                  className="text-[#1f2de6] font-medium hover:underline"
                >
                  View specs
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {filteredDevices.length > visibleCount && (
        <div className="text-center pt-4">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 48)}
            className="w-full sm:w-auto px-6 py-3 rounded-md bg-[#ffffff] hover:bg-[#e2e5ea] text-[#0b0c0e] font-medium text-base transition-colors duration-150 cursor-pointer"
          >
            Show {Math.min(48, filteredDevices.length - visibleCount)} more devices ({filteredDevices.length - visibleCount} remaining)
          </button>
        </div>
      )}

      {filteredDevices.length === 0 && (
        <div className="text-center py-16 bg-[#ffffff] rounded-lg space-y-4">
          <p className="text-[#3d4350] text-base">No phones matched your current search or filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedBrand('All');
              setSelectedFpsFilter('All');
              setOnlyGamingPhones(false);
            }}
            className="px-5 py-2.5 rounded-md bg-[#1f2de6] text-white font-medium text-base cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      )}

      {allowGameSwitch && (
        <section className="p-5 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
              Browse All {brandDirectory.length} Smartphone &amp; Tablet Brands ({game.shortName})
            </h2>
            <p className="text-sm sm:text-base text-[#3d4350]">
              Open any manufacturer directory to view every {game.name} model, chipset, and FPS breakdown.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {brandDirectory.map((entry) => (
              <Link
                key={entry.brandSlug}
                href={isPubg ? `/devices/${entry.brandSlug}` : `/${selectedGame}/devices/${entry.brandSlug}`}
                className="px-3 py-1.5 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-sm font-medium text-[#0b0c0e] transition-colors"
              >
                {entry.brand} <span className="text-[#525866] tabular-nums">({entry.count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
