import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, getGame, gameDeviceUrl } from '@/lib/games';
import { getGamePerformance } from '@/lib/gamePerformance';
import { DEVICES_DATA, getBrandDirectory } from '@/data/devices';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { getSiteUrl } from '@/lib/siteConfig';
import { GameLinks } from '@/components/GameLinks';
import { GameMethodology } from '@/components/GameMethodology';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { ChevronRight } from 'lucide-react';

type Props = { params: Promise<{ game: string; brand: string }> };

export function generateStaticParams() {
  return GAMES.flatMap((game) =>
    getBrandDirectory()
      .slice(0, 5)
      .map((brand) => ({ game: game.slug, brand: brand.brandSlug }))
  );
}

function resolve(gameSlug: string, brandSlug: string) {
  const game = getGame(gameSlug);
  const brandDirectory = getBrandDirectory();
  const brand = brandDirectory.find((entry) => entry.brandSlug === brandSlug);
  if (!game || !brand) notFound();
  return { game, brand, brandDirectory };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await params;
  const { game, brand } = resolve(p.game, p.brand);
  const title = `${brand.brand} ${game.name} FPS – All Devices`;
  const description = `Browse ${brand.count} ${brand.brand} devices and their ${game.name} ${game.slug === 'pubg-mobile' ? 'FPS profiles' : 'hardware-based FPS estimates'}.`;
  return {
    title,
    description,
    alternates: { canonical: `/${game.slug}/devices/${brand.brandSlug}` },
    openGraph: { title, description, url: `/${game.slug}/devices/${brand.brandSlug}` },
    twitter: { title, description }
  };
}

export default async function BrandPage({ params }: Props) {
  const p = await params;
  const { game, brand, brandDirectory } = resolve(p.game, p.brand);
  const devices = DEVICES_DATA.filter((device) => device.brandSlug === brand.brandSlug);
  const siteUrl = getSiteUrl();

  const currentIdx = brandDirectory.findIndex((entry) => entry.brandSlug === brand.brandSlug);
  const otherBrands =
    brandDirectory.length <= 1
      ? []
      : Array.from({ length: Math.min(12, brandDirectory.length - 1) }, (_, offset) => {
          const idx = ((currentIdx >= 0 ? currentIdx : 0) + offset + 1) % brandDirectory.length;
          return brandDirectory[idx];
        }).filter((entry) => entry.brandSlug !== brand.brandSlug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: game.name, item: `${siteUrl}/${game.slug}` },
      { '@type': 'ListItem', position: 3, name: 'Devices', item: `${siteUrl}/${game.slug}/devices` },
      { '@type': 'ListItem', position: 4, name: brand.brand, item: `${siteUrl}/${game.slug}/devices/${brand.brandSlug}` }
    ]
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[#525866]">
        <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/${game.slug}`} className="hover:text-[#0b0c0e]">{game.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/${game.slug}/devices`} className="hover:text-[#0b0c0e]">Devices</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0b0c0e] font-medium">{brand.brand}</span>
      </nav>

      <GameLinks current={game.slug} />

      <div className="space-y-2">
        <Link className="text-sm font-medium text-[#1f2de6] underline" href={`/${game.slug}/devices`}>
          ← All brands
        </Link>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#0b0c0e]">
          {brand.brand} {game.name} FPS
        </h1>
        <p className="text-[#525866]">
          {devices.length} devices &middot; {game.presets[0]} graphics &middot; {game.modes[0]}
          {game.slug !== 'pubg-mobile' ? ' · Hardware estimates, not measured benchmarks' : ''}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {devices.map((device) => {
          const result = getGamePerformance(device, game.slug, game.presets[0], game.modes[0]);
          return (
            <Link
              prefetch={false}
              className="rounded-lg border border-[#e2e5ea] bg-white p-5 space-y-2 hover:border-[#1f2de6] transition-colors"
              key={device.slug}
              href={gameDeviceUrl(game.slug, device)}
            >
              <h2 className="font-semibold text-[#0b0c0e]">{formatDeviceName(device.brand, device.model)}</h2>
              <p className="text-sm text-[#525866] truncate">{device.chipset}</p>
              <p className="font-semibold text-[#1f2de6] tabular-nums">
                {result.fps === null ? 'Estimate unavailable' : `${result.fps} FPS`}{' '}
                <span className="text-xs">· {result.confidence}</span>
              </p>
            </Link>
          );
        })}
      </div>

      <GameMethodology game={game.slug} />

      {otherBrands.length > 0 && (
        <section className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#0b0c0e]">Explore Other {game.shortName} Brands</h2>
            <Link href={`/${game.slug}/devices`} className="text-sm font-medium text-[#1f2de6] hover:underline">
              All {brandDirectory.length} brands
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {otherBrands.map((entry) => (
              <Link
                key={entry.brandSlug}
                prefetch={false}
                href={`/${game.slug}/devices/${entry.brandSlug}`}
                className="px-3 py-1.5 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-sm font-medium text-[#0b0c0e]"
              >
                {entry.brand} <span className="text-[#525866] tabular-nums">({entry.count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <SiteQuickLinks includePopularBrands />
    </div>
  );
}
