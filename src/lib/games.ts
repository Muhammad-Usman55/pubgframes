export const GAMES = [
  {
    slug: 'pubg-mobile',
    name: 'PUBG Mobile',
    shortName: 'PUBG',
    presets: ['Smooth', 'Balanced', 'HD', 'HDR', 'Ultra HD'],
    modes: ['Classic'],
    description: 'Explore the existing PUBG graphics profiles and FPS data.'
  },
  {
    slug: 'call-of-duty-mobile',
    name: 'Call of Duty Mobile',
    shortName: 'COD Mobile',
    presets: ['Low', 'Medium', 'High', 'Very High'],
    modes: ['Multiplayer', 'Battle Royale'],
    description: 'Estimate Multiplayer and Battle Royale performance from your device hardware.'
  },
  {
    slug: 'free-fire',
    name: 'Free Fire',
    shortName: 'Free Fire',
    presets: ['Smooth', 'Standard', 'Ultra'],
    modes: ['Battle Royale'],
    description: 'Explore estimated performance for standard Free Fire across every listed device.'
  },
  {
    slug: 'blood-strike',
    name: 'Blood Strike',
    shortName: 'Blood Strike',
    presets: ['Low', 'Medium', 'High', 'Ultra'],
    modes: ['Battle Royale', 'Squad Fight'],
    description: 'Estimate lightweight high-refresh Blood Strike FPS across Battle Royale and Squad Fight.'
  },
  {
    slug: 'arena-breakout',
    name: 'Arena Breakout',
    shortName: 'Arena Breakout',
    presets: ['Balanced', 'HD', 'HDR', 'Ultra HD'],
    modes: ['Tactical Extraction'],
    description: 'Estimate realistic tactical extraction FPS and shader load for Arena Breakout from your SoC and RAM.'
  },
  {
    slug: 'standoff-2',
    name: 'Standoff 2',
    shortName: 'Standoff 2',
    presets: ['Very Low', 'Low', 'Medium', 'High'],
    modes: ['Competitive 5v5'],
    description: 'Estimate 60, 90, and 120 FPS performance for Standoff 2 competitive matches across all devices.'
  },
  {
    slug: 'critical-ops',
    name: 'Critical Ops',
    shortName: 'Critical Ops',
    presets: ['Low', 'Medium', 'High', 'Ultra'],
    modes: ['Defuse 5v5'],
    description: 'Estimate Critical Ops frame delivery across low-latency 5v5 tactical maps.'
  },
  {
    slug: 'fortnite-mobile',
    name: 'Fortnite Mobile',
    shortName: 'Fortnite',
    presets: ['Low', 'Medium', 'High', 'Epic'],
    modes: ['Battle Royale'],
    description: 'Estimate Unreal Engine mobile performance for Fortnite Battle Royale across smartphones and tablets.'
  },
  {
    slug: 'genshin-impact',
    name: 'Genshin Impact',
    shortName: 'Genshin Impact',
    presets: ['Lowest', 'Low', 'Medium', 'High', 'Highest'],
    modes: ['Open World'],
    description: 'Estimate open-world GPU and RAM demand for Genshin Impact up to 60 FPS.'
  },
  {
    slug: 'honkai-star-rail',
    name: 'Honkai Star Rail',
    shortName: 'Star Rail',
    presets: ['Very Low', 'Low', 'Medium', 'High', 'Very High'],
    modes: ['Exploration & Combat'],
    description: 'Estimate Honkai Star Rail mobile frame stability across world exploration and turn-based combat.'
  },
  {
    slug: 'mobile-legends-bang-bang',
    name: 'Mobile Legends: Bang Bang',
    shortName: 'Mobile Legends',
    presets: ['Smooth', 'Medium', 'High', 'Ultra'],
    modes: ['Ranked 5v5'],
    description: 'Check Hardware-Based Mobile Legends: Bang Bang FPS across 60, 90, and 120 FPS MOBA presets.'
  },
  {
    slug: 'league-of-legends-wild-rift',
    name: 'League of Legends: Wild Rift',
    shortName: 'Wild Rift',
    presets: ['Low', 'Medium', 'High', 'Ultra'],
    modes: ['5v5 Ranked'],
    description: 'Check Hardware-Based League of Legends: Wild Rift FPS across 60, 90, and 120 FPS mobile matches.'
  },
  {
    slug: 'pokemon-unite',
    name: 'Pokémon UNITE',
    shortName: 'Pokémon UNITE',
    presets: ['Lowest', 'Low', 'Medium', 'High'],
    modes: ['5v5 Unite Battle'],
    description: 'Check Hardware-Based Pokémon UNITE FPS up to 60 FPS across 5v5 arena battles on all listed phones.'
  }
] as const;

export type GameSlug = typeof GAMES[number]['slug'];
export type Game = typeof GAMES[number];

export function getGame(slug: string): Game | undefined {
  return GAMES.find((game) => game.slug === slug);
}

export function gameDeviceUrl(game: GameSlug, device: { brandSlug: string; slug: string }): string {
  return `/${game}/devices/${device.brandSlug}/${device.slug}`;
}
