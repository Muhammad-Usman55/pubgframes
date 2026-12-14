'use client';

import { useState, useMemo, useRef, useEffect, useDeferredValue } from 'react';
import Link from 'next/link';
import { Smartphone, Search, ShieldCheck, AlertTriangle, Copy, Check, ArrowUpRight, Flame, X, Gamepad2, ChevronDown } from 'lucide-react';
import { ALL_BRANDS, DEVICES_DATA, calculateFps, getThermalThrottledFps } from '@/data/devices';
import { searchDevicesWithFuzzy, prewarmDeviceSearchIndex } from '@/utils/fuzzySearch';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { trackSearchQuery } from '@/lib/analytics';
import { getSiteUrl } from '@/lib/siteConfig';
import { DeviceInfo, GraphicsTier } from '@/types/device';
import { FpsGauge } from './FpsGauge';
import { GamePerformanceResults } from './GamePerformanceResults';
import { GAMES, getGame, gameDeviceUrl, type GameSlug } from '@/lib/games';
import { getGamePerformance, getGameThermalThrottledFps } from '@/lib/gamePerformance';
import { EstimatedGameReadout } from './EstimatedGameReadout';
import { soundEffects } from '@/utils/soundEffects';

const QUICK_PICK_SLUGS = [
  'galaxy-s24-ultra',
  'iphone-16-pro-max',
  'poco-x6-pro-5g',
  'redmi-note-12',
  'infinix-gt-20-pro'
];

