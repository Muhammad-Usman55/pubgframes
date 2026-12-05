import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/siteConfig';
import { GAMES } from '@/lib/games';

const title = 'Compare Phone Gaming FPS & Hardware Specs Side by Side';
const description =
  `Compare any two smartphones or tablets head-to-head across ${GAMES.length} mobile games including PUBG Mobile, COD Mobile, Free Fire, Mobile Legends, Wild Rift, Genshin Impact & more — with FPS presets, thermal stability, cooling systems, and battery draw.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/compare'
  },
  openGraph: {
    title,
    description,
    url: '/compare'
  },
  twitter: {
    title,
    description
  }
};

export default function CompareLayout({ children }: { children: React.ReactNode }) {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Compare Devices', item: `${siteUrl}/compare` }
        ]
      },
      {
        '@type': 'WebApplication',
        name: 'PUBGFrames Multi-Game Side-by-Side Phone FPS Comparison Tool',
        url: `${siteUrl}/compare`,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        description
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does the PUBGFrames phone comparison tool score two phones?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `It compares graphics-preset FPS across all ${GAMES.length} supported mobile games alongside stability %, thermal risk, chipset throughput, display refresh rate, cooling hardware, gyroscope sensor type, and sustained hourly battery draw side by side.`
            }
          },
          {
            '@type': 'Question',
            name: 'Can I compare phones directly for COD Mobile, Mobile Legends, Free Fire, or Genshin Impact?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `Yes. Pick any of the ${GAMES.length} supported games right at the top of the comparison tool to update the FPS chart, preset table, thermal metrics, and verdict for that title.`
            }
          }
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      {children}
    </>
  );
}
