import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PUBGFrames — Mobile Gaming FPS & Hardware Database',
    short_name: 'PUBGFrames',
    description:
      'Look up PUBG Mobile FPS limits plus Call of Duty Mobile and Free Fire hardware-based FPS estimates across 2,380+ smartphones and tablets.',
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
