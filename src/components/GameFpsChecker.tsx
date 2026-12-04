import type { GameSlug } from '@/lib/games';
import type { DeviceInfo } from '@/types/device';
import { FpsCheckerWidget } from './FpsCheckerWidget';

/** All game routes share the home-page meter, search and game selector. */
export function GameFpsChecker({ gameSlug, initialDevice }: { gameSlug: GameSlug; initialDevice?: DeviceInfo }) {
  return <FpsCheckerWidget key={`${gameSlug}/${initialDevice?.id || ''}`} initialGame={gameSlug} initialDevice={initialDevice} embedded />;
}
