import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, getGame } from '@/lib/games';
import { DEVICES_DATA, getBrandDirectory } from '@/data/devices';
import { INDEXABLE_BRAND_MIN_DEVICES } from '@/lib/brandInsights';
import { getSiteUrl } from '@/lib/siteConfig';
import { GameLinks } from '@/components/GameLinks';
import { GameFpsChecker } from '@/components/GameFpsChecker';
import { DevicesCatalogClient } from '@/components/DevicesCatalogClient';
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
  const canonicalPath = game.slug === 'pubg-mobile' ? '/devices' : `/${game.slug}/devices`;
  const title = `${game.name} Devices & FPS Directory`;
  const description = `Search and filter all ${DEVICES_DATA.length.toLocaleString()} phones and tablets for ${game.name} ${game.slug === 'pubg-mobile' ? 'Verified FPS profiles' : 'Hardware-Based FPS'} by brand, FPS tier, cooling, and specs.`;
  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: { title, description, url: canonicalPath },
    twitter: { title, description }
  };
}

export default async function DevicesPage({ params }: Props) {
  const game = getGame((await params).game);
  if (!game) notFound();
  const siteUrl = getSiteUrl();
  const brands = getBrandDirectory();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: game.name, item: `${siteUrl}/${game.slug}` },
      { '@type': 'ListItem', position: 3, name: 'Devices', item: `${siteUrl}/${game.slug}/devices` }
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
        <Link href={`/${game.slug}`} className="hover:text-[#0b0c0e]">{game.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0b0c0e] font-medium">Devices</span>
      </nav>

      <GameLinks current={game.slug} />

      <div className="space-y-2">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#0b0c0e]">
          {game.name} device directory
        </h1>
        <p className="text-[#525866] max-w-[62ch]">
          Search, filter by FPS tier or gaming hardware, or choose any of {brands.length} manufacturers across {DEVICES_DATA.length.toLocaleString()} smartphones and tablets.
        </p>
      </div>

      <GameFpsChecker key={game.slug} gameSlug={game.slug} />

      <DevicesCatalogClient initialGame={game.slug} />

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-[#0b0c0e]">All brands</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {brands.map((brand) => (
            <Link
              prefetch={false}
              rel={brand.count < INDEXABLE_BRAND_MIN_DEVICES ? 'nofollow' : undefined}
              className="rounded-lg border border-[#e2e5ea] bg-white p-4 hover:border-[#1f2de6] transition-colors"
              key={brand.brandSlug}
              href={`/${game.slug}/devices/${brand.brandSlug}`}
            >
              <span className="block font-semibold text-[#0b0c0e]">{brand.brand}</span>
              <span className="text-sm text-[#525866] tabular-nums">{brand.count} devices →</span>
            </Link>
          ))}
        </div>
      </section>

      <GameMethodology game={game.slug} />

      <SiteQuickLinks excludePath={`/${game.slug}/devices`} includePopularBrands includeInfoPages />
    </div>
  );
}
