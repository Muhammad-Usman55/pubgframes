'use client';

import { useState, useMemo, useEffect, useDeferredValue, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { DEVICES_DATA, ALL_BRANDS, getBrandDirectory } from '@/data/devices';
import { GAMES } from '@/lib/games';
import { DeviceInfo } from '@/types/device';
import { scoreDeviceRelevance, prewarmDeviceSearchIndex } from '@/utils/fuzzySearch';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { trackSearchQuery } from '@/lib/analytics';
import { Search, X, ChevronRight } from 'lucide-react';
import { AdBanner } from '@/components/AdBanner';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';

const POPULAR_BRAND_SLUGS = ['apple', 'samsung', 'poco', 'xiaomi', 'oneplus', 'iqoo', 'redmagic', 'asus', 'realme', 'infinix'];
type FpsFilterValue = 'All' | '120' | '90' | '60' | '40' | 'Unsupported';

function DevicesQuerySync({
  onLoaded
}: {
  onLoaded: (params: { q: string; brand: string; fps: FpsFilterValue; gaming: boolean }) => void;
}) {
  const searchParams = useSearchParams();
  const q = searchParams.get('q') || '';
  const brand = searchParams.get('brand') || 'All';
  const fpsRaw = searchParams.get('fps') || 'All';
  const gaming = searchParams.get('gaming') === '1';

  useEffect(() => {
    const validFps: FpsFilterValue[] = ['All', '120', '90', '60', '40', 'Unsupported'];
    const fps = validFps.includes(fpsRaw as FpsFilterValue) ? (fpsRaw as FpsFilterValue) : 'All';
    if (q || brand !== 'All' || fps !== 'All' || gaming) {
      onLoaded({ q, brand: ALL_BRANDS.includes(brand) ? brand : 'All', fps, gaming });
    }
  }, [q, brand, fpsRaw, gaming, onLoaded]);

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

export default function DevicesCatalogPage() {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedFpsFilter, setSelectedFpsFilter] = useState<FpsFilterValue>('All');
  const [onlyGamingPhones, setOnlyGamingPhones] = useState(false);
  const [sortBy, setSortBy] = useState<'popularity' | 'name' | 'fps'>('popularity');
  const [visibleCount, setVisibleCount] = useState(48);
  const queryHydratedRef = useRef(false);

  const handleQueryLoaded = useCallback(
    (params: { q: string; brand: string; fps: FpsFilterValue; gaming: boolean }) => {
      queryHydratedRef.current = true;
      setSearch(params.q);
      setSelectedBrand(params.brand);
      setSelectedFpsFilter(params.fps);
      setOnlyGamingPhones(params.gaming);
    },
    []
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
    if (search.trim()) params.set('q', search.trim());
    if (selectedBrand !== 'All') params.set('brand', selectedBrand);
    if (selectedFpsFilter !== 'All') params.set('fps', selectedFpsFilter);
    if (onlyGamingPhones) params.set('gaming', '1');
    const qs = params.toString();
    const targetUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
  }, [search, selectedBrand, selectedFpsFilter, onlyGamingPhones]);

  const filteredDevices = useMemo(() => {
    const cleanSearch = deferredSearch.trim();
    const matches: Array<{ device: DeviceInfo; score: number }> = [];

    for (let i = 0; i < DEVICES_DATA.length; i++) {
      const device = DEVICES_DATA[i];
      if (selectedBrand !== 'All' && device.brand !== selectedBrand) continue;

      if (selectedFpsFilter !== 'All') {
        if (selectedFpsFilter === 'Unsupported') {
          if (device.maxSupportedFps !== 0 && !device.isUnsupportedHardware) continue;
        } else if (device.maxSupportedFps.toString() !== selectedFpsFilter) {
          continue;
        }
      }

      if (onlyGamingPhones && !isGamingPhone(device)) continue;

      const score = cleanSearch ? scoreDeviceRelevance(device, cleanSearch) : 100;
      if (score === 0) continue;

      matches.push({ device, score });
    }

    matches.sort((a, b) => {
      if (cleanSearch && b.score !== a.score) {
        return b.score - a.score;
      }
      if (sortBy === 'popularity') return a.device.popularityRank - b.device.popularityRank;
      if (sortBy === 'fps') return b.device.maxSupportedFps - a.device.maxSupportedFps;
      return a.device.model.localeCompare(b.device.model);
    });

    return matches.map((item) => item.device);
  }, [deferredSearch, selectedBrand, selectedFpsFilter, onlyGamingPhones, sortBy]);

  const displayedDevices = filteredDevices.slice(0, visibleCount);

  useEffect(() => {
    const clean = search.trim();
    if (clean.length < 2) return;
    const timer = setTimeout(() => {
      trackSearchQuery(clean, filteredDevices.length);
    }, 900);
    return () => clearTimeout(timer);
  }, [search, filteredDevices.length]);

  const popularBrandEntries = useMemo(
    () => getBrandDirectory().filter((entry) => POPULAR_BRAND_SLUGS.includes(entry.brandSlug)),
    []
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-12 space-y-6 sm:space-y-8">
      <Suspense fallback={null}>
        <DevicesQuerySync onLoaded={handleQueryLoaded} />
      </Suspense>

      {/* Header */}
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">Devices</span>
        </nav>
        <h1 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          Smartphone Gaming Performance Database
        </h1>
        <p className="text-base sm:text-xl text-[#3d4350] leading-relaxed max-w-none sm:max-w-[58ch]">
          Search across {DEVICES_DATA.length.toLocaleString()} smartphones and tablets for tested PUBG Mobile frame caps, chipset details, and thermal behavior.
        </p>
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#525866] mr-1">Game catalogs:</span>
          {GAMES.map((game) => (
            <Link
              key={game.slug}
              href={`/${game.slug}/devices`}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                game.slug === 'pubg-mobile'
                  ? 'bg-[#1f2de6] text-white'
                  : 'bg-[#ffffff] border border-[#e2e5ea] hover:border-[#1f2de6] text-[#0b0c0e]'
              }`}
            >
              {game.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#525866] mr-1">Popular hubs:</span>
          {popularBrandEntries.map((entry) => (
            <Link
              key={entry.brandSlug}
              href={`/devices/${entry.brandSlug}`}
              className="px-2.5 py-1 rounded bg-[#ffffff] border border-[#e2e5ea] hover:border-[#1f2de6] text-xs font-medium text-[#0b0c0e]"
            >
              {entry.brand}
            </Link>
          ))}
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div data-ui="device-filters" className="p-4 sm:p-6 rounded-lg bg-[#ffffff] space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 justify-between">
          <div className="relative w-full sm:max-w-lg">
            <Search className="w-4 h-4 text-[#3d4350] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search phone or chipset (e.g. note 12, s24, poco)..."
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
              <option value="fps">Highest FPS</option>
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
              {fps === 'All' ? 'All FPS' : fps === 'Unsupported' ? 'Unsupported' : `${fps} FPS`}
            </button>
          ))}

          <span className="sm:hidden w-full text-sm text-[#3d4350] tabular-nums pt-1">
            Showing {displayedDevices.length} of {filteredDevices.length.toLocaleString()} devices
          </span>
        </div>
      </div>

      {/* Advertisement */}
      <AdBanner format="leaderboard" slot="pubgframes_devices_catalog" />

      {/* Device Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {displayedDevices.map((device) => {
          const fps = device.maxSupportedFps;
          const isUnsupported = fps === 0 || device.isUnsupportedHardware;

          return (
            <div
              key={device.id}
              className="device-card-perf p-4 sm:p-5 rounded-lg bg-[#ffffff] flex flex-col justify-between space-y-4 sm:space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[#3d4350]">
                    {device.brand}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-sm font-semibold tabular-nums ${isUnsupported
                      ? 'bg-[#fee2e2] text-[#b91c1c]'
                      : fps >= 120
                        ? 'bg-[#e0e7ff] text-[#1f2de6]'
                        : fps >= 90
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : 'bg-[#eef0f3] text-[#0b0c0e]'
                      }`}
                  >
                    {isUnsupported ? 'Unsupported' : `${fps} FPS max`}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-semibold text-[#0b0c0e] leading-snug">
                    <Link href={`/devices/${device.brandSlug}/${device.slug}`} className="hover:text-[#1f2de6]">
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
                    <span className="text-sm text-[#3d4350] block">Smooth FPS</span>
                    <span className="text-[#0b0c0e] font-medium">
                      {isUnsupported ? '0 FPS' : `${device.graphicsModes.Smooth.estimatedFps} FPS`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-base">
                <Link
                  href={`/compare?phone1=${device.id}`}
                  rel="nofollow"
                  className="text-[#3d4350] hover:text-[#0b0c0e] font-medium"
                >
                  Compare
                </Link>

                <Link
                  href={`/devices/${device.brandSlug}/${device.slug}`}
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

      {/* Crawlable Complete Brand Hub Directory */}
      <section className="p-5 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
            Browse All {getBrandDirectory().length} Smartphone &amp; Tablet Brands
          </h2>
          <p className="text-sm sm:text-base text-[#3d4350]">
            Open any manufacturer directory to view every tested PUBG Mobile model, chipset, and FPS breakdown.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {getBrandDirectory().map((entry) => (
            <Link
              key={entry.brandSlug}
              href={`/devices/${entry.brandSlug}`}
              className="px-3 py-1.5 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-sm font-medium text-[#0b0c0e] transition-colors"
            >
              {entry.brand} <span className="text-[#525866] tabular-nums">({entry.count})</span>
            </Link>
          ))}
        </div>
      </section>

      <SiteQuickLinks excludePath="/devices" includeInfoPages />
    </div>
  );
}
