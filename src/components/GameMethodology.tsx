import { ESTIMATE_METHOD } from '@/lib/gamePerformance';
import type { GameSlug } from '@/lib/games';

export function GameMethodology({ game }: { game: GameSlug }) {
  if (game === 'pubg-mobile') return null;
  return <section className="rounded-lg border border-[#e2e5ea] bg-white p-6 space-y-3">
    <h2 className="text-xl font-semibold">How these estimates work</h2>
    <p className="text-sm leading-relaxed text-[#525866]">{ESTIMATE_METHOD}</p>
    <p className="text-sm text-[#525866]">This model uses conservative ceilings of 120 FPS for COD Multiplayer and 60 FPS for COD Battle Royale and standard Free Fire, also limited by the listed display refresh rate. These ceilings are modeling choices, not official maximums. The range represents model uncertainty, not measured frame drops.</p>
    <a className="inline-block text-sm text-[#1f2de6] underline" href={game === 'free-fire' ? 'https://ffsupport.garena.com/hc/en-us/articles/4412920939674-Free-Fire-Game-Client-Crash-Issue' : 'https://support.activision.com/cod-mobile/articles/call-of-duty-mobile-faq'} target="_blank" rel="noreferrer">Official {game === 'free-fire' ? 'Garena graphics troubleshooting' : 'Activision compatibility guidance'} ↗</a>
    <p className="text-xs text-[#525866]">Official support guidance does not verify or endorse these FPS estimates.</p>
  </section>;
}
