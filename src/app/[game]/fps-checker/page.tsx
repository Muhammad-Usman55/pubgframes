import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, getGame } from '@/lib/games';
import { getSiteUrl } from '@/lib/siteConfig';
import { GameLinks } from '@/components/GameLinks';
import { GameFpsChecker } from '@/components/GameFpsChecker';
import { GameMethodology } from '@/components/GameMethodology';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { ChevronRight } from 'lucide-react';

type Props = { params: Promise<{ game: string }> };

export function generateStaticParams() {
  return GAMES.map((game) => ({ game: game.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = getGame((await params).game);
  if (!game) notFound();
  const title = `${game.name} FPS Calculator`;
  return {
    title,
    description: game.description,
    alternates: { canonical: `/${game.slug}/fps-checker` },
    openGraph: { title, description: game.description, url: `/${game.slug}/fps-checker` },
    twitter: { title, description: game.description }
  };
}

export default async function CheckerPage({ params }: Props) {
  const game = getGame((await params).game);
  if (!game) notFound();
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
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 space-y-6">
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

      <div>
        <Link className="inline-block font-medium text-[#1f2de6] underline" href={`/${game.slug}/devices`}>
          View all {game.name} device pages →
        </Link>
      </div>

      <GameMethodology game={game.slug} />

      <SiteQuickLinks excludePath={`/${game.slug}/fps-checker`} includePopularBrands includeInfoPages />
    </div>
  );
}
