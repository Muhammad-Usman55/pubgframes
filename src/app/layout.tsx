import type { Metadata, Viewport } from 'next';
import { Suspense } from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { MotionObserver } from '@/components/MotionObserver';
import { TelemetryTracker } from '@/components/TelemetryTracker';
import { GoogleAnalyticsTracker } from '@/components/GoogleAnalyticsTracker';
import {
  getAdSenseClientId,
  getGaMeasurementId,
  getGoogleSiteVerification,
  getGoogleTagId,
  getSiteUrl
} from '@/lib/siteConfig';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-jakarta'
});

const siteUrl = getSiteUrl();
const adSenseClientId = getAdSenseClientId();
const gaMeasurementId = getGaMeasurementId();
const googleVerification = getGoogleSiteVerification();
const googleTagId = getGoogleTagId();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'PUBGFrames — Mobile Game FPS Checker & Hardware Database',
    template: '%s | PUBGFrames'
  },
  description:
    'Look up Verified PUBG Mobile FPS profiles plus Hardware-Based FPS across Call of Duty Mobile, Free Fire, Mobile Legends, Wild Rift, Pokémon UNITE & 2,380+ phones.',
  keywords: [
    'PUBG FPS Checker',
    'PUBG Mobile FPS Calculator',
    'Call of Duty Mobile FPS Checker',
    'Free Fire FPS Checker',
    'Blood Strike FPS Checker',
    'Arena Breakout FPS Checker',
    'Fortnite Mobile FPS Checker',
    'Genshin Impact Mobile FPS',
    'Honkai Star Rail Mobile FPS',
    'Standoff 2 120 FPS Phones',
    'Critical Ops FPS Checker',
    'Mobile Legends Bang Bang FPS',
    'League of Legends Wild Rift 120 FPS',
    'Pokemon UNITE 60 FPS Checker'
  ],
  authors: [{ name: 'PUBGFrames Hardware Lab' }],
  creator: 'PUBGFrames',
  publisher: 'PUBGFrames',
  formatDetection: {
    email: false,
    address: false,
    telephone: false
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'PUBGFrames',
    title: 'PUBGFrames — Mobile Game FPS Checker & Hardware Database',
    description:
      'Verified PUBG Mobile FPS profiles plus Hardware-Based FPS across 13 mobile games and 2,380+ phones and tablets.',
    images: [
      {
        url: '/hero-reference.jpg',
        width: 1200,
        height: 630,
        alt: 'PUBGFrames Mobile Gaming FPS Database'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PUBGFrames — Mobile Game FPS Checker & Hardware Database',
    description:
      'Verified PUBG FPS profiles plus Hardware-Based FPS across 13 mobile games and 2,380+ devices.',
    images: ['/hero-reference.jpg']
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' }
    ],
    apple: [{ url: '/icon.svg', sizes: '180x180', type: 'image/svg+xml' }],
    shortcut: ['/icon.svg']
  },
  ...(googleVerification
    ? {
        verification: {
          google: googleVerification
        }
      }
    : {}),
  ...(adSenseClientId
    ? {
        other: {
          'google-adsense-account': adSenseClientId
        }
      }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  }
};

export const viewport: Viewport = {
  themeColor: '#eef0f3',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover'
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: 'PUBGFrames',
        description:
          'PUBG Mobile frame rate and smartphone gaming hardware database for 2,380+ phones and tablets',
        publisher: {
          '@type': 'Organization',
          '@id': `${siteUrl}/#organization`,
          name: 'PUBGFrames',
          url: siteUrl,
          logo: {
            '@type': 'ImageObject',
            url: `${siteUrl}/icon.svg`,
            width: 512,
            height: 512
          }
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${siteUrl}/devices?q={search_term_string}`
          },
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'WebApplication',
        '@id': `${siteUrl}/#webapp`,
        name: 'PUBGFrames FPS Checker',
        url: siteUrl,
        applicationCategory: 'GameApplication',
        operatingSystem: 'Android, iOS',
        description:
          'Smartphone gaming performance lookup and PUBG Mobile frame rate calculator.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD'
        }
      }
    ]
  };

  return (
    <html lang="en" className={jakarta.variable}>
      <head>
        {(googleTagId || gaMeasurementId) && (
          <>
            <script
              dangerouslySetInnerHTML={{
                __html: [
                  'window.dataLayer = window.dataLayer || [];',
                  'function gtag(){dataLayer.push(arguments);}',
                  googleTagId && googleTagId.startsWith('GTM-')
                    ? "window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});"
                    : '',
                  "gtag('js', new Date());",
                  gaMeasurementId
                    ? `gtag('config', '${gaMeasurementId}', { anonymize_ip: true });`
                    : ''
                ]
                  .filter(Boolean)
                  .join('\n')
              }}
            />
            {googleTagId && (
              <script
                async
                src={`https://www.googletagmanager.com/${googleTagId.startsWith('GTM-') ? 'gtm.js' : 'gtag/js'}?id=${googleTagId}`}
              />
            )}
            {gaMeasurementId && gaMeasurementId !== googleTagId && (
              <script
                async
                src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              />
            )}
          </>
        )}
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
        />
        {adSenseClientId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adSenseClientId}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="bg-[#eef0f3] text-[#0b0c0e] antialiased min-h-dvh flex flex-col font-sans selection:bg-[#1f2de6] selection:text-white">
        <Suspense fallback={null}>
          <GoogleAnalyticsTracker
            gaId={gaMeasurementId}
            hasGoogleTag={Boolean(googleTagId || gaMeasurementId)}
          />
        </Suspense>
        <TelemetryTracker />
        <MotionObserver />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileBottomNav />
        <CookieConsentBanner />
      </body>
    </html>
  );
}
