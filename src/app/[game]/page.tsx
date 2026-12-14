import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, getGame, gameDeviceUrl } from '@/lib/games';
import { DEVICES_DATA, getBrandDirectory } from '@/data/devices';
import { getSiteUrl } from '@/lib/siteConfig';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { GameLinks } from '@/components/GameLinks';
import { GameFpsChecker } from '@/components/GameFpsChecker';
import { GameMethodology } from '@/components/GameMethodology';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { ChevronRight } from 'lucide-react';

type Props = { params: Promise<{ game: string }> };

export function generateStaticParams() {
  return GAMES.map((game) => ({ game: game.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = getGame((await params).game);
  if (!game) notFound();
  const title = `${game.name} FPS Checker & Device Catalog`;
  const description = `${game.description} Browse ${DEVICES_DATA.length.toLocaleString()} phones and tablets with a dedicated ${game.name} page for every device.`;
  return {
    title,
    description,
    alternates: { canonical: `/${game.slug}` },
    openGraph: { title, description, url: `/${game.slug}` },
    twitter: { title, description }
  };
}

export default async function GamePage({ params }: Props) {
  const game = getGame((await params).game);
  if (!game) notFound();
  const siteUrl = getSiteUrl();
  const popularDevices = [...DEVICES_DATA].sort((a, b) => a.popularityRank - b.popularityRank).slice(0, 6);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Games', item: `${siteUrl}/games` },
          { '@type': 'ListItem', position: 3, name: game.name, item: `${siteUrl}/${game.slug}` }
        ]
      },
      {
        '@type': 'CollectionPage',
        name: `${game.name} FPS Checker & Device Catalog`,
        url: `${siteUrl}/${game.slug}`,
        description: `${game.description} Covers ${DEVICES_DATA.length.toLocaleString()} smartphones and tablets.`
      }
    ]
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
        <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/games" className="hover:text-[#0b0c0e]">Games</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0b0c0e] font-medium">{game.name}</span>
      </nav>

      <GameLinks current={game.slug} />

      <header className="space-y-3">
        <p className="text-sm font-semibold text-[#1f2de6]">
          {game.slug === 'pubg-mobile' ? 'Verified FPS profiles' : 'Hardware-Based FPS'}
        </p>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#0b0c0e]">
          {game.name} FPS Checker
        </h1>
        <p className="text-[#525866] max-w-[60ch]">
          {game.description} All {DEVICES_DATA.length.toLocaleString()} catalog devices have their own page across {game.presets.join(', ')} graphics presets.
        </p>
      </header>

      <GameFpsChecker key={game.slug} gameSlug={game.slug} />

      <div className="flex flex-wrap gap-4">
        <Link className="font-semibold text-[#1f2de6] underline" href={`/${game.slug}/devices`}>
          Browse all devices →
        </Link>
        <Link className="font-semibold text-[#1f2de6] underline" href={`/${game.slug}/fps-checker`}>
          Dedicated FPS calculator →
        </Link>
        <Link className="font-semibold text-[#1f2de6] underline" rel="nofollow" href={`/compare?game=${game.slug}`}>
          Compare phones in {game.shortName} →
        </Link>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-semibold text-[#0b0c0e]">Popular phones in {game.shortName}</h2>
          <Link href={`/${game.slug}/devices`} className="text-sm font-medium text-[#1f2de6] hover:underline">
            Explore all {DEVICES_DATA.length.toLocaleString()} phones →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {popularDevices.map((device) => (
            <Link
              key={device.id}
              href={gameDeviceUrl(game.slug, device)}
              className="rounded-lg bg-white border border-[#e2e5ea] hover:border-[#1f2de6] p-4 flex items-center justify-between gap-3 transition-colors"
            >
              <div className="truncate">
                <div className="font-semibold text-[#0b0c0e] truncate">
                  {formatDeviceName(device.brand, device.model)}
                </div>
                <div className="text-xs text-[#525866] truncate">{device.chipset}</div>
              </div>
              <span className="text-xs font-semibold text-[#1f2de6] shrink-0">View FPS →</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-[#0b0c0e]">Browse {game.shortName} devices by brand</h2>
        <div className="flex flex-wrap gap-2">
          {getBrandDirectory().map((brand) => (
            <Link
              prefetch={false}
              className="rounded-md bg-white border border-[#e2e5ea] hover:border-[#1f2de6] px-3 py-2 text-sm font-medium text-[#0b0c0e]"
              key={brand.brandSlug}
              href={`/${game.slug}/devices/${brand.brandSlug}`}
            >
              {brand.brand} ({brand.count})
            </Link>
          ))}
        </div>
      </section>

      <GameMethodology game={game.slug} />

      <SiteQuickLinks includePopularBrands includeInfoPages />
    </div>
  );
}
