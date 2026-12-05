import { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES_DATA } from '@/data/guides';
import { GuidesCatalogClient } from '@/components/GuidesCatalogClient';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { getSiteUrl } from '@/lib/siteConfig';
import { Clock, ChevronRight } from 'lucide-react';

const title = 'Mobile Gaming Performance Guides & FPS Tutorials';
const description =
  'Learn how to maximize mobile game frame rates, configure optimal competitive graphics settings, reduce thermal throttling, and choose capable gaming phones.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/guides'
  },
  openGraph: {
    title,
    description,
    url: '/guides'
  },
  twitter: {
    title,
    description
  }
};

export default function GuidesPage() {
  const siteUrl = getSiteUrl();
  const featuredGuide = GUIDES_DATA.find((g) => g.featured) || GUIDES_DATA[0];
  const regularGuides = GUIDES_DATA.filter((g) => g.id !== featuredGuide.id);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Guides', item: `${siteUrl}/guides` }
        ]
      },
      {
        '@type': 'CollectionPage',
        name: title,
        url: `${siteUrl}/guides`,
        description
      }
    ]
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="space-y-2 max-w-[54ch]">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">Guides</span>
        </nav>
        <h1 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          Guides &amp; Optimization
        </h1>
        <p className="text-[16px] sm:text-[18px] text-[#525866] leading-relaxed">
          Practical guides to reducing frame drops, understanding thermal throttling, and picking the right phone across PUBG Mobile, COD Mobile, Free Fire, Mobile Legends, Wild Rift, Genshin Impact &amp; more.
        </p>
      </div>

      {featuredGuide && (
        <div className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-6 sm:p-10 space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-[13px] text-[#525866]">
            <span className="px-2.5 py-1 rounded bg-[#1f2de6] text-white font-medium">
              Featured guide
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {featuredGuide.readTime}
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#0b0c0e] leading-tight max-w-[34ch]">
            <Link href={`/guides/${featuredGuide.slug}`} className="hover:text-[#1f2de6] transition-colors duration-150">
              {featuredGuide.title}
            </Link>
          </h2>

          <p className="text-[16px] text-[#525866] leading-relaxed max-w-[60ch]">
            {featuredGuide.excerpt}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <div className="text-[14px] text-[#525866]">
              By <strong className="text-[#0b0c0e] font-medium">{featuredGuide.author.name}</strong> &middot; {featuredGuide.author.role}
            </div>

            <Link
              href={`/guides/${featuredGuide.slug}`}
              className="px-5 py-2.5 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-white font-medium text-[15px] transition-colors duration-150"
            >
              Read guide
            </Link>
          </div>
        </div>
      )}

      <GuidesCatalogClient guides={regularGuides} />

      <SiteQuickLinks excludePath="/guides" includePopularBrands includeInfoPages />
    </div>
  );
}
