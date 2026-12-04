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
  title: 'PUBG, COD Mobile, Free Fire, Mobile Legends & Mobile Game FPS Checker',
  description:
    'Explore Verified PUBG Mobile FPS profiles plus Hardware-Based FPS for Call of Duty Mobile, Free Fire, Blood Strike, Arena Breakout, Standoff 2, Critical Ops, Fortnite Mobile, Genshin Impact, Honkai Star Rail, Mobile Legends: Bang Bang, League of Legends: Wild Rift & Pokémon UNITE.',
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
