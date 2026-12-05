import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { getSiteUrl } from '@/lib/siteConfig';

const title = 'Fair Use & Benchmark Disclaimer';
const description =
  'Official legal disclaimer, multi-game trademark notices, and Verified vs. Hardware-Based FPS accuracy statements for PUBGFrames.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/disclaimer'
  },
  openGraph: {
    title,
    description,
    url: '/disclaimer'
  },
  twitter: {
    title,
    description
  }
};

export default function DisclaimerPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Disclaimer', item: `${siteUrl}/disclaimer` }
        ]
      },
      {
        '@type': 'WebPage',
        name: title,
        url: `${siteUrl}/disclaimer`,
        description
      }
    ]
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">Disclaimer</span>
        </nav>
        <h1 className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.025em] text-[#0b0c0e]">
          Disclaimer &amp; Fair Use Notice
        </h1>
        <p className="text-[14px] text-[#525866]">Updated December 2026</p>
      </div>

      <div className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-6 text-[15px] text-[#272b33] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">1. Independent platform statement</h2>
          <p>
            PUBGFrames is an independent smartphone gaming performance information platform. PUBGFrames is not affiliated, associated, authorized, endorsed by, or in any way officially connected with Krafton, Tencent Games, Level Infinite, Activision, Garena, NetEase Games, MoreFun Studios, Axlebolt, Critical Force, Epic Games, HoYoverse, Moonton, Riot Games, or The Pokémon Company.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">2. Trademarks</h2>
          <p>
            All referenced game titles (including PUBG Mobile, Call of Duty Mobile, Free Fire, Blood Strike, Arena Breakout, Standoff 2, Critical Ops, Fortnite Mobile, Genshin Impact, Honkai Star Rail, Mobile Legends: Bang Bang, League of Legends: Wild Rift, and Pokémon UNITE), smartphone models, and chipset names are registered trademarks of their respective owners and are used strictly for product identification and hardware comparison.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">3. Verified &amp; Hardware-Based FPS accuracy</h2>
          <p>
            PUBG Mobile device profiles reflect cataloged hardware verification logs and preset whitelists, while additional game pages display Hardware-Based FPS modeled from chipset throughput, RAM capacity, and display refresh rate. Real-world frame delivery depends on ambient room temperature, background processes, OS updates, and official game client caps.
          </p>
        </section>
      </div>

      <SiteQuickLinks excludePath="/disclaimer" includeInfoPages />
    </div>
  );
}
