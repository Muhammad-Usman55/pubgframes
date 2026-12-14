import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, getGame, gameDeviceUrl } from '@/lib/games';
import { formatGameConfidenceLabel, getGamePerformance } from '@/lib/gamePerformance';
import { getBrandDirectory, getDevicesByBrand } from '@/data/devices';
import { buildBrandGamingSummary, INDEXABLE_BRAND_MIN_DEVICES, isDeviceGameIndexable } from '@/lib/brandInsights';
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
  const canonicalPath = game.slug === 'pubg-mobile' ? `/devices/${brand.brandSlug}` : `/${game.slug}/devices/${brand.brandSlug}`;
  const title = `${brand.brand} ${game.name} FPS – All Devices`;
  const description = `Browse ${brand.count} ${brand.brand} devices and their ${game.name} ${game.slug === 'pubg-mobile' ? 'Verified FPS profiles' : 'Hardware-Based FPS profiles'}.`;
  return {
    title,
    description,
    ...(brand.count < INDEXABLE_BRAND_MIN_DEVICES
      ? { robots: { index: false, follow: true } }
      : {}),
    alternates: { canonical: canonicalPath },
    openGraph: { title, description, url: canonicalPath },
    twitter: { title, description }
  };
}

export default async function BrandPage({ params }: Props) {
  const p = await params;
  const { game, brand } = resolve(p.game, p.brand);
  return <CachedGameBrandBody gameSlug={game.slug} brandSlug={brand.brandSlug} />;
}

