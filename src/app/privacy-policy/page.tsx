import { Metadata } from 'next';
import { PrivacyPolicyContent } from '@/components/PrivacyPolicyContent';
import { getSiteUrl } from '@/lib/siteConfig';

const title = 'Privacy Policy';
const description =
  'PUBGFrames Privacy Policy covering Google AdSense cookies, DART opt-out options, analytics telemetry, GDPR/CCPA rights, and zero game-login standards.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/privacy-policy'
  },
  openGraph: {
    title,
    description,
    url: '/privacy-policy'
  },
  twitter: {
    title,
    description
  }
};

export default function PrivacyPolicyPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Privacy Policy', item: `${siteUrl}/privacy-policy` }
        ]
      },
      {
        '@type': 'WebPage',
        name: title,
        url: `${siteUrl}/privacy-policy`,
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
      <PrivacyPolicyContent />
    </>
  );
}