export const FpsCheckerWidget = ({
  initialGame = 'pubg-mobile',
  initialDevice,
  embedded = false,
  initialVisibleGames
}: {
  initialGame?: GameSlug;
  initialDevice?: DeviceInfo;
  embedded?: boolean;
  initialVisibleGames?: number;
}) => {
  const [selectedGame, setSelectedGame] = useState<GameSlug>(initialGame);
  const game = getGame(selectedGame)!;
  const isPubg = selectedGame === 'pubg-mobile';
  const [selectedMode, setSelectedMode] = useState<string>(game.modes[0]);
  const [showAllGames, setShowAllGames] = useState(
    !(typeof initialVisibleGames === 'number' && initialVisibleGames > 0 && initialVisibleGames < GAMES.length)
  );
  const [selectedDevice, setSelectedDevice] = useState<DeviceInfo | null>(initialDevice || null);
  const selectedGraphics: GraphicsTier = 'Smooth';
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [gameQuery, setGameQuery] = useState('');
  const [isGameDropdownOpen, setIsGameDropdownOpen] = useState(false);
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('All');
  const [gamingMinutes, setGamingMinutes] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const gameDropdownRef = useRef<HTMLDivElement>(null);
  const gameSearchInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = idleWin.requestIdleCallback
      ? idleWin.requestIdleCallback(() => prewarmDeviceSearchIndex(DEVICES_DATA))
      : window.setTimeout(() => prewarmDeviceSearchIndex(DEVICES_DATA), 120);

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (gameDropdownRef.current && !gameDropdownRef.current.contains(e.target as Node)) {
        setIsGameDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      if (idleWin.cancelIdleCallback) idleWin.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      document.removeEventListener('mousedown', handleClickOutside);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const filteredGames = useMemo(() => {
    const clean = gameQuery.trim().toLowerCase();
    if (!clean) return GAMES;
    return GAMES.filter(
      (item) =>
        item.name.toLowerCase().includes(clean) ||
        item.shortName.toLowerCase().includes(clean) ||
        item.slug.toLowerCase().includes(clean)
    );
  }, [gameQuery]);

  const handleSelectGame = (slug: GameSlug) => {
    soundEffects.playClick();
    const nextGame = getGame(slug)!;
    setSelectedGame(slug);
    setSelectedMode(nextGame.modes[0]);
    setGamingMinutes(0);
    setCopied(false);
    setIsGameDropdownOpen(false);
    setGameQuery('');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  };

  const filteredDevices = useMemo(() => {
    if (!isDropdownOpen) return [];
    return searchDevicesWithFuzzy(DEVICES_DATA, deferredSearchQuery, {
      brandFilter: selectedBrandFilter,
      limit: deferredSearchQuery.trim() ? 40 : 25
    });
  }, [isDropdownOpen, selectedBrandFilter, deferredSearchQuery]);

  const activeMode = (game.modes as readonly string[]).includes(selectedMode)
    ? selectedMode
    : game.modes[0];

  const baseFpsResult = useMemo(() => {
    if (!selectedDevice || !isPubg) return null;
    return calculateFps(selectedDevice, selectedGraphics);
  }, [selectedDevice, selectedGraphics, isPubg]);

  const activeGameBasePerf = useMemo(() => {
    if (!selectedDevice) return null;
    const activeGame = getGame(selectedGame)!;
    const mode = (activeGame.modes as readonly string[]).includes(selectedMode)
      ? selectedMode
      : activeGame.modes[0];
    return getGamePerformance(selectedDevice, selectedGame, activeGame.presets[0], mode);
  }, [selectedDevice, selectedGame, selectedMode]);

  const isGameDeviceSupported = Boolean(
    selectedDevice &&
      (isPubg
        ? baseFpsResult?.setting.supported && selectedDevice.maxSupportedFps > 0
        : activeGameBasePerf?.fps !== null &&
          (activeGameBasePerf?.fps ?? 0) > 0 &&
          activeGameBasePerf?.confidence !== 'Unsupported')
  );

  const thermalState = useMemo(() => {
    if (!selectedDevice || !isGameDeviceSupported) {
      return { throttledFps: 0, temperature: 33, throttlingPercent: 0 };
    }
    if (isPubg && baseFpsResult) {
      return getThermalThrottledFps(
        baseFpsResult.estimatedFps,
        baseFpsResult.setting.thermalRisk,
        gamingMinutes
      );
    }
    return getGameThermalThrottledFps(
      activeGameBasePerf?.fps ?? null,
      activeGameBasePerf?.thermalRisk ?? null,
      gamingMinutes
    );
  }, [selectedDevice, isGameDeviceSupported, isPubg, baseFpsResult, activeGameBasePerf, gamingMinutes]);

  const currentDisplayFps =
    selectedDevice && isGameDeviceSupported ? thermalState.throttledFps : 0;

  const quickPicks = useMemo(() => {
    return QUICK_PICK_SLUGS
      .map((s) => DEVICES_DATA.find((d) => d.slug === s))
      .filter((d): d is DeviceInfo => Boolean(d));
  }, []);

  const selectedFullName = selectedDevice
    ? formatDeviceName(selectedDevice.brand, selectedDevice.model)
    : null;

  const handleSelectDevice = (device: DeviceInfo) => {
    soundEffects.playClick();
    trackSearchQuery(formatDeviceName(device.brand, device.model), filteredDevices.length, device.id);
    setSelectedDevice(device);
    setGamingMinutes(0);
    setIsDropdownOpen(false);
    setSearchQuery('');
  };

  const handleClearDevice = () => {
    soundEffects.playClick();
    setSelectedDevice(null);
    setGamingMinutes(0);
    setSearchQuery('');
  };

  const handleCopySummary = async () => {
    if (!selectedDevice || !selectedFullName) return;
    soundEffects.playClick();
    const shareUrl =
      typeof window !== 'undefined' ? window.location.origin : getSiteUrl();
    const presetSummary = game.modes.flatMap((mode) => game.presets.map((preset) => {
      const result = getGamePerformance(selectedDevice, selectedGame, preset, mode);
      const fps = result.fps === null ? 'Estimate unavailable' : result.confidence === 'Unsupported' ? 'Unsupported' : `${result.fps} FPS`;
      return `${mode} / ${preset}: ${fps} (${result.confidence})`;
    })).join('\n');
    const text = `${game.name} Summary for ${selectedFullName}
${presetSummary}
Chipset: ${selectedDevice.chipset}
Check yours at ${shareUrl}${gameDeviceUrl(selectedGame, selectedDevice)}`;

    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopied(false), 2200);
      } catch {
        setCopied(false);
      }
    }
  };

  return (
    <section id="fps-calculator" aria-label={`${game.name} FPS calculator`} className={embedded ? 'scroll-mt-12' : 'max-w-[1440px] mx-auto px-4 sm:px-8 py-4 sm:py-6 scroll-mt-12'}>
      <div className="rounded-lg bg-[#ffffff] p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8 w-full min-w-0">
        {/* Top Row: Heading & Quick Picks */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-1 sm:pb-2">
          <div className="space-y-1.5">
            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.02em] text-[#0b0c0e] leading-tight">
              Check {game.shortName} FPS on your mobile
            </h2>
            <p className="text-base text-[#0b0c0e] max-w-[54ch]">
              All graphics presets appear together after you choose your phone. See {game.presets.join(', ')} FPS without choosing a preset.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 reveal-on-scroll">
            <span className="text-sm font-medium text-[#3d4350] mr-1">Popular:</span>
            {quickPicks.map((dev) => (
              <button
                key={dev.id}
                type="button"
                onClick={() => handleSelectDevice(dev)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-150 cursor-pointer ${
                  selectedDevice?.id === dev.id
                    ? 'bg-[#1f2de6] text-white'
                    : 'bg-[#eef0f3] text-[#0b0c0e] hover:bg-[#e2e5ea]'
                }`}
              >
                {dev.model}
              </button>
            ))}
          </div>
        </div>

        <fieldset className="space-y-3 min-w-0 w-full">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <legend className="text-sm font-semibold text-[#0b0c0e]">
              Select game ({GAMES.length} games)
            </legend>
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto min-w-0">
              {(showAllGames || !initialVisibleGames
                ? GAMES
                : (() => {
                    const base = GAMES.slice(0, initialVisibleGames);
                    return base.some((item) => item.slug === selectedGame)
                      ? base
                      : [...base, game];
                  })()
              ).map((option) => (
                <button
                  key={option.slug}
                  type="button"
                  aria-pressed={selectedGame === option.slug}
                  onClick={() => handleSelectGame(option.slug)}
                  className={`rounded-md px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedGame === option.slug
                      ? 'bg-[#1f2de6] text-white'
                      : 'bg-[#eef0f3] text-[#0b0c0e] hover:bg-[#e2e5ea]'
                  }`}
                >
                  {option.name}
                </button>
              ))}
              {typeof initialVisibleGames === 'number' && initialVisibleGames > 0 && initialVisibleGames < GAMES.length && (
                <button
                  type="button"
                  aria-expanded={showAllGames}
                  onClick={() => {
                    soundEffects.playClick();
                    setShowAllGames((prev) => !prev);
                  }}
                  className="rounded-md border border-[#d6dbe3] bg-white hover:bg-[#eef0f3] px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-sm font-semibold text-[#1f2de6] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {showAllGames ? '− Less' : `+ More (${GAMES.length - initialVisibleGames})`}
                </button>
              )}
            </div>
          </div>

          <div className="relative" ref={gameDropdownRef}>
            <div className="relative">
              <Search className="w-4 h-4 text-[#3d4350] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={gameSearchInputRef}
                id="fps-game-search"
                type="text"
                placeholder={`Search or select game (${game.shortName})...`}
                value={gameQuery}
                onFocus={() => setIsGameDropdownOpen(true)}
                onClick={() => setIsGameDropdownOpen(true)}
                onChange={(e) => {
                  setGameQuery(e.target.value);
                  setIsGameDropdownOpen(true);
                }}
                aria-label="Search or select game"
                className="w-full pl-10 pr-28 py-3 text-sm sm:text-base rounded-md bg-[#eef0f3] text-[#0b0c0e] placeholder-[#3d4350] focus:outline-none focus:ring-2 focus:ring-[#1f2de6]"
                autoComplete="off"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {gameQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setGameQuery('');
                      gameSearchInputRef.current?.focus();
                    }}
                    aria-label="Clear game search"
                    className="text-[#3d4350] hover:text-[#0b0c0e] p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundEffects.playClick();
                    setIsGameDropdownOpen((prev) => !prev);
                    if (!isGameDropdownOpen) gameSearchInputRef.current?.focus();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#ffffff] text-xs font-medium text-[#1f2de6] hover:bg-[#e2e5ea] cursor-pointer"
                >
                  <span>Options</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isGameDropdownOpen ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            {/* Selected Game Summary Box below search */}
            <div
              onClick={() => {
                soundEffects.playClick();
                setIsGameDropdownOpen((prev) => !prev);
              }}
              className="mt-2 w-full flex items-center justify-between gap-3 p-3.5 rounded-md bg-[#eef0f3] hover:bg-[#e2e5ea] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
                <Gamepad2 className="w-5 h-5 shrink-0 text-[#1f2de6]" />
                <div className="min-w-0 flex-1">
                  <div className="text-base font-semibold text-[#0b0c0e] truncate">{game.name}</div>
                  <div className="text-sm text-[#3d4350] truncate">
                    {game.presets.join(', ')} &middot; {game.modes.join(', ')}
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#ffffff] text-[#0b0c0e] shrink-0">
                {game.slug === 'pubg-mobile' ? 'Verified FPS' : 'Hardware-Based FPS'}
              </span>
            </div>

            {isGameDropdownOpen && (
              <div className="absolute top-14 left-0 right-0 z-50 bg-[#ffffff] rounded-lg shadow-xl p-3 max-h-[55vh] sm:max-h-80 overflow-y-auto ring-1 ring-[#c5cbd4]">
                <div className="flex items-center justify-between gap-2 pb-2 mb-2">
                  <span className="text-sm font-medium text-[#3d4350]">
                    {gameQuery.trim()
                      ? `${filteredGames.length} matching game${filteredGames.length === 1 ? '' : 's'}`
                      : `Choose a game (${GAMES.length} options)`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsGameDropdownOpen(false)}
                    className="text-sm font-medium text-[#0b0c0e] hover:text-[#1f2de6] px-2 py-0.5 rounded cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="space-y-1">
                  {filteredGames.map((option) => (
                    <button
                      key={`opt-${option.slug}`}
                      type="button"
                      onClick={() => handleSelectGame(option.slug)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-md text-left text-base transition-colors duration-150 cursor-pointer ${
                        selectedGame === option.slug
                          ? 'bg-[#1f2de6]/10 text-[#0b0c0e]'
                          : 'hover:bg-[#eef0f3] text-[#0b0c0e]'
                      }`}
                    >
                      <div className="truncate">
                        <div className="font-medium text-[#0b0c0e] truncate">{option.name}</div>
                        <div className="text-sm text-[#3d4350] truncate">
                          {option.presets.join(', ')} &middot; {option.modes.join(', ')}
                        </div>
                      </div>
                      <span
                        className={`text-xs sm:text-sm font-semibold px-2 py-0.5 rounded ml-2 shrink-0 ${
                          selectedGame === option.slug
                            ? 'bg-[#1f2de6] text-white'
                            : 'bg-[#e2e5ea] text-[#0b0c0e]'
                        }`}
                      >
                        {option.slug === 'pubg-mobile' ? 'Verified FPS' : 'Hardware-Based'}
                      </span>
                    </button>
                  ))}
                  {filteredGames.length === 0 && (
                    <div className="p-4 text-center text-sm text-[#3d4350]">
                      No games matched &ldquo;{gameQuery}&rdquo;. Try PUBG Mobile, COD Mobile, or Free Fire.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </fieldset>

        {/* Main Interactive Calculator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left / Middle Controls */}
          <div data-ui="fps-controls" className="lg:col-span-7 space-y-5 min-w-0">
            {/* Search Box ABOVE Device Name */}
            <div className="space-y-3" ref={dropdownRef}>
              <div className="relative">
                <label
                  htmlFor="fps-device-search"
                  className="block text-sm font-medium text-[#0b0c0e] mb-2"
                >
                  Search mobile ({DEVICES_DATA.length.toLocaleString()} devices)
                </label>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#3d4350] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    id="fps-device-search"
                    type="text"
                    placeholder="Enter mobile name"
                    value={searchQuery}
                    onFocus={() => setIsDropdownOpen(true)}
                    onClick={() => setIsDropdownOpen(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                    className="w-full pl-10 pr-10 py-3 text-base rounded-md bg-[#eef0f3] text-[#0b0c0e] placeholder-[#3d4350] focus:outline-none focus:ring-2 focus:ring-[#1f2de6]"
                    autoComplete="off"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        searchInputRef.current?.focus();
                      }}
                      aria-label="Clear search query"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3d4350] hover:text-[#0b0c0e] p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Live Search Results Dropdown below Search Input */}
                {isDropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-[#ffffff] rounded-lg shadow-xl p-3 max-h-[55vh] sm:max-h-96 overflow-y-auto ring-1 ring-[#c5cbd4]"> {/* taste-skill-ignore */}
                    <div className="flex items-center justify-between gap-2 pb-2 mb-2">
                      <span className="text-sm font-medium text-[#3d4350]">
                        {searchQuery.trim()
                          ? `${filteredDevices.length} matching phone${filteredDevices.length === 1 ? '' : 's'}`
                          : 'Filter by brand or select a phone'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsDropdownOpen(false)}
                        className="text-sm font-medium text-[#0b0c0e] hover:text-[#1f2de6] px-2 py-0.5 rounded cursor-pointer"
                      >
                        Close
                      </button>
                    </div>

                    {/* Brand Filter Bar */}
                    <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar">
                      <button
                        type="button"
                        onClick={() => {
                          soundEffects.playClick();
                          setSelectedBrandFilter('All');
                        }}
                        className={`px-3 py-1 rounded-md whitespace-nowrap text-sm font-medium cursor-pointer ${
                          selectedBrandFilter === 'All'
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
                            soundEffects.playClick();
                            setSelectedBrandFilter(brand);
                          }}
                          className={`px-3 py-1 rounded-md whitespace-nowrap text-sm font-medium cursor-pointer ${
                            selectedBrandFilter === brand
                              ? 'bg-[#0b0c0e] text-white'
                              : 'bg-[#eef0f3] text-[#3d4350] hover:text-[#0b0c0e]'
                          }`}
                        >
                          {brand}
                        </button>
                      ))}
                    </div>

                    {/* Matching Results */}
                    <div className="space-y-1">
                      {filteredDevices.map((device) => {
                        const preview = getGamePerformance(device, selectedGame, game.presets[0], game.modes[0]);
                        return (
                        <button
                          key={`${device.id}-${device.slug}`}
                          type="button"
                          onClick={() => handleSelectDevice(device)}
                          className={`w-full flex items-center justify-between p-2.5 rounded-md text-left text-base transition-colors duration-150 cursor-pointer ${
                            selectedDevice?.id === device.id
                              ? 'bg-[#1f2de6]/10 text-[#0b0c0e]'
                              : 'hover:bg-[#eef0f3] text-[#0b0c0e]'
                          }`}
                        >
                          <div className="truncate">
                            <div className="font-medium text-[#0b0c0e] truncate">
                              {formatDeviceName(device.brand, device.model)}
                            </div>
                            <div className="text-sm text-[#3d4350] truncate">{device.chipset}</div>
                          </div>
                          <span
                            className={`text-sm font-semibold tabular-nums px-2 py-0.5 rounded ml-2 shrink-0 ${
                              preview.confidence === 'Unsupported'
                                ? 'bg-[#fee2e2] text-[#b91c1c]'
                                : 'bg-[#e2e5ea] text-[#0b0c0e]'
                            }`}
                          >
                            {preview.fps === null ? 'N/A' : preview.confidence === 'Unsupported' ? 'Unsupported' : `${preview.fps} FPS`}
                          </span>
                        </button>
                      ); })}
                      {filteredDevices.length === 0 && (
                        <div className="p-4 text-center text-sm text-[#3d4350]">
                          No phones matched &ldquo;{searchQuery}&rdquo;. Try checking the model number or clearing brand filter.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Selected Device Display BELOW Search Input */}
              <div
                onClick={() => {
                  if (!selectedDevice) {
                    setIsDropdownOpen(true);
                    searchInputRef.current?.focus();
                  }
                }}
                className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-md bg-[#eef0f3] ${
                  !selectedDevice ? 'cursor-pointer hover:bg-[#e2e5ea] transition-colors duration-150' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
                  <Smartphone
                    className={`w-5 h-5 shrink-0 ${selectedDevice ? 'text-[#1f2de6]' : 'text-[#3d4350]'}`}
                  />
                  <div className="min-w-0 flex-1">
                    {selectedDevice && selectedFullName ? (
                      <>
                        <div className="text-base font-semibold text-[#0b0c0e] truncate">
                          {selectedFullName}
                        </div>
                        <div className="text-sm text-[#3d4350] truncate">
                          {selectedDevice.chipset} &middot; {selectedDevice.displayRefreshRate}Hz Display
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-base font-semibold text-[#0b0c0e] truncate">
                          Enter mobile name
                        </div>
                        <div className="text-sm text-[#3d4350] truncate">
                          No device selected yet. Type above or pick a popular phone.
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {selectedDevice ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClearDevice();
                    }}
                    className="text-[#3d4350] hover:text-[#0b0c0e] text-sm font-medium ml-2 shrink-0 px-2.5 py-1 rounded bg-[#ffffff] cursor-pointer"
                  >
                    Clear
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEffects.playClick();
                      setIsDropdownOpen(!isDropdownOpen);
                      searchInputRef.current?.focus();
                    }}
                    className="text-[#1f2de6] text-sm font-medium ml-2 shrink-0 px-2.5 py-1 rounded bg-[#ffffff] cursor-pointer"
                  >
                    Browse list
                  </button>
                )}
              </div>
            </div>

            {/* Match Duration / Heat Simulator Slider (Enabled for All 13 Games) */}
            {selectedDevice && isGameDeviceSupported && (
              <div className="p-4 rounded-md bg-[#eef0f3] space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#0b0c0e]">
                    <Flame className="w-4 h-4 text-[#b45309]" />
                    <span>Heat &amp; throttling after continuous {game.shortName} play</span>
                  </div>
                  <div className="text-sm tabular-nums text-[#0b0c0e]">
                    <strong>{gamingMinutes} mins</strong> &middot;{' '}
                    <span
                      className={
                        thermalState.temperature > 42
                          ? 'text-[#b91c1c] font-semibold'
                          : 'text-[#166534] font-semibold'
                      }
                    >
                      {thermalState.temperature}°C est.
                    </span>
                  </div>
                </div>

                <input
                  type="range"
                  min="0"
                  max="60"
                  step="5"
                  aria-label="Continuous play minutes"
                  value={gamingMinutes}
                  onChange={(e) => setGamingMinutes(parseInt(e.target.value, 10))}
                  className="w-full h-3 sm:h-2 bg-[#d6dbe3] rounded-lg appearance-none cursor-pointer accent-[#1f2de6]"
                />

                <div className="flex justify-between text-sm text-[#3d4350] tabular-nums">
                  <span>0m</span>
                  <span>15m</span>
                  <span>30m</span>
                  <span>45m</span>
                  <span>60m</span>
                </div>
              </div>
            )}
            {selectedDevice && (
              <div aria-live="polite">
                <GamePerformanceResults device={selectedDevice} gameSlug={selectedGame} />
              </div>
            )}
          </div>

          {/* Right Panel: Instant Live Readout */}
          <div data-ui="fps-readout" aria-live="polite" className="lg:col-span-5 min-w-0 rounded-lg bg-[#eef0f3] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#3d4350]">
                {game.presets[0]} preset &middot; {isPubg ? 'Verified FPS' : `${game.shortName} Hardware-Based`} &middot; Thermal preview
              </span>
              {selectedDevice ? (
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="text-sm font-medium text-[#0b0c0e] bg-[#ffffff] hover:bg-[#e2e5ea] px-3 py-1.5 rounded-md inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-[#166534]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy summary'}</span>
                </button>
              ) : (
                <span className="text-sm font-medium text-[#3d4350]">Ready</span>
              )}
            </div>

            {isPubg ? <>
            <FpsGauge
              fps={currentDisplayFps}
              isEmpty={!selectedDevice}
              isUnsupported={
                Boolean(
                  selectedDevice &&
                    (!baseFpsResult?.setting.supported || selectedDevice.maxSupportedFps === 0)
                )
              }
              label={selectedDevice ? (isPubg ? `${selectedGraphics} · Verified FPS` : `${selectedGraphics} FPS`) : `${selectedGraphics} preset`}
            />

            <div className="text-center text-base font-medium text-[#0b0c0e]">
              {!selectedDevice
                ? 'Enter mobile name to see verified PUBG FPS & heat limits'
                : selectedDevice.maxSupportedFps === 0
                ? 'Insufficient hardware (Game unsupported)'
                : baseFpsResult?.setting.supported
                ? gamingMinutes > 0 && thermalState.throttlingPercent > 0
                  ? `Heat throttling drops FPS by ${thermalState.throttlingPercent}% at ${gamingMinutes}m`
                  : baseFpsResult.statusDescription
                : 'Locked by PUBG Mobile client for this chipset'}
            </div>

            {/* 4 Key Live Numbers */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3.5 rounded-md bg-[#ffffff]">
                <div className="text-sm text-[#3d4350]">Combat range</div>
                <div className="text-base font-semibold text-[#0b0c0e] tabular-nums mt-0.5">
                  {!selectedDevice
                    ? '--'
                    : baseFpsResult?.setting.supported
                    ? `${baseFpsResult.fpsRange[0]}–${baseFpsResult.fpsRange[1]} FPS`
                    : 'N/A'}
                </div>
              </div>
              <div className="p-3.5 rounded-md bg-[#ffffff]">
                <div className="text-sm text-[#3d4350]">Stability</div>
                <div
                  className={`text-base font-semibold tabular-nums mt-0.5 ${
                    selectedDevice ? 'text-[#166534]' : 'text-[#0b0c0e]'
                  }`}
                >
                  {!selectedDevice
                    ? '--'
                    : baseFpsResult?.setting.supported
                    ? `${baseFpsResult.stability}%`
                    : '0%'}
                </div>
              </div>
              <div className="p-3.5 rounded-md bg-[#ffffff]">
                <div className="text-sm text-[#3d4350]">Thermal risk</div>
                <div
                  className={`text-base font-semibold mt-0.5 ${
                    !selectedDevice
                      ? 'text-[#0b0c0e]'
                      : baseFpsResult?.setting.thermalRisk === 'Low'
                      ? 'text-[#166534]'
                      : baseFpsResult?.setting.thermalRisk === 'Moderate'
                      ? 'text-[#b45309]'
                      : 'text-[#b91c1c]'
                  }`}
                >
                  {!selectedDevice ? '--' : baseFpsResult?.setting.thermalRisk}
                </div>
              </div>
              <div className="p-3.5 rounded-md bg-[#ffffff]">
                <div className="text-sm text-[#3d4350]">Battery draw</div>
                <div className="text-base font-semibold text-[#0b0c0e] tabular-nums mt-0.5">
                  {!selectedDevice
                    ? '--'
                    : baseFpsResult?.setting.supported
                    ? `~${baseFpsResult.setting.batteryDrainPerHour}% / hr`
                    : 'N/A'}
                </div>
              </div>
            </div>

            {/* Hardware Alerts / Recommendation */}
            {!selectedDevice ? (
              <div className="p-3.5 rounded-md bg-[#ffffff] text-base text-[#0b0c0e] flex items-start gap-2.5">
                <Search className="w-4 h-4 text-[#1f2de6] shrink-0 mt-1" />
                <div>
                  Type any brand or model like &ldquo;note 12&rdquo;, &ldquo;s24&rdquo;, or &ldquo;poco x6&rdquo; above, or pick a popular phone.
                </div>
              </div>
            ) : selectedDevice.maxSupportedFps === 0 || selectedDevice.isUnsupportedHardware ? (
              <div className="p-3.5 rounded-md bg-[#fee2e2] text-[#991b1b] text-base flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-1" />
                <div>
                  <strong>Unsupported Device:</strong> Does not meet the 64-bit ARMv8 / 3GB+ RAM baseline needed to boot PUBG Mobile reliably.
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-md bg-[#ffffff] text-base text-[#0b0c0e] flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0 mt-1" />
                <div>
                  <strong className="font-semibold">Tip:</strong> {baseFpsResult?.recommendation}
                </div>
              </div>
            )}

            </> : (
              <EstimatedGameReadout
                gameSlug={selectedGame}
                device={selectedDevice}
                gamingMinutes={gamingMinutes}
                selectedMode={activeMode}
                onSelectMode={(nextMode) => {
                  soundEffects.playClick();
                  setSelectedMode(nextMode);
                }}
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {selectedDevice ? (
                <>
                  <Link
                    href={gameDeviceUrl(selectedGame, selectedDevice)}
                    onClick={() => soundEffects.playClick()}
                    className="text-base font-medium text-[#1f2de6] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Open {game.shortName} device page</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/compare?game=${selectedGame}&phone1=${selectedDevice.id}`}
                    rel="nofollow"
                    onClick={() => soundEffects.playClick()}
                    className="text-sm font-medium text-[#0b0c0e] bg-[#ffffff] hover:bg-[#e2e5ea] px-3.5 py-2 rounded-md transition-colors duration-150"
                  >
                    Compare in {game.shortName}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href={selectedGame === 'pubg-mobile' ? '/devices' : `/${selectedGame}/devices`}
                    onClick={() => soundEffects.playClick()}
                    className="text-base font-medium text-[#1f2de6] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Browse all {DEVICES_DATA.length.toLocaleString()} devices</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/compare?game=${selectedGame}`}
                    rel="nofollow"
                    onClick={() => soundEffects.playClick()}
                    className="text-sm font-medium text-[#0b0c0e] bg-[#ffffff] hover:bg-[#e2e5ea] px-3.5 py-2 rounded-md transition-colors duration-150"
                  >
                    Compare two phones
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
