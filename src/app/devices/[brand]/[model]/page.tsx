import { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DEVICES_DATA, getDeviceBySlug, resolveDeviceForBrandRoute } from '@/data/devices';
import { buildDevicePageInsights } from '@/lib/devicePageInsights';
import { formatBenchmarkSource, getSiteUrl } from '@/lib/siteConfig';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { isDeviceGameIndexable } from '@/lib/brandInsights';
import { GraphicsTier } from '@/types/device';
import { AdBanner } from '@/components/AdBanner';
import { GameLinks } from '@/components/GameLinks';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { GAMES, gameDeviceUrl } from '@/lib/games';
import { Check, X as CloseIcon, ChevronRight, AlertTriangle, ArrowUpRight } from 'lucide-react';

interface DeviceDetailProps {
  params: Promise<{ brand: string; model: string }>;
}

export async function generateStaticParams() {
  return DEVICES_DATA.slice(0, 100).map((device) => ({
    brand: device.brandSlug,
    model: device.slug
  }));
}

export async function generateMetadata({ params }: DeviceDetailProps): Promise<Metadata> {
  const { brand, model } = await params;
  const resolved = resolveDeviceForBrandRoute(brand, model);
  if (!resolved) notFound();
  const device = resolved.device;

  const canonicalPath = `/devices/${device.brandSlug}/${device.slug}`;
  const displayName = formatDeviceName(device.brand, device.model);
  const fpsHeadline = device.maxSupportedFps === 0 ? 'Compatibility' : `${device.maxSupportedFps} FPS`;

  // Budget <= 47 chars before ` | Aimrox` (9 chars) -> stays <= 60 chars in SERPs
  const candidateLong = `${displayName} PUBG ${fpsHeadline} Review`;
  const title = candidateLong.length <= 47 ? candidateLong : `${displayName} PUBG ${fpsHeadline}`;
  const description = `PUBG Mobile FPS on ${displayName} (${device.chipset}, ${device.displayRefreshRate}Hz): ${device.maxSupportedFps === 0 ? 'hardware compatibility notes' : `${device.maxSupportedFps} FPS limits`}, thermal curves, battery draw & best settings.`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath
    },
    openGraph: {
      title,
      description,
      url: canonicalPath
    },
    twitter: {
      title,
      description
    }
  };
}

export default async function DeviceDetailPage({ params }: DeviceDetailProps) {
  const { brand, model } = await params;
  const resolved = resolveDeviceForBrandRoute(brand, model);

  if (!resolved) {
    notFound();
  }

  return <CachedDeviceDetailBody brandSlug={resolved.device.brandSlug} modelSlug={resolved.device.slug} />;
}

