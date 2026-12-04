'use client';

import { useState } from 'react';
import Link from 'next/link';
import { GAMES } from '@/lib/games';
import { soundEffects } from '@/utils/soundEffects';

export function GameDirectory({ initialLimit }: { initialLimit?: number }) {
  const [expanded, setExpanded] = useState(false);
  const canCollapse = typeof initialLimit === 'number' && initialLimit > 0 && initialLimit < GAMES.length;
  const visibleGames = canCollapse && !expanded ? GAMES.slice(0, initialLimit) : GAMES;
  const remainingCount = GAMES.length - (initialLimit ?? GAMES.length);

  return (
    <section id="games" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold text-[#0b0c0e]">Choose your game ({GAMES.length})</h2>
        <Link href="/games" className="text-sm font-medium text-[#1f2de6] hover:underline">
          Compare all games →
        </Link>
      </div>

      <div
        className={`grid gap-3.5 grid-cols-1 sm:grid-cols-2 ${
          canCollapse && !expanded ? 'md:grid-cols-3' : 'md:grid-cols-3 xl:grid-cols-5'
        }`}
      >
        {visibleGames.map((game) => (
          <Link
            key={game.slug}
            href={`/${game.slug}`}
            className="rounded-lg border border-[#e2e5ea] bg-white p-4 flex flex-col justify-between space-y-3 hover:border-[#1f2de6] transition-colors"
          >
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#1f2de6]">
                {game.slug === 'pubg-mobile' ? 'Verified FPS' : 'Hardware-Based FPS'}
              </p>
              <h3 className="text-lg font-semibold text-[#0b0c0e] leading-snug">{game.name}</h3>
              <p className="text-xs text-[#525866]">{game.modes.join(' · ')}</p>
            </div>
            <p className="text-sm font-semibold text-[#1f2de6]">Check FPS →</p>
          </Link>
        ))}
      </div>

      {canCollapse && (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => {
              soundEffects.playClick();
              setExpanded((prev) => !prev);
            }}
            className="inline-flex items-center justify-center rounded-md border border-[#d6dbe3] bg-white hover:bg-[#eef0f3] hover:border-[#1f2de6] px-4 py-2.5 min-h-[42px] text-sm font-semibold text-[#1f2de6] transition-colors cursor-pointer"
          >
            {expanded ? '− Less' : `+ More (${remainingCount} more games)`}
          </button>
        </div>
      )}
    </section>
  );
}
