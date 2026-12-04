import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, getGame, gameDeviceUrl } from '@/lib/games';
import { DEVICES_DATA } from '@/data/devices';
import { buildGameDeviceInsights } from '@/lib/gamePageInsights';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { getSiteUrl } from '@/lib/siteConfig';
import { GameLinks } from '@/components/GameLinks';
import { GameFpsChecker } from '@/components/GameFpsChecker';
import { GameMethodology } from '@/components/GameMethodology';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { ChevronRight } from 'lucide-react';

type Params = { game: string; brand: string; model: string };
type Props = { params: Promise<Params> };

// All catalog routes resolve on demand; pre-render a representative subset to keep builds bounded.
export function generateStaticParams() {
  return GAMES.flatMap((game) =>
    DEVICES_DATA.slice(0, 10).map((device) => ({
      game: game.slug,
      brand: device.brandSlug,
      model: device.slug
    }))
  );
}

function resolve(p: Params) {
  const game = getGame(p.game);
  const device = DEVICES_DATA.find(
    (candidate) => candidate.brandSlug === p.brand && candidate.slug === p.model
  );
  if (!game || !device) notFound();
  return { game, device, name: formatDeviceName(device.brand, device.model) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, device, name } = resolve(await params);
  const title = `${name} ${game.name} FPS ${game.slug === 'pubg-mobile' ? 'Profile' : 'Estimate'}`;
  const description = `${name} with ${device.chipset}: explore ${game.name} FPS by graphics preset, hardware specs, and FAQ${game.slug !== 'pubg-mobile' ? '. Hardware estimates; actual performance and game compatibility may vary' : ''}.`;
  return {
    title,
    description,
    alternates: { canonical: gameDeviceUrl(game.slug, device) },
    openGraph: { title, description, url: gameDeviceUrl(game.slug, device) },
    twitter: { title, description }
  };
}

