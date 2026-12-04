import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';

export const metadata: Metadata = {
  title: 'Page Not Found — PUBGFrames',
  description: 'The requested phone benchmark, game page, or guide could not be found.',
  robots: {
    index: false,
    follow: true
  }
};

export default function NotFound() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      <div className="p-6 sm:p-10 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-4">
        <p className="text-sm font-semibold text-[#1f2de6] tabular-nums">404 · Not Found</p>
        <h1 className="text-[30px] sm:text-[42px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          We couldn’t find that page
        </h1>
        <p className="text-[16px] text-[#525866] max-w-[54ch] leading-relaxed">
          The device model, guide URL, or game route you opened may have moved or does not exist in our catalog. Use the quick tools below to look up any phone or tablet.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/"
            className="px-5 py-2.5 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-white text-[15px] font-medium transition-colors"
          >
            Back to Home
          </Link>
          <Link
            href="/games"
            className="px-5 py-2.5 rounded-md bg-[#eef0f3] hover:bg-[#e2e5ea] text-[#0b0c0e] text-[15px] font-medium transition-colors"
          >
            Browse Games
          </Link>
          <Link
            href="/devices"
            className="px-5 py-2.5 rounded-md bg-[#eef0f3] hover:bg-[#e2e5ea] text-[#0b0c0e] text-[15px] font-medium transition-colors"
          >
            Search All Devices
          </Link>
        </div>
      </div>

      <SiteQuickLinks includePopularBrands includeInfoPages />
    </div>
  );
}
