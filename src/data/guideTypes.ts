import type { GameSlug } from '@/lib/games';

export interface GuideSection {
  sectionTitle: string;
  paragraphs: string[];
  bulletPoints?: string[];
  proTip?: string;
}

export interface GuideComparisonTable {
  caption: string;
  columns: string[];
  rows: string[][];
}

export interface GuideFaqItem {
  question: string;
  answer: string;
}

export interface GuideArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  excerpt: string;
  readTime: string;
  category: 'Optimization' | 'Hardware' | 'Settings' | 'Competitive';
  publishedDate: string;
  updatedDate?: string;
  games?: GameSlug[];
  author: {
    name: string;
    role: string;
    bio?: string;
  };
  featured: boolean;
  keyTakeaways?: string[];
  comparisonTable?: GuideComparisonTable;
  content: GuideSection[];
  faq?: GuideFaqItem[];
}
