const VISITOR_ID_KEY = 'aimrox_visitor_id';
const LEGACY_VISITOR_ID_KEY = 'pubgframes_visitor_id';
const VISITOR_COOKIE_NAME = 'aimrox_vid';
const LEGACY_VISITOR_COOKIE_NAME = 'pf_vid';
const SESSION_SEEN_PATHS_KEY = 'aimrox_session_paths_v1';
const PATH_DEDUP_WINDOW_MS = 30 * 60 * 1000;

const CRAWLER_UA_PATTERN =
  /bot|crawler|spider|slurp|googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google|bingbot|duckduckbot|yandex|baiduspider|facebookexternalhit|lighthouse|pagespeed|gtmetrix/i;

function isCrawlerClient(): boolean {
  if (typeof navigator === 'undefined') return false;
  return CRAWLER_UA_PATTERN.test(navigator.userAgent || '');
}

function detectVisitorRegion(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz.includes('Karachi')) return 'Pakistan';
    if (tz.includes('Kolkata') || tz.includes('Calcutta')) return 'India';
    if (tz.includes('Tehran')) return 'Iran';
    if (tz.includes('Riyadh')) return 'Saudi Arabia';
    if (tz.includes('Dubai')) return 'United Arab Emirates';
    if (tz.includes('Dhaka')) return 'Bangladesh';
    if (tz.includes('London')) return 'United Kingdom';
    if (tz.includes('America/')) return 'North America';
    if (tz.includes('Europe/')) return 'Europe';
    if (tz.includes('Asia/')) return 'Asia';
  } catch {
    // ignore locale issues
  }
  return 'Global';
}

function readVisitorCookie(): string {
  if (typeof document === 'undefined') return '';
  const match =
    document.cookie.match(new RegExp(`(?:^|;\\s*)${VISITOR_COOKIE_NAME}=([^;]+)`)) ||
    document.cookie.match(new RegExp(`(?:^|;\\s*)${LEGACY_VISITOR_COOKIE_NAME}=([^;]+)`));
  return match?.[1] ? decodeURIComponent(match[1]) : '';
}

function persistVisitorCookie(id: string) {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${VISITOR_COOKIE_NAME}=${encodeURIComponent(id)}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
}

function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing =
      localStorage.getItem(VISITOR_ID_KEY) ||
      localStorage.getItem(LEGACY_VISITOR_ID_KEY) ||
      readVisitorCookie();
    if (existing && /^[a-zA-Z0-9_-]{8,48}$/.test(existing)) {
      localStorage.setItem(VISITOR_ID_KEY, existing);
      persistVisitorCookie(existing);
      return existing;
    }

    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 20)
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;

    localStorage.setItem(VISITOR_ID_KEY, generated);
    persistVisitorCookie(generated);
    return generated;
  } catch {
    return readVisitorCookie();
  }
}

function shouldRecordPathInSession(path: string): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = sessionStorage.getItem(SESSION_SEEN_PATHS_KEY);
    const seen = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const now = Date.now();
    const lastSeen = seen[path];
    if (typeof lastSeen === 'number' && now - lastSeen < PATH_DEDUP_WINDOW_MS) {
      return false;
    }
    seen[path] = now;
    sessionStorage.setItem(SESSION_SEEN_PATHS_KEY, JSON.stringify(seen));
    return true;
  } catch {
    return true;
  }
}

export function trackPageView(path: string) {
  if (typeof window === 'undefined' || !path || isCrawlerClient()) return;

  const visitorId = getOrCreateVisitorId();
  if (!shouldRecordPathInSession(path)) {
    return;
  }

  const country = detectVisitorRegion();
  const deviceType = window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop';

  fetch('/api/analytics/track', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'pageview',
      path,
      visitorId,
      deviceType,
      country,
      referrer: document.referrer || ''
    }),
    keepalive: true
  }).catch(() => {});
}

export function trackSearchQuery(query: string, resultCount = 0, selectedDeviceId?: string) {
  if (typeof window === 'undefined' || isCrawlerClient()) return;
  const clean = query.trim();
  if (clean.length < 2) return;

  fetch('/api/analytics/track', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'search',
      query: clean.toLowerCase(),
      resultCount,
      selectedDeviceId
    }),
    keepalive: true
  }).catch(() => {});

  const w = window as Window & { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') {
    w.gtag('event', 'search', {
      search_term: clean.toLowerCase(),
      results_count: resultCount
    });
    if (selectedDeviceId) {
      w.gtag('event', 'select_content', {
        content_type: 'device',
        item_id: selectedDeviceId
      });
    }
  }
}