async function CachedDeviceDetailBody({
  brandSlug,
  modelSlug
}: {
  brandSlug: string;
  modelSlug: string;
}) {
  'use cache';
  cacheLife('days');

  const device = getDeviceBySlug(modelSlug, brandSlug);
  if (!device) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const tiers: GraphicsTier[] = ['Smooth', 'Balanced', 'HD', 'HDR', 'Ultra HD'];
  const isUnsupported = device.isUnsupportedHardware || device.maxSupportedFps === 0;
  const insights = buildDevicePageInsights(device, DEVICES_DATA);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Devices', item: `${siteUrl}/devices` },
          { '@type': 'ListItem', position: 3, name: device.brand, item: `${siteUrl}/devices/${device.brandSlug}` },
          { '@type': 'ListItem', position: 4, name: insights.displayName, item: `${siteUrl}/devices/${device.brandSlug}/${device.slug}` }
        ]
      },
      {
        '@type': 'TechArticle',
        headline: `${insights.displayName} PUBG Mobile ${device.maxSupportedFps === 0 ? 'Compatibility' : `${device.maxSupportedFps} FPS`} & Thermal Analysis`,
        description: `${insights.displayName} PUBG Mobile gaming performance profile. ${device.maxSupportedFps === 0 ? 'Hardware unsupported.' : `Supports up to ${device.maxSupportedFps} FPS with ${device.chipset}.`}`,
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
          name: `${insights.displayName} (${insights.productCategory})`
        },
        mainEntityOfPage: `${siteUrl}/devices/${device.brandSlug}/${device.slug}`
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
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#525866]">
        <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/devices" className="hover:text-[#0b0c0e]">Devices</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href={`/devices/${device.brandSlug}`} className="hover:text-[#0b0c0e]">{device.brand}</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-[#0b0c0e] font-medium">{device.model}</span>
      </nav>

      {/* Hero Summary Card */}
      <GameLinks current="pubg-mobile" device={device} />
      <div className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-4 sm:p-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 sm:gap-8">
          <div className="space-y-3 max-w-[60ch]">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] font-semibold">
              <span className="px-2.5 py-1 rounded bg-[#eef0f3] text-[#0b0c0e]">{device.brand}</span>
              <span
                className={`px-2.5 py-1 rounded tabular-nums ${isUnsupported
                  ? 'bg-[#fee2e2] text-[#b91c1c]'
                  : device.maxSupportedFps >= 120
                    ? 'bg-[#e0e7ff] text-[#1f2de6]'
                    : 'bg-[#dcfce7] text-[#166534]'
                  }`}
              >
                {isUnsupported ? 'Unsupported Hardware' : `${device.maxSupportedFps} FPS Max`}
              </span>
              {device.pubgOfficialPartner && (
                <span className="px-2.5 py-1 rounded bg-[#fef3c7] text-[#b45309]">
                  Official Tournament Partner
                </span>
              )}
              <span className="px-2.5 py-1 rounded bg-[#f6f7f9] text-[#3d4350]">
                {insights.dataBasisLabel}
              </span>
            </div>

            <h1 className="text-[28px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
              {insights.displayName} PUBG Mobile FPS Review
            </h1>

            <p className="text-sm sm:text-base text-[#3d4350] font-medium">
              {device.chipset} &middot; {device.gpu}
            </p>

            <p className="text-base text-[#0b0c0e] leading-relaxed pt-1">
              {device.verdict}
            </p>

            <p className="text-xs sm:text-[13px] text-[#525866] leading-relaxed">
              <strong className="font-semibold text-[#0b0c0e]">Data basis:</strong> {insights.provenanceNote}
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-wrap sm:flex-row lg:flex-col items-center justify-between gap-4 p-4 sm:p-6 rounded-lg bg-[#f6f7f9] border border-[#e2e5ea] shrink-0">
            <div className="text-left sm:text-center">
              <div className="text-[13px] font-medium text-[#525866]">Gaming Rating</div>
              <div className="text-3xl font-semibold text-[#0b0c0e] tabular-nums mt-0.5">
                {device.overallGamingRating} <span className="text-base text-[#525866] font-normal">/ 10</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                href={`/compare?phone1=${device.id}`}
                rel="nofollow"
                className="px-4 py-2.5 rounded-md bg-[#ffffff] border border-[#d6dbe3] hover:border-[#0b0c0e] text-[14px] font-medium text-[#0b0c0e]"
              >
                Compare
              </Link>
              <Link
                href="/fps-checker"
                className="px-4 py-2.5 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-[14px] font-medium text-white"
              >
                Live Test
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Unsupported Notice */}
      {isUnsupported && (
        <div className="p-6 rounded-lg bg-[#fee2e2] text-[#991b1b] flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Hardware Unsupported for PUBG Mobile</h2>
            <p className="text-[15px] leading-relaxed">
              {insights.displayName} does not meet the minimum 64-bit ARMv8 architecture and 3GB+ RAM baseline required to launch and play PUBG Mobile reliably.
            </p>
          </div>
        </div>
      )}

      <AdBanner format="leaderboard" slot={`pubgframes_device_${device.brandSlug}`} />

      {/* 5 Graphics Modes Breakdown */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#0b0c0e]">
            PUBG Graphics settings breakdown
          </h2>
          <span className="text-[14px] text-[#525866]">Tested per preset</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {tiers.map((mode) => {
            const perf = device.graphicsModes[mode];
            const isSupported = perf && perf.supported;

            return (
              <div
                key={mode}
                className={`p-5 rounded-lg border flex flex-col justify-between space-y-4 ${isSupported
                  ? 'bg-[#ffffff] border-[#e2e5ea]'
                  : 'bg-[#f6f7f9] border-[#e2e5ea] opacity-75'
                  }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-semibold text-[#0b0c0e]">{mode}</span>
                    <span
                      className={`text-[13px] font-medium px-2 py-0.5 rounded ${isSupported ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'
                        }`}
                    >
                      {isSupported ? perf.confidenceLevel : 'Locked'}
                    </span>
                  </div>

                  <div>
                    <div className="text-2xl font-semibold tabular-nums text-[#0b0c0e]">
                      {isSupported ? `${perf.estimatedFps} FPS` : '0 FPS'}
                    </div>
                    {isSupported && (
                      <div className="text-[13px] text-[#525866] tabular-nums mt-0.5">
                        Range: {perf.fpsMin}–{perf.fpsMax} FPS
                      </div>
                    )}
                  </div>

                  {isSupported ? (
                    <div className="space-y-1.5 pt-3 text-[14px] tabular-nums">
                      <div className="flex justify-between">
                        <span className="text-[#525866]">Stability</span>
                        <strong className="text-[#15803d] font-medium">{perf.stabilityScore}%</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#525866]">Thermal</span>
                        <span
                          className={`font-medium ${perf.thermalRisk === 'Low'
                            ? 'text-[#15803d]'
                            : perf.thermalRisk === 'Moderate'
                              ? 'text-[#b45309]'
                              : 'text-[#b91c1c]'
                            }`}
                        >
                          {perf.thermalRisk}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#525866]">Battery</span>
                        <span className="text-[#0b0c0e] font-medium">~{perf.batteryDrainPerHour}%/hr</span>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3 text-[13px] text-[#b91c1c]">
                      Locked by PUBG Mobile client for this chipset.
                    </div>
                  )}
                </div>

                {isSupported && perf.notes && (
                  <p className="pt-3 text-[13px] text-[#525866] leading-relaxed">
                    {perf.notes}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Hardware Specs & Pros/Cons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">Hardware specifications</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[15px]">
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Processor (SoC)</span>
              <p className="text-[#0b0c0e] font-semibold">{device.chipset}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Graphics (GPU)</span>
              <p className="text-[#0b0c0e] font-semibold">{device.gpu}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Display & refresh rate</span>
              <p className="text-[#0b0c0e] font-semibold tabular-nums">{device.displayRefreshRate} Hz &middot; {device.screenSize}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">RAM options</span>
              <p className="text-[#0b0c0e] font-semibold">{device.ramOptions.join(', ')}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Cooling system</span>
              <p className="text-[#0b0c0e] font-semibold">{device.coolingSystem}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Gyroscope sensor</span>
              <p className="text-[#0b0c0e] font-semibold">{device.gyroscope}</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">Battery capacity</span>
              <p className="text-[#0b0c0e] font-semibold tabular-nums">{device.batteryCapacity} mAh</p>
            </div>
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <span className="text-[13px] text-[#525866]">AnTuTu benchmark</span>
              <p className="text-[#0b0c0e] font-semibold tabular-nums">{device.antutuScore?.toLocaleString() || 'N/A'}</p>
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
            Tested on {device.benchmarkDate} ({formatBenchmarkSource(device.benchmarkSource)}). Frame rates vary with software updates and ambient temperature.
          </div>
        </div>
      </div>

      {/* Recommended Settings & Detailed Performance Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-5 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
              Recommended PUBG Settings for {insights.displayName}
            </h2>
            <p className="text-[14px] text-[#525866]">
              Competitive configuration tuned for stable frame pacing and lower heat.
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
        </section>

        <section className="lg:col-span-7 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
            {insights.displayName} Gaming Performance & Thermal Analysis
          </h2>
          <div className="space-y-4 text-[15px] sm:text-[16px] text-[#272b33] leading-relaxed">
            {insights.analysisParagraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded bg-[#f6f7f9] space-y-1">
              <div className="text-[12px] font-semibold uppercase tracking-wide text-[#525866]">
                Thermal &amp; Heating Profile ({insights.bottleneckLabel})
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
              Device-Specific PUBG Gaming Limitations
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
                Side-by-Side Comparison Snapshot
              </h3>
              <ul className="space-y-1.5 text-[13px] text-[#3d4350]">
                {insights.peerComparisons.map((peer) => (
                  <li key={peer.href}>
                    <Link href={peer.href} className="font-semibold text-[#1f2de6] hover:underline">
                      {peer.name}
                    </Link>{' '}
                    <span className="text-[#525866]">({peer.relationship}):</span> {peer.deltaText}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-4 border-t border-[#e2e5ea] space-y-3">
            <h3 className="text-base font-semibold text-[#0b0c0e]">Helpful Optimization Guides</h3>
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
        </section>
      </div>

      {/* Frequently Asked Questions */}
      <section className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5">
        <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
          {insights.displayName} PUBG Mobile FAQ
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.faqs.map((faq) => (
            <div key={faq.question} className="p-5 rounded bg-[#f6f7f9] space-y-2">
              <h3 className="text-[15px] font-semibold text-[#0b0c0e] leading-snug">
                {faq.question}
              </h3>
              <p className="text-[14px] text-[#3d4350] leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Devices Internal Linking */}
      {(insights.sameBrandPeers.length > 0 || insights.sameTierPeers.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {insights.sameBrandPeers.length > 0 && (
            <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#0b0c0e]">
                  More {device.brand} Devices
                </h2>
                <Link href={`/devices/${device.brandSlug}`} className="text-[14px] font-medium text-[#1f2de6] hover:underline">
                  View all
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {insights.sameBrandPeers.map((peer) => {
                  const peerName = formatDeviceName(peer.brand, peer.model);
                  return (
                    <Link
                      key={peer.id}
                      href={`/devices/${peer.brandSlug}/${peer.slug}`}
                      className="p-3.5 rounded bg-[#f6f7f9] hover:bg-[#eef0f3] transition-colors space-y-1"
                    >
                      <div className="text-[14px] font-semibold text-[#0b0c0e] truncate">{peerName}</div>
                      <div className="text-[13px] text-[#525866] tabular-nums">
                        {peer.maxSupportedFps === 0 ? 'Unsupported' : `${peer.maxSupportedFps} FPS Max`} &middot; {peer.overallGamingRating}/10
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {insights.sameTierPeers.length > 0 && (
            <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#0b0c0e]">
                  Similar {device.maxSupportedFps === 0 ? 'Entry' : `${device.maxSupportedFps} FPS`} Alternatives
                </h2>
                <Link href="/devices" className="text-[14px] font-medium text-[#1f2de6] hover:underline">
                  All devices
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {insights.sameTierPeers.map((peer) => {
                  const peerName = formatDeviceName(peer.brand, peer.model);
                  return (
                    <Link
                      key={peer.id}
                      href={`/devices/${peer.brandSlug}/${peer.slug}`}
                      className="p-3.5 rounded bg-[#f6f7f9] hover:bg-[#eef0f3] transition-colors space-y-1"
                    >
                      <div className="text-[14px] font-semibold text-[#0b0c0e] truncate">{peerName}</div>
                      <div className="text-[13px] text-[#525866] truncate">
                        {peer.chipset}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Cross-Game Device Links */}
      <section className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-semibold text-[#0b0c0e]">
            Check {insights.displayName} in All {GAMES.length} Games
          </h2>
          <Link href="/games" className="text-[14px] font-medium text-[#1f2de6] hover:underline">
            All {GAMES.length} game catalogs
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {GAMES.filter((g) => g.slug !== 'pubg-mobile').map((game) => (
            <Link
              key={game.slug}
              prefetch={false}
              rel={!isDeviceGameIndexable(device, game.slug) ? 'nofollow' : undefined}
              href={gameDeviceUrl(game.slug, device)}
              className="px-3.5 py-2 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-[14px] font-medium text-[#0b0c0e] transition-colors"
            >
              {insights.displayName} in {game.name} →
            </Link>
          ))}
        </div>
      </section>

      <SiteQuickLinks compact gameSlug="pubg-mobile" />
    </div>
  );
}