export default async function DevicePage({ params }: Props) {
  const { game, device, name } = resolve(await params);
  const siteUrl = getSiteUrl();
  const insights = buildGameDeviceInsights(device, game.slug, DEVICES_DATA);

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: game.name, path: `/${game.slug}` },
    { name: device.brand, path: `/${game.slug}/devices/${device.brandSlug}` },
    { name, path: gameDeviceUrl(game.slug, device) }
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: `${siteUrl}${item.path}`
        }))
      },
      {
        '@type': 'Product',
        name: `${name} (${game.name})`,
        description: `${name} ${game.name} hardware specifications and FPS expectations powered by ${device.chipset}.`,
        brand: { '@type': 'Brand', name: device.brand }
      },
      {
        '@type': 'FAQPage',
        mainEntity: insights.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      }
    ]
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[#525866]">
        {breadcrumbs.map((item, idx) => (
          <span key={item.path} className="inline-flex items-center gap-2">
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5" />}
            {idx === breadcrumbs.length - 1 ? (
              <span className="text-[#0b0c0e] font-medium">{item.name}</span>
            ) : (
              <Link className="hover:underline hover:text-[#0b0c0e]" href={item.path}>
                {item.name}
              </Link>
            )}
          </span>
        ))}
      </nav>

      <GameLinks current={game.slug} device={device} />

      <header className="space-y-3">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#0b0c0e]">
          {name} {game.name} FPS
        </h1>
        <p className="text-[#525866]">
          {device.chipset} &middot; {device.gpu} &middot; {device.displayRefreshRate} Hz display &middot; {device.ramOptions.join(' / ')} RAM
        </p>
        <p className="font-semibold text-[#1f2de6]">
          {game.slug === 'pubg-mobile'
            ? 'Existing PUBG device profile'
            : 'Estimated performance — not a measured benchmark'}
        </p>
      </header>

      <GameFpsChecker key={`${game.slug}/${device.id}`} gameSlug={game.slug} initialDevice={device} />

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">Hardware Specifications</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14px]">
            <div className="p-3.5 rounded bg-[#f6f7f9] space-y-0.5">
              <span className="text-[12px] text-[#525866]">Processor (SoC)</span>
              <p className="font-semibold text-[#0b0c0e]">{device.chipset}</p>
            </div>
            <div className="p-3.5 rounded bg-[#f6f7f9] space-y-0.5">
              <span className="text-[12px] text-[#525866]">Graphics (GPU)</span>
              <p className="font-semibold text-[#0b0c0e]">{device.gpu}</p>
            </div>
            <div className="p-3.5 rounded bg-[#f6f7f9] space-y-0.5">
              <span className="text-[12px] text-[#525866]">Display</span>
              <p className="font-semibold text-[#0b0c0e] tabular-nums">{device.displayRefreshRate} Hz &middot; {device.screenSize}</p>
            </div>
            <div className="p-3.5 rounded bg-[#f6f7f9] space-y-0.5">
              <span className="text-[12px] text-[#525866]">RAM &amp; Battery</span>
              <p className="font-semibold text-[#0b0c0e] tabular-nums">{device.ramOptions.join(', ')} &middot; {device.batteryCapacity} mAh</p>
            </div>
            <div className="p-3.5 rounded bg-[#f6f7f9] space-y-0.5">
              <span className="text-[12px] text-[#525866]">Cooling System</span>
              <p className="font-semibold text-[#0b0c0e]">{device.coolingSystem}</p>
            </div>
            <div className="p-3.5 rounded bg-[#f6f7f9] space-y-0.5">
              <span className="text-[12px] text-[#525866]">Gyroscope &amp; AnTuTu</span>
              <p className="font-semibold text-[#0b0c0e] tabular-nums">
                {device.gyroscope}{device.antutuScore ? ` · ${device.antutuScore.toLocaleString()}` : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
            {name} {game.shortName} Performance Analysis
          </h2>
          <div className="space-y-3.5 text-[15px] text-[#272b33] leading-relaxed">
            {insights.analysisParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
          {game.slug === 'pubg-mobile' && (
            <Link
              className="inline-block text-[14px] font-medium text-[#1f2de6] hover:underline pt-1"
              href={`/devices/${device.brandSlug}/${device.slug}`}
            >
              Open full PUBG benchmark review, thermal draw &amp; pros/cons →
            </Link>
          )}
        </div>
      </section>

      <GameMethodology game={game.slug} />

      <section className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
        <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
          {name} {game.shortName} FAQ
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.faqs.map((faq) => (
            <div key={faq.question} className="p-4 rounded bg-[#f6f7f9] space-y-1.5">
              <h3 className="text-[15px] font-semibold text-[#0b0c0e]">{faq.question}</h3>
              <p className="text-[14px] text-[#3d4350] leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {(insights.sameBrandPeers.length > 0 || insights.similarTierPeers.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {insights.sameBrandPeers.length > 0 && (
            <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#0b0c0e]">More {device.brand} {game.shortName} Pages</h2>
                <Link className="text-[14px] font-medium text-[#1f2de6] hover:underline" href={`/${game.slug}/devices/${device.brandSlug}`}>
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {insights.sameBrandPeers.map((peer) => (
                  <Link
                    key={peer.id}
                    href={gameDeviceUrl(game.slug, peer)}
                    className="p-3.5 rounded bg-[#f6f7f9] hover:bg-[#eef0f3] transition-colors space-y-1"
                  >
                    <div className="text-[14px] font-semibold text-[#0b0c0e] truncate">
                      {formatDeviceName(peer.brand, peer.model)}
                    </div>
                    <div className="text-[13px] text-[#525866] truncate">{peer.chipset}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {insights.similarTierPeers.length > 0 && (
            <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#0b0c0e]">Similar {game.shortName} Devices</h2>
                <Link className="text-[14px] font-medium text-[#1f2de6] hover:underline" href={`/${game.slug}/devices`}>
                  All devices
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {insights.similarTierPeers.map((peer) => (
                  <Link
                    key={peer.id}
                    href={gameDeviceUrl(game.slug, peer)}
                    className="p-3.5 rounded bg-[#f6f7f9] hover:bg-[#eef0f3] transition-colors space-y-1"
                  >
                    <div className="text-[14px] font-semibold text-[#0b0c0e] truncate">
                      {formatDeviceName(peer.brand, peer.model)}
                    </div>
                    <div className="text-[13px] text-[#525866] truncate">{peer.chipset}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      <SiteQuickLinks includePopularBrands />
    </div>
  );
}
