function readConfigEnv(name: string): string {
  if (typeof process === 'undefined' || !process.env) return '';
  const val = process.env[name];
  return typeof val === 'string' ? val.trim().replace(/^['"]|['"]$/g, '').trim() : '';
}

const DEFAULT_ADSENSE_CLIENT_ID = 'ca-pub-1672363375576063';

const ADSENSE_SLOT_ENV_MAP: Record<string, string> = {
  pubgframes_home_top: 'NEXT_PUBLIC_ADSENSE_SLOT_HOME_TOP',
  pubgframes_home_mid: 'NEXT_PUBLIC_ADSENSE_SLOT_HOME_MID',
  pubgframes_compare_bottom: 'NEXT_PUBLIC_ADSENSE_SLOT_COMPARE',
  pubgframes_devices_catalog: 'NEXT_PUBLIC_ADSENSE_SLOT_DEVICES',
  pubgframes_guide_mid: 'NEXT_PUBLIC_ADSENSE_SLOT_GUIDE',
  pubgframes_device_default: 'NEXT_PUBLIC_ADSENSE_SLOT_DEVICE'
};

export function getAdSenseClientId(): string | null {
  const rawAdSenseId =
    (process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '').trim().replace(/^['"]|['"]$/g, '') ||
    readConfigEnv('NEXT_PUBLIC_ADSENSE_CLIENT_ID');
  return /^ca-pub-\d{10,20}$/.test(rawAdSenseId) ? rawAdSenseId : DEFAULT_ADSENSE_CLIENT_ID;
}

/** Resolves a numeric AdSense unit slot from explicit numeric IDs or configured env vars. */
export function resolveAdSenseSlot(slot?: string): string | null {
  if (!slot) return null;
  if (/^\d+$/.test(slot)) return slot;

  const exactEnvKey = ADSENSE_SLOT_ENV_MAP[slot];
  const candidate =
    (exactEnvKey ? readConfigEnv(exactEnvKey) : '') ||
    readConfigEnv(ADSENSE_SLOT_ENV_MAP.pubgframes_device_default);
  return /^\d+$/.test(candidate) ? candidate : null;
}

const DEFAULT_GA_MEASUREMENT_ID = 'G-FEZB4X2HVC';
const DEPRECATED_VERCEL_GSC_TOKEN = '1_eR-BQXU2XK2n7seIS1-BRwE6GLcvwSDC5us33FzOc';
const DEFAULT_GOOGLE_TAG_ID = 'GTM-M75M9WZM';

export function getGaMeasurementId(): string | null {
  const rawGaId =
    (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim().replace(/^['"]|['"]$/g, '') ||
    readConfigEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID');
  return /^G-[A-Z0-9]{6,16}$/i.test(rawGaId) ? rawGaId : DEFAULT_GA_MEASUREMENT_ID;
}

export function getGoogleSiteVerification(): string | null {
  const rawGoogleVerification =
    (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '').trim().replace(/^['"]|['"]$/g, '') ||
    readConfigEnv('NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION');
  if (rawGoogleVerification.length >= 10 && rawGoogleVerification !== DEPRECATED_VERCEL_GSC_TOKEN) {
    return rawGoogleVerification;
  }
  return null;
}

export function getGoogleTagId(): string | null {
  const rawGoogleTagId =
    (process.env.NEXT_PUBLIC_GOOGLE_TAG_ID || '').trim().replace(/^['"]|['"]$/g, '') ||
    readConfigEnv('NEXT_PUBLIC_GOOGLE_TAG_ID');
  if (/^(GTM|G|GT)-[A-Z0-9]{4,20}$/i.test(rawGoogleTagId)) {
    return rawGoogleTagId;
  }
  return DEFAULT_GOOGLE_TAG_ID;
}

const DEPRECATED_SITE_HOST_RE = /(?:localhost|127\.0\.0\.1|pubgframes\.vercel\.app)/i;

export function getSiteUrl(): string {
  const rawConfigured = (
    (process.env.NEXT_PUBLIC_SITE_URL || '').trim() ||
    readConfigEnv('NEXT_PUBLIC_SITE_URL') ||
    readConfigEnv('SITE_URL')
  )
    .replace(/^['"]|['"]$/g, '')
    .replace(/\/+$/, '');

  if (rawConfigured && !DEPRECATED_SITE_HOST_RE.test(rawConfigured)) {
    return /^https?:\/\//i.test(rawConfigured) ? rawConfigured : `https://${rawConfigured}`;
  }

  const vercelProd = readConfigEnv('VERCEL_PROJECT_PRODUCTION_URL');
  if (vercelProd && !DEPRECATED_SITE_HOST_RE.test(vercelProd)) {
    return `https://${vercelProd}`;
  }

  const vercelPreview = readConfigEnv('VERCEL_URL');
  if (vercelPreview && !DEPRECATED_SITE_HOST_RE.test(vercelPreview)) {
    return `https://${vercelPreview}`;
  }

  return 'https://www.aimrox.xyz';
}

/** Normalizes catalog benchmark provenance labels to Aimrox branding. */
export function formatBenchmarkSource(source?: string | null): string {
  const clean = (source || '').trim();
  if (!clean) return 'Aimrox Global Hardware Matrix';
  return clean.replace(/PUBGFrames/gi, 'Aimrox');
}
