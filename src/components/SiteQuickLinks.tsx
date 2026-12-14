import Link from 'next/link';
import { GAMES, getGame, type GameSlug } from '@/lib/games';

interface QuickLinkItem {
  label: string;
  href: string;
}

const CORE_LINKS: QuickLinkItem[] = [
  { label: 'Home', href: '/' },
  { label: `All ${GAMES.length} Games`, href: '/games' },
  ...GAMES.map((game) => ({
    label: `${game.shortName} FPS`,
    href: game.slug === 'pubg-mobile' ? '/fps-checker' : `/${game.slug}/fps-checker`
  })),
  { label: 'All Devices', href: '/devices' },
  { label: 'Compare Phones', href: '/compare' },
  { label: 'Guides', href: '/guides' },
  { label: 'About Us', href: '/about' },
  { label: 'Contact', href: '/contact' }
];

const INFO_POLICY_LINKS: QuickLinkItem[] = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Cookie Policy', href: '/cookie-policy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Disclaimer', href: '/disclaimer' }
];

const POPULAR_BRAND_LINKS: QuickLinkItem[] = [
  { label: 'Apple & iPads', href: '/devices/apple' },
  { label: 'Samsung', href: '/devices/samsung' },
  { label: 'POCO', href: '/devices/poco' },
  { label: 'Xiaomi', href: '/devices/xiaomi' },
  { label: 'OnePlus', href: '/devices/oneplus' },
  { label: 'iQOO', href: '/devices/iqoo' },
  { label: 'REDMAGIC', href: '/devices/redmagic' },
  { label: 'ASUS ROG', href: '/devices/asus' },
  { label: 'Infinix', href: '/devices/infinix' },
  { label: 'Realme', href: '/devices/realme' }
];

interface SiteQuickLinksProps {
  title?: string;
  description?: string;
  excludePath?: string;
  includeInfoPages?: boolean;
  includePopularBrands?: boolean;
  compact?: boolean;
  gameSlug?: GameSlug;
}

/** Shared internal-link hub connecting tools, brand directories, guides, and reference pages. */
export function SiteQuickLinks({
  title = 'Explore Aimrox Tools & Guides',
  description = 'Navigate directly to our FPS calculator, side-by-side comparison tool, full phone catalog, and optimization guides.',
  excludePath,
  includeInfoPages = false,
  includePopularBrands = false,
  compact = false,
  gameSlug
}: SiteQuickLinksProps) {
  const activeGame = gameSlug ? getGame(gameSlug) : undefined;
  const compactLinks: QuickLinkItem[] = activeGame
    ? [
        {
          label: `${activeGame.shortName} FPS Checker`,
          href: activeGame.slug === 'pubg-mobile' ? '/fps-checker' : `/${activeGame.slug}/fps-checker`
        },
        {
          label: `All ${activeGame.shortName} Devices`,
          href: activeGame.slug === 'pubg-mobile' ? '/devices' : `/${activeGame.slug}/devices`
        },
        { label: `Compare in ${activeGame.shortName}`, href: `/compare?game=${activeGame.slug}` },
        { label: 'Optimization Guides', href: '/guides' }
      ]
    : [
        { label: 'FPS Checker', href: '/fps-checker' },
        { label: 'All Devices', href: '/devices' },
        { label: 'Compare Phones', href: '/compare' },
        { label: 'Optimization Guides', href: '/guides' }
      ];

  const mainLinks = (compact ? compactLinks : CORE_LINKS).filter((item) => item.href !== excludePath);
  const policyLinks =
    !compact && includeInfoPages
      ? INFO_POLICY_LINKS.filter((item) => item.href !== excludePath)
      : [];

  return (
    <section
      aria-label="Related site pages"
      className="p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-5"
    >
      <div className="space-y-1">
        <h2 className="text-lg sm:text-xl font-semibold text-[#0b0c0e]">{title}</h2>
        <p className="text-[14px] text-[#525866] leading-relaxed">{description}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {mainLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            rel={item.href.includes('?') ? 'nofollow' : undefined}
            className="px-3.5 py-2 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-[14px] font-medium text-[#0b0c0e] transition-colors"
          >
            {item.label}
          </Link>
        ))}
        {policyLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-3.5 py-2 rounded-md bg-[#f6f7f9] hover:bg-[#eef0f3] border border-[#e2e5ea] text-[14px] font-medium text-[#3d4350] hover:text-[#0b0c0e] transition-colors"
          >
            {item.label}
          </Link>
        ))}
      </div>

      {!compact && includePopularBrands && (
        <div className="pt-4 border-t border-[#e2e5ea] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-[#0b0c0e]">Popular Brand Directories</h3>
            <Link href="/devices" className="text-[13px] font-medium text-[#1f2de6] hover:underline">
              View all brands
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {POPULAR_BRAND_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 rounded-md bg-[#eef0f3] hover:bg-[#e2e5ea] text-[13px] font-medium text-[#0b0c0e] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