async function CachedGameBrandBody({
  gameSlug,
  brandSlug
}: {
  gameSlug: string;
  brandSlug: string;
}) {
  'use cache';
  cacheLife('days');

  const { game, brand, brandDirectory } = resolve(gameSlug, brandSlug);
  const devices = getDevicesByBrand(brand.brandSlug);
  const brandSummary = buildBrandGamingSummary(brand.brand, devices, game.slug);
  const siteUrl = getSiteUrl();

  const indexableBrands = brandDirectory.filter((entry) => entry.count >= INDEXABLE_BRAND_MIN_DEVICES);
  const currentIdx = indexableBrands.findIndex((entry) => entry.brandSlug === brand.brandSlug);
  const otherBrands =
    indexableBrands.length <= 1
      ? []
      : Array.from({ length: Math.min(8, indexableBrands.length - 1) }, (_, offset) => {
          const idx = ((currentIdx >= 0 ? currentIdx : 0) + offset + 1) % indexableBrands.length;
          return indexableBrands[idx];
        }).filter((entry) => entry.brandSlug !== brand.brandSlug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: game.name, item: `${siteUrl}/${game.slug}` },
          { '@type': 'ListItem', position: 3, name: 'Devices', item: `${siteUrl}/${game.slug}/devices` },
          { '@type': 'ListItem', position: 4, name: brand.brand, item: `${siteUrl}/${game.slug}/devices/${brand.brandSlug}` }
        ]
      },
      {
        '@type': 'CollectionPage',
        name: `${brand.brand} ${game.name} FPS – All Devices`,
        url: `${siteUrl}/${game.slug}/devices/${brand.brandSlug}`,
        description: `Browse ${devices.length} ${brand.brand} devices tested or hardware-modeled for ${game.name} FPS, thermals, and gyroscope support.`
      }
    ]
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#525866]">
        <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/${game.slug}`} className="hover:text-[#0b0c0e]">{game.name}</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/${game.slug}/devices`} className="hover:text-[#0b0c0e]">Devices</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-[#0b0c0e] font-medium">{brand.brand}</span>
      </nav>

      <GameLinks current={game.slug} brandSlug={brand.brandSlug} />

      <div className="p-6 sm:p-10 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14px] font-medium text-[#1f2de6] tabular-nums">
              {devices.length} catalog devices &middot; Peak {brandSummary.topFps > 0 ? `${brandSummary.topFps} FPS` : 'Baseline'}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link className="text-[14px] font-medium text-[#0b0c0e] hover:text-[#1f2de6] hover:underline" href={`/devices/${brand.brandSlug}`}>
                Main {brand.brand} PUBG hub →
              </Link>
              <Link className="text-[14px] font-medium text-[#1f2de6] hover:underline" href={`/${game.slug}/devices`}>
                ← All {brandDirectory.length} brands
              </Link>
            </div>
          </div>
          <h1 className="text-[32px] sm:text-[44px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
            {brand.brand} {game.name} FPS
          </h1>
          <p className="text-[16px] text-[#3d4350] max-w-[66ch] leading-relaxed">
            {brandSummary.editorialSummary}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#e2e5ea]">
          <div className="p-3 rounded bg-[#f6f7f9]">
            <div className="text-[12px] text-[#525866]">High-FPS Models (90+)</div>
            <div className="text-[16px] font-semibold text-[#0b0c0e] tabular-nums">{brandSummary.highFpsCount} / {brandSummary.totalModels}</div>
          </div>
          <div className="p-3 rounded bg-[#f6f7f9]">
            <div className="text-[12px] text-[#525866]">Hardware Gyroscope</div>
            <div className="text-[16px] font-semibold text-[#0b0c0e] tabular-nums">{brandSummary.hardwareGyroCount} models</div>
          </div>
          <div className="p-3 rounded bg-[#f6f7f9]">
            <div className="text-[12px] text-[#525866]">Vapor / Fan Cooling</div>
            <div className="text-[16px] font-semibold text-[#0b0c0e] tabular-nums">{brandSummary.coolingSystemsCount} models</div>
          </div>
          <div className="p-3 rounded bg-[#f6f7f9]">
            <div className="text-[12px] text-[#525866]">Max Panel Refresh</div>
            <div className="text-[16px] font-semibold text-[#0b0c0e] tabular-nums">{brandSummary.maxRefreshHz}Hz</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {devices.map((device) => {
          const result = getGamePerformance(device, game.slug, game.presets[0], game.modes[0]);
          const deviceUrl = gameDeviceUrl(game.slug, device);
          const deviceRel = !isDeviceGameIndexable(device, game.slug) ? 'nofollow' : undefined;

          return (
            <div
              key={device.slug}
              className="device-card-perf p-5 rounded-lg bg-[#ffffff] border border-[#e2e5ea] hover:border-[#c5cbd4] transition-colors duration-150 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#525866]">{device.brand}</span>
                  <span className="px-2.5 py-0.5 rounded text-[13px] font-semibold tabular-nums bg-[#e0e7ff] text-[#1f2de6]">
                    {result.fps === null ? 'Data N/A' : `${result.fps} FPS`} · {formatGameConfidenceLabel(result.confidence)}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[#0b0c0e] leading-snug">
                    <Link prefetch={false} href={deviceUrl} rel={deviceRel} className="hover:text-[#1f2de6]">
                      {formatDeviceName(device.brand, device.model)}
                    </Link>
                  </h2>
                  <p className="text-[14px] text-[#525866] mt-0.5 truncate">{device.chipset}</p>
                </div>

                <div className="text-[14px] text-[#525866] space-y-1 pt-2 tabular-nums">
                  {result.fps !== null && result.fps > 0 ? (
                    <div>
                      {game.presets[0]} preset:{' '}
                      <strong className="text-[#0b0c0e] font-medium">{result.fps} FPS</strong>
                      {result.stability !== null ? ` (${result.stability}% stability · ${result.thermalRisk})` : ''}
                    </div>
                  ) : (
                    <div className="text-[#b91c1c] font-medium">
                      {result.confidence === 'Unsupported' ? 'Hardware unsupported' : 'Benchmark data pending'}
                    </div>
                  )}
                  <div>Display: {device.displayRefreshRate} Hz &middot; {device.ramOptions.join(' / ')}</div>
                  <div className="truncate">Cooling: {device.coolingSystem}</div>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between text-[14px]">
                <Link
                  href={`/compare?game=${game.slug}&phone1=${device.id}`}
                  rel="nofollow"
                  className="text-[#525866] hover:text-[#0b0c0e] font-medium"
                >
                  Compare
                </Link>
                <Link prefetch={false} href={deviceUrl} rel={deviceRel} className="text-[#1f2de6] font-medium hover:underline">
                  View {game.shortName} page →
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <GameMethodology game={game.slug} />

      {otherBrands.length > 0 && (
        <section className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#0b0c0e]">Explore Other {game.shortName} Brands</h2>
            <Link href={`/${game.slug}/devices`} className="text-[14px] font-medium text-[#1f2de6] hover:underline">
              All {brandDirectory.length} brands
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {otherBrands.map((entry) => (
              <Link
                key={entry.brandSlug}
                prefetch={false}
                href={`/${game.slug}/devices/${entry.brandSlug}`}
                className="px-3 py-1.5 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-[14px] font-medium text-[#0b0c0e]"
              >
                {entry.brand} <span className="text-[#525866] tabular-nums">({entry.count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <SiteQuickLinks compact gameSlug={game.slug} />
    </div>
  );
}
