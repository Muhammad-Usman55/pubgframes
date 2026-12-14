import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, getGame, gameDeviceUrl } from '@/lib/games';
import { DEVICES_DATA, getDeviceBySlug } from '@/data/devices';
import { buildGameDeviceInsights } from '@/lib/gamePageInsights';
import { getGamePerformance } from '@/lib/gamePerformance';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { isDeviceGameIndexable } from '@/lib/brandInsights';
import { formatBenchmarkSource, getSiteUrl } from '@/lib/siteConfig';
import { AdBanner } from '@/components/AdBanner';
import { GameLinks } from '@/components/GameLinks';
import { GamePerformanceResults } from '@/components/GamePerformanceResults';
import { GameMethodology } from '@/components/GameMethodology';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { Check, X as CloseIcon, ChevronRight, ArrowUpRight } from 'lucide-react';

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
  const device = getDeviceBySlug(p.model, p.brand);
  if (!game || !device || device.brandSlug !== p.brand || device.slug !== p.model) notFound();
  return { game, device, name: formatDeviceName(device.brand, device.model) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, device, name } = resolve(await params);
  const canonicalPath = gameDeviceUrl(game.slug, device);
  const primaryPerf = getGamePerformance(device, game.slug, game.presets[0], game.modes[0]);
  const hasEstimate = game.slug === 'pubg-mobile' || primaryPerf.fps !== null;
  const fpsLabel =
    primaryPerf.fps && primaryPerf.fps > 0
      ? `${primaryPerf.fps} FPS`
      : primaryPerf.confidence === 'Unsupported'
        ? 'Compatibility'
        : 'Specs & FPS';

  // Keep under ~47 chars before ` | Aimrox` template suffix so rendered SERP titles fit cleanly <= 60 chars
  const fullNameTitle = `${name} ${game.name} ${fpsLabel}`;
  const shortTitle = `${name} ${game.shortName} ${fpsLabel}`;
  const title = fullNameTitle.length <= 47 ? fullNameTitle : shortTitle;
  const description = `${name} (${device.chipset}, ${device.displayRefreshRate}Hz): ${game.name} ${game.slug === 'pubg-mobile' ? 'Verified FPS profile' : 'Hardware-Based FPS estimate'}, thermal throttling, battery endurance, and settings.`;
  return {
    title,
    description,
    ...(hasEstimate
      ? {}
      : {
          robots: {
            index: false,
            follow: true
          }
        }),
    alternates: { canonical: canonicalPath },
    openGraph: { title, description, url: canonicalPath },
    twitter: { title, description }
  };
}

export default async function DevicePage({ params }: Props) {
  const { game, device } = resolve(await params);
  return (
    <CachedGameDeviceBody
      gameSlug={game.slug}
      brandSlug={device.brandSlug}
      modelSlug={device.slug}
    />
  );
}

