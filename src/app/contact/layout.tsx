import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/siteConfig';

const title = 'Contact & Benchmark Submissions';
const description =
  'Submit new smartphone FPS test findings, report outdated device data, or contact the PUBGFrames hardware lab and editorial team.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/contact'
  },
  openGraph: {
    title,
    description,
    url: '/contact'
  },
  twitter: {
    title,
    description
  }
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Contact', item: `${siteUrl}/contact` }
        ]
      },
      {
        '@type': 'ContactPage',
        name: title,
        url: `${siteUrl}/contact`,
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
