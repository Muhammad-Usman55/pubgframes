import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GUIDES_DATA, getGuideBySlug } from '@/data/guides';
import { GAMES } from '@/lib/games';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { AdBanner } from '@/components/AdBanner';
import { getSiteUrl } from '@/lib/siteConfig';
import { Clock, Calendar, ChevronRight, Check } from 'lucide-react';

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

  const currentIdx = GUIDES_DATA.findIndex((g) => g.slug === guide.slug);
  const relatedGuides =
    GUIDES_DATA.length <= 1
      ? []
      : Array.from({ length: Math.min(3, GUIDES_DATA.length - 1) }, (_, offset) => {
          const idx = ((currentIdx >= 0 ? currentIdx : 0) + offset + 1) % GUIDES_DATA.length;
          return GUIDES_DATA[idx];
        });

  const siteUrl = getSiteUrl();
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
        dateModified: guide.publishedDate,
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
      }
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
            {guide.publishedDate}
          </span>
        </div>

        <h1 className="text-[30px] sm:text-[42px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          {guide.title}
        </h1>

        <p className="text-[17px] text-[#525866] leading-relaxed">
          {guide.subtitle}
        </p>

        <div className="pt-2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#111317] text-white flex items-center justify-center font-medium text-xs">
            {guide.author.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-[14px] font-semibold text-[#0b0c0e]">{guide.author.name}</div>
            <div className="text-[13px] text-[#525866]">{guide.author.role}</div>
          </div>
        </div>
      </header>

      <div className="space-y-8 text-[#0b0c0e] leading-relaxed text-[16px] sm:text-[17px]">
        {guide.content.map((section, idx) => (
          <section key={idx} className="space-y-4">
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

      <SiteQuickLinks includePopularBrands includeInfoPages />
    </article>
  );
}
