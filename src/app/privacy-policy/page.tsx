import { Metadata } from 'next';
import { PrivacyPolicyContent } from '@/components/PrivacyPolicyContent';
import { getSiteUrl } from '@/lib/siteConfig';

const title = 'Privacy Policy — PUBGFrames';
const description =
  'PUBGFrames Privacy Policy covering Google AdSense cookies, DART opt-out options, analytics telemetry, GDPR/CCPA rights, and zero game-login standards.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${getSiteUrl()}/privacy-policy`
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
  return <PrivacyPolicyContent />;
}
