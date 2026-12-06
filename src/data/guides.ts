import type { GameSlug } from '@/lib/games';
import type { GuideArticle } from './guideTypes';
import { GUIDES_PART_1 } from './guidesPart1';
import { GUIDES_PART_2 } from './guidesPart2';

export type { GuideArticle, GuideSection, GuideComparisonTable, GuideFaqItem } from './guideTypes';

export const GUIDES_DATA: GuideArticle[] = [...GUIDES_PART_1, ...GUIDES_PART_2];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return GUIDES_DATA.find((g) => g.slug === slug);
}

export function getGuidesForGame(gameSlug: GameSlug): GuideArticle[] {
  const matched = GUIDES_DATA.filter((g) => g.games?.includes(gameSlug));
  if (matched.length >= 3) return matched.slice(0, 3);
  const coolingGuide = GUIDES_DATA.find((g) => g.slug === 'mobile-gaming-cooling-and-thermal-throttling-guide');
  const fpsGuide = GUIDES_DATA.find((g) => g.slug === 'how-to-improve-pubg-fps-and-reduce-lag');
  const combined = [...matched, ...(coolingGuide ? [coolingGuide] : []), ...(fpsGuide ? [fpsGuide] : [])];
  return Array.from(new Map(combined.map((g) => [g.slug, g])).values()).slice(0, 3);
}
