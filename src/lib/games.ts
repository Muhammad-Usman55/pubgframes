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

export interface GamePresetComparisonMeta {
  preset: string;
  tagline: string;
  fpsTag: string;
  frametime: string;
  battery: string;
  renderScale: string;
  shadows: 'Off' | 'Low' | 'Medium' | 'High' | 'Ultra';
  gpuLoadPct: number;
  detailBlurPct: number;
  description: string;
}

export interface GameDetailMeta {
  genre: string;
  publisher: string;
  maxEngineFps: number;
  howWorkSummary: string;
  thermalSummary: string;
  capHonestyNote: string;
  presetsComparison: GamePresetComparisonMeta[];
}

export const GAME_DETAIL_META: Record<GameSlug, GameDetailMeta> = {
  'pubg-mobile': {
    genre: 'Battle Royale',
    publisher: 'Krafton / Level Infinite',
    maxEngineFps: 120,
    howWorkSummary:
      'Figures combine SoC graphics capability and memory bandwidth with verified client caps across Erangel and Livik classic matches.',
    thermalSummary:
      'Long ranked sessions push phone processors past 43°C, triggering automatic frame drops. Use the duration slider to preview thermal endurance.',
    capHonestyNote:
      'If PUBG Mobile restricts a graphics tier or disables a game mode on older hardware, it stays marked locked or unsupported instead of inflated.',
    presetsComparison: [
      {
        preset: 'Smooth',
        fpsTag: 'Up to 120 FPS',
        tagline: 'Competitive clarity, minimum shader load',
        frametime: '8.3 ms pacing',
        battery: '~14% / hr',
        renderScale: '85% crisp UI',
        shadows: 'Off',
        gpuLoadPct: 44,
        detailBlurPct: 0,
        description: 'Turns off grass shadows and ambient blur so distant silhouettes stand out cleanly while maximizing 90/120 FPS headroom.'
      },
      {
        preset: 'Balanced',
        fpsTag: 'Up to 90 FPS',
        tagline: 'Soft ambient shading without heavy GPU strain',
        frametime: '11.1 ms pacing',
        battery: '~18% / hr',
        renderScale: '95% native',
        shadows: 'Low',
        gpuLoadPct: 60,
        detailBlurPct: 1,
        description: 'Adds grounded ambient contrast and cleaner building edges while holding steady 60 to 90 FPS on mid-range and flagship silicon.'
      },
      {
        preset: 'HD',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Richer textures and water reflections',
        frametime: '16.6 ms pacing',
        battery: '~21% / hr',
        renderScale: '100% native',
        shadows: 'Medium',
        gpuLoadPct: 78,
        detailBlurPct: 2,
        description: 'Enables water reflections and dynamic surface lighting. Best for casual Classic or TDM matches on cooled mid-range GPUs.'
      },
      {
        preset: 'Ultra HD',
        fpsTag: '40 FPS cap',
        tagline: 'Full terrain foliage & showcase pack',
        frametime: '25.0 ms pacing',
        battery: '~26% / hr',
        renderScale: '100%+ super-res',
        shadows: 'Ultra',
        gpuLoadPct: 95,
        detailBlurPct: 4,
        description: 'Draws dense foliage shadows and volumetric smoke. Increases GPU temperature sharply and caps client output around 40 FPS.'
      }
    ]
  },
  'call-of-duty-mobile': {
    genre: 'FPS / Battle Royale',
    publisher: 'Activision',
    maxEngineFps: 120,
    howWorkSummary:
      'Models separate CPU/GPU budgets for 5v5 Multiplayer maps versus open 100-player Battle Royale zones using AnTuTu throughput, RAM, and display refresh rate.',
    thermalSummary:
      '120 FPS Ultra Multiplayer and long BR Alcatraz/Isolated lobbies heat mid-range SoCs within 20 minutes; use Low/Medium quality to prevent frame drops.',
    capHonestyNote:
      'Ultra 120 FPS in Multiplayer is modeled conservatively against chipset speed and 120Hz panels; client whitelist unlocks vary per firmware build.',
    presetsComparison: [
      {
        preset: 'Low',
        fpsTag: 'Up to 120 FPS',
        tagline: 'Fastest gunfight response for Ranked MP',
        frametime: '8.3 ms pacing',
        battery: '~15% / hr',
        renderScale: '88% crisp',
        shadows: 'Off',
        gpuLoadPct: 42,
        detailBlurPct: 0,
        description: 'Strips bloom and real-time shadows so 120 FPS MP matches run with zero scope-in micro-stutter.'
      },
      {
        preset: 'Medium',
        fpsTag: 'Up to 90 FPS',
        tagline: 'Balanced shaders for MP & BR Isolation',
        frametime: '11.1 ms pacing',
        battery: '~18% / hr',
        renderScale: '95% native',
        shadows: 'Low',
        gpuLoadPct: 62,
        detailBlurPct: 1,
        description: 'Preserves weapon skin clarity and operator outlines while keeping thermal throttling mild on 6GB+ phones.'
      },
      {
        preset: 'High',
        fpsTag: '60 FPS target',
        tagline: 'Dynamic shadows & richer metallic materials',
        frametime: '16.6 ms pacing',
        battery: '~22% / hr',
        renderScale: '100% native',
        shadows: 'Medium',
        gpuLoadPct: 79,
        detailBlurPct: 2,
        description: 'Draws ragdoll physics and directional shadow maps; solid at 60 FPS on flagship Adreno and Apple silicon.'
      },
      {
        preset: 'Very High',
        fpsTag: '45–60 FPS',
        tagline: 'Full bloom, water SSR & detailed maps',
        frametime: '20.0 ms pacing',
        battery: '~26% / hr',
        renderScale: '100% full',
        shadows: 'High',
        gpuLoadPct: 92,
        detailBlurPct: 3,
        description: 'Loads full particle depth and bloom effects, increasing battery heat significantly in 100-player BR circles.'
      }
    ]
  },
  'free-fire': {
    genre: 'Battle Royale',
    publisher: 'Garena',
    maxEngineFps: 60,
    howWorkSummary:
      'Evaluates standard Garena Free Fire frame delivery (up to 60 FPS High mode) from GPU compute headroom, 2GB–8GB RAM tiers, and display refresh ceiling.',
    thermalSummary:
      'Free Fire stays light on 6nm/4nm chips at Smooth 60 FPS, while enabling Ultra + Shadows on older Helio/Snapdragon entry chips can warm devices rapidly.',
    capHonestyNote:
      'Estimates cover standard Free Fire up to 60 FPS; Free Fire MAX high-poly packs carry heavier GPU overhead.',
    presetsComparison: [
      {
        preset: 'Smooth',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Maximum drag-headshot touch smoothness',
        frametime: '16.6 ms pacing',
        battery: '~11% / hr',
        renderScale: '85% clean',
        shadows: 'Off',
        gpuLoadPct: 34,
        detailBlurPct: 0,
        description: 'Lowest shader overhead so Gloo Wall drops and fast 180-degree drag flicks stay locked at 60 FPS even on 3GB/4GB RAM devices.'
      },
      {
        preset: 'Standard',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Sharp character models with minimal heat',
        frametime: '16.6 ms pacing',
        battery: '~14% / hr',
        renderScale: '95% native',
        shadows: 'Low',
        gpuLoadPct: 54,
        detailBlurPct: 1,
        description: 'Balanced textures and clear long-range scope rendering while keeping mid-range SoCs under 40°C.'
      },
      {
        preset: 'Ultra',
        fpsTag: '45–60 FPS',
        tagline: 'High textures, Vivid filter & Shadows',
        frametime: '19.0 ms pacing',
        battery: '~19% / hr',
        renderScale: '100% vivid',
        shadows: 'High',
        gpuLoadPct: 80,
        detailBlurPct: 2,
        description: 'Activates full floor shadows and bright filters; smooth on flagship and mid-range phones, warmer on budget chips.'
      }
    ]
  },
  'blood-strike': {
    genre: 'High-FPS Shooter',
    publisher: 'NetEase Games',
    maxEngineFps: 120,
    howWorkSummary:
      'Models Blood Strike’s streamlined mobile engine across Battle Royale and tight Squad Fight arenas up to 120 FPS.',
    thermalSummary:
      'High-refresh Squad Fight runs cooler than traditional BR shooters, though sustained 120 FPS Ultra preset still raises SoC skin temps over 30 minutes.',
    capHonestyNote:
      'Built to identify whether your GPU hits 60, 90, or 120 FPS across each preset; final in-game toggles depend on panel rate.',
    presetsComparison: [
      {
        preset: 'Low',
        fpsTag: 'Up to 120 FPS',
        tagline: 'Fluid 120Hz sliding & ADS flicks',
        frametime: '8.3 ms pacing',
        battery: '~14% / hr',
        renderScale: '88% clean',
        shadows: 'Off',
        gpuLoadPct: 40,
        detailBlurPct: 0,
        description: 'Delivers high FPS even on mid-range Snapdragon 7s / Dimensity 7000 chips without overheating.'
      },
      {
        preset: 'Medium',
        fpsTag: 'Up to 105 FPS',
        tagline: 'Balanced weapon shaders & smooth pacing',
        frametime: '9.5 ms pacing',
        battery: '~16% / hr',
        renderScale: '94% native',
        shadows: 'Low',
        gpuLoadPct: 58,
        detailBlurPct: 1,
        description: 'Keeps crisp optics and readable operator contrast across fast Squad Fight rounds.'
      },
      {
        preset: 'High',
        fpsTag: '60–90 FPS',
        tagline: 'Detailed map lighting & explosions',
        frametime: '12.5 ms pacing',
        battery: '~20% / hr',
        renderScale: '100% native',
        shadows: 'Medium',
        gpuLoadPct: 76,
        detailBlurPct: 2,
        description: 'Enables particle trails and stronger shading at the cost of earlier thermal scaling on non-gaming phones.'
      },
      {
        preset: 'Ultra',
        fpsTag: '60–75 FPS',
        tagline: 'Maximum visual effects & post-processing',
        frametime: '15.0 ms pacing',
        battery: '~24% / hr',
        renderScale: '100% max',
        shadows: 'High',
        gpuLoadPct: 90,
        detailBlurPct: 3,
        description: 'Renders full screen-space effects suited mainly for flagship cooling systems.'
      }
    ]
  },
  'arena-breakout': {
    genre: 'Tactical Extraction',
    publisher: 'MoreFun Studios',
    maxEngineFps: 90,
    howWorkSummary:
      'Models heavy interior lighting, compound foliage, and high-RAM streaming demands for Arena Breakout raids up to 90 FPS.',
    thermalSummary:
      'Long 35-minute extraction raids stress memory controllers and GPUs alike; cooling headroom determines whether Armory stays steady.',
    capHonestyNote:
      'RAM-sensitive model applies strict penalties below 6GB RAM because dense loot maps stutter on 4GB devices.',
    presetsComparison: [
      {
        preset: 'Balanced',
        fpsTag: 'Up to 90 FPS',
        tagline: 'Fast target spotting & low RAM spikes',
        frametime: '11.1 ms pacing',
        battery: '~17% / hr',
        renderScale: '90% crisp',
        shadows: 'Off',
        gpuLoadPct: 52,
        detailBlurPct: 0,
        description: 'Prevents frame hitches when scoping into buildings or encountering multi-squad gunfire.'
      },
      {
        preset: 'HD',
        fpsTag: 'Up to 75 FPS',
        tagline: 'Detailed weapon scopes & tactical lighting',
        frametime: '13.3 ms pacing',
        battery: '~20% / hr',
        renderScale: '96% native',
        shadows: 'Low',
        gpuLoadPct: 68,
        detailBlurPct: 1,
        description: 'Adds sharper material definition across compound interiors while preserving decent tactical steadiness.'
      },
      {
        preset: 'HDR',
        fpsTag: '45–60 FPS',
        tagline: 'Rich atmospheric contrast & shadow depth',
        frametime: '17.0 ms pacing',
        battery: '~24% / hr',
        renderScale: '100% native',
        shadows: 'High',
        gpuLoadPct: 84,
        detailBlurPct: 2,
        description: 'Deepens room shadows and sunlight rays — visually immersive, though demanding on battery and heat.'
      },
      {
        preset: 'Ultra HD',
        fpsTag: '35–50 FPS',
        tagline: 'Dense terrain & high shader fidelity',
        frametime: '22.0 ms pacing',
        battery: '~28% / hr',
        renderScale: '100% ultra',
        shadows: 'Ultra',
        gpuLoadPct: 96,
        detailBlurPct: 4,
        description: 'Top-end visual preset suited only for chilled flagship chips due to heavy GPU thermal saturation.'
      }
    ]
  },
  'standoff-2': {
    genre: 'Competitive 5v5',
    publisher: 'Axlebolt',
    maxEngineFps: 120,
    howWorkSummary:
      'Evaluates compact 5v5 defuse arena frame pacing across Very Low through High shaders on 60Hz–144Hz displays.',
    thermalSummary:
      '5v5 rounds keep thermal load modest compared to open BR maps, allowing consistent 90–120 FPS on mid-range hardware.',
    capHonestyNote:
      'Models unlocked display refresh targets up to 120 FPS; higher shader tiers trade some headroom for weapon reflections.',
    presetsComparison: [
      {
        preset: 'Very Low',
        fpsTag: 'Locked 120 FPS',
        tagline: 'Lowest touch-to-photon latency for scrims',
        frametime: '8.3 ms pacing',
        battery: '~12% / hr',
        renderScale: '85% crisp',
        shadows: 'Off',
        gpuLoadPct: 32,
        detailBlurPct: 0,
        description: 'Guarantees near-flat frame pacing through multi-smoke executes on almost any 120Hz phone.'
      },
      {
        preset: 'Low',
        fpsTag: '110–120 FPS',
        tagline: 'Clean map callouts & sharp edges',
        frametime: '8.7 ms pacing',
        battery: '~14% / hr',
        renderScale: '92% crisp',
        shadows: 'Low',
        gpuLoadPct: 46,
        detailBlurPct: 1,
        description: 'Great daily competitive sweet spot preserving clean sightlines on Sandstone and Province.'
      },
      {
        preset: 'Medium',
        fpsTag: '85–110 FPS',
        tagline: 'Crisper skin finishes & subtle shading',
        frametime: '10.5 ms pacing',
        battery: '~17% / hr',
        renderScale: '98% native',
        shadows: 'Medium',
        gpuLoadPct: 65,
        detailBlurPct: 2,
        description: 'Shows knife and rifle finishes cleanly while maintaining responsive 90Hz+ motion.'
      },
      {
        preset: 'High',
        fpsTag: '60–90 FPS',
        tagline: 'Max shader & anisotropic quality',
        frametime: '13.3 ms pacing',
        battery: '~21% / hr',
        renderScale: '100% native',
        shadows: 'High',
        gpuLoadPct: 82,
        detailBlurPct: 3,
        description: 'Full dynamic shadows and texture filtering for showcasing flagship displays.'
      }
    ]
  },
  'critical-ops': {
    genre: 'Tactical 5v5',
    publisher: 'Critical Force',
    maxEngineFps: 120,
    howWorkSummary:
      'Models Critical Ops 5v5 defuse frame times up to 120 FPS based on chipset speed, RAM headroom, and display Hz.',
    thermalSummary:
      'Efficient Vulkan/GLES pipelines keep Low and Medium presets cool over multi-match ranked streaks.',
    capHonestyNote:
      'Reflects real-world trade-offs when raising particle counts during stacked flash/smoke sites.',
    presetsComparison: [
      {
        preset: 'Low',
        fpsTag: 'Up to 120 FPS',
        tagline: 'Zero smoke stutter for ranked defuse',
        frametime: '8.3 ms pacing',
        battery: '~13% / hr',
        renderScale: '88% crisp',
        shadows: 'Off',
        gpuLoadPct: 36,
        detailBlurPct: 0,
        description: 'Removes ambient particles so dual smokes never pull frame rate below your display refresh.'
      },
      {
        preset: 'Medium',
        fpsTag: '90–120 FPS',
        tagline: 'Balanced clarity for daily ranked',
        frametime: '9.5 ms pacing',
        battery: '~15% / hr',
        renderScale: '94% native',
        shadows: 'Low',
        gpuLoadPct: 54,
        detailBlurPct: 1,
        description: 'Balances clean weapon geometry with smooth flick aim tracking.'
      },
      {
        preset: 'High',
        fpsTag: '75–100 FPS',
        tagline: 'Full environment shading',
        frametime: '11.8 ms pacing',
        battery: '~19% / hr',
        renderScale: '100% native',
        shadows: 'Medium',
        gpuLoadPct: 74,
        detailBlurPct: 2,
        description: 'Sharper shadows and map lighting suited to mid-range+ GPUs.'
      },
      {
        preset: 'Ultra',
        fpsTag: '60–85 FPS',
        tagline: 'Maximum visual effects & particles',
        frametime: '14.5 ms pacing',
        battery: '~23% / hr',
        renderScale: '100% max',
        shadows: 'High',
        gpuLoadPct: 88,
        detailBlurPct: 3,
        description: 'Maxes tracer and shader fidelity for flagship displays.'
      }
    ]
  },
  'fortnite-mobile': {
    genre: 'Battle Royale (UE)',
    publisher: 'Epic Games',
    maxEngineFps: 90,
    howWorkSummary:
      'Applies strict Unreal Engine mobile GPU and RAM scaling (6GB+ baseline) up to 90 FPS.',
    thermalSummary:
      'End-zone build fights and Unreal shader compilation generate high sustained SoC heat within 15–20 minutes.',
    capHonestyNote:
      'Modes with Epic quality or high 3D resolution throttle heavily on phones under 8GB RAM.',
    presetsComparison: [
      {
        preset: 'Low',
        fpsTag: 'Up to 90 FPS',
        tagline: 'Competitive build-fight stability',
        frametime: '11.1 ms pacing',
        battery: '~20% / hr',
        renderScale: '75–85% 3D Res',
        shadows: 'Off',
        gpuLoadPct: 56,
        detailBlurPct: 0,
        description: 'Cuts Unreal shadow passes so rapid box-fights and edits hold higher frame rates.'
      },
      {
        preset: 'Medium',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Cleaner skins & stable terrain streaming',
        frametime: '16.6 ms pacing',
        battery: '~23% / hr',
        renderScale: '85% 3D Res',
        shadows: 'Low',
        gpuLoadPct: 72,
        detailBlurPct: 1,
        description: 'Balances draw distance and lighting on Snapdragon 7/8 and Apple A-series chips.'
      },
      {
        preset: 'High',
        fpsTag: '40–60 FPS',
        tagline: 'Rich grass shadows & lighting depth',
        frametime: '20.0 ms pacing',
        battery: '~26% / hr',
        renderScale: '95% 3D Res',
        shadows: 'High',
        gpuLoadPct: 86,
        detailBlurPct: 2,
        description: 'Heavy dynamic lighting that benefits strongly from active cooling fans.'
      },
      {
        preset: 'Epic',
        fpsTag: '30–45 FPS',
        tagline: 'Console-like shader stack on mobile',
        frametime: '26.0 ms pacing',
        battery: '~30% / hr',
        renderScale: '100% 3D Res',
        shadows: 'Ultra',
        gpuLoadPct: 98,
        detailBlurPct: 4,
        description: 'Maxes Unreal draw calls and post-processing; flagship-only for sightseeing.'
      }
    ]
  },
  'genshin-impact': {
    genre: 'Open-World RPG',
    publisher: 'HoYoverse',
    maxEngineFps: 60,
    howWorkSummary:
      'Models open-world Teyvat shader fill rate, elemental burst load, and 60 FPS mobile ceilings conservatively.',
    thermalSummary:
      'Genshin Impact pushes peak GPU power continuously; thin smartphones warm above 43°C in 12–18 minutes without active cooling.',
    capHonestyNote:
      'Standard Android/iOS client tops at 60 FPS (120 FPS is restricted to select iOS Pro devices); presets show realistic sustainable output.',
    presetsComparison: [
      {
        preset: 'Lowest',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Maximum Spiral Abyss smoothness & cooler hand feel',
        frametime: '16.6 ms pacing',
        battery: '~17% / hr',
        renderScale: '0.6x–0.8x Render',
        shadows: 'Off',
        gpuLoadPct: 48,
        detailBlurPct: 0,
        description: 'Reduces volumetric fog and bloom so elemental bursts hold close to 60 FPS on mid-range GPUs.'
      },
      {
        preset: 'Low',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Daily exploration sweet spot',
        frametime: '17.2 ms pacing',
        battery: '~19% / hr',
        renderScale: '0.8x Render',
        shadows: 'Low',
        gpuLoadPct: 60,
        detailBlurPct: 1,
        description: 'Sharpens character outlines while preventing aggressive thermal throttling in Fontaine underwater zones.'
      },
      {
        preset: 'Medium',
        fpsTag: '45–60 FPS',
        tagline: 'Crisp world colors & balanced shadows',
        frametime: '19.5 ms pacing',
        battery: '~23% / hr',
        renderScale: '1.0x native',
        shadows: 'Medium',
        gpuLoadPct: 76,
        detailBlurPct: 2,
        description: 'Best visual-to-heat ratio on flagship Snapdragon 8 Gen 2/3/Elite and Apple A-series chips.'
      },
      {
        preset: 'Highest',
        fpsTag: '30–50 FPS',
        tagline: 'Full bloom, dense crowds & max draw distance',
        frametime: '24.0 ms pacing',
        battery: '~29% / hr',
        renderScale: '1.0x–1.2x High',
        shadows: 'Ultra',
        gpuLoadPct: 97,
        detailBlurPct: 4,
        description: 'Loads maximum shadow cascades and effects; triggers rapid battery drain and heat throttling on compact phones.'
      }
    ]
  },
  'honkai-star-rail': {
    genre: 'Turn-Based RPG',
    publisher: 'HoYoverse',
    maxEngineFps: 60,
    howWorkSummary:
      'Estimates Penacony/Amphoreus hub exploration and multi-effect Ultimate animations up to 60 FPS using GPU & RAM tiers.',
    thermalSummary:
      'High Lighting Quality and 60 FPS draw notable power in dense urban maps; Medium Quality prevents quick thermal dimming.',
    capHonestyNote:
      'Turn-based combat feels responsive even at 30–45 FPS on budget devices; presets highlight heat cost clearly.',
    presetsComparison: [
      {
        preset: 'Very Low',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Coolest battery endurance for auto-farming',
        frametime: '16.6 ms pacing',
        battery: '~15% / hr',
        renderScale: '0.6x Render',
        shadows: 'Off',
        gpuLoadPct: 42,
        detailBlurPct: 0,
        description: 'Minimal bloom and reflections keep Calyx and Simulated Universe runs cool.'
      },
      {
        preset: 'Low',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Clean character Ultimates & smooth menus',
        frametime: '17.0 ms pacing',
        battery: '~18% / hr',
        renderScale: '0.8x Render',
        shadows: 'Low',
        gpuLoadPct: 58,
        detailBlurPct: 1,
        description: 'Ideal daily setting balancing visual storytelling with modest phone temperature.'
      },
      {
        preset: 'Medium',
        fpsTag: '45–60 FPS',
        tagline: 'Balanced reflections & environmental light',
        frametime: '19.5 ms pacing',
        battery: '~22% / hr',
        renderScale: '1.0x native',
        shadows: 'Medium',
        gpuLoadPct: 75,
        detailBlurPct: 2,
        description: 'Noticeably richer station lighting and character shading on capable mid-range & flagship chips.'
      },
      {
        preset: 'Very High',
        fpsTag: '30–50 FPS',
        tagline: 'Full bloom, reflections & max character detail',
        frametime: '23.5 ms pacing',
        battery: '~28% / hr',
        renderScale: '1.0x–1.2x High',
        shadows: 'Ultra',
        gpuLoadPct: 95,
        detailBlurPct: 4,
        description: 'Demands flagship cooling fans or vapor chambers to sustain smooth exploration in dense cities.'
      }
    ]
  },
  'mobile-legends-bang-bang': {
    genre: '5v5 MOBA',
    publisher: 'Moonton',
    maxEngineFps: 120,
    howWorkSummary:
      'Evaluates Land of Dawn 5v5 Ranked FPS across Smooth to Ultra presets up to 120 FPS Refresh Rate targets.',
    thermalSummary:
      'Late-game 5v5 Lord fights stack ten heroes’ skill effects simultaneously; Smooth/Medium prevents burst frame drops during multi-match ranked climbs.',
    capHonestyNote:
      'High (60), Super (90), and Ultra (120) Refresh Rate toggles depend on both GPU capability and official Moonton model whitelists.',
    presetsComparison: [
      {
        preset: 'Smooth',
        fpsTag: 'Up to 120 FPS',
        tagline: 'Zero teamfight skill lag in Mythic lobbies',
        frametime: '8.3 ms pacing',
        battery: '~13% / hr',
        renderScale: '90% crisp',
        shadows: 'Off',
        gpuLoadPct: 38,
        detailBlurPct: 0,
        description: 'Removes ground shadows and character outlines so assassin combos and Flicker plays trigger instantly.'
      },
      {
        preset: 'Medium',
        fpsTag: 'Up to 108 FPS',
        tagline: 'Sharp skill indicators & cool endurance',
        frametime: '9.2 ms pacing',
        battery: '~15% / hr',
        renderScale: '95% native',
        shadows: 'Low',
        gpuLoadPct: 54,
        detailBlurPct: 1,
        description: 'Most balanced preset for 90–120 FPS phones running multi-hour ranked streaks.'
      },
      {
        preset: 'High',
        fpsTag: '75–95 FPS',
        tagline: 'Enhanced creep detail & river reflections',
        frametime: '11.5 ms pacing',
        battery: '~18% / hr',
        renderScale: '100% native',
        shadows: 'Medium',
        gpuLoadPct: 72,
        detailBlurPct: 2,
        description: 'Brings map textures to life while keeping steady performance on upper mid-range chips.'
      },
      {
        preset: 'Ultra',
        fpsTag: '60–80 FPS',
        tagline: 'HD Mode, full shadows & spell particles',
        frametime: '14.5 ms pacing',
        battery: '~23% / hr',
        renderScale: '100% HD',
        shadows: 'High',
        gpuLoadPct: 88,
        detailBlurPct: 3,
        description: 'Highlights collector skin particles and river reflections on high-end cooling hardware.'
      }
    ]
  },
  'league-of-legends-wild-rift': {
    genre: '5v5 MOBA',
    publisher: 'Riot Games',
    maxEngineFps: 120,
    howWorkSummary:
      'Models Wild Rift 5v5 Ranked FPS across Low to Ultra presets up to 120 FPS, weighting shader load, RAM, and display refresh rate.',
    thermalSummary:
      'Post-processing and Character Inking escalate GPU draw steeply in Baron fights; Low/Medium protects late-game teamfight pacing.',
    capHonestyNote:
      '90 FPS and 120 FPS require compatible high-refresh panels and official Riot device unlock profiles.',
    presetsComparison: [
      {
        preset: 'Low',
        fpsTag: 'Up to 120 FPS',
        tagline: 'Razor-sharp skillshot timing & cool thermals',
        frametime: '8.3 ms pacing',
        battery: '~14% / hr',
        renderScale: '88% clean',
        shadows: 'Off',
        gpuLoadPct: 40,
        detailBlurPct: 0,
        description: 'Eliminates heavy post-processing so ten-champion Dragon skirmishes keep consistent 90–120 FPS pacing.'
      },
      {
        preset: 'Medium',
        fpsTag: '90–105 FPS',
        tagline: 'Balanced Champion models & clean spell edges',
        frametime: '9.8 ms pacing',
        battery: '~17% / hr',
        renderScale: '95% native',
        shadows: 'Low',
        gpuLoadPct: 58,
        detailBlurPct: 1,
        description: 'Keeps clear map contrast on 6GB+ RAM phones without rushing thermal limits.'
      },
      {
        preset: 'High',
        fpsTag: '60–90 FPS',
        tagline: 'Detailed Rift lighting & champion inking',
        frametime: '12.5 ms pacing',
        battery: '~21% / hr',
        renderScale: '100% native',
        shadows: 'Medium',
        gpuLoadPct: 76,
        detailBlurPct: 2,
        description: 'Enables rich spell particles and terrain depth suited to cool flagship GPUs.'
      },
      {
        preset: 'Ultra',
        fpsTag: '55–75 FPS',
        tagline: 'Max resolution, shadows & post-processing',
        frametime: '15.5 ms pacing',
        battery: '~25% / hr',
        renderScale: '100% Super',
        shadows: 'Ultra',
        gpuLoadPct: 91,
        detailBlurPct: 3,
        description: 'Pushes full Riot visual showcase settings; generates notable heat in back-to-back ranked games.'
      }
    ]
  },
  'pokemon-unite': {
    genre: '5v5 Arena MOBA',
    publisher: 'The Pokémon Company / TiMi',
    maxEngineFps: 60,
    howWorkSummary:
      'Models Pokémon UNITE Unity arena matches up to the client’s 60 FPS High Frame Rate cap from SoC score and RAM.',
    thermalSummary:
      'Final 2-minute Rayquaza/Zapdos clashes stack intense Unity particles; dropping visual quality avoids micro-stutters.',
    capHonestyNote:
      'Mobile Pokémon UNITE caps strictly at 60 FPS even on 120Hz or 144Hz screens.',
    presetsComparison: [
      {
        preset: 'Lowest',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Locked 60 FPS through stacked Unite Moves',
        frametime: '16.6 ms pacing',
        battery: '~12% / hr',
        renderScale: '85% crisp',
        shadows: 'Off',
        gpuLoadPct: 36,
        detailBlurPct: 0,
        description: 'Keeps budget and mid-range phones completely locked at 60 FPS during crowded goal pushes.'
      },
      {
        preset: 'Low',
        fpsTag: 'Up to 60 FPS',
        tagline: 'Sharp Pokémon outlines with tiny heat draw',
        frametime: '16.6 ms pacing',
        battery: '~14% / hr',
        renderScale: '92% crisp',
        shadows: 'Low',
        gpuLoadPct: 50,
        detailBlurPct: 1,
        description: 'Clean everyday arena setting delivering cool battery efficiency across 10-minute rounds.'
      },
      {
        preset: 'Medium',
        fpsTag: '48–60 FPS',
        tagline: 'Full Holowear glow & balanced grass effects',
        frametime: '17.8 ms pacing',
        battery: '~18% / hr',
        renderScale: '98% native',
        shadows: 'Medium',
        gpuLoadPct: 68,
        detailBlurPct: 2,
        description: 'Enables sharper arena lighting while holding solid 60 FPS on mid-range and flagship GPUs.'
      },
      {
        preset: 'High',
        fpsTag: '40–60 FPS',
        tagline: 'Maximum effects & scoring animations',
        frametime: '20.0 ms pacing',
        battery: '~22% / hr',
        renderScale: '100% max',
        shadows: 'High',
        gpuLoadPct: 84,
        detailBlurPct: 3,
        description: 'Full Unity particle stack and shadows; ideal on flagship processors with 6GB+ RAM.'
      }
    ]
  }
};

export function getGame(slug: string): Game | undefined {
  return GAMES.find((game) => game.slug === slug);
}

export function gameDeviceUrl(game: GameSlug, device: { brandSlug: string; slug: string }): string {
  if (game === 'pubg-mobile') {
    return `/devices/${device.brandSlug}/${device.slug}`;
  }
  return `/${game}/devices/${device.brandSlug}/${device.slug}`;
}
