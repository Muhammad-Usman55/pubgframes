'use client';

import { useState, useMemo, Suspense, useRef, useEffect, useDeferredValue, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { DEVICES_DATA, ALL_BRANDS } from '@/data/devices';
import { searchDevicesWithFuzzy, prewarmDeviceSearchIndex } from '@/utils/fuzzySearch';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { trackSearchQuery } from '@/lib/analytics';
import { DeviceInfo } from '@/types/device';
import { GAMES, getGame, gameDeviceUrl, type GameSlug } from '@/lib/games';
import { getDeviceGameMaxFps, getGamePerformance } from '@/lib/gamePerformance';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { ArrowLeftRight, Share2, Check, Search, Smartphone, X, ChevronRight, Gamepad2 } from 'lucide-react';
import { soundEffects } from '@/utils/soundEffects';
import Link from 'next/link';
import { AdBanner } from '@/components/AdBanner';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';

function SearchableDeviceSelect({
  label,
  selected,
  selectedGame,
  onSelect,
  accentColor,
  inputId
}: {
  label: string;
  selected: DeviceInfo;
  selectedGame: GameSlug;
  onSelect: (d: DeviceInfo) => void;
  accentColor: string;
  inputId: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('All');
  const deferredQuery = useDeferredValue(query);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const idleWin = window as Window & {
      requestIdleCallback?: (cb: () => void) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const idleId = idleWin.requestIdleCallback
      ? idleWin.requestIdleCallback(() => prewarmDeviceSearchIndex(DEVICES_DATA))
      : window.setTimeout(() => prewarmDeviceSearchIndex(DEVICES_DATA), 120);

    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => {
      if (idleWin.cancelIdleCallback) idleWin.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      document.removeEventListener('mousedown', handleClick);
    };
  }, []);

  const matches = useMemo(() => {
    if (!open) return [];
    return searchDevicesWithFuzzy(DEVICES_DATA, deferredQuery, {
      brandFilter,
      limit: deferredQuery.trim() ? 40 : 25
    });
  }, [open, deferredQuery, brandFilter]);

  const selectedGameFps = getDeviceGameMaxFps(selected, selectedGame);

  return (
    <div ref={ref} data-ui="compare-picker" className="relative p-4 sm:p-5 rounded-lg bg-[#ffffff] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold" style={{ color: accentColor }}>
          {label} ({DEVICES_DATA.length.toLocaleString()} devices)
        </label>
        <span className="text-sm font-semibold tabular-nums px-2.5 py-0.5 rounded bg-[#eef0f3] text-[#0b0c0e]">
          {selectedGameFps === 0 ? (selectedGame === 'pubg-mobile' ? 'Unsupported' : 'N/A') : `${selectedGameFps} FPS Max`}
        </span>
      </div>

      {/* Direct Search Input ABOVE Selected Device */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#3d4350] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          placeholder={`Search ${label.toLowerCase()} (e.g. note 12, s24, poco)...`}
          value={query}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          className="w-full pl-10 pr-10 py-2.5 text-base rounded-md bg-[#eef0f3] text-[#0b0c0e] placeholder-[#3d4350] focus:outline-none focus:ring-2 focus:ring-[#1f2de6]"
          autoComplete="off"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            aria-label={`Clear ${label} search`}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#3d4350] hover:text-[#0b0c0e] p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Live Dropdown below Search Input */}
        {open && (
          <div className="absolute left-0 right-0 top-full mt-2 z-50 bg-[#ffffff] rounded-lg shadow-xl p-3 max-h-[55vh] sm:max-h-80 overflow-y-auto ring-1 ring-[#c5cbd4]">
            <div className="flex items-center justify-between gap-2 pb-2 mb-2">
              <span className="text-sm font-medium text-[#3d4350]">
                {query.trim()
                  ? `${matches.length} matching phone${matches.length === 1 ? '' : 's'}`
                  : 'Filter by brand or select a phone'}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-[#0b0c0e] hover:text-[#1f2de6] px-2 py-0.5 rounded cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-2 mb-2 no-scrollbar">
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setBrandFilter('All');
                }}
                className={`px-2.5 py-1 rounded-md whitespace-nowrap text-sm font-medium cursor-pointer ${
                  brandFilter === 'All'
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
                    setBrandFilter(brand);
                  }}
                  className={`px-2.5 py-1 rounded-md whitespace-nowrap text-sm font-medium cursor-pointer ${
                    brandFilter === brand
                      ? 'bg-[#0b0c0e] text-white'
                      : 'bg-[#eef0f3] text-[#3d4350] hover:text-[#0b0c0e]'
                  }`}
                >
                  {brand}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              {matches.map((d) => {
                const candidateFps = getDeviceGameMaxFps(d, selectedGame);
                return (
                  <button
                    key={`${d.id}-${d.slug}`}
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      trackSearchQuery(formatDeviceName(d.brand, d.model), matches.length, d.id);
                      onSelect(d);
                      setOpen(false);
                      setQuery('');
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded text-left text-sm cursor-pointer ${
                      selected.id === d.id
                        ? 'bg-[#1f2de6]/10 text-[#0b0c0e]'
                        : 'hover:bg-[#eef0f3] text-[#0b0c0e]'
                    }`}
                  >
                    <div className="truncate">
                      <div className="font-medium text-[#0b0c0e] truncate">
                        {formatDeviceName(d.brand, d.model)}
                      </div>
                      <div className="text-sm text-[#3d4350] truncate">{d.chipset}</div>
                    </div>
                    <span
                      className={`text-sm font-medium tabular-nums px-2 py-0.5 rounded ml-2 shrink-0 ${
                        candidateFps === 0
                          ? 'bg-[#fee2e2] text-[#b91c1c]'
                          : 'bg-[#e2e5ea] text-[#0b0c0e]'
                      }`}
                    >
                      {candidateFps === 0 ? 'Unsupported' : `${candidateFps} FPS`}
                    </span>
                  </button>
                );
              })}
              {matches.length === 0 && (
                <div className="p-4 text-center text-sm text-[#3d4350]">
                  No phones matched &ldquo;{query}&rdquo;. Try checking the model name or clearing brand filter.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Currently Selected Device Card BELOW Search Input */}
      <div
        onClick={() => {
          setOpen(!open);
          inputRef.current?.focus();
        }}
        className="w-full p-3 rounded-md bg-[#eef0f3] hover:bg-[#e2e5ea] text-left flex items-center justify-between transition-colors duration-150 cursor-pointer"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <Smartphone className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
          <div className="truncate">
            <div className="text-base font-semibold text-[#0b0c0e] truncate">
              {formatDeviceName(selected.brand, selected.model)}
            </div>
            <div className="text-sm text-[#3d4350] truncate">
              {selected.chipset} &middot; {selected.displayRefreshRate}Hz
            </div>
          </div>
        </div>
        <span className="text-sm font-medium text-[#1f2de6] ml-3 shrink-0 px-2.5 py-1 rounded bg-[#ffffff]">
          {open ? 'Close' : 'Browse'}
        </span>
      </div>
    </div>
  );
}

