import Link from 'next/link';
import { GAMES, gameDeviceUrl, type GameSlug } from '@/lib/games';
import { isBrandIndexable, isDeviceGameIndexable } from '@/lib/brandInsights';

export function GameLinks({
  current,
  device,
  brandSlug
}: {
  current?: GameSlug;
  device?: { brandSlug: string; slug: string; antutuScore?: number };
  brandSlug?: string;
}) {
  const brandIndexable = brandSlug ? isBrandIndexable(brandSlug) : true;

  return (
    <nav aria-label="Choose a game" className="flex overflow-x-auto sm:flex-wrap gap-1.5 sm:gap-2 pb-1 sm:pb-0 no-scrollbar">
      {GAMES.map((game) => {
        const href = device
          ? gameDeviceUrl(game.slug, device)
          : brandSlug
            ? (game.slug === 'pubg-mobile' ? `/devices/${brandSlug}` : `/${game.slug}/devices/${brandSlug}`)
            : (game.slug === 'pubg-mobile' ? '/fps-checker' : `/${game.slug}/fps-checker`);
        const isTargetNoindex = device
          ? !isDeviceGameIndexable(device, game.slug)
          : brandSlug
            ? !brandIndexable
            : false;

        return (
          <Link
            key={game.slug}
            href={href}
            prefetch={false}
            rel={isTargetNoindex ? 'nofollow' : undefined}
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
