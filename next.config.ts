import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' as const } : {}),
  compress: true,
  cacheComponents: true,
  partialPrefetching: true,
  cacheMaxMemorySize: 32 * 1024 * 1024,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp']
  },
  experimental: {
    memoryBasedWorkersCount: true,
    staticGenerationRetryCount: 1,
    staticGenerationMaxConcurrency: 6,
    staticGenerationMinPagesPerWorker: 150
  },
  async headers() {
    const xmlHeaders = [
      { key: 'Content-Type', value: 'application/xml; charset=utf-8' },
      { key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }
    ];
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
        ]
      },
      ...['/sitemap.xml', '/sitemap-index.xml'].map((source) => ({ source, headers: xmlHeaders })),
      {
        source: '/robots.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }
        ]
      },
      {
        source: '/ads.txt',
        headers: [
          { key: 'Content-Type', value: 'text/plain; charset=utf-8' },
          { key: 'Cache-Control', value: 'public, max-age=3600, stale-while-revalidate=86400' }
        ]
      },
      ...['/icon.svg', '/manifest.webmanifest', '/opengraph-image'].map((source) => ({
        source,
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }
        ]
      }))
    ];
  },
  async redirects() {
    const brandAliases: Array<[string, string]> = [
      ['pixel', 'google'],
      ['google-pixel', 'google'],
      ['mi', 'xiaomi'],
      ['q-mobile', 'qmobile'],
      ['rog', 'asus'],
      ['asus-rog', 'asus'],
      ['red-magic', 'redmagic'],
      ['nubia', 'zte'],
      ['cmf', 'nothing'],
      ['xperia', 'sony'],
      ['hmd-global', 'hmd'],
      ['legion', 'lenovo'],
      ['i-qoo', 'iqoo'],
      ['blackshark', 'black-shark'],
      ['bb', 'blackberry'],
      ['moto', 'motorola'],
      ['aquos', 'sharp'],
      ['arrows', 'fujitsu'],
      ['revvl', 't-mobile'],
      ['at-t', 'att'],
      ['celero', 'boost'],
      ['boost-mobile', 'boost'],
      ['nuu-mobile', 'nuu'],
      ['360', '360-mobile'],
      ['qihoo-360', '360-mobile'],
      ['letv', 'leeco'],
      ['reliance-jio', 'jio'],
      ['jiophone', 'jio'],
      ['jazz-digit', 'digit'],
      ['jazz', 'digit'],
      ['general-luxe', 'glx'],
      ['generaluxe', 'glx'],
      ['g-plus', 'gplus'],
      ['goldiran', 'gplus']
    ];

    return [
      {
        source: '/',
        has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
        destination: 'https://www.aimrox.xyz/',
        permanent: true
      },
      {
        source: '/:path+',
        has: [{ type: 'host', value: '.*\\.vercel\\.app' }],
        destination: 'https://www.aimrox.xyz/:path+',
        permanent: true
      },
      {
        source: '/games/sitemap.xml',
        destination: '/sitemap.xml',
        permanent: true
      },
      {
        source: '/sitemap-core.xml',
        destination: '/sitemap.xml',
        permanent: true
      },
      {
        source: '/devices/sitemap.xml',
        destination: '/sitemap.xml',
        permanent: true
      },
      {
        source: '/guides/sitemap.xml',
        destination: '/sitemap.xml',
        permanent: true
      },
      {
        source: '/games/sitemaps/:slug',
        destination: '/sitemap.xml',
        permanent: true
      },
      ...brandAliases.flatMap(([alias, target]) => [
      {
        source: `/devices/${alias}`,
        destination: `/devices/${target}`,
        permanent: true
      },
      {
        source: `/devices/${alias}/:model`,
        destination: `/devices/${target}/:model`,
        permanent: true
      },
      {
        source: `/:game/devices/${alias}`,
        destination: `/:game/devices/${target}`,
        permanent: true
      },
      {
        source: `/:game/devices/${alias}/:model`,
        destination: `/:game/devices/${target}/:model`,
        permanent: true
      }
    ])
    ];
  }
};

export default nextConfig;
