import Link from 'next/link';
import { GAMES, gameDeviceUrl, type GameSlug } from '@/lib/games';

export function GameLinks({
  current,
  device,
  brandSlug
}: {
  current?: GameSlug;
  device?: { brandSlug: string; slug: string };
  brandSlug?: string;
}) {
  return (
    <nav aria-label="Choose a game" className="flex overflow-x-auto sm:flex-wrap gap-1.5 sm:gap-2 pb-1 sm:pb-0 no-scrollbar">
      {GAMES.map((game) => {
        const href = device
          ? gameDeviceUrl(game.slug, device)
          : brandSlug
            ? `/${game.slug}/devices/${brandSlug}`
            : `/${game.slug}/fps-checker`;

        return (
          <Link
            key={game.slug}
            href={href}
            aria-current={current === game.slug ? 'page' : undefined}
            className={`rounded-md border px-3 py-2 sm:py-1.5 whitespace-nowrap shrink-0 text-xs sm:text-sm font-semibold transition-colors ${
              current === game.slug
                ? 'border-[#1f2de6] bg-[#1f2de6] text-white'
                : 'border-[#e2e5ea] bg-white text-[#0b0c0e] hover:bg-[#eef0f3]'
            }`}
          >
            {game.name}
          </Link>
        );
      })}
    </nav>
  );
}

export function GameDirectory() {
  return (
    <section id="games" className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold text-[#0b0c0e]">Choose your game ({GAMES.length})</h2>
        <Link href="/games" className="text-sm font-medium text-[#1f2de6] hover:underline">
          Compare all games →
        </Link>
      </div>
      <div className="grid gap-3.5 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
        {GAMES.map((game) => (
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
    </section>
  );
}
