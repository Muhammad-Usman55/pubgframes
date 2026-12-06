import type { MetadataRoute } from 'next';
import { DEVICES_DATA } from '@/data/devices';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PUBGFrames — Mobile Gaming FPS & Hardware Database',
    short_name: 'PUBGFrames',
    description:
      `Look up Verified PUBG Mobile FPS profiles plus Hardware-Based FPS across Call of Duty Mobile, Free Fire, Mobile Legends, Wild Rift, Pokémon UNITE & ${DEVICES_DATA.length.toLocaleString()}+ phones.`,
    start_url: '/',
    display: 'standalone',
    background_color: '#eef0f3',
    theme_color: '#1f2de6',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml'
      },
      {
        src: '/icon.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png'
      }
    ]
  };
}