async function CachedGameDeviceBody({
  gameSlug,
  brandSlug,
  modelSlug
}: {
  gameSlug: string;
  brandSlug: string;
  modelSlug: string;
}) {
  'use cache';
  cacheLife('days');

  const { game, device, name } = resolve({
    game: gameSlug,
    brand: brandSlug,
    model: modelSlug
  });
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
        '@type': 'TechArticle',
        headline: `${name} ${game.name} FPS, Thermal Endurance & Recommended Settings`,
        description: `${name} ${game.name} hardware specifications, battery endurance, and FPS analysis powered by ${device.chipset}.`,
        image: `${siteUrl}/opengraph-image`,
        datePublished: device.benchmarkDate,
        dateModified: device.benchmarkDate,
        author: { '@type': 'Organization', name: 'Aimrox' },
        publisher: {
          '@type': 'Organization',
          name: 'Aimrox',
          logo: { '@type': 'ImageObject', url: `${siteUrl}/icon.svg` }
        },
        about: {
          '@type': 'Thing',
          name: `${name} — ${game.name}`
        },
        mainEntityOfPage: `${siteUrl}${gameDeviceUrl(game.slug, device)}`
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
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#525866]">
        {breadcrumbs.map((item, idx) => (
          <span key={item.path} className="inline-flex items-center gap-2">
            {idx > 0 && <ChevronRight className="w-4 h-4" />}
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

      {/* Hero Summary Card */}
      <div className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-4 sm:p-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8">
          <div className="space-y-3 max-w-[62ch]">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] font-semibold">
              <span className="px-2.5 py-1 rounded bg-[#eef0f3] text-[#0b0c0e]">{device.brand}</span>
              <span className="px-2.5 py-1 rounded bg-[#e0e7ff] text-[#1f2de6] tabular-nums">
                {insights.headlineBadge}
              </span>
              <span className="px-2.5 py-1 rounded bg-[#f6f7f9] text-[#3d4350]">
                {game.name}
              </span>
              <span className="px-2.5 py-1 rounded bg-[#eef0f3] text-[#3d4350]">
                {insights.dataBasisLabel}
              </span>
            </div>

            <h1 className="text-[28px] sm:text-[46px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
              {name} {game.name} FPS
            </h1>

            <p className="text-sm sm:text-base text-[#3d4350] font-medium">
              {device.chipset} &middot; {device.gpu} &middot; {device.displayRefreshRate} Hz &middot; {device.ramOptions.join(' / ')}
            </p>

            <p className="text-base text-[#0b0c0e] leading-relaxed pt-1">
              {insights.summaryVerdict}
            </p>

            <p className="text-xs sm:text-[13px] text-[#525866] leading-relaxed">
              <strong className="font-semibold text-[#0b0c0e]">Data basis:</strong> {insights.provenanceNote}
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-wrap sm:flex-row lg:flex-col items-center justify-between gap-4 p-4 sm:p-6 rounded-lg bg-[#f6f7f9] border border-[#e2e5ea] shrink-0">
            <div className="text-left sm:text-center">
              <div className="text-[13px] font-medium text-[#525866]">Hardware Score</div>
              <div className="text-3xl font-semibold text-[#0b0c0e] tabular-nums mt-0.5">
                {device.overallGamingRating} <span className="text-base text-[#525866] font-normal">/ 10</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href={`/compare?game=${game.slug}&phone1=${device.id}`}
                rel="nofollow"
                className="px-4 py-2.5 rounded-md bg-[#ffffff] border border-[#d6dbe3] hover:border-[#0b0c0e] text-[14px] font-medium text-[#0b0c0e]"
              >
                Compare
              </Link>
              <Link
                href={`/${game.slug}/fps-checker`}
                className="px-4 py-2.5 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-[14px] font-medium text-white"
              >
                FPS Calculator
              </Link>
            </div>
          </div>
        </div>
      </div>

      <AdBanner format="leaderboard" slot={`pubgframes_${game.slug}_${device.brandSlug}`} />

      {/* Dedicated All Graphics Presets & Game Modes Breakdown */}
      <section className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea]">
        <GamePerformanceResults device={device} gameSlug={game.slug} />
      </section>

      {/* Hardware Specifications & Pros/Cons */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">Hardware specifications</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[15px]">
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Processor (SoC)</span>
              <p className="font-semibold text-[#0b0c0e]">{device.chipset}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Graphics (GPU)</span>
              <p className="font-semibold text-[#0b0c0e]">{device.gpu}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Display &amp; refresh rate</span>
              <p className="font-semibold text-[#0b0c0e] tabular-nums">{device.displayRefreshRate} Hz &middot; {device.screenSize}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">RAM options</span>
              <p className="font-semibold text-[#0b0c0e]">{device.ramOptions.join(', ')}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Cooling system</span>
              <p className="font-semibold text-[#0b0c0e]">{device.coolingSystem}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Gyroscope sensor</span>
              <p className="font-semibold text-[#0b0c0e]">{device.gyroscope}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Battery capacity</span>
              <p className="font-semibold text-[#0b0c0e] tabular-nums">{device.batteryCapacity.toLocaleString()} mAh</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">AnTuTu benchmark</span>
              <p className="font-semibold text-[#0b0c0e] tabular-nums">{device.antutuScore?.toLocaleString() || 'N/A'}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-3">
            <h3 className="text-base font-semibold text-[#15803d]">Strengths</h3>
            <ul className="space-y-2.5 text-[15px] text-[#0b0c0e]">
              {device.pros.map((pro, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#15803d] shrink-0 mt-1" />
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-3">
            <h3 className="text-base font-semibold text-[#b91c1c]">Drawbacks</h3>
            <ul className="space-y-2.5 text-[15px] text-[#0b0c0e]">
              {device.cons.map((con, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CloseIcon className="w-4 h-4 text-[#b91c1c] shrink-0 mt-1" />
                  <span>{con}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-lg bg-[#e2e5ea] text-[14px] text-[#525866] leading-relaxed">
            Cataloged on {device.benchmarkDate} ({formatBenchmarkSource(device.benchmarkSource)}). Frame rates vary with software updates and ambient temperature.
          </div>
        </div>
      </section>

      {/* Recommended Settings & Performance Analysis */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
              Recommended {game.shortName} Settings
            </h2>
            <p className="text-[14px] text-[#525866]">
              Suggested in-game setup for smooth aiming and cooler sessions.
            </p>
          </div>
          <div className="space-y-3">
            {insights.recommendedSettings.map((item) => (
              <div key={item.label} className="p-4 rounded bg-[#f6f7f9] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] text-[#525866]">{item.label}</span>
                  <span className="text-[14px] font-semibold text-[#0b0c0e] tabular-nums">{item.value}</span>
                </div>
                <p className="text-[13px] text-[#3d4350] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
            {name} {game.shortName} Performance &amp; Thermal Analysis
          </h2>
          <div className="space-y-3.5 text-[15px] sm:text-[16px] text-[#272b33] leading-relaxed">
            {insights.analysisParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <div className="text-[12px] font-semibold uppercase tracking-wide text-[#525866]">
                Thermal Endurance ({insights.bottleneckLabel})
              </div>
              <p className="text-[13px] text-[#272b33] leading-relaxed">{insights.thermalSummary}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <div className="text-[12px] font-semibold uppercase tracking-wide text-[#525866]">
                Battery Consumption Estimate
              </div>
              <p className="text-[13px] text-[#272b33] leading-relaxed">{insights.batterySummary}</p>
            </div>
          </div>

          <div className="p-4 rounded bg-[#fff7ed] border border-[#fed7aa] space-y-1.5">
            <h3 className="text-[13px] font-semibold text-[#9a3412]">
              Device-Specific {game.shortName} Limitations
            </h3>
            <ul className="list-disc list-inside space-y-1 text-[13px] text-[#7c2d12]">
              {insights.limitations.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {insights.peerComparisons.length > 0 && (
            <div className="p-4 rounded bg-[#f6f7f9] space-y-2">
              <h3 className="text-[14px] font-semibold text-[#0b0c0e]">
                Similar Device Comparison ({game.shortName})
              </h3>
              <ul className="space-y-1.5 text-[13px] text-[#3d4350]">
                {insights.peerComparisons.map((peer) => (
                  <li key={peer.slugUrl}>
                    <Link href={peer.slugUrl} className="font-semibold text-[#1f2de6] hover:underline">
                      {peer.name}
                    </Link>{' '}
                    <span className="text-[#525866]">({peer.relationship}):</span> {peer.deltaText}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="pt-4 border-t border-[#e2e5ea] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[#0b0c0e]">
                Helpful {game.shortName} Optimization Guides
              </h3>
              <Link
                className="text-[13px] font-medium text-[#1f2de6] hover:underline"
                href={`/devices/${device.brandSlug}/${device.slug}`}
              >
                Full PUBG benchmark review →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-2.5">
              {insights.recommendedGuides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="p-3.5 rounded bg-[#f6f7f9] hover:bg-[#eef0f3] transition-colors flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <span className="text-[12px] font-medium text-[#1f2de6]">
                      {guide.category} &middot; {guide.readTime}
                    </span>
                    <div className="text-[14px] font-semibold text-[#0b0c0e] leading-snug">
                      {guide.title}
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#525866] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <GameMethodology game={game.slug} />

      <section className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
        <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
          {name} {game.shortName} FAQ
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.faqs.map((faq) => (
            <div key={faq.question} className="p-5 rounded bg-[#f6f7f9] space-y-2">
              <h3 className="text-[15px] font-semibold text-[#0b0c0e] leading-snug">{faq.question}</h3>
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

      {/* Cross-Game Device Links */}
      <section className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-semibold text-[#0b0c0e]">
            {`Check ${name} in All ${GAMES.length} Games`}
          </h2>
          <Link href="/games" className="text-[14px] font-medium text-[#1f2de6] hover:underline">
            {`All ${GAMES.length} game catalogs`}
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {GAMES.filter((g) => g.slug !== game.slug).map((otherGame) => (
            <Link
              key={otherGame.slug}
              prefetch={false}
              rel={!isDeviceGameIndexable(device, otherGame.slug) ? 'nofollow' : undefined}
              href={gameDeviceUrl(otherGame.slug, device)}
              className="px-3.5 py-2 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-[14px] font-medium text-[#0b0c0e] transition-colors"
            >
              {name} in {otherGame.name} →
            </Link>
          ))}
        </div>
      </section>

      <SiteQuickLinks compact gameSlug={game.slug} />
    </div>
  );
}
