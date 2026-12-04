import { ESTIMATE_METHOD } from '@/lib/gamePerformance';
import type { GameSlug } from '@/lib/games';

interface SupportMeta {
  ceilingSummary: string;
  linkLabel: string;
  url: string;
}

const GAME_SUPPORT_META: Record<Exclude<GameSlug, 'pubg-mobile'>, SupportMeta> = {
  'call-of-duty-mobile': {
    ceilingSummary:
      'This model uses conservative ceilings of 120 FPS for COD Multiplayer and 60 FPS for COD Battle Royale, capped by the listed display refresh rate.',
    linkLabel: 'Official Activision COD Mobile FAQ',
    url: 'https://support.activision.com/cod-mobile/articles/call-of-duty-mobile-faq'
  },
  'free-fire': {
    ceilingSummary:
      'This model uses a conservative 60 FPS ceiling for standard Free Fire (Free Fire MAX is not modeled), capped by the listed display refresh rate.',
    linkLabel: 'Official Garena Free Fire troubleshooting',
    url: 'https://ffsupport.garena.com/hc/en-us/articles/4412920939674-Free-Fire-Game-Client-Crash-Issue'
  },
  'blood-strike': {
    ceilingSummary:
      'This model uses up to 120 FPS ceilings for Blood Strike Battle Royale and Squad Fight on supported high-refresh panels.',
    linkLabel: 'Official Blood Strike portal',
    url: 'https://www.blood-strike.com/'
  },
  'arena-breakout': {
    ceilingSummary:
      'This model uses a conservative 90 FPS ceiling for Arena Breakout tactical extraction raids with heavier RAM sensitivity.',
    linkLabel: 'Official Arena Breakout site',
    url: 'https://www.arenabreakout.com/'
  },
  'standoff-2': {
    ceilingSummary:
      'This model scales up to 120 FPS for lightweight 5v5 competitive matches in Standoff 2 on high-refresh displays.',
    linkLabel: 'Official Axlebolt Standoff 2 help',
    url: 'https://help.standoff2.com/'
  },
  'critical-ops': {
    ceilingSummary:
      'This model scales up to 120 FPS for Critical Ops 5v5 defuse matches, capped by your display refresh rate.',
    linkLabel: 'Official Critical Ops support',
    url: 'https://criticalopsgame.com/'
  },
  'fortnite-mobile': {
    ceilingSummary:
      'This model uses up to 90 FPS ceilings for Unreal Engine mobile Fortnite Battle Royale with strict RAM and GPU scaling.',
    linkLabel: 'Official Epic Games Fortnite Mobile FAQ',
    url: 'https://www.fortnite.com/mobile'
  },
  'genshin-impact': {
    ceilingSummary:
      'This model applies a conservative 60 FPS mobile ceiling for Genshin Impact open-world rendering and thermal limits.',
    linkLabel: 'Official HoYoverse Genshin Impact site',
    url: 'https://genshin.hoyoverse.com/'
  },
  'honkai-star-rail': {
    ceilingSummary:
      'This model applies a conservative 60 FPS mobile ceiling for Honkai Star Rail exploration and turn-based combat.',
    linkLabel: 'Official HoYoverse Honkai: Star Rail site',
    url: 'https://hsr.hoyoverse.com/'
  },
  'mobile-legends-bang-bang': {
    ceilingSummary:
      'This model scales up to 120 FPS for Mobile Legends: Bang Bang 5v5 Ranked play on supported high-refresh panels.',
    linkLabel: 'Official Mobile Legends: Bang Bang site',
    url: 'https://m.mobilelegends.com/'
  },
  'league-of-legends-wild-rift': {
    ceilingSummary:
      'This model scales up to 120 FPS for League of Legends: Wild Rift 5v5 Ranked play with elevated RAM sensitivity.',
    linkLabel: 'Official League of Legends: Wild Rift site',
    url: 'https://wildrift.leagueoflegends.com/'
  },
  'pokemon-unite': {
    ceilingSummary:
      'This model applies the 60 FPS mobile ceiling for Pokémon UNITE 5v5 Unite Battles regardless of higher display refresh rates.',
    linkLabel: 'Official Pokémon UNITE site',
    url: 'https://unite.pokemon.com/'
  }
};

export function GameMethodology({ game }: { game: GameSlug }) {
  if (game === 'pubg-mobile') return null;
  const meta = GAME_SUPPORT_META[game];
  return (
    <section className="rounded-lg border border-[#e2e5ea] bg-white p-6 space-y-3">
      <h2 className="text-xl font-semibold">How these estimates work</h2>
      <p className="text-sm leading-relaxed text-[#525866]">{ESTIMATE_METHOD}</p>
      <p className="text-sm text-[#525866]">
        {meta.ceilingSummary} These ceilings are modeling choices, not official maximums. The range represents model uncertainty, not measured frame drops.
      </p>
      <a
        className="inline-block text-sm text-[#1f2de6] underline"
        href={meta.url}
        target="_blank"
        rel="noreferrer"
      >
        {meta.linkLabel} ↗
      </a>
      <p className="text-xs text-[#525866]">
        Official support guidance does not verify or endorse these FPS estimates.
      </p>
    </section>
  );
}
