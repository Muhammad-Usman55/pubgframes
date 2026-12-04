import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/siteConfig';

const title = 'Compare Phone Gaming FPS & Hardware Specs Side by Side';
const description =
  'Compare any two smartphones or tablets head-to-head across PUBG Mobile Smooth, Balanced, HD, HDR, and Ultra HD frame rates, chipsets, cooling systems, and battery draw.';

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
        name: 'PUBGFrames Side-by-Side Phone FPS Comparison Tool',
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
              text: 'It compares verified Smooth-to-Ultra HD FPS caps, chipset and GPU throughput, display refresh rate, cooling hardware, gyroscope sensor type, and sustained hourly battery drain side by side.'
            }
          },
          {
            '@type': 'Question',
            name: 'Can I also compare phones for other mobile games like COD Mobile or Mobile Legends?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. After picking any two phones in the comparison tool, use the cross-game links below the summary to open dedicated FPS pages across all 13 supported games.'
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
