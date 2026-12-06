import Link from 'next/link';
import { DEVICES_DATA } from '@/data/devices';
import { GAMES } from '@/lib/games';

const FEATURED_DEVICES = [
  { label: 'Galaxy S27 Ultra', href: '/devices/samsung/galaxy-s27-ultra' },
  { label: 'iPhone 18 Pro Max', href: '/devices/apple/apple-iphone-18-pro-max' },
  { label: 'OnePlus 16', href: '/devices/oneplus/oneplus-16' },
  { label: 'Xiaomi 18', href: '/devices/xiaomi/xiaomi-18' },
  { label: 'iQOO 16 Pro', href: '/devices/iqoo/iqoo-16-pro' },
  { label: 'Galaxy S24 Ultra', href: '/devices/samsung/galaxy-s24-ultra' },
  { label: 'POCO X6 Pro 5G', href: '/devices/poco/poco-x6-pro-5g' },
  { label: 'Redmi Note 12', href: '/devices/redmi/redmi-note-12-4g' }
] as const;

export const Footer = () => {
  return (
    <footer className="w-full overflow-x-clip bg-[#111317] text-[#eef0f3] pt-10 pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))] sm:pt-14 lg:pb-12 mt-10 sm:mt-16 border-t border-[#1e222b]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8 sm:space-y-10 min-w-0">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-4 gap-y-7 sm:gap-8 min-w-0">
          {/* Brand Summary */}
          <div className="col-span-2 lg:col-span-3 space-y-4 min-w-0">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
                <rect x="2" y="2" width="32" height="32" rx="6" fill="#ffffff" />
                <path d="M10 14v-4h4M22 10h4v4M10 22v4h4M22 26h4v-4" stroke="#111317" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="18" cy="18" r="3" fill="#1f2de6" />
              </svg>
              <span className="text-xl font-semibold tracking-[-0.02em] text-white">
                PUBGFrames
              </span>
            </Link>
            <p className="text-sm text-[#c5cbd4] leading-relaxed max-w-[38ch]">
              Independent mobile gaming performance database covering Verified PUBG Mobile FPS profiles and Hardware-Based FPS across {GAMES.length} games and {DEVICES_DATA.length.toLocaleString()} devices.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/fps-checker"
                className="px-3.5 py-2 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-white text-xs sm:text-sm font-medium transition-colors"
              >
                Check FPS
              </Link>
              <Link
                href="/compare"
                className="px-3.5 py-2 rounded-md bg-[#1a1d24] hover:bg-[#242934] border border-[#2c3240] text-white text-xs sm:text-sm font-medium transition-colors"
              >
                Compare Phones
              </Link>
            </div>
          </div>

          {/* All Supported Games (2-col compact grid) */}
          <div className="col-span-2 lg:col-span-3 space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-semibold text-white">
                All {GAMES.length} Games
              </h2>
              <Link href="/games" className="text-xs font-medium text-[#93c5fd] hover:text-white">
                View matrix →
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#c5cbd4]">
              {GAMES.map((game) => (
                <li key={game.slug} className="truncate">
                  <Link
                    href={game.slug === 'pubg-mobile' ? '/fps-checker' : `/${game.slug}/fps-checker`}
                    className="hover:text-white transition-colors duration-150 inline-block py-0.5"
                  >
                    {game.shortName} FPS
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular & Latest Flagships */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-2 space-y-3 min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-white">Popular Phones</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-2 text-sm text-[#c5cbd4]">
              {FEATURED_DEVICES.map((device) => (
                <li key={device.href} className="truncate">
                  <Link
                    href={device.href}
                    className="hover:text-white transition-colors duration-150 inline-block py-0.5"
                  >
                    {device.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tools & Resources */}
          <div className="col-span-1 lg:col-span-2 space-y-3 min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-white">Tools &amp; Guides</h2>
            <ul className="space-y-2 text-sm text-[#c5cbd4]">
              <li><Link href="/games" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Games Directory</Link></li>
              <li><Link href="/fps-checker" className="hover:text-white transition-colors duration-150 inline-block py-0.5">PUBG FPS Checker</Link></li>
              <li><Link href="/devices" className="hover:text-white transition-colors duration-150 inline-block py-0.5">All Devices ({DEVICES_DATA.length.toLocaleString()})</Link></li>
              <li><Link href="/compare" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Compare Phones</Link></li>
              <li><Link href="/guides" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Optimization Guides</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Submit Benchmark</Link></li>
            </ul>
          </div>

          {/* Info & Legal */}
          <div className="col-span-1 lg:col-span-2 space-y-3 min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-white">Information</h2>
            <ul className="space-y-2 text-sm text-[#c5cbd4]">
              <li><Link href="/about" className="hover:text-white transition-colors duration-150 inline-block py-0.5">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Contact Us</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Privacy Policy</Link></li>
              <li><Link href="/cookie-policy" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Cookie Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Terms of Service</Link></li>
              <li><Link href="/disclaimer" className="hover:text-white transition-colors duration-150 inline-block py-0.5">Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        {/* Independent Platform Notice */}
        <div className="p-4 sm:p-5 rounded-lg bg-[#1a1d24] text-xs sm:text-sm text-[#c5cbd4] leading-relaxed">
          <p className="max-w-none">
            <strong className="text-white font-medium">Independent Reference Notice:</strong> PUBGFrames is an independent mobile gaming performance reference covering PUBG Mobile, Call of Duty Mobile, Free Fire, Blood Strike, Arena Breakout, Standoff 2, Critical Ops, Fortnite Mobile, Genshin Impact, Honkai Star Rail, Mobile Legends: Bang Bang, League of Legends: Wild Rift, and Pokémon UNITE. Not affiliated with or endorsed by Krafton, Tencent, Activision, Garena, NetEase, MoreFun, Axlebolt, Critical Force, Epic Games, HoYoverse, Moonton, Riot Games, or The Pokémon Company. All device trademarks belong to their respective manufacturers.
          </p>
        </div>

        {/* Bottom row */}
        <div className="pt-4 border-t border-[#1e222b] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-xs sm:text-sm text-[#c5cbd4]">
          <div className="hidden sm:flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/about" className="hover:text-white transition-colors duration-150">About</Link>
            <Link href="/games" className="hover:text-white transition-colors duration-150">Games</Link>
            <Link href="/devices" className="hover:text-white transition-colors duration-150">Database</Link>
            <Link href="/compare" className="hover:text-white transition-colors duration-150">Compare</Link>
            <Link href="/guides" className="hover:text-white transition-colors duration-150">Performance Guides</Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors duration-150">Privacy</Link>
            <Link href="/contact" className="hover:text-white transition-colors duration-150">Submit Benchmark</Link>
          </div>
          <p className="tabular-nums text-[#a6aebc]">© 2026 PUBGFrames · {DEVICES_DATA.length.toLocaleString()} Devices · {GAMES.length} Games</p>
        </div>
      </div>
    </footer>
  );
};
