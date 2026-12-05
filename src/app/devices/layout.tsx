import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/siteConfig';

const title = 'All Smartphones & Tablets Gaming FPS Database';
const description =
  'Browse 2,435+ smartphones and tablets for PUBG Mobile 30, 40, 60, 90, and 120 FPS performance plus Hardware-Based FPS, thermal curves, and stability across all 13 supported mobile games.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/devices'
  },
  openGraph: {
    title,
    description,
    url: '/devices'
  },
  twitter: {
    title,
    description
  }
};

export default function DevicesLayout({ children }: { children: React.ReactNode }) {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'All Devices', item: `${siteUrl}/devices` }
        ]
      },
      {
        '@type': 'CollectionPage',
        name: title,
        url: `${siteUrl}/devices`,
        description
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
