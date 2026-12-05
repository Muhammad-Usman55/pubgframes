import type { Metadata } from 'next';
import { Hero } from '@/components/Hero';
import { FpsCheckerWidget } from '@/components/FpsCheckerWidget';
import { FeatureCards } from '@/components/FeatureCards';
import { GraphicsComparisonSection } from '@/components/GraphicsComparisonSection';
import { StatsTrustBar } from '@/components/StatsTrustBar';
import { UserReviews } from '@/components/UserReviews';
import { CtaBanner } from '@/components/CtaBanner';
import { AdBanner } from '@/components/AdBanner';
import { GameDirectory } from '@/components/GameDirectory';

export const metadata: Metadata = {
  title: 'PUBG, CODM, MLBB & 13 Mobile Game FPS Checkers',
  description:
    'Check Verified PUBG Mobile FPS profiles plus Hardware-Based FPS for COD Mobile, Free Fire, MLBB, Wild Rift & 13 mobile games across 2,435+ phones.',
  openGraph: {
    title: 'Mobile Game FPS Checkers across 13 Titles | PUBGFrames',
    description: 'Verified PUBG Mobile profiles plus COD Mobile, Free Fire, Blood Strike, Mobile Legends, Wild Rift, Pokémon UNITE & Genshin Impact Hardware-Based FPS.',
    url: '/'
  },
  twitter: {
    title: 'Mobile Game FPS Checkers across 13 Titles | PUBGFrames',
    description: 'Verified PUBG Mobile profiles plus COD Mobile, Free Fire, Blood Strike, Mobile Legends, Wild Rift, Pokémon UNITE & Genshin Impact Hardware-Based FPS.'
  },
  alternates: {
    canonical: '/'
  }
};

export default function HomePage() {
  return (
    <div className="space-y-4">
      {/* Hero with clear value & immediate path */}
      <Hero />
      <GameDirectory initialLimit={3} />

      {/* Main Working Product Fragment right up front */}
      <FpsCheckerWidget initialVisibleGames={3} />

      {/* Top Advertisement Slot */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pb-8 sm:pb-4">
        <AdBanner format="leaderboard" slot="pubgframes_home_top" />
      </div>

      {/* Inverted High-Contrast Telemetry Chapter */}
      <StatsTrustBar />

      {/* Visual Split-Slider & Preset Comparison */}
      <GraphicsComparisonSection />

      {/* Specification & Audit Overview */}
      <FeatureCards />

      {/* Mid-Page Advertisement Slot */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <AdBanner format="horizontal-strip" slot="pubgframes_home_mid" />
      </div>

      {/* Verified Performance Leaderboard */}
      <UserReviews />

      {/* Cobalt Call to Action */}
      <CtaBanner />
    </div>
  );
}
