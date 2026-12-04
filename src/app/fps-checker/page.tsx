import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getSiteUrl } from '@/lib/siteConfig';
import { FpsCheckerWidget } from '@/components/FpsCheckerWidget';
import { GraphicsComparisonSection } from '@/components/GraphicsComparisonSection';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { GameLinks } from '@/components/GameLinks';

const title = 'PUBG Mobile FPS Checker & Calculator (60, 90, 120 FPS)';
const description =
  'Check Verified PUBG Mobile frame rates for any smartphone. Test thermal throttling, battery drain, and supported graphics presets.';

export const metadata: Metadata = {
  title,
  description,
  keywords: ['PUBG FPS Calculator', 'PUBG Mobile FPS Checker', 'Test PUBG FPS', 'Can my phone run 90 FPS PUBG'],
  alternates: {
    canonical: '/fps-checker'
  },
  openGraph: {
    title,
    description,
    url: '/fps-checker'
  },
  twitter: {
    title,
    description
  }
};

export default function FpsCheckerPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'PUBG Mobile FPS Checker', item: `${siteUrl}/fps-checker` }
        ]
      },
      {
        '@type': 'WebApplication',
        name: 'PUBG Mobile Verified FPS Checker',
        url: `${siteUrl}/fps-checker`,
        applicationCategory: 'GameApplication',
        operatingSystem: 'Android, iOS',
        description
      }
    ]
  };

  return (
    <div className="py-8 sm:py-12 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">PUBG Mobile FPS Checker</span>
        </nav>
        <GameLinks current="pubg-mobile" />
        <h1 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          PUBG Mobile FPS Checker
        </h1>
        <p className="text-[16px] sm:text-[18px] text-[#525866] max-w-[54ch]">
          Pick your phone to see every graphics preset and its Verified FPS together, plus a Smooth preset thermal preview.
        </p>
      </div>

      <FpsCheckerWidget />

      <section className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2">
            <h2 className="text-lg font-semibold text-[#0b0c0e]">How Verified FPS profiles work</h2>
            <p className="text-[15px] text-[#525866] leading-relaxed">
              Figures combine SoC graphics capability and memory bandwidth with verified client caps across Erangel and Livik classic matches.
            </p>
          </div>

          <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2">
            <h2 className="text-lg font-semibold text-[#0b0c0e]">Heat and throttling</h2>
            <p className="text-[15px] text-[#525866] leading-relaxed">
              Long ranked sessions heat phone processors past 43°C, triggering automatic frame drops. Use the play-duration slider to check thermal endurance.
            </p>
          </div>

          <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2">
            <h2 className="text-lg font-semibold text-[#0b0c0e]">Honest lock labels</h2>
            <p className="text-[15px] text-[#525866] leading-relaxed">
              If PUBG Mobile restricts a graphics tier or disables a game mode on older hardware, it is marked locked or unsupported instead of padded.
            </p>
          </div>
        </div>
      </section>

      <GraphicsComparisonSection />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <SiteQuickLinks excludePath="/fps-checker" includePopularBrands includeInfoPages />
      </div>
    </div>
  );
}
