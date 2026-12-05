import Link from 'next/link';
import { DEVICES_DATA, getBrandDirectory } from '@/data/devices';
import { GAMES } from '@/lib/games';
import { ChevronRight } from 'lucide-react';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';
import { DevicesCatalogClient } from '@/components/DevicesCatalogClient';

const POPULAR_BRAND_SLUGS = ['apple', 'samsung', 'poco', 'xiaomi', 'oneplus', 'iqoo', 'redmagic', 'asus', 'realme', 'infinix'];

export default function DevicesCatalogPage() {
  const popularBrandEntries = getBrandDirectory().filter((entry) => POPULAR_BRAND_SLUGS.includes(entry.brandSlug));

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-12 space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">Devices</span>
        </nav>
        <h1 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          Smartphone Gaming Performance Database
        </h1>
        <p className="text-base sm:text-xl text-[#3d4350] leading-relaxed max-w-none sm:max-w-[60ch]">
          Search across {DEVICES_DATA.length.toLocaleString()} smartphones and tablets for frame caps, stability, chipset specs, and cooling performance across all {GAMES.length} supported mobile games.
        </p>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#525866] mr-1">Game catalogs:</span>
          {GAMES.map((game) => (
            <Link
              key={game.slug}
              href={game.slug === 'pubg-mobile' ? '/devices' : `/${game.slug}/devices`}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                game.slug === 'pubg-mobile'
                  ? 'bg-[#1f2de6] text-white'
                  : 'bg-[#ffffff] border border-[#e2e5ea] hover:border-[#1f2de6] text-[#0b0c0e]'
              }`}
            >
              {game.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#525866] mr-1">Popular hubs:</span>
          {popularBrandEntries.map((entry) => (
            <Link
              key={entry.brandSlug}
              href={`/devices/${entry.brandSlug}`}
              className="px-2.5 py-1 rounded bg-[#ffffff] border border-[#e2e5ea] hover:border-[#1f2de6] text-xs font-medium text-[#0b0c0e]"
            >
              {entry.brand}
            </Link>
          ))}
        </div>
      </div>

      <DevicesCatalogClient initialGame="pubg-mobile" allowGameSwitch />

      <SiteQuickLinks excludePath="/devices" includeInfoPages />
    </div>
  );
}
