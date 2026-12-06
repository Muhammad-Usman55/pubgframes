import { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GUIDES_DATA, getGuideBySlug } from '@/data/guides';
import { DEVICES_DATA } from '@/data/devices';
import { GAMES, getGame, gameDeviceUrl, type GameSlug } from '@/lib/games';
import { getDeviceGameMaxFps, formatGameConfidenceLabel } from '@/lib/gamePerformance';
import { formatDeviceName } from '@/utils/formatDeviceName';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { AdBanner } from '@/components/AdBanner';
import { getSiteUrl } from '@/lib/siteConfig';
import { Clock, Calendar, ChevronRight, Check, ArrowUpRight } from 'lucide-react';

interface GuideArticleProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return GUIDES_DATA.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: GuideArticleProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: 'Guide Not Found' };

  return {
    title: guide.title,
    description: guide.excerpt,
    alternates: {
      canonical: `/guides/${guide.slug}`
    },
    openGraph: {
      title: guide.title,
      description: guide.excerpt,
      url: `/guides/${guide.slug}`,
      type: 'article',
      publishedTime: guide.publishedDate
    },
    twitter: {
      title: guide.title,
      description: guide.excerpt
    }
  };
}

export default async function GuideDetailPage({ params }: GuideArticleProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    notFound();
  }

  return <CachedGuideArticleBody slug={guide.slug} />;
}