function CompareQuerySync({
  onParamsLoaded
}: {
  onParamsLoaded: (p1: string | null, p2: string | null, game: string | null) => void;
}) {
  const searchParams = useSearchParams();
  const phone1Param = searchParams.get('phone1');
  const phone2Param = searchParams.get('phone2');
  const gameParam = searchParams.get('game');

  useEffect(() => {
    if (phone1Param || phone2Param || gameParam) {
      onParamsLoaded(phone1Param, phone2Param, gameParam);
    }
  }, [phone1Param, phone2Param, gameParam, onParamsLoaded]);

  return null;
}

function CompareContent() {
  const [selectedGame, setSelectedGame] = useState<GameSlug>('pubg-mobile');
  const game = getGame(selectedGame)!;
  const [selectedMode, setSelectedMode] = useState<string>(game.modes[0]);
  const [deviceA, setDeviceA] = useState<DeviceInfo>(DEVICES_DATA[0]);
  const [deviceB, setDeviceB] = useState<DeviceInfo>(DEVICES_DATA[1]);
  const [copiedLink, setCopiedLink] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeMode = (game.modes as readonly string[]).includes(selectedMode)
    ? selectedMode
    : game.modes[0];

  const handleQuerySync = useCallback(
    (p1: string | null, p2: string | null, gameParam: string | null) => {
      if (gameParam) {
        const matchedGame = getGame(gameParam);
        if (matchedGame) {
          setSelectedGame(matchedGame.slug);
          setSelectedMode(matchedGame.modes[0]);
        }
      }
      if (p1) {
        const match1 = DEVICES_DATA.find((d) => d.id === p1 || d.slug === p1);
        if (match1) setDeviceA(match1);
      }
      if (p2) {
        const match2 = DEVICES_DATA.find((d) => d.id === p2 || d.slug === p2);
        if (match2) setDeviceB(match2);
      }
    },
    [setSelectedGame, setSelectedMode, setDeviceA, setDeviceB]
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const syncCompareUrl = useCallback(
    (nextA: DeviceInfo, nextB: DeviceInfo, nextGame: GameSlug = selectedGame) => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      params.set('game', nextGame);
      params.set('phone1', nextA.id);
      params.set('phone2', nextB.id);
      window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
    },
    [selectedGame]
  );

  const handleSelectGame = (slug: GameSlug) => {
    soundEffects.playClick();
    const nextGame = getGame(slug)!;
    setSelectedGame(slug);
    setSelectedMode(nextGame.modes[0]);
    syncCompareUrl(deviceA, deviceB, slug);
  };

  const handleSwap = () => {
    soundEffects.playClick();
    setDeviceA(deviceB);
    setDeviceB(deviceA);
    syncCompareUrl(deviceB, deviceA, selectedGame);
  };

  const handleShare = () => {
    soundEffects.playClick();
    const url = `${window.location.origin}/compare?game=${selectedGame}&phone1=${deviceA.id}&phone2=${deviceB.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const chartData = useMemo(() => {
    const activeGame = getGame(selectedGame)!;
    const mode = (activeGame.modes as readonly string[]).includes(selectedMode)
      ? selectedMode
      : activeGame.modes[0];
    return activeGame.presets.map((preset) => {
      const perfA = getGamePerformance(deviceA, selectedGame, preset, mode);
      const perfB = getGamePerformance(deviceB, selectedGame, preset, mode);
      return {
        mode: preset,
        deviceA: perfA.fps ?? 0,
        deviceB: perfB.fps ?? 0
      };
    });
  }, [deviceA, deviceB, selectedGame, selectedMode]);

  const primaryA = useMemo(() => {
    const activeGame = getGame(selectedGame)!;
    const mode = (activeGame.modes as readonly string[]).includes(selectedMode)
      ? selectedMode
      : activeGame.modes[0];
    return getGamePerformance(deviceA, selectedGame, activeGame.presets[0], mode);
  }, [deviceA, selectedGame, selectedMode]);

  const primaryB = useMemo(() => {
    const activeGame = getGame(selectedGame)!;
    const mode = (activeGame.modes as readonly string[]).includes(selectedMode)
      ? selectedMode
      : activeGame.modes[0];
    return getGamePerformance(deviceB, selectedGame, activeGame.presets[0], mode);
  }, [deviceB, selectedGame, selectedMode]);

  const presetBattles = [
    { name: 'Flagship 120 FPS Showdown', p1: 'samsung-galaxy-s24-ultra', p2: 'apple-iphone-16-pro-max' },
    { name: 'Budget 90 FPS Titans', p1: 'poco-x6-pro', p2: 'infinix-gt-20-pro' },
    { name: 'Snapdragon vs Dimensity', p1: 'poco-f6-pro', p2: 'poco-x6-pro' }
  ];

  const fpsA = primaryA.fps ?? 0;
  const fpsB = primaryB.fps ?? 0;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <Suspense fallback={null}>
        <CompareQuerySync onParamsLoaded={handleQuerySync} />
      </Suspense>

      <div className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">Compare Phones</span>
        </nav>

        <h1 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          Compare {game.name} Gaming Performance
        </h1>
        <p className="text-base sm:text-xl text-[#3d4350] max-w-[58ch]">
          Put any two smartphones or tablets side by side across {game.name} graphics presets, stability, thermal risk, and battery draw.
        </p>

        {/* Game Selector across All 13 Games */}
        <div className="p-4 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0b0c0e]">
              <Gamepad2 className="w-4 h-4 text-[#1f2de6]" />
              Select game to compare ({GAMES.length} titles)
            </span>
            {game.modes.length > 1 && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[#525866] font-medium">Mode:</span>
                {game.modes.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      setSelectedMode(m);
                    }}
                    className={`px-2.5 py-1 rounded font-semibold cursor-pointer ${
                      activeMode === m ? 'bg-[#0b0c0e] text-white' : 'bg-[#eef0f3] text-[#3d4350]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="flex overflow-x-auto sm:flex-wrap gap-1.5 pb-1 sm:pb-0 no-scrollbar">
            {GAMES.map((g) => (
              <button
                key={g.slug}
                type="button"
                onClick={() => handleSelectGame(g.slug)}
                className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedGame === g.slug
                    ? 'bg-[#1f2de6] text-white'
                    : 'bg-[#eef0f3] text-[#0b0c0e] hover:bg-[#e2e5ea]'
                }`}
              >
                {g.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
          <span className="text-[#3d4350] font-medium mr-1">Quick matchups:</span>
          {presetBattles.map((battle, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                soundEffects.playClick();
                const d1 = DEVICES_DATA.find((d) => d.id === battle.p1);
                const d2 = DEVICES_DATA.find((d) => d.id === battle.p2);
                if (d1) setDeviceA(d1);
                if (d2) setDeviceB(d2);
                syncCompareUrl(d1 || deviceA, d2 || deviceB, selectedGame);
              }}
              className="px-3 py-1.5 rounded-md bg-[#e2e5ea] hover:bg-[#d5d9e0] text-[#0b0c0e] font-medium transition-colors duration-150 cursor-pointer"
            >
              {battle.name}
            </button>
          ))}
        </div>
      </div>

      {/* Device Pickers */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SearchableDeviceSelect
            label="Device 1"
            inputId="compare-search-1"
            selected={deviceA}
            selectedGame={selectedGame}
            onSelect={(nextA) => {
              setDeviceA(nextA);
              syncCompareUrl(nextA, deviceB, selectedGame);
            }}
            accentColor="#1f2de6"
          />
          <SearchableDeviceSelect
            label="Device 2"
            inputId="compare-search-2"
            selected={deviceB}
            selectedGame={selectedGame}
            onSelect={(nextB) => {
              setDeviceB(nextB);
              syncCompareUrl(deviceA, nextB, selectedGame);
            }}
            accentColor="#166534"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleSwap}
            className="px-4 py-2 rounded-md bg-[#ffffff] hover:bg-[#e2e5ea] text-sm font-medium text-[#0b0c0e] inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Swap devices</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="px-4 py-2 rounded-md bg-[#ffffff] hover:bg-[#e2e5ea] text-sm font-medium text-[#0b0c0e] inline-flex items-center gap-2 transition-colors duration-150 cursor-pointer"
          >
            {copiedLink ? <Check className="w-4 h-4 text-[#166534]" /> : <Share2 className="w-4 h-4" />}
            <span>{copiedLink ? 'Comparison link copied' : 'Share comparison link'}</span>
          </button>
        </div>
      </div>

      {/* FPS Bar Chart */}
      <div className="p-4 sm:p-6 rounded-lg bg-[#ffffff] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-[#0b0c0e]">
            {game.shortName} ({activeMode}) FPS by graphics preset
          </h2>
          <span className="text-sm text-[#3d4350]">Higher is smoother</span>
        </div>

        <div className="h-64 sm:h-72 lg:h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e5ea" />
              <XAxis dataKey="mode" interval={0} stroke="#3d4350" tick={{ fill: '#3d4350', fontSize: 12 }} />
              <YAxis stroke="#3d4350" tick={{ fill: '#3d4350', fontSize: 13 }} domain={[0, 120]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #d6dbe3',
                  borderRadius: '6px',
                  color: '#0b0c0e',
                  fontSize: '13px'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '13px', paddingTop: '10px' }} />
              <Bar
                dataKey="deviceA"
                name={formatDeviceName(deviceA.brand, deviceA.model)}
                fill="#1f2de6"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="deviceB"
                name={formatDeviceName(deviceB.brand, deviceB.model)}
                fill="#166534"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="space-y-2">
        <p className="sm:hidden text-sm font-medium text-[#3d4350]">
          Swipe table sideways to compare full specs &rarr;
        </p>
        <div className="rounded-lg bg-[#ffffff] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-base">
              <thead>
                <tr className="bg-[#e2e5ea]/60">
                  <th className="p-4 text-[#3d4350] font-medium w-1/3">Specification</th>
                  <th className="p-4 text-[#1f2de6] font-semibold w-1/3">{formatDeviceName(deviceA.brand, deviceA.model)}</th>
                  <th className="p-4 text-[#166534] font-semibold w-1/3">{formatDeviceName(deviceB.brand, deviceB.model)}</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                <tr>
                  <td className="p-4 text-[#3d4350]">Processor</td>
                  <td className="p-4 text-[#0b0c0e] font-medium">{deviceA.chipset}</td>
                  <td className="p-4 text-[#0b0c0e] font-medium">{deviceB.chipset}</td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">GPU</td>
                  <td className="p-4 text-[#0b0c0e]">{deviceA.gpu}</td>
                  <td className="p-4 text-[#0b0c0e]">{deviceB.gpu}</td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">{game.shortName} ({game.presets[0]}) FPS</td>
                  <td className="p-4 font-semibold text-[#1f2de6]">
                    {primaryA.fps === null ? 'Unavailable' : primaryA.fps === 0 ? 'Unsupported' : `${primaryA.fps} FPS (${primaryA.min}–${primaryA.max})`}
                  </td>
                  <td className="p-4 font-semibold text-[#166534]">
                    {primaryB.fps === null ? 'Unavailable' : primaryB.fps === 0 ? 'Unsupported' : `${primaryB.fps} FPS (${primaryB.min}–${primaryB.max})`}
                  </td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">Stability &amp; thermal risk</td>
                  <td className="p-4 font-medium text-[#0b0c0e]">
                    {primaryA.stability !== null ? `${primaryA.stability}% · ${primaryA.thermalRisk}` : 'N/A'}
                  </td>
                  <td className="p-4 font-medium text-[#0b0c0e]">
                    {primaryB.stability !== null ? `${primaryB.stability}% · ${primaryB.thermalRisk}` : 'N/A'}
                  </td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">Display</td>
                  <td className="p-4 text-[#0b0c0e]">{deviceA.displayRefreshRate} Hz ({deviceA.screenSize})</td>
                  <td className="p-4 text-[#0b0c0e]">{deviceB.displayRefreshRate} Hz ({deviceB.screenSize})</td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">AnTuTu score</td>
                  <td className="p-4 text-[#0b0c0e]">{deviceA.antutuScore?.toLocaleString() || 'N/A'}</td>
                  <td className="p-4 text-[#0b0c0e]">{deviceB.antutuScore?.toLocaleString() || 'N/A'}</td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">Cooling hardware</td>
                  <td className="p-4 text-[#3d4350]">{deviceA.coolingSystem}</td>
                  <td className="p-4 text-[#3d4350]">{deviceB.coolingSystem}</td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">Gyroscope</td>
                  <td className="p-4 text-[#0b0c0e]">{deviceA.gyroscope}</td>
                  <td className="p-4 text-[#0b0c0e]">{deviceB.gyroscope}</td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">Battery &amp; {game.shortName} draw</td>
                  <td className="p-4 text-[#0b0c0e]">
                    {deviceA.batteryCapacity} mAh ({primaryA.batteryDrainPerHour !== null ? `~${primaryA.batteryDrainPerHour}%/hr` : 'N/A'})
                  </td>
                  <td className="p-4 text-[#0b0c0e]">
                    {deviceB.batteryCapacity} mAh ({primaryB.batteryDrainPerHour !== null ? `~${primaryB.batteryDrainPerHour}%/hr` : 'N/A'})
                  </td>
                </tr>
                <tr>
                  <td className="p-4 text-[#3d4350]">Hardware rating</td>
                  <td className="p-4 font-semibold text-[#1f2de6]">{deviceA.overallGamingRating} / 10</td>
                  <td className="p-4 font-semibold text-[#166534]">{deviceB.overallGamingRating} / 10</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Verdict */}
      <div className="p-5 sm:p-8 rounded-lg bg-[#e2e5ea] space-y-3">
        <h3 className="text-xl font-semibold text-[#0b0c0e]">{game.shortName} comparison summary</h3>
        <p className="text-base text-[#0b0c0e] leading-relaxed">
          {fpsA !== fpsB
            ? fpsA > fpsB
              ? `${formatDeviceName(deviceA.brand, deviceA.model)} leads in ${game.name} (${activeMode}) at ${fpsA} FPS vs ${fpsB} FPS on ${formatDeviceName(deviceB.brand, deviceB.model)}, backed by ${deviceA.chipset} and ${deviceA.coolingSystem}.`
              : `${formatDeviceName(deviceB.brand, deviceB.model)} takes the lead in ${game.name} (${activeMode}) at ${fpsB} FPS vs ${fpsA} FPS on ${formatDeviceName(deviceA.brand, deviceA.model)}, driven by ${deviceB.chipset} and ${deviceB.coolingSystem}.`
            : deviceA.overallGamingRating > deviceB.overallGamingRating
              ? `Both phones target an identical ${fpsA} FPS in ${game.name} (${activeMode}); ${formatDeviceName(deviceA.brand, deviceA.model)} edges ahead on hardware score (${deviceA.overallGamingRating}/10 vs ${deviceB.overallGamingRating}/10).`
              : deviceB.overallGamingRating > deviceA.overallGamingRating
                ? `Both phones target an identical ${fpsB} FPS in ${game.name} (${activeMode}); ${formatDeviceName(deviceB.brand, deviceB.model)} edges ahead on hardware score (${deviceB.overallGamingRating}/10 vs ${deviceA.overallGamingRating}/10).`
                : `Both smartphones deliver nearly identical frame pacing (${fpsA} FPS) in ${game.name}. Compare display brightness, cooling hardware, and battery size above.`}
        </p>

        <div className="flex flex-wrap gap-5 pt-2 text-sm">
          <Link href={gameDeviceUrl(selectedGame, deviceA)} className="font-medium text-[#1f2de6] hover:underline">
            Read {formatDeviceName(deviceA.brand, deviceA.model)} {game.shortName} page →
          </Link>
          <Link href={gameDeviceUrl(selectedGame, deviceB)} className="font-medium text-[#14532d] hover:underline">
            Read {formatDeviceName(deviceB.brand, deviceB.model)} {game.shortName} page →
          </Link>
        </div>

        <div className="pt-3 border-t border-[#cfd4dd] space-y-2 text-xs">
          <p className="font-semibold text-[#3d4350]">Switch comparison directly to another game:</p>
          <div className="flex flex-wrap gap-2">
            {GAMES.filter((g) => g.slug !== selectedGame).map((g) => (
              <button
                key={`switch-${g.slug}`}
                type="button"
                onClick={() => handleSelectGame(g.slug)}
                className="px-2.5 py-1 rounded bg-[#ffffff] hover:bg-[#eef0f3] text-[#1f2de6] font-medium cursor-pointer"
              >
                Compare in {g.shortName}
              </button>
            ))}
          </div>
        </div>
      </div>

      <AdBanner format="leaderboard" slot="pubgframes_compare_bottom" />

      <section className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-6 sm:p-8 space-y-5">
        <h2 className="text-xl font-semibold text-[#0b0c0e]">What matters most when comparing gaming phones</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-[15px] text-[#3d4350] leading-relaxed">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#0b0c0e]">1. Sustained thermal stability</h3>
            <p>
              Peak AnTuTu scores show burst speed, while vapor chamber size and frame stability reveal whether 90 or 120 FPS holds after 25 minutes of combat.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#0b0c0e]">2. Display Hz vs. FPS cap</h3>
            <p>
              A 120Hz or 144Hz screen still needs official whitelist support and GPU headroom in each title to render beyond 60 FPS smoothly.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#0b0c0e]">3. Hardware gyroscope &amp; battery draw</h3>
            <p>
              Dedicated MEMS gyroscopes prevent recoil sweep lag, while hourly battery draw shows how long a charge lasts per ranked session.
            </p>
          </div>
        </div>
      </section>

      <SiteQuickLinks excludePath="/compare" includePopularBrands includeInfoPages />
    </div>
  );
}

export default function ComparePage() {
  return <CompareContent />;
}
