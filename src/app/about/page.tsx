import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { DEVICES_DATA } from '@/data/devices';
import { GAMES } from '@/lib/games';
import { getSiteUrl } from '@/lib/siteConfig';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';

const title = 'About Us & Benchmarking Methodology';
const description =
  'Learn how PUBGFrames tests and documents Verified PUBG Mobile FPS profiles, Hardware-Based FPS across 13 mobile games, thermal throttling, and editorial standards.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/about'
  },
  openGraph: {
    title,
    description,
    url: '/about'
  },
  twitter: {
    title,
    description
  }
};

export default function AboutPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'About', item: `${siteUrl}/about` }
        ]
      },
      {
        '@type': 'AboutPage',
        name: title,
        url: `${siteUrl}/about`,
        description,
        dateModified: '2026-12-04'
      }
    ]
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">About</span>
        </nav>
        <h1 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          About PUBGFrames
        </h1>
        <p className="text-[17px] text-[#3d4350] leading-relaxed max-w-[58ch]">
          PUBGFrames is an independent mobile gaming performance publication covering Verified PUBG Mobile FPS profiles alongside Hardware-Based FPS across {GAMES.length} top competitive titles. Our goal is simple: give players honest frame-rate limits, thermal throttling expectations, and side-by-side hardware comparisons before buying a phone or queuing into ranked matches.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2.5">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">Transparent Verified &amp; Hardware-Based labels</h2>
          <p className="text-[15px] text-[#3d4350] leading-relaxed">
            Across our {DEVICES_DATA.length.toLocaleString()} indexed phones, PUBG Mobile reflects verified preset caps and stability profiles, while titles such as COD Mobile, Free Fire, Mobile Legends, Wild Rift, and Pokémon UNITE are clearly labeled Hardware-Based FPS modeled from SoC, GPU, RAM, and display refresh rates.
          </p>
        </div>

        <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2.5">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">Sustained heat matters</h2>
          <p className="text-[15px] text-[#3d4350] leading-relaxed">
            Holding 90 FPS in the lobby is easy; holding it after 25 minutes in final circles or late-game teamfights is harder. We track vapor chamber cooling, battery draw, and thermal throttling curves across long sessions.
          </p>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
        <h2 className="text-xl font-semibold text-[#0b0c0e]">Editorial &amp; benchmarking methodology</h2>
        <ol className="space-y-3 text-[15px] text-[#3d4350] list-decimal list-inside leading-relaxed">
          <li>
            <strong className="text-[#0b0c0e] font-medium">GPU &amp; SoC architecture audit:</strong> Adreno, Mali/Immortalis, Xclipse, and Apple Silicon sustained 3D compute profiles under mobile thermal envelopes.
          </li>
          <li>
            <strong className="text-[#0b0c0e] font-medium">Official whitelist verification:</strong> Confirming native unlocked 60 FPS (Ultra), 90 FPS (Extreme), and 120 FPS (Extreme+) presets across Smooth, Balanced, HD, HDR, and Ultra HD tiers.
          </li>
          <li>
            <strong className="text-[#0b0c0e] font-medium">Combat frame-time consistency:</strong> Documenting minimum-to-maximum FPS ranges during hot drops, smoke deployments, and multi-squad pushes.
          </li>
          <li>
            <strong className="text-[#0b0c0e] font-medium">Gyroscope &amp; cooling hardware:</strong> Classifying physical MEMS gyroscopes versus software gyro sensors and recording thermal throttling onset over 10–45 minute matches.
          </li>
        </ol>
      </div>

      <div className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
        <h2 className="text-xl font-semibold text-[#0b0c0e]">Editorial team &amp; review standards</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-md bg-[#f6f7f9] space-y-1">
            <div className="text-[15px] font-semibold text-[#0b0c0e]">Usman Khan</div>
            <div className="text-[12px] font-medium text-[#1f2de6]">Hardware Benchmarking Lead</div>
            <p className="text-[14px] text-[#3d4350] leading-relaxed pt-1">
              Audits SoC thermal dissipation, display ProMotion/LTPO refresh behavior, vapor chamber scaling, and multi-game stability across {DEVICES_DATA.length.toLocaleString()}+ hardware profiles.
            </p>
          </div>
          <div className="p-4 rounded-md bg-[#f6f7f9] space-y-1">
            <div className="text-[15px] font-semibold text-[#0b0c0e]">Ali Raza</div>
            <div className="text-[12px] font-medium text-[#1f2de6]">Esports Performance Analyst</div>
            <p className="text-[14px] text-[#3d4350] leading-relaxed pt-1">
              Covers competitive 4-finger claw layouts, physical MEMS gyroscope tuning, network jitter reduction, and graphics preset clarity across battle royale and MOBA titles.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-3">
        <h2 className="text-xl font-semibold text-[#0b0c0e]">Editorial transparency &amp; corrections</h2>
        <p className="text-[15px] text-[#3d4350] leading-relaxed">
          PUBGFrames does not accept payment from smartphone brands to inflate FPS ratings, and we never distribute APK patches or GFX tools. Game updates (such as PUBG Mobile 3.x patches) periodically whitelist newer chipsets for 90 or 120 FPS; if you observe a newly unlocked frame rate option on official firmware, submit your findings via our{' '}
          <Link href="/contact" className="text-[#1f2de6] hover:underline font-medium">
            Contact &amp; Benchmark Submissions
          </Link>{' '}
          page.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/fps-checker"
          className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-white font-medium text-[15px]"
        >
          Check your phone&apos;s FPS
        </Link>
        <Link
          href="/guides"
          className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-[#ffffff] border border-[#d6dbe3] hover:border-[#0b0c0e] text-[#0b0c0e] font-medium text-[15px]"
        >
          Read performance guides
        </Link>
      </div>

      <SiteQuickLinks excludePath="/about" includeInfoPages includePopularBrands />
    </div>
  );
}