async function CachedGuideArticleBody({ slug }: { slug: string }) {
  'use cache';
  cacheLife('days');

  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const currentIdx = GUIDES_DATA.findIndex((g) => g.slug === guide.slug);
  const relatedGuides =
    GUIDES_DATA.length <= 1
      ? []
      : Array.from({ length: Math.min(3, GUIDES_DATA.length - 1) }, (_, offset) => {
          const idx = ((currentIdx >= 0 ? currentIdx : 0) + offset + 1) % GUIDES_DATA.length;
          return GUIDES_DATA[idx];
        });

  const primaryGameSlug: GameSlug = guide.games?.[0] ?? 'pubg-mobile';
  const primaryGame = getGame(primaryGameSlug) ?? GAMES[0];

  const isTabletGuide = guide.slug.includes('ipad') || guide.slug.includes('tablet');
  const isBudgetGuide = guide.slug.includes('budget-and-midrange');
  const isCoolingGuide = guide.slug.includes('cooling') || guide.slug.includes('never-drop');

  const referenceDevices = [...DEVICES_DATA]
    .filter((d) => {
      if (d.isUnsupportedHardware || d.maxSupportedFps === 0) return false;
      if (isTabletGuide) return /ipad|pad|tab/i.test(`${d.brand} ${d.model}`);
      if (isBudgetGuide) return d.maxSupportedFps >= 60 && d.maxSupportedFps <= 90;
      if (isCoolingGuide) return /fan|vapor|vc|liquid|ice|cryo|gamecool/i.test(d.coolingSystem) && d.maxSupportedFps >= 90;
      return d.maxSupportedFps >= 90;
    })
    .sort((a, b) => a.popularityRank - b.popularityRank)
    .slice(0, 5);

  const siteUrl = getSiteUrl();
  const faqItems = guide.faq ?? [];
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: `${siteUrl}/guides` },
          { '@type': 'ListItem', position: 3, name: guide.title, item: `${siteUrl}/guides/${guide.slug}` }
        ]
      },
      {
        '@type': 'Article',
        headline: guide.title,
        description: guide.excerpt,
        image: `${siteUrl}/opengraph-image`,
        datePublished: guide.publishedDate,
        dateModified: guide.updatedDate ?? guide.publishedDate,
        author: {
          '@type': 'Person',
          name: guide.author.name,
          jobTitle: guide.author.role
        },
        publisher: {
          '@type': 'Organization',
          name: 'PUBGFrames',
          logo: {
            '@type': 'ImageObject',
            url: `${siteUrl}/icon.svg`
          }
        },
        mainEntityOfPage: `${siteUrl}/guides/${guide.slug}`
      },
      ...(faqItems.length > 0
        ? [
            {
              '@type': 'FAQPage',
              mainEntity: faqItems.map((item) => ({
                '@type': 'Question',
                name: item.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: item.answer
                }
              }))
            }
          ]
        : [])
    ]
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[14px] text-[#525866]">
        <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
        <ChevronRight className="w-4 h-4" />
        <Link href="/guides" className="hover:text-[#0b0c0e]">Guides</Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-[#0b0c0e] font-medium truncate">{guide.title}</span>
      </nav>

      <header className="space-y-4 pb-6">
        <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#525866]">
          <span className="px-2.5 py-1 rounded bg-[#e2e5ea] text-[#0b0c0e] font-medium">
            {guide.category}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {guide.readTime}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="w-3.5 h-3.5" />
            Updated {guide.updatedDate ?? guide.publishedDate}
          </span>
        </div>

        <h1 className="text-[30px] sm:text-[42px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          {guide.title}
        </h1>

        <p className="text-[17px] text-[#525866] leading-relaxed">
          {guide.subtitle}
        </p>

        <div className="pt-2 flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-[#111317] text-white flex items-center justify-center font-medium text-xs shrink-0">
            {guide.author.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-[14px] font-semibold text-[#0b0c0e]">{guide.author.name}</div>
            <div className="text-[13px] text-[#525866]">{guide.author.role}</div>
            {guide.author.bio && (
              <p className="text-[13px] text-[#525866] mt-0.5 leading-snug max-w-2xl">{guide.author.bio}</p>
            )}
          </div>
        </div>
      </header>

      {guide.keyTakeaways && guide.keyTakeaways.length > 0 && (
        <section aria-label="Key takeaways" className="p-5 sm:p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-3">
          <h2 className="text-base font-semibold uppercase tracking-wide text-[#1f2de6]">
            Key Takeaways
          </h2>
          <ul className="space-y-2 text-[15px] text-[#0b0c0e]">
            {guide.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#15803d] shrink-0 mt-1" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Table of contents" className="p-4 rounded-lg bg-[#f6f7f9] border border-[#e2e5ea] space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-[#525866]">
          In This Guide
        </div>
        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[14px]">
          {guide.content.map((sec, idx) => (
            <li key={idx}>
              <a href={`#section-${idx + 1}`} className="text-[#1f2de6] hover:underline font-medium">
                {idx + 1}. {sec.sectionTitle}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-8 text-[#0b0c0e] leading-relaxed text-[16px] sm:text-[17px]">
        {guide.content.map((section, idx) => (
          <section id={`section-${idx + 1}`} key={idx} className="space-y-4 scroll-mt-16">
            <h2 className="text-2xl font-semibold tracking-tight text-[#0b0c0e]">
              {section.sectionTitle}
            </h2>

            {section.paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="text-[#272b33] leading-relaxed">
                {p}
              </p>
            ))}

            {section.bulletPoints && section.bulletPoints.length > 0 && (
              <ul className="space-y-2.5 p-5 rounded-lg bg-[#ffffff] border border-[#e2e5ea] text-[15px]">
                {section.bulletPoints.map((bp, bpIdx) => (
                  <li key={bpIdx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#15803d] shrink-0 mt-1" />
                    <span>{bp}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.proTip && (
              <div className="p-5 rounded-lg bg-[#e2e5ea] text-[15px] text-[#0b0c0e] space-y-1">
                <div className="font-semibold text-[#1f2de6]">Lab Note</div>
                <p className="leading-relaxed">{section.proTip}</p>
              </div>
            )}
          </section>
        ))}
      </div>

      {guide.comparisonTable && (
        <section className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#e2e5ea]">
            <h2 className="text-lg font-semibold text-[#0b0c0e]">{guide.comparisonTable.caption}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead className="bg-[#f6f7f9] text-[#525866]">
                <tr>
                  {guide.comparisonTable.columns.map((col) => (
                    <th key={col} className="px-4 py-3 font-semibold whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e5ea]">
                {guide.comparisonTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#f9fafb]">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={`px-4 py-3 ${cIdx === 0 ? 'font-medium text-[#0b0c0e]' : 'text-[#3d4350]'}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {referenceDevices.length > 0 && (
        <section className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#0b0c0e]">
                Catalog Hardware Reference ({primaryGame.shortName})
              </h2>
              <p className="text-[13px] text-[#525866]">
                Representative devices from our hardware catalog for hands-on comparison.
              </p>
            </div>
            <Link
              href={primaryGameSlug === 'pubg-mobile' ? '/devices' : `/${primaryGameSlug}/devices`}
              className="text-[13px] font-semibold text-[#1f2de6] hover:underline inline-flex items-center gap-1"
            >
              <span>Browse full catalog</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {referenceDevices.map((dev) => {
              const fps = getDeviceGameMaxFps(dev, primaryGameSlug);
              const basis = formatGameConfidenceLabel(primaryGameSlug === 'pubg-mobile' ? 'Verified' : 'Estimated');
              return (
                <Link
                  key={dev.id}
                  href={gameDeviceUrl(primaryGameSlug, dev)}
                  prefetch={false}
                  className="p-3.5 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-[#0b0c0e] truncate">
                      {formatDeviceName(dev.brand, dev.model)}
                    </span>
                    <span className="text-[12px] font-semibold text-[#1f2de6] tabular-nums shrink-0">
                      {fps} FPS
                    </span>
                  </div>
                  <div className="text-[12px] text-[#525866] truncate">
                    {dev.chipset} &middot; {dev.displayRefreshRate}Hz &middot; {basis}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {faqItems.length > 0 && (
        <section className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-5 sm:p-6 space-y-4">
          <h2 className="text-xl font-semibold text-[#0b0c0e]">Frequently Asked Questions</h2>
          <div className="divide-y divide-[#e2e5ea]">
            {faqItems.map((item, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <h3 className="text-[15px] font-semibold text-[#0b0c0e]">{item.question}</h3>
                <p className="text-[14px] text-[#3d4350] leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <AdBanner format="in-feed" slot="pubgframes_guide_mid" />

      <div className="p-6 sm:p-8 rounded-lg bg-[#111317] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold">Check your phone’s FPS</h3>
          <p className="text-[14px] text-[#a6aebc] mt-1">
            Look up frame rate limits and heat ratings for your exact device model.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/fps-checker"
            className="px-5 py-3 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-white font-medium text-[15px]"
          >
            Open FPS Checker
          </Link>
          <Link
            href="/devices"
            className="px-4 py-3 rounded-md bg-[#1e222b] hover:bg-[#2a2f3b] text-white font-medium text-[15px]"
          >
            All Devices
          </Link>
          <Link
            href="/compare"
            className="px-4 py-3 rounded-md bg-[#1e222b] hover:bg-[#2a2f3b] text-white font-medium text-[15px]"
          >
            Compare
          </Link>
          <Link
            href="/games"
            className="px-4 py-3 rounded-md bg-[#1e222b] hover:bg-[#2a2f3b] text-white font-medium text-[15px]"
          >
            All {GAMES.length} Games
          </Link>
        </div>
      </div>

      {relatedGuides.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-[#0b0c0e]">Related Guides</h2>
            <Link href="/guides" className="text-[14px] font-medium text-[#1f2de6] hover:underline">
              All {GUIDES_DATA.length} guides
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedGuides.map((rel) => (
              <Link
                key={rel.id}
                href={`/guides/${rel.slug}`}
                className="p-5 rounded-lg bg-[#ffffff] border border-[#e2e5ea] hover:border-[#c5cbd4] transition-colors space-y-2"
              >
                <span className="inline-block px-2 py-0.5 rounded bg-[#eef0f3] text-[12px] font-medium text-[#0b0c0e]">
                  {rel.category} &middot; {rel.readTime}
                </span>
                <div className="text-[15px] font-semibold text-[#0b0c0e] leading-snug">
                  {rel.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <SiteQuickLinks compact />
    </article>
  );
}
