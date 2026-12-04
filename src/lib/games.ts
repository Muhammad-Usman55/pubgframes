export const GAMES = [
  { slug: 'pubg-mobile', name: 'PUBG Mobile', shortName: 'PUBG', presets: ['Smooth', 'Balanced', 'HD', 'HDR', 'Ultra HD'], modes: ['Classic'], description: 'Explore the existing PUBG graphics profiles and FPS data.' },
  { slug: 'call-of-duty-mobile', name: 'Call of Duty Mobile', shortName: 'COD Mobile', presets: ['Low', 'Medium', 'High', 'Very High'], modes: ['Multiplayer', 'Battle Royale'], description: 'Estimate Multiplayer and Battle Royale performance from your device hardware.' },
  { slug: 'free-fire', name: 'Free Fire', shortName: 'Free Fire', presets: ['Smooth', 'Standard', 'Ultra'], modes: ['Battle Royale'], description: 'Explore estimated performance for standard Free Fire, across every listed device.' }
] as const;

export type GameSlug = typeof GAMES[number]['slug'];
export type Game = typeof GAMES[number];

export function getGame(slug: string): Game | undefined {
  return GAMES.find((game) => game.slug === slug);
}

export function gameDeviceUrl(game: GameSlug, device: { brandSlug: string; slug: string }): string {
  return `/${game}/devices/${device.brandSlug}/${device.slug}`;
}
