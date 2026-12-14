'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { SlidersHorizontal, Cpu, BatteryCharging, Flame } from 'lucide-react';
import { GAMES, GAME_DETAIL_META, getGame, type GameSlug } from '@/lib/games';
import { soundEffects } from '@/utils/soundEffects';

export const GraphicsComparisonSection = ({
  initialGame = 'pubg-mobile'
}: {
  initialGame?: GameSlug;
}) => {
  const [selectedGame, setSelectedGame] = useState<GameSlug>(initialGame);
  const game = getGame(selectedGame)!;
  const presets = GAME_DETAIL_META[selectedGame].presetsComparison;
  const [selectedPresetName, setSelectedPresetName] = useState<string>(presets[0].preset);

  const positionRef = useRef(50);
  const pendingXRef = useRef<number | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);

  const competitivePreset = presets[0];
  const heavyPreset = presets[presets.length - 1];
  const activePreset = presets.find((p) => p.preset === selectedPresetName) || presets[0];

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  const applySliderPosition = useCallback((percent: number) => {
    const clamped = Math.max(8, Math.min(92, percent));
    positionRef.current = clamped;
    if (overlayRef.current) {
      overlayRef.current.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.left = `${clamped}%`;
    }
  }, []);

  const scheduleSliderMove = useCallback(
    (clientX: number) => {
      pendingXRef.current = clientX;
      if (rafIdRef.current !== null) return;
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        const x = pendingXRef.current;
        const track = trackRef.current;
        if (x === null || !track) return;
        const rect = track.getBoundingClientRect();
        if (rect.width > 0) {
          applySliderPosition(((x - rect.left) / rect.width) * 100);
        }
      });
    },
    [applySliderPosition]
  );

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-16 space-y-6 sm:space-y-8">
      {/* Header Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end reveal-on-scroll">
        <div className="lg:col-span-7 space-y-2">
          <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
            {game.shortName} graphics presets vs. frame pacing
          </h2>
        </div>
        <div className="lg:col-span-5">
          <p className="text-base text-[#0b0c0e] leading-relaxed max-w-none">
            Compare how raising shadows, particles, and post-processing trades frame-time consistency and battery draw across every game.
          </p>
        </div>
      </div>

      {/* Game Switcher across All 13 Games */}
      <div className="flex overflow-x-auto sm:flex-wrap gap-1.5 pb-1 sm:pb-0 no-scrollbar">
        {GAMES.map((item) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => {
              soundEffects.playClick();
              setSelectedGame(item.slug);
              setSelectedPresetName(GAME_DETAIL_META[item.slug].presetsComparison[0].preset);
            }}
            className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedGame === item.slug
                ? 'bg-[#1f2de6] text-white'
                : 'bg-[#ffffff] border border-[#e2e5ea] text-[#0b0c0e] hover:bg-[#e2e5ea]'
            }`}
          >
            {item.shortName}
          </button>
        ))}
      </div>

      {/* Interactive Split-Screen Frame-Pacing & Shader Load Simulator */}
      <div className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-4 sm:p-6 space-y-3 sm:space-y-4 reveal-on-scroll">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 text-sm sm:text-base text-[#3d4350]">
          <span>
            Left: <strong className="text-[#0b0c0e] font-medium">{competitivePreset.preset} ({competitivePreset.fpsTag})</strong>
          </span>
          <span>
            Right: <strong className="text-[#0b0c0e] font-medium">{heavyPreset.preset} ({heavyPreset.fpsTag})</strong>
          </span>
        </div>

        <div
          ref={trackRef}
          className="relative w-full min-h-[260px] sm:aspect-[21/9] rounded-md overflow-hidden cursor-ew-resize select-none touch-none bg-[#111317]"
          onPointerDown={(e) => {
            isDraggingRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            scheduleSliderMove(e.clientX);
          }}
          onPointerMove={(e) => {
            if (isDraggingRef.current) {
              scheduleSliderMove(e.clientX);
            }
          }}
          onPointerUp={(e) => {
            isDraggingRef.current = false;
            if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          }}
          onPointerCancel={() => {
            isDraggingRef.current = false;
          }}
        >
          {/* Base Layer (Right): Heavy Visuals / Shader Saturation */}
          <div className="absolute inset-0 w-full h-full bg-[#18121e] p-5 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-medium text-[#fca5a5]">
                High Thermal &amp; Shader Cost
              </span>
              <span className="px-3 py-1 rounded bg-[#2a1c2d] text-[#fecaca] text-xs sm:text-sm font-semibold tabular-nums">
                {heavyPreset.preset} &middot; {heavyPreset.fpsTag}
              </span>
            </div>

            {/* Volatile Frame-Time Waveform (Heavy Shadows/Particles) */}
            <div className="my-auto py-3 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#d1d5db] tabular-nums">
                <span>Frame Time Variance ({heavyPreset.frametime})</span>
                <span>GPU Load {heavyPreset.gpuLoadPct}% &middot; Shadows {heavyPreset.shadows}</span>
              </div>
              <svg viewBox="0 0 600 72" className="w-full h-14 sm:h-16" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" y1="36" x2="600" y2="36" stroke="#3f2d49" strokeWidth="1" strokeDasharray="4 4" />
                <polyline
                  fill="none"
                  stroke="#f87171"
                  strokeWidth="2.5"
                  points="0,42 35,28 70,56 105,22 140,60 175,30 210,54 245,18 280,58 315,24 350,62 385,26 420,52 455,20 490,56 525,24 560,54 600,34"
                />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-4 text-xs sm:text-sm text-[#e5e7eb] tabular-nums">
              <div className="p-2.5 rounded bg-[#23192c]">
                <span className="text-[#9ca3af] block text-[11px]">Frame pacing</span>
                <strong>{heavyPreset.frametime}</strong>
              </div>
              <div className="p-2.5 rounded bg-[#23192c]">
                <span className="text-[#9ca3af] block text-[11px]">Battery draw</span>
                <strong>{heavyPreset.battery}</strong>
              </div>
              <div className="p-2.5 rounded bg-[#23192c]">
                <span className="text-[#9ca3af] block text-[11px]">Render scale</span>
                <strong className="truncate block">{heavyPreset.renderScale}</strong>
              </div>
            </div>
          </div>

          {/* Overlay Layer (Left): Clean Competitive Low-Latency Pacing */}
          <div
            ref={overlayRef}
            className="absolute inset-0 w-full h-full bg-[#0f172a] p-5 sm:p-8 flex flex-col justify-between will-change-[clip-path]"
            style={{ clipPath: 'inset(0 50% 0 0)' }}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="px-3 py-1 rounded bg-[#1d4ed8] text-white text-xs sm:text-sm font-semibold tabular-nums">
                {competitivePreset.preset} &middot; {competitivePreset.fpsTag}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[#86efac]">
                Lowest Frame Latency
              </span>
            </div>

            {/* Flat Consistent Frame-Time Waveform */}
            <div className="my-auto py-3 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#cbd5e1] tabular-nums">
                <span>Frame Time Consistency ({competitivePreset.frametime})</span>
                <span>GPU Load {competitivePreset.gpuLoadPct}% &middot; Shadows {competitivePreset.shadows}</span>
              </div>
              <svg viewBox="0 0 600 72" className="w-full h-14 sm:h-16" preserveAspectRatio="none" aria-hidden="true">
                <line x1="0" y1="36" x2="600" y2="36" stroke="#1e3a5f" strokeWidth="1" strokeDasharray="4 4" />
                <polyline
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="2.5"
                  points="0,36 40,35 80,37 120,35 160,36 200,36 240,35 280,37 320,36 360,35 400,36 440,35 480,36 520,37 560,35 600,36"
                />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-4 text-xs sm:text-sm text-[#f8fafc] tabular-nums">
              <div className="p-2.5 rounded bg-[#172542]">
                <span className="text-[#94a3b8] block text-[11px]">Frame pacing</span>
                <strong>{competitivePreset.frametime}</strong>
              </div>
              <div className="p-2.5 rounded bg-[#172542]">
                <span className="text-[#94a3b8] block text-[11px]">Battery draw</span>
                <strong>{competitivePreset.battery}</strong>
              </div>
              <div className="p-2.5 rounded bg-[#172542]">
                <span className="text-[#94a3b8] block text-[11px]">Render scale</span>
                <strong className="truncate block">{competitivePreset.renderScale}</strong>
              </div>
            </div>
          </div>

          <div
            ref={dividerRef}
            className="absolute top-0 bottom-0 w-0.5 bg-white pointer-events-none"
            style={{ left: '50%' }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-[#111317] border-2 border-white flex items-center justify-center pointer-events-auto cursor-ew-resize">
              <SlidersHorizontal className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* 2-Part Interactive Preset Switcher & Telemetry Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start reveal-on-scroll">
        {/* Left Preset Rows */}
        <div className="lg:col-span-5 space-y-2">
          {presets.map((mode) => {
            const isSelected = activePreset.preset === mode.preset;
            return (
              <button
                key={`${selectedGame}-${mode.preset}`}
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  setSelectedPresetName(mode.preset);
                }}
                className={`w-full text-left py-4 px-5 rounded-lg transition-colors duration-150 cursor-pointer flex items-center justify-between gap-4 ${
                  isSelected
                    ? 'bg-[#ffffff] border-l-4 border-[#1f2de6]'
                    : 'bg-transparent hover:bg-[#ffffff]/70'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="text-xl font-semibold text-[#0b0c0e]">{mode.preset}</div>
                  <div className="text-base text-[#3d4350]">{mode.tagline}</div>
                </div>
                <span
                  className={`text-sm font-semibold tabular-nums px-3 py-1 rounded-md shrink-0 ${
                    isSelected ? 'bg-[#1f2de6] text-white' : 'bg-[#e2e5ea] text-[#0b0c0e]'
                  }`}
                >
                  {mode.fpsTag}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Telemetry Showcase Frame */}
        <div className="lg:col-span-7 rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-[#1f2de6]">
                {game.name} &middot; {GAME_DETAIL_META[selectedGame].genre}
              </span>
              <h3 className="text-2xl font-semibold text-[#0b0c0e] mt-1">
                {activePreset.preset} preset telemetry
              </h3>
            </div>
            <span className="text-base font-semibold text-[#1f2de6] tabular-nums px-3 py-1 rounded bg-[#eef0f3]">
              {activePreset.fpsTag}
            </span>
          </div>

          <p className="text-base text-[#0b0c0e] leading-relaxed">
            {activePreset.description}
          </p>

          {/* Resource Bars */}
          <div className="space-y-4 p-4 rounded-md bg-[#f6f7f9]">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-sm font-medium text-[#0b0c0e] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[#1f2de6]" /> Estimated GPU Shader Load
                </span>
                <span>{activePreset.gpuLoadPct}%</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#e2e5ea] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    activePreset.gpuLoadPct >= 80
                      ? 'bg-[#dc2626]'
                      : activePreset.gpuLoadPct >= 60
                        ? 'bg-[#d97706]'
                        : 'bg-[#16a34a]'
                  }`}
                  style={{ width: `${activePreset.gpuLoadPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-sm tabular-nums">
              <div className="p-3 rounded bg-white border border-[#e2e5ea]">
                <span className="text-xs text-[#525866] block">Frame pacing</span>
                <strong className="text-[#0b0c0e] font-semibold">{activePreset.frametime}</strong>
              </div>
              <div className="p-3 rounded bg-white border border-[#e2e5ea]">
                <span className="text-xs text-[#525866] inline-flex items-center gap-1">
                  <BatteryCharging className="w-3.5 h-3.5" /> Battery draw
                </span>
                <strong className="text-[#0b0c0e] font-semibold block">{activePreset.battery}</strong>
              </div>
              <div className="p-3 rounded bg-white border border-[#e2e5ea]">
                <span className="text-xs text-[#525866] inline-flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Shadows
                </span>
                <strong className="text-[#0b0c0e] font-semibold block">{activePreset.shadows}</strong>
              </div>
            </div>
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
            <Link
              href={selectedGame === 'pubg-mobile' ? '/fps-checker' : `/${selectedGame}/fps-checker`}
              onClick={() => soundEffects.playClick()}
              className="text-base font-medium text-[#1f2de6] hover:underline"
            >
              Test your phone for {game.shortName} →
            </Link>
            <Link
              href={`/compare?game=${selectedGame}`}
              rel="nofollow"
              onClick={() => soundEffects.playClick()}
              className="text-sm font-medium text-[#3d4350] hover:text-[#0b0c0e] underline underline-offset-4"
            >
              Compare phones in {game.shortName}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
