import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, GAME_DETAIL_META, getGame } from '@/lib/games';
import { getSiteUrl } from '@/lib/siteConfig';
import { GameLinks } from '@/components/GameLinks';
import { GameFpsChecker } from '@/components/GameFpsChecker';
import { GameMethodology } from '@/components/GameMethodology';
import { GraphicsComparisonSection } from '@/components/GraphicsComparisonSection';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { ChevronRight } from 'lucide-react';

type Props = { params: Promise<{ game: string }> };

export function generateStaticParams() {
  return GAMES.map((game) => ({ game: game.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = getGame((await params).game);
  if (!game) notFound();
  const canonicalPath = game.slug === 'pubg-mobile' ? '/fps-checker' : `/${game.slug}/fps-checker`;
  const title = `${game.name} FPS Calculator & Checker`;
  return {
    title,
    description: game.description,
    alternates: { canonical: canonicalPath },
    openGraph: { title, description: game.description, url: canonicalPath },
    twitter: { title, description: game.description }
  };
}

export default async function CheckerPage({ params }: Props) {
  const game = getGame((await params).game);
  if (!game) notFound();
  const detailMeta = GAME_DETAIL_META[game.slug];
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: game.name, item: `${siteUrl}/${game.slug}` },
      { '@type': 'ListItem', position: 3, name: 'FPS Calculator', item: `${siteUrl}/${game.slug}/fps-checker` }
    ]
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
        <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href={`/${game.slug}`} className="hover:text-[#0b0c0e]">{game.name}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#0b0c0e] font-medium">FPS Calculator</span>
      </nav>

      <GameLinks current={game.slug} />

      <div className="space-y-2">
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[#0b0c0e]">
          {game.name} FPS Calculator
        </h1>
        <p className="text-[#525866] max-w-[60ch]">{game.description}</p>
      </div>

      <GameFpsChecker key={game.slug} gameSlug={game.slug} />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">
            How {game.shortName} profiles work
          </h2>
          <p className="text-[15px] text-[#525866] leading-relaxed">
            {detailMeta.howWorkSummary}
          </p>
        </div>

        <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">Heat and throttling</h2>
          <p className="text-[15px] text-[#525866] leading-relaxed">
            {detailMeta.thermalSummary}
          </p>
        </div>

        <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">Honest ceiling labels</h2>
          <p className="text-[15px] text-[#525866] leading-relaxed">
            {detailMeta.capHonestyNote}
          </p>
        </div>
      </section>

      <GraphicsComparisonSection initialGame={game.slug} />

      <div className="flex flex-wrap gap-4">
        <Link className="inline-block font-medium text-[#1f2de6] underline" href={`/${game.slug}/devices`}>
          View all {game.name} device pages →
        </Link>
        <Link className="inline-block font-medium text-[#1f2de6] underline" rel="nofollow" href={`/compare?game=${game.slug}`}>
          Compare two phones in {game.shortName} →
        </Link>
      </div>

      <GameMethodology game={game.slug} />

      <SiteQuickLinks excludePath={`/${game.slug}/fps-checker`} includePopularBrands includeInfoPages />
    </div>
  );
}
