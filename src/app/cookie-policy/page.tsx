import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { getSiteUrl } from '@/lib/siteConfig';

const title = 'Cookie Policy';
const description =
  'Learn how PUBGFrames, Google Analytics 4, and Google AdSense partners use cookies and how to manage or opt out of cookie storage.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/cookie-policy'
  },
  openGraph: {
    title,
    description,
    url: '/cookie-policy'
  },
  twitter: {
    title,
    description
  }
};

export default function CookiePolicyPage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Cookie Policy', item: `${siteUrl}/cookie-policy` }
        ]
      },
      {
        '@type': 'WebPage',
        name: title,
        url: `${siteUrl}/cookie-policy`,
        description
      }
    ]
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">Cookie Policy</span>
        </nav>
        <h1 className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.025em] text-[#0b0c0e]">
          Cookie Policy
        </h1>
        <p className="text-[14px] text-[#525866]">Last Updated: December 2026</p>
      </div>

      <div className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-6 text-[15px] text-[#272b33] leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">1. What cookies and storage we use</h2>
          <p>
            Cookies are small text files stored in your web browser to preserve interface preferences, remember privacy consent choices, measure site traffic, and deliver relevant advertising. PUBGFrames never stores game passwords or payment credentials.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">2. Google Analytics cookies</h2>
          <p>
            PUBGFrames uses Google Analytics 4 (GA4) cookies (such as <code className="px-1 py-0.5 rounded bg-[#eef0f3] text-xs">_ga</code>) to measure page performance and discover which smartphone benchmarks players search most. You can disable Google Analytics tracking anytime via the{' '}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noreferrer"
              className="text-[#1f2de6] hover:underline font-medium"
            >
              Google Analytics Opt-out Add-on
            </a>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">3. Advertising cookies (Google AdSense)</h2>
          <p>
            Where Google AdSense is enabled, Google and third-party ad networks place cookies to limit repetitive ad frequency, measure ad performance, and show ads aligned with your general interests. You can adjust or opt out of personalized Google ad cookies anytime at{' '}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noreferrer"
              className="text-[#1f2de6] hover:underline font-medium"
            >
              adssettings.google.com
            </a>.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">4. Managing or blocking cookies</h2>
          <p>
            You can clear or block cookies through your browser settings (Chrome, Safari, Firefox, Edge, or Android/iOS mobile browsers). Disabling analytics or advertising cookies will not block access to any PUBGFrames FPS lookup tools, comparison charts, or guides.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-[#0b0c0e]">5. Related policies</h2>
          <p>
            For full details on data handling and GDPR/CCPA rights, please read our{' '}
            <Link href="/privacy-policy" className="text-[#1f2de6] hover:underline font-medium">
              Privacy Policy
            </Link>{' '}
            or reach out via our{' '}
            <Link href="/contact" className="text-[#1f2de6] hover:underline font-medium">
              Contact page
            </Link>.
          </p>
        </section>
      </div>

      <SiteQuickLinks excludePath="/cookie-policy" includeInfoPages />
    </div>
  );
}
