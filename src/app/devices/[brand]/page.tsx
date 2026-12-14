import { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DEVICES_DATA, getDevicesByBrand, getBrandDirectory } from '@/data/devices';
import { buildBrandGamingSummary, INDEXABLE_BRAND_MIN_DEVICES } from '@/lib/brandInsights';
import { getSiteUrl } from '@/lib/siteConfig';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { GameLinks } from '@/components/GameLinks';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { ChevronRight } from 'lucide-react';

interface BrandPageProps {
  params: Promise<{ brand: string }>;
}

export async function generateStaticParams() {
  const brands = Array.from(new Set(DEVICES_DATA.map((d) => d.brandSlug)));
  return brands.map((brand) => ({ brand }));
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
  const { brand } = await params;
  const brandDevices = getDevicesByBrand(brand);
  if (brandDevices.length === 0) {
    notFound();
  }
  const brandName = brandDevices[0].brand;
  const canonicalSlug = brandDevices[0].brandSlug;

  const title = `Best ${brandName} Phones for PUBG Mobile (60, 90 & 120 FPS)`;
  const description = `Complete list of ${brandName} smartphones tested for PUBG Mobile gaming performance. Check real-world FPS, thermal stability, and recommended graphics modes.`;

  return {
    title,
    description,
    ...(brandDevices.length < INDEXABLE_BRAND_MIN_DEVICES
      ? { robots: { index: false, follow: true } }
      : {}),
    alternates: {
      canonical: `/devices/${canonicalSlug}`
    },
    openGraph: {
      title,
      description,
      url: `/devices/${canonicalSlug}`
    },
    twitter: {
      title,
      description
    }
  };
}

export default async function BrandCatalogPage({ params }: BrandPageProps) {
  const { brand } = await params;
  const matched = getDevicesByBrand(brand);

  if (matched.length === 0) {
    notFound();
  }

  return <CachedBrandCatalogBody canonicalBrandSlug={matched[0].brandSlug} />;
}

async function CachedBrandCatalogBody({ canonicalBrandSlug }: { canonicalBrandSlug: string }) {
  'use cache';
  cacheLife('days');

  const devices = getDevicesByBrand(canonicalBrandSlug);
  if (devices.length === 0) {
    notFound();
  }
  const brandName = devices[0].brand;
  const brandSummary = buildBrandGamingSummary(brandName, devices, 'pubg-mobile');
  const brandDirectory = getBrandDirectory();
  const indexableBrandDirectory = brandDirectory.filter((entry) => entry.count >= INDEXABLE_BRAND_MIN_DEVICES);
  const currentIndex = indexableBrandDirectory.findIndex((entry) => entry.brandSlug === canonicalBrandSlug);
  const otherBrands =
    indexableBrandDirectory.length <= 1
      ? []
      : Array.from({ length: Math.min(8, indexableBrandDirectory.length - 1) }, (_, offset) => {
          const idx = ((currentIndex >= 0 ? currentIndex : 0) + offset + 1) % indexableBrandDirectory.length;
          return indexableBrandDirectory[idx];
        }).filter((entry) => entry.brandSlug !== canonicalBrandSlug);

  const siteUrl = getSiteUrl();
  const brandJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Devices', item: `${siteUrl}/devices` },
          { '@type': 'ListItem', position: 3, name: brandName, item: `${siteUrl}/devices/${canonicalBrandSlug}` }
        ]
      },
      {
        '@type': 'CollectionPage',
        name: `${brandName} Phones for PUBG Mobile`,
        url: `${siteUrl}/devices/${canonicalBrandSlug}`,
        description: `Complete catalog of ${devices.length} ${brandName} devices tested for PUBG Mobile frame rates and thermal performance.`
      }
    ]
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(brandJsonLd).replace(/</g, '\\u003c') }}
      />
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] text-[#525866]">
        <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/devices" className="hover:text-[#0b0c0e]">Devices</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-[#0b0c0e] font-medium">{brandName}</span>
      </nav>

      <GameLinks current="pubg-mobile" brandSlug={canonicalBrandSlug} />

      <div className="p-6 sm:p-10 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
        <div className="space-y-3">
          <p className="text-[14px] font-medium text-[#1f2de6] tabular-nums">
            {devices.length} verified devices &middot; Peak {brandSummary.topFps > 0 ? `${brandSummary.topFps} FPS` : 'Baseline'}
          </p>
          <h1 className="text-[32px] sm:text-[44px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
            {brandName} phones for PUBG Mobile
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
          const isUnsupported = device.maxSupportedFps === 0 || device.isUnsupportedHardware;
          return (
            <div
              key={device.id}
              className="device-card-perf p-5 rounded-lg bg-[#ffffff] border border-[#e2e5ea] hover:border-[#c5cbd4] transition-colors duration-150 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[#525866]">{device.brand}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-[13px] font-semibold tabular-nums ${
                      isUnsupported
                        ? 'bg-[#fee2e2] text-[#b91c1c]'
                        : device.maxSupportedFps >= 120
                        ? 'bg-[#e0e7ff] text-[#1f2de6]'
                        : device.maxSupportedFps >= 90
                        ? 'bg-[#dcfce7] text-[#15803d]'
                        : 'bg-[#eef0f3] text-[#0b0c0e]'
                    }`}
                  >
                    {isUnsupported ? 'Unsupported' : `${device.maxSupportedFps} FPS max`}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-[#0b0c0e] leading-snug">
                    <Link href={`/devices/${device.brandSlug}/${device.slug}`} className="hover:text-[#1f2de6]">
                      {formatDeviceName(device.brand, device.model)}
                    </Link>
                  </h2>
                  <p className="text-[14px] text-[#525866] mt-0.5 truncate">{device.chipset}</p>
                </div>

                <div className="text-[14px] text-[#525866] space-y-1 pt-2 tabular-nums">
                  {isUnsupported ? (
                    <div className="text-[#b91c1c] font-medium">Insufficient RAM or CPU architecture</div>
                  ) : (
                    <div>
                      Smooth preset:{' '}
                      <strong className="text-[#0b0c0e] font-medium">
                        {device.graphicsModes.Smooth.estimatedFps} FPS
                      </strong>{' '}
                      ({device.graphicsModes.Smooth.stabilityScore}% stability)
                    </div>
                  )}
                  <div>Display: {device.displayRefreshRate} Hz</div>
                  <div className="truncate">Cooling: {device.coolingSystem}</div>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-between text-[14px]">
                <Link
                  href={`/compare?phone1=${device.id}`}
                  rel="nofollow"
                  className="text-[#525866] hover:text-[#0b0c0e] font-medium"
                >
                  Compare
                </Link>
                <Link
                  href={`/devices/${device.brandSlug}/${device.slug}`}
                  className="text-[#1f2de6] font-medium hover:underline"
                >
                  Full specs
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {otherBrands.length > 0 && (
        <section className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#0b0c0e]">Explore Other Brands</h2>
            <Link href="/devices" className="text-[14px] font-medium text-[#1f2de6] hover:underline">
              All {brandDirectory.length} brands
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {otherBrands.map((entry) => (
              <Link
                key={entry.brandSlug}
                href={`/devices/${entry.brandSlug}`}
                className="px-3 py-1.5 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-[14px] font-medium text-[#0b0c0e] transition-colors"
              >
                {entry.brand} <span className="text-[#525866] tabular-nums">({entry.count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <SiteQuickLinks compact gameSlug="pubg-mobile" />
    </div>
  );
}
