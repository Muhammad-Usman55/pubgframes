import type { Metadata } from 'next';
import Link from 'next/link';
import { DEVICES_DATA, getBrandDirectory } from '@/data/devices';
import { GAMES } from '@/lib/games';
import { getSiteUrl } from '@/lib/siteConfig';
import { GameDirectory } from '@/components/GameDirectory';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { ChevronRight } from 'lucide-react';

export const metadata: Metadata = {
  title: '13 Mobile Game FPS Checkers & Device Matrix',
  description: `Compare Verified PUBG FPS profiles and Hardware-Based FPS across ${GAMES.length} mobile games and ${DEVICES_DATA.length.toLocaleString()}+ phones with thermal and battery notes.`,
  alternates: { canonical: '/games' },
  openGraph: {
    title: `${GAMES.length} Mobile Game FPS Checkers — Aimrox`,
    description: `Dedicated frame rate tools and ${DEVICES_DATA.length.toLocaleString()}+ device pages across PUBG, COD Mobile, Free Fire, Blood Strike, Mobile Legends, Wild Rift, Pokémon UNITE, Fortnite & Genshin Impact.`,
    url: '/games'
  },
  twitter: {
    title: `${GAMES.length} Mobile Game FPS Checkers — Aimrox`,
    description: `Dedicated frame rate tools and ${DEVICES_DATA.length.toLocaleString()}+ device pages across all ${GAMES.length} supported mobile games.`
  }
};

export default function GamesPage() {
  const siteUrl = getSiteUrl();
  const brandCount = getBrandDirectory().length;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Games', item: `${siteUrl}/games` }
        ]
      },
      {
        '@type': 'CollectionPage',
        name: 'Mobile Game FPS Checkers',
        url: `${siteUrl}/games`,
        description: `Shared ${DEVICES_DATA.length.toLocaleString()} device hardware database covering all ${GAMES.length} supported mobile games.`
      }
    ]
  };

  return (
    <div className="py-8 sm:py-12 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 space-y-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[14px] text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-4 h-4" />
          <span className="text-[#0b0c0e] font-medium">Games</span>
        </nav>

        <header className="space-y-3 max-w-[62ch]">
          <h1 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
            Mobile game FPS checkers
          </h1>
          <p className="text-base sm:text-lg text-[#525866] leading-relaxed">
            One shared catalog of {DEVICES_DATA.length.toLocaleString()} phones and tablets across {brandCount} brands — with separate graphics presets, device pages, and FPS estimates across all {GAMES.length} supported mobile games.
          </p>
        </header>
      </div>

      <GameDirectory />

      <section className="mx-auto max-w-[1440px] px-4 sm:px-8 space-y-6">
        <div className="rounded-lg bg-[#ffffff] border border-[#e2e5ea] p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#0b0c0e]">
              How each game catalog works
            </h2>
            <p className="text-[15px] text-[#525866]">
              Compare graphics presets, supported game modes, and benchmark methodology before checking your phone.
            </p>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-3">
            {GAMES.map((game) => (
              <div key={game.slug} className="p-4 rounded-md bg-[#f6f7f9] border border-[#e2e5ea] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/${game.slug}`} className="font-semibold text-[#0b0c0e] hover:text-[#1f2de6]">
                    {game.name}
                  </Link>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#1f2de6] shrink-0">
                    {game.slug === 'pubg-mobile' ? 'Verified FPS' : 'Hardware-Based FPS'}
                  </span>
                </div>
                <p className="text-xs text-[#525866]">
                  Presets: {game.presets.join(', ')} &middot; Modes: {game.modes.join(', ')}
                </p>
                <div className="flex items-center gap-4 pt-1 text-sm">
                  <Link href={game.slug === 'pubg-mobile' ? '/fps-checker' : `/${game.slug}/fps-checker`} className="text-[#1f2de6] font-medium hover:underline">
                    Calculator
                  </Link>
                  <Link href={game.slug === 'pubg-mobile' ? '/devices' : `/${game.slug}/devices`} className="text-[#0b0c0e] font-medium hover:underline">
                    Browse Devices
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px] sm:text-[15px]">
              <thead>
                <tr className="border-b border-[#e2e5ea] text-[#525866]">
                  <th className="py-3 pr-4 font-semibold">Game</th>
                  <th className="py-3 px-4 font-semibold">Graphics Presets</th>
                  <th className="py-3 px-4 font-semibold">Modes</th>
                  <th className="py-3 px-4 font-semibold">Data Basis</th>
                  <th className="py-3 pl-4 text-right font-semibold">Quick Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef0f3]">
                {GAMES.map((game) => (
                  <tr key={game.slug}>
                    <td className="py-4 pr-4 font-semibold text-[#0b0c0e] whitespace-nowrap">
                      <Link href={`/${game.slug}`} className="hover:text-[#1f2de6]">
                        {game.name}
                      </Link>
                    </td>
                    <td className="py-4 px-4 text-[#3d4350]">{game.presets.join(', ')}</td>
                    <td className="py-4 px-4 text-[#3d4350]">{game.modes.join(', ')}</td>
                    <td className="py-4 px-4 text-[#3d4350]">
                      {game.slug === 'pubg-mobile'
                        ? 'Verified FPS profiles & thermal telemetry'
                        : 'Hardware-Based FPS (AnTuTu, RAM & display Hz)'}
                    </td>
                    <td className="py-4 pl-4 text-right whitespace-nowrap space-x-3">
                      <Link href={game.slug === 'pubg-mobile' ? '/fps-checker' : `/${game.slug}/fps-checker`} className="text-[#1f2de6] font-medium hover:underline">
                        Calculator
                      </Link>
                      <Link href={game.slug === 'pubg-mobile' ? '/devices' : `/${game.slug}/devices`} className="text-[#0b0c0e] font-medium hover:underline">
                        Devices
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <SiteQuickLinks excludePath="/games" includePopularBrands includeInfoPages />
      </section>
    </div>
  );
}
